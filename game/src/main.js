// Boot and the game loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints the result. Screens: title,
// play, paused and over. ?seed=N fixes the course; ?shot=start|play|
// approach|end stages a deterministic scene and sets window.__shotReady.
import { BEST_KEY, STEP } from './config.js';
import { createWorld, EVENT_HIT, EVENT_LANDED, EVENT_MISS, EVENT_OVER, EVENT_RING } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { createAudio } from './audio.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261126;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() { try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; } }
function saveBest(v) { try { window.localStorage.setItem(BEST_KEY, String(v)); } catch { /* private mode */ } }

if (shot) {
  const scene = stageShot(shot, world);
  let painted = 0;
  const paint = () => {
    renderer.draw(world.state, world.course, scene.screen, scene.best);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint); else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE; let best = readBest();
  let acc = 0; let last = performance.now();
  const announce = (m) => { status.textContent = m; };
  function start() { world.reset(); screen = SCREEN_PLAY; audio.unlock(); announce('Take off. Thread the golden rings.'); }
  function finish() {
    screen = SCREEN_OVER;
    if (world.state.score > best) { best = world.state.score; saveBest(best); }
    if (world.state.landed) audio.land();
    announce(world.state.landed ? `Touchdown. Score ${world.state.score}.` : `Flight over. Score ${world.state.score}.`);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    acc += Math.min((now - last) / 1000, MAX_FRAME); last = now;
    const acts = input.takeActions();
    if (acts & ACTION_MUTE) announce(audio.toggleMute() ? 'Sound off.' : 'Sound on.');
    if (acts & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) start();
    else if (acts & ACTION_RESTART && (screen === SCREEN_OVER || screen === SCREEN_PAUSED)) start();
    else if (acts & ACTION_PAUSE && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
    else if (acts & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    if (screen === SCREEN_TITLE) {
      while (acc >= STEP) { world.step(STEP, { roll: 0.12, pitch: -0.04, throttle: 0 }, true); acc -= STEP; }
    } else if (screen === SCREEN_PLAY) {
      while (acc >= STEP && screen === SCREEN_PLAY) {
        const ev = world.step(STEP, input.axes(), false);
        acc -= STEP;
        if (ev & EVENT_RING) audio.ring();
        if (ev & EVENT_MISS) audio.miss();
        if (ev & EVENT_HIT) { audio.hit(); announce('Hit a storm cloud.'); }
        if (ev & (EVENT_OVER | EVENT_LANDED)) finish();
      }
    } else acc = 0;
    audio.update(world.state.speed, screen === SCREEN_PLAY);
    renderer.draw(world.state, world.course, screen, best);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && screen === SCREEN_PLAY) screen = SCREEN_PAUSED; });
  announce('Skylane Archipelago Run. Press Space to take off.');
  requestAnimationFrame(frame);
}
