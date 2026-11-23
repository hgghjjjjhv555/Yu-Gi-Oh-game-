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
