import { execFileSync } from 'node:child_process';
import { accessSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// A production build is always a local-only application. OCGCore preparation must use a local cache
// or explicit pinned source checkouts; it must never clone/fetch upstream data implicitly.
process.env.OCGCORE_OFFLINE = 'true';
process.env.VITE_OFFLINE_ONLY = 'true';
process.env.VITE_ENABLE_SENTRY = 'false';
process.env.VITE_ENABLE_IP_GEOLOCATION = 'false';

const root = fileURLToPath(new URL('../', import.meta.url));
const project = resolve(root, 'tsconfig.build.json');
const require = createRequire(import.meta.url);

function checkProject(stage) {
  try {
    accessSync(project);
  } catch (cause) {
    throw new Error(`Missing TypeScript project ${stage}: ${project}`, { cause });
  }
}

function run(script, ...args) {
  execFileSync(process.execPath, [script, ...args], { cwd: root, stdio: 'inherit' });
}

checkProject('before OCGCore preparation');
console.log(`Building from ${root}`);
run(fileURLToPath(new URL('./prepare-ocgcore.mjs', import.meta.url)));
// keep only the cards this game can duel with: the browser downloads this, not the full bundle
execFileSync(process.execPath, ['--import', 'tsx', fileURLToPath(new URL('./trim-ocgcore.ts', import.meta.url))], { cwd: root, stdio: 'inherit' });
checkProject('after OCGCore preparation');
run(require.resolve('typescript/bin/tsc'), '--project', project);
run(resolve(require.resolve('vite/package.json'), '../bin/vite.js'), 'build');

// Android's asset packager strips the .gz suffix from gzip assets and exposes the decompressed bytes
// under the suffix-less path. Convert the duel bundle before generating the Service Worker manifest so
// both precache and runtime request the exact path that will exist in the APK.
if (process.env.VITE_ANDROID_APK === 'true') {
  const gzipPath = resolve(root, 'dist/ocgcore/duel.json.gz');
  const jsonPath = resolve(root, 'dist/ocgcore/duel.json');
  let gzipBytes;
  try { gzipBytes = readFileSync(gzipPath); }
  catch (cause) { throw new Error('Android APK build is missing dist/ocgcore/duel.json.gz.', { cause }); }
  const jsonBytes = gunzipSync(gzipBytes);
  const parsed = JSON.parse(jsonBytes.toString('utf8'));
  if (!Array.isArray(parsed.cards) || !parsed.cards.length || !parsed.scripts
    || typeof parsed.scripts !== 'object' || !parsed.scripts['constant.lua'] || !parsed.scripts['utility.lua']) {
    throw new Error('Android APK build produced an invalid plain OCGCore duel bundle.');
  }
  writeFileSync(jsonPath, jsonBytes);
  rmSync(gzipPath);
  console.log(`Android OCGCore asset: ocgcore/duel.json (${jsonBytes.byteLength} bytes; plain JSON for AAPT)`);
}

// the full bundle only feeds trim-ocgcore.ts and is never fetched by the game
rmSync(resolve(root, 'dist/ocgcore/data.json.gz'), { force: true });
if (process.env.VITE_OFFLINE_ONLY === 'true') {
  run(fileURLToPath(new URL('./generate-offline-runtime.mjs', import.meta.url)));
}
