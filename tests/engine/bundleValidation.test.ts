import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { test } from 'node:test';
import { parseBundle, validateBundle } from '../../src/ocgcore/bundle.ts';

const row = (id = '89631139') => ({
  id, alias: '0', setcode: '0', type: '17', level: '4', attribute: '1', race: '1',
  atk: '1900', def: '1600', name: 'Test Card', desc: 'A test card.', str1: null,
});
const bundle = () => ({ cards: [row()], scripts: { 'constant.lua': '-- constants', 'utility.lua': '-- helpers', 'c89631139.lua': '-- effect' }, systemStrings: { '1': 'Draw' } });
const arrayBuffer = (bytes: Uint8Array) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;

test('validates and parses raw JSON card bundles', async () => {
  const result = await parseBundle(new TextEncoder().encode(JSON.stringify(bundle())).buffer);
  assert.equal(result.cards.length, 1);
  assert.equal(result.cards[0].id, '89631139');
  assert.equal(result.scripts['constant.lua'], '-- constants');
});

test('validates and parses gzip card bundles', async () => {
  const compressed = gzipSync(Buffer.from(JSON.stringify(bundle())));
  const result = await parseBundle(arrayBuffer(compressed));
  assert.equal(result.cards[0].name, 'Test Card');
});

test('rejects duplicate card passcodes instead of silently overwriting them', () => {
  const input = bundle();
  input.cards.push(row());
  assert.throws(() => validateBundle(input), /duplicate or out-of-range passcode/);
});

test('rejects malformed passcodes and non-integer engine fields', () => {
  const badId = bundle();
  badId.cards[0].id = '0';
  assert.throws(() => validateBundle(badId), /invalid passcode/);

  const badType = bundle();
  badType.cards[0].type = 'monster';
  assert.throws(() => validateBundle(badType), /invalid type/);
});

test('rejects incomplete script maps and unsafe script paths', () => {
  const missing = bundle();
  delete (missing.scripts as Record<string, string>)['utility.lua'];
  assert.throws(() => validateBundle(missing), /required utility.lua is missing/);

  const unsafe = bundle();
  (unsafe.scripts as Record<string, string>)['../evil.lua'] = 'bad';
  assert.throws(() => validateBundle(unsafe), /malformed script entry/);
});

test('rejects malformed locale text and empty/truncated downloads', async () => {
  const invalidLocale = bundle();
  invalidLocale.systemStrings = { '1': 42 as unknown as string };
  assert.throws(() => validateBundle(invalidLocale), /systemStrings/);
  await assert.rejects(parseBundle(new ArrayBuffer(0)), /empty or truncated/);
  await assert.rejects(parseBundle(new TextEncoder().encode('{x').buffer), error => {
    assert.match((error as Error).message, /could not decompress or parse/);
    assert.ok((error as Error & { cause?: unknown }).cause instanceof SyntaxError);
    return true;
  });
  await assert.rejects(parseBundle(arrayBuffer(Uint8Array.from([0x1f, 0x8b, 0x00, 0x01]))), error => {
    assert.match((error as Error).message, /could not decompress or parse/);
    assert.ok((error as Error & { cause?: unknown }).cause instanceof Error);
    return true;
  });
});

test('rejects CDB integers outside the signed/unsigned field widths', () => {
  const cases: [keyof ReturnType<typeof row>, string][] = [
    ['alias', '-1'], ['alias', '4294967296'],
    ['setcode', '9223372036854775808'], ['setcode', '-9223372036854775809'],
    ['type', '-1'], ['type', '4294967296'],
    ['level', '4294967296'], ['attribute', '4294967296'],
    ['race', '9223372036854775808'], ['race', '-9223372036854775809'],
    ['atk', '2147483648'], ['atk', '-2147483649'],
    ['def', '2147483648'], ['def', '-2147483649'],
  ];
  for (const [field, value] of cases) {
    const input = bundle();
    input.cards[0][field] = value as never;
    assert.throws(() => validateBundle(input), new RegExp(`out-of-range ${field}`), `${field}=${value}`);
  }
});

test('accepts CDB integer boundaries without JavaScript precision loss', () => {
  const input = bundle();
  Object.assign(input.cards[0], {
    alias: '4294967295', setcode: '-9223372036854775808', type: '4294967295',
    level: '4294967295', attribute: '4294967295', race: '9223372036854775807',
    atk: '-2147483648', def: '2147483647',
  });
  assert.equal(validateBundle(input).cards.length, 1);
});
