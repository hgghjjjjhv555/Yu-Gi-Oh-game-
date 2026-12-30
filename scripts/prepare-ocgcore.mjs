import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, renameSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { contentFingerprint } from './contentFingerprint.mjs';
import { verifyLocalOcgcoreBundle } from './offlineOcgcoreBundle.mjs';
import { isStampedOutputUsable } from './stampedOutput.mjs';

const assets = resolve('assets/ocgcore');
const scriptsRevision = '9a5738639924bbbf3b86c4599f3f7e70ea8711a6';
const databaseRevision = '172462f1e7405c7544cc256471d3310df6e6b7c3';
const localeRevision = '54a6e2395c532648ff762540e9615319fac4f51b';

// If local source checkouts are supplied, hash the actual files consumed below as well as their pinned
// revision. A matching Git HEAD alone does not detect modified working-tree files. The locale override
// is also external input, so its exact strings/license contents must invalidate a cached bundle.
const suppliedInputs = [];
function addLuaInputs(directory) {
  for (const folder of [directory, resolve(directory, 'official'), resolve(directory, 'pre-errata')]) {
    for (const name of readdirSync(folder).filter((entry) => entry.endsWith('.lua'))) suppliedInputs.push(resolve(folder, name));
  }
  suppliedInputs.push(resolve(directory, 'COPYING'));
}
if (process.env.OCG_SCRIPTS_DIR) addLuaInputs(resolve(process.env.OCG_SCRIPTS_DIR));
if (process.env.OCG_DATABASE_DIR) suppliedInputs.push(resolve(process.env.OCG_DATABASE_DIR, 'cards.cdb'));
if (process.env.OCG_LOCALE_DIR) {
  suppliedInputs.push(resolve(process.env.OCG_LOCALE_DIR, 'config/strings.conf'));
  suppliedInputs.push(resolve(process.env.OCG_LOCALE_DIR, 'LICENSE'));
}
const versionFingerprint = contentFingerprint([
  fileURLToPath(import.meta.url),
  fileURLToPath(new URL('./contentFingerprint.mjs', import.meta.url)),
  ...suppliedInputs,
], `schema=6;node=${process.version};scripts=${scriptsRevision};database=${databaseRevision};locale=${localeRevision};localInputs=${suppliedInputs.length}`);
const version = `6-${scriptsRevision}-${databaseRevision}-${localeRevision}-${versionFingerprint}`;
const output = resolve(assets, 'data.json.gz');
// A clean clone can build from the committed trimmed runtime bundle without fetching upstream sources.
// The manifest checks the pinned data revisions, engine-source fingerprint, licenses and compressed bytes.
if (!existsSync(output) && process.env.OCGCORE_REQUIRE_FULL_SOURCE !== 'true') {
  const bundled = verifyLocalOcgcoreBundle();
  if (bundled.ok) {
    console.log(`Using verified committed OCGCore runtime bundle: ${bundled.cards} cards, ${bundled.scripts} scripts, ${bundled.bytes} bytes.`);
    process.exit(0);
  }
}
if (!existsSync(output) && process.env.OCGCORE_REQUIRE_FULL_SOURCE === 'true') {
  console.log('Full OCGCore source requested for integration coverage; preparing pinned full CDB/Lua data in CI. This data remains untracked and is not part of the local-only runtime bundle.');
}
if (isStampedOutputUsable(output, resolve(assets, 'revision'), version)) process.exit(0);

// Explicit offline builds must never fall through to git/fetch. A valid cache above is enough;
// otherwise all source trees must already be supplied at the exact pinned revisions.
if (process.env.OCGCORE_OFFLINE === 'true') {
  const missing = [
    !process.env.OCG_SCRIPTS_DIR && 'OCG_SCRIPTS_DIR (pinned CardScripts checkout)',
    !process.env.OCG_DATABASE_DIR && 'OCG_DATABASE_DIR (pinned BabelCDB checkout)',
    !process.env.OCG_LOCALE_DIR && 'OCG_LOCALE_DIR (pinned Distribution checkout)',
  ].filter(Boolean);
  if (missing.length) {
    throw new Error(
      'OCGCORE_OFFLINE=true: no matching generated cache is available and required local sources are missing: '
      + missing.join(', ')
      + '. Supply all three local directories at their pinned revisions; no network fallback was attempted.',
    );
  }
}

console.log(`Preparing OCGCore card data with Node ${process.version}`);
const { DatabaseSync } = await import('node:sqlite').catch(error => {
  throw new Error('OCGCore card data requires Node.js 24.x with node:sqlite enabled.', { cause: error });
});

// Keep deployment Git settings from redirecting dependency checkouts into the app.
const gitEnv = { ...process.env };
const repoGitVars = execFileSync('git', ['rev-parse', '--local-env-vars'], { encoding: 'utf8' });
for (const name of repoGitVars.trim().split(/\s+/)) delete gitEnv[name];

async function localeFile(path) {
  if (process.env.OCG_LOCALE_DIR) return readFileSync(resolve(process.env.OCG_LOCALE_DIR, path), 'utf8');
  const url = `https://raw.githubusercontent.com/ProjectIgnis/Distribution/${localeRevision}/${path}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Could not download Project Ignis ${path} (HTTP ${response.status})`);
  return response.text();
}

function checkout(workspace, name, revision, supplied) {
  if (supplied) {
    const dir = resolve(supplied);
    const head = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], {
      encoding: 'utf8', env: gitEnv,
    }).trim();
    if (head !== revision) throw new Error(`${dir} must be at ${revision}`);
    return dir;
  }

  const dir = resolve(workspace, name);
  mkdirSync(dir);
  execFileSync('git', ['init', '-q', '--template=', dir], { cwd: workspace, env: gitEnv });
  const git = (...args) => execFileSync('git', [
    '--git-dir', resolve(dir, '.git'), '--work-tree', dir, ...args,
  ], { cwd: dir, env: gitEnv });
  git('fetch', '-q', '--depth=1', `https://github.com/ProjectIgnis/${name}.git`, revision);
  git('checkout', '-q', '--detach', 'FETCH_HEAD');
  return dir;
}

const workspace = mkdtempSync(resolve(tmpdir(), 'duel-origins-ocgcore-'));
try {
  const lua = checkout(workspace, 'CardScripts', scriptsRevision, process.env.OCG_SCRIPTS_DIR);
  const database = checkout(workspace, 'BabelCDB', databaseRevision, process.env.OCG_DATABASE_DIR);
  const [locale, localeLicense] = await Promise.all([localeFile('config/strings.conf'), localeFile('LICENSE')]);
  const systemStrings = Object.fromEntries(
    [...locale.matchAll(/^!system (\d+) (.+)$/gm)]
      .map(([, id, label]) => [id, label.trim()]),
  );
  const db = new DatabaseSync(resolve(database, 'cards.cdb'), { readOnly: true });
  const query = db.prepare('SELECT datas.*, texts.* FROM datas JOIN texts USING(id)');
  query.setReadBigInts(true);
  const cards = query.all();
  db.close();
  const scripts = {};
  for (const folder of [lua, resolve(lua, 'official')]) {
    for (const name of readdirSync(folder).filter(name => name.endsWith('.lua'))) scripts[name] = readFileSync(resolve(folder, name), 'utf8');
  }
  // A few cards keep their only script in pre-errata/ (Red-Eyes Darkness Metal Dragon at this revision): without one the
  // duel cannot start, so use it when official/ has none.
  const preErrata = resolve(lua, 'pre-errata');
  for (const name of readdirSync(preErrata).filter(name => name.endsWith('.lua'))) scripts[name] ??= readFileSync(resolve(preErrata, name), 'utf8');
  mkdirSync(assets, { recursive: true });
  writeFileSync(output + '.tmp', gzipSync(JSON.stringify({ cards, scripts, systemStrings }, (_key, value) => typeof value === 'bigint' ? value.toString() : value)));
  renameSync(output + '.tmp', output);
  writeFileSync(resolve(assets, 'CardScripts-COPYING'), readFileSync(resolve(lua, 'COPYING')));
  writeFileSync(resolve(assets, 'Distribution-LICENSE'), localeLicense);
  writeFileSync(resolve(assets, 'revision'), version);
} finally {
  rmSync(workspace, { recursive: true, force: true });
}
