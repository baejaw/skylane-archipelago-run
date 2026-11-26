// Drawing only. A chase view: the aircraft sits low-centre over a
// perspective archipelago — island fields, villages, a lighthouse point,
// turbines and a harbour scroll beneath it — with golden rings and storm
// clouds ahead, a runway on final, a lit cockpit panel of gauges along the
// bottom and a HUD carrying altitude, speed and heading across the top.
import { FIELD, FONT, HULL, PALETTE } from './config.js';
import { sceneryAt } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const w = Math.round(window.innerWidth * ratio); const h = Math.round(window.innerHeight * ratio);
    canvas.width = w; canvas.height = h;
    view.scale = Math.min(w / FIELD.width, h / FIELD.height);
    view.x = (w - FIELD.width * view.scale) / 2; view.y = (h - FIELD.height * view.scale) / 2;
  }
  window.addEventListener('resize', resize); resize();

  function text(v, x, y, size, color, align = 'left', weight = 600) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = color; ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic'; ctx.fillText(v, x, y);
  }
  function box(x, y, w, h, fill, alpha = 0.82) {
    ctx.globalAlpha = alpha; ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.globalAlpha = 1;
  }
  // Project a course point (lateral x, altitude ft, distance ahead) to the screen.
  function project(state, wx, alt, relZ) {
    const scale = 640 / Math.max(46, relZ);
    return {
      x: 640 + (wx - state.x) * scale,
      y: 452 - (alt - state.alt) * scale * 0.92,
      scale,
    };
  }
  // Ground features live on the sea plane, so their screen height follows
  // perspective depth (far = just under the horizon, near = below the
  // frame), not the aircraft's altitude directly.
  function groundProject(state, wx, relZ) {
    const scale = 640 / Math.max(46, relZ);
    const t = scale / (scale + 1.35);
    return {
      x: 640 + (wx - state.x) * scale,
      y: FIELD.horizon + 16 + 356 * t - (state.alt - 800) * 0.012,
      scale, t,
    };
  }

  function drawSky(state) {
    const g = ctx.createLinearGradient(0, 0, 0, 470);
    g.addColorStop(0, '#6db3e8'); g.addColorStop(0.55, '#a8d3f2'); g.addColorStop(0.8, '#f6cf8d'); g.addColorStop(1, '#f9e2ae');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 480);
    // Sun, low over the sea.
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(1015, 128, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,214,120,0.35)'; ctx.beginPath(); ctx.arc(1015, 128, 66, 0, Math.PI * 2); ctx.fill();
    // Far clouds, drifting slowly against the aircraft's lateral offset.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 7; i += 1) {
      const cx = ((i * 211 - state.x * 0.14 - state.distance * 0.012) % 1420 + 1420) % 1420 - 70;
      const cy = 52 + (i % 3) * 44;
      for (const [dx, dy, r] of [[0, 0, 26], [24, 4, 19], [-25, 5, 17]]) {
        ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    // A distant ridge on the horizon.
    ctx.fillStyle = '#7d9bb5'; ctx.beginPath(); ctx.moveTo(0, FIELD.horizon + 6);
    for (let x = 0; x <= 1280; x += 80) {
      const peak = FIELD.horizon - 18 - ((x * 37 + Math.round(state.x)) % 53);
      ctx.lineTo(x + 40, peak); ctx.lineTo(x + 80, FIELD.horizon + 6);
    }
    ctx.lineTo(1280, 480); ctx.lineTo(0, 480); ctx.closePath(); ctx.fill();
  }

  function drawGround(state, course) {
    const horizon = FIELD.horizon + state.pitchVis * 26;
    const g = ctx.createLinearGradient(0, horizon, 0, 720);
    g.addColorStop(0, '#2b8fa3'); g.addColorStop(0.35, '#2e8f7d'); g.addColorStop(1, '#1d6e4e');
    ctx.fillStyle = g; ctx.fillRect(0, horizon, 1280, 720 - horizon);
    // Perspective guide lines over the water, converging ahead.
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2;
    for (const wx of [-720, -420, -160, 0, 160, 420, 720]) {
      const far = groundProject(state, wx, 3200); const near = groundProject(state, wx, 60);
      ctx.beginPath(); ctx.moveTo(far.x, Math.max(horizon, far.y)); ctx.lineTo(near.x, 730); ctx.stroke();
    }
    // Island scenery per 300-unit stretch, far to near.
    const first = Math.max(0, Math.floor(state.distance / 300));
    for (let i = first + 15; i >= first; i -= 1) {
      const relZ = i * 300 + 150 - state.distance;
      if (relZ < 40) continue;
      const s = sceneryAt(i); const p = groundProject(state, s.side * s.off, relZ);
      if (p.x < -260 || p.x > 1540 || p.y > 760) continue;
      const w = Math.max(9, 330 * p.t); const h = w * 0.3;
      ctx.fillStyle = '#e8d8a0'; ctx.beginPath(); ctx.ellipse(p.x, p.y, w * 1.06, h * 1.12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#58b368'; ctx.beginPath(); ctx.ellipse(p.x, p.y - h * 0.12, w, h, 0, 0, Math.PI * 2); ctx.fill();
      if (s.kind === 'fields') {
        ctx.strokeStyle = 'rgba(255,240,170,0.75)'; ctx.lineWidth = Math.max(1, p.scale * 3);
        for (let k = -2; k <= 2; k += 1) { ctx.beginPath(); ctx.moveTo(p.x + k * w / 3, p.y - h * 0.7); ctx.lineTo(p.x + k * w / 3, p.y + h * 0.6); ctx.stroke(); }
        ctx.fillStyle = '#d9a441'; ctx.fillRect(p.x - w * 0.3, p.y - h * 0.45, w * 0.26, h * 0.6);
      } else if (s.kind === 'village') {
        ctx.fillStyle = '#ffffff';
        for (let k = 0; k < 5; k += 1) {
          const hx = p.x + (k - 2) * w / 5.4; const hh = Math.max(2, h * 0.5);
          ctx.fillRect(hx, p.y - hh, Math.max(2, w / 11), hh);
          ctx.fillStyle = '#c94f38'; ctx.beginPath(); ctx.moveTo(hx - 1, p.y - hh); ctx.lineTo(hx + w / 22, p.y - hh - hh * 0.7); ctx.lineTo(hx + w / 11 + 1, p.y - hh); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffff';
        }
      } else if (s.kind === 'turbines') {
        ctx.strokeStyle = '#f4f8ff'; ctx.lineWidth = Math.max(1.4, p.scale * 4);
        for (const off of [-0.32, 0.05, 0.4]) {
          const tx = p.x + off * w; const top = p.y - Math.min(h * 2.5, 104);
          ctx.beginPath(); ctx.moveTo(tx, p.y); ctx.lineTo(tx, top); ctx.stroke();
          for (let b = 0; b < 3; b += 1) {
            const a = b * (Math.PI * 2 / 3) + s.v * 4 + state.time * 0.4;
            const bl = Math.min(h * 0.95, 44);
            ctx.beginPath(); ctx.moveTo(tx, top); ctx.lineTo(tx + Math.cos(a) * bl, top + Math.sin(a) * bl); ctx.stroke();
          }
        }
      } else if (s.kind === 'harbour') {
        ctx.fillStyle = '#155e75'; ctx.beginPath(); ctx.ellipse(p.x, p.y + h * 0.5, w * 0.8, h * 0.75, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        for (let k = 0; k < 3; k += 1) { const bx = p.x + (k - 1) * w / 3.4; ctx.fillRect(bx, p.y + h * 0.25, Math.max(2, w / 8), Math.max(1.4, h * 0.2)); }
        // The lighthouse point every pilot knows this coast by.
        const lx = p.x + w * 0.52; const lh = Math.min(h * 3.1, 92);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(lx, p.y - lh, Math.max(2.4, w / 13), lh);
        ctx.fillStyle = '#e23b2e'; ctx.fillRect(lx, p.y - lh * 0.72, Math.max(2.4, w / 13), lh * 0.2);
        ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(lx + w / 26, p.y - lh - 2, Math.max(2, w / 22), 0, Math.PI * 2); ctx.fill();
      } else if (s.kind === 'pines') {
        ctx.fillStyle = '#17603a';
        for (let k = 0; k < 7; k += 1) {
          const tx = p.x + (k - 3) * w / 7.4; const th = h * (1 + ((k * 29) % 10) / 9);
          ctx.beginPath(); ctx.moveTo(tx, p.y - th); ctx.lineTo(tx - w / 16, p.y); ctx.lineTo(tx + w / 16, p.y); ctx.closePath(); ctx.fill();
        }
      } else if (s.kind === 'ridge') {
        ctx.fillStyle = '#5d7f95'; ctx.beginPath(); ctx.moveTo(p.x - w, p.y);
        ctx.lineTo(p.x - w * 0.3, p.y - h * 2.6); ctx.lineTo(p.x + w * 0.24, p.y - h * 1.5); ctx.lineTo(p.x + w, p.y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(p.x - w * 0.44, p.y - h * 2.14); ctx.lineTo(p.x - w * 0.3, p.y - h * 2.6); ctx.lineTo(p.x - w * 0.15, p.y - h * 2.1); ctx.closePath(); ctx.fill();
      }
    }
    // Runway on its own island, dead ahead on final.
    const relRun = course.runwayZ - state.distance;
    if (relRun > -900 && relRun < 4600) {
      const far = groundProject(state, 0, Math.max(60, relRun + 1500));
      const near = groundProject(state, 0, Math.max(42, relRun));
      const fw = Math.max(4, 300 * far.t); const nw = Math.max(10, 300 * near.t);
      ctx.fillStyle = '#39424e'; ctx.beginPath();
      ctx.moveTo(far.x - fw / 2, far.y); ctx.lineTo(far.x + fw / 2, far.y); ctx.lineTo(near.x + nw / 2, near.y); ctx.lineTo(near.x - nw / 2, near.y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, near.t * 7); ctx.setLineDash([Math.max(4, near.t * 60), Math.max(4, near.t * 46)]);
      ctx.beginPath(); ctx.moveTo(far.x, far.y); ctx.lineTo(near.x, near.y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#ffd94d';
      for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.arc(far.x + sgn * fw / 2, far.y, Math.max(1.4, far.t * 12), 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(near.x + sgn * nw / 2, near.y, Math.max(1.8, near.t * 12), 0, Math.PI * 2); ctx.fill(); }
      if (relRun < 2600) { ctx.save(); ctx.strokeStyle = 'rgba(10,30,50,0.65)'; ctx.lineWidth = 4; const ry = far.y - 12; ctx.font = `800 ${Math.max(13, far.t * 52)}px ${FONT}`; ctx.textAlign = 'center'; ctx.strokeText('RUNWAY', far.x, ry); ctx.fillStyle = '#ffffff'; ctx.fillText('RUNWAY', far.x, ry); ctx.restore(); }
    }
  }

  function drawRingsAndClouds(state, course) {
    const objs = [];
    for (const r of course.rings) if (!r.passed) objs.push({ z: r.z, ring: r });
    for (const c of course.clouds) if (!c.passed) objs.push({ z: c.z, cloud: c });
    objs.sort((a, b) => b.z - a.z);
    for (const o of objs) {
      const relZ = o.z - state.distance; if (relZ < 30 || relZ > 3400) continue;
      if (o.ring) {
        const p = project(state, o.ring.x, o.ring.alt, relZ);
        const r = Math.max(5, 96 * p.scale);
        ctx.strokeStyle = 'rgba(255,170,30,0.45)'; ctx.lineWidth = Math.max(3, r * 0.3);
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = Math.max(2.4, r * 0.17);
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#fff2b0'; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.6, r * 0.07), 0, Math.PI * 2); ctx.fill();
      } else {
        const p = project(state, o.cloud.x, o.cloud.alt, relZ);
        const r = Math.max(5, o.cloud.r * p.scale);
        ctx.fillStyle = 'rgba(74,86,104,0.92)';
        for (const [dx, dy, rr] of [[0, 0, 1], [0.62, 0.14, 0.7], [-0.62, 0.16, 0.72], [0.2, -0.3, 0.66]]) {
          ctx.beginPath(); ctx.arc(p.x + dx * r, p.y + dy * r, r * rr * 0.62, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#ffd94d'; ctx.beginPath();
        const lx = p.x + r * 0.08; const ly = p.y + r * 0.32;
        ctx.moveTo(lx, ly); ctx.lineTo(lx - r * 0.16, ly + r * 0.34); ctx.lineTo(lx - r * 0.01, ly + r * 0.34); ctx.lineTo(lx - r * 0.13, ly + r * 0.66); ctx.lineTo(lx + r * 0.2, ly + r * 0.26); ctx.lineTo(lx + r * 0.05, ly + r * 0.26); ctx.closePath(); ctx.fill();
      }
    }
  }

  function drawAircraft(state) {
    // Shadow on the ground, tighter and darker as the aircraft descends.
    const shScale = Math.max(0.25, 1 - state.alt / 3200);
    ctx.fillStyle = `rgba(8,30,24,${0.1 + shScale * 0.22})`;
    ctx.beginPath(); ctx.ellipse(640, 690, 118 * shScale + 22, 15 * shScale + 4, 0, 0, Math.PI * 2); ctx.fill();
    const bob = Math.sin(state.time * 2.1) * 3 + state.pitchVis * 30;
    ctx.save(); ctx.translate(640, 452 + bob); ctx.rotate(state.bank * 0.5); ctx.scale(0.96, 0.96);
    if (state.invulnerable > 0 && Math.floor(state.invulnerable * 12) % 2 === 0) ctx.globalAlpha = 0.45;
    // The aircraft seen from behind, as a chase camera sees it: a broad
    // main wing, the round back of the fuselage with its canopy dome, a
    // red vertical fin above it and the smaller tailplane below.
    ctx.fillStyle = '#c78d12'; ctx.beginPath(); ctx.ellipse(0, 44, 54, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9532b'; ctx.beginPath(); ctx.moveTo(-8, -64); ctx.lineTo(8, -64); ctx.lineTo(13, -14); ctx.lineTo(-13, -14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-8, -64, 16, 7);
    ctx.fillStyle = '#e8a91c'; ctx.beginPath();
    ctx.moveTo(-142, 30); ctx.lineTo(-34, 2); ctx.lineTo(34, 2); ctx.lineTo(142, 30); ctx.lineTo(132, 46); ctx.lineTo(0, 28); ctx.lineTo(-132, 46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7bc2e'; ctx.beginPath(); ctx.ellipse(0, 8, 33, 40, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9fd9f6'; ctx.beginPath(); ctx.ellipse(0, -10, 18, 23, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-6, -18, 6, 10, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5b4632'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-14, 40); ctx.lineTo(-18, 56); ctx.moveTo(14, 40); ctx.lineTo(18, 56); ctx.stroke();
    ctx.fillStyle = '#26303c'; ctx.beginPath(); ctx.arc(-19, 59, 8, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(19, 59, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff5147'; ctx.beginPath(); ctx.arc(-138, 34, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#51ff8a'; ctx.beginPath(); ctx.arc(138, 34, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }

  function gauge(x, y, r, label, value, needleAngle, color) {
    ctx.fillStyle = '#12283e'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#57c8ef'; ctx.lineWidth = 2.4; ctx.stroke();
    for (let i = 0; i <= 8; i += 1) {
      const a = Math.PI * 0.75 + i * (Math.PI * 1.5 / 8);
      ctx.strokeStyle = '#d9f2ff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7)); ctx.lineTo(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2)); ctx.stroke();
    }
    const a = needleAngle;
    ctx.strokeStyle = color; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 10), y + Math.sin(a) * (r - 10)); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
    text(label, x, y + r + 16, 12.5, PALETTE.muted, 'center', 700);
    text(value, x, y + r * 0.52, 14.5, '#ffffff', 'center', 800);
  }
  function drawCockpit(state) {
    box(0, 596, 1280, 124, '#0a1826', 0.94);
    ctx.fillStyle = '#1d425f'; ctx.fillRect(0, 596, 1280, 4);
    // Artificial horizon in the middle.
    const hx = 640; const hy = 652; const hr = 43;
    ctx.save(); ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.clip();
    ctx.translate(hx, hy); ctx.rotate(-state.bank * 0.5); ctx.translate(0, state.pitchVis * 22);
    ctx.fillStyle = '#3fa9e0'; ctx.fillRect(-hr, -hr, hr * 2, hr);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-hr, 0, hr * 2, hr);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-hr, 0); ctx.lineTo(hr, 0); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx - 19, hy); ctx.lineTo(hx - 5, hy); ctx.lineTo(hx, hy + 5); ctx.lineTo(hx + 5, hy); ctx.lineTo(hx + 19, hy); ctx.stroke();
    ctx.strokeStyle = '#57c8ef'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.stroke();
    text('ATTITUDE', hx, hy + hr + 16, 12.5, PALETTE.muted, 'center', 700);
    gauge(455, 652, 43, 'AIRSPEED', String(Math.round(state.speed)), Math.PI * 0.75 + ((state.speed - 50) / 200) * Math.PI * 1.5, '#63e6ff');
    gauge(825, 652, 43, 'ALTIMETER', String(Math.round(state.alt)), Math.PI * 0.75 + (state.alt / 2500) * Math.PI * 1.5, '#5df2a6');
    // Left cluster: course progress. Right cluster: engine + radio lights.
    text('COURSE', 92, 630, 13, PALETTE.muted, 'left', 700);
    text(`${state.ringsHit} / 14 RINGS`, 92, 656, 21, '#ffffff', 'left', 800);
    text(state.distance > 15000 ? 'FINAL — RUNWAY AHEAD' : 'ARCHIPELAGO LEG', 92, 682, 15, PALETTE.amber, 'left', 700);
    text('ENGINE', 1036, 630, 13, PALETTE.muted, 'left', 700);
    ctx.fillStyle = '#5df2a6'; ctx.beginPath(); ctx.arc(1046, 650, 7, 0, Math.PI * 2); ctx.fill();
    text('OIL OK', 1062, 656, 16, '#ffffff', 'left', 700);
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(1046, 678, 7, 0, Math.PI * 2); ctx.fill();
    text('RADIO 122.8', 1062, 684, 16, '#ffffff', 'left', 700);
  }

  function drawHud(state, screen) {
    box(18, 14, 252, 62, PALETTE.panel);
    text(`ALT ${Math.round(state.alt)} FT`, 34, 42, 22, '#5df2a6', 'left', 800);
    text(`SPD ${Math.round(state.speed)} KT`, 34, 68, 22, '#63e6ff', 'left', 800);
    // Compass strip.
    box(478, 14, 324, 62, PALETTE.panel);
    text(`HDG ${String(state.heading).padStart(3, '0')}°`, 640, 42, 23, '#ffffff', 'center', 800);
    text('◄  NW    N    NE  ►', 640, 67, 15, PALETTE.muted, 'center', 700);
    box(1010, 14, 252, 62, PALETTE.panel);
    text(`SCORE ${state.score}`, 1276 - 30, 42, 22, PALETTE.amber, 'right', 800);
    let hull = ''; for (let i = 0; i < HULL; i += 1) hull += i < state.hull ? '♥ ' : '♡ ';
    text(`HULL ${hull}`, 1246, 68, 19, '#ff8a7a', 'right', 800);
    if (state.combo > 1) text(`COMBO x${state.combo}`, 640, 108, 21, PALETTE.gold, 'center', 800);
    if (state.message && state.messageT > 0 && screen === SCREEN_PLAY) {
      ctx.save(); ctx.font = `800 27px ${FONT}`; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(10,30,50,0.7)'; ctx.lineWidth = 5; ctx.strokeText(state.message, 640, 150);
      ctx.fillStyle = '#ffffff'; ctx.fillText(state.message, 640, 150); ctx.restore();
    }
  }

  function drawPanel(title, lines, prompt, color = '#ffffff') {
    box(300, 148, 680, 300, '#0a1826', 0.88);
    ctx.strokeStyle = '#57c8ef'; ctx.lineWidth = 2.4; ctx.strokeRect(300, 148, 680, 300);
    text(title, 640, 224, 43, color, 'center', 800);
    lines.forEach((line, i) => text(line, 640, 272 + i * 31, 20.5, PALETTE.muted, 'center', 600));
    text(prompt, 640, 416, 23, PALETTE.amber, 'center', 800);
  }

  function draw(state, course, screen, best) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0b1622'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (state.shake > 0) ctx.translate((Math.random() - 0.5) * 12 * state.shake, (Math.random() - 0.5) * 9 * state.shake);
    drawSky(state); drawGround(state, course); drawRingsAndClouds(state, course); drawAircraft(state);
    drawCockpit(state); drawHud(state, screen);
    if (screen === SCREEN_TITLE) {
      drawPanel('SKYLANE', ['Archipelago Run — thread 14 golden rings over the islands,',
        'dodge the storm clouds, then land on the runway strip.',
        'Steer: ← → ↑ ↓ or WASD / mouse · Throttle: Shift / X',
        `Best score so far: ${best}`], 'Press SPACE or click to take off');
    } else if (screen === SCREEN_PAUSED) {
      drawPanel('PAUSED', ['The islands will wait for you.'], 'Press P to keep flying');
    } else if (screen === SCREEN_OVER) {
      if (state.landed) drawPanel('TOUCHDOWN!', [`Course complete — ${state.ringsHit} of 14 rings threaded.`,
        `Final score ${state.score} · Best combo x${state.bestCombo}`, `Best score: ${Math.max(best, state.score)}`], 'Press SPACE or R to fly it again', '#5df2a6');
      else drawPanel('FLIGHT OVER', [state.hull <= 0 ? 'The storm clouds took the last of the hull.' : 'The flight ended over the archipelago.',
        `${state.ringsHit} of 14 rings threaded · Score ${state.score}`, `Best score: ${Math.max(best, state.score)}`], 'Press SPACE or R to try again', '#ff8a7a');
    }
  }
  return { draw };
}
