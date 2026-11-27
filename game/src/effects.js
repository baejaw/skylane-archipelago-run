// Particle effects: dust trail behind the bamboo wings, gate-pass bursts,
// scarab sparkles and speed streaks. A fixed pool, allocated once;
// update() advances and culls, draw() paints glows behind the aircraft.
export function createEffects() {
  const POOL = 260;
  const parts = [];
  for (let i = 0; i < POOL; i += 1) parts.push({ alive: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, size: 2, color: '#39e6ff' });
  let cursor = 0;
  function spawn(x, y, vx, vy, life, size, color) {
    const p = parts[cursor]; cursor = (cursor + 1) % POOL;
    p.alive = true; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.life = life; p.max = life; p.size = size; p.color = color;
  }
  return {
    trail(x, y, boosting, time) {
      const n = boosting ? 3 : 1;
      for (let i = 0; i < n; i += 1) {
        spawn(x + (Math.random() - 0.5) * 16, y + (Math.random() - 0.5) * 6,
          (Math.random() - 0.5) * 22, 66 + Math.random() * 60, 0.42 + Math.random() * 0.3,
          boosting ? 3.4 : 2.2, boosting ? '#e08a5a' : '#d9a44e');
      }
      void time;
    },
    burst(x, y, color) {
      for (let i = 0; i < 26; i += 1) {
        const a = (i / 26) * Math.PI * 2; const sp = 60 + Math.random() * 150;
        spawn(x, y, Math.cos(a) * sp, Math.sin(a) * sp, 0.5 + Math.random() * 0.35, 2.6, color);
      }
    },
    update(dt) {
      for (const p of parts) {
        if (!p.alive) continue;
        p.life -= dt; if (p.life <= 0) { p.alive = false; continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.98; p.vy *= 0.98;
      }
    },
    draw(ctx) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const p of parts) {
        if (!p.alive) continue;
        ctx.globalAlpha = Math.max(0, p.life / p.max) * 0.85;
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore(); ctx.globalAlpha = 1;
    },
  };
}
