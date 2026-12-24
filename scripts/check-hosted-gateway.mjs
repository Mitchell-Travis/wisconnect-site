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
const environment = { NEXT_PUBLIC_APP_ORIGIN: origin,
  WISCONNECT_API_URL: `http://127.0.0.1:${upstream.address().port}`,
  WISCONNECT_GATEWAY_SECRET: 'synthetic-test-secret-not-for-deployment' };
const config = gatewayConfig(environment);
const forms = createServer(createGateway(gatewayConfig({...environment, WISCONNECT_ONLINE_SERVICES: 'forms'}),
  (_req, res) => res.end('page')));
forms.listen(0, '127.0.0.1');
await once(forms, 'listening');
const gateway = createServer(createGateway(config, (_req, res) => {res.writeHead(200); res.end('page');}));
const publicOnly = createServer(createGateway(gatewayConfig({ NEXT_PUBLIC_APP_ORIGIN: origin, WISCONNECT_ONLINE_SERVICES: 'disabled' }), (_req, res) => {res.writeHead(200); res.end('page');}));
const marketplace = createServer(createGateway(gatewayConfig({...environment, NEXT_PUBLIC_APP_ORIGIN:'https://wisconnect.coop'}), (_req,res)=>res.end('page')));
marketplace.listen(0,'127.0.0.1');
await once(marketplace,'listening');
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
  const marketHeaders={host:'marketplace.wisconnect.coop',origin:'https://marketplace.wisconnect.coop',cookie:'session=must-not-forward'};
  const marketPort=marketplace.address().port;
  const marketResult=await send('/_api/contact',{port:marketPort,method:'POST',headers:marketHeaders,body:'{"topic":"Marketplace waitlist"}'});
  assert.equal(marketResult.status,200);
  assert.equal(received.at(-1).url,'/contact');
  assert.equal(received.at(-1).headers.origin,'https://wisconnect.coop');
  assert.equal(received.at(-1).headers.cookie,undefined);
  assert.equal(marketResult.headers['set-cookie'],undefined);
  const marketCount=received.length;
  for(const path of ['/auth/login','/auth/me','/_api/auth/login','/_api/businesses','/_api/introductions','/_api/contact/extra']) {
    assert.equal((await send(path,{port:marketPort,method:'POST',headers:marketHeaders})).status,403);
  }
  assert.equal((await send('/_api/contact',{port:marketPort,headers:marketHeaders})).status,403);
  for(const badOrigin of ['https://attacker.test','https://wisconnect.coop','']) {
    assert.equal((await send('/_api/contact',{port:marketPort,method:'POST',headers:{...marketHeaders,origin:badOrigin}})).status,403);
  }
  assert.equal((await send('/_api/contact',{port:marketPort,method:'POST',headers:{...marketHeaders,'x-wisconnect-request':''}})).status,403);
  assert.equal((await send('/_api/contact',{method:'POST',headers:marketHeaders})).status,403,'Staging cannot enable the production marketplace.');
  assert.equal(received.length,marketCount);
  received.length=0;
  console.log('PASS: marketplace accepts only its public contact POST, validates its origin, and never forwards session cookies.');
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
  assert.throws(() => gatewayConfig({...environment, WISCONNECT_ONLINE_SERVICES: 'typo'}));
  const port = forms.address().port;
  for (const path of ['/contact', '/introductions', '/newsletter/subscribe', '/newsletter/confirm', '/newsletter/unsubscribe']) {
    assert.equal((await send('/_api' + path, {method: 'POST', body: '{}', port})).status, 200);
    assert.equal(received.at(-1).url, path);
  }
  const afterForms = received.length;
  for (const path of ['/auth/login', '/auth/me', '/_api/auth/applications', '/_api/newsletter/export', '/_api/businesses']) {
    for (const method of ['GET', 'POST']) {
      const response = await send(path, {port, method});
      assert.equal(response.status, 503);
      assert.equal(response.headers['cache-control'], 'no-store');
    }
  }
  assert.equal((await send('/_api/contact', {port})).status, 503);
  assert.equal((await send('/_api/introductions', {port, method: 'PATCH'})).status, 503);
  assert.equal((await send('/_api/contact', {port, method: 'POST', headers: {origin: 'https://other.test'}})).status, 403);
  assert.equal((await send('/', {port})).status, 200);
  assert.equal(received.length, afterForms);
  console.log('PASS: forms-only mode forwards only the five public POST endpoints.');
  console.log('PASS: gateway origin/host/IP boundaries, secret isolation, body bounds, cookies, routing and redirects.');
} finally {
  marketplace.closeAllConnections();
  await new Promise(resolve=>marketplace.close(resolve));
  forms.closeAllConnections();
  await new Promise(resolve => forms.close(resolve));
  gateway.closeAllConnections(); upstream.closeAllConnections(); publicOnly.closeAllConnections();
  await Promise.all([new Promise(r=>gateway.close(r)),new Promise(r=>upstream.close(r)),new Promise(r=>publicOnly.close(r))]);
}
