/**
 * Reproducible card/resource coverage manifest.
 *
 * Run: npm run audit:cards
 * This report deliberately separates "listed in a catalog" from "usable in the real OCGCore bundle".
 * Missing generated OCGCore assets are reported as unavailable; no substitute data is fabricated.
 */
import fs, { type Dirent } from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { CARDS, NO_DUEL_DATA, copyLimit } from '../src/ocgcore/catalog';
import { OPPONENTS } from '../src/data/decks';
import { YGO_CATALOG } from '../src/data/ygoCatalog';
import { cardImagePasscode } from '../src/data/cardImages';

type Row = Record<string, string>;
type CardRecord = {
  id: string;
  name: string;
  passcode: string | null;
  sources: string[];
  kind?: string;
  monster_type?: string;
  level?: number;
  atk?: number;
  def?: number;
  ygo_code?: number;
  source_image_ref?: string | null;
  runtime_art_ref?: string | null;
};

const root = process.cwd();
const imageExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.avif']);
const ignoredDirectories = new Set(['.git', 'node_modules', 'dist', 'coverage', '.next', '.vite']);
const normalizeName = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');
const safeNumber = (value: unknown): number | undefined => {
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
};

function readJson(file: string): any | undefined {
  try { return JSON.parse(fs.readFileSync(path.resolve(root, file), 'utf8')); }
  catch { return undefined; }
}

function imageIndex(): Map<string, string[]> {
  const found = new Map<string, string[]>();
  const visit = (directory: string) => {
    let entries: Dirent[];
    try { entries = fs.readdirSync(directory, { withFileTypes: true }); }
    catch { return; }
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (!ignoredDirectories.has(entry.name)) visit(path.join(directory, entry.name));
        continue;
      }
      if (!entry.isFile() || !imageExtensions.has(path.extname(entry.name).toLowerCase())) continue;
      const key = path.basename(entry.name, path.extname(entry.name)).toLowerCase();
      const relative = path.relative(root, path.join(directory, entry.name)).split(path.sep).join('/');
      found.set(key, [...(found.get(key) ?? []), relative]);
    }
  };
  visit(root);
  return found;
}

function readDuelBundle() {
  const file = path.resolve(root, 'assets/ocgcore/duel.json.gz');
  if (!fs.existsSync(file)) return undefined;
  try {
    const parsed = JSON.parse(gunzipSync(fs.readFileSync(file)).toString('utf8'));
    if (!Array.isArray(parsed.cards) || !parsed.scripts || typeof parsed.scripts !== 'object') return undefined;
    return parsed as { cards: Row[]; scripts: Record<string, string>; systemStrings?: Record<string, string> };
  } catch (error) {
    throw new Error(`Cannot read generated OCGCore bundle ${file}: ${String(error)}`);
  }
}

function readEvidence(file: string): Set<string> | null {
  const parsed = readJson(file);
  if (Array.isArray(parsed)) return new Set(parsed.map(String));
  if (parsed && Array.isArray(parsed.cards)) return new Set(parsed.cards.map((card: any) => String(card.name ?? card)));
  if (parsed && Array.isArray(parsed.names)) return new Set(parsed.names.map(String));
  return null;
}

function readArabicCards(): Record<string, [string, string]> | null {
  const parsed = readJson('assets/i18n/cards/ar.json');
  return parsed && parsed.cards && typeof parsed.cards === 'object' ? parsed.cards : null;
}

function getLocalMatches(card: CardRecord, imageFiles: Map<string, string[]>): string[] {
  const matches = new Set<string>();
  if (card.passcode) for (const file of imageFiles.get(card.passcode.toLowerCase()) ?? []) matches.add(file);
  if (card.source_image_ref) {
    const basename = path.basename(card.source_image_ref).replace(/\.[^.]+$/, '').toLowerCase();
    for (const file of imageFiles.get(basename) ?? []) matches.add(file);
    if (fs.existsSync(path.resolve(root, card.source_image_ref))) matches.add(card.source_image_ref);
  }
  if (card.runtime_art_ref && !/^https?:\/\//i.test(card.runtime_art_ref)) {
    const basename = path.basename(card.runtime_art_ref).replace(/\.[^.]+$/, '').toLowerCase();
    for (const file of imageFiles.get(basename) ?? []) matches.add(file);
    if (fs.existsSync(path.resolve(root, card.runtime_art_ref))) matches.add(card.runtime_art_ref);
  }
  return [...matches].sort();
}

const cards = new Map<string, CardRecord>();
const runtimeCards = new Map(CARDS.map(card => [card.id, card]));
const characterDecks = new Map<string, Set<string>>();
for (const opponent of OPPONENTS) {
  for (const id of [...opponent.deck.main, ...opponent.deck.extra]) {
    const names = characterDecks.get(id) ?? new Set<string>();
    names.add(opponent.name);
    characterDecks.set(id, names);
  }
}
for (const raw of YGO_CATALOG) {
  const id = `ygo_${raw.code}`;
  const passcode = cardImagePasscode(id) ?? (raw.passcode ? String(Number(raw.passcode)) : null);
  cards.set(id, {
    id, name: raw.name, passcode, sources: ['ygoCatalog'],
    kind: raw.kind, monster_type: raw.monsterType, level: raw.level, atk: raw.atk, def: raw.def,
    ygo_code: raw.code, source_image_ref: raw.image ?? null,
  });
}
for (const card of CARDS) {
  const existing = cards.get(card.id);
  const passcode = cardImagePasscode(card.id) ?? existing?.passcode ?? null;
  cards.set(card.id, {
    ...existing,
    id: card.id, name: card.name, passcode,
    sources: [...new Set([...(existing?.sources ?? []), 'runtimeCatalog'])],
    kind: card.kind, monster_type: card.mtype, level: card.lv, atk: card.atk, def: card.def,
    source_image_ref: existing?.source_image_ref ?? null,
    runtime_art_ref: card.art || null,
  });
}

const bundle = readDuelBundle();
const rows = bundle?.cards ?? [];
const rowsById = new Map(rows.map(row => [String(row.id), row]));
const rowsByName = new Map(rows.map(row => [normalizeName(row.name), row]));
const scripts = bundle?.scripts ?? {};
const scriptNames = new Set(Object.keys(scripts));
const arabicCards = readArabicCards();
const images = imageIndex();
const smoke = readEvidence('coverage/smoke.json');
const fuzz = readEvidence('coverage/exercised.json');
const testFiles: string[] = [];
const walkTests = (directory: string) => {
  let entries: Dirent[];
  try { entries = fs.readdirSync(directory, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) walkTests(full);
    else if (entry.isFile() && entry.name.endsWith('.test.ts')) testFiles.push(full);
  }
};
walkTests(path.resolve(root, 'tests'));
const testSource = testFiles.map(file => fs.readFileSync(file, 'utf8')).join('\n');

const manifest = [...cards.values()].sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id)).map(card => {
  const numericPasscode = card.passcode ? Number(card.passcode) : 0;
  const row = numericPasscode ? rowsById.get(String(numericPasscode)) : undefined;
  const nameRow = row ?? rowsByName.get(normalizeName(card.name));
  const cdbMatch = row ? 'passcode_match' : nameRow ? 'name_match_only' : bundle ? 'missing' : 'bundle_not_generated';
  const scriptCode = nameRow ? Number(nameRow.id) : numericPasscode;
  const scriptName = scriptCode ? `c${scriptCode}.lua` : null;
  const script = scriptName ? scripts[scriptName] : undefined;
  const numericReferences = script
    ? [...new Set([...script.matchAll(/\b(\d{4,10})\b/g)].map(match => Number(match[1]))
      .filter(code => code !== scriptCode && Number.isSafeInteger(code) && code > 0))].sort((a, b) => a - b)
    : [];
  const knownCardReferences = numericReferences.filter(code => rowsById.has(String(code)));
  const referencedScriptFiles = numericReferences.filter(code => scriptNames.has(`c${code}.lua`));
  const localImages = getLocalMatches(card, images);
  const arabic = card.passcode && arabicCards
    ? arabicCards[card.passcode] ?? arabicCards[String(numericPasscode).padStart(8, '0')]
    : undefined;
  const arabicNamePresent = Boolean(arabic?.[0]);
  const arabicTextPresent = Boolean(arabic?.[1]);
  const arabicStatus = !arabicCards ? 'translation_file_missing'
    : arabicNamePresent && arabicTextPresent ? 'name_and_text_present'
      : arabicNamePresent ? 'name_only'
        : arabicTextPresent ? 'text_only'
          : card.passcode ? 'missing_for_passcode' : 'no_passcode';
  const testNameMentioned = testSource.includes(`'${card.name}'`) || testSource.includes(`"${card.name}"`);
  const noDuelData = NO_DUEL_DATA.has(card.id);
  const runtimeCard = runtimeCards.get(card.id);
  const characterNames = [...(characterDecks.get(card.id) ?? [])].sort();
  return {
    ...card,
    cdb: {
      status: cdbMatch,
      row_id: nameRow ? Number(nameRow.id) : null,
      row_name: nameRow?.name ?? null,
      type_flags: nameRow ? safeNumber(nameRow.type) ?? null : null,
    },
    lua: {
      status: bundle ? script ? 'script_present' : 'no_direct_script_in_trimmed_bundle' : 'bundle_not_generated',
      script: scriptName && script ? scriptName : null,
      potential_numeric_references: numericReferences,
      known_card_reference_rows: knownCardReferences,
      referenced_card_script_files_present: referencedScriptFiles,
      // Absence of a direct Lua file is not automatically a bug: some procedures are native to OCGCore.
    },
    image: {
      local_status: localImages.length ? 'local_match' : 'no_local_match',
      local_files: localImages,
      external_resolver_available: Boolean(card.passcode),
      external_provider: card.passcode ? 'images.ygoprodeck.com via wsrv.nl proxy' : null,
      external_fetch_verified: false,
      license_status: 'not_verified',
    },
    arabic: {
      status: arabicStatus,
      name_present: arabicNamePresent,
      text_present: arabicTextPresent,
      source: 'Arab Duelists community translation; not an official Konami translation',
    },
    rules: {
      no_duel_data: noDuelData,
      runtime_mode: 'MODE_GOAT',
      modern_mechanics_support: 'partial; do not infer full legality from catalog presence',
      current_project_copy_limit: runtimeCard ? copyLimit(runtimeCard) : null,
    },
    character_library: {
      current_premade_decks: characterNames,
      status: characterNames.length ? 'listed_in_current_premade_decks' : 'not_listed_in_current_premades',
      completeness: 'partial; does not represent every anime, manga, film, game, or historical appearance',
    },
    evidence: {
      smoke_exercised: smoke ? smoke.has(card.name) : null,
      fuzz_observed: fuzz ? fuzz.has(card.name) : null,
      test_source_mentions_name: testNameMentioned,
      note: 'A source-name mention is not proof of execution or a passing behavior test.',
    },
  };
});

const count = (predicate: (card: typeof manifest[number]) => boolean) => manifest.filter(predicate).length;
const summary = {
  generated_at: new Date().toISOString(),
  source_counts: { ygo_catalog: YGO_CATALOG.length, runtime_catalog: CARDS.length, unique_ids: manifest.length },
  ocgcore_bundle: bundle ? {
    status: 'available',
    cdb_rows: rows.length,
    lua_scripts: scriptNames.size,
  } : { status: 'not_generated_or_missing', cdb_rows: null, lua_scripts: null },
  cards: {
    with_passcode: count(card => Boolean(card.passcode)),
    cdb_passcode_match: count(card => card.cdb.status === 'passcode_match'),
    cdb_name_only_match: count(card => card.cdb.status === 'name_match_only'),
    cdb_missing_or_unavailable: count(card => card.cdb.status === 'missing' || card.cdb.status === 'bundle_not_generated'),
    direct_lua_script_present: count(card => card.lua.status === 'script_present'),
    local_image_match: count(card => card.image.local_status === 'local_match'),
    external_image_resolver_configured: count(card => card.image.external_resolver_available),
    arabic_name_and_text_present: count(card => card.arabic.status === 'name_and_text_present'),
    no_duel_data_exclusions: count(card => card.rules.no_duel_data),
    cards_listed_in_premade_character_decks: count(card => card.character_library.current_premade_decks.length > 0),
    smoke_exercised: smoke ? count(card => card.evidence.smoke_exercised === true) : null,
    fuzz_observed: fuzz ? count(card => card.evidence.fuzz_observed === true) : null,
  },
  limitations: [
    'CDB/Lua status is unavailable until assets/ocgcore/duel.json.gz has been generated by npm run prepare:ocgcore.',
    'No direct Lua script does not prove a broken card; OCGCore may implement native procedures and effects.',
    'External image resolver configured does not prove that a remote image can currently be fetched.',
    'Local image matching is filename/reference based and requires manual review for art correctness and licensing.',
    'Lua numeric references are candidate references only; literals also include constants and flags, so they are not a proven dependency graph.',
    'Lua numeric references are candidate references only; literals also include constants and flags, so they are not a proven dependency graph.',
    'Smoke/fuzz evidence is only as current as the coverage JSON artifacts present when this report is generated.',
    'MODE_GOAT is the current OCGCore mode; catalog presence does not imply Modern format legality or full mechanic support.',
  ],
};

const outputDirectory = path.resolve(root, 'reports');
fs.mkdirSync(outputDirectory, { recursive: true });
fs.writeFileSync(path.join(outputDirectory, 'card-coverage-manifest.json'), JSON.stringify({ summary, cards: manifest }, null, 2) + '\n');
const markdown = [
  '# Card / CDB / Lua / Image / Arabic Coverage',
  '',
  `Generated: ${summary.generated_at}`,
  '',
  '## Summary',
  '',
  '| Metric | Count |',
  '|---|---:|',
  ...Object.entries(summary.cards).map(([key, value]) => `| ${key} | ${value ?? 'not available'} |`),
  '',
  '## Bundle',
  '',
  `- Status: ${summary.ocgcore_bundle.status}`,
  `- CDB rows: ${summary.ocgcore_bundle.cdb_rows ?? 'not available'}`,
  `- Lua scripts: ${summary.ocgcore_bundle.lua_scripts ?? 'not available'}`,
  '',
  '## Interpretation limits',
  '',
  ...summary.limitations.map(note => `- ${note}`),
  '',
  'Per-card details are in `card-coverage-manifest.json`.',
  '',
].join('\n');
fs.writeFileSync(path.join(outputDirectory, 'card-coverage-manifest.md'), markdown);
console.log(JSON.stringify(summary, null, 2));
console.log(`Wrote reports/card-coverage-manifest.json and reports/card-coverage-manifest.md (${manifest.length} cards).`);
