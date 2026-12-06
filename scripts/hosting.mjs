// Use the same explicit target at build and startup, including in GitHub CI.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const command = process.argv[2];
if (!['build', 'start'].includes(command)) {
  throw new Error('Use hosting.mjs build or hosting.mjs start.');
}
if (process.env.NEXT_PUBLIC_LAN_ORIGIN) {
  throw new Error('Remove NEXT_PUBLIC_LAN_ORIGIN before building or starting hosted services.');
}

const child = spawn(process.execPath, [
  ...(command === 'build' ? [require.resolve('next/dist/bin/next'), 'build', '--webpack']
    : [fileURLToPath(new URL('./hosted-server.mjs', import.meta.url))]),
  ...process.argv.slice(3),
], {
  stdio: 'inherit',
  env: { ...process.env, WISCONNECT_DEPLOY_TARGET: 'server' },
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}
child.on('error', error => {
  console.error(error.message);
  process.exitCode = 1;
});
child.on('exit', (code, signal) => {
  process.exitCode = code ?? (signal === 'SIGINT' ? 130 : 1);
});
