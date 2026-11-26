// Deterministic screenshot scenes behind ?shot=start|play|approach|end.
// Each scene sets the real world state directly (no fake rendering), so a
// screenshot is exactly what the game draws in that situation.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(name, world) {
  const { state, course } = world;
  world.reset();
  if (name === 'play') {
    const ring = course.rings[3];
    for (const c of course.clouds) if (Math.abs(c.z - ring.z) < 1750) c.passed = true;
    state.distance = ring.z - 620; state.x = ring.x - 55; state.alt = ring.alt + 42;
    state.speed = 148; state.bank = -0.14; state.ringsHit = 3; state.score = 385; state.combo = 2;
    state.time = 21; state.message = ''; state.messageT = 0;
    return { screen: SCREEN_PLAY, best: 385 };
  }
  if (name === 'approach') {
    for (const c of course.clouds) if (c.z > course.runwayZ - 2600) c.passed = true;
    state.distance = course.runwayZ - 780; state.x = 18; state.alt = 335;
    state.speed = 116; state.bank = 0.05; state.ringsHit = 13; state.score = 1640; state.combo = 4;
    state.time = 74; state.message = 'FINAL — RUNWAY AHEAD'; state.messageT = 2;
    return { screen: SCREEN_PLAY, best: 1640 };
  }
  if (name === 'end') {
    state.distance = course.runwayZ - 60; state.x = 6; state.alt = 90; state.speed = 96;
    state.ringsHit = 13; state.score = 2040; state.bestCombo = 5; state.time = 88;
    state.finished = true; state.landed = true;
    return { screen: SCREEN_OVER, best: 2040 };
  }
  state.distance = 420; state.alt = 820; state.speed = 134; state.time = 4;
  return { screen: SCREEN_TITLE, best: 0 };
}
