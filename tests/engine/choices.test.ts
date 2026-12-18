import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OcgMessageType, OcgResponseType } from 'ocgcore-wasm';
import { cpuChoice, decision } from '../../src/ocgcore/choices';

test('SELECT_CARD choice metadata preserves offered-card indexes and bounds', () => {
  const message = {
    type: OcgMessageType.SELECT_CARD,
    player: 0,
    selects: [{ code: 100, release_param: 1 }, { code: 200, release_param: 1 }],
    min: 1,
    max: 1,
    can_cancel: true,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.deepEqual(prompt.selection?.labels, ['100', '200']);
  assert.equal(prompt.selection?.valid([0]), true);
  assert.equal(prompt.selection?.valid([1]), true);
  assert.equal(prompt.selection?.valid([]), false);
  assert.equal(prompt.selection?.valid([0, 1]), false);
  assert.equal(prompt.selection?.valid([2]), false, 'out-of-range indexes must never be accepted');
  assert.equal(prompt.selection?.valid([-1]), false, 'negative indexes must never be accepted');
  assert.equal(prompt.selection?.valid([0, 0]), false, 'duplicate card indexes must never be accepted');
  assert.equal(prompt.selection?.valid([0.5]), false, 'fractional indexes must never be accepted');
  assert.deepEqual(prompt.selection?.response([1]), { type: OcgResponseType.SELECT_CARD, indicies: [1] });
  assert.deepEqual(prompt.choices[0]?.response, { type: OcgResponseType.SELECT_CARD, indicies: null });
});

test('SELECT_TRIBUTE validates unique offered indexes before reading release values', () => {
  const message = {
    type: OcgMessageType.SELECT_TRIBUTE,
    player: 0,
    selects: [{ code: 100, release_param: 1 }, { code: 200, release_param: 2 }],
    min: 2,
    max: 2,
    can_cancel: false,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.equal(prompt.selection?.valid([0, 1]), true);
  assert.equal(prompt.selection?.valid([1]), true, 'one card may satisfy the tribute value even when min is greater than one');
  assert.equal(prompt.selection?.valid([1, 1]), false);
  assert.equal(prompt.selection?.valid([2]), false);
  assert.equal(prompt.selection?.valid([-1]), false);
});

test('SELECT_UNSELECT_CARD choice indexes distinguish selectable and removable cards', () => {
  const message = {
    type: OcgMessageType.SELECT_UNSELECT_CARD,
    player: 0,
    select_cards: [{ code: 100, release_param: 1 }],
    unselect_cards: [{ code: 200, release_param: 1 }],
    can_finish: true,
    can_cancel: false,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.deepEqual(prompt.choices.map(choice => choice.response), [
    { type: OcgResponseType.SELECT_UNSELECT_CARD, index: 0 },
    { type: OcgResponseType.SELECT_UNSELECT_CARD, index: 1 },
    { type: OcgResponseType.SELECT_UNSELECT_CARD, index: null },
  ]);
});


test('ANNOUNCE_CARD gives the CPU a legal scored card choice', () => {
  const message = {
    type: OcgMessageType.ANNOUNCE_CARD,
    player: 1,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code), undefined, [
    { code: 100, score: 10 },
    { code: 200, score: 900 },
    { code: 300, score: 50 },
  ]);
  assert.deepEqual(cpuChoice(prompt, 'hard', () => 0.5), {
    type: OcgResponseType.ANNOUNCE_CARD,
    card: 200,
  });
});

test('ANNOUNCE_CARD fails explicitly when no legal candidates are supplied', () => {
  const message = {
    type: OcgMessageType.ANNOUNCE_CARD,
    player: 1,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.throws(() => cpuChoice(prompt, 'hard', () => 0.5), /no legal card to announce/i);
});

test('SORT_CARD and SORT_CHAIN preserve explicit order through the byte-safe adapter response', () => {
  const cards = [
    { code: 100, controller: 0, location: 2, sequence: 0 },
    { code: 200, controller: 0, location: 2, sequence: 1 },
    { code: 300, controller: 0, location: 2, sequence: 2 },
    { code: 400, controller: 0, location: 2, sequence: 3 },
  ];
  for (const type of [OcgMessageType.SORT_CARD, OcgMessageType.SORT_CHAIN]) {
    const message = { type, player: 0, cards } as Parameters<typeof decision>[0];
    const prompt = decision(message, code => String(code));
    assert.equal(prompt.selection?.ordered, true);
    const response = prompt.selection!.response([3, 1, 0, 2]);
    // The core consumes one byte per card; SELECT_PLACE's three-byte tuples carry the exact
    // inverse permutation in their first four bytes without the broken SORT_CARD length prefix.
    assert.deepEqual(response, {
      type: OcgResponseType.SELECT_PLACE,
      places: [
        { player: 2, location: 1, sequence: 3 },
        { player: 0, location: 0, sequence: 0 },
      ],
    });
  }
});


test('ANNOUNCE_ATTRIB maps the offered attribute mask to exact legal response values', () => {
  const message = {
    type: OcgMessageType.ANNOUNCE_ATTRIB,
    player: 0,
    available: 33,
    count: 1,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.ok(prompt.selection);
  assert.equal(prompt.selection.valid([0]), true);
  assert.equal(prompt.selection.valid([1]), true);
  assert.equal(prompt.selection.valid([2]), false);
  assert.equal(prompt.selection.valid([0, 0]), false);
  assert.equal(prompt.selection.valid([]), false);
  assert.equal(prompt.selection.valid([0, 1]), false);
  assert.deepEqual(prompt.selection.response([0]), {
    type: OcgResponseType.ANNOUNCE_ATTRIB,
    attributes: [1],
  });
  assert.deepEqual(prompt.selection.response([1]), {
    type: OcgResponseType.ANNOUNCE_ATTRIB,
    attributes: [32],
  });
});

test('SELECT_PLACE rejects unknown and repeated zone indexes', () => {
  const message = {
    type: OcgMessageType.SELECT_PLACE,
    player: 0,
    field_mask: 0,
    count: 1,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.equal(prompt.selection?.valid([0]), true);
  assert.equal(prompt.selection?.valid([prompt.selection.labels.length]), false);
  assert.equal(prompt.selection?.valid([0, 0]), false);
});

test('SELECT_DISFIELD respects the field mask and returns the exact two-controller zone tuples', () => {
  const message = {
    type: OcgMessageType.SELECT_DISFIELD,
    player: 0,
    count: 2,
    // Ground Collapse cannot choose occupied zones or the unsupported Extra Monster Zones.
    field_mask: (0xe0e0e0e0 | (1 << 1) | (1 << (16 + 3))) >>> 0,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.ok(prompt.selection);
  assert.equal(prompt.selection.labels.length, 18);
  assert.equal(prompt.selection.valid([0, 9]), true);
  assert.equal(prompt.selection.valid([0]), false, 'both requested Monster Card Zones are required');
  assert.equal(prompt.selection.valid([0, 0]), false, 'the same physical field zone cannot be selected twice');
  assert.equal(prompt.selection.valid([0, prompt.selection.labels.length]), false,
    'unknown field-zone indexes must not be accepted');
  assert.deepEqual(prompt.selection.response([0, 9]), {
    type: OcgResponseType.SELECT_DISFIELD,
    places: [
      { player: 0, location: 4, sequence: 0 },
      { player: 1, location: 4, sequence: 0 },
    ],
  });
});

test('SELECT_SUM rejects repeated and out-of-range material indexes', () => {
  const message = {
    type: OcgMessageType.SELECT_SUM,
    player: 0,
    selects: [{ code: 100, amount: 5 }],
    selects_must: [],
    amount: 5,
    min: 1,
    max: 1,
    select_max: false,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.equal(prompt.selection?.valid([0]), true);
  assert.equal(prompt.selection?.valid([1]), false);
  assert.equal(prompt.selection?.valid([0, 0]), false);
});

test('SELECT_SUM preserves positive packed-value alternatives across response order and CPU choice', () => {
  const message = {
    type: OcgMessageType.SELECT_SUM,
    player: 0,
    selects: [{ code: 34334692, amount: (1 << 16) | 8 }, { code: 74677422, amount: 7 }],
    selects_must: [],
    amount: 8,
    min: 2,
    max: 2,
    select_max: false,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.ok(prompt.selection);
  assert.equal(prompt.selection.valid([0, 1]), true,
    'the packed Ritual Raven value may contribute Level 1 alongside the Level 7 material');
  assert.equal(prompt.selection.valid([1, 0]), true,
    'response index order must not change an exact-sum result');
  assert.equal(prompt.selection.valid([0]), false, 'the minimum of two materials must be enforced');
  assert.equal(prompt.selection.valid([1]), false, 'the scalar Level 7 alone must not satisfy eight');
  const cpu = cpuChoice(prompt, 'hard', () => 0.5);
  assert.deepEqual(cpu, { type: OcgResponseType.SELECT_SUM, indicies: [0, 1] },
    'CPU must find the shortest legal pair for the same packed-value prompt');
  if (cpu.type === OcgResponseType.SELECT_SUM)
    assert.equal(prompt.selection.valid(cpu.indicies), true, 'CPU response must satisfy the same UI validator');
});

test('SELECT_SUM includes already-selected packed materials in exact-sum validation', () => {
  // Synthetic adapter-contract boundary: the current official scripts do not emit selects_must for SELECT_SUM.
  const message = {
    type: OcgMessageType.SELECT_SUM,
    player: 0,
    selects: [{ code: 200, amount: 7 }],
    selects_must: [{ code: 100, amount: (1 << 16) | 8 }],
    amount: 8,
    min: 1,
    max: 1,
    select_max: false,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.ok(prompt.selection);
  assert.equal(prompt.selection.valid([0]), true,
    'the mandatory packed card may contribute Level 1 with the optional Level 7 card');
  assert.deepEqual(cpuChoice(prompt, 'hard', () => 0.5),
    { type: OcgResponseType.SELECT_SUM, indicies: [0] },
    'CPU must account for mandatory cards when choosing the optional material');
});

test('SELECT_COUNTER rejects duplicate counter slots and unknown indexes', () => {
  const message = {
    type: OcgMessageType.SELECT_COUNTER,
    player: 0,
    cards: [{ code: 100, count: 2 }],
    count: 1,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.equal(prompt.selection?.valid([0]), true);
  assert.equal(prompt.selection?.valid([2]), false);
  assert.equal(prompt.selection?.valid([0, 0]), false);
});

test('ANNOUNCE_RACE accepts only distinct races present in the available mask', () => {
  const message = {
    type: OcgMessageType.ANNOUNCE_RACE,
    player: 0,
    available: 3n,
    count: 1,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.equal(prompt.selection?.valid([0]), true);
  assert.equal(prompt.selection?.valid([prompt.selection.labels.length]), false);
  assert.equal(prompt.selection?.valid([0, 0]), false);
});

test('ROCK_PAPER_SCISSORS exposes only the three protocol response values', () => {
  const message = {
    type: OcgMessageType.ROCK_PAPER_SCISSORS,
    player: 0,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.deepEqual(prompt.choices.map(choice => choice.response), [
    { type: OcgResponseType.ROCK_PAPER_SCISSORS, value: 1 },
    { type: OcgResponseType.ROCK_PAPER_SCISSORS, value: 2 },
    { type: OcgResponseType.ROCK_PAPER_SCISSORS, value: 3 },
  ]);
  const selected = cpuChoice(prompt, 'hard', () => 0.5);
  assert.ok(prompt.choices.some(choice => JSON.stringify(choice.response) === JSON.stringify(selected)),
    'CPU must answer with one of the three protocol choices');
});
