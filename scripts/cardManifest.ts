/**
 * Reproducible card/resource coverage manifest.
 *
 * Run: npm run audit:cards
 * This report deliberately separates "listed in a catalog" from "usable in the real OCGCore bundle".
 * Missing generated OCGCore assets are reported as unavailable; no substitute data is fabricated.
 */
import fs, { type Dirent } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { classifyLuaCoverage, evidenceNames, fuzzCardCounts, isArabicCardMap, isManifestDuelBundle, isRecord } from './cardManifestHelpers';
import { gunzipSync } from 'node:zlib';
import { CARDS, NO_DUEL_DATA, copyLimit } from '../src/ocgcore/catalog';
import { TOKENS } from '../src/data/cards';
import { OPPONENTS } from '../src/data/decks';
import { YGO_CATALOG } from '../src/data/ygoCatalog';
import { cardImagePasscode } from '../src/data/cardImages';

type Row = Record<string, string> & { id: string; name: string; type: string };
type CardRecord = {
  id: string;
  name: string;
  passcode: string | null;
  sources: string[];
  record_type?: 'card' | 'token';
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

function readJson(file: string): unknown | undefined {
  const absolute = path.resolve(root, file);
  try { return JSON.parse(fs.readFileSync(absolute, 'utf8')) as unknown; }
  catch (error) {
    if (isRecord(error) && error.code === 'ENOENT') return undefined;
    throw new Error(`Cannot read JSON file ${absolute}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function imageIndex(assetDirectory: string): Map<string, string[]> {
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
  visit(path.resolve(root, assetDirectory));
  return found;
}

function readDuelBundle() {
  const file = path.resolve(root, 'assets/ocgcore/duel.json.gz');
  if (!fs.existsSync(file)) return undefined;
  try {
    const parsed: unknown = JSON.parse(gunzipSync(fs.readFileSync(file)).toString('utf8'));
    if (!isManifestDuelBundle(parsed)) throw new Error('bundle schema mismatch: expected cards with string id/name/type fields and string-valued scripts/systemStrings');
    return parsed;
  } catch (error) {
    throw new Error(`Cannot read generated OCGCore bundle ${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function readEvidence(file: string): Set<string> | null {
  const parsed = readJson(file);
  if (parsed === undefined) return null;
  const names = evidenceNames(parsed);
  if (!names) throw new Error(`Invalid evidence file ${path.resolve(root, file)}: expected a string array or cards/names string list.`);
  return names;
}

function readArabicCards(): Record<string, [string, string]> | null {
  const file = 'assets/i18n/cards/ar.json';
  const parsed = readJson(file);
  if (parsed === undefined) return null;
  if (!isRecord(parsed) || !isArabicCardMap(parsed.cards)) throw new Error(`Invalid Arabic card translations ${path.resolve(root, file)}: expected cards map entries [name, description].`);
  return parsed.cards;
}

function localImageMetadata(files: string[]) {
  return files.map(file => {
    const bytes = fs.readFileSync(path.resolve(root, file));
    return { path: file, size_bytes: bytes.byteLength, sha256: createHash('sha256').update(bytes).digest('hex') };
  });
}

function getLocalPasscodeMatches(card: CardRecord, imageFiles: Map<string, string[]>): string[] {
  if (!card.passcode) return [];
  return [...(imageFiles.get(card.passcode.toLowerCase()) ?? [])].sort();
}

const cards = new Map<string, CardRecord>();
const runtimeCards = new Map(CARDS.map(card => [card.id, card]));
const runtimeTokens = new Map(Object.values(TOKENS).map(token => [token.id, token]));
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
    record_type: runtimeTokens.has(id) ? 'token' : 'card',
    kind: raw.kind, monster_type: raw.monsterType, level: raw.level, atk: raw.atk, def: raw.def,
    ygo_code: raw.code, source_image_ref: raw.image ?? null,
  });
}
for (const token of Object.values(TOKENS)) {
  const existing = cards.get(token.id);
  cards.set(token.id, {
    ...existing,
    id: token.id, name: token.name,
    passcode: cardImagePasscode(token.id) ?? existing?.passcode ?? null,
    sources: [...new Set([...(existing?.sources ?? []), 'runtimeTokenCatalog'])],
    record_type: 'token',
    kind: token.kind, monster_type: token.mtype, level: token.lv, atk: token.atk, def: token.def,
  });
}
for (const card of CARDS) {
  const existing = cards.get(card.id);
  const passcode = cardImagePasscode(card.id) ?? existing?.passcode ?? null;
  cards.set(card.id, {
    ...existing,
    id: card.id, name: card.name, passcode,
    sources: [...new Set([...(existing?.sources ?? []), 'runtimeCatalog'])],
    record_type: 'card',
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
// Face coverage and Field Mat crops are separate inventories: a cropped background must never count as a full card face.
const fullCardImages = imageIndex('assets/cards/full');
const croppedFieldArtImages = imageIndex('assets/cards/cropped');
const smoke = readEvidence('coverage/smoke.json');
const fuzz = readEvidence('coverage/exercised.json');
const ocgcoreFuzz = readJson('reports/ocgcore-fuzz.json');
const ocgcoreFuzzCardCounts = fuzzCardCounts(ocgcoreFuzz);
const ocgcoreFuzzCardCodes = new Set(Object.keys(ocgcoreFuzzCardCounts));
const manifestPasscodes = new Set<string>();
for (const card of cards.values()) {
  if (card.passcode) manifestPasscodes.add(String(Number(card.passcode)));
}
const observedFuzzManifestRecords = [...cards.values()].filter(card =>
  Boolean(card.passcode) && ocgcoreFuzzCardCodes.has(String(Number(card.passcode))),
);
const fuzzObservedManifestRecordCounts = new Map<string, number>();
for (const card of observedFuzzManifestRecords) {
  const code = String(Number(card.passcode));
  fuzzObservedManifestRecordCounts.set(code, (fuzzObservedManifestRecordCounts.get(code) ?? 0) + 1);
}
const ocgcoreFuzzMatchedPasscodes = [...ocgcoreFuzzCardCodes]
  .filter(code => manifestPasscodes.has(code))
  .sort((a, b) => Number(a) - Number(b));
const ocgcoreFuzzOutsideManifestCodes = [...ocgcoreFuzzCardCodes]
  .filter(code => !manifestPasscodes.has(code))
  .sort((a, b) => Number(a) - Number(b));
const ocgcoreFuzzDuplicateManifestCodes = [...fuzzObservedManifestRecordCounts]
  .filter(([, records]) => records > 1)
  .sort(([a], [b]) => Number(a) - Number(b))
  .map(([passcode]) => {
    const matchingRecords = [...cards.values()].filter(card =>
      Boolean(card.passcode) && String(Number(card.passcode)) === passcode,
    );
    const cdbRow = rowsById.get(passcode);
    return {
      passcode, manifest_records: matchingRecords.length,
      cdb_row_present: Boolean(cdbRow), cdb_row_id: cdbRow ? Number(cdbRow.id) : null,
      cdb_name: cdbRow?.name ?? null, cdb_type_flags: cdbRow ? safeNumber(cdbRow.type) ?? null : null,
      records: matchingRecords.map(card => ({
        id: card.id, name: card.name, record_type: card.record_type ?? 'card', sources: [...card.sources],
        runtime_card_present: runtimeCards.has(card.id), runtime_token_present: runtimeTokens.has(card.id),
        ygo_code: card.ygo_code ?? null, source_image_ref: card.source_image_ref ?? null,
        runtime_art_ref: card.runtime_art_ref ?? null,
      })),
    };
  });
const ocgcoreFuzzProvenance = ocgcoreFuzz ? {
  total_unique_observed_passcodes: ocgcoreFuzzCardCodes.size,
  unique_observed_passcodes_in_manifest: ocgcoreFuzzMatchedPasscodes.length,
  observed_passcodes_outside_manifest: ocgcoreFuzzOutsideManifestCodes,
  observed_passcodes_outside_manifest_cdb_details: ocgcoreFuzzOutsideManifestCodes.map(passcode => {
    const row = rowsById.get(passcode);
    return {
      passcode,
      cdb_row_present: Boolean(row),
      cdb_name: row?.name ?? null,
      cdb_type_flags: row ? safeNumber(row.type) ?? null : null,
    };
  }),
  duplicate_manifest_records_for_observed_passcodes: ocgcoreFuzzDuplicateManifestCodes,
} : null;
const runtimeTokenProvenance = [...cards.values()]
  .filter(card => runtimeTokens.has(card.id))
  .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
  .map(card => {
    const passcode = card.passcode ? String(Number(card.passcode)) : null;
    const row = passcode ? rowsById.get(passcode) : undefined;
    const nameRow = row ?? rowsByName.get(normalizeName(card.name));
    const scriptName = passcode ? `c${Number(passcode)}.lua` : null;
    const script = scriptName ? scripts[scriptName] : undefined;
    const candidateScriptName = !script && nameRow ? `c${Number(nameRow.id)}.lua` : null;
    const typeFlags = row ? safeNumber(row.type) ?? null : null;
    const luaStatus = classifyLuaCoverage({
      bundleAvailable: Boolean(bundle), exactCdbMatch: Boolean(row),
      nameOnlyCdbMatch: !row && Boolean(nameRow), exactScriptPresent: Boolean(script),
      typeFlags, isToken: true,
    });
    return {
      id: card.id, name: card.name, passcode, sources: [...card.sources],
      cdb: {
        status: row ? 'passcode_match' : nameRow ? 'name_match_only' : bundle ? 'missing' : 'bundle_not_generated',
        row_id: row ? Number(row.id) : null, row_name: row?.name ?? null, type_flags: typeFlags,
        candidate_name_row_id: !row && nameRow ? Number(nameRow.id) : null,
      },
      lua: { status: luaStatus, script: script ? scriptName : null, candidate_script_by_name: candidateScriptName },
      image: { source_image_ref: card.source_image_ref ?? null, image_passcode: passcode },
    };
  });
const cdbGapProvenance = [...cards.values()]
  .filter(card => {
    const code = card.passcode ? String(Number(card.passcode)) : null;
    return !(code && rowsById.has(code));
  })
  .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
  .map(card => {
    const code = card.passcode ? String(Number(card.passcode)) : null;
    const nameRow = rowsByName.get(normalizeName(card.name));
    return {
      id: card.id, name: card.name, passcode: code, sources: [...card.sources],
      record_type: card.record_type ?? 'card',
      status: nameRow ? 'name_match_only' : bundle ? 'missing' : 'bundle_not_generated',
      candidate_name_row_id: nameRow ? Number(nameRow.id) : null,
      candidate_name_row_name: nameRow?.name ?? null,
      runtime_card_present: runtimeCards.has(card.id), runtime_token_present: runtimeTokens.has(card.id),
      no_duel_data: Boolean(runtimeCards.has(card.id) && NO_DUEL_DATA.has(card.id)),
    };
  });
const arabicGapProvenance = [...cards.values()]
  .map(card => {
    const numericPasscode = card.passcode ? Number(card.passcode) : 0;
    const arabic = numericPasscode && arabicCards
      ? arabicCards[card.passcode!] ?? arabicCards[String(numericPasscode).padStart(8, '0')]
      : undefined;
    const namePresent = Boolean(arabic?.[0]);
    const textPresent = Boolean(arabic?.[1]);
    const status = !arabicCards ? 'translation_file_missing'
      : namePresent && textPresent ? 'name_and_text_present'
        : namePresent ? 'name_only' : textPresent ? 'text_only'
          : card.passcode ? 'missing_for_passcode' : 'no_passcode';
    return { card, status, namePresent, textPresent };
  })
  .filter(item => item.status === 'missing_for_passcode' || item.status === 'no_passcode')
  .sort((a, b) => a.card.name.localeCompare(b.card.name) || a.card.id.localeCompare(b.card.id))
  .map(({ card, status, namePresent, textPresent }) => ({
    id: card.id, name: card.name, passcode: card.passcode, sources: [...card.sources],
    status, name_present: namePresent, text_present: textPresent,
    runtime_card_present: runtimeCards.has(card.id), runtime_token_present: runtimeTokens.has(card.id),
  }));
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
  const scriptName = numericPasscode ? `c${numericPasscode}.lua` : null;
  const script = scriptName ? scripts[scriptName] : undefined;
  const candidateScriptName = !script && nameRow ? `c${Number(nameRow.id)}.lua` : null;
  const candidateScript = candidateScriptName ? scripts[candidateScriptName] : undefined;
  const typeFlags = row ? safeNumber(row.type) ?? null : null;
  const runtimeCard = runtimeCards.get(card.id);
  const runtimeToken = runtimeTokens.get(card.id);
  const noDuelData = Boolean(runtimeCard && NO_DUEL_DATA.has(card.id));
  const luaStatus = classifyLuaCoverage({
    bundleAvailable: Boolean(bundle),
    exactCdbMatch: Boolean(row),
    nameOnlyCdbMatch: !row && Boolean(nameRow),
    exactScriptPresent: Boolean(script),
    typeFlags,
    isToken: Boolean(runtimeToken),
  });
  const numericReferences = script
    ? [...new Set([...script.matchAll(/\b(\d{4,10})\b/g)].map(match => Number(match[1]))
      .filter(code => code !== numericPasscode && Number.isSafeInteger(code) && code > 0))].sort((a, b) => a - b)
    : [];
  const knownCardReferences = numericReferences.filter(code => rowsById.has(String(code)));
  const referencedScriptFiles = numericReferences.filter(code => scriptNames.has(`c${code}.lua`));
  const localFullFaces = getLocalPasscodeMatches(card, fullCardImages);
  const localFieldCrops = getLocalPasscodeMatches(card, croppedFieldArtImages);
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
  const ocgcoreFuzzObservationCount = numericPasscode ? ocgcoreFuzzCardCounts[String(numericPasscode)] ?? 0 : 0;
  
  const characterNames = [...(characterDecks.get(card.id) ?? [])].sort();
  return {
    ...card,
    cdb: {
      status: cdbMatch,
      row_id: row ? Number(row.id) : null,
      row_name: row?.name ?? null,
      type_flags: typeFlags,
      candidate_name_row_id: !row && nameRow ? Number(nameRow.id) : null,
      candidate_name_row_name: !row ? nameRow?.name ?? null : null,
    },
    lua: {
      status: luaStatus,
      script: script ? scriptName : null,
      candidate_script_by_name: candidateScript ? candidateScriptName : null,
      potential_numeric_references: numericReferences,
      known_card_reference_rows: knownCardReferences,
      referenced_card_script_files_present: referencedScriptFiles,
    },
    image: {
      source_reference_present: Boolean(card.source_image_ref),
      runtime_art_reference_present: Boolean(card.runtime_art_ref),
      local_status: localFullFaces.length ? 'local_match' : 'no_local_match',
      local_full_face_files: localFullFaces,
      local_full_face_metadata: localImageMetadata(localFullFaces),
      local_field_crop_files: localFieldCrops,
      local_field_crop_metadata: localImageMetadata(localFieldCrops),
      local_resolver_available: Boolean(card.passcode),
      local_full_face_path: card.passcode ? `/cards/full/${card.passcode}.jpg` : null,
      local_field_crop_path: card.passcode ? `/cards/cropped/${card.passcode}.jpg` : null,
      external_resolver_available: false,
      external_provider: null,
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
      runtime_card_present: Boolean(runtimeCard),
      runtime_token_present: Boolean(runtimeToken),
      deck_status: runtimeCard ? noDuelData ? 'excluded_no_duel_data' : 'playable_catalog_card'
        : runtimeToken ? 'token_only_not_deckable' : 'not_in_runtime_catalog',
      no_duel_data: runtimeCard ? noDuelData : null,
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
      ocgcore_fuzz_observed: ocgcoreFuzzCardCodes.has(String(numericPasscode)),
      ocgcore_fuzz_observation_count: ocgcoreFuzzObservationCount,
      test_source_mentions_name: testNameMentioned,
      note: 'A source-name mention is not proof of execution or a passing behavior test.',
    },
  };
});

const count = (predicate: (card: typeof manifest[number]) => boolean) => manifest.filter(predicate).length;
const summary = {
  generated_at: new Date().toISOString(),
  ocgcore_fuzz_provenance: ocgcoreFuzzProvenance,
  provenance: {
    runtime_token_records: runtimeTokenProvenance,
    runtime_token_lua_status_counts: runtimeTokenProvenance.reduce((counts, item) => {
      counts[item.lua.status] = (counts[item.lua.status] ?? 0) + 1;
      return counts;
    }, {} as Record<string, number>),
    cdb_gap_records: cdbGapProvenance,
    arabic_gap_records: arabicGapProvenance,
    source_image_without_local_face_records: manifest
      .filter(card => card.image.source_reference_present && card.image.local_full_face_files.length === 0)
      .map(card => ({
        id: card.id, name: card.name, passcode: card.passcode, source_image_ref: card.source_image_ref ?? null,
        local_status: card.image.local_status, local_files: card.image.local_full_face_files,
        license_status: card.image.license_status,
      })),
  },
  source_counts: { ygo_catalog: YGO_CATALOG.length, runtime_catalog: CARDS.length, runtime_token_catalog: runtimeTokens.size, unique_ids: manifest.length },
  ocgcore_bundle: bundle ? {
    status: 'available',
    cdb_rows: rows.length,
    lua_scripts: scriptNames.size,
  } : { status: 'not_generated_or_missing', cdb_rows: null, lua_scripts: null },
  cards: {
    with_passcode: count(card => Boolean(card.passcode)),
    runtime_catalog_cards: count(card => card.rules.runtime_card_present),
    runtime_token_records: count(card => card.rules.runtime_token_present),
    source_catalog_only_records: count(card => card.sources.includes('ygoCatalog') && !card.rules.runtime_card_present && !card.rules.runtime_token_present),
    cdb_passcode_match: count(card => card.cdb.status === 'passcode_match'),
    cdb_name_only_match: count(card => card.cdb.status === 'name_match_only'),
    cdb_missing_or_unavailable: count(card => card.cdb.status === 'missing' || card.cdb.status === 'bundle_not_generated'),
    direct_lua_script_present: count(card => card.lua.status === 'script_present'),
    normal_monster_no_script_required: count(card => card.lua.status === 'normal_monster_no_script_required'),
    token_no_script_required: count(card => card.lua.status === 'token_no_script_required'),
    name_only_lua_candidates_unverified: count(card => card.lua.status === 'name_only_candidate_unverified'),
    cdb_missing_without_exact_script: count(card => card.lua.status === 'cdb_missing'),
    exact_cdb_script_missing_review: count(card => card.lua.status === 'script_missing_review'),
    source_image_references_present: count(card => card.image.source_reference_present),
    runtime_art_references_present: count(card => card.image.runtime_art_reference_present),
    local_full_face_match: count(card => card.image.local_full_face_files.length > 0),
    local_field_art_crop_match: count(card => card.image.local_field_crop_files.length > 0),
    local_image_resolver_configured: count(card => card.image.local_resolver_available),
    external_image_resolver_configured: count(card => card.image.external_resolver_available),
    arabic_name_and_text_present: count(card => card.arabic.status === 'name_and_text_present'),
    arabic_missing_for_passcode: count(card => card.arabic.status === 'missing_for_passcode'),
    arabic_records_without_passcode: count(card => card.arabic.status === 'no_passcode'),
    no_duel_data_exclusions: count(card => card.rules.no_duel_data),
    cards_listed_in_premade_character_decks: count(card => card.character_library.current_premade_decks.length > 0),
    smoke_exercised: smoke ? count(card => card.evidence.smoke_exercised === true) : null,
    fuzz_observed: fuzz ? count(card => card.evidence.fuzz_observed === true) : null,
    ocgcore_fuzz_observed_manifest_records: ocgcoreFuzz ? observedFuzzManifestRecords.length : null,
    ocgcore_fuzz_observed_unique_manifest_passcodes: ocgcoreFuzz ? ocgcoreFuzzMatchedPasscodes.length : null,
    ocgcore_fuzz_observed_passcodes_outside_manifest: ocgcoreFuzz ? ocgcoreFuzzOutsideManifestCodes.length : null,
  },
  limitations: [
    'CDB/Lua status is unavailable until assets/ocgcore/duel.json.gz has been generated by npm run prepare:ocgcore.',
    'Lua scripts are counted as present only when the script passcode matches an exact CDB row; name-only script matches are reported as unverified candidates.',
    'Normal monsters without effects and runtime tokens do not require a per-card Lua effect script; cards without exact CDB rows remain unresolved.',
    'The legacy YGO catalog and runtime duel catalog are different sets; source-only cards are not automatically playable. Tokens are tracked separately from deck cards.',
    'A configured local image path does not prove that the private image file exists on this machine; local file presence and hashes are measured separately.',
    'Full card faces under assets/cards/full and Field Mat crops under assets/cards/cropped are inventoried separately; a crop never counts as a complete card face.',
    'Source image references (for example legacy .bmp filenames) do not mean those image files are included locally.',
    'Local image matching is passcode-filename based; local files include byte sizes and SHA-256 hashes but still require art and licensing review.',
    'The runtime card-image resolver is local-only; it has no remote image proxy or fallback.',
    'Lua numeric references are candidate references only; literals also include constants and flags, so they are not a proven dependency graph.',
    'Smoke/fuzz evidence is only as current as the coverage JSON artifacts present when this report is generated.',
    'OCGCore fuzz-observed counts come from card passcodes in actual OCGCore messages/prompts and internal queried-zone snapshots during the seeded run; queried zones can include hidden engine state unavailable to a player, so this is not a player-visible-card metric. An unobserved card is not necessarily broken, and an observed card is not thereby behaviorally validated.',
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
  '## OCGCore fuzz passcode provenance',
  '',
  `- Unique passcodes observed in raw OCGCore fuzz messages/snapshots: ${summary.ocgcore_fuzz_provenance?.total_unique_observed_passcodes ?? 'not available'}`,
  `- Unique observed passcodes represented in this manifest: ${summary.ocgcore_fuzz_provenance?.unique_observed_passcodes_in_manifest ?? 'not available'}`,
  `- Observed passcodes outside this manifest: ${summary.ocgcore_fuzz_provenance?.observed_passcodes_outside_manifest?.join(', ') ?? 'not available'}`,
  `- Duplicate manifest records for observed passcodes: ${(summary.ocgcore_fuzz_provenance?.duplicate_manifest_records_for_observed_passcodes ?? []).map(item => `${item.passcode} (x${item.manifest_records})`).join(', ') || 'none'}`,
  '',
  'Interpretation: the row count and distinct passcode count are different metrics; an OCGCore observation is not proof of player-visible exposure or full card behavior.',
  '',
  '## Duplicate manifest passcode records',
  '',
  '| Passcode | Records | CDB row | Manifest identities |',
  '|---|---:|---|---|',
  ...(summary.ocgcore_fuzz_provenance?.duplicate_manifest_records_for_observed_passcodes ?? []).map(item =>
    `| ${item.passcode} | ${item.manifest_records} | ${item.cdb_row_present ? `${item.cdb_row_id}: ${item.cdb_name} (type ${item.cdb_type_flags})` : 'not found'} | ${item.records.map(record => `${record.id} ${record.name} [${record.sources.join('+')}]`).join('; ')} |`,
  ),
  '',
  '## Runtime token record provenance',
  '',
  `- Runtime token records: ${summary.provenance.runtime_token_records.length}`,
  `- Lua status counts: ${Object.entries(summary.provenance.runtime_token_lua_status_counts).map(([status, count]) => `${status}=${count}`).join(', ')}`,
  '| ID | Token | Artwork passcode | Exact CDB row | Lua status | Script | Sources |',
  '|---|---|---:|---|---|---|---|',
  ...summary.provenance.runtime_token_records.map(item =>
    `| ${item.id} | ${item.name} | ${item.passcode ?? 'none'} | ${item.cdb.status}${item.cdb.row_id ? ` #${item.cdb.row_id}` : ''} | ${item.lua.status} | ${item.lua.script ?? 'none'} | ${item.sources.join('+')} |`,
  ),
  '',
  '## CDB and Arabic source gaps',
  '',
  '| ID | Name | Passcode | CDB status | NO_DUEL_DATA | Arabic status |',
  '|---|---|---:|---|---|---|',
  ...summary.provenance.cdb_gap_records.map(item =>
    `| ${item.id} | ${item.name} | ${item.passcode ?? 'none'} | ${item.status}${item.candidate_name_row_id ? ` (name row #${item.candidate_name_row_id})` : ''} | ${item.no_duel_data ? 'yes' : 'no'} | ${summary.provenance.arabic_gap_records.find(gap => gap.id === item.id)?.status ?? 'see per-card Arabic fields'} |`,
  ),
  '',
  `- Arabic gap records: ${summary.provenance.arabic_gap_records.length}`,
  `- Source-art references without a local full face: ${summary.provenance.source_image_without_local_face_records.length}`,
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
console.log('Manifest item-level provenance counts:', JSON.stringify({
  duplicate_passcode_keys: summary.ocgcore_fuzz_provenance?.duplicate_manifest_records_for_observed_passcodes?.length ?? 0,
  runtime_token_records: summary.provenance.runtime_token_records.length,
  cdb_gap_records: summary.provenance.cdb_gap_records.length,
  arabic_gap_records: summary.provenance.arabic_gap_records.length,
  source_art_records_without_local_faces: summary.provenance.source_image_without_local_face_records.length,
}));
console.log(`Wrote reports/card-coverage-manifest.json and reports/card-coverage-manifest.md (${manifest.length} cards).`);
