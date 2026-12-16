import Phaser from 'phaser';
import { cardImagePasscode } from '../data/cardImages';
import { BACK, CH, CW, cardKey } from './cardArt';
import { animeAssets, animeCards, CARD_BASE, CROPPED_BASE, paintAnimeCard } from './animeCard';
import { getCard } from '../ocgcore/catalog';
import { ScopedInFlight } from './scopedInFlight';

// Card faces are fetched only when a screen shows them. Newest requests go first (LIFO), so paging through the
// deck editor loads the page you are looking at before the ones you skipped past.
const PARALLEL = 6;
const inflight = new ScopedInFlight<Phaser.Textures.TextureManager, string, void>();
const waiting: (() => void)[] = [];
let running = 0;

function next() {
  while (running < PARALLEL && waiting.length) { running++; waiting.pop()!(); }
}

/** Load one card's art into the texture manager (resampled to CW×CH). Resolves even if the image fails. */
export function loadCard(textures: Phaser.Textures.TextureManager, id: string): Promise<void> {
  const key = cardKey(id);
  if (textures.exists(key)) return Promise.resolve();
  const pass = cardImagePasscode(id);
  if (!pass || !navigator.onLine) return Promise.resolve();
  const anime = animeCards();
  return inflight.run(textures, key, () => new Promise<void>((resolve) => {
    waiting.push(() => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        img.onload = img.onerror = null;
        running--;
        resolve();
        next();
      };
      const timeout = setTimeout(() => { done(); img.removeAttribute('src'); }, 8000);
      img.onload = async () => {
        try {
          if (anime) await animeAssets();
          // The timeout may fire while anime assets are loading; a timed-out request must not mutate an old scene later.
          if (settled) return;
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
            }
          }
        } catch (error) {
          console.warn('Could not prepare card artwork', id, error);
        } finally { done(); }
      };
      img.onerror = done;
      img.src = `${anime ? CROPPED_BASE : CARD_BASE}${pass}.jpg`;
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

/** Show `id` on `img` now (card back while loading) and swap in the art once it arrives. */
export function setCardTexture(img: Phaser.GameObjects.Image, id: string) {
  const textures = img.scene.textures;
  img.setData('cardId', id);
  if (textures.exists(cardKey(id))) { img.setTexture(cardKey(id)); return img; }
  img.setTexture(BACK);
  void loadCard(textures, id).then(() => {
    if (img.active && img.getData('cardId') === id && textures.exists(cardKey(id))) img.setTexture(cardKey(id));
  });
  return img;
}
