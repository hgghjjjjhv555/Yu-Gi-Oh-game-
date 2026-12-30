import { defineConfig } from 'vite';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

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
    // The shipped app is local-only in every build profile; network features are not selectable at runtime.
    'import.meta.env.VITE_OFFLINE_ONLY': JSON.stringify('true'),
    'import.meta.env.VITE_ENABLE_SENTRY': JSON.stringify('false'),
    'import.meta.env.VITE_ENABLE_IP_GEOLOCATION': JSON.stringify('false'),
    __LOCAL_CARD_ARTWORK__: JSON.stringify(hasCompleteLocalCardArtwork),
  },
});
