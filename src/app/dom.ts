import { dismissDialog } from './dialogLifecycle';
import { LruCache } from './lruCache';
// Small DOM toolkit shared by every screen: HTML building, the screen router, dialogs, and card images.
import { cardImagePasscode } from '../data/cardImages';
import { getCardArtworkBlob } from '../ui/cardArtworkCache';
import { t } from '../i18n';
import { sfx } from '../ui/sfx';
import { animeAssets, animeCards, CARD_BASE, CROPPED_BASE, paintAnimeCard } from '../ui/animeCard';
import { getCard } from '../ocgcore/catalog';
import { BackRequestGate, readAppRouteState, RouteStack, withAppRouteState, type AppRouteState } from './navigation';

export const esc = (value: unknown) => String(value).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

/** One element from an HTML string. */
export function html<T extends HTMLElement = HTMLElement>(markup: string): T {
  const template = document.createElement('template');
  template.innerHTML = markup.trim();
  return template.content.firstElementChild as T;
}

export const $ = <T extends HTMLElement = HTMLElement>(root: ParentNode, selector: string) => root.querySelector<T>(selector)!;
export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, Math.max(0, ms)));
export const reducedMotionPreferred = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const coarsePointer = () => window.matchMedia('(pointer: coarse)').matches;

/**
 * Phaser also hears mouse and touch presses on the whole window, so a press on a panel over the duel would land on the
 * card under it. Presses inside `el` stop here (pointer and click events still reach the page).
 */
export function shieldFromCanvas(el: HTMLElement) {
  for (const type of ['mousedown', 'mouseup', 'touchstart', 'touchend']) el.addEventListener(type, (event) => event.stopPropagation());
  return el;
}

// ---------------------------------------------------------------- router
/** A screen draws into `root` and may return a cleanup run when the player leaves it. */
export type Screen<T = never> = (root: HTMLElement, data: T) => (() => void) | void;
const SCREENS = {
  Title: () => import('./screens/title'),
  Setup: () => import('./screens/setup'),
  Watch: () => import('./screens/watch'),
  DeckEditor: () => import('./screens/deck'),
  Debug: () => import('./screens/debug'),
  Multiplayer: () => import('./screens/lobby'),
  Duel: () => import('./screens/duel'),
};
export type ScreenName = keyof typeof SCREENS;
let leave: (() => void) | void;
let navigation = 0;
const newRouteId = () => {
  try { if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID(); } catch { /* fall through */ }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
};
let routeHistoryReady = false;
const backGate = new BackRequestGate();
const routeStack = new RouteStack();
const routeData = new Map<string, { screen: ScreenName; data: unknown }>();
type HistoryMode = 'push' | 'replace' | 'none';
type GoOptions = { history?: HistoryMode };

function isScreenName(value: unknown): value is ScreenName {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(SCREENS, value);
}

function showNavigationError(root: HTMLElement, name: ScreenName, data: unknown, error: unknown) {
  console.error(`Could not open app screen: ${name}`, error);
  const panel = html(`<section class="app-bg fixed inset-0 flex flex-col items-center justify-center gap-4 overflow-auto p-6 text-center">
    <h1 class="font-display text-xl text-brass-txt">${esc(t('This screen could not be opened.'))}</h1>
    <p class="max-w-md text-sm text-dim">${esc(t('Please try again or return to the main menu.'))}</p>
    <div class="flex flex-wrap justify-center gap-2">
      <button class="mp-btn primary" data-retry>${esc(t('Try again'))}</button>
      <button class="mp-btn" data-home>${esc(t('Main menu'))}</button>
    </div></section>`);
  panel.querySelector<HTMLButtonElement>('[data-retry]')!.onclick = () => void go(name, data, { history: 'replace' });
  panel.querySelector<HTMLButtonElement>('[data-home]')!.onclick = () => void go('Title', undefined, { history: 'replace' });
  root.replaceChildren(panel);
  document.body.dataset.screen = 'NavigationError';
  const appBack = () => void go('Title', undefined, { history: 'replace' });
  window.addEventListener('duel-origins:back', appBack);
  leave = () => window.removeEventListener('duel-origins:back', appBack);
  document.dispatchEvent(new CustomEvent('duel-origins:navigation-error', { detail: { screen: name } }));
}

function saveRoute(name: ScreenName, data: unknown, requestedMode: Exclude<HistoryMode, 'none'>) {
  const id = newRouteId();
  const entry: AppRouteState = { id, screen: name };
  const state = withAppRouteState(history.state, entry);
  let mode = requestedMode;
  let resetStack = !routeHistoryReady;
  try {
    // Keep the document's initial entry as a safe Back sentinel, even when the first route normally replaces.
    if (!routeHistoryReady || mode === 'push') history.pushState(state, '');
    else history.replaceState(state, '');
  } catch (error) {
    // Fall back to replacing the current entry. Never claim a back stack that the browser did not save.
    console.warn('App navigation history could not be saved; trying a replace entry', error);
    try {
      history.replaceState(state, '');
      mode = 'replace';
      resetStack = true;
    } catch (replaceError) {
      console.warn('App navigation history is unavailable in this browser', replaceError);
      routeHistoryReady = false;
      routeStack.reset(id);
      routeData.clear();
      return;
    }
  }
  routeData.set(id, { screen: name, data });
  if (resetStack) routeStack.reset(id);
  else if (mode === 'replace') routeStack.replace(id);
  else routeStack.push(id);
  // Push and replace both make some previously saved payloads unreachable; keep only routes still in the app stack.
  const active = new Set(routeStack.entries());
  for (const savedId of routeData.keys()) if (!active.has(savedId)) routeData.delete(savedId);
  routeHistoryReady = true;
}

function restoreCurrentHistoryEntry() {
  // popstate has already moved one step back; moving forward restores the existing entry without duplicating history.
  try { history.forward(); }
  catch (error) { console.warn('App navigation could not restore its current entry', error); }
}

/** Return to the prior app screen, or use a safe fallback for a direct/deep link entry. */
export function backTo(fallback: ScreenName): boolean {
  if (routeStack.canGoBack()) {
    if (!backGate.begin()) return false;
    history.back();
    return true;
  }
  void go(fallback, undefined, { history: 'replace' });
  return false;
}

/** Show another screen. Screens are separate chunks, so the title loads without the duel or the deck editor. */
export async function go(name: ScreenName, data?: unknown, options: GoOptions = {}) {
  const id = ++navigation;
  // A stale chunk request must not change the URL or create a duplicate history entry.
  let loaded: { default: Screen<unknown> } | undefined;
  try { loaded = await SCREENS[name]() as { default: Screen<unknown> } | undefined; }
  catch (error) {
    if (id === navigation) {
      try { leave?.(); } catch (cleanupError) { console.error(cleanupError); }
      leave = undefined;
      const root = document.getElementById('app');
      if (root) showNavigationError(root, name, data, error);
    }
    return;
  }
  if (!loaded || id !== navigation) return;
  const mode = options.history ?? (name === 'Title' ? 'replace' : 'push');
  if (mode !== 'none') saveRoute(name, data, mode);
  const screen = loaded.default;
  const root = document.getElementById('app')!;
  const dismiss = (node: Element) => {
    if (node instanceof HTMLDialogElement) dismissDialog(node);
    else node.remove();
  };
  // Close dialogs before screen cleanup/removal: modal waiters resolve from the native `close` event.
  root.querySelectorAll('dialog').forEach(dismiss);
  document.querySelectorAll('body > dialog, body > .overlay').forEach(dismiss);
  try { leave?.(); } catch (error) { console.error(error); }
  leave = undefined;
  // which screen is showing, for page-wide styles (the music button stays off the Deck Builder)
  document.body.dataset.screen = name;
  root.replaceChildren();
  root.scrollTop = 0;
  try { leave = screen(root, data as never); }
  catch (error) {
    leave = undefined;
    showNavigationError(root, name, data, error);
  }
}

// Android/browser Back is handled as an in-app navigation first. Dialogs close before screens; a duel opens its menu.
window.addEventListener('popstate', (event) => {
  backGate.settle();
  const target = readAppRouteState(event.state);
  // history.forward() used to restore a blocked Back press returns to the current route; do not render it twice.
  if (target && target.id === routeStack.current()) return;

  // System Back must dismiss transient UI even when the app has no earlier app-owned history entry.
  const openDialogs = document.querySelectorAll<HTMLDialogElement>('dialog[open]');
  const openDialog = openDialogs[openDialogs.length - 1];
  if (openDialog) { restoreCurrentHistoryEntry(); openDialog.close(); return; }

  const musicSheet = document.querySelector<HTMLElement>('.music-sheet:not([hidden])');
  if (musicSheet) {
    musicSheet.hidden = true;
    document.querySelector('.music-btn')?.setAttribute('aria-expanded', 'false');
    restoreCurrentHistoryEntry();
    return;
  }

  // A direct/deep-linked duel may be the first history entry; Back still opens its pause menu.
  if (document.body.dataset.screen === 'Duel') {
    restoreCurrentHistoryEntry();
    window.dispatchEvent(new Event('duel-origins:back'));
    return;
  }

  const beforeBack = new Event('duel-origins:beforeback', { cancelable: true });
  window.dispatchEvent(beforeBack);
  if (beforeBack.defaultPrevented) { restoreCurrentHistoryEntry(); return; }

  // Deep links (notably shared decks) have no previous app route: invoke the current screen's safe fallback.
  if (!target) {
    const current = routeStack.current();
    if (current) routeStack.reset(current);
    if (document.body.dataset.screen === 'Title') history.back();
    else if (document.body.dataset.screen !== 'Multiplayer') window.dispatchEvent(new Event('duel-origins:back'));
    return;
  }

  routeStack.restore(target.id);
  const next = routeData.get(target.id);
  // State from a previous page load has no in-memory payload. Never attempt to resurrect a duel without its init data.
  if (!next) {
    void go('Title', undefined, { history: 'replace' });
    return;
  }
  const screen = isScreenName(next.screen) ? next.screen : 'Title';
  void go(screen, next.data, { history: 'none' });
});

// every enabled button clicks
document.addEventListener('click', (event) => {
  if ((event.target as HTMLElement).closest?.('.mp-btn:not(:disabled), [data-click]')) sfx.click();
});
// a card image that fails to load leaves the card back showing
document.addEventListener('error', (event) => {
  const target = event.target as HTMLElement;
  if (target instanceof HTMLImageElement && target.parentElement?.classList.contains('card')) target.remove();
}, true);

// ---------------------------------------------------------------- dialogs
/** A modal sheet; resolves with the typed text (input), true (ok), false (cancel) or null (dismissed). */
/** `cancel: false` makes a notice with only the OK button. */
export function modal(o: { title: string; text?: string; input?: string; ok: string; cancel?: string | false; danger?: boolean }): Promise<string | boolean | null> {
  return new Promise((resolve) => {
    const dialog = html<HTMLDialogElement>(`<dialog autofocus class="mp-modal"><form method="dialog" class="mp-sheet">
      <h2 class="!whitespace-normal">${esc(o.title)}</h2>
      ${o.text ? `<p>${esc(o.text)}</p>` : '<div class="h-4"></div>'}
      ${o.input !== undefined ? `<input class="mp-field mb-5" maxlength="40" value="${esc(o.input)}">` : ''}
      <div class="flex flex-wrap justify-end gap-2">
        ${o.cancel === false ? '' : `<button type="button" value="cancel" class="mp-btn">${esc(o.cancel ?? t('Cancel'))}</button>`}
        <button class="mp-btn ${o.danger ? 'danger' : 'primary'}">${esc(o.ok)}</button>
      </div></form></dialog>`);
    const input = dialog.querySelector('input');
    let result: string | boolean | null = null;
    dialog.querySelector('form')!.onsubmit = (event) => {
      if (input) {
        const value = input.value.trim();
        if (!value) { event.preventDefault(); input.focus(); return; }
        result = value;
      } else result = true;
    };
    const cancel = dialog.querySelector<HTMLButtonElement>('button[value=cancel]');
    if (cancel) cancel.onclick = () => { result = false; dialog.close(); };
    dialog.addEventListener('close', () => { dialog.remove(); resolve(result); });
    document.body.append(shieldFromCanvas(dialog));
    dialog.showModal();
    input?.select();
  });
}

/** Pick one entry from a list; resolves with its index, or null when dismissed. */
export function chooseFromList(title: string, options: readonly string[], selected: number): Promise<number | null> {
  return new Promise((resolve) => {
    const dialog = html<HTMLDialogElement>(`<dialog autofocus class="mp-modal"><div class="mp-sheet">
      <h2>${esc(title)}</h2>
      <div class="mp-scroll mt-4 flex max-h-[60svh] flex-col gap-1.5">${options.map((option, index) =>
        `<button data-i="${index}" class="mp-btn !justify-start text-left ${index === selected ? 'on' : ''}">${esc(option)}</button>`).join('')}</div>
      <div class="mt-4 flex justify-end"><button class="mp-btn" data-close>${esc(t('Close'))}</button></div>
    </div></dialog>`);
    let result: number | null = null;
    dialog.onclick = (event) => {
      const target = event.target as HTMLElement;
      const pick = target.closest<HTMLElement>('[data-i]');
      if (pick) { result = Number(pick.dataset.i); dialog.close(); } else if (target.closest('[data-close]') || target === dialog) dialog.close();
    };
    dialog.addEventListener('close', () => { dialog.remove(); resolve(result); });
    document.body.append(shieldFromCanvas(dialog));
    dialog.showModal();
    dialog.querySelector<HTMLElement>('.on')?.scrollIntoView({ block: 'center' });
  });
}

/** An info sheet that closes on its button, Escape or a click outside. Returns the dialog so callers can add to it. */
export function sheet(title: string, body: string, width = 'w-[min(640px,calc(100vw-24px))]') {
  const dialog = html<HTMLDialogElement>(`<dialog autofocus class="mp-modal ${width}"><div class="mp-sheet">
    <div class="flex items-start gap-3"><h2 class="flex-1">${esc(title)}</h2>
    <button class="mp-icon !size-9 text-base focus-visible:outline-2" data-close aria-label="${esc(t('Close'))}"><svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <div class="mt-4">${body}</div></div></dialog>`);
  dialog.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    if (target === dialog || target.closest('[data-close]')) dialog.close();
  });
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(shieldFromCanvas(dialog));
  dialog.showModal();
  return dialog;
}

// ---------------------------------------------------------------- cards
// Card faces are loaded into persistent Cache Storage on first view and reused after reloads/offline.
const SIZED = CARD_BASE.includes('wsrv.nl') ? '&w=320&output=webp' : '';

/** A card's frameless artwork (square), or '' for cards without one. */
export function artSrc(id: string) {
  const pass = cardImagePasscode(id);
  return pass ? `${CROPPED_BASE}${pass}.jpg${SIZED.replace('w=320', 'w=420')}` : '';
}

/** Anime-style faces, cached with a bounded memory budget (Data URLs are UTF-16 strings). */
const painted = new LruCache<string, string>(72, 12 * 1024 * 1024, url => url.length * 2);

/** URL of a card's face in the chosen card style, or '' for cards without one (they show the card back). */
export function cardSrc(id: string) {
  if (animeCards()) return painted.get(id) ?? artSrc(id);
  const pass = cardImagePasscode(id);
  return pass ? `${CARD_BASE}${pass}.jpg${SIZED}` : '';
}

function releaseCardObjectUrl(img: HTMLImageElement) {
  const url = img.dataset.cardObjectUrl;
  if (!url) return;
  URL.revokeObjectURL(url);
  delete img.dataset.cardObjectUrl;
}

function loadCardImage(img: HTMLImageElement) {
  const source = img.dataset.cardSrc;
  if (!source || img.dataset.cardLoadingSource === source || img.dataset.cardAttemptedSource === source) return;
  img.dataset.cardLoadingSource = source;
  img.dataset.cardAttemptedSource = source;
  void getCardArtworkBlob(source).then(blob => {
    if (!img.isConnected || img.dataset.cardSrc !== source) return;
    if (!blob) {
      if (navigator.onLine) { img.src = source; img.dataset.cardAttemptedSource = source; }
      else delete img.dataset.cardAttemptedSource;
      return;
    }
    const url = URL.createObjectURL(blob);
    img.dataset.cardObjectUrl = url;
    img.src = url;
  }).catch(() => {
    if (img.isConnected && img.dataset.cardSrc === source && navigator.onLine) img.src = source;
  }).finally(() => {
    if (img.dataset.cardLoadingSource === source) delete img.dataset.cardLoadingSource;
  });
}

const cardImageObserver = typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const img = entry.target;
    if (img instanceof HTMLImageElement) loadCardImage(img);
    cardImageObserver?.unobserve(entry.target);
  }
}, { rootMargin: '240px' });

function watchCardImage(img: HTMLImageElement) {
  if (cardImageObserver) cardImageObserver.observe(img);
  else loadCardImage(img);
}

function watchCardImages(node: Node) {
  if (node instanceof HTMLImageElement && node.hasAttribute('data-card-src')) watchCardImage(node);
  else if (node instanceof Element) node.querySelectorAll<HTMLImageElement>('img[data-card-src]').forEach(watchCardImage);
}

if (typeof document !== 'undefined') {
  const observer = new MutationObserver(records => {
    for (const record of records) record.addedNodes.forEach(watchCardImages);
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.querySelectorAll<HTMLImageElement>('img[data-card-src]').forEach(watchCardImage);
  window.addEventListener('online', () => {
    document.querySelectorAll<HTMLImageElement>('img[data-card-src]').forEach(img => {
      delete img.dataset.cardAttemptedSource;
      watchCardImage(img);
    });
  });
}

/** A card face (local card back while art is loading or unavailable). */
export function cardHtml(id: string | null, className = '', eager = false) {
  const src = id ? cardSrc(id) : '';
  const paint = id && animeCards() && !painted.has(id) ? ` data-paint="${esc(id)}" crossorigin="anonymous"` : '';
  return `<div class="card ${className}">${src ? `<img data-card-src="${esc(src)}" alt="" draggable="false" decoding="async"${paint}${eager ? '' : ' loading="lazy"'}>` : ''}</div>`;
}

/** Point an existing card image at another card. */
export function setCardImage(img: HTMLImageElement, id: string) {
  releaseCardObjectUrl(img);
  img.removeAttribute('src');
  img.dataset.cardSrc = cardSrc(id);
  delete img.dataset.cardAttemptedSource;
  if (animeCards() && !painted.has(id)) { img.crossOrigin = 'anonymous'; img.dataset.paint = id; }
  else delete img.dataset.paint;
  watchCardImage(img);
}

document.addEventListener('load', (event) => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement)) return;
  if (!img.dataset.paint) { releaseCardObjectUrl(img); return; }
  const id = img.dataset.paint;
  void animeAssets().then(() => {
    if (img.dataset.paint !== id) return;
    delete img.dataset.paint;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 300;
      canvas.height = 438;
      paintAnimeCard(canvas.getContext('2d')!, 300, 438, getCard(id), img);
      const url = canvas.toDataURL('image/webp', 0.9);
      painted.set(id, url);
      img.src = url;
    } catch { /* the art could not be read back (no CORS): leave the bare art */ }
  }).finally(() => releaseCardObjectUrl(img));
}, true);

/** Warm the persistent cache for explicitly requested cards. */
export function prefetchCards(ids: Iterable<string>) {
  for (const id of new Set(ids)) {
    const src = cardSrc(id);
    if (src) void getCardArtworkBlob(src);
  }
}
/** Header used by the menu screens: back button and title. */
export function header(title: string, back: () => void, extra = '') {
  const node = html(`<header class="sticky top-0 z-20 -mx-4 flex items-center gap-3 bg-void/90 px-4 pt-[calc(env(safe-area-inset-top)+12px)] pb-3 backdrop-blur sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:pt-6 sm:backdrop-blur-none">
    <button class="mp-btn small sm:h-11 sm:px-4 sm:text-sm" data-back aria-label="${esc(t('Back'))}"><svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span class="hidden sm:inline">${esc(t('Back'))}</span></button>
    <h1 class="min-w-0 flex-1 truncate font-display text-base text-brass-txt sm:text-2xl">${esc(title)}</h1>${extra}</header>`);
  node.querySelector<HTMLButtonElement>('[data-back]')!.onclick = back;
  return node;
}
