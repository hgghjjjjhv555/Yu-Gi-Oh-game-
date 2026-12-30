import { spawnSync } from 'node:child_process';

const target = process.argv[2];
if (!['prepare', 'build', 'dev'].includes(target)) {
  console.error('Usage: node scripts/run-offline-app.mjs <prepare|build|dev>');
  process.exitCode = 2;
} else {
  const command = target === 'prepare' ? ['run', 'prepare:ocgcore'] : ['run', target];
  const result = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', command, {
    stdio: 'inherit',
    env: {
      ...process.env,
      OCGCORE_OFFLINE: 'true',
      VITE_OFFLINE_ONLY: 'true',
      VITE_ENABLE_SENTRY: 'false',
      VITE_ENABLE_IP_GEOLOCATION: 'false',
    },
    shell: process.platform === 'win32',
  });
  if (result.error) {
    console.error(`Could not start offline ${target}: `, result.error);
    process.exitCode = 1;
  } else {
    process.exitCode = result.status ?? 1;
  }
}
