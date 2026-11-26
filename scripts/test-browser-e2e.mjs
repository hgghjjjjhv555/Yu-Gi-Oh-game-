import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const root = process.cwd();
const url = 'http://127.0.0.1:4179/';
const reports = resolve(root, 'reports');
const screenshotPath = resolve(reports, 'deck-top-browser-e2e.png');
const reportPath = resolve(reports, 'deck-top-browser-e2e.json');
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
  const server = spawn(process.execPath, [vite, '--host', '127.0.0.1', '--port', '4179', '--strictPort'], {
    cwd: root,
    env: { ...process.env, CI: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', chunk => { serverOutput = (serverOutput + chunk.toString()).slice(-12000); });
  server.stderr.on('data', chunk => { serverOutput = (serverOutput + chunk.toString()).slice(-12000); });

  let browser;
  let page;
  const pageErrors = [];
  let report = {
    title: 'P1-02c Phaser Deck-top browser regression',
    status: 'running',
    browser: 'Chromium',
    playwright: '1.65.1',
    scenarios: [],
    limitations: [
      'Core DECK_TOP writer and payload remain covered by the existing OCGCore integration tests.',
      'This browser test drives the real Vite app and Phaser DuelScene, then seeds projected Deck-top markers to test visibility and rendered textures.',
      'It does not replace a live duel trace for each Deck-top transition; runtime message ordering remains covered by integration tests.',
    ],
  };

  try {
    await waitForServer(server, () => serverOutput);
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    });
    await context.addInitScript(() => {
      localStorage.clear();
      localStorage.setItem('arcana-duel.reduced-effects', '1');
    });
    page = await context.newPage();
    page.setDefaultTimeout(45000);
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForFunction(() => document.body.dataset.screen === 'Title', null, { timeout: 60000 });
    await page.locator('button[data-go="Setup"]').click();
    await page.getByRole('button', { name: /Begin Duel/i }).click();
    await page.waitForFunction(() => {
      const game = window.__game;
      if (!game || !game.scene?.isActive?.('Duel')) return false;
      try {
        const scene = game.scene.getScene('Duel');
        return !!scene.duel?.players?.[0]?.deck?.length && !!scene.duel?.players?.[1]?.deck?.length;
      } catch { return false; }
    }, null, { timeout: 120000 });

    const result = await page.evaluate(async () => {
      const game = window.__game;
      const scene = game.scene.getScene('Duel');
      const duel = scene.duel;
      duel.stop();
      // Dismiss the expected first-player RPS prompt so the screenshot proves the board layer.
      scene.closeMenu();
      scene.closeDialog();
      scene.pending = null;
      scene.updatePhaseButtons();

      const [{ CARDS }, { cardImagePasscode }, { cardKey, BACK }] = await Promise.all([
        import('/src/ocgcore/catalog.ts'),
        import('/src/data/cardImages.ts'),
        import('/src/ui/cardArt.ts'),
      ]);
      const faceDef = CARDS.find(card => !!cardImagePasscode(card.id));
      if (!faceDef) throw new Error('No card with a mapped artwork passcode was available for the visual fixture.');
      const faceKey = cardKey(faceDef.id);
      if (!scene.textures.exists(faceKey)) {
        const canvas = document.createElement('canvas');
        canvas.width = 300;
        canvas.height = 438;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not create the deterministic local card-face texture.');
        ctx.fillStyle = '#9d236e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#f5d77c';
        ctx.lineWidth = 10;
        ctx.strokeRect(12, 12, 276, 414);
        ctx.fillStyle = '#fff7da';
        ctx.font = 'bold 30px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DECK TOP', 150, 215);
        scene.textures.addCanvas(faceKey, canvas);
      }

      const players = duel.players;
      const cases = [];
      const check = (name, condition) => {
        cases.push({ name, passed: !!condition });
        if (!condition) throw new Error('Browser visual assertion failed: ' + name);
      };
      const allCards = player => [
        ...player.deck, ...player.extra, ...player.hand, ...player.gy, ...player.banished,
        ...player.m.filter(Boolean), ...player.s.filter(Boolean), ...(player.f ? [player.f] : []),
      ];
      const clearMarkers = () => {
        for (const player of players) for (const card of allCards(player)) {
          for (const key of Object.keys(card.data ?? {})) {
            if (key.startsWith('deckTop')) delete card.data[key];
          }
        }
      };
      const marker = (card, visibility) => {
        card.def = faceDef;
        card.data.deckTopPublic = true;
        card.data.deckTopVisibility = visibility;
      };
      const spriteKey = card => scene.sprites.get(card.uid)?.texture?.key ?? null;
      const visibleFace = card => scene.canSee(card) && spriteKey(card) === faceKey;
      const hiddenBack = card => !scene.canSee(card) && spriteKey(card) === BACK;

      for (const player of players) for (const card of player.deck) card.def = faceDef;
      scene.layout(true);
      check('Initial state: all undeclared Deck cards are hidden for both players',
        players.every(player => player.deck.every(card => !scene.canSee(card))));

      const topCards = players.map(player => player.deck[player.deck.length - 1]);
      topCards.forEach(card => marker(card, 'reversed'));
      scene.layout(true);
      check('REVERSE_DECK projection: only each player’s announced top card is face-up',
        topCards.every(card => visibleFace(card)));
      check('REVERSE_DECK projection: neighboring unannounced Deck cards remain card-backs',
        players.every(player => player.deck.slice(-6, -1).every(card => hiddenBack(card))));

      clearMarkers();
      const p0 = players[0];
      const offsetCard = p0.deck[p0.deck.length - 4];
      marker(offsetCard, 'reversed');
      scene.layout(true);
      check('DECK_TOP count=3: fourth card is not exposed before the three upper cards move',
        !scene.canSee(offsetCard) && spriteKey(offsetCard) === BACK);

      const upperCards = p0.deck.splice(p0.deck.length - 3, 3);
      for (const card of upperCards) {
        card.zone = 'gy';
        p0.gy.push(card);
      }
      scene.layout(true);
      check('DECK_TOP count=3: announced card becomes visible when the three upper cards leave Deck',
        visibleFace(offsetCard));

      clearMarkers();
      const p1 = players[1];
      const individualFaceUp = p1.deck[p1.deck.length - 3];
      individualFaceUp.faceUp = true;
      marker(individualFaceUp, 'faceup');
      scene.layout(true);
      check('ReverseInDeck: individually face-up card is shown even when it is not the Deck top',
        visibleFace(individualFaceUp));
      check('ReverseInDeck: other Deck cards remain hidden',
        p1.deck.filter(card => card !== individualFaceUp).every(card => !scene.canSee(card)));

      const handIndex = p1.deck.indexOf(individualFaceUp);
      p1.deck.splice(handIndex, 1);
      individualFaceUp.zone = 'hand';
      individualFaceUp.faceUp = false;
      p1.hand.push(individualFaceUp);
      clearMarkers();
      scene.layout(true);
      check('DRAW lifecycle: revealed identity is hidden after entering the opponent’s hand',
        !scene.canSee(individualFaceUp) && spriteKey(individualFaceUp) === BACK);

      const shuffleCandidate = p0.deck[p0.deck.length - 1];
      marker(shuffleCandidate, 'reversed');
      scene.layout(true);
      check('Before SHUFFLE_DECK: the currently announced top card is visible', visibleFace(shuffleCandidate));
      clearMarkers();
      p0.deck.reverse();
      scene.layout(true);
      check('SHUFFLE_DECK lifecycle: stale Deck-top identity is no longer visible',
        players.every(player => player.deck.every(card => !scene.canSee(card))));

      scene.init0.spectate = {};
      duel.revealAll = true;
      const spectatorTops = players.map(player => player.deck[player.deck.length - 1]);
      spectatorTops.forEach(card => marker(card, 'reversed'));
      scene.layout(true);
      check('Spectator view: public top-card announcements remain visible to the spectator',
        spectatorTops.every(card => visibleFace(card)));
      check('Spectator view: reveal-all does not expose unannounced Deck identities',
        players.every(player => player.deck.filter(card => !spectatorTops.includes(card)).every(card => !scene.canSee(card))));

      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return {
        scenarios: cases,
        canvas: { width: game.canvas.width, height: game.canvas.height },
        overlayCleared: !scene.dialog && !scene.overlay && !scene.minimizedDialog,
        textureKey: faceKey,
        publicTopCards: spectatorTops.length,
        concealedDeckCards: players.reduce((sum, player) => sum + player.deck.length - 1, 0),
      };
    });

    report.scenarios = result.scenarios;
    report.canvas = result.canvas;
    report.overlayCleared = result.overlayCleared;
    if (!result.overlayCleared) throw new Error('The Phaser screenshot still has a modal or overlay over the duel board.');
    report.textureKey = result.textureKey;
    report.status = 'passed';
    if (pageErrors.length) throw new Error('Browser page errors: ' + pageErrors.join(' | '));
    await page.screenshot({ path: screenshotPath, fullPage: true });
    report.screenshot = 'reports/deck-top-browser-e2e.png';
    report.pageErrors = pageErrors;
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
