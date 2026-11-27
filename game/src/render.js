// Drawing only. A golden-hour chase view over an ancient desert: the
// bamboo ornithopter BAMBURA — papyrus fabric wings on bamboo ribs, a woven
// gondola and a pilot in a striped nemes headdress — flies over palm
// oases, pyramids, a sphinx, columned temples, mud-brick villages and
// broken ruins, through golden sun gates and swirling sandstorms, onto
// the stone Strip of Kings. A carved wooden cockpit with bronze gauges
// and an Oracle scope runs along the bottom; sandstone-tablet HUD boxes
// carry altitude, speed, heading, score, frame and wind across the top.
import { COURSE, FIELD, FONT, PALETTE } from './config.js';
import { hash01 } from './random.js';
import { sceneryAt } from './world.js';

const W = FIELD.width; const H = FIELD.height; const HZ = FIELD.horizon;
const GOLD = PALETTE.gold; const DGOLD = PALETTE.deepGold; const TERRA = PALETTE.terracotta;
const RED = PALETTE.red; const TURQ = PALETTE.turquoise; const TEAL = PALETTE.teal;
const CREAM = PALETTE.ink; const BRONZE = PALETTE.bronze;

function text(ctx, value, x, y, size, color, align = 'left', bold = true) {
  ctx.font = (bold ? '700 ' : '400 ') + size + 'px ' + FONT;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(value, x, y);
}
function glowText(ctx, value, x, y, size, color, align = 'left') {
  ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 12;
  text(ctx, value, x, y, size, color, align); ctx.restore();
}
function poly(ctx, pts, fill, stroke, lw = 2) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// The ornithopter: fabric wings on bamboo ribs that flap gently, a
// segmented bamboo fuselage, a woven gondola with the pilot's striped
// headdress, rope rigging and a kite tail.
function drawCraft(ctx, cx, cy, s, bank, time, boosting) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(bank * 0.3);
  const flap = Math.sin(time * (boosting ? 9 : 5.2)) * (boosting ? 0.1 : 0.06);
  // kite tail behind
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.moveTo(0, 30 * s); ctx.quadraticCurveTo(6 * s, 52 * s, 2 * s, 74 * s); ctx.stroke();
  poly(ctx, [[2, 74], [14, 88], [2, 102], [-10, 88]].map((p) => [p[0] * s, p[1] * s]), '#f3e2b3', TERRA, 1.6);
  poly(ctx, [[2, 80], [8, 88], [2, 96], [-4, 88]].map((p) => [p[0] * s, p[1] * s]), TURQ);
  // wings (flap around the root)
  for (const dir of [-1, 1]) {
    ctx.save(); ctx.translate(dir * 10 * s, -8 * s); ctx.rotate(dir * -flap);
    const wg = ctx.createLinearGradient(0, 0, dir * 128 * s, 0);
    wg.addColorStop(0, '#f7e8bd'); wg.addColorStop(1, '#ecd096');
    poly(ctx, [[0, 0], [dir * 66, -14], [dir * 126, 6], [dir * 122, 18], [dir * 40, 16], [0, 12]].map((p) => [p[0] * s, p[1] * s]), wg, '#a5672a', 2);
    // bamboo ribs
    ctx.strokeStyle = '#b57e35'; ctx.lineWidth = 1.8 * s;
    for (let r = 1; r <= 4; r += 1) {
      ctx.beginPath(); ctx.moveTo(dir * 6 * s, 2 * s);
      ctx.lineTo(dir * (30 + r * 23) * s, (-8 + r * 5.4) * s); ctx.stroke();
    }
    ctx.strokeStyle = TERRA; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.moveTo(dir * 122 * s, 8 * s); ctx.lineTo(dir * 118 * s, 17 * s); ctx.stroke();
    // painted glyphs on the fabric: eye, waves, sun
    ctx.strokeStyle = 'rgba(193,68,14,0.75)'; ctx.lineWidth = 1.5 * s;
    const gx = dir * 78 * s; const gy = 2 * s;
    ctx.beginPath(); ctx.ellipse(gx, gy, 8 * s, 4.4 * s, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = TEAL; ctx.beginPath(); ctx.arc(gx, gy, 2.4 * s, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(14,124,134,0.8)';
    ctx.beginPath();
    for (let wv = 0; wv < 2; wv += 1) { ctx.moveTo(dir * 44 * s, (6 + wv * 4) * s); ctx.quadraticCurveTo(dir * 50 * s, (2 + wv * 4) * s, dir * 56 * s, (6 + wv * 4) * s); }
    ctx.stroke();
    ctx.restore();
    // rope rigging from wingtip to gondola
    ctx.strokeStyle = 'rgba(90,55,20,0.85)'; ctx.lineWidth = 1.3 * s;
    ctx.beginPath(); ctx.moveTo(dir * 118 * s, 4 * s); ctx.lineTo(dir * 8 * s, 26 * s); ctx.stroke();
  }
  // fuselage: segmented bamboo stalk
  for (let i = 0; i < 5; i += 1) {
    const yy = (-64 + i * 19) * s; const ww = (15 - Math.abs(i - 1.6) * 2.6) * s;
    ctx.fillStyle = i % 2 ? '#dfae54' : '#eabd68';
    ctx.beginPath(); ctx.ellipse(0, yy, ww, 10.5 * s, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#a5672a'; ctx.lineWidth = 1.6 * s; ctx.stroke();
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-ww, yy - 1.4 * s, ww * 2, 2.8 * s);
  }
  // prow: carved falcon head with a gold beak
  poly(ctx, [[0, -88], [6, -72], [-6, -72]].map((p) => [p[0] * s, p[1] * s]), '#8a5a2b', null);
  poly(ctx, [[0, -94], [4, -84], [-4, -84]].map((p) => [p[0] * s, p[1] * s]), GOLD);
  // gondola: woven basket under the centre
  poly(ctx, [[-17, 12], [17, 12], [13, 32], [-13, 32]].map((p) => [p[0] * s, p[1] * s]), '#9c6b30', '#6e4517', 2);
  ctx.strokeStyle = 'rgba(110,69,23,0.8)'; ctx.lineWidth = 1.2 * s;
  for (let i = 1; i < 4; i += 1) { ctx.beginPath(); ctx.moveTo(-17 * s + i * 1 * s, (12 + i * 5) * s); ctx.lineTo(17 * s - i * 1 * s, (12 + i * 5) * s); ctx.stroke(); }
  for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.moveTo((-12 + i * 8) * s, 13 * s); ctx.lineTo((-10 + i * 7) * s, 31 * s); ctx.stroke(); }
  // the pilot from behind: striped nemes headdress, gold and lapis
  ctx.fillStyle = '#6e4517'; ctx.beginPath(); ctx.arc(0, 2 * s, 8.6 * s, 0, 7); ctx.fill();
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = i % 2 ? '#1d4e89' : GOLD;
    ctx.fillRect((-8.6 + i * 4.3) * s, -6 * s, 4.3 * s, 13 * s);
  }
  ctx.fillStyle = '#f7e8bd'; ctx.beginPath(); ctx.arc(0, -3.4 * s, 5.6 * s, Math.PI, 0); ctx.fill();
  // golden scarab emblem on the body
  ctx.save(); ctx.shadowColor = GOLD; ctx.shadowBlur = 10 * s;
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.ellipse(0, -34 * s, 5.6 * s, 7 * s, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1.2 * s;
  ctx.beginPath(); ctx.moveTo(0, -41 * s); ctx.lineTo(0, -27 * s); ctx.stroke();
  // tailwind streamers when boosting
  if (boosting) {
    ctx.strokeStyle = RED; ctx.lineWidth = 2.4 * s;
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dir * 14 * s, 28 * s);
      ctx.quadraticCurveTo(dir * 20 * s, (44 + Math.sin(time * 16 + dir) * 5) * s, dir * 12 * s, 60 * s); ctx.stroke();
    }
  }
  ctx.restore();
}

function project(state, worldZ, worldX, worldAlt) {
  const dz = worldZ - state.distance;
  const t = Math.pow(clamp01(1 - dz / 6200), 2.1);
  const yBase = HZ + 8 + Math.pow(t, 1.35) * 400;
  const altDrop = ((state.alt - worldAlt) / 2400) * 190 * (0.25 + t);
  return { x: W / 2 + ((worldX - state.x) / 11) * (0.2 + t * 1.55), y: yBase - altDrop, s: 0.14 + t * 1.5, dz };
}
function siteBase(ctx, cx, gy, wdt) {
  const depth = wdt * 0.17;
  ctx.fillStyle = 'rgba(110,64,16,0.55)';
  ctx.beginPath(); ctx.ellipse(cx + wdt * 0.04, gy + depth * 0.42, wdt / 2, depth, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#d9a84e';
  ctx.beginPath(); ctx.ellipse(cx, gy, wdt / 2, depth, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8c87e';
  ctx.beginPath(); ctx.ellipse(cx, gy - depth * 0.2, wdt * 0.44, depth * 0.72, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(140,95,35,0.85)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(cx, gy, wdt / 2, depth, 0, 0.1, Math.PI - 0.1); ctx.stroke();
  return { cx, gy: gy - depth * 0.25, wdt };
}
function palm(ctx, x, gy, hgt, lean, seed) {
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = Math.max(1.6, hgt * 0.09);
  ctx.beginPath(); ctx.moveTo(x, gy); ctx.quadraticCurveTo(x + lean * 0.4, gy - hgt * 0.6, x + lean, gy - hgt); ctx.stroke();
  const tx = x + lean; const ty = gy - hgt;
  ctx.strokeStyle = '#3e7d3a'; ctx.lineWidth = Math.max(1.4, hgt * 0.06);
  for (let i = 0; i < 6; i += 1) {
    const a = -Math.PI * (0.08 + i * 0.17) + (hash01(seed * 13 + i) - 0.5) * 0.2;
    ctx.beginPath(); ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * hgt * 0.34, ty + Math.sin(a) * hgt * 0.3 - hgt * 0.08, tx + Math.cos(a) * hgt * 0.52, ty + Math.sin(a) * hgt * 0.42 + hgt * 0.14);
    ctx.stroke();
  }
  ctx.fillStyle = '#b57e35';
  ctx.beginPath(); ctx.arc(tx - 3, ty + 3, 2.6, 0, 7); ctx.arc(tx + 3, ty + 4, 2.3, 0, 7); ctx.fill();
}
function drawScenery(ctx, s, time) {
  const gy = s.gy; const cx = s.cx; const w = s.wdt; const v = s.seed;
  const u = Math.max(0.55, Math.min(1.8, w / 300));
  if (s.kind === 'oasis') {
    ctx.fillStyle = TURQ; ctx.beginPath(); ctx.ellipse(cx - w * 0.08, gy + 2, w * 0.24, w * 0.055, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(cx - w * 0.14, gy + 1, w * 0.08, w * 0.018, 0, 0, 7); ctx.fill();
    palm(ctx, cx - w * 0.3, gy - 2, 40 * u, -7, v);
    palm(ctx, cx + w * 0.14, gy - 3, 48 * u, 6, v + 2);
    palm(ctx, cx + w * 0.3, gy - 1, 34 * u, 9, v + 4);
    ctx.fillStyle = '#4c8a3f';
    for (let i = 0; i < 5; i += 1) ctx.fillRect(cx - w * 0.36 + i * w * 0.16, gy + 3, 3, 4);
  } else if (s.kind === 'pyramid') {
    ctx.save(); ctx.translate(cx, gy); ctx.scale(u, u); ctx.translate(-cx, -gy);
    const bh = 62; const bw = w * 0.52;
    poly(ctx, [[cx - bw / 2, gy], [cx, gy - bh], [cx, gy]], '#f0d48c');
    poly(ctx, [[cx, gy - bh], [cx + bw / 2, gy], [cx, gy]], '#d9ae62');
    ctx.strokeStyle = 'rgba(165,103,42,0.5)'; ctx.lineWidth = 1;
    for (let i = 1; i < 5; i += 1) { const yy = gy - (bh * i) / 5; ctx.beginPath(); ctx.moveTo(cx - (bw / 2) * (1 - i / 5), yy); ctx.lineTo(cx + (bw / 2) * (1 - i / 5), yy); ctx.stroke(); }
    poly(ctx, [[cx - 7, gy - bh + 12], [cx, gy - bh], [cx + 7, gy - bh + 12]], GOLD);
    const bw2 = w * 0.3; const bh2 = 34; const cx2 = cx + w * 0.34;
    poly(ctx, [[cx2 - bw2 / 2, gy], [cx2, gy - bh2], [cx2, gy]], '#eed28e');
    poly(ctx, [[cx2, gy - bh2], [cx2 + bw2 / 2, gy], [cx2, gy]], '#dbb26a');
    ctx.restore();
  } else if (s.kind === 'sphinx') {
    ctx.save(); ctx.translate(cx, gy); ctx.scale(u, u); ctx.translate(-cx, -gy);
    const by = gy; const bl = w * 0.52;
    ctx.fillStyle = '#dcb96a';
    ctx.beginPath(); ctx.ellipse(cx - bl * 0.08, by - 10, bl * 0.5, 13, 0, 0, 7); ctx.fill(); // body
    ctx.fillRect(cx + bl * 0.28, by - 6, bl * 0.3, 6); // paws
    ctx.fillStyle = '#e8ca7f'; ctx.beginPath(); ctx.arc(cx + bl * 0.3, by - 30, 13.5, 0, 7); ctx.fill(); // head
    poly(ctx, [[cx + bl * 0.3 - 15, by - 36], [cx + bl * 0.3 + 15, by - 36], [cx + bl * 0.3 + 10, by - 14], [cx + bl * 0.3 - 10, by - 14]], '#d9ae62'); // headdress
    ctx.fillStyle = '#1d4e89'; ctx.fillRect(cx + bl * 0.3 - 13, by - 37, 26, 4.4);
    ctx.fillStyle = GOLD; ctx.fillRect(cx + bl * 0.3 - 13, by - 32, 26, 3);
    ctx.fillStyle = '#3a2a12'; ctx.beginPath(); ctx.arc(cx + bl * 0.3 + 5, by - 31, 1.7, 0, 7); ctx.fill(); // eye
    poly(ctx, [[cx + bl * 0.3 - 3, by - 18], [cx + bl * 0.3 + 4, by - 18], [cx + bl * 0.3 + 1, by - 10]], '#c9a24f'); // beard/nose shadow
    ctx.strokeStyle = 'rgba(165,103,42,0.6)'; ctx.beginPath(); ctx.moveTo(cx - bl * 0.5, by - 3); ctx.lineTo(cx + bl * 0.62, by - 3); ctx.stroke();
    ctx.restore();
  } else if (s.kind === 'temple') {
    ctx.save(); ctx.translate(cx, gy); ctx.scale(u, u); ctx.translate(-cx, -gy);
    const th = 44;
    ctx.fillStyle = '#e3c078'; ctx.fillRect(cx - w * 0.3, gy - th - 8, w * 0.6, 8); // lintel
    ctx.fillStyle = GOLD; ctx.fillRect(cx - w * 0.3, gy - th - 8, w * 0.6, 3);
    for (let i = 0; i < 4; i += 1) {
      const tx = cx - w * 0.27 + i * w * 0.17;
      ctx.fillStyle = '#eed28e'; ctx.fillRect(tx, gy - th, 9, th);
      ctx.fillStyle = '#d9ae62'; ctx.fillRect(tx, gy - th, 9, 6); ctx.fillRect(tx, gy - 6, 9, 6);
      ctx.strokeStyle = 'rgba(165,103,42,0.55)'; ctx.strokeRect(tx, gy - th, 9, th);
    }
    ctx.fillStyle = '#dcb96a'; ctx.fillRect(cx - w * 0.34, gy - 2, w * 0.68, 3);
    // obelisk
    const ox = cx + w * 0.38;
    poly(ctx, [[ox - 5, gy], [ox - 3.4, gy - 52], [ox + 3.4, gy - 52], [ox + 5, gy]], '#e8ca7f', 'rgba(165,103,42,0.6)', 1);
    poly(ctx, [[ox - 3.4, gy - 52], [ox, gy - 60], [ox + 3.4, gy - 52]], GOLD);
    ctx.fillStyle = TERRA; ctx.fillRect(ox - 1, gy - 44, 2, 3); ctx.fillRect(ox - 1, gy - 36, 2, 3); ctx.fillRect(ox - 1, gy - 28, 2, 3);
    ctx.restore();
  } else if (s.kind === 'village') {
    for (let i = 0; i < 4; i += 1) {
      const hw = 22 + hash01(v * 41 + i) * 10; const hh = (15 + hash01(v * 43 + i) * 9) * u;
      const hx = cx - w * 0.32 + i * w * 0.17;
      ctx.fillStyle = '#d9ae62'; ctx.fillRect(hx, gy - hh, hw, hh);
      ctx.fillStyle = '#e8ca7f'; ctx.beginPath(); ctx.arc(hx + hw / 2, gy - hh, hw * 0.32, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#5a3a14'; ctx.fillRect(hx + hw / 2 - 2.6, gy - 8, 5.2, 8);
      ctx.fillStyle = '#7a4a21'; ctx.fillRect(hx + 3, gy - hh + 4, 4, 4);
    }
    palm(ctx, cx + w * 0.34, gy - 2, 38 * u, 6, v + 7);
  } else if (s.kind === 'palms') {
    palm(ctx, cx - w * 0.32, gy - 2, 44 * u, -6, v);
    palm(ctx, cx - w * 0.1, gy - 3, 54 * u, 3, v + 1);
    palm(ctx, cx + w * 0.14, gy - 2, 40 * u, 8, v + 2);
    palm(ctx, cx + w * 0.32, gy - 2, 48 * u, -4, v + 3);
    ctx.fillStyle = '#4c8a3f';
    for (let i = 0; i < 7; i += 1) { const gx = cx - w * 0.4 + i * w * 0.12; ctx.fillRect(gx, gy + 2, 2.6, 5); ctx.fillRect(gx + 3, gy + 3, 2.2, 4); }
  } else if (s.kind === 'ruins') {
    ctx.save(); ctx.translate(cx, gy); ctx.scale(u, u); ctx.translate(-cx, -gy);
    for (const [rx, rh, tilt] of [[-0.24, 30, 0], [-0.05, 19, 0], [0.16, 36, 0]]) {
      const tx = cx + rx * w;
      ctx.fillStyle = '#e0bd72'; ctx.fillRect(tx, gy - rh, 10, rh);
      ctx.fillStyle = '#c9a24f'; ctx.fillRect(tx - 2, gy - rh - 5, 14, 5); ctx.fillRect(tx - 2, gy - 4, 14, 4);
    }
    ctx.save(); ctx.translate(cx + w * 0.3, gy - 4); ctx.rotate(1.35);
    ctx.fillStyle = '#e0bd72'; ctx.fillRect(-5, -16, 10, 32); ctx.restore();
    ctx.fillStyle = '#d9ae62';
    ctx.fillRect(cx - w * 0.36, gy - 6, 14, 6); ctx.fillRect(cx + w * 0.02, gy - 5, 11, 5); ctx.fillRect(cx + w * 0.22, gy - 8, 16, 7);
    ctx.restore();
    void time;
  }
}

function drawSky(ctx, time, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, HZ + 30);
  grad.addColorStop(0, '#79b5d9'); grad.addColorStop(0.45, '#f2cf7e'); grad.addColorStop(0.8, '#ffb35c'); grad.addColorStop(1, '#ff9d4d');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, HZ + 30);
  // the sun of Ra, with a halo ring
  const sx = W * 0.78; const sy = 76;
  ctx.save(); ctx.shadowColor = '#ffdf6b'; ctx.shadowBlur = 44;
  ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(sx, sy, 27, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,183,3,0.75)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(sx, sy, 44, 0, 7); ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 50, sy + Math.sin(a) * 50); ctx.lineTo(sx + Math.cos(a) * 58, sy + Math.sin(a) * 58); ctx.stroke();
  }
  // soft clouds
  ctx.fillStyle = 'rgba(255,250,235,0.85)';
  for (let i = 0; i < 6; i += 1) {
    const cxp = ((hash01(i * 29) * (W + 300) + time * (4 + i)) % (W + 300)) - 150;
    const cyp = 34 + hash01(i * 43) * 120; const sc = 0.7 + hash01(i * 17) * 0.9;
    ctx.beginPath();
    ctx.ellipse(cxp, cyp, 44 * sc, 13 * sc, 0, 0, 7);
    ctx.ellipse(cxp - 26 * sc, cyp + 4 * sc, 28 * sc, 9 * sc, 0, 0, 7);
    ctx.ellipse(cxp + 28 * sc, cyp + 3 * sc, 30 * sc, 10 * sc, 0, 0, 7);
    ctx.fill();
  }
  // ibis birds: small double-arc silhouettes drifting with the wind
  ctx.strokeStyle = 'rgba(90,50,10,0.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const bx = ((hash01(i * 53) * W + time * (9 + i * 2)) % (W + 80)) - 40;
    const by = 60 + hash01(i * 37) * 110 + Math.sin(time * 1.4 + i * 2) * 5;
    const f = Math.sin(time * 6 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by + f); ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 9, by + f); ctx.stroke();
  }
  // distant pyramid silhouettes on the horizon
  for (const [fx, fw, fh] of [[0.06, 210, 74], [0.2, 130, 46], [0.88, 170, 58]]) {
    poly(ctx, [[W * fx, HZ + 8], [W * fx + fw / 2, HZ + 8 - fh], [W * fx + fw, HZ + 8]], 'rgba(214,164,84,0.55)');
  }
  // dune ridge line
  ctx.fillStyle = '#e8b96a';
  ctx.beginPath(); ctx.moveTo(0, HZ + 8);
  for (let x = 0; x <= W; x += 60) ctx.lineTo(x, HZ + 2 + Math.sin(x * 0.008 + 2) * 6);
  ctx.lineTo(W, HZ + 12); ctx.lineTo(0, HZ + 12); ctx.closePath(); ctx.fill();
  void state;
}
function drawGround(ctx, state) {
  const grad = ctx.createLinearGradient(0, HZ, 0, H);
  grad.addColorStop(0, '#eec979'); grad.addColorStop(0.5, '#e3b95e'); grad.addColorStop(1, '#d9a84e');
  ctx.fillStyle = grad; ctx.fillRect(0, HZ, W, H - HZ);
  // the Nile: a winding turquoise ribbon through the sand
  ctx.fillStyle = '#37a89e';
  ctx.beginPath();
  ctx.moveTo(W * 0.43 - state.x * 0.1, HZ + 4);
  ctx.bezierCurveTo(W * 0.5, HZ + 130, W * 0.38, HZ + 270, W * 0.44 - state.x * 0.35, H);
  ctx.lineTo(W * 0.56 - state.x * 0.35, H);
  ctx.bezierCurveTo(W * 0.5, HZ + 270, W * 0.6, HZ + 130, W * 0.53 - state.x * 0.1, HZ + 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 7; i += 1) {
    const yy = HZ + 40 + i * 58 + ((state.distance * 0.6) % 58);
    if (yy > H) continue;
    ctx.fillRect(W * 0.4 + Math.sin(yy * 0.02) * 22 - state.x * 0.2, yy, 26, 2.4);
  }
  // palm-green banks
  ctx.fillStyle = 'rgba(62,125,58,0.5)';
  ctx.fillRect(0, HZ + 6, W * 0.3, 5); ctx.fillRect(W * 0.52, HZ + 6, W * 0.48, 5);
  // dune shading strokes and scattered stones
  ctx.strokeStyle = 'rgba(178,124,42,0.4)'; ctx.lineWidth = 2;
  const off = (state.distance % 300) / 300;
  for (let r = 0; r < 8; r += 1) {
    const t = (r + off) / 8; const y = HZ + 16 + Math.pow(t, 1.6) * (H - HZ - 10);
    ctx.beginPath(); ctx.moveTo(0, y);
    for (let x = 0; x <= W; x += 80) ctx.lineTo(x, y + Math.sin(x * 0.01 + r * 2.4) * 4 * t);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(140,95,35,0.55)';
  for (let i = 0; i < 26; i += 1) {
    const sxp = hash01(i * 61 + Math.floor(state.distance / 300) * 7) * W;
    const syp = HZ + 30 + hash01(i * 83) * (H - HZ - 40);
    ctx.fillRect(sxp, syp, 3.4, 2.4);
  }
}
function drawGate(ctx, x, y, s, hit, time, isNext) {
  const r = 64 * s;
  ctx.save(); ctx.translate(x, y);
  // sun rays
  ctx.strokeStyle = hit ? TURQ : GOLD; ctx.lineWidth = Math.max(1.6, 3.4 * s);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 + time * 0.35;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12);
    ctx.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); ctx.stroke();
  }
  ctx.shadowColor = hit ? TURQ : GOLD; ctx.shadowBlur = isNext ? 20 : 10;
  ctx.strokeStyle = hit ? TURQ : GOLD; ctx.lineWidth = Math.max(2.6, 8 * s);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = hit ? 'rgba(42,157,143,0.55)' : 'rgba(193,68,14,0.75)'; ctx.lineWidth = Math.max(1.2, 3 * s);
  ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.stroke();
  // sun disc at the top of the gate
  ctx.fillStyle = hit ? TURQ : '#ffe066'; ctx.beginPath(); ctx.arc(0, -r * 1.24, Math.max(2.4, 8 * s), 0, 7); ctx.fill();
  ctx.strokeStyle = TERRA; ctx.lineWidth = 1.2; ctx.stroke();
  if (isNext) {
    ctx.strokeStyle = TERRA; ctx.lineWidth = 2.4; const b = r * 1.42; const l = 13;
    for (const [sx2, sy2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath(); ctx.moveTo(sx2 * b - sx2 * l, sy2 * b); ctx.lineTo(sx2 * b, sy2 * b); ctx.lineTo(sx2 * b, sy2 * b - sy2 * l); ctx.stroke();
    }
  }
  ctx.restore();
}
function drawScarab(ctx, x, y, s, time) {
  const r = 13 * s * (1 + Math.sin(time * 5) * 0.1);
  ctx.save(); ctx.translate(x, y);
  ctx.save(); ctx.shadowColor = TURQ; ctx.shadowBlur = 14;
  ctx.fillStyle = TURQ; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.78, r, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = TEAL; ctx.beginPath(); ctx.arc(0, -r * 0.95, r * 0.42, 0, 7); ctx.fill();
  ctx.strokeStyle = '#0b4f57'; ctx.lineWidth = Math.max(1, 1.6 * s);
  ctx.beginPath(); ctx.moveTo(0, -r * 0.6); ctx.lineTo(0, r * 0.85); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.2); ctx.quadraticCurveTo(0, r * 0.24, r * 0.7, -r * 0.2); ctx.stroke();
  ctx.strokeStyle = TURQ; ctx.lineWidth = Math.max(1.2, 2 * s);
  for (const dir of [-1, 1]) for (let leg = 0; leg < 3; leg += 1) {
    ctx.beginPath(); ctx.moveTo(dir * r * 0.7, (-0.4 + leg * 0.4) * r);
    ctx.lineTo(dir * r * 1.25, (-0.55 + leg * 0.5) * r); ctx.stroke();
  }
  // the sun it pushes
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, -r * 1.75, r * 0.4, 0, 7); ctx.fill();
  ctx.restore();
}
function drawStorm(ctx, x, y, s, time) {
  const r = 62 * s;
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 5; i += 1) {
    const wdt = r * (1.7 - i * 0.26); const yy = -r * 0.55 + i * r * 0.3;
    const sway = Math.sin(time * 3.2 + i * 1.3) * r * 0.09;
    ctx.fillStyle = i % 2 ? 'rgba(203,152,74,0.92)' : 'rgba(222,176,96,0.92)';
    ctx.beginPath(); ctx.ellipse(sway, yy, wdt, r * 0.3, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(140,95,35,0.7)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  ctx.fillStyle = '#8c5f23';
  for (let i = 0; i < 9; i += 1) {
    const a = time * 2.4 + i * 2.4; const rr = r * (0.3 + hash01(i * 7) * 0.55);
    ctx.fillRect(Math.cos(a) * rr, Math.sin(a) * rr * 0.6, 3.2 * s + 1, 2.4 * s + 1);
  }
  ctx.fillStyle = 'rgba(90,50,10,0.85)'; ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, 7); ctx.fill();
  ctx.restore();
}
function drawRunway(ctx, state, course, time) {
  const dz = course.runwayZ - state.distance;
  if (dz < -420 || dz > 6600) return;
  const t = Math.pow(clamp01(1 - Math.max(0, dz) / 6600), 2.1);
  const nearW = 30 + t * 330; const farW = 6 + t * 60;
  const yFar = HZ + 10 + t * 26; const yNear = Math.min(H + 130, yFar + 90 + t * 620);
  const cxF = W / 2 - (state.x / 11) * (0.2 + t * 1.4); const cxN = W / 2 - (state.x / 11) * 1.9;
  poly(ctx, [[cxF - farW, yFar], [cxF + farW, yFar], [cxN + nearW, yNear], [cxN - nearW, yNear]], '#cbb27a', '#8a5a2b', 2);
  // slab seams
  ctx.strokeStyle = 'rgba(120,84,32,0.6)'; ctx.lineWidth = 1.6;
  for (let i = 1; i < 6; i += 1) {
    const lt = i / 6; const ly = yFar + (yNear - yFar) * lt; const lw2 = farW + (nearW - farW) * lt; const lc = cxF + (cxN - cxF) * lt;
    ctx.beginPath(); ctx.moveTo(lc - lw2, ly); ctx.lineTo(lc + lw2, ly); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,50,10,0.75)'; ctx.setLineDash([16, 14]); ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(cxF, yFar); ctx.lineTo(cxN, yNear); ctx.stroke(); ctx.setLineDash([]);
  // torches along the edges
  for (let i = 0; i < 6; i += 1) {
    const lt = i / 5; const ly = yFar + (yNear - yFar) * lt; const lw2 = farW + (nearW - farW) * lt; const lc = cxF + (cxN - cxF) * lt;
    for (const dir of [-1, 1]) {
      const tx = lc + dir * (lw2 + 6 + lt * 8);
      ctx.strokeStyle = '#6e4517'; ctx.lineWidth = 2 + lt * 2;
      ctx.beginPath(); ctx.moveTo(tx, ly); ctx.lineTo(tx, ly - (8 + lt * 16)); ctx.stroke();
      const fl = 3 + lt * 5 + Math.sin(time * 11 + i * 2 + dir) * 1.4;
      ctx.fillStyle = '#ff9d2e'; ctx.beginPath(); ctx.ellipse(tx, ly - (10 + lt * 16) - fl * 0.5, fl * 0.55, fl, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.ellipse(tx, ly - (10 + lt * 16) - fl * 0.4, fl * 0.28, fl * 0.6, 0, 0, 7); ctx.fill();
    }
  }
  // twin obelisks at the far end
  if (t > 0.25) {
    for (const dir of [-1, 1]) {
      const ox = cxF + dir * (farW + 14); const oh = 26 + t * 30;
      poly(ctx, [[ox - 3.4, yFar + 4], [ox - 2, yFar + 4 - oh], [ox + 2, yFar + 4 - oh], [ox + 3.4, yFar + 4]], '#e8ca7f', '#8a5a2b', 1);
      poly(ctx, [[ox - 2, yFar + 4 - oh], [ox, yFar - oh - 2], [ox + 2, yFar + 4 - oh]], GOLD);
    }
  }
  if (t > 0.3) glowText(ctx, 'STRIP OF KINGS — LAND HERE', cxN, yNear - 16 - t * 60, 13 + t * 15, '#7a2d0e', 'center');
}
function tablet(ctx, x, y, w, h) {
  poly(ctx, [[x + 10, y], [x + w, y], [x + w, y + h - 10], [x + w - 10, y + h], [x, y + h], [x, y + 10]], 'rgba(59,36,22,0.85)', GOLD, 1.8);
}
function drawHUD(ctx, state, course, time) {
  tablet(ctx, 18, 16, 218, 64);
  text(ctx, 'ALT', 34, 40, 12, PALETTE.muted); glowText(ctx, String(Math.max(0, Math.round(state.alt))), 34, 70, 25, '#7ce7f4');
  text(ctx, 'm', 108, 70, 12, PALETTE.muted);
  text(ctx, 'SPD', 140, 40, 12, PALETTE.muted); glowText(ctx, String(Math.round(state.speed * 3.6)), 140, 70, 25, state.boosting ? '#ff9d2e' : '#7ce7f4');
  text(ctx, 'km/h', 196, 70, 11, PALETTE.muted);
  tablet(ctx, W / 2 - 118, 16, 236, 64);
  text(ctx, 'HDG', W / 2, 38, 11, PALETTE.muted, 'center');
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  for (let i = 0; i < 8; i += 1) {
    const rel = ((i * 45 - (state.heading - 1) + 540) % 360) - 180;
    if (Math.abs(rel) > 60) continue;
    text(ctx, dirs[i], W / 2 + rel * 1.7, 66, Math.abs(rel) < 8 ? 17 : 12, Math.abs(rel) < 8 ? GOLD : PALETTE.muted, 'center');
  }
  poly(ctx, [[W / 2 - 6, 44], [W / 2 + 6, 44], [W / 2, 52]], GOLD);
  tablet(ctx, W - 236, 16, 218, 64);
  text(ctx, 'SCORE', W - 220, 40, 12, PALETTE.muted);
  glowText(ctx, String(state.score).padStart(6, '0'), W - 34, 42, 21, GOLD, 'right');
  for (let i = 0; i < 3; i += 1) {
    const sx = W - 220 + i * 26;
    poly(ctx, [[sx, 52], [sx + 18, 52], [sx + 15, 68], [sx + 9, 73], [sx + 3, 68]], i < state.hull ? GOLD : 'rgba(150,120,80,0.35)', i < state.hull ? '#fff3b0' : 'rgba(150,120,80,0.5)', 1.2);
  }
  ctx.fillStyle = '#241505'; ctx.fillRect(W - 128, 54, 92, 10);
  ctx.fillStyle = state.energy > 30 ? TURQ : RED; ctx.fillRect(W - 128, 54, 92 * (state.energy / 100), 10);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2; ctx.strokeRect(W - 128, 54, 92, 10);
  text(ctx, 'WIND', W - 132, 50, 9, PALETTE.muted, 'right');
  if (state.boosting) glowText(ctx, 'TAILWIND!', W / 2, 108, 15, '#c1440e', 'center');
  const next = course.rings.find((r) => !r.passed);
  if (next) {
    const dz = Math.max(0, Math.round(next.z - state.distance));
    const idx = course.rings.indexOf(next) + 1;
    glowText(ctx, '☀ SUN GATE ' + idx + '/' + COURSE.rings + ' — ' + dz + 'm', W / 2, 138, 16, '#8a3b08', 'center');
    const dx = next.x - state.x; const dy = next.alt - state.alt;
    let arrow = '◆';
    if (Math.abs(dx) > 90) arrow = dx > 0 ? '▶' : '◀';
    else if (dy > 90) arrow = '▲'; else if (dy < -90) arrow = '▼';
    glowText(ctx, arrow, W / 2 + Math.max(-260, Math.min(260, dx * 0.8)), 168 - Math.max(-26, Math.min(26, -dy * 0.05)), 20, TEAL, 'center');
    if (state.combo > 1) glowText(ctx, 'COMBO ×' + state.combo, W / 2, 196, 15, TERRA, 'center');
  } else {
    glowText(ctx, '☀ FINAL APPROACH — STRIP OF KINGS AHEAD', W / 2, 138, 16, '#8a3b08', 'center');
  }
  if (state.message && state.messageT > 0) glowText(ctx, state.message, W / 2, 226, 21, state.message.includes('HIT') ? RED : '#5a2d08', 'center');
  void time;
}
function gauge(ctx, x, y, r, frac, label, value, color, ticks) {
  ctx.fillStyle = '#2a1a0c'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = BRONZE; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,227,160,0.6)'; ctx.lineWidth = 1.4;
  for (let i = 0; i <= ticks; i += 1) {
    const a = Math.PI * 0.75 + (i / ticks) * Math.PI * 1.5;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5)); ctx.lineTo(x + Math.cos(a) * (r - 10), y + Math.sin(a) * (r - 10)); ctx.stroke();
  }
  const a = Math.PI * 0.75 + clamp01(frac) * Math.PI * 1.5;
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.shadowColor = color; ctx.shadowBlur = 6;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12)); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill();
  text(ctx, label, x, y + r + 15, 10, '#c8a165', 'center');
  text(ctx, value, x, y + r * 0.52, 12.5, color, 'center');
}
function drawOracle(ctx, x, y, r, state, course, time) {
  ctx.fillStyle = '#0d2b26'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.strokeStyle = 'rgba(64,224,208,0.35)';
  for (const rr of [0.66, 0.33]) { ctx.beginPath(); ctx.arc(x, y, r * rr, 0, 7); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
  const sa = time * 2.2 % (Math.PI * 2);
  ctx.strokeStyle = '#40e0d0'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(sa) * r, y + Math.sin(sa) * r); ctx.stroke();
  const blip = (wx, wz, color, size) => {
    const dz = (wz - state.distance) / 6200; const dx = (wx - state.x) / 900;
    if (dz < -0.05 || dz > 1) return;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + dx * r * 0.9, y + r * 0.82 - dz * r * 1.6, size, 0, 7); ctx.fill();
  };
  for (const c of course.clouds) if (!c.passed) blip(c.x, c.z, '#ff7847', 2.4);
  for (const c of course.cells) if (!c.passed && !c.taken) blip(c.x, c.z, '#40e0d0', 2.2);
  const next = course.rings.find((rg) => !rg.passed);
  if (next) blip(next.x, next.z, GOLD, 3.6);
  // the Eye of Horus at the centre
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(x, y, 6.4, 3.8, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill();
  text(ctx, 'ORACLE', x, y + r + 15, 10, '#c8a165', 'center');
}
function drawCockpit(ctx, state, course, time) {
  const top = 596;
  poly(ctx, [[0, top + 26], [210, top + 4], [430, top + 18], [850, top + 18], [1070, top + 4], [1280, top + 26], [1280, H], [0, H]], '#2e1c0e', '#8a5a2b', 2);
  ctx.fillStyle = 'rgba(255,183,3,0.25)'; ctx.fillRect(0, top + 27, W, 2);
  // carved glyph strip along the panel edge
  ctx.fillStyle = 'rgba(255,227,160,0.5)';
  for (let i = 0; i < 30; i += 1) {
    const gx = 18 + i * 42;
    if (i % 3 === 0) ctx.fillRect(gx, top + 33, 12, 2.4);
    else if (i % 3 === 1) { ctx.beginPath(); ctx.arc(gx + 5, top + 34, 3, 0, 7); ctx.fill(); }
    else ctx.fillRect(gx + 3, top + 31, 2.4, 7);
  }
  gauge(ctx, 92, 664, 42, state.speed / 300, 'AIRSPEED', String(Math.round(state.speed * 3.6)), '#7ce7f4', 8);
  const ax = 226; const ay = 664; const ar = 42;
  ctx.fillStyle = '#2a1a0c'; ctx.beginPath(); ctx.arc(ax, ay, ar, 0, 7); ctx.fill();
  ctx.strokeStyle = BRONZE; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(ax, ay, ar - 3, 0, 7); ctx.clip();
  ctx.translate(ax, ay); ctx.rotate(-state.bank * 0.5); ctx.translate(0, state.pitchVis * 16);
  ctx.fillStyle = '#79b5d9'; ctx.fillRect(-ar, -ar, ar * 2, ar);
  ctx.fillStyle = '#d9a84e'; ctx.fillRect(-ar, 0, ar * 2, ar);
  ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-ar, 0); ctx.lineTo(ar, 0); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(ax - 15, ay); ctx.lineTo(ax - 5, ay); ctx.moveTo(ax + 5, ay); ctx.lineTo(ax + 15, ay); ctx.moveTo(ax, ay); ctx.lineTo(ax, ay + 5); ctx.stroke();
  text(ctx, 'ATTITUDE', ax, ay + ar + 15, 10, '#c8a165', 'center');
  gauge(ctx, 360, 664, 42, state.alt / 2400, 'ALTIMETER', String(Math.max(0, Math.round(state.alt))), GOLD, 10);
  tablet(ctx, 448, 622, 384, 78);
  text(ctx, 'BAMBURA MK-I // BAMBOO ORNITHOPTER', 640, 646, 13, GOLD, 'center');
  text(ctx, 'SUN GATES ' + state.ringsHit + '/' + COURSE.rings + '   SCARABS ' + state.cellsGot + '   BEST COMBO ×' + Math.max(1, state.bestCombo), 640, 670, 13, CREAM, 'center');
  text(ctx, state.boosting ? 'TAILWIND AT YOUR BACK!' : (state.energy < 25 ? 'WINDS LOW — CATCH A SCARAB' : 'FAIR WINDS, CLEAR SKIES'), 640, 692, 11.5, state.boosting ? '#ff9d2e' : '#7ce7a4', 'center');
  drawOracle(ctx, 906, 664, 40, state, course, time);
  gauge(ctx, 1036, 664, 42, state.energy / 100, 'WIND', String(Math.round(state.energy)) + '%', state.energy > 30 ? TURQ : RED, 10);
  const warn = [['STALL', state.speed < 80], ['FRAME', state.hull <= 1], ['GUST', state.boosting]];
  warn.forEach(([label, on], i) => {
    const wx = 1130 + i * 46;
    ctx.fillStyle = on ? (i === 2 ? GOLD : RED) : 'rgba(150,120,80,0.35)';
    ctx.beginPath(); ctx.arc(wx, 648, 9, 0, 7); ctx.fill();
    text(ctx, label, wx, 672, 8.5, '#c8a165', 'center');
  });
  text(ctx, 'M mute · P pause', 1153, 700, 10, '#c8a165', 'center');
}
function panel(ctx, w = 660, h = 240) {
  const x = (W - w) / 2; const y = (H - h) / 2 - 30;
  poly(ctx, [[x + 18, y], [x + w, y], [x + w, y + h - 18], [x + w - 18, y + h], [x, y + h], [x, y + 18]], 'rgba(46,28,14,0.92)', GOLD, 2.2);
  return { x, y, w, h };
}
export function createRenderer(canvas, effects) {
  const ctx = canvas.getContext('2d');
  function draw(state, course, view) {
    const time = view.time;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (state.shake > 0) ctx.translate((Math.random() - 0.5) * 13 * state.shake, (Math.random() - 0.5) * 9 * state.shake);
    drawSky(ctx, time, state);
    drawGround(ctx, state);
    const firstIdx = Math.floor(state.distance / 300);
    const spans = [];
    for (let i = firstIdx + 20; i >= firstIdx - 1; i -= 1) spans.push(i);
    for (const i of spans) {
      const sc = sceneryAt(i);
      const p = project(state, i * 300 + 150, sc.side * sc.off, 430);
      if (p.dz < -320 || p.dz > 6300) continue;
      const base = siteBase(ctx, p.x, p.y + 26 * p.s, 336 * p.s);
      drawScenery(ctx, { kind: sc.kind, cx: base.cx, gy: base.gy + 4, wdt: 300 * p.s, seed: sc.v }, time);
    }
    drawRunway(ctx, state, course, time);
    const items = [];
    for (const c of course.clouds) if (!c.passed) items.push({ k: 'c', o: c });
    for (const r of course.rings) if (!r.passed) items.push({ k: 'r', o: r });
    for (const c of course.cells) if (!c.passed && !c.taken) items.push({ k: 'e', o: c });
    items.sort((a, b) => b.o.z - a.o.z);
    const nextRing = course.rings.find((r) => !r.passed);
    for (const it of items) {
      const p = project(state, it.o.z, it.o.x, it.o.alt);
      if (p.dz < -60 || p.dz > 6300) continue;
      if (it.k === 'r') drawGate(ctx, p.x, p.y, p.s, it.o.hit, time, it.o === nextRing);
      else if (it.k === 'e') drawScarab(ctx, p.x, p.y, p.s, time);
      else drawStorm(ctx, p.x, p.y, p.s, time);
    }
    if (state.boosting) {
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
      for (let i = 0; i < 7; i += 1) {
        const sx = hash01(i * 41 + Math.floor(time * 14)) * W; const sy = 120 + hash01(i * 57 + Math.floor(time * 14)) * 380;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + 44); ctx.stroke();
      }
    }
    const px = W / 2 - state.bank * 26; const py = 468 + state.pitchVis * 30;
    if (effects) effects.draw(ctx);
    drawCraft(ctx, px, py, 1.12, state.bank, time, state.boosting);
    ctx.restore();
    if (state.flash > 0) { ctx.fillStyle = 'rgba(176,42,30,' + (state.flash * 0.2).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.46, W / 2, H / 2, H * 0.98);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(80,40,0,0.28)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    if (view.mode === 'play' || view.mode === 'pause') { drawHUD(ctx, state, course, time); drawCockpit(ctx, state, course, time); }
    if (view.mode === 'pause') {
      ctx.fillStyle = 'rgba(40,20,0,0.5)'; ctx.fillRect(0, 0, W, H);
      const p = panel(ctx, 380, 130);
      glowText(ctx, '❚❚ RESTING', W / 2, p.y + 62, 30, GOLD, 'center');
      text(ctx, 'Press P or Esc to fly on', W / 2, p.y + 96, 14, CREAM, 'center');
    }
    if (view.mode === 'title') {
      drawHUD(ctx, { ...state, score: view.best || 0 }, course, time);
      const p = panel(ctx, 700, 264);
      glowText(ctx, 'BAMBURA', W / 2, p.y + 74, 58, GOLD, 'center');
      glowText(ctx, '— ANCIENT SKIES —', W / 2, p.y + 108, 19, '#7ce7f4', 'center');
      text(ctx, 'Fly a bamboo-and-papyrus ornithopter through 14 sun gates', W / 2, p.y + 142, 15, CREAM, 'center');
      text(ctx, 'over pyramids, sphinxes and palm oases. Catch scarabs, ride', W / 2, p.y + 164, 15, CREAM, 'center');
      text(ctx, 'the tailwind, dodge the sandstorms — land on the Strip of Kings.', W / 2, p.y + 186, 15, CREAM, 'center');
      glowText(ctx, 'SPACE / CLICK TO TAKE FLIGHT', W / 2, p.y + 224, 17, '#ffb35c', 'center');
      text(ctx, 'Steer: WASD / arrows / mouse · Tailwind: SHIFT · Airbrake: X', W / 2, p.y + 248, 13, PALETTE.muted, 'center');
    }
    if (view.mode === 'over') {
      const p = panel(ctx, 620, 236);
      glowText(ctx, state.landed ? 'JOURNEY COMPLETE' : 'DOWN IN THE SANDS', W / 2, p.y + 58, 30, state.landed ? TURQ : '#ff9d2e', 'center');
      text(ctx, state.landed ? 'Touchdown on the Strip of Kings. The ancients applaud.' : 'The bamboo wings gave way over the desert.', W / 2, p.y + 88, 14.5, CREAM, 'center');
      text(ctx, 'SCORE ' + state.score + '   ·   SUN GATES ' + state.ringsHit + '/' + COURSE.rings + '   ·   SCARABS ' + state.cellsGot, W / 2, p.y + 122, 16, CREAM, 'center');
      text(ctx, 'BEST COMBO ×' + Math.max(1, state.bestCombo) + '   ·   BEST SCORE ' + Math.max(view.best || 0, state.score), W / 2, p.y + 148, 14, PALETTE.muted, 'center');
      glowText(ctx, 'Press R or SPACE to fly again', W / 2, p.y + 192, 16, GOLD, 'center');
    }
  }
  return { draw };
}
