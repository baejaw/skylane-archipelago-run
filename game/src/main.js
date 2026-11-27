// Boot and the game loop: input is read every frame, the world advances in
// fixed 1/60 s steps, particles trail the interceptor, and the renderer
// paints the result. Screens: title, play, paused and over. ?seed=N fixes
// the course; ?shot=start|play|approach|end stages a deterministic scene
// and sets window.__shotReady.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { createWorld, EVENT_CELL, EVENT_HIT, EVENT_LANDED, EVENT_MISS, EVENT_NEARMISS, EVENT_OVER, EVENT_RING, EVENT_SHOOTDOWN, EVENT_SHOT } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer } from './render.js';
import { createEffects } from './effects.js';
import { stageShot } from './shots.js';
import { createAudio } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width; canvas.height = FIELD.height;
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261126) >>> 0;
const world = createWorld(seed);
const input = createInput(canvas);
const effects = createEffects();
const renderer = createRenderer(canvas, effects);
const audio = createAudio();
let best = 0;
try { best = Number(localStorage.getItem(BEST_KEY) || 0) || 0; } catch { best = 0; }

let mode = 'title';
let time = 0;
let accumulator = 0;
let lastStamp = null;

const shot = params.get('shot');
if (shot) { mode = stageShot(shot, world); renderer.draw(world.state, world.course, { mode, time: 2.4, best }); window.__shotReady = true; }

function startRun() { world.reset(); mode = 'play'; audio.unlock(); }
function handleEvents(events) {
  const { state } = world;
  if (events & EVENT_RING) { audio.ring(); effects.burst(FIELD.width / 2, 300, '#d9a441'); }
  if (events & EVENT_CELL) { audio.cell(); effects.burst(FIELD.width / 2, 330, '#3f8f83'); }
  if (events & EVENT_NEARMISS) audio.nearMiss();
  if (events & EVENT_MISS) audio.miss();
  if (events & EVENT_HIT) audio.hit();
  if (events & EVENT_SHOT) audio.shot();
  if (events & EVENT_SHOOTDOWN) { audio.down(); effects.burst(FIELD.width / 2, 300, '#c9573f'); }
  if (events & EVENT_LANDED) audio.landed();
  if ((events & EVENT_OVER) || (events & EVENT_LANDED)) {
    mode = 'over';
    if (state.score > best) { best = state.score; try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* private mode */ } }
  }
}
function frame(stamp) {
  requestAnimationFrame(frame);
  if (lastStamp === null) lastStamp = stamp;
  const dt = Math.min(0.1, (stamp - lastStamp) / 1000); lastStamp = stamp;
  time += dt;
  const actions = input.takeActions();
  if (actions & ACTION_MUTE) audio.toggleMute();
  if (mode === 'title' && (actions & ACTION_CONFIRM)) startRun();
  else if (mode === 'over' && (actions & (ACTION_CONFIRM | ACTION_RESTART))) startRun();
  else if (mode === 'play' && (actions & ACTION_PAUSE)) mode = 'pause';
  else if (mode === 'pause' && (actions & (ACTION_PAUSE | ACTION_CONFIRM))) mode = 'play';
  if (mode === 'play') {
    accumulator += dt;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      handleEvents(world.step(STEP, input.axes()));
      if (mode !== 'play') { accumulator = 0; break; }
    }
    const s = world.state;
    effects.trail(FIELD.width / 2 - s.bank * 26 - 21, 468 + s.pitchVis * 30 + 34, s.boosting, time);
    effects.trail(FIELD.width / 2 - s.bank * 26 + 21, 468 + s.pitchVis * 30 + 34, s.boosting, time);
    effects.update(dt);
    audio.update(s.speed, true, s.boosting);
  } else if (mode === 'title') {
    world.step(dt, { roll: Math.sin(time * 0.4) * 0.24, pitch: Math.sin(time * 0.3) * 0.1, boost: false, brake: false }, true);
    effects.update(dt);
    audio.update(world.state.speed, false, false);
  } else {
    audio.update(0, false, false);
  }
  if (!shot) renderer.draw(world.state, world.course, { mode, time, best });
}
if (!shot) requestAnimationFrame(frame);
