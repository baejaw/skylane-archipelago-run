// BAMBURA's flight model and course, with no drawing and no browser in
// it. A bamboo ornithopter flies a seeded ancient-desert course: 14 sun
// gates, golden scarabs floating between them, sandstorms that cost frame,
// near-miss bonuses for skimming a storm, a tailwind boost that burns
// wind, and a final approach to the stone Strip of Kings.
import { COURSE, HULL, PLANE, SCORE } from './config.js';
import { createRandom, hash01 } from './random.js';

export const EVENT_RING = 1;
export const EVENT_MISS = 2;
export const EVENT_HIT = 4;
export const EVENT_OVER = 8;
export const EVENT_LANDED = 16;
export const EVENT_CELL = 32;
export const EVENT_NEARMISS = 64;
export const EVENT_SHOOTDOWN = 128;
export const EVENT_SHOT = 256;

export function buildCourse(seed) {
  const random = createRandom(seed ^ 0x51ab);
  const rings = [];
  for (let i = 0; i < COURSE.rings; i += 1) {
    rings.push({
      z: COURSE.firstRing + i * COURSE.ringSpacing,
      x: Math.round((random() * 2 - 1) * 235),
      alt: Math.round(380 + random() * 680),
      passed: false, hit: false,
    });
  }
  // One golden scarab floats between each pair of gates, near the racing line.
  const cells = [];
  for (let i = 0; i < COURSE.rings - 1; i += 1) {
    const a = rings[i]; const b = rings[i + 1];
    cells.push({
      z: a.z + COURSE.ringSpacing / 2,
      x: Math.round((a.x + b.x) / 2 + (random() * 2 - 1) * 70),
      alt: Math.round((a.alt + b.alt) / 2 + (random() * 2 - 1) * 80),
      taken: false, passed: false,
    });
  }
  const clouds = [];
  for (let i = 0; i < COURSE.rings + 4; i += 1) {
    clouds.push({
      z: 1050 + i * 980 + random() * 320,
      x: Math.round((random() * 2 - 1) * 330),
      alt: Math.round(340 + random() * 760),
      r: 105 + random() * 55, passed: false,
    });
  }
  // A flock of ancient birds patrols the jungle route: pterodactyls,
  // terror birds and archaeopteryx, flying against the racing line.
  const birds = [];
  const BIRD_HP = [3, 2, 2, 1];
  for (let i = 0; i < 16; i += 1) {
    const type = i % 4;
    birds.push({
      z: 2400 + i * 1020 + random() * 300,
      baseX: Math.round((random() * 2 - 1) * 300),
      baseAlt: Math.round(380 + random() * 620),
      x: 0, alt: 0, type, hp: BIRD_HP[type], phase: random() * 6.28,
      dead: false, passed: false,
    });
  }
  for (const b of birds) { b.x = b.baseX; b.alt = b.baseAlt; }
  const runwayZ = COURSE.firstRing + COURSE.rings * COURSE.ringSpacing + COURSE.runwayAfter;
  return { rings, cells, clouds, birds, bullets: [], runwayZ, totalZ: runwayZ + 1500 };
}

// Scenery for one 300-unit stretch of ground, derived from its index so it
// is identical on every visit: a palm oasis, pyramids, a sphinx, a columned
// temple, a mud-brick village, palm groves and broken ruins.
export function sceneryAt(index) {
  const a = hash01(index * 3 + 11); const b = hash01(index * 7 + 29); const c = hash01(index * 13 + 5);
  const kinds = ['oasis', 'grove', 'sphinx', 'temple', 'village', 'palms', 'ruins', 'grove'];
  return { kind: kinds[Math.floor(a * kinds.length)], side: b < 0.5 ? -1 : 1, off: 300 + b * 560, v: c };
}

export function createWorld(seed) {
  const course = buildCourse(seed);
  const state = {
    x: 0, alt: PLANE.startAlt, speed: PLANE.startSpeed, bank: 0, pitchVis: 0,
    heading: 360, distance: 0, score: 0, combo: 0, bestCombo: 0,
    ringsHit: 0, cellsGot: 0, energy: PLANE.energyStart, boosting: false,
    hull: HULL, invulnerable: 0, finished: false, landed: false,
    birdsDown: 0, firing: false, fireCd: 0,
    message: '', messageT: 0, shake: 0, flash: 0,
  };
  function reset() {
    const fresh = buildCourse(seed);
    course.rings = fresh.rings; course.cells = fresh.cells; course.clouds = fresh.clouds;
    course.birds = fresh.birds; course.bullets = fresh.bullets;
    Object.assign(state, {
      x: 0, alt: PLANE.startAlt, speed: PLANE.startSpeed, bank: 0, pitchVis: 0,
      heading: 360, distance: 0, score: 0, combo: 0, bestCombo: 0,
      ringsHit: 0, cellsGot: 0, energy: PLANE.energyStart, boosting: false,
      hull: HULL, invulnerable: 0, finished: false, landed: false,
      birdsDown: 0, firing: false, fireCd: 0,
      message: '', messageT: 0, shake: 0, flash: 0,
    });
  }
  // axes: roll -1..1 (right positive), pitch -1..1 (down positive),
  // boost (afterburner, burns energy), brake (airbrake)
  function step(dt, axes, harmless = false) {
    let events = 0;
    if (state.finished) return events;
    state.invulnerable = Math.max(0, state.invulnerable - dt);
    if (state.messageT > 0) state.messageT -= dt; else state.message = '';
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 3);
    state.bank += ((axes.roll * 0.95) - state.bank) * Math.min(1, PLANE.rollRate * dt);
    state.pitchVis += ((-axes.pitch * 0.55) - state.pitchVis) * Math.min(1, 5 * dt);
    state.x += state.bank * PLANE.lateralRate * dt;
    state.x = Math.max(-460, Math.min(460, state.x));
    state.alt += (-axes.pitch * PLANE.climbRate + state.pitchVis * 40 - (state.speed < 78 ? 62 : 0)) * dt;
    state.boosting = Boolean(axes.boost) && state.energy > 1 && !harmless;
    if (state.boosting) state.energy = Math.max(0, state.energy - PLANE.boostDrain * dt);
    else state.energy = Math.min(PLANE.energyMax, state.energy + PLANE.energyRegen * dt);
    let accel = -PLANE.drag * (state.speed - 122) * 0.06 + axes.pitch * 13;
    if (state.boosting) accel += PLANE.boostAccel;
    if (axes.brake) accel -= PLANE.brakeDecel;
    state.speed += accel * dt;
    state.speed = Math.max(PLANE.minSpeed, Math.min(PLANE.maxSpeed, state.speed));
    state.heading = (360 + Math.round(state.bank * 26) + 360) % 360 || 360;
    const before = state.distance;
    state.distance += state.speed * 2.35 * dt;
    if (harmless) { state.firing = false; return events; }
    // --- the seed cannon vs the ancient flock ---
    state.firing = Boolean(axes.fire);
    state.fireCd = Math.max(0, state.fireCd - dt);
    if (state.firing && state.fireCd <= 0) {
      course.bullets.push({ x: state.x, alt: state.alt - 6, z: state.distance + 78, life: 1.15 });
      state.fireCd = 0.11; events |= EVENT_SHOT;
    }
    for (let i = course.bullets.length - 1; i >= 0; i -= 1) {
      const b = course.bullets[i];
      b.z += 1750 * dt; b.life -= dt;
      if (b.life <= 0) course.bullets.splice(i, 1);
    }
    for (const bird of course.birds) {
      if (bird.dead || bird.passed) continue;
      bird.phase += dt * 2.1;
      bird.z -= (52 + bird.type * 10) * dt;
      bird.x = bird.baseX + Math.sin(bird.phase) * 48;
      bird.alt = bird.baseAlt + Math.sin(bird.phase * 0.7) * 38;
      for (let i = course.bullets.length - 1; i >= 0; i -= 1) {
        const b = course.bullets[i];
        if (Math.abs(b.z - bird.z) < 64 && Math.abs(b.x - bird.x) < 60 && Math.abs(b.alt - bird.alt) < 60) {
          course.bullets.splice(i, 1); bird.hp -= 1;
          if (bird.hp <= 0) {
            bird.dead = true; state.birdsDown += 1; state.score += SCORE.bird;
            state.message = 'ANCIENT BIRD DOWN! +' + SCORE.bird; state.messageT = 1.1;
            events |= EVENT_SHOOTDOWN;
          }
          break;
        }
      }
      if (bird.dead) continue;
      if (bird.z < state.distance - 90) { bird.passed = true; continue; }
      if (Math.abs(bird.z - state.distance) < 58 && state.invulnerable <= 0
        && Math.hypot(state.x - bird.x, state.alt - bird.alt) < 72) {
        bird.passed = true;
        state.hull -= 1; state.invulnerable = PLANE.invulnerable; state.shake = 1; state.flash = 1;
        state.combo = 0; state.message = 'BIRD STRIKE! Frame ' + state.hull + ' left'; state.messageT = 1.3;
        events |= EVENT_HIT;
        if (state.hull <= 0) { state.finished = true; events |= EVENT_OVER; }
      }
    }
    for (const ring of course.rings) {
      if (ring.passed || before >= ring.z || state.distance < ring.z) continue;
      ring.passed = true;
      const d = Math.hypot(state.x - ring.x, state.alt - ring.alt);
      if (d <= COURSE.ringRadius) {
        ring.hit = true; state.ringsHit += 1; state.combo += 1;
        state.bestCombo = Math.max(state.bestCombo, state.combo);
        const centre = d <= COURSE.ringRadius * 0.42;
        state.score += SCORE.ring + (centre ? SCORE.centreBonus : 0) + (state.combo - 1) * 15;
        state.message = centre ? 'DEAD CENTRE! +' + (SCORE.ring + SCORE.centreBonus) : 'SUN GATE! +' + SCORE.ring;
        state.messageT = 1.15; events |= EVENT_RING;
      } else {
        state.combo = 0; state.message = 'Sun gate missed'; state.messageT = 0.9; events |= EVENT_MISS;
      }
    }
    for (const cell of course.cells) {
      if (cell.passed || before >= cell.z || state.distance < cell.z) continue;
      cell.passed = true;
      const d = Math.hypot(state.x - cell.x, state.alt - cell.alt);
      if (d <= COURSE.cellRadius) {
        cell.taken = true; state.cellsGot += 1;
        state.energy = Math.min(PLANE.energyMax, state.energy + PLANE.cellEnergy);
        state.score += SCORE.cell;
        state.message = 'SCARAB CAUGHT +' + SCORE.cell; state.messageT = 0.85; events |= EVENT_CELL;
      }
    }
    for (const cloud of course.clouds) {
      if (cloud.passed || before >= cloud.z || state.distance < cloud.z) continue;
      cloud.passed = true;
      const d = Math.hypot(state.x - cloud.x, state.alt - cloud.alt);
      if (d < cloud.r && state.invulnerable <= 0) {
        state.hull -= 1; state.invulnerable = PLANE.invulnerable; state.shake = 1; state.flash = 1;
        state.combo = 0; state.message = 'STORM HIT! Frame ' + state.hull + ' left'; state.messageT = 1.3;
        events |= EVENT_HIT;
        if (state.hull <= 0) { state.finished = true; events |= EVENT_OVER; }
      } else if (d >= cloud.r && d < cloud.r + 72 && state.invulnerable <= 0) {
        state.score += SCORE.nearMiss;
        state.message = 'NEAR MISS +' + SCORE.nearMiss; state.messageT = 0.8; events |= EVENT_NEARMISS;
      }
    }
    if (state.alt <= PLANE.minAlt) {
      const onRunway = state.distance > course.runwayZ - 350 && Math.abs(state.x) < 78 && state.speed < 185;
      state.finished = true;
      if (onRunway) {
        state.landed = true; state.score += SCORE.landing;
        state.message = 'Touchdown!'; events |= EVENT_LANDED;
      } else { state.message = 'Down in the jungle canopy'; events |= EVENT_OVER; }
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
