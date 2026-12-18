import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const root = process.cwd();
const url = 'http://127.0.0.1:4178/';
const reports = resolve(root, 'reports');
const screenshotPath = resolve(reports, 'deck-editor-browser-e2e.png');
const reportPath = resolve(reports, 'deck-editor-browser-e2e.json');
const vite = resolve(root, 'node_modules/vite/bin/vite.js');

async function waitForServer(server, output) {
  for (let attempt = 0; attempt < 90; attempt++) {
    if (server.exitCode !== null) throw new Error('Vite exited early:\n' + output());
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch { /* Vite is still starting. */ }
    await delay(1000);
  }
  throw new Error('Vite did not become ready:\n' + output());
}

async function run() {
  await mkdir(reports, { recursive: true });
  let serverOutput = '';
  const server = spawn(process.execPath, [vite, '--host', '127.0.0.1', '--port', '4178', '--strictPort'], {
    cwd: root,
    env: { ...process.env, CI: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', chunk => { serverOutput = (serverOutput + chunk.toString()).slice(-12000); });
  server.stderr.on('data', chunk => { serverOutput = (serverOutput + chunk.toString()).slice(-12000); });

  let browser;
  let page;
  const pageErrors = [];
  const report = {
    title: 'DeckEditor route, CRUD, persistence, banlist and mobile browser E2E',
    status: 'running',
    browser: 'Chromium',
    playwright: '1.65.1',
    viewports: { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } },
    scenarios: [],
    limitations: [
      'The test exercises the actual Vite app and DOM screens; no screen or storage module is mocked.',
      'Card selection fixtures are discovered from the bundled runtime catalogue and current banlist.',
      'The mobile assertions verify the six-card grid and vertical/incremental card-list scrolling in a Chromium mobile viewport; this is not a physical Android device/WebView or low-memory performance test.',
      'This is a browser-flow test, not a real Android device/WebView or low-memory performance test.',
    ],
  };
  const check = (name, condition, details = undefined) => {
    const result = { name, passed: !!condition };
    if (details !== undefined) result.details = details;
    report.scenarios.push(result);
    if (!condition) throw new Error('DeckEditor browser assertion failed: ' + name + (details ? ' — ' + JSON.stringify(details) : ''));
  };
  const waitScreen = async screen => page.waitForFunction(expected => document.body.dataset.screen === expected, screen, { timeout: 30000 });
  const openDeckEditorFromTitle = async () => {
    await page.locator('button[data-go="DeckEditor"]').click();
    await waitScreen('DeckEditor');
    await page.locator('[data-act="save"]').waitFor({ state: 'visible' });
  };
  const closeDialogByButton = async selector => {
    const dialog = page.locator('dialog[open]');
    await dialog.waitFor({ state: 'visible' });
    await dialog.locator(selector).click();
    await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  };
  const submitNameDialog = async name => {
    const dialog = page.locator('dialog[open]');
    await dialog.waitFor({ state: 'visible' });
    await dialog.locator('input').fill(name);
    await dialog.locator('button').last().click();
    await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  };

  try {
    await waitForServer(server, () => serverOutput);
    browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
      locale: 'en-US',
      reducedMotion: 'reduce',
    });
    await context.addInitScript(() => {
      // Reset once per browser tab, not on page.reload(): reload persistence is part of this test.
      if (sessionStorage.getItem('__deckEditorE2EInitialized') !== '1') {
        localStorage.clear();
        localStorage.setItem('arcana-duel.reduced-effects', '1');
        sessionStorage.setItem('__deckEditorE2EInitialized', '1');
      }
    });
    page = await context.newPage();
    page.setDefaultTimeout(30000);
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await waitScreen('Title');
    check('Application boots to Title without the startup error panel',
      await page.locator('#startup-status').evaluate(el => el.hidden));

    // Title Settings sheet and its controls must open and close.
    await page.locator('[data-settings]').click();
    const settings = page.locator('dialog[open] [data-body]');
    await settings.waitFor({ state: 'visible' });
    const settingCount = await settings.locator(':scope > .grid.gap-2 > button').count();
    const volumeToggleCount = await settings.locator('button[data-mute]').count();
    check('Title Settings opens with three saved preferences and a separate volume toggle',
      settingCount === 3 && volumeToggleCount === 1, { settingCount, volumeToggleCount });
    await closeDialogByButton('[data-close]');

    // Both entry points must reach the same DeckEditor screen, and Back must return to their caller.
    await openDeckEditorFromTitle();
    check('Title → Deck Builder opens the real DeckEditor screen',
      await page.locator('[data-status]').count() === 1);
    const desktopLayout = await page.locator('[data-grid]').evaluate(grid => {
      const box = grid.closest('[data-pool-box]');
      return {
        overflowY: box ? getComputedStyle(box).overflowY : 'missing',
        previousPageHidden: document.querySelector('[data-page="-1"]')?.hidden ?? true,
        nextPageHidden: document.querySelector('[data-page="1"]')?.hidden ?? true,
      };
    });
    check('Desktop Card List keeps fit-to-panel pagination, not mobile infinite scroll',
      desktopLayout.overflowY !== 'auto' && !desktopLayout.previousPageHidden && !desktopLayout.nextPageHidden,
      desktopLayout);
    await page.locator('[data-act="back"]').click();
    await waitScreen('Title');

    await page.locator('button[data-go="Setup"]').click();
    await waitScreen('Setup');
    await page.locator('[data-edit]').click();
    await waitScreen('DeckEditor');
    await page.locator('[data-act="back"]').click();
    await waitScreen('Setup');
    check('Solo Setup → Edit Deck → Back returns to Setup (not Title)', true);
    await page.locator('[data-back]').click();
    await waitScreen('Title');

    await openDeckEditorFromTitle();
    const cardFixtures = await page.evaluate(async () => {
      const catalog = await import('/src/ocgcore/catalog.ts');
      const eligible = card => !catalog.NO_DUEL_DATA.has(card.id)
        && !catalog.DECK_EDITOR_HIDDEN_CARD_IDS.has(card.id)
        && card.kind === 'monster'
        && !catalog.isExtraDeckCard(card);
      const regular = catalog.CARDS.find(card => eligible(card) && catalog.copyLimit(card) >= 2);
      const limited = catalog.CARDS.find(card => eligible(card) && catalog.copyLimit(card) === 1);
      const forbidden = catalog.CARDS.find(card => eligible(card) && catalog.copyLimit(card) === 0);
      return {
        regular: regular && { id: String(regular.id), name: regular.name, limit: catalog.copyLimit(regular) },
        limited: limited && { id: String(limited.id), name: limited.name, limit: catalog.copyLimit(limited) },
        forbidden: forbidden && { id: String(forbidden.id), name: forbidden.name, limit: catalog.copyLimit(forbidden) },
      };
    });
    check('Runtime catalogue exposes ordinary, Limited and Forbidden Main Deck fixtures',
      !!cardFixtures.regular && !!cardFixtures.limited && !!cardFixtures.forbidden, cardFixtures);

    // Create a fresh deck through the visible UI.
    await page.locator('[data-act="new"]').click();
    const createdName = 'QA Deck Browser E2E';
    await submitNameDialog(createdName);
    await page.waitForFunction(name => document.querySelector('header [data-name]')?.textContent === name, createdName);
    check('New Deck creates and opens a named empty deck', true, { name: createdName });

    const addCardFromPool = async card => {
      await page.locator('[data-q]').fill(card.name);
      const tile = page.locator(`[data-grid] button[data-from="pool"][data-id="${card.id}"]`);
      await tile.waitFor({ state: 'visible' });
      await tile.click();
    };
    const mainStats = () => page.locator('[data-deck] [data-stats]').textContent();

    await addCardFromPool(cardFixtures.regular);
    check('Adding a card from Card List increments Main Deck count to 1',
      /MAIN\s+1/.test(await mainStats()), { stats: await mainStats(), card: cardFixtures.regular });
    await addCardFromPool(cardFixtures.regular);
    check('A second legal copy increments Main Deck count to 2',
      /MAIN\s+2/.test(await mainStats()), { stats: await mainStats() });
    await page.locator(`[data-main] button[data-from="main"][data-id="${cardFixtures.regular.id}"]`).first().click();
    check('Clicking a deck card removes exactly one copy',
      /MAIN\s+1/.test(await mainStats()), { stats: await mainStats() });

    await addCardFromPool(cardFixtures.limited);
    const beforeLimitAttempt = await mainStats();
    await addCardFromPool(cardFixtures.limited);
    const limitedStatus = await page.locator('[data-status]').textContent();
    check('Banlist prevents a second copy of a Limited card without changing counts',
      /MAIN\s+2/.test(beforeLimitAttempt) && /MAIN\s+2/.test(await mainStats()) && /limit\s+1/i.test(limitedStatus ?? ''),
      { before: beforeLimitAttempt, after: await mainStats(), status: limitedStatus, card: cardFixtures.limited });
    await page.locator(`[data-main] button[data-from="main"][data-id="${cardFixtures.limited.id}"]`).click();

    const beforeForbiddenAttempt = await mainStats();
    await addCardFromPool(cardFixtures.forbidden);
    const forbiddenStatus = await page.locator('[data-status]').textContent();
    check('Banlist prevents a Forbidden card from entering the deck',
      beforeForbiddenAttempt === await mainStats() && /limit\s+0/i.test(forbiddenStatus ?? ''),
      { before: beforeForbiddenAttempt, after: await mainStats(), status: forbiddenStatus, card: cardFixtures.forbidden });

    // Save the current one-card deck and verify the actual persisted browser storage.
    await page.locator('[data-act="save"]').click();
    await page.waitForFunction(({ key, name, id }) => {
      try {
        const decks = JSON.parse(localStorage.getItem(key) ?? '{}');
        return decks[name]?.main?.filter(cardId => String(cardId) === id).length === 1;
      } catch { return false; }
    }, { key: 'arcana-duel.ygo.decks.premade-v2', name: createdName, id: cardFixtures.regular.id });
    check('Save writes the edited deck to the production localStorage key', true);

    // Rename and verify the saved key is migrated without losing card arrays.
    await page.locator('[data-act="rename"]').click();
    const renamed = 'QA Deck Browser E2E Renamed';
    await submitNameDialog(renamed);
    const renamedPayload = {
      key: 'arcana-duel.ygo.decks.premade-v2',
      oldName: createdName,
      newName: renamed,
      id: cardFixtures.regular.id,
    };
    // Closing the name dialog schedules its close event; wait for the rename action's
    // localStorage write rather than racing the close event with an immediate read.
    await page.waitForFunction(({ key, oldName, newName }) => {
      try {
        const decks = JSON.parse(localStorage.getItem(key) ?? '{}');
        return !Object.prototype.hasOwnProperty.call(decks, oldName)
          && Object.prototype.hasOwnProperty.call(decks, newName);
      } catch { return false; }
    }, renamedPayload, { timeout: 10000 });
    const renamedStored = await page.evaluate(({ key, oldName, newName, id }) => {
      try {
        const decks = JSON.parse(localStorage.getItem(key) ?? '{}');
        return !Object.prototype.hasOwnProperty.call(decks, oldName)
          && decks[newName]?.main?.filter(cardId => String(cardId) === id).length === 1;
      } catch { return false; }
    }, renamedPayload);
    check('Rename persists the new deck name while preserving its cards', renamedStored, { renamed });

    await page.locator('[data-act="back"]').click();
    await waitScreen('Title');
    await openDeckEditorFromTitle();
    check('Reopening Deck Builder restores the renamed deck selection',
      await page.locator('header [data-name]').textContent() === renamed, { shown: await page.locator('header [data-name]').textContent() });
    check('Reopened deck restores the saved Main Deck count',
      /MAIN\s+1/.test(await mainStats()), { stats: await mainStats() });

    // Verify persistence across a full document reload, not merely a second SPA screen entry.
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 45000 });
    await waitScreen('Title');
    await openDeckEditorFromTitle();
    check('Full browser reload restores renamed deck and saved card contents',
      await page.locator('header [data-name]').textContent() === renamed && /MAIN\s+1/.test(await mainStats()),
      { shown: await page.locator('header [data-name]').textContent(), stats: await mainStats() });

    // Dirty Back must offer Keep editing / Discard, and discarded cards must not leak into saved data.
    await addCardFromPool(cardFixtures.regular);
    check('An unsaved card edit marks the deck dirty', (await page.locator('header [data-name]').textContent())?.includes('*'));
    await page.locator('[data-act="back"]').click();
    const discardDialog = page.locator('dialog[open]');
    await discardDialog.waitFor({ state: 'visible' });
    await discardDialog.locator('button').first().click();
    await page.waitForFunction(() => !document.querySelector('dialog[open]'));
    check('Keep editing cancels the Back navigation and leaves DeckEditor open',
      await page.locator('body').getAttribute('data-screen') === 'DeckEditor');
    await page.locator('[data-act="back"]').click();
    await page.locator('dialog[open]').locator('button').last().click();
    await waitScreen('Title');
    await openDeckEditorFromTitle();
    check('Discard removes only unsaved changes; the persisted deck still has one copy',
      /MAIN\s+1/.test(await mainStats()), { stats: await mainStats() });
    await page.locator('[data-act="back"]').click();
    await waitScreen('Title');

    // Mobile requirements: six visible cards across and a vertically scrollable card list.
    await page.setViewportSize({ width: 390, height: 844 });
    await openDeckEditorFromTitle();
    await page.locator('[data-tab="pool"]').click();
    const mobileLayout = await page.locator('[data-grid]').evaluate(grid => {
      const box = grid.closest('[data-pool-box]');
      const style = getComputedStyle(grid);
      return {
        columns: style.gridTemplateColumns.split(' ').filter(Boolean).length,
        scrollHeight: box?.scrollHeight ?? 0,
        clientHeight: box?.clientHeight ?? 0,
        overflowY: box ? getComputedStyle(box).overflowY : 'missing',
        renderedCards: grid.children.length,
        poolWidth: box?.clientWidth ?? 0,
      };
    });
    check('Mobile Card List displays six cards horizontally', mobileLayout.columns === 6, mobileLayout);
    check('Mobile Card List supports vertical scrolling through the card catalogue',
      mobileLayout.scrollHeight > mobileLayout.clientHeight && ['auto', 'scroll'].includes(mobileLayout.overflowY),
      mobileLayout);
    const mobilePoolBox = page.locator('[data-pool-box]');
    await mobilePoolBox.hover();
    // Use a real browser wheel gesture so Chromium performs native overflow scrolling
    // and emits its trusted scroll event; synthetic Event('scroll') bypassed this path.
    await page.mouse.wheel(0, Math.max(800, mobileLayout.clientHeight * 2));
    await page.waitForFunction(before => (document.querySelector('[data-grid]')?.children.length ?? 0) > before,
      mobileLayout.renderedCards, { timeout: 10000 });
    const mobileScrollState = await mobilePoolBox.evaluate(box => ({
      scrollTop: box.scrollTop,
      scrollHeight: box.scrollHeight,
      clientHeight: box.clientHeight,
      renderedCards: box.querySelector('[data-grid]')?.children.length ?? 0,
    }));
    check('Mobile vertical scrolling appends the next card batch',
      mobileScrollState.scrollTop > 0 && mobileScrollState.renderedCards > mobileLayout.renderedCards,
      { before: mobileLayout.renderedCards, ...mobileScrollState });
    check('Mobile editor tabs keep the deck and Card List panels reachable',
      await page.locator('[data-pool]').isVisible() && !(await page.locator('[data-deck]').isVisible()));

    await page.screenshot({ path: screenshotPath, fullPage: true });
    check('No uncaught browser page errors', pageErrors.length === 0, pageErrors);
    report.status = 'passed';
    report.pageErrors = pageErrors;
    report.screenshot = 'reports/deck-editor-browser-e2e.png';
    await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } catch (error) {
    report.status = 'failed';
    report.error = error instanceof Error ? error.stack ?? error.message : String(error);
    report.pageErrors = pageErrors;
    try { if (page) await page.screenshot({ path: screenshotPath, fullPage: true, timeout: 10000 }); } catch { /* Keep the original failure. */ }
    await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.error(report.error);
    throw error;
  } finally {
    await browser?.close().catch(() => undefined);
    if (server.exitCode === null) server.kill('SIGTERM');
  }
}

run().catch(() => { process.exitCode = 1; });
