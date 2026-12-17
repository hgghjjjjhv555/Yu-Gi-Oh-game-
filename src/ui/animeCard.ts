// Official full-card artwork URL shared by DOM menus, Phaser textures, and the offline cache.
const KEY = 'arcana-duel.card-style';
try { if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, 'official'); } catch { /* storage unavailable */ }
export const CARD_BASE: string = import.meta.env?.VITE_CARD_IMAGE_BASE ?? 'https://wsrv.nl/?url=images.ygoprodeck.com/images/cards/';

/** Legacy compatibility: Anime card presentation is disabled; official cards are always used. */
export const animeCards = () => false;
export const cardBackUrl = () => '/ui/card-back.png';
export const setAnimeCards = (_on: boolean) => {
  try { localStorage.setItem(KEY, 'official'); } catch { /* storage unavailable */ }
};

/** One canonical official full-card URL for menus, Phaser textures, and offline cache entries. */
export function cardArtworkUrl(passcode: string): string {
  const resize = CARD_BASE.includes('wsrv.nl') ? '&w=320&output=webp' : '';
  return `${CARD_BASE}${passcode}.jpg${resize}`;
}

/** Optional hologram overlay artwork; kept separate from the base card-face catalog. */
export function cardHologramUrl(passcode: string): string {
  return `https://wsrv.nl/?url=${encodeURIComponent(`https://ygopro.online/assets/holograms/${passcode}.png`)}`;
}
