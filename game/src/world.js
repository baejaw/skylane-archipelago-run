// Skylane's flight model and course, with no drawing and no browser in it.
// The aircraft flies a seeded archipelago course: 14 golden rings over
// islands, a lighthouse point and a fishing harbour, then a final approach
// to a runway strip. Storm clouds drift on the course line and cost hull.
import { COURSE, HULL, PLANE, SCORE } from './config.js';
import { createRandom, hash01 } from './random.js';

export const EVENT_RING = 1;
export const EVENT_MISS = 2;
export const EVENT_HIT = 4;
export const EVENT_OVER = 8;
export const EVENT_LANDED = 16;

export function buildCourse(seed) {
  const random = createRandom(seed ^ 0x51ab);
  const rings = [];
  for (let i = 0; i < COURSE.rings; i += 1) {
    rings.push({
      z: COURSE.firstRing + i * COURSE.ringSpacing,
      x: Math.round((random() * 2 - 1) * 235),
      alt: Math.round(520 + random() * 980),
      passed: false, hit: false,
    });
  }
  const clouds = [];
  for (let i = 0; i < COURSE.rings + 4; i += 1) {
    clouds.push({
      z: 1050 + i * 980 + random() * 320,
      x: Math.round((random() * 2 - 1) * 330),
      alt: Math.round(480 + random() * 1150),
      r: 105 + random() * 55, passed: false,
    });
  }
  const runwayZ = COURSE.firstRing + COURSE.rings * COURSE.ringSpacing + COURSE.runwayAfter;
  return { rings, clouds, runwayZ, totalZ: runwayZ + 1500 };
}

// Scenery for one 300-unit stretch of ground, derived from its index so it
// is identical on every visit: island fields, a village, a lighthouse,
// wind turbines, a harbour with boats, pine woods and a mountain ridge.
export function sceneryAt(index) {
  const a = hash01(index * 3 + 11); const b = hash01(index * 7 + 29); const c = hash01(index * 13 + 5);
  const kinds = ['fields', 'village', 'turbines', 'harbour', 'pines', 'fields', 'village', 'ridge'];
  return { kind: kinds[Math.floor(a * kinds.length)], side: b < 0.5 ? -1 : 1, off: 190 + b * 420, v: c };
}

export function createWorld(seed) {
  const course = buildCourse(seed);
  const state = {
    x: 0, alt: PLANE.startAlt, speed: PLANE.startSpeed, bank: 0, pitchVis: 0,
    heading: 360, distance: 0, time: 0, score: 0, combo: 0, bestCombo: 0,
    ringsHit: 0, hull: HULL, invulnerable: 0, finished: false, landed: false,
    message: '', messageT: 0, shake: 0,
  };
  function reset() {
    const fresh = buildCourse(seed);
    course.rings = fresh.rings; course.clouds = fresh.clouds;
    Object.assign(state, {
      x: 0, alt: PLANE.startAlt, speed: PLANE.startSpeed, bank: 0, pitchVis: 0,
      heading: 360, distance: 0, time: 0, score: 0, combo: 0, bestCombo: 0,
      ringsHit: 0, hull: HULL, invulnerable: 0, finished: false, landed: false,
      message: '', messageT: 0, shake: 0,
    });
  }
  // axes: roll -1..1 (right positive), pitch -1..1 (down positive), throttle -1..1
  function step(dt, axes, harmless = false) {
    let events = 0;
    if (state.finished) return events;
    state.time += dt;
    if (state.invulnerable > 0) state.invulnerable -= dt;
    if (state.messageT > 0) state.messageT -= dt; else state.message = '';
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
    state.bank += ((axes.roll * 0.95) - state.bank) * Math.min(1, PLANE.rollRate * dt);
    state.pitchVis += ((-axes.pitch * 0.55) - state.pitchVis) * Math.min(1, 5 * dt);
    state.x += state.bank * PLANE.lateralRate * dt;
    state.x = Math.max(-460, Math.min(460, state.x));
    state.alt += (-axes.pitch * PLANE.climbRate + state.pitchVis * 40 - (state.speed < 78 ? 62 : 0)) * dt;
    state.speed += (axes.throttle * PLANE.throttleRate - PLANE.drag * (state.speed - 118) * 0.06 + axes.pitch * 13) * dt;
    state.speed = Math.max(PLANE.minSpeed, Math.min(PLANE.maxSpeed, state.speed));
    state.heading = (360 + Math.round(state.bank * 26) + 360) % 360 || 360;
    const before = state.distance;
    state.distance += state.speed * 2.35 * dt;
    if (harmless) return events;
    // Rings: judged at the moment the aircraft crosses the ring's plane.
    for (const ring of course.rings) {
      if (ring.passed || before >= ring.z || state.distance < ring.z) continue;
      ring.passed = true;
      const d = Math.hypot(state.x - ring.x, state.alt - ring.alt);
      if (d <= COURSE.ringRadius) {
        ring.hit = true; state.ringsHit += 1; state.combo += 1;
        state.bestCombo = Math.max(state.bestCombo, state.combo);
        const centre = d <= COURSE.ringRadius * 0.42;
        state.score += SCORE.ring + (centre ? SCORE.centreBonus : 0) + (state.combo - 1) * 15;
        state.message = centre ? 'DEAD CENTRE! +' + (SCORE.ring + SCORE.centreBonus) : 'RING! +' + SCORE.ring;
        state.messageT = 1.15; events |= EVENT_RING;
      } else {
        state.combo = 0; state.message = 'Ring missed'; state.messageT = 0.9; events |= EVENT_MISS;
      }
    }
    // Storm clouds: one hull point each, with a short grace period.
    for (const cloud of course.clouds) {
      if (cloud.passed || before >= cloud.z || state.distance < cloud.z) continue;
      cloud.passed = true;
      const d = Math.hypot(state.x - cloud.x, state.alt - cloud.alt);
      if (d < cloud.r && state.invulnerable <= 0) {
        state.hull -= 1; state.invulnerable = PLANE.invulnerable; state.shake = 1;
        state.combo = 0; state.message = 'Storm cloud! Hull ' + state.hull + ' left'; state.messageT = 1.3;
        events |= EVENT_HIT;
        if (state.hull <= 0) { state.finished = true; events |= EVENT_OVER; }
      }
    }
    // Ground, and the landing at the end of the course.
    if (state.alt <= PLANE.minAlt) {
      const onRunway = state.distance > course.runwayZ - 350 && Math.abs(state.x) < 78 && state.speed < 175;
      state.finished = true;
      if (onRunway) {
        state.landed = true; state.score += SCORE.landing;
        state.message = 'Touchdown!'; events |= EVENT_LANDED;
      } else { state.message = 'Down in the sea'; events |= EVENT_OVER; }
    }
    if (state.distance >= course.totalZ && !state.finished) {
      state.finished = true;
      const aligned = Math.abs(state.x) < 110 && state.alt < 700;
      if (aligned) { state.landed = true; state.score += Math.round(SCORE.landing / 2); events |= EVENT_LANDED; }
      else events |= EVENT_OVER;
    }
    return events;
  }
  return { state, course, reset, step };
}
