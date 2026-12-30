// Cuts the full Project Ignis bundle (every card ever printed) down to what this game can put in a duel, so phones
// download and parse a fraction of it. Kept: every card in the catalog, its alias, and, transitively, every card a
// kept script names by passcode (tokens, "listed names", cards an effect summons or searches), plus all the shared
// utility scripts. Only the database columns the game reads are kept.
//
// Cards listed in src/ocgcore/overrides.ts get their 2004 script and text.
//
// Input: assets/ocgcore/data.json.gz (written by prepare-ocgcore.mjs). Output: assets/ocgcore/duel.json.gz.
import { existsSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contentFingerprint } from './contentFingerprint.mjs';
import { ocgcoreWasmIdentity } from './ocgcoreRuntimeIdentity.mjs';
import { isStampedOutputUsable } from './stampedOutput.mjs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { CARDS } from '../src/ocgcore/catalog';
import { cardCatalog, type Bundle, type DatabaseRow } from '../src/ocgcore/data';
import { applyOverrides } from '../src/ocgcore/overrides';
import { verifyLocalOcgcoreBundle, writeLocalOcgcoreBundleManifest } from './offlineOcgcoreBundle.mjs';

const assets = resolve('assets/ocgcore');
const input = resolve(assets, 'data.json.gz');
const output = resolve(assets, 'duel.json.gz');
const stamp = resolve(assets, 'duel.revision');
// When the full upstream checkout is absent, accept only a complete committed runtime bundle.
if (!existsSync(input)) {
  const bundled = verifyLocalOcgcoreBundle();
  if (bundled.ok) {
    console.log(`Using verified committed OCGCore runtime bundle: ${bundled.cards} cards, ${bundled.scripts} scripts, ${bundled.bytes} bytes.`);
    process.exit(0);
  }
  throw new Error(`No full OCGCore source cache or valid committed runtime bundle is available: ${bundled.reason}`);
}
// Fingerprint the exact engine inputs used by online duels: upstream prepared card/script/locale revisions, the
// locked OCGCore WASM package, the trimmed card bundle, and every TS source tree that affects rules/projection/text.
// This deliberately hashes more than immediate imports so stale bundles cannot pass the multiplayer handshake.
function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(path) : entry.isFile() && entry.name.endsWith('.ts') ? [path] : [];
  });
}
const lockfile = JSON.parse(readFileSync(resolve('package-lock.json'), 'utf8')) as unknown;
const wasmIdentity = ocgcoreWasmIdentity(lockfile);
const fingerprintInputs = [
  input,
  resolve(assets, 'revision'),
  fileURLToPath(import.meta.url),
  fileURLToPath(new URL('./contentFingerprint.mjs', import.meta.url)),
  fileURLToPath(new URL('./ocgcoreRuntimeIdentity.mjs', import.meta.url)),
  ...['src/ocgcore', 'src/data', 'src/i18n'].flatMap(sourceFiles),
];
const version = `3-${contentFingerprint(fingerprintInputs, `node=${process.version};format=duel-bundle-v3;ocgcore-wasm=${wasmIdentity}`)}`;
if (isStampedOutputUsable(output, stamp, version)) {
  const bundled = verifyLocalOcgcoreBundle();
  if (bundled.ok) process.exit(0);
}

const full = JSON.parse(gunzipSync(readFileSync(input)).toString('utf8')) as Bundle;
const rows = new Map(full.cards.map((row) => [Number(row.id), row]));
const catalog = cardCatalog(full);

const keep = new Set<number>();
const queue: number[] = [];
const add = (code: number) => {
  if (!code || keep.has(code) || !rows.has(code)) return;
  keep.add(code);
  queue.push(code);
};
for (const card of CARDS) {
  try { add(catalog.codeFor(card.id)); } catch { /* not in Project Ignis: the duel reports it the same way */ }
}
const TOKEN = 0x4000;
const isCardScript = (name: string) => /^c\d+\.lua$/.test(name);
const utility = Object.keys(full.scripts).filter((name) => !isCardScript(name));
const mentioned = (source: string) => [...source.matchAll(/\b\d{4,10}\b/g)].map(([n]) => Number(n));
for (const name of utility) mentioned(full.scripts[name]).forEach(add);
while (queue.length) {
  const code = queue.pop()!;
  add(Number(rows.get(code)!.alias));
  // Scripts often make their tokens as `id+1`, `id+2`…: keep tokens numbered just after a kept card.
  for (let next = code + 1; next <= code + 6; next++) if (Number(rows.get(next)?.type ?? 0) & TOKEN) add(next);
  const script = full.scripts[`c${code}.lua`];
  if (script) mentioned(script).forEach(add);
}

const columns = ['id', 'alias', 'setcode', 'type', 'level', 'attribute', 'race', 'atk', 'def', 'name', 'desc'];
const slim = (row: DatabaseRow) => Object.fromEntries(Object.entries(row)
  .filter(([key, value]) => columns.includes(key) || (/^str\d+$/.test(key) && value)));
const scripts: Record<string, string> = {};
for (const name of utility) scripts[name] = full.scripts[name];
for (const code of keep) {
  const script = full.scripts[`c${code}.lua`];
  if (script) scripts[`c${code}.lua`] = script;
}
const bundle = { cards: full.cards.filter((row) => keep.has(Number(row.id))).map(slim) as DatabaseRow[], scripts, systemStrings: full.systemStrings };
// 2004 versions of cards whose current errata plays differently (src/ocgcore/overrides.ts)
applyOverrides(bundle);
const zipped = gzipSync(JSON.stringify(bundle), { level: 9 });
writeFileSync(`${output}.tmp`, zipped);
renameSync(`${output}.tmp`, output);
writeFileSync(stamp, version);
const localBundle = writeLocalOcgcoreBundleManifest();
console.log(`OCGCore duel data: ${bundle.cards.length} of ${full.cards.length} cards, ${Object.keys(scripts).length} scripts, ${(zipped.length / 1e6).toFixed(2)} MB; verified local bundle SHA-256 ${localBundle.sha256}`);
