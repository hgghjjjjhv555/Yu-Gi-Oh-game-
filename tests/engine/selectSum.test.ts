import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OcgLocation, OcgMessageType, OcgResponseType } from 'ocgcore-wasm';
import { t } from '../../src/i18n';
import { canReachExactSelectSum, canReachGreaterSelectSum, orderedSelectSumResponseIndices, selectSumAlternatives, validSelectSumCombination } from '../../src/ocgcore/selectSum';
import { cpuChoice, decision } from '../../src/ocgcore/choices';
import { validResponseFor } from '../../src/ocgcore/responseValidation';

test('packed sum parameters preserve a zero low-half alternative', () => {
  assert.deepEqual(selectSumAlternatives(5), [5]);
  assert.deepEqual(selectSumAlternatives(0x00010000), [0, 1]);
  assert.deepEqual(selectSumAlternatives(0x00010005), [5, 1]);
  assert.deepEqual(selectSumAlternatives(0), [], 'Core rejects a raw zero sum_param before emitting SELECT_SUM');
  assert.deepEqual(selectSumAlternatives(0x80000001), [1], 'signed negative high-half is not an exact-sum alternative');
});

test('a packed low-zero alternative is valid before, but not as, the final exact-sum candidate', () => {
  const packedLowZero = 0x00010000;
  assert.equal(canReachExactSelectSum([{ amount: packedLowZero }, { amount: 4 }], 4), true,
    'pinned Core recurses past a packed low-zero contribution without reducing the accumulator');
  assert.equal(canReachExactSelectSum([{ amount: 4 }, { amount: packedLowZero }], 4), false,
    'pinned Core requires the final candidate itself to complete the positive remaining sum');
  assert.equal(canReachExactSelectSum([{ amount: packedLowZero }], 4), false);
  assert.equal(canReachExactSelectSum([{ amount: 0 }], 4), false,
    'the Lua wrapper rejects a raw zero packed value before a prompt is emitted');
  assert.equal(canReachExactSelectSum([], 4), false);

  const mandatoryLowZero = [{ amount: packedLowZero }];
  const optionalFour = [{ amount: 4 }];
  assert.equal(validSelectSumCombination(mandatoryLowZero, optionalFour, [0], 4, false), true,
    'the fixed mandatory low-zero alternative remains in Core order before the final optional material');
  assert.deepEqual(orderedSelectSumResponseIndices(mandatoryLowZero, optionalFour, [0], 4, false), [0]);

  assert.equal(canReachGreaterSelectSum([{ amount: packedLowZero }, { amount: 5 }], 5), false,
    'greater-sum minimality must not count a removable zero-low alternative');
});

test('exact SELECT_SUM mirrors Core ordered recursion and keeps zero contributions', () => {
  const zeroThenFour = [{ amount: 0x00010000 }, { amount: 4 }];
  assert.equal(canReachExactSelectSum(zeroThenFour, 4), true,
    'the low zero contribution may be selected before the final Level-4 card');
  assert.equal(canReachExactSelectSum([...zeroThenFour].reverse(), 4), false,
    'the pinned Core checks exact equality only at the final response candidate');
  assert.equal(canReachExactSelectSum([{ amount: 4 }], 4), true);
  assert.equal(canReachExactSelectSum([{ amount: 0 }], 4), false);
});

test('SelectWithSumGreater mirrors Core signed packed alternatives and minimum/maximum bounds', () => {
  assert.equal(canReachGreaterSelectSum([{ amount: 0x00010000 }, { amount: 0x00040003 }], 4), true);
  assert.equal(canReachGreaterSelectSum([{ amount: 2 }, { amount: 3 }], 6), false);
  assert.equal(canReachGreaterSelectSum([{ amount: 2 }, { amount: 3 }], 5), true);
  assert.equal(canReachGreaterSelectSum([{ amount: 0x80000001 }], 1), true,
    'Core reads the upper half as signed int32 and uses the low value as the maximum');
  assert.equal(canReachGreaterSelectSum([{ amount: 0x80000001 }], 2), false);
  assert.equal(canReachGreaterSelectSum([{ amount: 0 }], 1), false,
    'raw zero is rejected by the CardScripts wrapper');
  assert.equal(canReachGreaterSelectSum([], 1), false);
});

test('SELECT_SUM adapter accepts numeric WASM flags and boolean fixtures', () => {
  const exactCandidates = [{ code: 101, amount: 0x00010000 }, { code: 102, amount: 4 }];
  for (const select_max of [0, false] as const) {
    const message = {
      type: OcgMessageType.SELECT_SUM, player: 0,
      selects: exactCandidates, selects_must: [], amount: 4, min: 2, max: 2, select_max,
    } as Parameters<typeof decision>[0];
    assert.equal(decision(message, code => String(code)).selection?.valid([0, 1]), true,
      'zero/false must select exact-sum semantics');
  }

  const greaterCandidates = [{ code: 201, amount: 2 }, { code: 202, amount: 3 }];
  for (const select_max of [1, true] as const) {
    const message = {
      type: OcgMessageType.SELECT_SUM, player: 0,
      selects: greaterCandidates, selects_must: [], amount: 4, min: 0, max: 0, select_max,
    } as Parameters<typeof decision>[0];
    const prompt = decision(message, code => String(code));
    assert.equal(prompt.selection?.valid([0, 1]), true,
      'one/true and Core min=0/max=0 must select greater-sum semantics');
    assert.equal(prompt.selection?.valid([]), false, 'greater sum requires at least one legal candidate');
    assert.deepEqual(prompt.selection?.response([1, 0]),
      { type: OcgResponseType.SELECT_SUM, indicies: [1, 0] },
      'greater-sum preserves the selected response order');
    assert.equal(validResponseFor(message, { type: OcgResponseType.SELECT_SUM, indicies: [0, 1] }), true);
    assert.equal(validResponseFor(message, { type: OcgResponseType.SELECT_SUM, indicies: [] }), false);
  }
});

test('SELECT_SUM UI and CPU normalize optional response order into a Core-accepted sequence', () => {
  const message = {
    type: OcgMessageType.SELECT_SUM, player: 0,
    selects: [{ code: 101, amount: 0x00010000 }, { code: 102, amount: 4 }],
    selects_must: [], amount: 4, min: 2, max: 2, select_max: false,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.deepEqual(prompt.selection?.labels, ['101 · 0/1', '102 · 4']);
  assert.equal(prompt.selection?.valid([0, 1]), true);
  assert.equal(prompt.selection?.valid([1, 0]), true);
  assert.deepEqual(prompt.selection?.response([1, 0]),
    { type: OcgResponseType.SELECT_SUM, indicies: [0, 1] },
    'the response adapter orders the chosen set so the pinned Core accepts it');
  assert.deepEqual(cpuChoice(prompt, 'hard', () => 0.5),
    { type: OcgResponseType.SELECT_SUM, indicies: [0, 1] });
  assert.equal(validResponseFor(message, {
    type: OcgResponseType.SELECT_SUM, indicies: [1, 0],
  }), false, 'the validator checks the exact order that Core will receive');
});

test('mandatory SELECT_SUM materials remain included and cannot be cancelled', () => {
  const message = {
    type: OcgMessageType.SELECT_SUM, player: 0,
    selects: [{ code: 200, amount: 7 }],
    selects_must: [{ code: 100, amount: 0x00010008 }],
    amount: 8, min: 1, max: 1, select_max: false,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.equal(prompt.selection?.valid([0]), true);
  assert.deepEqual(cpuChoice(prompt, 'hard', () => 0.5),
    { type: OcgResponseType.SELECT_SUM, indicies: [0] });
  assert.equal(validResponseFor(message, null), false);
  assert.equal(validResponseFor(message, { type: OcgResponseType.SELECT_SUM, indicies: [0] }), true);
});


test('greater SELECT_SUM honours max=0 as an unbounded count and enforces minimal sum bounds', () => {
  const message = {
    type: OcgMessageType.SELECT_SUM, player: 0,
    selects: [{ code: 301, amount: 2 }, { code: 302, amount: 3 }, { code: 303, amount: 4 }],
    selects_must: [], amount: 5, min: 2, max: 0, select_max: 1,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.ok(prompt.selection);
  assert.equal(prompt.selection.valid([0, 1]), true, '2 + 3 reaches the threshold');
  assert.equal(prompt.selection.valid([0, 2]), true, '2 + 4 reaches the threshold');
  assert.equal(prompt.selection.valid([1, 2]), true, '3 + 4 reaches the threshold');
  assert.equal(prompt.selection.valid([0, 1, 2]), false,
    'the Core greater-sum rule rejects an over-complete group when one card can be removed and the threshold still holds');
  assert.equal(prompt.selection.valid([0]), false, 'the Core min count still applies when max is zero');
  assert.equal(prompt.selection.valid([0, 0]), false, 'duplicate candidates must be rejected');
  assert.deepEqual(prompt.selection.response([2, 1]),
    { type: OcgResponseType.SELECT_SUM, indicies: [2, 1] },
    'greater-sum responses preserve the Core candidate ordering selected by the user');
  assert.equal(validResponseFor(message, {
    type: OcgResponseType.SELECT_SUM, indicies: [2, 1],
  }), true, 'the response validator must treat max=0 as unbounded');
  assert.equal(validResponseFor(message, {
    type: OcgResponseType.SELECT_SUM, indicies: [0, 1, 2],
  }), false, 'the response validator must apply the same greater-sum minimality check');
});

test('SELECT_SUM fixed mandatory order is preserved for packed zero-contribution alternatives (synthetic contract only)', () => {
  const mandatoryZero = [{ amount: 0x00010000 }];
  const optionalFour = [{ amount: 4 }];
  assert.equal(validSelectSumCombination(mandatoryZero, optionalFour, [0], 4, false), true,
    'the fixed mandatory zero contribution is processed before the final optional Level-4 contribution');
  assert.deepEqual(orderedSelectSumResponseIndices(mandatoryZero, optionalFour, [0], 4, false), [0]);

  const mandatoryFour = [{ amount: 4 }];
  const optionalZero = [{ amount: 0x00010000 }];
  assert.equal(validSelectSumCombination(mandatoryFour, optionalZero, [0], 4, false), false,
    'the adapter must not reorder a mandatory material behind an optional zero/one alternative');
  assert.deepEqual(orderedSelectSumResponseIndices(mandatoryFour, optionalZero, [0], 4, false), [0],
    'invalid synthetic input is preserved by the response formatter and must be rejected before submission');
});

test('SELECT_SUM rejects duplicate, fractional and out-of-range response indices', () => {
  const message = {
    type: OcgMessageType.SELECT_SUM, player: 0,
    selects: [{ code: 401, amount: 2 }, { code: 402, amount: 3 }],
    selects_must: [], amount: 5, min: 2, max: 2, select_max: 0,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.ok(prompt.selection);
  for (const indices of [[0, 0], [0, 2], [0, 1.5], [], [1, 0, 1]]) {
    assert.equal(prompt.selection.valid(indices), false, 'invalid selection: ' + JSON.stringify(indices));
    assert.equal(validResponseFor(message, {
      type: OcgResponseType.SELECT_SUM, indicies: indices,
    }), false, 'invalid response: ' + JSON.stringify(indices));
  }
  assert.equal(validResponseFor(message, {
    type: OcgResponseType.SELECT_SUM, indicies: [0, 1],
  }), true);
});

test('response validator permits null only when the Core prompt allows cancellation', () => {
  assert.equal(validResponseFor({
    type: OcgMessageType.SELECT_CHAIN, player: 0, selects: [], forced: false,
  } as Parameters<typeof validResponseFor>[0], null), true);
  assert.equal(validResponseFor({
    type: OcgMessageType.SELECT_CHAIN, player: 0, selects: [], forced: true,
  } as Parameters<typeof validResponseFor>[0], null), false);
  assert.equal(validResponseFor({
    type: OcgMessageType.SELECT_CARD, player: 0, selects: [], min: 0, max: 1, can_cancel: true,
  } as Parameters<typeof validResponseFor>[0], null), true);
  assert.equal(validResponseFor({
    type: OcgMessageType.SELECT_CARD, player: 0, selects: [], min: 1, max: 1, can_cancel: false,
  } as Parameters<typeof validResponseFor>[0], null), false);
});


test('SELECT_SUM response ordering preserves distinct physical indices for duplicate-code candidates', () => {
  const mandatory = [{ amount: 1 }];
  const selectable = [
    { amount: 0x00010000, code: 60694662, controller: 0, location: 4, sequence: 0 },
    { amount: 2, code: 60694662, controller: 0, location: 4, sequence: 1 },
    { amount: 4, code: 13039848, controller: 0, location: 4, sequence: 2 },
  ];
  const submitted = [2, 1, 0];
  assert.equal(validSelectSumCombination(mandatory, selectable, submitted, 7, false), true);
  const ordered = orderedSelectSumResponseIndices(mandatory, selectable, submitted, 7, false);
  assert.deepEqual([...ordered].sort((a, b) => a - b), [0, 1, 2],
    'two cards with the same passcode remain separate physical selection indices');
  assert.notEqual(ordered.at(-1), 0,
    'the packed zero-low alternative must not occupy the final Core response position');
  assert.equal(validSelectSumCombination(mandatory, selectable, [0, 0], 7, false), false,
    'reusing one physical candidate index cannot satisfy an exact sum');
});

test('SELECT_SUM duplicate passcodes identify controller, zone and physical sequence without changing response indices', () => {
  const duplicateCode = 5053103;
  const message = {
    type: OcgMessageType.SELECT_SUM,
    player: 0,
    selects: [
      { code: duplicateCode, amount: 4, controller: 0, location: OcgLocation.MZONE, sequence: 1 },
      { code: duplicateCode, amount: 4, controller: 1, location: OcgLocation.MZONE, sequence: 0 },
      { code: duplicateCode, amount: 4, controller: 0, location: OcgLocation.HAND, sequence: 0 },
    ],
    selects_must: [],
    amount: 4,
    min: 1,
    max: 1,
    select_max: 1,
  } as Parameters<typeof decision>[0];

  const prompt = decision(message, code => code === duplicateCode ? 'Battle Ox' : String(code));
  assert.ok(prompt.selection);
  const labels = prompt.selection.labels;
  assert.equal(labels.length, 3);
  assert.equal(new Set(labels).size, 3, 'same-passcode physical candidates must not be visually interchangeable');
  assert.ok(labels[0].includes(t('Your')) && labels[0].includes(t('Monster')) && labels[0].includes('#2'),
    'own Monster Zone copy must show its controller, zone and physical sequence');
  assert.ok(labels[1].includes(t('Opponent')) && labels[1].includes(t('Monster')) && labels[1].includes('#1'),
    'opponent Monster Zone copy must remain explicitly distinguishable');
  assert.ok(labels[2].includes(t('Your')) && labels[2].includes(t('Hand')) && labels[2].includes('#1'),
    'own Hand copy must remain distinct from both field copies');

  for (const index of [0, 1, 2]) {
    assert.equal(prompt.selection.valid([index]), true,
      'each original candidate index must retain its own legal response');
  }
  assert.deepEqual(prompt.selection.response([1]),
    { type: OcgResponseType.SELECT_SUM, indicies: [1] },
    'choosing the opponent physical copy must preserve its original Core index');
  assert.equal(validResponseFor(message, {
    type: OcgResponseType.SELECT_SUM, indicies: [1],
  }), true, 'Lockstep validator must accept the exact physical candidate index');
});

test('SELECT_SUM min/max bounds count only optional physical indices while mandatory values remain fixed', () => {
  const message = {
    type: OcgMessageType.SELECT_SUM,
    player: 0,
    selects: [
      { code: 60694662, amount: 2, controller: 0, location: 4, sequence: 0 },
      { code: 60694662, amount: 2, controller: 0, location: 4, sequence: 1 },
      { code: 13039848, amount: 4, controller: 0, location: 4, sequence: 2 },
    ],
    selects_must: [{ code: 5053103, amount: 4, controller: 0, location: 4, sequence: 3 }],
    amount: 8,
    min: 2,
    max: 2,
    select_max: 0,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.ok(prompt.selection);
  assert.equal(prompt.selection.valid([0]), false, 'min=2 rejects one optional material');
  assert.equal(prompt.selection.valid([0, 1]), true,
    'two distinct Level-2 copies plus mandatory Level-4 reach the exact target of 8');
  assert.equal(prompt.selection.valid([0, 1, 2]), false, 'max=2 rejects three optional indices');
  assert.equal(validResponseFor(message, {
    type: OcgResponseType.SELECT_SUM, indicies: [0, 1],
  }), true);
  assert.equal(validResponseFor(message, {
    type: OcgResponseType.SELECT_SUM, indicies: [0, 1, 2],
  }), false);
});


test('SELECT_SUM duplicate passcodes identify every supported physical zone and overlay slot', () => {
  const duplicateCode = 5053103;
  const message = {
    type: OcgMessageType.SELECT_SUM,
    player: 0,
    selects: [
      { code: duplicateCode, amount: 1, controller: 0, location: OcgLocation.DECK, sequence: 2 },
      { code: duplicateCode, amount: 1, controller: 0, location: OcgLocation.HAND, sequence: 3 },
      { code: duplicateCode, amount: 1, controller: 0, location: OcgLocation.SZONE, sequence: 2 },
      { code: duplicateCode, amount: 1, controller: 0, location: OcgLocation.GRAVE, sequence: 0 },
      { code: duplicateCode, amount: 1, controller: 1, location: OcgLocation.REMOVED, sequence: 1 },
      { code: duplicateCode, amount: 1, controller: 1, location: OcgLocation.EXTRA, sequence: 0 },
      { code: duplicateCode, amount: 1, controller: 0, location: OcgLocation.MZONE, sequence: 3, overlay_sequence: 0 },
      { code: duplicateCode, amount: 1, controller: 0, location: OcgLocation.MZONE, sequence: 3, overlay_sequence: 1 },
    ],
    selects_must: [],
    amount: 1,
    min: 1,
    max: 1,
    select_max: 1,
  } as Parameters<typeof decision>[0];

  const prompt = decision(message, code => code === duplicateCode ? 'Battle Ox' : String(code));
  assert.ok(prompt.selection);
  const labels = prompt.selection.labels;
  assert.equal(labels.length, 8);
  assert.equal(new Set(labels).size, 8,
    'same-code cards in all supported physical zones and overlay slots must remain distinguishable');

  assert.ok(labels[0].includes(t('Your')) && labels[0].includes(t('Deck')) && labels[0].includes('#3'));
  assert.ok(labels[1].includes(t('Your')) && labels[1].includes(t('Hand')) && labels[1].includes('#4'));
  assert.ok(labels[2].includes(t('Your')) && labels[2].includes(t('Spell/Trap')) && labels[2].includes('#3'));
  assert.ok(labels[3].includes(t('Your')) && labels[3].includes(t('Graveyard')) && labels[3].includes('#1'));
  assert.ok(labels[4].includes(t('Opponent')) && labels[4].includes(t('Banished')) && labels[4].includes('#2'));
  assert.ok(labels[5].includes(t('Opponent')) && labels[5].includes(t('Extra Deck')) && labels[5].includes('#1'));
  assert.ok(labels[6].includes(t('Your')) && labels[6].includes(t('Monster'))
    && labels[6].includes(t('Material')) && labels[6].includes('#1'));
  assert.ok(labels[7].includes(t('Your')) && labels[7].includes(t('Monster'))
    && labels[7].includes(t('Material')) && labels[7].includes('#2'));

  for (let index = 0; index < labels.length; index++) {
    assert.equal(prompt.selection.valid([index]), true);
    assert.deepEqual(prompt.selection.response([index]),
      { type: OcgResponseType.SELECT_SUM, indicies: [index] },
      'presentation metadata must not rewrite the original Core candidate index');
  }
});

test('SELECT_SUM rejects malformed packed values and preserves multi-card mandatory prefix order', () => {
  for (const amount of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 0x1_0000_0000]) {
    assert.deepEqual(selectSumAlternatives(amount), [], 'malformed packed value: ' + String(amount));
    assert.equal(canReachExactSelectSum([{ amount }], 4), false);
    assert.equal(canReachGreaterSelectSum([{ amount }], 4), false);
  }

  const fixedMandatory = [
    { amount: 0x00010000 },
    { amount: 4 },
  ];
  assert.equal(canReachExactSelectSum(fixedMandatory, 4), true,
    'a low-zero mandatory material may precede the final positive mandatory value');

  const reversedMandatory = [...fixedMandatory].reverse();
  assert.equal(canReachExactSelectSum(reversedMandatory, 4), false,
    'Core rejects a low-zero mandatory material in the final position when no positive contribution remains');
  assert.equal(validSelectSumCombination(reversedMandatory, [], [], 4, false), false,
    'the adapter must not reorder fixed mandatory materials to bypass the Core final-position rule');
});
