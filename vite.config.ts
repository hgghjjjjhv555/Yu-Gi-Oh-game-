import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import pkg from './package.json';

function imageCount(directory: string): number {
  try { return readdirSync(resolve(directory)).filter((name) => /^\d{1,10}\.jpg$/i.test(name)).length; }
  catch { return 0; }
}
// Never expose image URLs for a partial/missing set: only the complete local pack is eligible.
const hasCompleteLocalCardArtwork =
  (process.env.CI === '1' && process.env.VITE_CARD_ARTWORK_TEST_FIXTURE === 'true')
  || (imageCount('assets/cards/full') === 3190
    && imageCount('assets/cards/cropped') === 36);

export default defineConfig({
  publicDir: 'assets',
  plugins: [tailwindcss()],
  server: { port: 5173 },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __LOCAL_CARD_ARTWORK__: JSON.stringify(hasCompleteLocalCardArtwork),
  },
});
