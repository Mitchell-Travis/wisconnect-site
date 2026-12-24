// The LAN origin is baked into an explicitly requested mobile-preview build only.
import { MAIN_SITE_ORIGIN, MARKETPLACE_ORIGIN } from './site-links';
const mobileOrigin = process.env.NEXT_PUBLIC_LAN_ORIGIN || '';
const hostedOrigin = process.env.NEXT_PUBLIC_APP_ORIGIN || '';

function marketplaceApiAvailable() {
  return hostedOrigin === MAIN_SITE_ORIGIN && typeof window !== 'undefined' && window.location.origin === MARKETPLACE_ORIGIN;
}

export function hostedApiAvailable() {
  return process.env.NEXT_PUBLIC_ONLINE_SERVICES !== 'disabled' && typeof window !== 'undefined' && Boolean(hostedOrigin) && window.location.origin === hostedOrigin;
}

export function localApiAvailable() {
  return process.env.NEXT_PUBLIC_ONLINE_SERVICES !== 'disabled' && typeof window !== 'undefined' && !process.env.NEXT_PUBLIC_BASE_PATH &&
    (hostedApiAvailable() || marketplaceApiAvailable() || window.location.origin === 'http://localhost:3000' || Boolean(mobileOrigin && window.location.origin === mobileOrigin));
}

export function fullApiAvailable() {
  return process.env.NEXT_PUBLIC_ONLINE_SERVICES !== 'forms' && localApiAvailable() && !marketplaceApiAvailable();
}

export function localApiUrl(path: string) {
  if (!localApiAvailable()) throw new Error('Online services are unavailable at this address.');
  if (hostedApiAvailable() || marketplaceApiAvailable()) return path.startsWith('/auth/') ? path : `/_api${path}`;
  if (window.location.origin !== 'http://localhost:3000') return path;
  // Keep browser requests same-origin; Next proxies them to the loopback API.
  // Auth stays at /auth so its HttpOnly cookie keeps the correct path.
  return path.startsWith('/auth/') ? path : `/_local_api${path}`;
}

export function requestSignal(parent?: AbortSignal, timeoutMs = 15000) {
  // Older mobile browsers lack AbortSignal.any/timeout. Keep cancellation and
  // timeouts without depending on either static method.
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, timeoutMs);
  if (parent?.aborted) abort();
  else parent?.addEventListener('abort', abort, {once: true});
  return {
    signal: controller.signal,
    dispose() {
      clearTimeout(timer);
      parent?.removeEventListener('abort', abort);
    },
  };
}

export function newRequestId() {
  // randomUUID requires a secure context; getRandomValues also works on private HTTP previews.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}
