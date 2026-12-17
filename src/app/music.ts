// Background music: Yu-Gi-Oh! tracks streamed from YouTube through an off-screen embedded player, with a corner
// button that opens the song list, play / pause, previous / next and mute. The choice is remembered.
import { icon } from './icons';
import { t } from '../i18n';
import { esc, html, shieldFromCanvas } from './dom';
import { onJingle } from '../ui/sfx';
import { PlaybackIntent } from './playbackIntent';

const SONGS = [
  ['SsoY3W8-2zQ', 'Fang of Critias'],
  ['m8pZjRTHIa0', 'Passionate Duelist'],
  ['BGxYef6pmN0', 'God’s Anger'],
  ['woINXzunmyg', 'Duel of Friendship'],
  ['svMoIZYwVU4', 'Jaden’s Theme'],
  ['6MR8GPSTwOk', 'Impossible Victory'],
  ['WHUcHw7j2Mc', 'Duel Monsters Opening'],
  ['CN_DjYDHEVU', 'Get Your Game On'],
] as const;

const KEY = 'arcana-duel.music';
type State = { track: number; playing: boolean; muted: boolean };
const state: State = { track: 0, playing: false, muted: false };
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { /* storage unavailable */ }
state.track = Math.min(Math.max(0, state.track | 0), SONGS.length - 1);
// A previous session's "playing" flag must not make the UI claim audio is active after reload.
state.playing = false;
save();
// Do not resume a remote player automatically on page load; playback requires an explicit tap.
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable */ } };

// The subset of the YouTube IFrame API used here.
interface YTPlayer {
  loadVideoById(id: string): void; cueVideoById(id: string): void; playVideo(): void; pauseVideo(): void;
  mute(): void; unMute(): void; setVolume(v: number): void; getVideoData(): { video_id?: string }; destroy(): void;
}
declare global { interface Window { YT?: { Player: new (el: HTMLElement, o: object) => YTPlayer }; onYouTubeIframeAPIReady?: () => void } }

let player: YTPlayer | undefined;
let loading: Promise<YTPlayer> | undefined;
let playerGeneration = 0;
const playbackIntent = new PlaybackIntent();

/** Load the IFrame API and make the off-screen player (only once the player has interacted, so it may play sound). */
function ready() {
  if (player) return Promise.resolve(player);
  if (!loading) {
    const generation = playerGeneration;
    const pending = new Promise<YTPlayer>((resolve, reject) => {
      const host = html('<div aria-hidden="true" style="position:fixed;left:-9999px;top:0;width:200px;height:200px;pointer-events:none;opacity:0"><div></div></div>');
      document.body.append(host);
      let script: HTMLScriptElement | undefined;
      let timeout: number | undefined;
      let settled = false;
      const previousReady = window.onYouTubeIframeAPIReady;
      const cleanup = () => {
        if (timeout !== undefined) window.clearTimeout(timeout);
        if (script) script.onerror = null;
        if (window.onYouTubeIframeAPIReady === onApiReady) window.onYouTubeIframeAPIReady = previousReady;
      };
      const fail = (error: Error) => {
        if (settled) return;
        settled = true;
        cleanup();
        script?.remove();
        host.remove();
        reject(error);
      };
      const onApiReady = () => {
        try { previousReady?.(); } catch { /* another integration must not block this player */ }
        if (settled) return;
        if (generation !== playerGeneration || !navigator.onLine) {
          return fail(new Error('Background music was cancelled because the connection is offline.'));
        }
        if (!window.YT?.Player) return fail(new Error('YouTube IFrame API did not expose its player constructor.'));
        try {
          let made: YTPlayer;
          made = new window.YT.Player(host.firstElementChild as HTMLElement, {
            width: 200, height: 200, videoId: SONGS[state.track][0],
            playerVars: { autoplay: 0, controls: 0, playsinline: 1 },
            events: {
              onReady: () => {
                if (settled) return;
                if (generation !== playerGeneration || !navigator.onLine) {
                  try { made.destroy(); } catch { /* the player may not have finished attaching its iframe */ }
                  return fail(new Error('Background music was cancelled because the connection is offline.'));
                }
                settled = true;
                cleanup();
                player = made;
                made.setVolume(volumeNow);
                if (state.muted) made.mute();
                resolve(made);
              },
              // 0: ended → next song
              onStateChange: (event: { data: number; target?: YTPlayer }) => {
                if (event.data === 0 && state.playing && event.target?.getVideoData().video_id === SONGS[state.track][0]) play(state.track + 1);
              },
              // Ignore a delayed error if the player is already showing a different track.
              onError: (event: { target?: YTPlayer }) => {
                if (!state.playing || event.target?.getVideoData().video_id !== SONGS[state.track][0]) return;
                const failedIntent = playbackIntent.issue();
                window.setTimeout(() => {
                  if (playbackIntent.isCurrent(failedIntent) && state.playing) play(state.track + 1);
                }, 500);
              },
            },
          });
        } catch (error) {
          fail(error instanceof Error ? error : new Error('Could not create the YouTube music player.'));
        }
      };
      window.onYouTubeIframeAPIReady = onApiReady;
      if (window.YT?.Player) {
        onApiReady();
      } else {
        script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.onerror = () => fail(new Error('Could not load the YouTube IFrame API.'));
        timeout = window.setTimeout(() => fail(new Error('Timed out loading the YouTube IFrame API.')), 15000);
        document.head.append(script);
      }
    });
    loading = pending.catch((error) => {
      loading = undefined;
      throw error;
    });
  }
  return loading;
}

// ---------------------------------------------------------------- dipping under the game's own jingles
const VOLUME = 45, DIPPED = 6;
let volumeNow = VOLUME, fadeTimer: ReturnType<typeof setInterval> | undefined;
/** Slide the music's volume to `target` over `ms`. */
function fadeTo(target: number, ms: number) {
  clearInterval(fadeTimer);
  const from = volumeNow, start = performance.now();
  fadeTimer = setInterval(() => {
    const k = Math.min(1, (performance.now() - start) / ms);
    volumeNow = Math.round(from + (target - from) * k);
    player?.setVolume(volumeNow);
    if (k === 1) clearInterval(fadeTimer);
  }, 50);
}
const jingles = new Set<HTMLAudioElement>();
onJingle((audio) => {
  jingles.add(audio);
  fadeTo(DIPPED, 350);
  const done = () => {
    audio.removeEventListener('ended', done);
    audio.removeEventListener('pause', done);
    jingles.delete(audio);
    if (!jingles.size) fadeTo(VOLUME, 1500);
  };
  audio.addEventListener('ended', done);
  audio.addEventListener('pause', done);
});

function play(track = state.track) {
  if (!navigator.onLine) {
    playbackIntent.issue();
    state.playing = false;
    save();
    draw();
    return;
  }
  const nextTrack = (track + SONGS.length) % SONGS.length;
  const changed = nextTrack !== state.track || !player;
  const intent = playbackIntent.issue();
  state.track = nextTrack;
  state.playing = true;
  save();
  void ready().then((p) => {
    // A pause or later track selection while the iframe API loaded supersedes this request.
    if (!playbackIntent.isCurrent(intent) || !state.playing) return;
    if (changed) p.loadVideoById(SONGS[nextTrack][0]);
    else p.playVideo();
  }).catch((error) => {
    if (!playbackIntent.isCurrent(intent)) return;
    state.playing = false;
    save();
    draw();
    console.warn('Background music could not be started', error);
  });
  draw();
}
function stopForOffline() {
  // The YouTube iframe continues sending telemetry after an offline transition unless it is
  // destroyed. Invalidate an in-flight API/player setup as well as any ready player.
  playerGeneration++;
  playbackIntent.issue();
  state.playing = false;
  save();
  try { player?.destroy(); } catch { /* the iframe may already be detached */ }
  player = undefined;
  loading = undefined;
  draw();
}
window.addEventListener('offline', stopForOffline);

function pause() { playbackIntent.issue(); state.playing = false; save(); player?.pauseVideo(); draw(); }
function setMuted(muted: boolean) { state.muted = muted; save(); if (muted) player?.mute(); else player?.unMute(); draw(); }

// ---------------------------------------------------------------- corner button and song list
const button = html<HTMLButtonElement>(`<button class="music-btn mp-icon fixed right-3 bottom-[calc(env(safe-area-inset-bottom)+12px)] z-40" aria-label="${esc(t('Music'))}" aria-expanded="false"></button>`);
const sheet = html(`<div class="music-sheet mp-panel fixed right-3 bottom-[calc(env(safe-area-inset-bottom)+64px)] z-40 w-[min(300px,calc(100vw-24px))] p-3" hidden role="dialog" aria-label="${esc(t('Music'))}"></div>`);

function draw() {
  button.innerHTML = icon(state.playing && !state.muted ? 'music' : 'musicOff');
  button.classList.toggle('on', state.playing && !state.muted);
  sheet.innerHTML = `
    <div class="mb-2 flex items-center gap-1.5">
      <button class="mp-icon" data-prev aria-label="${esc(t('Previous'))}">${icon('skipBack', 'size-4')}</button>
      <button class="mp-icon" data-toggle aria-label="${esc(state.playing ? t('Pause music') : t('Play music'))}">${icon(state.playing ? 'pause' : 'play', 'size-4')}</button>
      <button class="mp-icon" data-next aria-label="${esc(t('Next'))}">${icon('skipNext', 'size-4')}</button>
      <span class="min-w-0 flex-1"></span>
      <button class="mp-icon ${state.muted ? 'on' : ''}" data-mute aria-label="${esc(state.muted ? t('Unmute') : t('Mute'))}">${icon(state.muted ? 'mute' : 'volume', 'size-4')}</button>
    </div>
    <ol class="flex flex-col gap-0.5">${SONGS.map(([, name], index) => `<li><button data-song="${index}" class="flex w-full items-center gap-2 px-2.5 py-1.5 text-start text-sm ${index === state.track ? 'text-brass-txt' : 'text-ink hover:text-brass-lit'}">
      <span class="w-4 flex-none text-center">${index === state.track && state.playing ? icon('music', 'size-3.5') : `<small class="text-faint">${index + 1}</small>`}</span>${esc(name)}</button></li>`).join('')}</ol>`;
}

sheet.addEventListener('click', (event) => {
  const target = (event.target as HTMLElement).closest<HTMLElement>('button');
  if (!target) return;
  if (target.dataset.song) play(Number(target.dataset.song));
  else if ('prev' in target.dataset) play(state.track - 1);
  else if ('next' in target.dataset) play(state.track + 1);
  else if ('toggle' in target.dataset) { if (state.playing) pause(); else play(); }
  else if ('mute' in target.dataset) setMuted(!state.muted);
});
const open = (show: boolean) => { sheet.hidden = !show; button.setAttribute('aria-expanded', String(show)); };
button.onclick = () => open(sheet.hidden);
document.addEventListener('pointerdown', (event) => {
  if (!sheet.hidden && !sheet.contains(event.target as Node) && !button.contains(event.target as Node)) open(false);
});
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') open(false); });

/** Put the music button on the page; the music itself starts with the player's first click or key press. */
export function mountMusic() {
  draw();
  document.body.append(shieldFromCanvas(sheet), shieldFromCanvas(button));
}
