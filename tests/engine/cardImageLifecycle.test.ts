import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isCurrentCardImage, waitForCardImage, type CardImageElement } from '../../src/ui/cardImageLifecycle';
import * as lifecycle from '../../src/ui/cardImageLifecycle';


class FakeImage implements CardImageElement {
  crossOrigin: string | null = null;
  onload: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  private source = '';
  removed = false;
  get src() { return this.source; }
  set src(value: string) { this.source = value; }
  removeAttribute(name: string) {
    if (name === 'src') { this.source = ''; this.removed = true; }
  }
  succeed() { this.onload?.(new Event('load')); }
  fail() { this.onerror?.(new Event('error')); }
}

test('card image request accepts a successful CORS-enabled image and clears handlers', async () => {
  const image = new FakeImage();
  const pending = waitForCardImage(image, 'https://images.example/card.jpg', 1000);
  assert.equal(image.crossOrigin, 'anonymous');
  assert.equal(image.src, 'https://images.example/card.jpg');
  image.succeed();
  assert.equal(await pending, 'loaded');
  assert.equal(image.onload, null);
  assert.equal(image.onerror, null);
});

test('card image request resolves a network/decode failure without a face texture', async () => {
  const image = new FakeImage();
  const pending = waitForCardImage(image, 'https://images.example/missing.jpg', 1000);
  image.fail();
  assert.equal(await pending, 'error');
  assert.equal(image.onload, null);
  assert.equal(image.onerror, null);
});

test('card image request times out once and aborts the pending source', async () => {
  const image = new FakeImage();
  assert.equal(await waitForCardImage(image, 'https://images.example/slow.jpg', 5), 'timeout');
  assert.equal(image.removed, true);
  assert.equal(image.src, '');
  assert.equal(image.onload, null);
  assert.equal(image.onerror, null);
});

test('independent concurrent card image requests each settle exactly once', async () => {
  const first = new FakeImage();
  const second = new FakeImage();
  const firstPending = waitForCardImage(first, 'https://images.example/1.jpg', 1000);
  const secondPending = waitForCardImage(second, 'https://images.example/2.jpg', 1000);
  second.succeed();
  first.fail();
  assert.deepEqual(await Promise.all([firstPending, secondPending]), ['error', 'loaded']);
});

test('late image completion cannot update a destroyed scene image or a reassigned card', () => {
  let cardId: unknown = 'ocg_89631139';
  const image = { active: true, getData: (key: string) => key === 'cardId' ? cardId : undefined };
  assert.equal(isCurrentCardImage(image, 'ocg_89631139'), true);
  image.active = false; // Phaser destroy event has fired.
  assert.equal(isCurrentCardImage(image, 'ocg_89631139'), false);
  image.active = true;
  cardId = 'ocg_46986414';
  assert.equal(isCurrentCardImage(image, 'ocg_89631139'), false);
});

test('clearing a preview releases its face-texture pin before switching to the back', () => {
  const calls: string[] = [];
  const image = {
    setData: (key: string, value: unknown) => { calls.push(`data:${key}:${String(value)}`); return image; },
    setTexture: (key: string) => { calls.push(`texture:${key}`); return image; },
  };
  // The callback is the same releaseCardTexture(image) operation used by CardPanel.
  const { clearCardImagePreview } = lifecycle;
  clearCardImagePreview(image, () => calls.push('release-pin'), 'card-back');
  assert.deepEqual(calls, ['release-pin', 'data:cardId:null', 'texture:card-back']);
});
