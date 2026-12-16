import Phaser from 'phaser';
import { cardImagePasscode } from '../data/cardImages';
import { BACK, CH, CW, cardKey } from './cardArt';
import { animeAssets, animeCards, CARD_BASE, CROPPED_BASE, paintAnimeCard } from './animeCard';
import { getCard } from '../ocgcore/catalog';
import { ScopedInFlight } from './scopedInFlight';
import { isCurrentCardImage, waitForCardImage } from './cardImageLifecycle';
import { cardTexturePolicy, PinnedLruTextureCache } from './cardTextureCache';
import { getCardArtworkBlob } from './cardArtworkCache';

// Keep image decoding deliberately small on low-memory phones. A 300×438 RGBA card can occupy a decoded
// canvas and a second GPU copy, so the cache budget accounts for both rather than compressed download size.
const device: { deviceMemory?: number; hardwareConcurrency?: number } =
  typeof navigator === 'undefined' ? {} : navigator as Navigator & { deviceMemory?: number };
const POLICY = cardTexturePolicy(device.deviceMemory, device.hardwareConcurrency);
const PARALLEL = POLICY.parallelRequests;
const CARD_TEXTURE_BYTES = CW * CH * 8;
const caches = new WeakMap<Phaser.Textures.TextureManager, PinnedLruTextureCache>();
const imageBindings = new WeakMap<Phaser.GameObjects.Image, { cache: PinnedLruTextureCache; key: string }>();
const destroyHooks = new WeakSet<Phaser.GameObjects.Image>();

function cacheFor(textures: Phaser.Textures.TextureManager) {
  let cache = caches.get(textures);
  if (!cache) {
    cache = new PinnedLruTextureCache(POLICY.cacheBytes, key => { textures.remove(key); });
    caches.set(textures, cache);
  }
  return cache;
}

/** Release the cache pin when a card becomes a back/hidden card or its Phaser image is destroyed. */
export function releaseCardTexture(img: Phaser.GameObjects.Image) {
  const binding = imageBindings.get(img);
  if (!binding) return;
  binding.cache.release(binding.key);
  imageBindings.delete(img);
}

// Card faces are fetched on demand. Newest requests go first (LIFO), and decoded textures are byte-bounded.
const inflight = new ScopedInFlight<Phaser.Textures.TextureManager, string, void>();
const waiting: (() => void)[] = [];
let running = 0;

function next() {
  while (running < PARALLEL && waiting.length) { running++; waiting.pop()!(); }
}

/** Load one card's art into the texture manager (resampled to CW×CH). Resolves even if the image fails. */
export function loadCard(textures: Phaser.Textures.TextureManager, id: string): Promise<void> {
  const key = cardKey(id);
  if (textures.exists(key)) { cacheFor(textures).touch(key, CARD_TEXTURE_BYTES); return Promise.resolve(); }
  const pass = cardImagePasscode(id);
  // The persistent artwork store checks local Cache Storage first, then fetches only while online.
  if (!pass) return Promise.resolve();
  const anime = animeCards();
  return inflight.run(textures, key, () => new Promise<void>((resolve) => {
    waiting.push(() => {
      const img = new Image();
      void (async () => {
        let objectUrl: string | undefined;
        try {
          const blob = await getCardArtworkBlob(`${anime ? CROPPED_BASE : CARD_BASE}${pass}.jpg`);
          if (!blob) return;
          objectUrl = URL.createObjectURL(blob);
          const status = await waitForCardImage(img, objectUrl, 8000);
          if (status !== 'loaded') return;
          if (anime) await animeAssets();
          if (!textures.exists(key)) {
            const canvas = document.createElement('canvas');
            canvas.width = CW;
            canvas.height = CH;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = 'high';
              if (anime) paintAnimeCard(ctx, CW, CH, getCard(id), img);
              else ctx.drawImage(img, 0, 0, CW, CH);
              textures.addCanvas(key, canvas);
              cacheFor(textures).touch(key, CARD_TEXTURE_BYTES);
            }
          }
        } catch (error) {
          console.warn('Could not prepare card artwork', id, error);
        } finally {
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          running--;
          resolve();
          next();
        }
      })();
    });
    next();
  }));
}

/** Load several cards; `onProgress(done, total)` after each one. */
export async function loadCards(textures: Phaser.Textures.TextureManager, ids: Iterable<string>, onProgress?: (done: number, total: number) => void) {
  const unique = [...new Set(ids)];
  let n = 0;
  await Promise.all(unique.map((id) => loadCard(textures, id).then(() => onProgress?.(++n, unique.length))));
}

/** Show `id` on `img` now (card back while loading) and pin its texture until the image releases it. */
export function setCardTexture(img: Phaser.GameObjects.Image, id: string) {
  const textures = img.scene.textures;
  const key = cardKey(id);
  if (!cardImagePasscode(id)) {
    releaseCardTexture(img);
    img.setData('cardId', null);
    img.setTexture(BACK);
    return img;
  }
  const cache = cacheFor(textures);
  const previous = imageBindings.get(img);
  if (previous?.key !== key || previous.cache !== cache) {
    if (previous) previous.cache.release(previous.key);
    cache.retain(key);
    imageBindings.set(img, { cache, key });
  }
  if (!destroyHooks.has(img)) {
    destroyHooks.add(img);
    img.once('destroy', () => releaseCardTexture(img));
  }
  img.setData('cardId', id);
  if (textures.exists(key)) {
    cache.touch(key, CARD_TEXTURE_BYTES);
    img.setTexture(key);
    return img;
  }
  img.setTexture(BACK);
  void loadCard(textures, id).then(() => {
    if (!textures.exists(key)) {
      if (img.getData('cardId') === id) {
        releaseCardTexture(img);
        img.setData('cardId', null);
      }
      return;
    }
    if (isCurrentCardImage(img, id)) {
      cache.touch(key, CARD_TEXTURE_BYTES);
      img.setTexture(key);
    }
  });
  return img;
}
