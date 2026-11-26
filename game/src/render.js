// Drawing only. A neon-night chase view: the cyborg interceptor VYPER-09 —
// purple armour with black panel lines and red markings — flies over a
// dark archipelago of glowing islands, cyber towers, a beacon harbour and
// a ridge, through magenta data gates and red-cored storm cells, onto a
// lit runway. A mechanical cockpit panel with a live radar scope runs
// along the bottom; an angular cyber HUD carries altitude, speed, heading,
// score, hull and energy across the top.
import { COURSE, FIELD, FONT, PALETTE } from './config.js';
import { hash01 } from './random.js';
import { sceneryAt } from './world.js';

const W = FIELD.width; const H = FIELD.height; const HZ = FIELD.horizon;
const PUR = PALETTE.purple; const VIO = PALETTE.violet; const MAG = PALETTE.magenta;
const RED = PALETTE.red; const CYN = PALETTE.cyan; const TEAL = PALETTE.teal; const AMB = PALETTE.amber;

function text(ctx, value, x, y, size, color, align = 'left', bold = true) {
  ctx.font = (bold ? '700 ' : '400 ') + size + 'px ' + FONT;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(value, x, y);
}
function glowText(ctx, value, x, y, size, color, align = 'left') {
  ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 14;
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

// The interceptor itself: angular stealth wings, a long armoured fuselage,
// twin fins, a glowing red sensor core and cyan thrusters.
function drawCraft(ctx, cx, cy, s, bank, time, boosting) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(bank * 0.34);
  const flick = 0.75 + Math.sin(time * 43) * 0.25;
  // thruster flames
  for (const fx of [-21, 21]) {
    const len = (boosting ? 74 : 40) * flick * s;
    const grad = ctx.createLinearGradient(0, 26 * s, 0, (26 + len / s) * s);
    grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.25, CYN); grad.addColorStop(0.7, boosting ? RED : PUR); grad.addColorStop(1, 'rgba(123,47,247,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo((fx - 6) * s, 24 * s); ctx.lineTo((fx + 6) * s, 24 * s); ctx.lineTo(fx * s, (26 + len / s) * s); ctx.closePath(); ctx.fill();
  }
  // main wings: deep purple with black leading edges and red stripes
  const wingGrad = ctx.createLinearGradient(-120 * s, 0, 120 * s, 0);
  wingGrad.addColorStop(0, '#5b21b6'); wingGrad.addColorStop(0.5, '#8b3dff'); wingGrad.addColorStop(1, '#5b21b6');
  poly(ctx, [[-8, -6], [-124, 30], [-118, 40], [-30, 30], [-8, 18]].map((p) => [p[0] * s, p[1] * s]), wingGrad, '#0b0616', 2);
  poly(ctx, [[8, -6], [124, 30], [118, 40], [30, 30], [8, 18]].map((p) => [p[0] * s, p[1] * s]), wingGrad, '#0b0616', 2);
  poly(ctx, [[-104, 27], [-88, 29], [-52, 25], [-66, 22]].map((p) => [p[0] * s, p[1] * s]), RED);
  poly(ctx, [[104, 27], [88, 29], [52, 25], [66, 22]].map((p) => [p[0] * s, p[1] * s]), RED);
  text(ctx, '09', -98 * s, 36 * s, 11 * s, '#e9d5ff', 'center');
  text(ctx, '09', 98 * s, 36 * s, 11 * s, '#e9d5ff', 'center');
  // wingtip lights
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(-120 * s, 33 * s, 3 * s, 0, 7); ctx.fill();
  ctx.fillStyle = TEAL; ctx.beginPath(); ctx.arc(120 * s, 33 * s, 3 * s, 0, 7); ctx.fill();
  // twin tail fins, black with red tips
  poly(ctx, [[-30, -30], [-44, -66], [-34, -68], [-16, -38]].map((p) => [p[0] * s, p[1] * s]), '#17102b', VIO, 1.5);
  poly(ctx, [[30, -30], [44, -66], [34, -68], [16, -38]].map((p) => [p[0] * s, p[1] * s]), '#17102b', VIO, 1.5);
  poly(ctx, [[-41, -64], [-35, -66], [-30, -54]].map((p) => [p[0] * s, p[1] * s]), RED);
  poly(ctx, [[41, -64], [35, -66], [30, -54]].map((p) => [p[0] * s, p[1] * s]), RED);
  // fuselage: long armoured body, purple gradient with a black spine
  const body = ctx.createLinearGradient(-20 * s, 0, 20 * s, 0);
  body.addColorStop(0, '#4c1d95'); body.addColorStop(0.45, '#9d4dff'); body.addColorStop(0.55, '#9d4dff'); body.addColorStop(1, '#4c1d95');
  poly(ctx, [[0, -96], [13, -52], [19, 6], [15, 30], [-15, 30], [-19, 6], [-13, -52]].map((p) => [p[0] * s, p[1] * s]), body, '#0b0616', 2);
  poly(ctx, [[0, -96], [5, -50], [4, 26], [-4, 26], [-5, -50]].map((p) => [p[0] * s, p[1] * s]), '#120a24');
  // canopy: dark dome with a cyan glint
  ctx.fillStyle = '#0e2438'; ctx.beginPath(); ctx.ellipse(0, -58 * s, 7.5 * s, 17 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = CYN; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.ellipse(-2.4 * s, -64 * s, 2 * s, 6 * s, 0.3, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  // panel lines and circuit traces
  ctx.strokeStyle = 'rgba(10,4,24,0.8)'; ctx.lineWidth = 1.4;
  for (const yy of [-34, -12, 10]) { ctx.beginPath(); ctx.moveTo(-16 * s, yy * s); ctx.lineTo(16 * s, yy * s); ctx.stroke(); }
  ctx.strokeStyle = MAG; ctx.lineWidth = 1.1; ctx.globalAlpha = 0.85;
  ctx.beginPath(); ctx.moveTo(-13 * s, -20 * s); ctx.lineTo(-9 * s, -20 * s); ctx.lineTo(-9 * s, 2 * s); ctx.lineTo(-13 * s, 2 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(13 * s, -44 * s); ctx.lineTo(9 * s, -44 * s); ctx.lineTo(9 * s, -24 * s); ctx.stroke();
  ctx.globalAlpha = 1;
  // the cyborg core: a glowing red sensor eye in the centre of the body
  ctx.save(); ctx.shadowColor = RED; ctx.shadowBlur = 16 * s;
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, -2 * s, 6.4 * s, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#ffd7de'; ctx.beginPath(); ctx.arc(0, -2 * s, 2.4 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = '#0b0616'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, -2 * s, 9.6 * s, 0, 7); ctx.stroke();
  // engine nozzles
  poly(ctx, [[-27, 18], [-14, 18], [-15, 29], [-26, 29]].map((p) => [p[0] * s, p[1] * s]), '#1b1030', VIO, 1.2);
  poly(ctx, [[27, 18], [14, 18], [15, 29], [26, 29]].map((p) => [p[0] * s, p[1] * s]), '#1b1030', VIO, 1.2);
  ctx.restore();
}

function project(state, worldZ, worldX, worldAlt) {
  const dz = worldZ - state.distance;
  const t = Math.pow(clamp01(1 - dz / 6200), 2.1);
  const yBase = HZ + 8 + Math.pow(t, 1.35) * 400;
  const altDrop = ((state.alt - worldAlt) / 2400) * 190 * (0.25 + t);
  return { x: W / 2 + ((worldX - state.x) / 11) * (0.2 + t * 1.55), y: yBase - altDrop, s: 0.14 + t * 1.5, dz };
}
function island(ctx, cx, gy, wdt, seed, time) {
  const depth = wdt * 0.16;
  ctx.fillStyle = '#0d1531';
  ctx.beginPath(); ctx.ellipse(cx, gy, wdt / 2, depth, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(57,230,255,0.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(cx, gy, wdt / 2, depth, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  ctx.fillStyle = '#131f42';
  ctx.beginPath(); ctx.ellipse(cx, gy - depth * 0.22, wdt * 0.44, depth * 0.74, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,61,240,0.28)';
  ctx.beginPath(); ctx.ellipse(cx, gy - depth * 0.22, wdt * 0.44, depth * 0.74, 0, 0, 7); ctx.stroke();
  return { cx, gy: gy - depth * 0.25, wdt, seed, time };
}
function drawScenery(ctx, s, time) {
  const gy = s.gy; const cx = s.cx; const w = s.wdt; const v = s.seed;
  if (s.kind === 'fields') {
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 4; c += 1) {
      const on = hash01(v * 31 + r * 7 + c) > 0.45;
      ctx.fillStyle = on ? 'rgba(166,77,255,0.5)' : 'rgba(42,255,213,0.30)';
      ctx.fillRect(cx - w * 0.32 + c * w * 0.16, gy - 6 + r * 5, w * 0.13, 3.4);
    }
  } else if (s.kind === 'village') {
    for (let i = 0; i < 5; i += 1) {
      const tw = 9 + hash01(v * 47 + i) * 8; const th = 16 + hash01(v * 53 + i) * 30;
      const tx = cx - w * 0.3 + i * w * 0.14;
      ctx.fillStyle = '#0a0f24'; ctx.fillRect(tx, gy - th, tw, th);
      ctx.strokeStyle = 'rgba(166,77,255,0.6)'; ctx.lineWidth = 1; ctx.strokeRect(tx, gy - th, tw, th);
      ctx.fillStyle = AMB;
      for (let wy = 0; wy < Math.floor(th / 7); wy += 1) for (let wx = 0; wx < 2; wx += 1) {
        if (hash01(v * 91 + i * 13 + wy * 3 + wx) > 0.45) ctx.fillRect(tx + 2 + wx * (tw / 2), gy - th + 3 + wy * 7, 2.2, 2.6);
      }
      if (i === 2) { ctx.strokeStyle = RED; ctx.beginPath(); ctx.moveTo(tx + tw / 2, gy - th); ctx.lineTo(tx + tw / 2, gy - th - 8); ctx.stroke(); ctx.fillStyle = Math.sin(time * 4 + v * 9) > 0 ? RED : '#57101e'; ctx.beginPath(); ctx.arc(tx + tw / 2, gy - th - 9, 1.8, 0, 7); ctx.fill(); }
    }
  } else if (s.kind === 'turbines') {
    for (let i = 0; i < 3; i += 1) {
      const tx = cx - w * 0.26 + i * w * 0.26; const th = 34;
      ctx.strokeStyle = '#9db4ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, gy); ctx.lineTo(tx, gy - th); ctx.stroke();
      ctx.save(); ctx.translate(tx, gy - th); ctx.rotate(time * 1.7 + i * 2.1);
      ctx.strokeStyle = VIO; ctx.lineWidth = 2.4;
      for (let b = 0; b < 3; b += 1) { ctx.rotate((Math.PI * 2) / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -13); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(tx, gy - th, 2, 0, 7); ctx.fill();
    }
  } else if (s.kind === 'harbour') {
    const bx = cx + w * 0.16;
    ctx.fillStyle = '#0a0f24'; ctx.fillRect(bx - 5, gy - 46, 10, 46);
    ctx.fillStyle = RED; ctx.fillRect(bx - 5, gy - 46, 10, 6);
    ctx.save(); ctx.globalAlpha = 0.16 + 0.1 * Math.sin(time * 2);
    ctx.fillStyle = AMB; ctx.beginPath(); ctx.moveTo(bx, gy - 43); ctx.lineTo(bx - 52, gy - 30); ctx.lineTo(bx - 52, gy - 18); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.fillStyle = AMB; ctx.beginPath(); ctx.arc(bx, gy - 43, 3, 0, 7); ctx.fill();
    for (let i = 0; i < 2; i += 1) {
      const sx = cx - w * 0.3 + i * w * 0.22;
      ctx.fillStyle = '#0a0f24'; ctx.fillRect(sx, gy + 3, 20, 4);
      ctx.fillStyle = CYN; ctx.fillRect(sx + 3, gy + 1.4, 3, 2); ctx.fillRect(sx + 13, gy + 1.4, 3, 2);
    }
  } else if (s.kind === 'pines') {
    for (let i = 0; i < 6; i += 1) {
      const tx = cx - w * 0.34 + i * w * 0.12; const th = 13 + hash01(v * 67 + i) * 9;
      ctx.fillStyle = '#0a1428'; poly(ctx, [[tx, gy - th], [tx - 6, gy], [tx + 6, gy]], null);
      ctx.strokeStyle = 'rgba(42,255,213,0.5)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(tx, gy - th); ctx.lineTo(tx - 6, gy); ctx.moveTo(tx, gy - th); ctx.lineTo(tx + 6, gy); ctx.stroke();
    }
  } else if (s.kind === 'ridge') {
    ctx.fillStyle = '#0a1030';
    poly(ctx, [[cx - w * 0.4, gy], [cx - w * 0.12, gy - 44], [cx + w * 0.08, gy - 20], [cx + w * 0.24, gy - 54], [cx + w * 0.42, gy]], '#0a1030');
    ctx.strokeStyle = 'rgba(166,77,255,0.7)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx - w * 0.4, gy); ctx.lineTo(cx - w * 0.12, gy - 44); ctx.lineTo(cx + w * 0.08, gy - 20); ctx.lineTo(cx + w * 0.24, gy - 54); ctx.lineTo(cx + w * 0.42, gy); ctx.stroke();
    ctx.fillStyle = '#cdbcf5'; poly(ctx, [[cx - w * 0.17, gy - 37], [cx - w * 0.12, gy - 44], [cx - w * 0.07, gy - 36], [cx - w * 0.12, gy - 39]], '#cdbcf5');
    poly(ctx, [[cx + w * 0.19, gy - 46], [cx + w * 0.24, gy - 54], [cx + w * 0.29, gy - 45], [cx + w * 0.24, gy - 48]], '#cdbcf5');
  }
}

function drawSky(ctx, time, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, HZ + 30);
  grad.addColorStop(0, '#04020d'); grad.addColorStop(0.55, '#180741'); grad.addColorStop(0.85, '#3d0a54'); grad.addColorStop(1, '#57135c');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, HZ + 30);
  // stars
  for (let i = 0; i < 90; i += 1) {
    const sx = hash01(i * 17 + 3) * W; const sy = hash01(i * 23 + 8) * HZ * 0.92;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * (0.6 + hash01(i) * 1.4) + i));
    ctx.globalAlpha = tw * (sy < HZ * 0.7 ? 0.9 : 0.4);
    ctx.fillStyle = i % 7 === 0 ? MAG : '#d9ccff';
    ctx.fillRect(sx, sy, i % 5 === 0 ? 2.2 : 1.3, i % 5 === 0 ? 2.2 : 1.3);
  }
  ctx.globalAlpha = 1;
  // neon moon with a ring
  const mx = W * 0.8; const my = 74;
  ctx.save(); ctx.shadowColor = MAG; ctx.shadowBlur = 34;
  ctx.fillStyle = '#e6d9ff'; ctx.beginPath(); ctx.arc(mx, my, 30, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#c9aef2'; ctx.beginPath(); ctx.arc(mx - 10, my - 6, 6, 0, 7); ctx.arc(mx + 12, my + 10, 4.4, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,61,240,0.65)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(mx, my + 6, 52, 11, -0.32, 0, 7); ctx.stroke();
  // aurora bands
  for (const [base, col, amp] of [[54, 'rgba(166,77,255,0.20)', 13], [88, 'rgba(42,255,213,0.12)', 18], [34, 'rgba(255,46,77,0.10)', 9]]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, base);
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, base + Math.sin(x * 0.006 + time * 0.35 + base) * amp);
    for (let x = W; x >= 0; x -= 40) ctx.lineTo(x, base + 26 + Math.sin(x * 0.006 + time * 0.35 + base) * amp);
    ctx.closePath(); ctx.fill();
  }
  // far cyber skyline silhouette along the horizon
  ctx.fillStyle = '#0a0620';
  for (let i = 0; i < 26; i += 1) {
    const bw = 26 + hash01(i * 31) * 46; const bh = 16 + hash01(i * 47) * 52;
    const bx = (i / 26) * W + hash01(i * 13) * 18;
    ctx.fillRect(bx, HZ - bh + 8, bw, bh);
    if (hash01(i * 59) > 0.5) ctx.fillRect(bx + bw * 0.4, HZ - bh - 5, 2.4, 6);
  }
  ctx.fillStyle = 'rgba(255,201,77,0.8)';
  for (let i = 0; i < 70; i += 1) {
    const bx = hash01(i * 71) * W; const by = HZ - 4 - hash01(i * 37) * 44;
    if (hash01(i * 91) > 0.42) ctx.fillRect(bx, by, 2, 2.4);
  }
  void state;
}
function drawSea(ctx, state, time) {
  const grad = ctx.createLinearGradient(0, HZ, 0, H);
  grad.addColorStop(0, '#1a0b38'); grad.addColorStop(0.3, '#0d1030'); grad.addColorStop(1, '#070418');
  ctx.fillStyle = grad; ctx.fillRect(0, HZ, W, H - HZ);
  // neon perspective grid
  ctx.lineWidth = 1;
  for (let i = -8; i <= 8; i += 1) {
    ctx.strokeStyle = i === 0 ? 'rgba(57,230,255,0.30)' : 'rgba(166,77,255,0.20)';
    ctx.beginPath(); ctx.moveTo(W / 2 + i * 26, HZ + 6); ctx.lineTo(W / 2 + i * 218 - state.x * 0.14, H); ctx.stroke();
  }
  const off = (state.distance % 300) / 300;
  for (let r = 0; r < 9; r += 1) {
    const t = (r + off) / 9; const y = HZ + 8 + Math.pow(t, 1.7) * (H - HZ);
    ctx.strokeStyle = 'rgba(57,230,255,' + (0.05 + t * 0.16).toFixed(3) + ')';
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  void time;
}
function drawGate(ctx, x, y, s, hit, time, isNext) {
  const r = 64 * s;
  ctx.save(); ctx.translate(x, y);
  ctx.shadowColor = hit ? TEAL : MAG; ctx.shadowBlur = isNext ? 22 : 12;
  ctx.strokeStyle = hit ? TEAL : MAG; ctx.lineWidth = Math.max(2.4, 7 * s);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = hit ? 'rgba(42,255,213,0.5)' : 'rgba(57,230,255,0.65)'; ctx.lineWidth = Math.max(1.2, 3 * s);
  ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, 7); ctx.stroke();
  // rotating gate segments
  ctx.strokeStyle = '#f2eaff'; ctx.lineWidth = Math.max(1.4, 3.4 * s);
  for (let i = 0; i < 4; i += 1) {
    const a = time * 1.4 + (i * Math.PI) / 2;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.1, a, a + 0.5); ctx.stroke();
  }
  if (isNext) { // corner brackets
    ctx.strokeStyle = CYN; ctx.lineWidth = 2.4; const b = r * 1.3; const l = 13;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath(); ctx.moveTo(sx * b - sx * l, sy * b); ctx.lineTo(sx * b, sy * b); ctx.lineTo(sx * b, sy * b - sy * l); ctx.stroke();
    }
  }
  ctx.restore();
}
function drawCellItem(ctx, x, y, s, time) {
  const r = 13 * s * (1 + Math.sin(time * 5) * 0.12);
  ctx.save(); ctx.translate(x, y); ctx.shadowColor = TEAL; ctx.shadowBlur = 18;
  ctx.fillStyle = TEAL; ctx.beginPath();
  ctx.moveTo(0, -r); ctx.lineTo(r * 0.7, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.7, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#eafffb'; ctx.beginPath(); ctx.arc(x, y, Math.max(1.6, 3 * s), 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(42,255,213,0.6)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(x, y, r * 1.7, time * 2, time * 2 + 4.2); ctx.stroke();
}
function drawStorm(ctx, x, y, s, time) {
  const r = 62 * s;
  ctx.save(); ctx.translate(x, y);
  for (const [ox, oy, orr] of [[0, 0, 1], [-0.55, 0.14, 0.66], [0.55, 0.12, 0.7], [0, -0.3, 0.6]]) {
    ctx.fillStyle = '#150b2e'; ctx.beginPath(); ctx.arc(ox * r, oy * r, orr * r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(166,77,255,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  ctx.save(); ctx.shadowColor = RED; ctx.shadowBlur = 14;
  ctx.fillStyle = RED; ctx.globalAlpha = 0.75 + 0.25 * Math.sin(time * 6);
  ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, 7); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
  ctx.strokeStyle = AMB; ctx.lineWidth = Math.max(1.2, 2 * s);
  ctx.beginPath(); const lx = Math.sin(time * 9) * r * 0.2;
  ctx.moveTo(lx, r * 0.16); ctx.lineTo(lx - r * 0.1, r * 0.44); ctx.lineTo(lx + r * 0.04, r * 0.44); ctx.lineTo(lx - r * 0.08, r * 0.74); ctx.stroke();
  ctx.restore();
}
function drawRunway(ctx, state, course, time) {
  const dz = course.runwayZ - state.distance;
  if (dz < -420 || dz > 6600) return;
  const t = Math.pow(clamp01(1 - Math.max(0, dz) / 6600), 2.1);
  const nearW = 30 + t * 330; const farW = 6 + t * 60;
  const yFar = HZ + 10 + t * 26; const yNear = Math.min(H + 130, yFar + 90 + t * 620);
  const cxF = W / 2 - (state.x / 11) * (0.2 + t * 1.4); const cxN = W / 2 - (state.x / 11) * 1.9;
  poly(ctx, [[cxF - farW, yFar], [cxF + farW, yFar], [cxN + nearW, yNear], [cxN - nearW, yNear]], '#0a0a18', MAG, 2);
  ctx.strokeStyle = CYN; ctx.lineWidth = 2; ctx.setLineDash([16, 14]);
  ctx.beginPath(); ctx.moveTo(cxF, yFar); ctx.lineTo(cxN, yNear); ctx.stroke(); ctx.setLineDash([]);
  for (let i = 0; i < 7; i += 1) {
    const lt = i / 6; const ly = yFar + (yNear - yFar) * lt; const lw2 = farW + (nearW - farW) * lt; const lc = cxF + (cxN - cxF) * lt;
    ctx.fillStyle = i % 2 ? MAG : CYN;
    ctx.beginPath(); ctx.arc(lc - lw2, ly, 1.6 + lt * 3.4, 0, 7); ctx.arc(lc + lw2, ly, 1.6 + lt * 3.4, 0, 7); ctx.fill();
  }
  if (t > 0.3) glowText(ctx, 'RWY 09 // LAND HERE', cxN, yNear - 16 - t * 60, 13 + t * 15, CYN, 'center');
  void time;
}
function hudBox(ctx, x, y, w, h, accent) {
  poly(ctx, [[x + 10, y], [x + w, y], [x + w, y + h - 10], [x + w - 10, y + h], [x, y + h], [x, y + 10]], 'rgba(8,4,22,0.78)', accent, 1.6);
}
function drawHUD(ctx, state, course, time) {
  // left: altitude + speed
  hudBox(ctx, 18, 16, 218, 64, VIO);
  text(ctx, 'ALT', 34, 40, 12, PALETTE.muted); glowText(ctx, String(Math.max(0, Math.round(state.alt))), 34, 70, 25, CYN);
  text(ctx, 'm', 108, 70, 12, PALETTE.muted);
  text(ctx, 'SPD', 140, 40, 12, PALETTE.muted); glowText(ctx, String(Math.round(state.speed * 3.6)), 140, 70, 25, state.boosting ? RED : CYN);
  text(ctx, 'km/h', 196, 70, 11, PALETTE.muted);
  // centre: heading compass
  hudBox(ctx, W / 2 - 118, 16, 236, 64, VIO);
  text(ctx, 'HDG', W / 2, 38, 11, PALETTE.muted, 'center');
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  for (let i = 0; i < 8; i += 1) {
    let rel = ((i * 45 - (state.heading - 1) + 540) % 360) - 180;
    if (Math.abs(rel) > 60) continue;
    text(ctx, dirs[i], W / 2 + rel * 1.7, 66, i === Math.round((state.heading - 1) / 45) % 8 ? 17 : 12, Math.abs(rel) < 8 ? MAG : PALETTE.muted, 'center');
  }
  ctx.fillStyle = RED; poly(ctx, [[W / 2 - 6, 44], [W / 2 + 6, 44], [W / 2, 52]], RED);
  // right: score, hull shields, energy
  hudBox(ctx, W - 236, 16, 218, 64, VIO);
  text(ctx, 'SCORE', W - 220, 40, 12, PALETTE.muted);
  glowText(ctx, String(state.score).padStart(6, '0'), W - 34, 42, 21, MAG, 'right');
  for (let i = 0; i < 3; i += 1) {
    const sx = W - 220 + i * 26;
    poly(ctx, [[sx, 52], [sx + 18, 52], [sx + 15, 68], [sx + 9, 73], [sx + 3, 68]], i < state.hull ? VIO : 'rgba(90,70,140,0.35)', i < state.hull ? CYN : 'rgba(90,70,140,0.5)', 1.2);
  }
  ctx.fillStyle = '#160b31'; ctx.fillRect(W - 128, 54, 92, 10);
  ctx.fillStyle = state.energy > 30 ? TEAL : RED; ctx.fillRect(W - 128, 54, 92 * (state.energy / 100), 10);
  ctx.strokeStyle = VIO; ctx.lineWidth = 1.2; ctx.strokeRect(W - 128, 54, 92, 10);
  text(ctx, 'CELL', W - 132, 50, 9, PALETTE.muted, 'right');
  if (state.boosting) glowText(ctx, 'AFTERBURNER', W / 2, 108, 15, RED, 'center');
  // gate tracker
  const next = course.rings.find((r) => !r.passed);
  if (next) {
    const dz = Math.max(0, Math.round(next.z - state.distance));
    const idx = course.rings.indexOf(next) + 1;
    glowText(ctx, '▸ GATE ' + idx + '/' + COURSE.rings + ' — ' + dz + 'm', W / 2, 138, 16, MAG, 'center');
    const dx = next.x - state.x; const dy = next.alt - state.alt;
    let arrow = '◆';
    if (Math.abs(dx) > 90) arrow = dx > 0 ? '▶' : '◀';
    else if (dy > 90) arrow = '▲'; else if (dy < -90) arrow = '▼';
    glowText(ctx, arrow, W / 2 + Math.max(-260, Math.min(260, dx * 0.8)), 168 - Math.max(-26, Math.min(26, -dy * 0.05)), 20, CYN, 'center');
    if (state.combo > 1) glowText(ctx, 'COMBO ×' + state.combo, W / 2, 196, 15, AMB, 'center');
  } else {
    glowText(ctx, '▸ FINAL APPROACH — RUNWAY AHEAD', W / 2, 138, 16, CYN, 'center');
  }
  if (state.message && state.messageT > 0) glowText(ctx, state.message, W / 2, 226, 21, state.message.includes('HIT') ? RED : '#ffffff', 'center');
  void time;
}
function gauge(ctx, x, y, r, frac, label, value, color, ticks) {
  ctx.fillStyle = '#0d0722'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2c1658'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(242,234,255,0.55)'; ctx.lineWidth = 1.4;
  for (let i = 0; i <= ticks; i += 1) {
    const a = Math.PI * 0.75 + (i / ticks) * Math.PI * 1.5;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5)); ctx.lineTo(x + Math.cos(a) * (r - 10), y + Math.sin(a) * (r - 10)); ctx.stroke();
  }
  const a = Math.PI * 0.75 + clamp01(frac) * Math.PI * 1.5;
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.shadowColor = color; ctx.shadowBlur = 7;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12)); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#e9d5ff'; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill();
  text(ctx, label, x, y + r + 15, 10, PALETTE.muted, 'center');
  text(ctx, value, x, y + r * 0.52, 12.5, color, 'center');
}
function drawRadar(ctx, x, y, r, state, course, time) {
  ctx.fillStyle = '#04140d'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = TEAL; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(42,255,213,0.35)';
  for (const rr of [0.66, 0.33]) { ctx.beginPath(); ctx.arc(x, y, r * rr, 0, 7); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
  // sweep
  const sa = time * 2.2 % (Math.PI * 2);
  ctx.strokeStyle = TEAL; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(sa) * r, y + Math.sin(sa) * r); ctx.stroke();
  // blips: next gate magenta, cells teal, storms red
  const blip = (wx, wz, color, size) => {
    const dz = (wz - state.distance) / 6200; const dx = (wx - state.x) / 900;
    if (dz < -0.05 || dz > 1) return;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + dx * r * 0.9, y + r * 0.82 - dz * r * 1.6, size, 0, 7); ctx.fill();
  };
  for (const c of course.clouds) if (!c.passed) blip(c.x, c.z, RED, 2.4);
  for (const c of course.cells) if (!c.passed && !c.taken) blip(c.x, c.z, TEAL, 2.2);
  const next = course.rings.find((rg) => !rg.passed);
  if (next) blip(next.x, next.z, MAG, 3.6);
  poly(ctx, [[x, y - 6], [x + 4.4, y + 5], [x - 4.4, y + 5]], '#ffffff');
  text(ctx, 'RADAR', x, y + r + 15, 10, PALETTE.muted, 'center');
}
function drawCockpit(ctx, state, course, time) {
  const top = 596;
  poly(ctx, [[0, top + 26], [210, top + 4], [430, top + 18], [850, top + 18], [1070, top + 4], [1280, top + 26], [1280, H], [0, H]], '#08040f', '#3b1470', 2);
  ctx.fillStyle = 'rgba(166,77,255,0.10)'; ctx.fillRect(0, top + 27, W, 2);
  gauge(ctx, 92, 664, 42, state.speed / 300, 'AIRSPEED', String(Math.round(state.speed * 3.6)), CYN, 8);
  // attitude
  const ax = 226; const ay = 664; const ar = 42;
  ctx.fillStyle = '#0d0722'; ctx.beginPath(); ctx.arc(ax, ay, ar, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2c1658'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(ax, ay, ar - 3, 0, 7); ctx.clip();
  ctx.translate(ax, ay); ctx.rotate(-state.bank * 0.5); ctx.translate(0, state.pitchVis * 16);
  ctx.fillStyle = '#2a1052'; ctx.fillRect(-ar, -ar, ar * 2, ar);
  ctx.fillStyle = '#0b2a3a'; ctx.fillRect(-ar, 0, ar * 2, ar);
  ctx.strokeStyle = TEAL; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-ar, 0); ctx.lineTo(ar, 0); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = AMB; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(ax - 15, ay); ctx.lineTo(ax - 5, ay); ctx.moveTo(ax + 5, ay); ctx.lineTo(ax + 15, ay); ctx.moveTo(ax, ay); ctx.lineTo(ax, ay + 5); ctx.stroke();
  text(ctx, 'ATTITUDE', ax, ay + ar + 15, 10, PALETTE.muted, 'center');
  gauge(ctx, 360, 664, 42, state.alt / 2400, 'ALTIMETER', String(Math.max(0, Math.round(state.alt))), VIO, 10);
  // centre console: mission data
  hudBox(ctx, 448, 622, 384, 78, '#3b1470');
  text(ctx, 'VYPER-09 // CYBORG INTERCEPTOR', 640, 646, 13, MAG, 'center');
  text(ctx, 'GATES ' + state.ringsHit + '/' + COURSE.rings + '   CELLS ' + state.cellsGot + '   BEST COMBO ×' + Math.max(1, state.bestCombo), 640, 670, 13, PALETTE.ink, 'center');
  text(ctx, state.boosting ? 'AFTERBURNER ENGAGED' : (state.energy < 25 ? 'ENERGY LOW — FIND A CELL' : 'SYSTEMS NOMINAL'), 640, 692, 11.5, state.boosting ? RED : TEAL, 'center');
  drawRadar(ctx, 906, 664, 40, state, course, time);
  gauge(ctx, 1036, 664, 42, state.energy / 100, 'ENERGY', String(Math.round(state.energy)) + '%', state.energy > 30 ? TEAL : RED, 10);
  // warning lights
  const warn = [['STALL', state.speed < 80, RED], ['HULL', state.hull <= 1, RED], ['BOOST', state.boosting, AMB]];
  warn.forEach(([label, on, col], i) => {
    const wx = 1130 + i * 46;
    ctx.fillStyle = on ? col : 'rgba(70,50,110,0.35)'; ctx.beginPath(); ctx.arc(wx, 648, 9, 0, 7); ctx.fill();
    text(ctx, label, wx, 672, 8.5, PALETTE.muted, 'center');
  });
  text(ctx, 'M mute · P pause', 1153, 700, 10, PALETTE.muted, 'center');
}
function panel(ctx, w = 660, h = 240) {
  const x = (W - w) / 2; const y = (H - h) / 2 - 30;
  poly(ctx, [[x + 18, y], [x + w, y], [x + w, y + h - 18], [x + w - 18, y + h], [x, y + h], [x, y + 18]], 'rgba(6,3,16,0.88)', VIO, 2);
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
    drawSea(ctx, state, time);
    // islands back to front
    const firstIdx = Math.floor(state.distance / 300);
    const spans = [];
    for (let i = firstIdx + 20; i >= firstIdx - 1; i -= 1) spans.push(i);
    for (const i of spans) {
      const sc = sceneryAt(i);
      const p = project(state, i * 300 + 150, sc.side * sc.off, 430);
      if (p.dz < -320 || p.dz > 6300) continue;
      const s = island(ctx, p.x, p.y + 26 * p.s, 380 * p.s, sc.v, time);
      drawScenery(ctx, { kind: sc.kind, cx: s.cx, gy: s.gy + 4, wdt: 300 * p.s, seed: sc.v }, time);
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
      else if (it.k === 'e') drawCellItem(ctx, p.x, p.y, p.s, time);
      else drawStorm(ctx, p.x, p.y, p.s, time);
    }
    // speed streaks under boost
    if (state.boosting) {
      ctx.strokeStyle = 'rgba(57,230,255,0.35)'; ctx.lineWidth = 2;
      for (let i = 0; i < 7; i += 1) {
        const sx = hash01(i * 41 + Math.floor(time * 14)) * W; const sy = 120 + hash01(i * 57 + Math.floor(time * 14)) * 380;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + 44); ctx.stroke();
      }
    }
    // the interceptor
    const px = W / 2 - state.bank * 26; const py = 468 + state.pitchVis * 30;
    if (effects) effects.draw(ctx);
    drawCraft(ctx, px, py, 1.12, state.bank, time, state.boosting);
    ctx.restore();
    if (state.flash > 0) { ctx.fillStyle = 'rgba(255,46,77,' + (state.flash * 0.22).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
    // scanlines + vignette
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(2,0,10,0.5)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    if (view.mode === 'play' || view.mode === 'pause') { drawHUD(ctx, state, course, time); drawCockpit(ctx, state, course, time); }
    if (view.mode === 'pause') {
      ctx.fillStyle = 'rgba(3,1,10,0.55)'; ctx.fillRect(0, 0, W, H);
      const p = panel(ctx, 380, 130);
      glowText(ctx, '❚❚ PAUSED', W / 2, p.y + 62, 30, MAG, 'center');
      text(ctx, 'Press P or Esc to resume', W / 2, p.y + 96, 14, PALETTE.ink, 'center');
    }
    if (view.mode === 'title') {
      drawHUD(ctx, { ...state, score: view.best || 0 }, course, time);
      const p = panel(ctx, 700, 264);
      glowText(ctx, 'CYBERWING', W / 2, p.y + 74, 55, MAG, 'center');
      glowText(ctx, '// PURPLE PROTOCOL //', W / 2, p.y + 108, 19, CYN, 'center');
      text(ctx, 'Pilot the cyborg interceptor VYPER-09 through 14 data gates', W / 2, p.y + 142, 15, PALETTE.ink, 'center');
      text(ctx, 'over the neon archipelago. Grab energy cells, burn the', W / 2, p.y + 164, 15, PALETTE.ink, 'center');
      text(ctx, 'afterburner, dodge the storm cells — and land on RWY 09.', W / 2, p.y + 186, 15, PALETTE.ink, 'center');
      glowText(ctx, 'SPACE / CLICK TO ENGAGE', W / 2, p.y + 224, 17, AMB, 'center');
      text(ctx, 'Steer: WASD / arrows / mouse · Afterburner: SHIFT · Airbrake: X', W / 2, p.y + 248, 13, PALETTE.muted, 'center');
    }
    if (view.mode === 'over') {
      const p = panel(ctx, 620, 236);
      glowText(ctx, state.landed ? 'MISSION COMPLETE' : 'UNIT DOWN', W / 2, p.y + 58, 31, state.landed ? TEAL : RED, 'center');
      text(ctx, state.landed ? 'Touchdown on RWY 09. The archipelago is yours.' : 'The VYPER-09 went down over the neon sea.', W / 2, p.y + 88, 14.5, PALETTE.ink, 'center');
      text(ctx, 'SCORE ' + state.score + '   ·   GATES ' + state.ringsHit + '/' + COURSE.rings + '   ·   CELLS ' + state.cellsGot, W / 2, p.y + 122, 16, PALETTE.ink, 'center');
      text(ctx, 'BEST COMBO ×' + Math.max(1, state.bestCombo) + '   ·   BEST SCORE ' + Math.max(view.best || 0, state.score), W / 2, p.y + 148, 14, PALETTE.muted, 'center');
      glowText(ctx, 'Press R or SPACE to fly again', W / 2, p.y + 192, 16, AMB, 'center');
    }
  }
  return { draw };
}
