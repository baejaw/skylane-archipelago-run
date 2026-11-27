// Deterministic screenshot scenes behind ?shot=start|play|approach|end.
// Each scene sets the real world state directly (no fake rendering), so a
// screenshot is exactly what the game draws in that situation.
export function stageShot(name, world) {
  const { state, course } = world;
  world.reset();
  if (name === 'play') {
    const ring = course.rings[3];
    state.distance = ring.z - 620; state.x = ring.x - 46; state.alt = ring.alt + 34;
    state.bank = 0.34; state.pitchVis = 0.08; state.speed = 168;
    state.score = 1450; state.ringsHit = 3; state.combo = 3; state.bestCombo = 3;
    state.cellsGot = 2; state.energy = 64; state.boosting = true;
    state.birdsDown = 2; state.firing = true;
    state.message = ''; state.messageT = 0;
    // the flock, caught mid-fight: three bird types ahead, tracers flying
    const flock = course.birds;
    const spots = [
      { dz: 560, dx: 150, da: 55 }, { dz: 980, dx: -260, da: 150 }, { dz: 1380, dx: 290, da: -30 }, { dz: 390, dx: -195, da: -30 },
    ];
    spots.forEach((s, i) => {
      const b = flock[i];
      b.z = state.distance + s.dz; b.baseX = state.x + s.dx; b.baseAlt = state.alt + s.da;
      b.x = b.baseX; b.alt = b.baseAlt; b.dead = false; b.passed = false;
    });
    for (let i = 3; i < flock.length; i += 1) flock[i].passed = true;
    course.bullets.push(
      { x: state.x + 10, alt: state.alt + 6, z: state.distance + 190, life: 1 },
      { x: state.x + 22, alt: state.alt + 14, z: state.distance + 300, life: 1 },
      { x: state.x + 38, alt: state.alt + 24, z: state.distance + 410, life: 1 },
      { x: state.x + 55, alt: state.alt + 33, z: state.distance + 500, life: 1 },
    );
    for (let i = 0; i < 3; i += 1) { course.rings[i].passed = true; course.rings[i].hit = true; }
    for (const c of course.clouds) if (c.z < state.distance - 60) c.passed = true;
    for (const c of course.cells) if (c.z < state.distance - 60) c.passed = true;
    return 'play';
  }
  if (name === 'approach') {
    state.distance = course.runwayZ - 1250; state.x = 14; state.alt = 235;
    state.bank = -0.05; state.speed = 118; state.score = 2380;
    state.ringsHit = 12; state.cellsGot = 6; state.energy = 47; state.bestCombo = 5;
    state.message = ''; state.messageT = 0;
    for (const r of course.rings) { r.passed = true; r.hit = true; }
    for (const c of course.clouds) c.passed = true;
    for (const c of course.cells) c.passed = true;
    for (const b of course.birds) b.passed = true;
    state.birdsDown = 5;
    return 'play';
  }
  if (name === 'end') {
    state.distance = course.runwayZ + 260; state.x = 0; state.alt = 60;
    state.speed = 64; state.score = 2965; state.ringsHit = 13; state.cellsGot = 7;
    state.energy = 52; state.bestCombo = 6; state.finished = true; state.landed = true;
    return 'over';
  }
  state.distance = 900; state.bank = 0.14; state.speed = 146;
  return 'title';
}
