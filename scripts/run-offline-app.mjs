import { spawnSync } from 'node:child_process';

const target = process.argv[2];
if (target !== 'build' && target !== 'dev') {
  console.error('Usage: node scripts/run-offline-app.mjs <build|dev>');
  process.exitCode = 2;
} else {
  const result = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', target], {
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
    console.error(`Could not start npm run ${target}:`, result.error);
    process.exitCode = 1;
  } else {
    process.exitCode = result.status ?? 1;
  }
}
