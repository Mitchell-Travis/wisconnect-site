import { createServer } from 'node:http';
import next from 'next';
import { readFileSync } from 'node:fs';
import { createGateway, gatewayConfig } from './hosted-gateway.mjs';

process.env.NODE_ENV = 'production';
process.env.WISCONNECT_DEPLOY_TARGET = 'server';
const port = Number(process.env.PORT || 3000);
const config = gatewayConfig();
const builtEnv = JSON.parse(readFileSync('.next/required-server-files.json', 'utf8')).config.env;
if ((builtEnv.NEXT_PUBLIC_APP_ORIGIN || '') !== (process.env.NEXT_PUBLIC_APP_ORIGIN || '')) {
  throw Error('Public origin changed: rebuild the website before starting it.');
}
if (builtEnv.NEXT_PUBLIC_ONLINE_SERVICES !== (process.env.WISCONNECT_ONLINE_SERVICES || 'enabled')) {
  throw Error('Online service mode changed: rebuild the website before starting it.');
}
const app = next({ dev: false, hostname: '0.0.0.0', port, webpack: true });
await app.prepare();
const server = createServer({ headersTimeout: 15000, requestTimeout: 30000, maxHeaderSize: 16384 },
  createGateway(config, app.getRequestHandler()));
server.listen(port, '0.0.0.0', () => console.log(`WisConnect server ready on port ${port}`));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  server.close(async () => { await app.close(); process.exit(0); });
  setTimeout(() => process.exit(1), 10000).unref();
});
