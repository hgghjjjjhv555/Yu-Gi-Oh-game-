import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS } from '../../src/data/cards';
import { activeFieldMat, FIELD_MATS, fieldMatShader, waitForFieldMatArt, type FieldMatName } from '../../src/ui/fieldMat';
import type { CardImageElement } from '../../src/ui/cardImageLifecycle';
import { setup } from '../helpers';

test('every playable Field Spell has a playmat shader', () => {
  const names = CARDS.filter((card) => card.kind === 'spell' && card.stype === 'field').map((card) => card.name).sort();
  assert.deepEqual(Object.keys(FIELD_MATS).sort(), names);
  for (const name of names as FieldMatName[]) {
    const shader = fieldMatShader(name, false);
    assert.ok(shader.includes('uniform float opacity;'));
    assert.ok(shader.includes('time * 0.22'));
    assert.ok(fieldMatShader(name, true).includes('time * 0.0'));
  }
});

test('playmat follows activation, replacement, and destruction', async () => {
  const t = setup({ hand: ['Forest', 'Yami'] });
  const current = () => activeFieldMat(t.d.players.map((player) => player.f));
  assert.equal(current(), null);
  await t.act(t.find(0, 'Forest'));
  assert.equal(current(), 'Forest');
  await t.act(t.find(0, 'Yami'));
  assert.equal(current(), 'Yami');
  await t.d.destroy(t.find(0, 'Yami'), 'effect');
  assert.equal(current(), null);
});

test('face-down and unsupported field cards do not change the playmat', () => {
  assert.equal(activeFieldMat([{ faceUp: false, def: { name: 'Forest' } }]), null);
  assert.equal(activeFieldMat([{ faceUp: true, def: { name: 'Unknown' } }]), null);
});


class FakeFieldImage implements CardImageElement {
  onload: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  private source = '';
  removed = false;
  get src() { return this.source; }
  set src(value: string) { this.source = value; }
  removeAttribute(name: string) {
    if (name === 'src') { this.source = ''; this.removed = true; }
  }
}

test('Field Mat artwork resolves through the local cropped asset path and times out cleanly', async () => {
  const image = new FakeFieldImage();
  const pending = waitForFieldMatArt(image, 'Forest', 5);
  assert.equal(image.src, '/cards/cropped/87430998.jpg');
  assert.equal(await pending, false);
  assert.equal(image.removed, true);
  assert.equal(image.src, '');
  assert.equal(image.onload, null);
  assert.equal(image.onerror, null);
});

test('Field Mat artwork treats a failed local image as a shader fallback', async () => {
  const image = new FakeFieldImage();
  const pending = waitForFieldMatArt(image, 'Forest', 1000);
  image.onerror?.(new Event('error'));
  assert.equal(await pending, false);
  assert.equal(image.onload, null);
  assert.equal(image.onerror, null);
});

test('procedural Field Mats do not attempt an image request', async () => {
  const image = new FakeFieldImage();
  assert.equal(await waitForFieldMatArt(image, 'Chorus of Sanctuary'), false);
  assert.equal(image.src, '');
});
