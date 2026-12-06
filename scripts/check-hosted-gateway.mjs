import assert from 'node:assert/strict';
import { createServer, request } from 'node:http';
import { once } from 'node:events';
import { createGateway, gatewayConfig } from './hosted-gateway.mjs';

const received = [];
const upstream = createServer(async (req, res) => {
  let body = '';
  for await (const chunk of req) body += chunk;
  received.push({ url: req.url, headers: req.headers, body });
  if (req.url === '/auth/redirect') { res.writeHead(302, {location: 'https://example.test'}); res.end(); return; }
  res.writeHead(200, {
    'content-type': 'application/json',
    'set-cookie': '__Secure-wisconnect_session=test; Path=/auth; Secure; HttpOnly; SameSite=Strict',
  });
  res.end('{"ok":true}');
});
upstream.listen(0, '127.0.0.1');
await once(upstream, 'listening');
const origin = 'https://staging.example.test';
const config = gatewayConfig({ NEXT_PUBLIC_APP_ORIGIN: origin,
  WISCONNECT_API_URL: `http://127.0.0.1:${upstream.address().port}`,
  WISCONNECT_GATEWAY_SECRET: 'synthetic-test-secret-not-for-deployment' });
const gateway = createServer(createGateway(config, (_req, res) => {res.writeHead(200); res.end('page');}));
const publicOnly = createServer(createGateway(gatewayConfig({ NEXT_PUBLIC_APP_ORIGIN: origin, WISCONNECT_ONLINE_SERVICES: 'disabled' }), (_req, res) => {res.writeHead(200); res.end('page');}));
gateway.listen(0, '127.0.0.1');
await once(gateway, 'listening');
publicOnly.listen(0, '127.0.0.1');
await once(publicOnly, 'listening');

function send(path, {method = 'GET', body = '', headers = {}, port = gateway.address().port} = {}) {
  return new Promise((resolve, reject) => {
    const req = request({host:'127.0.0.1',port,path,method,
      headers:{host:'staging.example.test','x-real-ip':'203.0.113.7',origin,
        'x-wisconnect-request':'1', 'content-type':'application/json', ...headers}}, res => {
      let data=''; res.on('data', c => data+=c); res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:data}));
    });
    req.on('error',reject); req.end(body);
  });
}
try {
  const before = received.length;
  for (const path of ['/auth/login', '/_api/contact', '/_api/introductions', '/_api/newsletter/subscribe']) {
    assert.equal((await send(path, {method: 'POST', body: '{}', port: publicOnly.address().port})).status, 503);
  }
  assert.equal((await send('/', {port: publicOnly.address().port})).status, 200);
  assert.equal(received.length, before, 'Public-only mode must never contact the private API.');
  assert.throws(()=>gatewayConfig({...process.env, NEXT_PUBLIC_APP_ORIGIN:'http://unsafe.test'}));
  let result=await send('/auth/login/',{method:'POST',body:'{}',headers:{
    'x-wisconnect-gateway':'forged','x-wisconnect-client-ip':'198.51.100.9',
    'x-forwarded-for':'198.51.100.10',authorization:'Bearer forged'}});
  assert.equal(result.status,200);
  assert.equal(result.headers['cache-control'],'no-store');
  assert.match(result.headers['set-cookie'][0],/Secure; HttpOnly/);
  assert.equal(received[0].url,'/auth/login');
  assert.equal(received[0].headers['x-wisconnect-client-ip'],'203.0.113.7');
  assert.equal(received[0].headers['x-wisconnect-gateway'],config.secret);
  assert.equal(received[0].headers['x-forwarded-for'],undefined);
  assert.equal(received[0].headers.authorization,undefined);
  assert.equal((await send('/_api/contact',{method:'POST',body:'{}'})).status,200);
  assert.equal(received.at(-1).url,'/contact');
  const count=received.length;
  assert.equal((await send('/auth/login',{method:'POST',headers:{origin:'https://attacker.test'}})).status,403);
  assert.equal((await send('/auth/me',{headers:{host:'attacker.test'}})).status,403);
  assert.equal((await send('/auth/me',{headers:{'x-real-ip':'forged, 1.2.3.4'}})).status,400);
  assert.equal((await send('/auth/%2e%2e/health')).status,400);
  assert.equal((await send('/_api/health')).status,404);
  assert.equal((await send('/auth/login',{method:'POST',body:'x'.repeat(8193)})).status,413);
  assert.equal(received.length,count);
  assert.equal((await send('/auth/redirect')).status,502);
  assert.equal((await send('/healthz')).status,200);
  console.log('PASS: gateway origin/host/IP boundaries, secret isolation, body bounds, cookies, routing and redirects.');
} finally {
  gateway.closeAllConnections(); upstream.closeAllConnections(); publicOnly.closeAllConnections();
  await Promise.all([new Promise(r=>gateway.close(r)),new Promise(r=>upstream.close(r)),new Promise(r=>publicOnly.close(r))]);
}
