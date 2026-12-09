import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const root = process.cwd();
const url = 'http://127.0.0.1:4181/';
const reports = resolve(root, 'reports');
const screenshotPath = resolve(reports, 'deck-editor-io-browser-e2e.png');
const reportPath = resolve(reports, 'deck-editor-io-browser-e2e.json');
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
  const server = spawn(process.execPath, [vite, '--host', '127.0.0.1', '--port', '4181', '--strictPort'], {
    cwd: root,
    env: { ...process.env, CI: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', chunk => { serverOutput = (serverOutput + chunk.toString()).slice(-12000); });
  server.stderr.on('data', chunk => { serverOutput = (serverOutput + chunk.toString()).slice(-12000); });

  let browser;
  let page;
  const pageErrors = [];
  const copyPrompts = [];
  const report = {
    title: 'DeckEditor import, validation, export, delete and persistence browser acceptance',
    status: 'running',
    browser: 'Chromium',
    playwright: '1.65.1',
    viewports: { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } },
    scenarios: [],
    limitations: [
      'Valid fixtures are generated from the runtime card catalogue and official passcode mapping; no production deck data is replaced.',
      'Export clipboard checks use Chromium clipboard permissions on localhost. Download verification reads the actual downloaded .ydk bytes.',
      'This is browser emulation, not Android WebView or physical-device file-picker acceptance.',
    ],
  };
  const check = (name, condition, details = undefined) => {
    const result = { name, status: condition ? 'PASS' : 'FAIL' };
    if (details !== undefined) result.details = details;
    report.scenarios.push(result);
    if (!condition) throw new Error('DeckEditor IO browser assertion failed: ' + name + (details ? ' — ' + JSON.stringify(details) : ''));
  };
  const waitScreen = screen => page.waitForFunction(expected => document.body.dataset.screen === expected, screen, { timeout: 30000 });
  const openEditor = async () => {
    if (await page.locator('body').getAttribute('data-screen') !== 'DeckEditor') {
      await page.locator('button[data-go="DeckEditor"]').click();
      await waitScreen('DeckEditor');
    }
    await page.locator('[data-act="save"]').waitFor({ state: 'visible' });
  };
  const clickImport = async mobile => {
    if (mobile) {
      await page.locator('[data-act="more"]').click();
      await page.locator('dialog[open] [data-i="1"]').click();
    } else await page.locator('[data-act="import"]').click();
    await page.locator('dialog[open] textarea[aria-label]').waitFor({ state: 'visible' });
  };
  const submitImportText = async (value, name) => {
    const dialog = page.locator('dialog[open]').last();
    await dialog.locator('textarea').fill(value);
    await dialog.locator('form button').last().click();
    const nameInput = page.locator('dialog[open] input:not([type="file"])').last();
    await nameInput.waitFor({ state: 'visible' });
    const nameDialog = page.locator('dialog[open]').last();
    await nameDialog.locator('input:not([type="file"])').fill(name);
    await nameDialog.locator('button').last().click();
  };
  const submitImportFile = async (name, fileName, buffer) => {
    const dialog = page.locator('dialog[open]').last();
    await dialog.locator('[data-file]').click();
    await dialog.locator('input[type="file"]').setInputFiles({ name: fileName, mimeType: 'text/plain', buffer });
    const nameInput = page.locator('dialog[open] input:not([type="file"])').last();
    await nameInput.waitFor({ state: 'visible' });
    const nameDialog = page.locator('dialog[open]').last();
    await nameDialog.locator('input:not([type="file"])').fill(name);
    await nameDialog.locator('button').last().click();
  };
  const storedDeck = name => page.evaluate(deckName => {
    try {
      const decks = JSON.parse(localStorage.getItem('arcana-duel.ygo.decks.premade-v2') ?? '{}');
      return decks[deckName] ?? null;
    } catch { return null; }
  }, name);
  const assertImported = async (name, id, label) => {
    await page.waitForFunction(({ key, deckName, cardId }) => {
      try {
        const decks = JSON.parse(localStorage.getItem(key) ?? '{}');
        return decks[deckName]?.main?.some(value => String(value) === cardId);
      } catch { return false; }
    }, { key: 'arcana-duel.ygo.decks.premade-v2', deckName: name, cardId: id });
    const deck = await storedDeck(name);
    check(label, !!deck && deck.main.length === 1 && String(deck.main[0]) === id, { name, deck });
    check(`${label}: imported deck is selected in DeckEditor`,
      await page.locator('header [data-name]').textContent() === name,
      { expected: name, shown: await page.locator('header [data-name]').textContent() });
  };
  const openExportOptions = async mobile => {
    if (mobile) {
      await page.locator('[data-act="more"]').click();
      await page.locator('dialog[open] [data-i="2"]').click();
    } else await page.locator('[data-act="export"]').click();
    await page.locator('dialog[open] [data-i="0"]').waitFor({ state: 'visible' });
  };
  const clickExportOption = async index => {
    await page.locator('dialog[open] [data-i]').nth(index).click();
  };
  const waitForCopyPayload = async expected => {
    const deadline = Date.now() + 8000;
    while (Date.now() < deadline) {
      const clipboard = await page.evaluate(async () => {
        try { return await navigator.clipboard.readText(); } catch { return ''; }
      });
      if (clipboard === expected) return { method: 'clipboard', value: clipboard };
      if (copyPrompts.includes(expected)) return { method: 'fallback-prompt', value: expected };
      await delay(100);
    }
    return { method: 'timeout', value: '' };
  };

  try {
    await waitForServer(server, () => serverOutput);
    browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
      locale: 'en-US',
      acceptDownloads: true,
      reducedMotion: 'reduce',
    });
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(url).origin });
    await context.addInitScript(() => {
      if (sessionStorage.getItem('__deckEditorIoE2EInitialized') !== '1') {
        localStorage.clear();
        localStorage.setItem('arcana-duel.reduced-effects', '1');
        sessionStorage.setItem('__deckEditorIoE2EInitialized', '1');
      }
    });
    page = await context.newPage();
    page.setDefaultTimeout(30000);
    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('dialog', async dialog => {
      if (dialog.type() === 'prompt') {
        copyPrompts.push(dialog.defaultValue());
        await dialog.accept();
      } else await dialog.dismiss();
    });
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await waitScreen('Title');
    await openEditor();

    const fixture = await page.evaluate(async () => {
      const [{ CARDS, NO_DUEL_DATA, isExtraDeckCard }, { cardImagePasscode }, codes] = await Promise.all([
        import('/src/ocgcore/catalog.ts'),
        import('/src/data/cardImages.ts'),
        import('/src/data/deckCodes.ts'),
      ]);
      const card = CARDS.find(item => {
        if (item.kind !== 'monster' || isExtraDeckCard(item) || NO_DUEL_DATA.has(item.id)) return false;
        const passcode = cardImagePasscode(item.id);
        if (!passcode) return false;
        const canonical = codes.cardForPasscode(passcode);
        const mapped = CARDS.find(candidate => String(candidate.id) === String(canonical));
        return !!mapped && mapped.kind === 'monster' && !isExtraDeckCard(mapped)
          && !NO_DUEL_DATA.has(mapped.id) && String(cardImagePasscode(mapped.id)) === String(passcode);
      });
      if (!card) throw new Error('No canonical Main Deck card with a stable official passcode is available for IO fixtures.');
      const passcode = String(cardImagePasscode(card.id));
      // Import canonicalizes passcode aliases, so assert against the exact ID the real parser will restore.
      const id = String(codes.cardForPasscode(passcode) ?? '');
      const deck = { main: [id], extra: [] };
      return {
        id,
        passcode,
        ydk: `#created by YGO Duel Origins - QA Fixture\n#main\n${passcode}\n#extra\n!side\n`,
        ydke: codes.toYdke(deck),
        share: codes.shareLink(deck),
      };
    });
    check('Runtime catalogue supplies a valid Main Deck passcode fixture',
      !!fixture.id && /^\d+$/.test(fixture.passcode) && fixture.ydke.startsWith('ydke://'), fixture);

    // Desktop: import a real .ydk file through the file input.
    await clickImport(false);
    await submitImportFile('QA Import YDK', 'qa-import.ydk', Buffer.from(fixture.ydk, 'utf8'));
    await assertImported('QA Import YDK', fixture.id, 'Valid .ydk file import persists the mapped card');

    // Desktop: import the ydke:// form through the paste field.
    await clickImport(false);
    await submitImportText(fixture.ydke, 'QA Import YDKE');
    await assertImported('QA Import YDKE', fixture.id, 'Valid ydke:// import persists the mapped card');

    // Invalid input must be rejected without creating or replacing a deck.
    await clickImport(false);
    const invalidDialog = page.locator('dialog[open]').last();
    await invalidDialog.locator('textarea').fill('this is not a YDK file or deck code');
    await invalidDialog.locator('form button').last().click();
    await page.waitForFunction(() => /isn't a deck code|\.ydk file/i.test(document.querySelector('[data-status]')?.textContent ?? ''));
    check('Invalid import is rejected and does not replace the currently selected deck',
      await page.locator('header [data-name]').textContent() === 'QA Import YDKE'
        && !(await storedDeck('QA Invalid Import')));

    // Text over the documented 200,000-byte bound is rejected before parsing or name selection.
    await clickImport(false);
    const oversizedDialog = page.locator('dialog[open]').last();
    await oversizedDialog.locator('textarea').fill('x'.repeat(200001));
    await oversizedDialog.locator('form button').last().click();
    await page.waitForFunction(() => /200 KB limit/i.test(document.querySelector('[data-status]')?.textContent ?? ''));
    check('Import text above 200 KB is rejected without creating a deck',
      !(await storedDeck('QA Oversized Import')) && await page.locator('header [data-name]').textContent() === 'QA Import YDKE');

    // The file-picker path has its own pre-read size guard; verify it separately.
    await clickImport(false);
    const oversizedFileDialog = page.locator('dialog[open]').last();
    await oversizedFileDialog.locator('[data-file]').click();
    await oversizedFileDialog.locator('input[type="file"]').setInputFiles({
      name: 'qa-oversized.ydk', mimeType: 'text/plain', buffer: Buffer.from('x'.repeat(200001)),
    });
    await page.waitForFunction(() => /200 KB limit/i.test(document.querySelector('[data-status]')?.textContent ?? ''));
    check('A .ydk file above 200 KB is rejected before parsing or naming',
      !(await storedDeck('qa-oversized')) && await page.locator('header [data-name]').textContent() === 'QA Import YDKE');

    // Mobile: open Import from the More menu, then import a share URL carrying #deck=.
    await page.setViewportSize({ width: 390, height: 844 });
    check('Mobile DeckEditor exposes the More action instead of desktop action buttons',
      await page.locator('[data-act="more"]').isVisible() && !(await page.locator('[data-act="import"]').isVisible()));
    await clickImport(true);
    await submitImportText(fixture.share, 'QA Import Share');
    await assertImported('QA Import Share', fixture.id, 'Share-link #deck= import persists the mapped card from mobile More');

    // Desktop export: copy both formats and verify their actual clipboard payloads.
    await page.setViewportSize({ width: 1440, height: 900 });
    await openExportOptions(false);
    await clickExportOption(0);
    const copiedCode = await waitForCopyPayload(fixture.ydke);
    check('Copy deck code delivers the exact ydke:// payload through clipboard or the app fallback prompt',
      copiedCode.method !== 'timeout', copiedCode);

    await openExportOptions(false);
    await clickExportOption(1);
    const copiedShare = await waitForCopyPayload(fixture.share);
    check('Copy share link delivers the exact #deck= URL through clipboard or the app fallback prompt',
      copiedShare.method !== 'timeout', copiedShare);

    // Mobile export path through More: download a .ydk and inspect the downloaded bytes.
    await page.setViewportSize({ width: 390, height: 844 });
    await openExportOptions(true);
    const downloadPromise = page.waitForEvent('download');
    await clickExportOption(2);
    const download = await downloadPromise;
    const downloadPath = await download.path();
    const downloadedYdk = await readFile(downloadPath, 'utf8');
    check('Mobile More → Export → Download saves a .ydk file with the expected passcode',
      download.suggestedFilename().endsWith('.ydk') && downloadedYdk.includes(`#main\n${fixture.passcode}\n`),
      { file: download.suggestedFilename(), downloadedYdk });

    // Delete the currently selected imported deck through the mobile More menu.
    await page.locator('[data-act="more"]').click();
    await page.locator('dialog[open] [data-i="5"]').click();
    const confirm = page.locator('dialog[open]').last();
    await confirm.getByRole('button', { name: /^Delete$/i }).click();
    await page.waitForFunction(() => {
      try {
        const decks = JSON.parse(localStorage.getItem('arcana-duel.ygo.decks.premade-v2') ?? '{}');
        return !Object.prototype.hasOwnProperty.call(decks, 'QA Import Share');
      } catch { return false; }
    });
    check('Delete deck removes the selected imported deck from production storage', !(await storedDeck('QA Import Share')));

    await page.reload({ waitUntil: 'domcontentloaded', timeout: 45000 });
    await waitScreen('Title');
    await openEditor();
    const reloadState = await page.evaluate(() => {
      try {
        const decks = JSON.parse(localStorage.getItem('arcana-duel.ygo.decks.premade-v2') ?? '{}');
        return {
          deleted: !Object.prototype.hasOwnProperty.call(decks, 'QA Import Share'),
          ydk: decks['QA Import YDK']?.main?.length ?? 0,
          ydke: decks['QA Import YDKE']?.main?.length ?? 0,
        };
      } catch { return { deleted: false, ydk: -1, ydke: -1 }; }
    });
    check('Reload preserves successful YDK/YDKE imports and preserves the deletion',
      reloadState.deleted && reloadState.ydk === 1 && reloadState.ydke === 1, reloadState);
    check('No uncaught browser page errors', pageErrors.length === 0, pageErrors);

    report.pageErrors = pageErrors;
    report.fixture = fixture;
    report.status = 'passed';
    report.screenshot = 'reports/deck-editor-io-browser-e2e.png';
    await page.screenshot({ path: screenshotPath, fullPage: true });
    await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } catch (error) {
    report.status = 'failed';
    report.error = error instanceof Error ? error.stack ?? error.message : String(error);
    report.pageErrors = pageErrors;
    try { if (page) await page.screenshot({ path: screenshotPath, fullPage: true, timeout: 10000 }); } catch { /* Preserve the original failure. */ }
    await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.error(report.error);
    throw error;
  } finally {
    await browser?.close().catch(() => undefined);
    if (server.exitCode === null) server.kill('SIGTERM');
  }
}

run().catch(() => { process.exitCode = 1; });
