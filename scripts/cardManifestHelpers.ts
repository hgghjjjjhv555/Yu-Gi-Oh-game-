export type LuaCoverageStatus =
  | 'bundle_not_generated'
  | 'script_present'
  | 'normal_monster_no_script_required'
  | 'token_no_script_required'
  | 'name_only_candidate_unverified'
  | 'cdb_missing'
  | 'script_missing_review';

export function classifyLuaCoverage(input: {
  bundleAvailable: boolean;
  exactCdbMatch: boolean;
  nameOnlyCdbMatch: boolean;
  exactScriptPresent: boolean;
  typeFlags: number | null;
  isToken?: boolean;
}): LuaCoverageStatus {
  if (!input.bundleAvailable) return 'bundle_not_generated';
  // A same-name row can be a different printing or legacy record; never treat its script as exact.
  if (!input.exactCdbMatch) return input.nameOnlyCdbMatch ? 'name_only_candidate_unverified' : 'cdb_missing';
  if (input.exactScriptPresent) return 'script_present';
  if (input.isToken) return 'token_no_script_required';
  const normalMonster = input.typeFlags !== null
    && (input.typeFlags & 0x1) !== 0
    && (input.typeFlags & 0x10) !== 0;
  return normalMonster ? 'normal_monster_no_script_required' : 'script_missing_review';
}

export type ManifestCdbRow = Record<string, string> & { id: string; name: string; type: string };
export type ManifestDuelBundle = { cards: ManifestCdbRow[]; scripts: Record<string, string>; systemStrings?: Record<string, string> };

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isStringRecord(value: unknown): value is Record<string, string> {
  return isRecord(value) && Object.values(value).every(item => typeof item === 'string');
}

export function isManifestDuelBundle(value: unknown): value is ManifestDuelBundle {
  if (!isRecord(value) || !Array.isArray(value.cards) || !isStringRecord(value.scripts)) return false;
  if (value.systemStrings !== undefined && !isStringRecord(value.systemStrings)) return false;
  return value.cards.every((row: unknown) => isStringRecord(row) && typeof row.id === 'string' && row.id.length > 0 && typeof row.name === 'string' && typeof row.type === 'string');
}

export function isArabicCardMap(value: unknown): value is Record<string, [string, string]> {
  return isRecord(value) && Object.values(value).every(entry => Array.isArray(entry) && entry.length === 2 && typeof entry[0] === 'string' && typeof entry[1] === 'string');
}

export function evidenceNames(value: unknown): Set<string> | null {
  if (Array.isArray(value)) return value.every(item => typeof item === 'string') ? new Set(value) : null;
  if (!isRecord(value)) return null;
  if (Array.isArray(value.cards)) {
    const names = value.cards.map(card => typeof card === 'string' ? card : isRecord(card) && typeof card.name === 'string' ? card.name : null);
    return names.every((name): name is string => name !== null) ? new Set(names) : null;
  }
  if (Array.isArray(value.names) && value.names.every(name => typeof name === 'string')) return new Set(value.names);
  return null;
}

export function fuzzCardCounts(value: unknown): Record<string, number> {
  if (!isRecord(value) || value.observed_card_counts === undefined) return {};
  if (!isRecord(value.observed_card_counts)) throw new Error('Invalid OCGCore fuzz report: observed_card_counts must be an object.');
  const entries = Object.entries(value.observed_card_counts);
  if (!entries.every((entry): entry is [string, number] => typeof entry[1] === 'number' && Number.isSafeInteger(entry[1]) && entry[1] >= 0)) {
    throw new Error('Invalid OCGCore fuzz report: card counts must be non-negative safe integers.');
  }
  return Object.fromEntries(entries);
}