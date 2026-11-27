// A real-time 3D world renderer (raw WebGL, no libraries): smooth
// low-poly jungle, a winding river, ancient ruins, torus sun gates,
// scarabs, storm cells, a bamboo dragon skyship with a seed cannon,
// and the ancient birds it fights — all flat-shaded with sun and fog.
// The 2D renderer keeps drawing the HUD, cockpit and panels above.
import { FIELD } from './config.js';
import { hash01 } from './random.js';
import { sceneryAt } from './world.js';

const W = FIELD.width; const H = FIELD.height;

function hex(c) {
  const n = parseInt(c.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
const C = {
  grassA: hex('#8fae5f'), grassB: hex('#7ba050'), wheat: hex('#cbb877'), fallow: hex('#a8bf74'),
  river: hex('#5ea89e'), sand: hex('#d8b878'), stone: hex('#c9b183'), stoneDark: hex('#b39b6d'),
  trunk: hex('#7a5228'), leafA: hex('#4c7a3a'), leafB: hex('#5d8a46'), leafC: hex('#3e6b30'),
  palmLeaf: hex('#5b8a4e'), bamboo: hex('#86b04e'), bambooLight: hex('#9cc463'), bambooDark: hex('#5d8a3c'),
  ptero: hex('#8a7f72'), pteroWing: hex('#a89a86'), terrorBody: hex('#7a5a38'), terrorHead: hex('#f2ede2'),
  beak: hex('#e8a33d'), archa: hex('#3f7d6a'), archaDark: hex('#2f6353'), crest: hex('#b5452f'),
  bullet: hex('#ffd76a'), bambooPanel: hex('#b9d189'), olive: hex('#7d8f57'), oliveDark: hex('#5f7242'),
  tanBamboo: hex('#d3af6d'), tanBambooDark: hex('#b28c4a'), sail: hex('#efe3c2'), keel: hex('#7a4a28'), deck: hex('#c9a45f'),
  rope: hex('#cfc4a5'), carve: hex('#8a4a2a'), carveDark: hex('#6e3a20'), tile: hex('#63915f'), tileDark: hex('#4c7350'), fan: hex('#e0cd9c'),
  papyrus: hex('#f4e7c8'), papyrusEdge: hex('#e9d6a4'), terra: hex('#b56545'),
  gondola: hex('#96682f'), skin: hex('#6e4a1f'), lapis: hex('#33526e'),
  gold: hex('#d9a441'), goldPale: hex('#f7dc8f'), gate: hex('#0fb5cc'), gateHit: hex('#3f9e63'),
  gateInner: hex('#eafcff'), storm: hex('#c4a464'), cloud: hex('#fff8e8'),
  house: hex('#d3af6d'), houseDome: hex('#e2cc94'), dark: hex('#5a3a14'),
  flame: hex('#ff9d2e'), red: hex('#a83c32'), hill: hex('#59823c'), hillFar: hex('#6b9448'),
};

// ---------- small matrix library (column-major) ----------
function mPersp(fovDeg, asp, near, far) {
  const f = 1 / Math.tan((fovDeg * Math.PI) / 360); const nf = 1 / (near - far);
  return new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
}
function mMul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c += 1) for (let r = 0; r < 4; r += 1) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return o;
}
function mTrans(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }
function mScale(x, y, z) { return new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]); }
function mRotX(a) { const c = Math.cos(a); const s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
function mRotY(a) { const c = Math.cos(a); const s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
function mRotZ(a) { const c = Math.cos(a); const s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
function mLookAt(e, c, up) {
  let zx = e[0] - c[0]; let zy = e[1] - c[1]; let zz = e[2] - c[2];
  let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  let xx = up[1] * zz - up[2] * zy; let xy = up[2] * zx - up[0] * zz; let xz = up[0] * zy - up[1] * zx;
  l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
  const yx = zy * xz - zz * xy; const yy = zz * xx - zx * xz; const yz = zx * xy - zy * xx;
  return new Float32Array([
    xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
    -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1,
  ]);
}
function xform(M, x, y, z) {
  return [
    M[0] * x + M[4] * y + M[8] * z + M[12],
    M[1] * x + M[5] * y + M[9] * z + M[13],
    M[2] * x + M[6] * y + M[10] * z + M[14],
  ];
}
function xformN(M, x, y, z) {
  const nx = M[0] * x + M[4] * y + M[8] * z;
  const ny = M[1] * x + M[5] * y + M[9] * z;
  const nz = M[2] * x + M[6] * y + M[10] * z;
  const l = Math.hypot(nx, ny, nz) || 1;
  return [nx / l, ny / l, nz / l];
}

// ---------- procedural texture materials ---------------------------
// Atlas tiles: 0 plain, 1 bamboo, 2 green bamboo, 3 wood, 4 leaf,
// 5 stone, 6 sand, 7 roof tile, 8 water, 9 weave. The fragment shader
// multiplies the vertex colour by the tile, so colours stay in charge
// and the texture only adds grain, fibre and pattern.
let MAT_TARGETS = null;
const matCache = new Map();
function matFor(col) {
  const hit = matCache.get(col);
  if (hit !== undefined) return hit;
  if (!MAT_TARGETS) {
    const T = (c, m) => [c[0], c[1], c[2], m];
    MAT_TARGETS = [
      T(C.gold, 0), T(C.goldPale, 0), T(C.cloud, 0), T(C.storm, 0), T(C.gate, 0),
      T(C.gateInner, 0), T(C.flame, 0), T(C.bullet, 0), T(C.lapis, 0), T(C.beak, 0),
      T(C.tanBamboo, 1), T(C.deck, 1), T(C.tanBambooDark, 1),
      T(C.bamboo, 2), T(C.bambooLight, 2), T(C.bambooDark, 2), T(C.bambooPanel, 2),
      T(hex('#9db85e'), 2), T(hex('#8cab52'), 2), T(C.olive, 2), T(C.oliveDark, 2),
      T(C.keel, 3), T(C.carve, 3), T(C.carveDark, 3), T(C.trunk, 3), T(C.gondola, 3), T(C.dark, 3),
      T(C.leafA, 4), T(C.leafB, 4), T(C.leafC, 4), T(C.palmLeaf, 4),
      T(C.hill, 4), T(C.hillFar, 4),
      T(hex('#699c40'), 4), T(hex('#5c8f3a'), 4), T(hex('#77a848'), 4), T(hex('#4f7d33'), 4), T(hex('#86b054'), 4), T(hex('#639544'), 4),
      T(C.stone, 5), T(C.stoneDark, 5), T(C.terra, 5),
      T(C.sand, 6), T(C.houseDome, 6), T(C.house, 6),
      T(C.tile, 7), T(C.tileDark, 7),
      T(C.river, 8),
      T(C.fan, 9), T(C.sail, 9), T(C.papyrus, 9),
    ];
  }
  let best = 0; let bestD = 0.028;
  for (const tg of MAT_TARGETS) {
    const d = (col[0] - tg[0]) ** 2 + (col[1] - tg[1]) ** 2 + (col[2] - tg[2]) ** 2;
    if (d < bestD) { bestD = d; best = tg[3]; }
  }
  matCache.set(col, best);
  return best;
}

// ---------- geometry accumulator ----------
class Geo {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.uv = []; this.mat = []; }
  tri(a, b, c, col, alpha = 1) {
    const ux = b[0] - a[0]; const uy = b[1] - a[1]; const uz = b[2] - a[2];
    const vx = c[0] - a[0]; const vy = c[1] - a[1]; const vz = c[2] - a[2];
    let nx = uy * vz - uz * vy; let ny = uz * vx - ux * vz; let nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const m = matFor(col);
    for (const p of [a, b, c]) {
      this.pos.push(p[0], p[1], p[2]); this.nor.push(nx, ny, nz); this.col.push(col[0], col[1], col[2], alpha);
      this.uv.push((p[0] + p[2]) / 26, (p[1] + p[2]) / 26); this.mat.push(m);
    }
  }
  setUV(idx, u, v) { this.uv[idx * 2] = u; this.uv[idx * 2 + 1] = v; }
  quad(a, b, c, d, col, alpha = 1) { this.tri(a, b, c, col, alpha); this.tri(a, c, d, col, alpha); }
  vtri(a, ca, b, cb, c, cc) {
    const ux = b[0] - a[0]; const uy = b[1] - a[1]; const uz = b[2] - a[2];
    const vx = c[0] - a[0]; const vy = c[1] - a[1]; const vz = c[2] - a[2];
    let nx = uy * vz - uz * vy; let ny = uz * vx - ux * vz; let nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const pts = [[a, ca], [b, cb], [c, cc]];
    for (const [pt, col] of pts) {
      this.pos.push(pt[0], pt[1], pt[2]); this.nor.push(nx, ny, nz); this.col.push(col[0], col[1], col[2], 1);
      this.uv.push(0, 0); this.mat.push(-1);
    }
  }
  add(other, M) {
    const n = other.pos.length / 3;
    for (let i = 0; i < n; i += 1) {
      const p = xform(M, other.pos[i * 3], other.pos[i * 3 + 1], other.pos[i * 3 + 2]);
      const q = xformN(M, other.nor[i * 3], other.nor[i * 3 + 1], other.nor[i * 3 + 2]);
      this.pos.push(p[0], p[1], p[2]); this.nor.push(q[0], q[1], q[2]);
      this.col.push(other.col[i * 4], other.col[i * 4 + 1], other.col[i * 4 + 2], other.col[i * 4 + 3]);
      this.uv.push(other.uv[i * 2], other.uv[i * 2 + 1]); this.mat.push(other.mat[i]);
    }
  }
}
function box(sx, sy, sz, col) {
  const g = new Geo(); const x = sx / 2; const y = sy / 2; const z = sz / 2;
  g.quad([-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z], col);
  g.quad([x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z], col);
  g.quad([x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z], col);
  g.quad([-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z], col);
  g.quad([-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z], col);
  g.quad([-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z], col);
  return g;
}
function cyl(rTop, rBot, h, seg, col, capTop = true) {
  const g = new Geo();
  let cur = 0;
  for (let i = 0; i < seg; i += 1) {
    const a0 = (i / seg) * Math.PI * 2; const a1 = ((i + 1) / seg) * Math.PI * 2;
    const c0 = Math.cos(a0); const s0 = Math.sin(a0); const c1 = Math.cos(a1); const s1 = Math.sin(a1);
    g.quad([rBot * c0, -h / 2, rBot * s0], [rTop * c0, h / 2, rTop * s0], [rTop * c1, h / 2, rTop * s1], [rBot * c1, -h / 2, rBot * s1], col);
    g.tri([0, -h / 2, 0], [rBot * c0, -h / 2, rBot * s0], [rBot * c1, -h / 2, rBot * s1], col);
    if (capTop && rTop > 0.01) g.tri([0, h / 2, 0], [rTop * c1, h / 2, rTop * s1], [rTop * c0, h / 2, rTop * s0], col);
    const u0 = (i / seg) * 2; const u1 = ((i + 1) / seg) * 2; const v0 = -h / 52; const v1 = h / 52;
    const quadUV = [[u0, v0], [u0, v1], [u1, v1], [u0, v0], [u1, v1], [u1, v0]];
    quadUV.forEach(([uu, vv], k) => g.setUV(cur + k, uu, vv));
    cur += (capTop && rTop > 0.01) ? 12 : 9;
  }
  return g;
}
function sph(r, ws, hs, col) {
  const g = new Geo();
  let cur = 0;
  for (let i = 0; i < hs; i += 1) {
    const p0 = (i / hs) * Math.PI; const p1 = ((i + 1) / hs) * Math.PI;
    for (let j = 0; j < ws; j += 1) {
      const t0 = (j / ws) * Math.PI * 2; const t1 = ((j + 1) / ws) * Math.PI * 2;
      const pt = (p, t) => [r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)];
      g.quad(pt(p0, t0), pt(p0, t1), pt(p1, t1), pt(p1, t0), col);
      const u0 = (j / ws) * 2; const u1 = ((j + 1) / ws) * 2;
      const v0 = (i / hs) * (r / 13); const v1 = ((i + 1) / hs) * (r / 13);
      const quadUV = [[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]];
      quadUV.forEach(([uu, vv], k) => g.setUV(cur + k, uu, vv));
      cur += 6;
    }
  }
  return g;
}
function torus(R, tube, rs, ts, col) {
  const g = new Geo();
  let cur = 0;
  for (let i = 0; i < rs; i += 1) {
    const u0 = (i / rs) * Math.PI * 2; const u1 = ((i + 1) / rs) * Math.PI * 2;
    for (let j = 0; j < ts; j += 1) {
      const v0 = (j / ts) * Math.PI * 2; const v1 = ((j + 1) / ts) * Math.PI * 2;
      const pt = (u, v) => [(R + tube * Math.cos(v)) * Math.cos(u), (R + tube * Math.cos(v)) * Math.sin(u), tube * Math.sin(v)];
      g.quad(pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1), col);
      const quadUV = [
        [(i / rs) * 3, j / ts], [((i + 1) / rs) * 3, j / ts], [((i + 1) / rs) * 3, (j + 1) / ts],
        [(i / rs) * 3, j / ts], [((i + 1) / rs) * 3, (j + 1) / ts], [(i / rs) * 3, (j + 1) / ts],
      ];
      quadUV.forEach(([uu, vv], k) => g.setUV(cur + k, uu, vv));
      cur += 6;
    }
  }
  return g;
}
function disc(r, seg, col, alpha = 1) {
  const g = new Geo();
  for (let i = 0; i < seg; i += 1) {
    const a0 = (i / seg) * Math.PI * 2; const a1 = ((i + 1) / seg) * Math.PI * 2;
    g.tri([0, 0, 0], [r * Math.cos(a1), 0, r * Math.sin(a1)], [r * Math.cos(a0), 0, r * Math.sin(a0)], col, alpha);
  }
  // one calm pass of the texture across the whole disc: fan triangles
  // spanning dozens of texture repeats alias into noise otherwise
  for (let i = 0; i < g.pos.length / 3; i += 1) {
    g.setUV(i, g.pos[i * 3] / (2 * r) + 0.5, g.pos[i * 3 + 2] / (2 * r) + 0.5);
  }
  return g;
}
// lathe around the Z axis from a [radius, z] profile — the bamboo hull
function lathe(profile, seg, colA, colB) {
  const g = new Geo();
  for (let s = 0; s < profile.length - 1; s += 1) {
    const [r0, z0] = profile[s]; const [r1, z1] = profile[s + 1];
    const col = s % 2 ? colB : colA;
    for (let i = 0; i < seg; i += 1) {
      const a0 = (i / seg) * Math.PI * 2; const a1 = ((i + 1) / seg) * Math.PI * 2;
      g.quad(
        [r0 * Math.cos(a0), r0 * Math.sin(a0), z0], [r1 * Math.cos(a0), r1 * Math.sin(a0), z1],
        [r1 * Math.cos(a1), r1 * Math.sin(a1), z1], [r0 * Math.cos(a1), r0 * Math.sin(a1), z0], col,
      );
      const baseIdx = (s * seg + i) * 6;
      const u0 = (i / seg) * 2; const u1 = ((i + 1) / seg) * 2;
      const quadUV = [[u0, z0 / 26], [u0, z1 / 26], [u1, z1 / 26], [u0, z0 / 26], [u1, z1 / 26], [u1, z0 / 26]];
      quadUV.forEach(([uu, vv], k) => g.setUV(baseIdx + k, uu, vv));
    }
  }
  return g;
}

// ---------- vegetation & scenery ----------
const trunkGeo = cyl(5, 8, 52, 6, C.trunk);
const canopyGeo = sph(34, 8, 6, C.leafA);
const canopyGeo2 = sph(26, 8, 6, C.leafB);
const coneTreeGeo = cyl(0.5, 30, 95, 7, C.leafC);
function tree(g, x, z, s, v) {
  g.add(trunkGeo, mMul(mTrans(x, 26 * s, z), mScale(s, s, s)));
  if (v > 0.62) {
    g.add(coneTreeGeo, mMul(mTrans(x, 52 * s + 44 * s, z), mScale(s, s, s)));
  } else {
    g.add(canopyGeo, mMul(mTrans(x, (52 + 22) * s, z), mScale(s, s * 0.88, s)));
    g.add(canopyGeo2, mMul(mTrans(x + 16 * s, (52 + 12) * s, z + 8 * s), mScale(s, s, s)));
  }
}
const JUNGLE = ['#699c40', '#5c8f3a', '#77a848', '#4f7d33', '#86b054', '#639544'].map(hex);
function riverCenterAt(z) { return 260 + Math.sin(z * 0.0006) * 520; }
function smoothTree(g, x, z, s, v) {
  const M = mMul(mTrans(x, 0, z), mScale(s, s, s));
  g.add(cyl(5.5, 8, 46, 6, C.trunk), mMul(M, mTrans(0, 23, 0)));
  if (v > 0.66) {
    g.add(cyl(0.5, 34, 60, 7, C.leafC), mMul(M, mTrans(0, 70, 0)));
    g.add(cyl(0.5, 24, 44, 7, C.leafA), mMul(M, mTrans(0, 104, 0)));
  } else {
    g.add(sph(36, 8, 6, C.leafA), mMul(M, mMul(mTrans(0, 68, 0), mScale(1, 0.85, 1))));
    g.add(sph(26, 8, 6, C.leafB), mMul(M, mTrans(20, 56, 8)));
    g.add(sph(22, 7, 5, C.leafB), mMul(M, mTrans(-19, 58, -8)));
  }
}
function palmTree(g, x, z, s, lean) {
  const topX = x + lean * 30 * s; const topY = 92 * s;
  for (let k = 0; k < 3; k += 1) {
    const f = k / 3;
    g.add(cyl(4.4 - k, 5.6 - k, 34, 5, C.trunk), mMul(mTrans(x + lean * 30 * s * f * f, 17 * s + k * 30 * s, z), mRotZ(-lean * 0.22)));
  }
  for (let f = 0; f < 7; f += 1) {
    const a = (f / 7) * Math.PI * 2 + lean;
    g.add(sph(32, 7, 4, C.palmLeaf), mMul(mMul(mTrans(topX, topY, z), mRotY(-a)), mMul(mTrans(30 * s, 2, 0), mMul(mRotZ(0.38), mScale(1, 0.1, 0.16)))));
  }
}
function buildScenery(g, kind, x, z, v) {
  const h = (n) => hash01(v * 977 + n * 131);
  if (kind === 'grove') {
    for (let i = 0; i < 7; i += 1) smoothTree(g, x + (h(i) - 0.5) * 300, z + (h(i + 20) - 0.5) * 200, 1.4 + h(i + 40) * 1.0, h(i + 60));
  } else if (kind === 'palms') {
    for (let i = 0; i < 5; i += 1) palmTree(g, x + (h(i) - 0.5) * 280, z + (h(i + 9) - 0.5) * 180, 0.85 + h(i + 3) * 0.5, (h(i + 5) - 0.5) * 1.6);
  } else if (kind === 'oasis') {
    g.add(disc(95, 12, C.river), mTrans(x - 20, 1.5, z));
    for (let i = 0; i < 4; i += 1) palmTree(g, x + (h(i) - 0.5) * 300, z + (h(i + 9) - 0.5) * 220, 0.9 + h(i + 3) * 0.4, (h(i + 5) - 0.5) * 1.6);
    tree(g, x + 130, z - 60, 1.0, h(31));
  } else if (kind === 'sphinx') {
    g.add(sph(46, 9, 7, C.sand), mMul(mTrans(x, 20, z), mScale(0.72, 0.5, 1.8)));
    g.add(sph(30, 8, 6, C.sand), mMul(mTrans(x - 16, 8, z + 95), mScale(0.3, 0.2, 0.95)));
    g.add(sph(30, 8, 6, C.sand), mMul(mTrans(x + 16, 8, z + 95), mScale(0.3, 0.2, 0.95)));
    g.add(sph(17, 8, 6, C.houseDome), mTrans(x, 52, z - 62));
    g.add(sph(20, 8, 5, C.lapis), mMul(mTrans(x, 66, z - 62), mScale(1.15, 0.45, 1.1)));
  } else if (kind === 'temple') {
    g.add(box(240, 14, 150, C.stoneDark), mTrans(x, 7, z));
    for (let i = 0; i < 6; i += 1) {
      const cxp = x - 100 + (i % 3) * 100; const czp = z + (i < 3 ? -52 : 52);
      g.add(cyl(9, 11, 74, 7, C.houseDome), mTrans(cxp, 51, czp));
    }
    g.add(box(250, 16, 160, C.sand), mTrans(x, 96, z));
    g.add(cyl(2, 13, 120, 4, C.houseDome), mMul(mTrans(x + 165, 60, z - 30), mRotY(Math.PI / 4)));
    g.add(cyl(0.5, 4, 16, 4, C.gold), mMul(mTrans(x + 165, 128, z - 30), mRotY(Math.PI / 4)));
  } else if (kind === 'village') {
    for (let i = 0; i < 5; i += 1) {
      const hx = x + (h(i) - 0.5) * 260; const hz = z + (h(i + 8) - 0.5) * 170; const s = 0.8 + h(i + 4) * 0.5;
      g.add(box(52 * s, 34 * s, 48 * s, C.house), mTrans(hx, 17 * s, hz));
      g.add(sph(27 * s, 8, 5, C.houseDome), mMul(mTrans(hx, 34 * s, hz), mScale(1, 0.62, 1)));
      g.add(box(10, 18, 3, C.dark), mTrans(hx, 9, hz + 25 * s));
    }
    palmTree(g, x + 150, z + 40, 0.9, 0.5);
  } else if (kind === 'ruins') {
    for (let i = 0; i < 4; i += 1) {
      const cxp = x + (h(i) - 0.5) * 240; const czp = z + (h(i + 6) - 0.5) * 140; const hh = 30 + h(i + 2) * 55;
      g.add(cyl(10, 12, hh, 7, C.stone), mTrans(cxp, hh / 2, czp));
      g.add(box(30, 8, 30, C.stone), mTrans(cxp, hh + 4, czp));
    }
    g.add(cyl(10, 12, 80, 7, C.stone), mMul(mTrans(x + 40, 11, z + 90), mRotX(Math.PI / 2)));
  }
}

function buildSauropod(g, x, z, s) {
  // a long-necked giant grazing at the jungle edge (ambient, harmless)
  const M = mMul(mTrans(x, 0, z), mScale(s, s, s));
  const skin = hex('#7a8a6a');
  g.add(sph(42, 9, 7, skin), mMul(M, mMul(mTrans(0, 52, 0), mScale(0.72, 0.62, 1.55))));
  for (const [lx, lz] of [[-20, 38], [20, 38], [-20, -38], [20, -38]]) {
    g.add(cyl(7, 8.5, 42, 6, skin), mMul(M, mTrans(lx, 21, lz)));
  }
  pole(g, [0, 66, 52], [0, 118, 96], 8.5, skin, M);
  g.add(sph(9, 7, 5, skin), mMul(M, mMul(mTrans(0, 122, 102), mScale(0.7, 0.6, 1.3))));
  pole(g, [0, 60, -58], [0, 26, -118], 5, skin, M);
}

// ---------- the craft: an ancient bamboo plane -----------------------
function mBasis(xa, ya, za, o) {
  return new Float32Array([
    xa[0], xa[1], xa[2], 0, ya[0], ya[1], ya[2], 0, za[0], za[1], za[2], 0, o[0], o[1], o[2], 1,
  ]);
}
// a round pole stretched between two local points
function pole(g, a, b, r, col, M) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(d[0], d[1], d[2]) || 1;
  const y = [d[0] / L, d[1] / L, d[2] / L];
  let x = [y[1], -y[0], 0];
  const xl = Math.hypot(x[0], x[1], x[2]);
  x = xl < 0.01 ? [1, 0, 0] : [x[0] / xl, x[1] / xl, x[2] / xl];
  const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const bm = mBasis(x, y, z, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  g.add(cyl(r, r, L, 6, col), M ? mMul(M, bm) : bm);
}
function raftWing(sign) {
  // the wing is a raft of nine bamboo culms lashed with rope, exactly
  // like the blueprint: poles side by side, battens and wraps on top
  const g = new Geo();
  for (let k = 0; k < 9; k += 1) {
    const cz = -16 + k * 4;
    g.add(cyl(3.1, 3.1, 124, 6, k % 2 ? C.deck : C.tanBamboo), mMul(mTrans(sign * 62, 0, cz), mRotZ(Math.PI / 2)));
    for (const rx of [30, 94]) {
      g.add(cyl(3.5, 3.5, 2.6, 6, C.tanBambooDark), mMul(mTrans(sign * rx, 0, cz), mRotZ(Math.PI / 2)));
    }
  }
  for (const bx of [40, 88]) {
    g.add(cyl(2, 2, 40, 5, C.tanBambooDark), mMul(mTrans(sign * bx, 3.6, 0), mRotX(Math.PI / 2)));
    const wrap = torus(11.5, 1.4, 10, 5, C.rope);
    g.add(wrap, mMul(mTrans(sign * bx, 0, 0), mMul(mRotY(Math.PI / 2), mScale(1, 0.32, 1))));
  }
  return g;
}
const raftGeoR = raftWing(1);
const raftGeoL = raftWing(-1);
function buildDragonOrnament(g, base) {
  // the carved wooden dragon riding on the nose, as in the blueprint
  const dg = mMul(base, mTrans(0, 14.5, 38));
  g.add(sph(5.5, 8, 6, C.carve), mMul(dg, mMul(mTrans(0, 0, -2), mScale(0.55, 0.5, 1.25))));
  g.add(sph(4.2, 7, 5, C.carve), mMul(dg, mTrans(0, 1.5, 6)));
  g.add(cyl(0.4, 1.8, 5.5, 5, C.carveDark), mMul(dg, mMul(mTrans(0, -0.5, 11), mRotX(Math.PI / 2))));
  for (const sx of [-1, 1]) {
    g.add(cyl(0.2, 0.9, 4.5, 4, C.gold), mMul(dg, mMul(mTrans(sx * 2.6, 5, 4), mMul(mRotX(-0.6), mRotZ(sx * 0.3)))));
    g.add(sph(1.1, 5, 4, C.dark), mMul(dg, mTrans(sx * 3.4, 2.2, 7.5)));
  }
  g.add(torus(4.6, 1.5, 8, 6, C.carve), mMul(dg, mTrans(0, 1, -10)));
  for (const sx of [-1, 1]) {
    g.add(box(1.6, 11, 24, C.carve), mMul(base, mTrans(sx * 13.8, -1, 38)));
    g.add(box(1.2, 7, 16, C.carveDark), mMul(base, mTrans(sx * 14.6, -1, 38)));
  }
}
function buildCraft(g, state, time) {
  const pos = [state.x, state.alt, state.distance + 46];
  const base = mMul(mTrans(pos[0], pos[1], pos[2]), mMul(mRotZ(state.bank * 0.55), mRotX(-state.pitchVis * 0.3)));
  // fuselage: one great bamboo culm, lathed, with darker node rings
  const fusGeo = lathe(
    [[0.8, 64], [5, 56], [9.5, 44], [13, 30], [14.5, 12], [15, -4], [13.5, -20], [10.5, -36], [6.5, -50], [2.2, -62]],
    11, hex('#9db85e'), hex('#8cab52'),
  );
  g.add(fusGeo, base);
  const nodeRing = (r, z) => cyl(r, r, 3, 10, C.bambooDark);
  for (const [r, z] of [[10.4, 44], [13.9, 30], [15.4, 12], [15.9, -4], [14.4, -20], [11.4, -36]]) {
    g.add(nodeRing(r, z), mMul(base, mMul(mTrans(0, 0, z), mRotX(Math.PI / 2))));
  }
  // rope lashings wound around the hull
  for (const [r, z] of [[15.6, 24], [15.6, 20.5], [12.6, -30], [12.6, -33.5]]) {
    g.add(torus(r, 1.5, 12, 6, C.rope), mMul(base, mTrans(0, 0, z)));
  }
  buildDragonOrnament(g, base);
  // the nose propeller: four bamboo blades in an X, spinning with speed
  const spin = time * (9 + state.speed * 0.14) * (state.boosting ? 1.5 : 1);
  g.add(cyl(3.5, 3.5, 7, 8, C.keel), mMul(base, mMul(mTrans(0, 0, 68), mRotX(Math.PI / 2))));
  g.add(cyl(0.5, 3.5, 8, 8, C.carve), mMul(base, mMul(mTrans(0, 0, 74), mRotX(Math.PI / 2))));
  for (let k = 0; k < 4; k += 1) {
    const a = spin + (k * Math.PI) / 2 + Math.PI / 4;
    const bladeM = mMul(base, mMul(mTrans(0, 0, 69), mRotZ(a)));
    g.add(box(4.2, 32, 1.7, C.tanBamboo), mMul(bladeM, mTrans(0, 17, 0)));
    g.add(box(4.2, 7, 1.8, C.tanBambooDark), mMul(bladeM, mTrans(0, 30.5, 0)));
  }
  // the pagoda cabin: wooden walls, dark windows, two green tile roofs
  g.add(box(17, 2, 30, C.deck), mMul(base, mTrans(0, 12, -6)));
  g.add(box(20, 14, 18, C.keel), mMul(base, mTrans(0, 19, -6)));
  g.add(box(21, 7, 11, C.dark), mMul(base, mTrans(0, 20, -6)));
  g.add(box(11, 7, 19, C.dark), mMul(base, mTrans(0, 20, -6)));
  g.add(cyl(2, 17.5, 8, 4, C.tile), mMul(base, mMul(mTrans(0, 29.5, -6), mMul(mRotY(Math.PI / 4), mScale(1.18, 1, 1.18)))));
  g.add(cyl(6.5, 7.5, 3, 8, C.keel), mMul(base, mTrans(0, 25.5, -6)));
  g.add(cyl(1.2, 10.5, 6.5, 4, C.tileDark), mMul(base, mMul(mTrans(0, 36, -6), mMul(mRotY(Math.PI / 4), mScale(1.18, 1, 1.18)))));
  g.add(cyl(0.8, 0.8, 6, 5, C.keel), mMul(base, mTrans(0, 41, -6)));
  g.add(sph(2.2, 6, 5, C.gold), mMul(base, mTrans(0, 45, -6)));
  // the pilot in the open cockpit ahead of the pagoda
  g.add(sph(7.5, 8, 6, C.skin), mMul(base, mTrans(0, 14, 8)));
  g.add(cyl(8.3, 9.3, 5.5, 8, C.gold), mMul(base, mTrans(0, 18, 8)));
  // raft wings of lashed bamboo culms, fixed with a slight dihedral
  g.add(raftGeoR, mMul(base, mMul(mTrans(10, 1, 4), mRotZ(0.035))));
  g.add(raftGeoL, mMul(base, mMul(mTrans(-10, 1, 4), mRotZ(-0.035))));
  for (const sign of [-1, 1]) pole(g, [sign * 6, -8, 8], [sign * 44, -1, 4], 1.8, C.tanBambooDark, base);
  // the bamboo cannon slung under the nose
  g.add(cyl(3.4, 4, 26, 7, C.bambooDark), mMul(base, mMul(mTrans(0, -10, 50), mRotX(Math.PI / 2))));
  g.add(cyl(4.4, 4.4, 3, 7, C.tanBambooDark), mMul(base, mMul(mTrans(0, -10, 62), mRotX(Math.PI / 2))));
  if (state.firing) {
    g.add(cyl(0.5, 10, 28, 6, C.flame), mMul(base, mMul(mTrans(0, -10, 78), mRotX(Math.PI / 2))));
    g.add(sph(6.5, 7, 5, C.goldPale), mMul(base, mTrans(0, -10, 66)));
  }
  // landing gear: spoked wheels on bamboo legs, plus a tail wheel
  for (const sign of [-1, 1]) {
    pole(g, [sign * 7, -6, 18], [sign * 17, -19, 16], 2.4, C.tanBambooDark, base);
    pole(g, [sign * 7, -6, 6], [sign * 17, -19, 16], 2.4, C.tanBambooDark, base);
    g.add(torus(9, 3.4, 9, 12, C.carveDark), mMul(base, mMul(mTrans(sign * 17, -21, 16), mRotY(Math.PI / 2))));
    g.add(cyl(4.6, 4.6, 3.4, 8, C.tanBamboo), mMul(base, mMul(mTrans(sign * 17, -21, 16), mRotZ(Math.PI / 2))));
  }
  pole(g, [0, -2, -54], [0, -8, -58], 1.8, C.tanBambooDark, base);
  g.add(torus(5, 2.2, 8, 10, C.carveDark), mMul(base, mMul(mTrans(0, -10, -58), mRotY(Math.PI / 2))));
  // tail: a small raft stabiliser and the great bamboo fan fin
  for (let k = 0; k < 5; k += 1) {
    g.add(cyl(2.2, 2.2, 62, 5, k % 2 ? C.deck : C.tanBamboo), mMul(base, mMul(mTrans(0, 4, -56 + (k - 2) * 3.6), mRotZ(Math.PI / 2))));
  }
  const fan = new Geo();
  const B0 = [0, 3, -48], L1 = [0, 18, -58], L2 = [0, 30, -68], TP = [0, 36, -80];
  const R1 = [0, 30, -90], R2 = [0, 18, -94], B1 = [0, 3, -92], CC = [0, 10, -72];
  const rim = [B0, L1, L2, TP, R1, R2, B1];
  for (let k = 0; k < rim.length - 1; k += 1) {
    fan.tri(CC, rim[k], rim[k + 1], C.fan);
    fan.tri(CC, rim[k + 1], rim[k], C.fan);
  }
  g.add(fan, base);
  for (let k = 0; k < rim.length - 1; k += 1) pole(g, rim[k], rim[k + 1], 1.7, C.tanBambooDark, base);
  pole(g, B0, TP, 1.4, C.tanBambooDark, base);
  pole(g, B0, R1, 1.4, C.tanBambooDark, base);
}

// ---------- the ancient flock: three brick-built bird types ----------
const BIRD_STYLE = [
  { body: C.ptero, wing: C.pteroWing, head: C.ptero, scale: 1.7 },
  { body: C.terrorBody, wing: C.terrorBody, head: C.terrorHead, scale: 1.4 },
  { body: C.archa, wing: C.archaDark, head: C.archa, scale: 1.2 },
  { body: hex('#3f7a72'), wing: hex('#dcebc8'), head: hex('#2c5a54'), scale: 1.1 },
];
function buildBird(g, bird, time) {
  const P = BIRD_STYLE[bird.type];
  if (bird.type === 3) {
    // a giant prehistoric dragonfly: fast, fragile, four glassy wings
    const base = mMul(mTrans(bird.x, bird.alt, bird.z), mMul(mRotY(Math.PI), mScale(P.scale, P.scale, P.scale)));
    g.add(cyl(2.4, 3.6, 36, 6, P.body), mMul(base, mRotX(Math.PI / 2)));
    g.add(sph(5, 7, 5, P.head), mMul(base, mTrans(0, 1, 20)));
    g.add(sph(2.6, 6, 4, C.gold), mMul(base, mTrans(3, 2.5, 22)));
    g.add(sph(2.6, 6, 4, C.gold), mMul(base, mTrans(-3, 2.5, 22)));
    const flapF = Math.sin(time * 34 + bird.phase * 5) * 0.5;
    for (const sx of [-1, 1]) for (const wz of [8, -4]) {
      g.add(sph(16, 6, 4, P.wing), mMul(base, mMul(mTrans(sx * 3, 3.5, wz), mMul(mRotZ(sx * flapF), mMul(mTrans(sx * 15, 0, 0), mScale(1, 0.08, 0.3))))));
    }
    return;
  }
  const flap = Math.sin(time * 6 + bird.phase * 3) * 0.55;
  const base = mMul(mTrans(bird.x, bird.alt, bird.z), mMul(mRotY(Math.PI), mScale(P.scale, P.scale, P.scale)));
  g.add(sph(13, 9, 7, P.body), mMul(base, mScale(0.75, 0.7, 1.8)));
  g.add(sph(8.5, 8, 6, P.head), mMul(base, mTrans(0, 3, 30)));
  g.add(cyl(0.5, 4.6, 24, 5, C.beak), mMul(base, mMul(mTrans(0, 1, 48), mRotX(Math.PI / 2))));
  if (bird.type === 0) g.add(cyl(0.4, 3, 13, 5, C.crest), mMul(base, mMul(mTrans(0, 12, 24), mRotX(-0.5))));
  const wingGeo = sph(30, 8, 5, P.wing);
  g.add(wingGeo, mMul(base, mMul(mTrans(10, 4, 2), mMul(mRotZ(flap), mMul(mTrans(40, 0, 0), mScale(1.45, 0.09, 0.38))))));
  g.add(wingGeo, mMul(base, mMul(mTrans(-10, 4, 2), mMul(mRotZ(-flap), mMul(mTrans(-40, 0, 0), mScale(1.45, 0.09, 0.38))))));
  if (bird.type === 2) {
    for (let k = -1; k <= 1; k += 1) {
      g.add(box(7, 1.6, 42, C.archa), mMul(base, mMul(mTrans(k * 7, 0, -44), mRotY(k * 0.18))));
    }
  } else {
    g.add(sph(13, 7, 5, P.wing), mMul(base, mMul(mTrans(0, 1, -30), mScale(0.95, 0.12, 0.55))));
  }
}

// ---------- WebGL plumbing ----------
const VS = `
attribute vec3 aPos; attribute vec3 aNor; attribute vec4 aCol;
attribute vec2 aUv; attribute float aMat;
uniform mat4 uMVP; uniform float uFlat;
varying vec4 vCol; varying float vLight; varying float vDist;
varying vec2 vUv; varying float vMat;
uniform float uSky;
void main() {
  vUv = aUv; vMat = aMat;
  if (uSky > 0.5) {
    gl_Position = vec4(aPos.xy, 0.9999, 1.0);
    vLight = 1.0; vCol = aCol; vDist = 0.0;
    return;
  }
  vec4 mv = uMVP * vec4(aPos, 1.0);
  gl_Position = mv;
  vec3 L = normalize(vec3(0.35, 0.8, 0.45));
  float d = clamp((dot(normalize(aNor), L) + 0.3) / 1.3, 0.0, 1.0);
  vLight = uFlat > 0.5 ? 1.0 : 0.55 + 0.45 * d;
  vCol = aCol;
  vDist = length(aPos - uCam);
}`;
const FS = `
precision mediump float;
uniform vec3 uFogColor; uniform float uFog;
uniform sampler2D uTex;
varying vec4 vCol; varying float vLight; varying float vDist;
varying vec2 vUv; varying float vMat;
void main() {
  vec3 tex = vec3(1.0);
  if (vMat > -0.5) {
    float mi = floor(vMat + 0.5);
    vec2 off = vec2(mod(mi, 4.0), floor(mi / 4.0)) * 0.25;
    tex = texture2D(uTex, off + fract(vUv) * 0.25).rgb;
  }
  vec3 c = vCol.rgb * tex * vLight;
  float f = uFog > 0.5 ? smoothstep(900.0, 6000.0, vDist) : 0.0;
  gl_FragColor = vec4(mix(c, uFogColor, f), vCol.a);
}`;
const VS2 = VS.replace('void main() {', 'uniform vec3 uCam;\nvoid main() {');

function buildAtlasTexture(gl) {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 1024;
  const ctx = cv.getContext('2d');
  let seed = 1234567;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const tile = (idx, painter) => {
    const ox = (idx % 4) * 256; const oy = Math.floor(idx / 4) * 256;
    ctx.save(); ctx.translate(ox, oy);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 256, 256);
    painter();
    ctx.restore();
  };
  const wrapped = (fn) => { for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) fn(dx, dy); };
  const speck = (n, aMax, dark) => {
    for (let i = 0; i < n; i += 1) {
      const x = rnd() * 256; const y = rnd() * 256; const r = 0.6 + rnd() * 1.8;
      ctx.fillStyle = dark ? `rgba(60,50,35,${(rnd() * aMax).toFixed(3)})` : `rgba(255,255,250,${(rnd() * aMax).toFixed(3)})`;
      wrapped((dx, dy) => { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.fill(); });
    }
  };
  const bambooPaint = () => {
    for (let i = 0; i < 110; i += 1) {
      const x = rnd() * 256;
      ctx.fillStyle = `rgba(96,84,52,${(0.04 + rnd() * 0.09).toFixed(3)})`;
      ctx.fillRect(x, 0, 0.8 + rnd() * 2.2, 256);
      if (x < 8) ctx.fillRect(x + 256, 0, 2, 256);
      if (x > 248) ctx.fillRect(x - 256, 0, 2, 256);
    }
    for (let i = 0; i < 26; i += 1) {
      const x = rnd() * 256;
      ctx.fillStyle = `rgba(255,252,235,${(0.05 + rnd() * 0.06).toFixed(3)})`;
      ctx.fillRect(x, 0, 1 + rnd() * 2, 256);
    }
    const ny = rnd() * 256;
    const grad = ctx.createLinearGradient(0, ny - 9, 0, ny + 9);
    grad.addColorStop(0, 'rgba(70,58,34,0)');
    grad.addColorStop(0.5, 'rgba(70,58,34,0.38)');
    grad.addColorStop(1, 'rgba(70,58,34,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, ny - 9, 256, 18); ctx.fillRect(0, ny - 9 + 256, 256, 18); ctx.fillRect(0, ny - 9 - 256, 256, 18);
    speck(160, 0.05, true);
  };
  tile(0, () => speck(420, 0.045, true));
  tile(1, bambooPaint);
  tile(2, bambooPaint);
  tile(3, () => {
    for (let i = 0; i < 64; i += 1) {
      const x0 = rnd() * 256; const wob = 2 + rnd() * 5; const ph = rnd() * 7;
      ctx.strokeStyle = `rgba(74,50,26,${(0.06 + rnd() * 0.1).toFixed(3)})`;
      ctx.lineWidth = 0.8 + rnd() * 1.8;
      ctx.beginPath();
      for (let y = 0; y <= 256; y += 16) {
        const x = x0 + Math.sin(y / 256 * 6.28 + ph) * wob;
        if (y === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 3; i += 1) {
      const x = rnd() * 256; const y = rnd() * 256;
      wrapped((dx, dy) => {
        ctx.fillStyle = 'rgba(60,38,18,0.20)';
        ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 3.5, 5.5, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(60,38,18,0.14)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 7, 10, 0, 0, 7); ctx.stroke();
      });
    }
    speck(200, 0.05, true);
  });
  tile(4, () => {
    for (let i = 0; i < 300; i += 1) {
      const x = rnd() * 256; const y = rnd() * 256; const r = 5 + rnd() * 22;
      ctx.fillStyle = rnd() > 0.24 ? `rgba(38,66,26,${(0.04 + rnd() * 0.09).toFixed(3)})` : `rgba(255,255,238,${(0.03 + rnd() * 0.05).toFixed(3)})`;
      wrapped((dx, dy) => { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.fill(); });
    }
  });
  tile(5, () => {
    speck(950, 0.06, true); speck(300, 0.05, false);
    for (let i = 0; i < 5; i += 1) {
      let x = rnd() * 256; let y = rnd() * 256;
      ctx.strokeStyle = 'rgba(58,52,42,0.28)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 6; k += 1) { x += (rnd() - 0.5) * 44; y += rnd() * 30; ctx.lineTo(x, y); }
      ctx.stroke();
    }
  });
  tile(6, () => { speck(1500, 0.055, true); speck(700, 0.05, false); });
  tile(7, () => {
    for (let row = 0; row < 6; row += 1) {
      const y = row * 42.7;
      ctx.fillStyle = `rgba(30,48,30,${(0.05 + rnd() * 0.05).toFixed(3)})`;
      ctx.fillRect(0, y, 256, 42.7);
      ctx.fillStyle = 'rgba(34,52,34,0.42)'; ctx.fillRect(0, y + 39, 256, 3.7);
      ctx.fillStyle = 'rgba(255,255,255,0.30)'; ctx.fillRect(0, y, 256, 2.2);
      for (let sx = (row % 2) * 26; sx < 256; sx += 52) {
        ctx.fillStyle = 'rgba(34,52,34,0.25)'; ctx.fillRect(sx, y, 2, 42.7);
      }
    }
  });
  tile(8, () => {
    for (let y = 6; y < 256; y += 17) {
      for (const [col, lw, off] of [['rgba(255,255,255,0.08)', 3, 0], ['rgba(28,66,86,0.06)', 4, 7]]) {
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        ctx.beginPath();
        for (let x = 0; x <= 256; x += 16) {
          const yy = y + off + Math.sin((x / 256) * 25.13) * 2.4;
          if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
    }
    speck(120, 0.04, false);
  });
  tile(9, () => {
    for (let x = 0; x <= 256; x += 16) {
      ctx.fillStyle = 'rgba(122,100,58,0.13)'; ctx.fillRect(x, 0, 5, 256);
      ctx.fillStyle = 'rgba(122,100,58,0.10)'; ctx.fillRect(0, x, 256, 5);
    }
    speck(240, 0.05, true);
  });
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  // no mipmaps on purpose: with a fract()-addressed atlas, coarse mips
  // bleed neighbouring tiles into each other (the sun picked up stripes
  // that way). Plain LINEAR sampling keeps every tile exact.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return tex;
}

export function createWorld3D(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true });
  if (!gl) return null;
  function shader(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS2));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  } catch { return null; }
  gl.useProgram(prog);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  const aNor = gl.getAttribLocation(prog, 'aNor');
  const aCol = gl.getAttribLocation(prog, 'aCol');
  const aUv = gl.getAttribLocation(prog, 'aUv');
  const aMat = gl.getAttribLocation(prog, 'aMat');
  const uTex = gl.getUniformLocation(prog, 'uTex');
  const atlasTex = buildAtlasTexture(gl);
  gl.uniform1i(uTex, 0);
  const uMVP = gl.getUniformLocation(prog, 'uMVP');
  const uFlat = gl.getUniformLocation(prog, 'uFlat');
  const uFog = gl.getUniformLocation(prog, 'uFog');
  const uCam = gl.getUniformLocation(prog, 'uCam');
  const uFogColor = gl.getUniformLocation(prog, 'uFogColor');
  const uSky = gl.getUniformLocation(prog, 'uSky');
  const bufPos = gl.createBuffer(); const bufNor = gl.createBuffer(); const bufCol = gl.createBuffer();
  const bufUv = gl.createBuffer();
  const CAP = 3 * 900000;
  const arrPos = new Float32Array(CAP); const arrNor = new Float32Array(CAP); const arrCol = new Float32Array(CAP / 3 * 4);
  const arrUv = new Float32Array(CAP);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.85, 0.89, 0.64, 1);

  function upload(geo) {
    const n = Math.min(geo.pos.length / 3, CAP / 3);
    arrPos.set(geo.pos); arrNor.set(geo.nor); arrCol.set(geo.col);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufPos); gl.bufferData(gl.ARRAY_BUFFER, arrPos.subarray(0, n * 3), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(aPos);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufNor); gl.bufferData(gl.ARRAY_BUFFER, arrNor.subarray(0, n * 3), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(aNor, 3, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(aNor);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufCol); gl.bufferData(gl.ARRAY_BUFFER, arrCol.subarray(0, n * 4), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(aCol);
    for (let i = 0; i < n; i += 1) {
      arrUv[i * 3] = geo.uv[i * 2]; arrUv[i * 3 + 1] = geo.uv[i * 2 + 1]; arrUv[i * 3 + 2] = geo.mat[i];
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, bufUv); gl.bufferData(gl.ARRAY_BUFFER, arrUv.subarray(0, n * 3), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 12, 0); gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aMat, 1, gl.FLOAT, false, 12, 8); gl.enableVertexAttribArray(aMat);
    gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    return n;
  }

  function draw(state, course, time) {
    const sway = Math.sin(time * 0.7) * 6;
    const camBack = 150 + Math.max(0, state.speed - 138) * 0.14;
    const camZ = state.distance - camBack;
    const eye = [
      state.x - 64 - state.bank * 95 + sway,
      state.alt + 30 + Math.sin(time * 0.9) * 3.5 + (state.firing ? Math.sin(time * 43) * 1.1 : 0),
      camZ,
    ];
    const view = mMul(mRotZ(state.bank * 0.22), mLookAt(eye, [state.x, state.alt - 6, state.distance + 340], [0, 1, 0]));
    const fov = 62 + (state.boosting ? 6 : 0) + Math.max(0, state.speed - 150) * 0.03;
    const mvp = mMul(mScale(-1, 1, 1), mMul(mPersp(fov, W / H, 1, 9500), view));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(uMVP, false, mvp);
    gl.uniform3f(uCam, eye[0], eye[1], eye[2]);
    gl.uniform3f(uFogColor, 0.85, 0.89, 0.64);

    // --- sky: a screen-space gradient that always covers the frame ---
    const skyGeo = new Geo();
    const stops = [
      [1.0, '#79a9cf'], [0.35, '#9dc0d8'], [0.1, '#dcebc8'], [0.02, '#ecd9ac'], [-0.25, '#f2cd96'], [-1.0, '#f0c48d'],
    ].map(([y, c]) => [y, hex(c)]);
    for (let b = 0; b < stops.length - 1; b += 1) {
      const [y0, c0] = stops[b]; const [y1, c1] = stops[b + 1];
      skyGeo.vtri([-1, y0, 0], c0, [1, y0, 0], c0, [1, y1, 0], c1);
      skyGeo.vtri([-1, y0, 0], c0, [1, y1, 0], c1, [-1, y1, 0], c1);
    }
    gl.uniform1f(uSky, 1); gl.uniform1f(uFlat, 1); gl.uniform1f(uFog, 0);
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES, 0, upload(skyGeo));
    gl.uniform1f(uSky, 0);
    // --- sun and glow in world space (flat colour, no fog) ---
    const flat = new Geo();
    const SZ = camZ + 8600; const SX = state.x;
    flat.add(disc(430, 20, C.goldPale), mMul(mTrans(SX + 2500, 1250, SZ - 10), mRotX(Math.PI / 2)));
    flat.add(disc(680, 20, C.goldPale, 0.3), mMul(mTrans(SX + 2500, 1250, SZ - 20), mRotX(Math.PI / 2)));
    gl.drawArrays(gl.TRIANGLES, 0, upload(flat));
    gl.depthMask(true);

    // --- opaque world ---
    const g = new Geo();
    // jungle floor: smooth patchwork clearings on a 300-unit grid
    const zStart = Math.floor((camZ - 200) / 300) * 300;
    for (let gz = zStart; gz < camZ + 7000; gz += 300) {
      for (let gx = -6800; gx < 6800; gx += 300) {
        const col = JUNGLE[Math.floor(hash01(gx * 0.37 + gz * 1.13) * JUNGLE.length)];
        g.quad([gx, 0, gz], [gx, 0, gz + 300], [gx + 300, 0, gz + 300], [gx + 300, 0, gz], col);
      }
    }
    // the Amazon: a wide, winding river ribbon
    for (let rz = zStart; rz < camZ + 6900; rz += 150) {
      const cxr = riverCenterAt(rz); const cxr2 = riverCenterAt(rz + 150);
      g.quad([cxr - 95, 1.2, rz], [cxr2 - 95, 1.2, rz + 150], [cxr2 + 95, 1.2, rz + 150], [cxr + 95, 1.2, rz], C.river);
    }
    // dense jungle: brick trees scattered over the whole forest floor,
    // kept out of the river, the flight corridor and the runway strip
    for (let gz = zStart; gz < camZ + 3300; gz += 300) {
      for (let gx = -2100; gx < 2100; gx += 300) {
        const n = 2 + Math.floor(hash01(gx * 1.7 + gz * 0.31) * 3);
        for (let k = 0; k < n; k += 1) {
          const tx = gx + hash01(gx * 3.1 + gz * 1.3 + k * 17) * 300;
          const tz = gz + hash01(gx * 0.7 + gz * 2.9 + k * 29) * 300;
          if (Math.abs(tx) < 150) continue;
          if (Math.abs(tx - riverCenterAt(tz)) < 215) continue;
          if (tz > course.runwayZ - 1750 && tz < course.runwayZ + 450 && Math.abs(tx) < 300) continue;
          const giant = hash01(gx * 9.1 + gz * 7.7 + k * 3) < 0.14;
          const s = giant ? 3.2 + hash01(k * 13 + gz) * 1.1 : 1.5 + hash01(k * 7 + gz) * 1.3;
          smoothTree(g, tx, tz, s, hash01(gx * 5 + gz * 3 + k * 41));
        }
      }
    }
    // distant tree-covered hills on both sides
    for (let hz = zStart + 1600; hz < camZ + 7200; hz += 950) {
      for (const side of [-1, 1]) {
        const hx = side * (3300 + hash01(hz * 0.71 + side) * 1100); const hr = 400 + hash01(hz * 1.3) * 260;
        g.add(cyl(30, hr, 170 + hash01(hz * 0.3) * 120, 8, side < 0 ? C.hill : C.hillFar), mTrans(hx, 80, hz + hash01(hz) * 300));
      }
    }
    // scenery sites along the course
    const firstIdx = Math.floor(state.distance / 300);
    for (let i = firstIdx - 1; i <= firstIdx + 21; i += 1) {
      const sc = sceneryAt(i);
      buildScenery(g, sc.kind, sc.side * sc.off, i * 300 + 150, sc.v);
      if (i % 4 === 1 && Math.abs(i * 300 + 150 - course.runwayZ) > 1300) {
        buildSauropod(g, -sc.side * (sc.off + 300), i * 300 + 330, 0.85 + sc.v * 0.5);
      }
      // a couple of lone trees between sites
      smoothTree(g, -sc.side * (sc.off * 0.55 + 130), i * 300 + 60, 1.3 + sc.v * 0.8, sc.v * 3.1);
      smoothTree(g, sc.side * (sc.off + 260), i * 300 + 250, 1.25 + sc.v * 0.8, sc.v * 5.7);
    }
    // the Strip of Kings
    const rz2 = course.runwayZ;
    if (rz2 - camZ < 7200 && rz2 - camZ > -2600) {
      g.add(box(150, 7, 1750, C.stone), mTrans(0, 3.5, rz2 - 700));
      g.add(box(156, 3, 1750, C.stoneDark), mTrans(0, 1, rz2 - 700));
      for (let tz = rz2 - 1500; tz < rz2 + 120; tz += 190) {
        for (const side of [-1, 1]) {
          g.add(cyl(2.4, 3.2, 34, 5, C.trunk), mTrans(side * 92, 17, tz));
          g.add(cyl(0.4, 6.5, 17, 6, C.flame), mTrans(side * 92, 42, tz));
        }
      }
      for (const side of [-1, 1]) {
        g.add(cyl(3, 17, 190, 4, C.houseDome), mMul(mTrans(side * 120, 95, rz2 + 130), mRotY(Math.PI / 4)));
        g.add(cyl(0.5, 5, 22, 4, C.gold), mMul(mTrans(side * 120, 201, rz2 + 130), mRotY(Math.PI / 4)));
      }
    }
    // sun gates and scarabs
    const nextRing = course.rings.find((r) => !r.passed);
    for (const ring of course.rings) {
      if (ring.passed || ring.z - camZ < -200 || ring.z - camZ > 7000) continue;
      const isNext = ring === nextRing;
      const pulse = isNext ? 1 + Math.sin(time * 4) * 0.02 : 1;
      const col = ring.hit ? C.gateHit : C.gate;
      g.add(torus(86 * pulse, 7.5, 22, 9, col), mTrans(ring.x, ring.alt, ring.z));
      g.add(torus(68 * pulse, 2.6, 22, 6, C.gateInner), mTrans(ring.x, ring.alt, ring.z));
      g.add(sph(10, 8, 6, C.gateInner), mTrans(ring.x, ring.alt + 104 * pulse, ring.z));
      for (let k = 0; k < 8; k += 1) {
        const a = (k / 8) * Math.PI * 2 + time * 0.35;
        g.add(box(5, 20, 5, col), mMul(mTrans(ring.x + Math.cos(a) * 104 * pulse, ring.alt + Math.sin(a) * 104 * pulse, ring.z), mRotZ(a)));
      }
    }
    for (const cell of course.cells) {
      if (cell.taken || cell.z - camZ < -200 || cell.z - camZ > 7000) continue;
      const bob = Math.sin(time * 3 + cell.z) * 5;
      g.add(sph(13, 9, 7, C.gold), mMul(mTrans(cell.x, cell.alt + bob, cell.z), mScale(1, 1.15, 1)));
      g.add(sph(6, 7, 5, C.terra), mTrans(cell.x, cell.alt + bob + 13, cell.z));
      g.add(sph(5.5, 7, 5, C.goldPale), mTrans(cell.x, cell.alt + bob + 34, cell.z));
    }
    // clouds: soft clusters of flattened spheres
    for (let i = 0; i < 7; i += 1) {
      const cz = camZ + 1700 + hash01(i * 77) * 4800;
      const cxp = (hash01(i * 31) - 0.5) * 3600; const cyp = 1680 + hash01(i * 43) * 480;
      const drift = ((time * (6 + i)) % 700) - 350;
      g.add(sph(135, 8, 5, C.cloud), mMul(mTrans(cxp + drift, cyp, cz), mScale(1.6, 0.34, 1)));
      g.add(sph(95, 8, 5, C.cloud), mMul(mTrans(cxp + drift - 125, cyp - 10, cz + 30), mScale(1.6, 0.32, 1)));
      g.add(sph(100, 8, 5, C.cloud), mMul(mTrans(cxp + drift + 130, cyp - 7, cz - 20), mScale(1.6, 0.32, 1)));
    }
    for (const bird of course.birds || []) {
      if (bird.dead || bird.passed || bird.z - camZ < -200 || bird.z - camZ > 7000) continue;
      buildBird(g, bird, time);
    }
    for (const b of course.bullets || []) {
      g.add(box(3.6, 3.6, 44, C.bullet), mTrans(b.x, b.alt, b.z));
      g.add(box(1.8, 1.8, 54, C.gateInner), mTrans(b.x, b.alt, b.z));
    }
    buildCraft(g, state, time);
    gl.uniform1f(uFlat, 0); gl.uniform1f(uFog, 1);
    gl.drawArrays(gl.TRIANGLES, 0, upload(g));

    // --- transparent pass: dust devils ---
    const t = new Geo();
    const storms = course.clouds.filter((c) => !c.passed && c.z - camZ > -200 && c.z - camZ < 7000).sort((a, b) => b.z - a.z);
    for (const c of storms) {
      for (let i = 0; i < 6; i += 1) {
        const f = i / 5;
        const rr = 34 + f * 66; const yy = c.alt - 120 + f * 250;
        const sway = Math.sin(time * 2.6 + f * 2.2 + c.z) * 16 * (0.4 + f);
        t.add(disc(rr, 11, C.storm, 0.16 + f * 0.1), mTrans(c.x + sway, yy, c.z));
      }
      t.add(disc(80, 11, C.storm, 0.2), mTrans(c.x, c.alt - 128, c.z));
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES, 0, upload(t));
    gl.depthMask(true); gl.disable(gl.BLEND);
  }

  return { draw };
}
