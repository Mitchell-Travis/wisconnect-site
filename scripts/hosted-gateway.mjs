import { isIP } from 'node:net';
import { createRequire } from 'node:module';

const siteOrigins = createRequire(import.meta.url)('../site-origins.json');
const marketplaceHost = new URL(siteOrigins.marketplace).host;

const FORM_PATHS = new Set([
  '/contact', '/introductions', '/newsletter/subscribe', '/newsletter/confirm', '/newsletter/unsubscribe',
]);

const PRIVATE_HEADERS = {
  'cache-control': 'no-store',
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
};

export function gatewayConfig(env = process.env) {
  if (env.WISCONNECT_ONLINE_SERVICES && !['enabled', 'forms', 'disabled'].includes(env.WISCONNECT_ONLINE_SERVICES)) {
    throw Error('WISCONNECT_ONLINE_SERVICES must be enabled, forms or disabled.');
  }
  if (env.WISCONNECT_ONLINE_SERVICES === 'disabled') return null;
  const origin = env.NEXT_PUBLIC_APP_ORIGIN;
  if (!origin) return null; // Public-site-only build; API paths remain unavailable.
  const publicUrl = new URL(origin);
  const upstream = new URL(env.WISCONNECT_API_URL || '');
  if (publicUrl.protocol !== 'https:' || publicUrl.origin !== origin || publicUrl.port
      || publicUrl.username || publicUrl.password) throw Error('Use an exact HTTPS public origin.');
  if (!['http:', 'https:'].includes(upstream.protocol) || upstream.username || upstream.password
      || upstream.pathname !== '/' || upstream.search || upstream.hash) throw Error('Invalid private API URL.');
  if (!upstream.hostname.endsWith('.railway.internal') && !['127.0.0.1', '[::1]'].includes(upstream.hostname)) {
    throw Error('The API must use Railway private networking (or loopback for local tests).');
  }
  const secret = env.WISCONNECT_GATEWAY_SECRET || '';
  if (secret.length < 32) throw Error('Configure the shared gateway secret.');
  return { origin, host: publicUrl.host, upstream, secret, formsOnly: env.WISCONNECT_ONLINE_SERVICES === 'forms' };
}

function fail(res, status, detail) {
  res.writeHead(status, { ...PRIVATE_HEADERS, 'content-type': 'application/json' });
  res.end(JSON.stringify({ detail }));
}

// The normal Next router cannot supply a private, runtime-authenticated proxy in
// both this hosted build and the same repository's route-free static export.
export function createGateway(config, handlePage) {
  return async (req, res) => {
    const rawPath = (req.url || '/').split('?')[0];
    const apiRequest = /^\/(auth|_api)(\/|$)/.test(rawPath);
    if (rawPath === '/healthz') {
      res.writeHead(200, { ...PRIVATE_HEADERS, 'content-type': 'application/json' });
      res.end('{"status":"ok"}');
      return;
    }
    if (!apiRequest) {
      // Account HTML and API responses must never enter a shared CDN cache.
      if (/^\/(admin|dashboard|login|signup|reset-password)(\/|$)/.test(rawPath)) {
        for (const [key, value] of Object.entries(PRIVATE_HEADERS)) res.setHeader(key, value);
      }
      return handlePage(req, res);
    }
    if (!config) return fail(res, 503, 'Online services are not configured.');
    // The marketplace shares only the public contact submission endpoint.
    // Authentication and every other API route stay on the main site.
    const marketplaceForm = config.origin === siteOrigins.main && req.headers.host === marketplaceHost;
    if (req.headers.host !== config.host && !marketplaceForm) return fail(res, 403, 'Untrusted request host.');
    if (marketplaceForm && (req.method !== 'POST' || !/^\/_api\/contact\/?$/.test(rawPath))) {
      return fail(res, 403, 'This endpoint is unavailable on the marketplace.');
    }
    // Railway's HTTPS edge supplies X-Real-IP. Do not forward arbitrary visitor
    // proxy, gateway, forwarding, Host or authentication headers to FastAPI.
    const clientIp = req.headers['x-real-ip'];
    if (typeof clientIp !== 'string' || !isIP(clientIp)) return fail(res, 400, 'Invalid client address.');
    if (!['GET', 'HEAD', 'POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) {
      return fail(res, 405, 'Method not allowed.');
    }
    const write = !['GET', 'HEAD'].includes(req.method);
    const requestOrigin = marketplaceForm ? siteOrigins.marketplace : config.origin;
    if (write && (req.headers.origin !== requestOrigin || req.headers['x-wisconnect-request'] !== '1')) {
      return fail(res, 403, 'Untrusted request origin.');
    }
    // Reject ambiguous encoded paths and normalization/traversal before URL parsing.
    if (!/^\/(auth|_api)\/[a-zA-Z0-9_/-]+\/?$/.test(rawPath) || rawPath.includes('//')) {
      return fail(res, 400, 'Invalid API path.');
    }
    const path = rawPath.replace(/^\/_api/, '').replace(/\/$/, '');
    if (config.formsOnly && (req.method !== 'POST' || !FORM_PATHS.has(path))) {
      return fail(res, 503, 'This service is unavailable.');
    }
    if (!(path.startsWith('/auth/') || ['/contact', '/introductions', '/businesses'].includes(path)
          || path.startsWith('/newsletter/'))) return fail(res, 404, 'Not found.');
    const limit = path.startsWith('/auth/businesses') ? 32768
      : path === '/introductions' || path.startsWith('/auth/applications') ? 20480
      : path === '/contact' || path.startsWith('/auth/contact-inquiries') ? 16384 : 8192;
    const length = req.headers['content-length'];
    if (length && (!/^\d+$/.test(length) || Number(length) > limit)) {
      return fail(res, 413, 'Request too large.');
    }
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > limit) return fail(res, 413, 'Request too large.');
        chunks.push(chunk);
      }
      const headers = new Headers({
        'x-wisconnect-gateway': config.secret,
        'x-wisconnect-client-ip': clientIp,
      });
      for (const key of ['cookie', 'content-type', 'origin', 'x-wisconnect-request', 'user-agent']) {
        if (marketplaceForm && key === 'cookie') continue;
        if (typeof req.headers[key] === 'string') headers.set(key, req.headers[key]);
      }
      // The private API has one gateway origin. Normalize only this validated,
      // public form request after checking the exact marketplace host/origin.
      if (marketplaceForm) headers.set('origin', config.origin);
      const query = (req.url || '').includes('?') ? (req.url || '').slice((req.url || '').indexOf('?')) : '';
      const upstream = await fetch(new URL(path + query, config.upstream), {
        method: req.method, headers, body: write ? Buffer.concat(chunks) : undefined,
        redirect: 'manual', signal: AbortSignal.timeout(20000),
      });
      // No redirect may send a cookie, secret or private URL to another service.
      if (upstream.status >= 300 && upstream.status < 400) return fail(res, 502, 'Unexpected API redirect.');
      const body = req.method === 'HEAD' ? null : Buffer.from(await upstream.arrayBuffer());
      for (const [key, value] of Object.entries(PRIVATE_HEADERS)) res.setHeader(key, value);
      for (const key of ['content-type', 'content-disposition', 'retry-after']) {
        if (upstream.headers.has(key)) res.setHeader(key, upstream.headers.get(key));
      }
      const cookies = upstream.headers.getSetCookie();
      if (cookies.length && !marketplaceForm) res.setHeader('set-cookie', cookies);
      res.writeHead(upstream.status);
      res.end(body);
    } catch {
      if (!res.headersSent) fail(res, 503, 'Service temporarily unavailable. Please try again.');
      else res.destroy();
    }
  };
}
