import type { Bundle } from './data';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function integerValue(value: unknown): bigint | undefined {
  if (typeof value === 'bigint') return value;
  if (typeof value === 'number') return Number.isSafeInteger(value) ? BigInt(value) : undefined;
  if (typeof value === 'string' && /^-?\d+$/.test(value)) {
    try { return BigInt(value); } catch { return undefined; }
  }
  return undefined;
}

const U32_MAX = 0xffff_ffffn;
const I32_MIN = -0x8000_0000n;
const I32_MAX = 0x7fff_ffffn;
const I64_MIN = -0x8000_0000_0000_0000n;
const I64_MAX = 0x7fff_ffff_ffff_ffffn;
// Match the integer storage used by Project Ignis' SQLite CDB. cardData() converts these fields
// into wasm-bindgen i32/u32/i64 values; accepting a larger JSON integer would silently truncate it.
const numericRanges: Record<string, readonly [bigint, bigint]> = {
  alias: [0n, U32_MAX],
  setcode: [I64_MIN, I64_MAX],
  type: [0n, U32_MAX],
  level: [0n, U32_MAX],
  attribute: [0n, U32_MAX],
  race: [I64_MIN, I64_MAX],
  atk: [I32_MIN, I32_MAX],
  def: [I32_MIN, I32_MAX],
};

/**
 * Validate the generated card/script bundle before it reaches cardCatalog or the WASM callbacks.
 * A successful JSON parse alone is insufficient: duplicate passcodes silently overwrite one another in
 * cardCatalog, while malformed numeric fields become NaN/incorrect bitmasks inside OCGCore.
 */
export function validateBundle(value: unknown): Bundle {
  if (!isRecord(value)) throw new Error('Invalid OCGCore bundle: expected an object.');
  if (!Array.isArray(value.cards) || value.cards.length === 0)
    throw new Error('Invalid OCGCore bundle: the cards array is missing or empty.');
  if (!isRecord(value.scripts)) throw new Error('Invalid OCGCore bundle: the scripts map is missing.');

  const scriptNames = Object.keys(value.scripts);
  for (const name of scriptNames) {
    if (!/^[A-Za-z0-9_.-]+\.lua$/.test(name) || typeof value.scripts[name] !== 'string')
      throw new Error(`Invalid OCGCore bundle: malformed script entry ${JSON.stringify(name)}.`);
  }
  for (const required of ['constant.lua', 'utility.lua']) {
    if (typeof value.scripts[required] !== 'string' || !value.scripts[required])
      throw new Error(`Invalid OCGCore bundle: required ${required} is missing.`);
  }

  const ids = new Set<number>();
  for (let index = 0; index < value.cards.length; index++) {
    const row = value.cards[index];
    if (!isRecord(row)) throw new Error(`Invalid OCGCore bundle: card row ${index} is not an object.`);
    const rawId = row.id;
    if (typeof rawId !== 'string' || !/^[1-9]\d{0,9}$/.test(rawId))
      throw new Error(`Invalid OCGCore bundle: card row ${index} has an invalid passcode.`);
    const id = Number(rawId);
    if (!Number.isSafeInteger(id) || id > 0xffffffff || ids.has(id))
      throw new Error(`Invalid OCGCore bundle: duplicate or out-of-range passcode ${rawId}.`);
    ids.add(id);
    if (typeof row.name !== 'string' || typeof row.desc !== 'string')
      throw new Error(`Invalid OCGCore bundle: card ${rawId} has invalid text fields.`);
    for (const [field, [minimum, maximum]] of Object.entries(numericRanges)) {
      const parsed = integerValue(row[field]);
      if (parsed === undefined)
        throw new Error(`Invalid OCGCore bundle: card ${rawId} has invalid ${field}.`);
      if (parsed < minimum || parsed > maximum)
        throw new Error(`Invalid OCGCore bundle: card ${rawId} has out-of-range ${field}.`);
    }
    for (const [field, text] of Object.entries(row)) {
      if (/^str\d+$/.test(field) && text !== null && text !== undefined && typeof text !== 'string')
        throw new Error(`Invalid OCGCore bundle: card ${rawId} has invalid ${field}.`);
    }
  }

  if (value.systemStrings !== undefined) {
    if (!isRecord(value.systemStrings) || Object.values(value.systemStrings).some(text => typeof text !== 'string'))
      throw new Error('Invalid OCGCore bundle: systemStrings must contain only text values.');
  }

  return value as unknown as Bundle;
}

/** Parse both a raw JSON response and a gzip asset (including older iOS without DecompressionStream). */
export async function parseBundle(bytes: ArrayBuffer): Promise<Bundle> {
  if (!(bytes instanceof ArrayBuffer) || bytes.byteLength < 2)
    throw new Error('Invalid OCGCore bundle: the downloaded file is empty or truncated.');
  const head = new Uint8Array(bytes, 0, 2);
  const zipped = head[0] === 0x1f && head[1] === 0x8b;
  try {
    let parsed: unknown;
    if (!zipped) {
      parsed = JSON.parse(new TextDecoder().decode(bytes));
    } else if (typeof DecompressionStream === 'undefined') {
      // iOS before 16.4 has no DecompressionStream: gunzip in script instead (loaded only on those browsers).
      const { gunzipSync, strFromU8 } = await import('fflate');
      parsed = JSON.parse(strFromU8(gunzipSync(new Uint8Array(bytes))));
    } else {
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      parsed = JSON.parse(await new Response(stream).text());
    }
    return validateBundle(parsed);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Invalid OCGCore bundle:')) throw error;
    const wrapped = new Error('Invalid OCGCore bundle: could not decompress or parse the card data.');
    // Keep the original failure available on the Error without requiring ES2022 ErrorOptions.
    Object.defineProperty(wrapped, 'cause', { value: error, configurable: true });
    throw wrapped;
  }
}
