// Interior fit-out, furniture, joinery, fittings and decor.
import * as THREE from 'three';
import { G, GC, U, UC } from './house.js';
import { roundedRectShape } from './kit.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
const D2R = PI / 180;

function mulberry32(a) { let s = a >>> 0; return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------------- generic helpers ----------------

function orient(x, z, rot) {
  const c = Math.cos(rot), s = Math.sin(rot);
  const swap = Math.abs(s) > 0.7;
  return {
    rot, swap, c, s,
    p: (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c],
    rotLocal: (extra = 0) => rot + extra
  };
}

function put(kit, g, mat, O, lx, y, lz, w, h, d, opts = {}) {
  const [x, z] = O.p(lx, lz);
  const ww = O.swap ? d : w, dd = O.swap ? w : d;
  if (opts.soft) kit.softBox(g, mat, x, y, z, ww, h, dd, { r: opts.r ?? Math.min(ww, dd) * 0.16, bevel: opts.bevel ?? 0.025, rot: opts.rot || [0, O.rot, 0] });
  else kit.box(g, mat, x, y, z, ww, h, dd, { rot: opts.rot || [0, O.rot, 0] });
}

function addRug(kit, g, mat, x0, x1, z0, z1, fy, borderMat) {
  if (borderMat) kit.floor(g, borderMat, x0 - 0.07, x1 + 0.07, z0 - 0.07, z1 + 0.07, fy + 0.02, { uv: 'unit' });
  kit.floor(g, mat, x0, x1, z0, z1, fy + 0.026, { uv: 'unit' });
}

function wavyCurtain(kit, g, mat, cx, cy, cz, w, h, rotY = 0, folds = 5, amp = 0.065) {
  const segs = 16, rows = 2;
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = (t - 0.5) * w;
      const y = (v - 0.5) * h;
      const z = amp * Math.sin(t * folds * Math.PI * 2);
      pos.push(x, y, z);
      uv.push(t, v);
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < segs; i++) {
    const a = j * (segs + 1) + i, b = a + 1, c = a + segs + 1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = new THREE.Matrix4().makeRotationY(rotY).premultiply(new THREE.Matrix4().makeTranslation(cx, cy, cz));
  kit.batch.add(g, mat, geo, m);
}

function curtainsZ(kit, M, g, mat, xc, width, zFace, fy, top, dirZ = 1, panels = 2) {
  const pw = Math.min(0.62, width * 0.26);
  const y0 = fy + 0.04, y1 = top;
  for (const s of [-1, 1]) {
    wavyCurtain(kit, g, mat, xc + s * (width / 2 - pw / 2 - 0.02), (y0 + y1) / 2, zFace + dirZ * 0.07, pw, y1 - y0, dirZ > 0 ? 0 : PI, 5, 0.065);
  }
  // rod
  const zr = zFace + dirZ * 0.16;
  kit.cyl(g, M.brassDark, xc, top + 0.09, zr, 0.024, 0.024, width + 0.55, { rot: [0, 0, PI / 2], seg: 8 });
  for (const s of [-1, 1]) kit.sphere(g, M.goldAged, xc + s * (width / 2 + 0.3), top + 0.09, zr, 0.055, { seg: 10 });
  for (const s of [-1, 1]) kit.box(g, M.brassDark, xc + s * (width / 2 + 0.16), top + 0.14, zr, 0.03, 0.12, 0.08);
}

function curtainsX(kit, M, g, mat, zc, width, xFace, fy, top, dirX = 1) {
  const pw = Math.min(0.62, width * 0.26);
  const y0 = fy + 0.04, y1 = top;
  for (const s of [-1, 1]) {
    wavyCurtain(kit, g, mat, xFace + dirX * 0.07, (y0 + y1) / 2, zc + s * (width / 2 - pw / 2 - 0.02), pw, y1 - y0, dirX > 0 ? PI / 2 : -PI / 2, 5, 0.065);
  }
  const xr = xFace + dirX * 0.16;
  kit.cyl(g, M.brassDark, xr, top + 0.09, zc, 0.024, 0.024, width + 0.55, { rot: [PI / 2, 0, 0], seg: 8 });
  for (const s of [-1, 1]) kit.sphere(g, M.goldAged, xr, top + 0.09, zc + s * (width / 2 + 0.3), 0.055, { seg: 10 });
  for (const s of [-1, 1]) kit.box(g, M.brassDark, xr, top + 0.14, zc + s * (width / 2 + 0.16), 0.08, 0.12, 0.03);
}

function addArt(kit, M, g, { axis, face, dir, uc, yc, w, h, mat, frame = M.woodDark }) {
  // axis 'z': hangs on wall z=face facing ±z; axis 'x': wall x=face facing ±x.
  const fw = 0.055;
  if (axis === 'z') {
    const z = face + dir * 0.025;
    kit.box(g, frame, uc, yc, z, w + fw * 2, h + fw * 2, 0.045);
    kit.box(g, M.goldAged, uc, yc, z + dir * 0.03, w + 0.035, h + 0.035, 0.012);
    kit.plane(g, mat, uc, yc, z + dir * 0.04, w, h, { rot: [0, dir > 0 ? 0 : PI, 0], uv: 'unit' });
  } else {
    const x = face + dir * 0.025;
    kit.box(g, frame, x, yc, uc, 0.045, h + fw * 2, w + fw * 2);
    kit.box(g, M.goldAged, x + dir * 0.03, yc, uc, 0.012, h + 0.035, w + 0.035);
    kit.plane(g, mat, x + dir * 0.04, yc, uc, w, h, { rot: [0, dir > 0 ? PI / 2 : -PI / 2, 0], uv: 'unit' });
  }
}

function addTableLamp(kit, M, g, x, yTop, z, s = 1, matShade = M.lampShadeCream, bodyMat = M.ceramicGreen) {
  kit.cyl(g, M.brassDark, x, yTop + 0.015 * s, z, 0.11 * s, 0.13 * s, 0.03 * s, { seg: 16 });
  kit.lathe(g, bodyMat, [[0.05, 0], [0.09, 0.03], [0.115, 0.16], [0.1, 0.28], [0.055, 0.34], [0.035, 0.4]], x, yTop + 0.03 * s, z, { seg: 18, scale: [s, s, s] });
  kit.cyl(g, M.goldAged, x, yTop + 0.46 * s, z, 0.028 * s, 0.028 * s, 0.16 * s, { seg: 10 });
  kit.cyl(g, matShade, x, yTop + 0.64 * s, z, 0.14 * s, 0.23 * s, 0.28 * s, { seg: 20, open: true });
  kit.cyl(g, M.goldAged, x, yTop + 0.5 * s, z, 0.145 * s, 0.145 * s, 0.018 * s, { seg: 20 });
  kit.cyl(g, M.goldAged, x, yTop + 0.78 * s, z, 0.145 * s, 0.145 * s, 0.018 * s, { seg: 20 });
  kit.sphere(g, M.lampGlow, x, yTop + 0.64 * s, z, 0.07 * s, { seg: 12 });
}

function addWovenPendant(kit, M, g, x, z, yTop, drop, r = 0.36, h = 0.4) {
  const yB = yTop - drop;
  kit.cyl(g, M.brassDark, x, yTop + 0.02, z, 0.09, 0.09, 0.04, { seg: 12 });
  kit.cyl(g, M.brassDark, x, (yTop + yB) / 2, z, 0.012, 0.012, drop, { seg: 6 });
  kit.cyl(g, M.goldAged, x, yB + h + 0.025, z, r * 0.34, r * 0.34, 0.025, { seg: 16 });
  kit.lathe(g, M.lampShade, [[r * 0.28, 0], [r * 0.62, 0.03], [r * 0.95, 0.18], [r * 1.0, 0.36], [r * 0.82, 0.56], [r * 0.48, 0.68], [r * 0.2, 0.72]], x, yB, z, { seg: 22, scale: [1, h / (r * 0.72), 1] });
  kit.torus(g, M.brassDark, x, yB + 0.008, z, r * 0.42, 0.018, { rot: [PI / 2, 0, 0], seg2: 22 });
  kit.sphere(g, M.lampGlow, x, yB + h * 0.45, z, r * 0.24, { seg: 12 });
}

function addGlobePendant(kit, M, g, x, z, yTop, drop, r = 0.17, matShade = M.lampShadeCream) {
  const y = yTop - drop;
  kit.cyl(g, M.brassDark, x, (yTop + y) / 2, z, 0.012, 0.012, drop, { seg: 6 });
  kit.cyl(g, M.goldAged, x, yTop + 0.02, z, 0.07, 0.07, 0.035, { seg: 12 });
  kit.cyl(g, M.brassDark, x, y + r * 0.95, z, 0.055, 0.075, 0.1, { seg: 12 });
  kit.sphere(g, matShade, x, y, z, r, { seg: 18, seg2: 12, scale: [1, 1.05, 1] });
  kit.sphere(g, M.lampGlow, x, y - 0.02, z, r * 0.5, { seg: 10 });
}

function addChandelier(kit, M, g, cx, cz, topY) {
  kit.cyl(g, M.brassDark, cx, topY + 0.01, cz, 0.34, 0.38, 0.06, { seg: 24 });
  // brass arms
  for (let i = 0; i < 3; i++) {
    const a = i * PI * 2 / 3 + 0.4;
    kit.beam(g, M.brassDark, V3(cx, topY - 0.05, cz), V3(cx + Math.cos(a) * 0.75, topY - 0.95, cz + Math.sin(a) * 0.75), 0.025, 0.025);
    kit.beam(g, M.brassDark, V3(cx + Math.cos(a) * 0.75, topY - 0.95, cz + Math.sin(a) * 0.75), V3(cx + Math.cos(a) * 0.95, topY - 1.4, cz + Math.sin(a) * 0.95), 0.022, 0.022);
  }
  addWovenPendant(kit, M, g, cx - 0.55, cz + 0.22, topY - 1.35, 1.0, 0.48, 0.5);
  addWovenPendant(kit, M, g, cx + 0.62, cz - 0.26, topY - 1.5, 1.35, 0.4, 0.44);
  addWovenPendant(kit, M, g, cx + 0.1, cz + 0.72, topY - 1.7, 1.9, 0.55, 0.58);
  addWovenPendant(kit, M, g, cx - 0.25, cz - 0.7, topY - 1.1, 2.0, 0.34, 0.38);
  addGlobePendant(kit, M, g, cx + 0.72, cz + 0.55, topY - 0.8, 2.4, 0.14);
  addGlobePendant(kit, M, g, cx - 0.85, cz - 0.45, topY - 0.8, 2.5, 0.13);
}

function addCeilingFan(kit, M, g, x, z, yTop, drop = 0.42, radius = 1.05, blades = 5) {
  const y = yTop - drop;
  kit.cyl(g, M.brassDark, x, yTop + 0.02, z, 0.1, 0.1, 0.04, { seg: 12 });
  kit.cyl(g, M.brassDark, x, (yTop + y) / 2, z, 0.02, 0.02, drop, { seg: 8 });
  kit.cyl(g, M.woodDark, x, y, z, 0.17, 0.19, 0.16, { seg: 20 });
  kit.cyl(g, M.brassDark, x, y - 0.09, z, 0.15, 0.12, 0.05, { seg: 20 });
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * PI * 2;
    const r = radius * 0.56;
    kit.box(g, M.woodDark, x + Math.cos(a) * r, y - 0.03, z + Math.sin(a) * r, radius, 0.035, 0.19, { rot: [0, -a, 0.06] });
  }
  kit.sphere(g, M.lampShadeCream, x, y - 0.2, z, 0.13, { seg: 12, scale: [1, 0.75, 1] });
  kit.sphere(g, M.lampGlow, x, y - 0.25, z, 0.07, { seg: 10 });
}

function addPlant(kit, M, g, x, z, fy, s = 1, potMat = M.ceramicCream, leafMat = M.leafBanana) {
  // tapered planter
  kit.lathe(g, potMat, [[0.0, 0], [0.2 * s, 0], [0.25 * s, 0.06 * s], [0.26 * s, 0.42 * s], [0.22 * s, 0.44 * s], [0.21 * s, 0.43 * s]], x, fy, z, { seg: 20 });
  kit.cyl(g, M.soil, x, fy + 0.42 * s, z, 0.2 * s, 0.2 * s, 0.03, { seg: 16 });
  const rnd = mulberry32(Math.floor(x * 31 + z * 17 + 1000));
  const r = rnd();
  for (let i = 0; i < 5; i++) {
    const a = i * 1.256 + r;
    const reach = (0.3 + rnd() * 0.45) * s;
    const tip = V3(x + Math.cos(a) * reach, fy + (0.95 + rnd() * 0.55) * s, z + Math.sin(a) * reach);
    kit.cylBetween(g, M.trunkPalm, V3(x, fy + 0.44 * s, z), tip, 0.018 * s, 0.012 * s, { seg: 6 });
    const size = (0.55 + rnd() * 0.35) * s;
    const m = new THREE.Matrix4().makeRotationY(a + PI / 2).premultiply(new THREE.Matrix4().makeTranslation(tip.x, tip.y + 0.05, tip.z));
    m.multiply(new THREE.Matrix4().makeRotationX(-0.55 + rnd() * 0.5));
    kit.batch.add(g, leafMat, new THREE.PlaneGeometry(size, size * 1.15), m);
  }
}

function addVase(kit, M, g, x, yTop, z, mat = M.ceramicCream, s = 1, branches = true) {
  kit.lathe(g, mat, [[0.0, 0], [0.08 * s, 0], [0.11 * s, 0.03 * s], [0.14 * s, 0.18 * s], [0.09 * s, 0.34 * s], [0.055 * s, 0.42 * s], [0.065 * s, 0.48 * s]], x, yTop, z, { seg: 20 });
  if (branches) {
    const rnd = mulberry32(Math.floor(x * 7 + z * 13 + 77));
    for (let i = 0; i < 4; i++) {
      const a = rnd() * PI * 2, reach = 0.14 + rnd() * 0.24;
      const tip = V3(x + Math.cos(a) * reach, yTop + 0.72 * s + rnd() * 0.35, z + Math.sin(a) * reach);
      kit.cylBetween(g, M.trunkBark, V3(x, yTop + 0.46 * s, z), tip, 0.009, 0.004, { seg: 5 });
      for (let k = 0; k < 3; k++) {
        const t = 0.45 + k * 0.22;
        const p = V3(x + Math.cos(a) * reach * t, yTop + 0.46 * s + (tip.y - yTop - 0.46 * s) * t, z + Math.sin(a) * reach * t);
        const m = new THREE.Matrix4().makeRotationY(rnd() * PI * 2).premultiply(new THREE.Matrix4().makeTranslation(p.x, p.y, p.z));
        m.multiply(new THREE.Matrix4().makeRotationX(0.5));
        kit.batch.add(g, M.leafShrub, new THREE.PlaneGeometry(0.26, 0.26), m);
      }
    }
  }
}

function addSideboard(kit, M, g, x0, x1, z0, z1, fy, h = 0.82, doors = 3, mat = M.woodFurn) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  kit.softBox(g, mat, cx, fy + h / 2 + 0.12, cz, w, h, d, { r: 0.03, bevel: 0.018 });
  kit.box(g, M.counter, cx, fy + h + 0.15, cz, w + 0.03, 0.035, d + 0.03);
  for (let i = 0; i < doors; i++) {
    const dw = (w - 0.12) / doors;
    const dx = x0 + 0.06 + dw * (i + 0.5);
    const face = z1 + 0.006; // facing +z or -z depends; this helper assumes +z facing (dining west wall runs along z, need separate)
  }
}

function addCurvedConsole(kit, M, g, x0, x1, z0, z1, fy) {
  // slim console along x=-5.15..-4.78, z .5..2.0, facing +x
  const cz = (z0 + z1) / 2, len = z1 - z0, x = (x0 + x1) / 2;
  kit.box(g, M.woodFurn, x, fy + 0.82, cz, 0.4, 0.08, len);
  kit.box(g, M.woodDark, x, fy + 1.36, cz, 0.06, 1.0, len - 0.08);
  kit.box(g, M.counter, x + 0.02, fy + 0.875, cz, 0.43, 0.035, len + 0.03);
  for (const s of [-1, 1]) kit.box(g, M.woodDark, x, fy + 0.42, cz + s * (len / 2 - 0.12), 0.36, 0.78, 0.08);
  kit.box(g, M.woodDark, x - 0.06, fy + 0.16, cz, 0.06, 0.06, len - 0.3);
  for (let i = 0; i < 3; i++) kit.cyl(g, M.brassDark, x + 0.215, fy + 0.5, cz - 0.45 + i * 0.45, 0.014, 0.014, 0.2, { seg: 6 });
  addTableLamp(kit, M, g, x, fy + 0.9, z0 + 0.3, 0.9, M.lampShadeCream, M.ceramicRust);
  addVase(kit, M, g, x, fy + 0.9, z1 - 0.35, M.ceramicGreen, 0.9, true);
  // books
  for (let i = 0; i < 3; i++) kit.box(g, i % 2 ? M.fabricRust : M.fabricTeal, x + 0.02, fy + 0.9 + i * 0.045, cz + 0.15, 0.24, 0.04, 0.3, { rot: [0, 0.12 * i, 0] });
}

function addSeat(kit, M, g, { x, z, rot, fy, length = 3.0, depth = 0.95, seats = 3, mat = M.fabricOat, seatMat = M.fabricCream, backMat = M.fabricOat, armMat = M.fabricOat, legMat = M.woodDark, pillowA = M.fabricRust, pillowB = M.cushionSongket, arm = true, backH = 0.62, backCushions = true, throwMat = null }) {
  const O = orient(x, z, rot);
  const baseY = fy + 0.29;
  put(kit, g, mat, O, 0, baseY, 0, length, 0.28, depth, { soft: true, r: 0.07 });
  // legs
  for (const su of [-1, 1]) for (const sv of [-1, 1]) put(kit, g, legMat, O, su * (length / 2 - 0.12), fy + 0.07, sv * (depth / 2 - 0.12), 0.08, 0.14, 0.08);
  // seat cushions
  const inner = length - (arm ? 0.44 : 0.14);
  const cw = inner / seats;
  for (let i = 0; i < seats; i++) {
    const lx = -(inner / 2) + cw * (i + 0.5);
    put(kit, g, seatMat, O, lx, fy + 0.5, 0.07, cw - 0.035, 0.2, depth - (arm ? 0.34 : 0.2), { soft: true, r: 0.11, bevel: 0.045 });
  }
  // back
  const bz = -depth / 2 + 0.15;
  put(kit, g, backMat, O, 0, fy + 0.78, bz, length - 0.08, backH, 0.26, { soft: true, r: 0.09, bevel: 0.035 });
  if (backCushions) {
    for (let i = 0; i < seats; i++) {
      const lx = -(inner / 2) + cw * (i + 0.5);
      put(kit, g, backMat, O, lx, fy + 0.79, bz + 0.17, cw - 0.06, 0.42, 0.17, { soft: true, r: 0.09, bevel: 0.04, rot: [0, O.rot, 0.04] });
    }
  }
  if (arm) {
    for (const s of [-1, 1]) {
      put(kit, g, armMat, O, s * (length / 2 - 0.1), fy + 0.56, 0.02, 0.2, 0.66, depth - 0.06, { soft: true, r: 0.09, bevel: 0.035 });
    }
  }
  // throw pillows (near back, ends)
  const pLx = -(inner / 2) + 0.32;
  put(kit, g, pillowB, O, pLx, fy + 0.84, bz + 0.31, 0.42, 0.42, 0.16, { soft: true, r: 0.08, bevel: 0.045, rot: [0, O.rot + 0.18, 0] });
  put(kit, g, pillowA, O, -pLx, fy + 0.82, bz + 0.31, 0.4, 0.38, 0.15, { soft: true, r: 0.08, bevel: 0.045, rot: [0, O.rot - 0.24, 0] });
  if (throwMat) put(kit, g, throwMat, O, inner / 2 - 0.55, fy + 0.62, 0.05, 1.1, 0.045, depth - 0.2, { soft: true, r: 0.08, bevel: 0.012 });
}

function addDiningChair(kit, M, g, x, z, rot, fy, { matSeat = M.fabricOat, matBack = M.fabricCream, matFrame = M.woodDark } = {}) {
  const O = orient(x, z, rot);
  // legs
  for (const su of [-1, 1]) for (const sv of [-1, 1]) put(kit, g, matFrame, O, su * 0.19, fy + 0.23, sv * 0.19, 0.042, 0.46, 0.042);
  // seat frame and cushion
  put(kit, g, matFrame, O, 0, fy + 0.45, 0, 0.46, 0.055, 0.44, { soft: true, r: 0.06 });
  put(kit, g, matSeat, O, 0, fy + 0.5, 0.02, 0.42, 0.065, 0.4, { soft: true, r: 0.09, bevel: 0.03 });
  // back uprights
  for (const s of [-1, 1]) put(kit, g, matFrame, O, s * 0.2, fy + 0.76, -0.22, 0.042, 0.64, 0.042);
  // curved top rail
  put(kit, g, matFrame, O, 0, fy + 1.06, -0.225, 0.48, 0.07, 0.055, { soft: true, r: 0.03 });
  // woven back
  put(kit, g, matBack, O, 0, fy + 0.81, -0.215, 0.38, 0.38, 0.055, { soft: true, r: 0.05, bevel: 0.02 });
  put(kit, g, M.woodMid, O, 0, fy + 0.81, -0.18, 0.36, 0.025, 0.015);
  put(kit, g, M.woodMid, O, 0, fy + 0.81, -0.245, 0.36, 0.025, 0.015);
  // brass caps
  for (const s of [-1, 1]) put(kit, g, M.goldAged, O, s * 0.19, fy + 0.015, 0.19, 0.05, 0.025, 0.05);
}

function addBarStool(kit, M, g, x, z, rot, fy) {
  const O = orient(x, z, rot);
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2 + PI / 4;
    const lx = Math.cos(a) * 0.19, lz = Math.sin(a) * 0.19;
    const [wx, wz] = O.p(lx, lz);
    kit.beam(g, M.woodDark, V3(wx, fy + 0.02, wz), V3(wx + (lx > 0 ? -0.04 : 0.04), fy + 0.67, wz + (lz > 0 ? -0.04 : 0.04)), 0.032, 0.032);
  }
  kit.torus(g, M.goldAged, x, fy + 0.26, z, 0.23, 0.016, { rot: [PI / 2, 0, 0], seg2: 20 });
  put(kit, g, M.woodDark, O, 0, fy + 0.66, 0, 0.44, 0.05, 0.42, { soft: true, r: 0.1 });
  put(kit, g, M.fabricOat, O, 0, fy + 0.7, 0, 0.41, 0.085, 0.4, { soft: true, r: 0.12, bevel: 0.035 });
  // low curved back
  for (const s of [-1, 1]) put(kit, g, M.woodDark, O, s * 0.18, fy + 0.86, -0.19, 0.035, 0.32, 0.035);
  put(kit, g, M.woodDark, O, 0, fy + 1.03, -0.19, 0.42, 0.08, 0.05, { soft: true, r: 0.04 });
  put(kit, g, M.fabricOat, O, 0, fy + 0.92, -0.17, 0.34, 0.16, 0.04, { soft: true, r: 0.05 });
}

function addDeskChair(kit, M, g, x, z, rot, fy, mat = M.leather) {
  const O = orient(x, z, rot);
  // star base
  kit.cyl(g, M.steelDark, x, fy + 0.07, z, 0.07, 0.1, 0.08, { seg: 14 });
  for (let i = 0; i < 5; i++) {
    const a = i * PI * 2 / 5;
    const [wx, wz] = O.p(Math.cos(a) * 0.26, Math.sin(a) * 0.26);
    kit.beam(g, M.steelDark, V3(x, fy + 0.07, z), V3(wx, fy + 0.05, wz), 0.045, 0.035);
    kit.sphere(g, M.blackMetal, wx, fy + 0.04, wz, 0.035, { seg: 8 });
  }
  kit.cyl(g, M.steel, x, fy + 0.29, z, 0.028, 0.028, 0.38, { seg: 10 });
  put(kit, g, M.woodDark, O, 0, fy + 0.5, 0, 0.46, 0.06, 0.44, { soft: true, r: 0.08 });
  put(kit, g, mat, O, 0, fy + 0.56, 0.01, 0.43, 0.09, 0.42, { soft: true, r: 0.11, bevel: 0.035 });
  put(kit, g, mat, O, 0, fy + 0.94, -0.21, 0.42, 0.56, 0.08, { soft: true, r: 0.07, bevel: 0.03, rot: [0, O.rot, 0.06] });
  for (const s of [-1, 1]) {
    put(kit, g, M.blackMetal, O, s * 0.26, fy + 0.72, -0.02, 0.035, 0.24, 0.035);
    put(kit, g, M.leather, O, s * 0.26, fy + 0.84, 0.0, 0.055, 0.035, 0.28, { soft: true, r: 0.02 });
  }
}

function addCoffeeTable(kit, M, g, x, z, fy, style = 'oval') {
  if (style === 'oval') {
    kit.softBox(g, M.stoneFloor, x, fy + 0.42, z, 1.45, 0.055, 0.86, { r: 0.4, bevel: 0.018 });
    kit.softBox(g, M.woodDark, x, fy + 0.22, z, 1.05, 0.05, 0.55, { r: 0.24, bevel: 0.012 });
    for (const s of [-1, 1]) kit.cyl(g, M.brassDark, x + s * 0.42, fy + 0.24, z, 0.035, 0.045, 0.34, { seg: 12 });
    // styling
    kit.box(g, M.fabricTeal, x - 0.32, fy + 0.475, z + 0.08, 0.34, 0.05, 0.26, { rot: [0, 0.2, 0] });
    kit.box(g, M.ceramicCream, x - 0.32, fy + 0.52, z + 0.08, 0.3, 0.04, 0.23, { rot: [0, 0.2, 0] });
    addVase(kit, M, g, x + 0.38, fy + 0.45, z - 0.02, M.ceramicDark, 0.55, false);
    kit.cyl(g, M.goldAged, x + 0.38, fy + 0.5, z - 0.02, 0.055, 0.07, 0.05, { seg: 14 });
    kit.box(g, M.woodMid, x + 0.08, fy + 0.465, z + 0.22, 0.36, 0.035, 0.25, { rot: [0, -0.3, 0] });
  } else {
    kit.cyl(g, M.stoneFloor, x, fy + 0.42, z, 0.58, 0.58, 0.06, { seg: 36 });
    kit.cyl(g, M.woodDark, x, fy + 0.22, z, 0.36, 0.42, 0.06, { seg: 28 });
    kit.cyl(g, M.brassDark, x, fy + 0.3, z, 0.06, 0.08, 0.24, { seg: 12 });
    kit.cyl(g, M.woodDark, x, fy + 0.08, z, 0.32, 0.36, 0.05, { seg: 28 });
    addVase(kit, M, g, x - 0.12, fy + 0.46, z + 0.08, M.ceramicCream, 0.7, true);
    kit.box(g, M.fabricRust, x + 0.22, fy + 0.47, z - 0.1, 0.3, 0.035, 0.22, { rot: [0, 0.4, 0] });
    kit.box(g, M.fabricOat, x + 0.22, fy + 0.505, z - 0.1, 0.27, 0.03, 0.2, { rot: [0, 0.4, 0] });
  }
}

// ---------------- bookshelf / joinery ----------------

function addBookcase(kit, M, g, { axis, front, dir, u0, u1, fy, h, depth = 0.36, levels = 5, seed = 1, bookMats, density = 0.8 }) {
  const rnd = mulberry32(seed * 131 + 7);
  const len = u1 - u0;
  const map = (u, d) => axis === 'x' ? [u, front - dir * d] : [front - dir * d, u];
  const dims = (su, sd, sh) => axis === 'x' ? [su, sh, sd] : [sd, sh, su];
  const addBox = (mat, u, d, y, su, sd, sh, opts = {}) => {
    const [x, z] = map(u, d);
    const [w, hh, dd] = dims(su, sd, sh);
    kit.box(g, mat, x, y, z, w, hh, dd, opts);
  };
  // carcass
  addBox(M.woodDark, u0 + 0.02, depth / 2, fy + h / 2, 0.04, depth, h);
  addBox(M.woodDark, u1 - 0.02, depth / 2, fy + h / 2, 0.04, depth, h);
  addBox(M.woodDark, (u0 + u1) / 2, depth - 0.015, fy + h / 2, len, 0.03, h);
  addBox(M.woodDark, (u0 + u1) / 2, depth / 2, fy + 0.05, len, depth, 0.1);
  addBox(M.woodDark, (u0 + u1) / 2, depth / 2, fy + h - 0.03, len + 0.05, depth + 0.03, 0.06);
  addBox(M.woodMid, (u0 + u1) / 2, 0.02, fy + h - 0.065, len, 0.03, 0.035);
  const usable = h - 0.16, lh = usable / levels;
  const nDiv = Math.max(1, Math.round(len / 1.05));
  for (let i = 1; i < nDiv; i++) addBox(M.woodDark, u0 + i * len / nDiv, depth / 2, fy + 0.1 + usable / 2, 0.035, depth - 0.03, usable);
  for (let lv = 0; lv < levels; lv++) {
    const sy = fy + 0.1 + lv * lh;
    if (lv > 0) addBox(M.woodDark, (u0 + u1) / 2, depth / 2, sy - 0.018, len - 0.08, depth - 0.04, 0.036);
    const availH = lh - 0.055;
    for (let b = 0; b < nDiv; b++) {
      const bu0 = u0 + b * len / nDiv + 0.065, bu1 = u0 + (b + 1) * len / nDiv - 0.065;
      let u = bu0 + 0.015;
      while (u < bu1 - 0.1) {
        const r = rnd();
        if (r < (1 - density) * 0.35) { u += 0.16 + rnd() * 0.25; continue; }
        if (r > 0.9) {
          // decor object
          const [x, z] = map(u + 0.14, depth * 0.5);
          if (rnd() > 0.5) {
            kit.cyl(g, rnd() > 0.5 ? M.ceramicCream : M.ceramicGreen, x, sy + 0.02 + 0.13, z, 0.055, 0.075, 0.24, { seg: 12 });
            kit.cyl(g, M.goldAged, x, sy + 0.02 + 0.24, z, 0.03, 0.045, 0.02, { seg: 12 });
          } else {
            const [x2, z2] = map(u + 0.17, depth * 0.52);
            kit.softBox(g, rnd() > 0.5 ? M.woodMid : M.ceramicRust, x2, sy + 0.02 + 0.075, z2, axis === 'x' ? 0.25 : 0.2, 0.13, axis === 'x' ? 0.2 : 0.25, { r: 0.02, bevel: 0.012 });
          }
          u += 0.36; continue;
        }
        // run of upright books
        const run = 1 + Math.floor(rnd() * 3);
        for (let k = 0; k < run && u < bu1 - 0.04; k++) {
          const th = 0.028 + rnd() * 0.035;
          const bh = Math.min(availH - 0.03, 0.2 + rnd() * 0.14);
          const mat = bookMats[Math.floor(rnd() * bookMats.length)];
          addBox(mat, u + th / 2, depth * 0.5, sy + 0.022 + bh / 2, th, 0.19, bh, { rot: axis === 'x' ? [0, 0, 0] : [0, 0, 0] });
          u += th + 0.006;
        }
        u += 0.018 + rnd() * 0.07;
        // occasional horizontal stack
        if (rnd() > 0.7 && u < bu1 - 0.3) {
          addBox(bookMats[Math.floor(rnd() * bookMats.length)], u + 0.16, depth * 0.5, sy + 0.022 + 0.04, 0.32, 0.2, 0.075);
          addBox(bookMats[Math.floor(rnd() * bookMats.length)], u + 0.16, depth * 0.5, sy + 0.022 + 0.105, 0.29, 0.19, 0.065);
          u += 0.38;
        }
      }
    }
  }
}

function addBuiltIn(kit, M, g, { axis, front, dir, u0, u1, fy, h = 2.65, depth = 0.45, handles = 2, reeded = true, mat = M.woodFurn }) {
  const len = u1 - u0;
  const map = (u, d) => axis === 'x' ? [u, front - dir * d] : [front - dir * d, u];
  const dims = (su, sd, sh) => axis === 'x' ? [su, sh, sd] : [sd, sh, su];
  const addBox = (m, u, d, y, su, sd, sh) => { const [x, z] = map(u, d); const [w, hh, dd] = dims(su, sd, sh); kit.box(g, m, x, y, z, w, hh, dd); };
  // carcass
  addBox(mat, (u0 + u1) / 2, depth / 2, fy + h / 2, len, depth, h);
  addBox(M.woodDark, (u0 + u1) / 2, depth / 2, fy + h + 0.025, len + 0.04, depth + 0.03, 0.05);
  addBox(M.woodDark, (u0 + u1) / 2, depth / 2, fy + 0.06, len + 0.02, depth + 0.02, 0.12);
  // vertical divisions + reeded fronts
  const nDoors = Math.max(1, Math.round(len / 0.62));
  const dw = len / nDoors;
  for (let i = 0; i < nDoors; i++) {
    const uc = u0 + dw * (i + 0.5);
    addBox(M.woodDark, u0 + i * dw, -0.006, fy + h / 2, 0.035, 0.035, h - 0.2);
    if (reeded) {
      const nR = Math.max(3, Math.floor((dw - 0.08) / 0.06));
      for (let r = 0; r < nR; r++) {
        const ru = u0 + i * dw + 0.055 + (dw - 0.11) * ((r + 0.5) / nR);
        addBox(r % 2 ? mat : M.woodMid, ru, -0.024, fy + h / 2 + 0.02, (dw - 0.11) / nR * 0.72, 0.035, h - 0.28);
      }
    } else {
      const nR = 4;
      for (let r = 0; r < nR; r++) {
        const ru = u0 + i * dw + 0.055 + (dw - 0.11) * ((r + 0.5) / nR);
        addBox(r % 2 ? mat : M.woodMid, ru, -0.022, fy + h / 2 + 0.02, (dw - 0.11) / nR * 0.72, 0.03, h - 0.28);
      }
    }
    // brass pull near door edge
    if (i < handles || true) {
      const hu = u0 + i * dw + (i % 2 === 0 ? dw - 0.1 : 0.1);
      addBox(M.goldAged, hu, -0.06, fy + 1.15, 0.032, 0.04, 0.34);
    }
  }
  addBox(M.goldAged, u1, -0.03, fy + h / 2, 0.03, 0.04, h - 0.2);
}

function addVanity(kit, M, g, x, z, rot, fy, w = 0.9, d = 0.5, basin = true) {
  const O = orient(x, z, rot);
  // wall at local z=-d/2
  put(kit, g, M.woodFurn, O, 0, fy + 0.58, 0, w, 0.42, d, { soft: true, r: 0.03, bevel: 0.015 });
  put(kit, g, M.woodDark, O, 0, fy + 0.37, 0, w - 0.08, 0.05, d - 0.06);
  put(kit, g, M.counter, O, 0, fy + 0.81, 0, w + 0.03, 0.045, d + 0.03);
  if (basin) put(kit, g, M.ceramicWhite, O, 0, fy + 0.87, 0.02, w * 0.48, 0.11, d * 0.56, { soft: true, r: 0.12, bevel: 0.03 });
  // faucet
  const [fx, fz] = O.p(0, -d * 0.32);
  kit.cyl(g, M.gold, fx, fy + 0.92, fz, 0.018, 0.02, 0.2, { seg: 10 });
  kit.cylBetween(g, M.gold, V3(fx, fy + 1.02, fz), V3(fx + O.s * 0.16, fy + 1.02, fz + O.c * 0.16), 0.017, 0.017, { seg: 10 });
  kit.cyl(g, M.gold, fx + O.s * 0.16, fy + 0.98, fz + O.c * 0.16, 0.015, 0.015, 0.1, { seg: 8 });
  // mirror on wall
  const [mx, mz] = O.p(0, -d / 2 - 0.02);
  const rotY = rot;
  // frame
  kit.box(g, M.brassDark, mx, fy + 1.55, mz, O.swap ? 0.04 : w + 0.08, 0.98, O.swap ? w + 0.08 : 0.04, { rot: [0, rotY, 0] });
  kit.box(g, M.mirror, mx, fy + 1.55, mz, O.swap ? 0.025 : w - 0.02, 0.88, O.swap ? w - 0.02 : 0.025, { rot: [0, rotY, 0] });
  // warm LED strips
  kit.box(g, M.lampGlow, mx - (O.swap ? 0 : 0), fy + 2.07, mz, O.swap ? 0.02 : w * 0.8, 0.02, O.swap ? w * 0.8 : 0.02, { rot: [0, rotY, 0] });
  // towel
  kit.box(g, M.fabricOat, x + O.s * (w / 2 + 0.12), fy + 0.85, z + O.c * (w / 2 + 0.12), 0.05, 0.45, 0.28, { rot: [0, rotY, 0] });
}

function addToilet(kit, M, g, x, z, rot, fy) {
  // wall at local z=-d/2; bowl projects toward +z
  const O = orient(x, z, rot);
  put(kit, g, M.ceramicWhite, O, 0, fy + 0.44, 0.08, 0.37, 0.22, 0.52, { soft: true, r: 0.16, bevel: 0.05 });
  put(kit, g, M.ceramicWhite, O, 0, fy + 0.57, 0.06, 0.39, 0.07, 0.54, { soft: true, r: 0.17, bevel: 0.03 });
  put(kit, g, M.ceramicWhite, O, 0, fy + 0.31, 0.08, 0.28, 0.22, 0.38, { soft: true, r: 0.13, bevel: 0.04 });
  put(kit, g, M.ceramicWhite, O, 0, fy + 0.82, -0.14, 0.4, 0.62, 0.12, { soft: true, r: 0.04, bevel: 0.02 });
  put(kit, g, M.goldAged, O, 0, fy + 1.02, -0.075, 0.14, 0.1, 0.02);
  put(kit, g, M.brassDark, O, 0.26, fy + 0.66, -0.06, 0.06, 0.6, 0.1);
}

function addShower(kit, M, g, x0, x1, z0, z1, fy, sides = ['x1', 'z0'], head = 'x0') {
  // tiled tray and glass screens
  kit.boxBounds(g, M.terrazzo, x0, x1, fy + 0.02, fy + 0.07, z0, z1);
  kit.boxBounds(g, M.stoneDark, x0, x1, fy + 0.075, fy + 0.085, z0, z1);
  const gh = 2.1;
  const glass = (ax, at, u0, u1) => {
    if (ax === 'x') {
      kit.boxBounds(g, M.glass, at - 0.012, at + 0.012, fy + 0.1, fy + gh, u0, u1);
      for (const u of [u0, u1]) kit.boxBounds(g, M.brassDark, at - 0.022, at + 0.022, fy + 0.1, fy + gh, u - 0.018, u + 0.018);
      kit.boxBounds(g, M.brassDark, at - 0.025, at + 0.025, fy + gh, fy + gh + 0.035, u0, u1);
    } else {
      kit.boxBounds(g, M.glass, u0, u1, fy + 0.1, fy + gh, at - 0.012, at + 0.012);
      for (const u of [u0, u1]) kit.boxBounds(g, M.brassDark, u - 0.018, u + 0.018, fy + 0.1, fy + gh, at - 0.022, at + 0.022);
      kit.boxBounds(g, M.brassDark, u0, u1, fy + gh, fy + gh + 0.035, at - 0.025, at + 0.025);
    }
  };
  if (sides.includes('x1')) glass('x', x1, z0, z1);
  if (sides.includes('x0')) glass('x', x0, z0, z1);
  if (sides.includes('z0')) glass('z', z0, x0, x1);
  if (sides.includes('z1')) glass('z', z1, x0, x1);
  // niche / wall tiles accent (thin panels on the back walls)
  // shower hardware
  const hx = head === 'x0' ? x0 + 0.03 : (head === 'x1' ? x1 - 0.03 : (x0 + x1) / 2);
  const hz = head === 'z0' ? z0 + 0.03 : (head === 'z1' ? z1 - 0.03 : (z0 + z1) / 2);
  kit.boxBounds(g, M.brassDark, hx - 0.08, hx + 0.08, fy + 2.05, fy + 2.2, hz - 0.08, hz + 0.08);
  kit.cylBetween(g, M.brassDark, V3(hx, fy + 2.12, hz), V3((x0 + x1) / 2, fy + 2.2, (z0 + z1) / 2), 0.025, 0.025, { seg: 8 });
  kit.cyl(g, M.brassDark, (x0 + x1) / 2, fy + 2.17, (z0 + z1) / 2, 0.16, 0.16, 0.035, { seg: 20 });
  kit.cyl(g, M.goldAged, (x0 + x1) / 2, fy + 2.1, (z0 + z1) / 2, 0.03, 0.03, 0.13, { seg: 8 });
  // hand shower rail
  kit.cyl(g, M.brassDark, (x0 + x1) / 2 + 0.35, fy + 1.35, (z0 + z1) / 2 + 0.32, 0.015, 0.015, 0.9, { seg: 8 });
  // drain
  kit.cyl(g, M.brassDark, (x0 + x1) / 2, fy + 0.09, (z0 + z1) / 2, 0.07, 0.07, 0.012, { seg: 14 });
}

// ---------------- beds ----------------

function addBed(kit, M, g, { cx, cz, w = 1.8, l = 2.15, head = 'N', fy = U, headboard = 'upholstered', throwMat = M.fabricRust, accentMat = M.cushionSongket }) {
  const map = (u, v) => {
    if (head === 'N') return [cx + u, cz + v];
    if (head === 'S') return [cx + u, cz - v];
    if (head === 'E') return [cx + v, cz + u];
    return [cx - v, cz + u];
  };
  const swap = head === 'E' || head === 'W';
  const dims = (su, sv) => swap ? [sv, su] : [su, sv];
  const B = (mat, u, y, v, su, h, sv, opts = {}) => { const [x, z] = map(u, v); const [bw, bd] = dims(su, sv); kit.box(g, mat, x, y, z, bw, h, bd, opts); };
  const S = (mat, u, y, v, su, h, sv, opts = {}) => { const [x, z] = map(u, v); const [bw, bd] = dims(su, sv); kit.softBox(g, mat, x, y, z, bw, h, bd, { r: opts.r ?? Math.min(su, sv, h * 2.2) * 0.22, bevel: opts.bevel ?? 0.035, rot: opts.rot || [0, 0, 0] }); };
  const hv = l / 2;
  // legs
  for (const su of [-1, 1]) for (const sv of [-1, 1]) B(M.woodDark, su * (w / 2 - 0.1), fy + 0.07, sv * (l / 2 - 0.16), 0.075, 0.14, 0.075);
  // base frame
  S(M.fabricOat, 0, fy + 0.29, 0, w + 0.14, 0.24, l + 0.06, { r: 0.08 });
  // mattress
  S(M.fabricCream, 0, fy + 0.54, 0, w, 0.22, l - 0.02, { r: 0.1, bevel: 0.045 });
  // duvet
  const dv0 = -l / 2 + 0.08, dv1 = l / 2 - 0.58;
  S(M.fabricCream, 0, fy + 0.67, (dv0 + dv1) / 2, w + 0.1, 0.115, dv1 - dv0, { r: 0.12, bevel: 0.038 });
  S(M.fabricOat, 0, fy + 0.725, dv1 - 0.08, w + 0.12, 0.065, 0.27, { r: 0.1, bevel: 0.022 });
  // throw across the foot
  S(throwMat, 0, fy + 0.74, -l / 2 + 0.38, w + 0.16, 0.045, 0.5, { r: 0.07, bevel: 0.017 });
  // pillows
  for (const s of [-1, 1]) S(M.fabricCream, s * w * 0.24, fy + 0.76, hv - 0.3, w * 0.42, 0.17, 0.44, { r: 0.09, bevel: 0.04, rot: [0.06 * s, 0, 0] });
  S(accentMat, -w * 0.22, fy + 0.81, hv - 0.57, 0.42, 0.14, 0.38, { r: 0.08, bevel: 0.04, rot: [0.1, 0, 0] });
  S(throwMat === M.cushionSongket ? M.fabricOat : throwMat, w * 0.22, fy + 0.8, hv - 0.57, 0.4, 0.14, 0.36, { r: 0.08, bevel: 0.04, rot: [0.1, 0, 0] });
  // headboard
  const hbW = w + 0.28, hbH = 1.25;
  B(M.woodDark, 0, fy + 0.38 + hbH / 2, hv + 0.07, hbW, hbH, 0.1);
  if (headboard === 'upholstered') {
    S(M.fabricOat, 0, fy + 0.43 + hbH / 2 - 0.04, hv + 0.135, hbW - 0.16, hbH - 0.2, 0.09, { r: 0.07, bevel: 0.045 });
    for (let i = 1; i < 6; i++) {
      const [x, z] = map(-hbW / 2 + 0.14 + (hbW - 0.28) * i / 6, hv + 0.185);
      kit.box(g, M.woodMid, x, fy + 0.43 + hbH / 2 - 0.04, z, swap ? 0.025 : 0.022, hbH - 0.3, swap ? 0.022 : 0.025);
    }
  } else {
    S(M.woodCarved, 0, fy + 0.43 + hbH / 2 - 0.04, hv + 0.135, hbW - 0.18, hbH - 0.22, 0.075, { r: 0.03, bevel: 0.01 });
  }
  B(M.goldAged, 0, fy + 0.38 + hbH + 0.02, hv + 0.095, hbW + 0.06, 0.035, 0.12);
  B(M.goldAged, 0, fy + 0.36, hv + 0.095, hbW + 0.06, 0.035, 0.12);
}

function addNightstand(kit, M, g, x, z, fy, w = 0.52, d = 0.42, rot = 0, style = 'wood') {
  const O = orient(x, z, rot);
  for (const su of [-1, 1]) for (const sv of [-1, 1]) put(kit, g, M.brassDark, O, su * (w / 2 - 0.06), fy + 0.08, sv * (d / 2 - 0.06), 0.03, 0.16, 0.03);
  put(kit, g, M.woodFurn, O, 0, fy + 0.42, 0, w, 0.5, d, { soft: true, r: 0.03, bevel: 0.015 });
  put(kit, g, M.woodDark, O, 0, fy + 0.45, d / 2 + 0.008, w - 0.08, 0.19, 0.03);
  put(kit, g, M.woodDark, O, 0, fy + 0.67, d / 2 + 0.008, w - 0.08, 0.19, 0.03);
  put(kit, g, M.goldAged, O, 0, fy + 0.45, d / 2 + 0.03, 0.16, 0.025, 0.025);
  put(kit, g, M.goldAged, O, 0, fy + 0.67, d / 2 + 0.03, 0.16, 0.025, 0.025);
  put(kit, g, M.counter, O, 0, fy + 0.69, 0, w + 0.02, 0.03, d + 0.02);
}

function addMirrorPanel(kit, M, g, { axis, face, dir, u0, u1, y0, y1, frameMat = M.woodDark, lit = true }) {
  const uc = (u0 + u1) / 2, yc = (y0 + y1) / 2, len = u1 - u0, h = y1 - y0;
  if (axis === 'x') {
    const x = face + dir * 0.035;
    kit.box(g, frameMat, x, yc, uc, 0.05, h + 0.12, len + 0.12);
    kit.box(g, M.mirror, x + dir * 0.028, yc, uc, 0.02, h, len);
    if (lit) {
      kit.box(g, M.lampGlow, x + dir * 0.06, y1 + 0.08, uc, 0.025, 0.025, len * 0.86);
      kit.box(g, M.lampGlow, x + dir * 0.06, y0 - 0.08, uc, 0.025, 0.025, len * 0.86);
    }
  } else {
    const z = face + dir * 0.035;
    kit.box(g, frameMat, uc, yc, z, len + 0.12, h + 0.12, 0.05);
    kit.box(g, M.mirror, uc, yc, z + dir * 0.028, len, h, 0.02);
    if (lit) {
      kit.box(g, M.lampGlow, uc, y1 + 0.08, z + dir * 0.06, len * 0.86, 0.025, 0.025);
      kit.box(g, M.lampGlow, uc, y0 - 0.08, z + dir * 0.06, len * 0.86, 0.025, 0.025);
    }
  }
}

// ============================================================================
// BUILD ALL ROOMS
// ============================================================================
export function buildInteriors(kit, M, ctx) {
  const GI = 'groundInterior', UI = 'upperInterior';
  const BOOKS = [M.fabricTeal, M.fabricRust, M.fabricOat, M.fabricCream, M.ceramicGreen, M.ceramicCream, M.woodDark, M.leather, M.ceramicDark, M.ceramicRust, M.fabricCharcoal, M.ceramicGreen, M.ceramicCream];

  const floorLamp = (g, x, z, fy, s = 1) => {
    kit.cyl(g, M.brassDark, x, fy + 0.025, z, 0.16, 0.18, 0.05, { seg: 24 });
    kit.cyl(g, M.brassDark, x, fy + 0.95, z, 0.02, 0.025, 1.8, { seg: 10 });
    kit.beam(g, M.brassDark, V3(x, fy + 1.82, z), V3(x, fy + 2.0, z), 0.025, 0.025);
    kit.cyl(g, M.brassDark, x, fy + 2.1, z, 0.02, 0.02, 0.22, { seg: 8 });
    kit.cyl(g, M.lampShadeCream, x, fy + 2.02, z, 0.16 * s, 0.26 * s, 0.32 * s, { seg: 22, open: true });
    kit.sphere(g, M.lampGlow, x, fy + 2.0, z, 0.075 * s, { seg: 12 });
    kit.cyl(g, M.goldAged, x, fy + 2.18, z, 0.17 * s, 0.17 * s, 0.015, { seg: 22 });
  };

  // =====================================================================
  // GROUND FLOOR
  // =====================================================================

  // ---------------- GREAT HALL (Ruang Tamu) ----------------
  {
    addRug(kit, GI, M.rugSongket, -3.6, 0.72, 1.9, 5.15, G, M.fabricCharcoal);
    addSeat(kit, M, GI, { x: -4.36, z: 3.5, rot: PI / 2, fy: G, length: 3.0, depth: 0.95, seats: 3, mat: M.fabricTeal, seatMat: M.fabricTeal, backMat: M.fabricTeal, armMat: M.fabricTeal, pillowA: M.fabricRust, pillowB: M.cushionSongket });
    addSeat(kit, M, GI, { x: 2.3, z: 3.5, rot: -PI / 2, fy: G, length: 3.0, depth: 0.95, seats: 3, mat: M.fabricOat, seatMat: M.fabricCream, backMat: M.fabricOat, armMat: M.fabricOat, pillowA: M.fabricTeal, pillowB: M.cushionSongket });
    // armchairs by the front windows (facing into the room)
    addSeat(kit, M, GI, { x: -4.4, z: 1.25, rot: 0, fy: G, length: 0.92, depth: 0.9, seats: 1, mat: M.fabricOat, seatMat: M.fabricCream, backMat: M.fabricOat, armMat: M.fabricOat, pillowA: M.fabricTeal, pillowB: M.cushionSongket });
    addSeat(kit, M, GI, { x: -2.85, z: 1.25, rot: 0, fy: G, length: 0.92, depth: 0.9, seats: 1, mat: M.fabricTeal, seatMat: M.fabricTeal, backMat: M.fabricTeal, armMat: M.fabricTeal, pillowA: M.fabricRust, pillowB: M.cushionSongket });
    addCoffeeTable(kit, M, GI, -1.45, 3.5, G, 'oval');
    // round side table + floor lamp
    kit.cyl(GI, M.woodMid, -4.95, G + 0.55, 1.7, 0.24, 0.24, 0.035, { seg: 22 });
    kit.cyl(GI, M.brassDark, -4.95, G + 0.29, 1.7, 0.035, 0.035, 0.52, { seg: 10 });
    kit.cyl(GI, M.brassDark, -4.95, G + 0.03, 1.7, 0.18, 0.2, 0.04, { seg: 20 });
    floorLamp(GI, -5.02, 1.85, G, 1.0);
    // console + art on west wall
    addCurvedConsole(kit, M, GI, -5.15, -4.75, 0.55, 1.95, G);
    addArt(kit, M, GI, { axis: 'x', face: -5.28, dir: 1, uc: 0.84, yc: 2.68, w: 0.5, h: 0.88, mat: M.art2 });
    addArt(kit, M, GI, { axis: 'x', face: -5.28, dir: 1, uc: 1.44, yc: 2.68, w: 0.5, h: 0.88, mat: M.art1 });
    addArt(kit, M, GI, { axis: 'x', face: -5.28, dir: 1, uc: 2.04, yc: 2.68, w: 0.5, h: 0.88, mat: M.art3 });
    // wainscot strip and chair rail on the west wall
    kit.plane(GI, M.woodCarved, -5.275, 1.35, 3.15, 6.05, 0.68, { rot: [0, PI / 2, 0], uv: 'unit' });
    kit.boxBounds(GI, M.woodDark, -5.32, -5.25, 0.96, 1.0, 0.12, 6.2);
    kit.boxBounds(GI, M.woodDark, -5.32, -5.25, 1.72, 1.79, 0.12, 6.2);
    // plants
    addPlant(kit, M, GI, 2.95, 0.55, G, 1.35, M.ceramicCream, M.leafBanana);
    addPlant(kit, M, GI, -4.95, 5.95, G, 0.95, M.ceramicGreen, M.leafBanana);
    // chandelier + fan
    addChandelier(kit, M, GI, -1.25, 3.35, 10.35);
    addCeilingFan(kit, M, GI, 0.95, 1.25, 9.6, 0.72, 1.15, 5);
    // curtains at the tall front lights
    curtainsZ(kit, M, GI, M.curtainOat, -4.2, 1.2, 0.14, G, 3.9, 1);
    curtainsZ(kit, M, GI, M.curtainOat, 4.2, 1.2, 0.14, G, 3.9, 1);
    // decorative floor lantern beside the stair
    kit.box(GI, M.ceramicGreen, 3.05, G + 0.34, 0.8, 0.28, 0.68, 0.28);
    kit.sphere(GI, M.lampGlow, 3.05, G + 0.78, 0.8, 0.13, { seg: 12 });
    // entry mat
    kit.box(GI, M.fabricCharcoal, 0, G + 0.04, 0.55, 1.8, 0.025, 0.72);
    kit.box(GI, M.fabricOat, 0, G + 0.055, 0.55, 1.66, 0.018, 0.58);
  }

  // ---------------- DINING (Ruang Makan) ----------------
  {
    addRug(kit, GI, M.rugEarth, -4.25, -0.25, 6.95, 11.25, G, M.fabricCharcoal);
    // trestle table
    kit.softBox(GI, M.woodMid, -2.25, G + 0.77, 9.1, 1.16, 0.075, 3.34, { r: 0.08, bevel: 0.022 });
    kit.box(GI, M.woodDark, -2.25, G + 0.7, 9.1, 0.92, 0.08, 0.11);
    for (const z of [7.95, 10.25]) {
      kit.softBox(GI, M.woodDark, -2.25, G + 0.36, z, 0.92, 0.66, 0.14, { r: 0.04, bevel: 0.015 });
      kit.box(GI, M.woodDark, -2.25, G + 0.07, z, 0.98, 0.1, 0.22);
      for (const dx of [-0.42, 0.42]) kit.cyl(GI, M.brassDark, -2.25 + dx, G + 0.74, z, 0.035, 0.045, 0.08, { seg: 10 });
      for (const dx of [-0.44, 0.44]) kit.cyl(GI, M.woodMid, -2.25 + dx, G + 0.9, z, 0.055, 0.075, 0.2, { seg: 12 });
    }
    // chairs: 4 each side + 2 heads
    for (const z of [7.78, 8.63, 9.48, 10.33]) {
      addDiningChair(kit, M, GI, -3.28, z, PI / 2, G, { matSeat: M.fabricCream, matBack: M.fabricOat });
      addDiningChair(kit, M, GI, -1.22, z, -PI / 2, G, { matSeat: M.fabricCream, matBack: M.fabricOat });
    }
    addDiningChair(kit, M, GI, -2.25, 6.96, 0, G, { matSeat: M.fabricOat, matBack: M.fabricCream });
    addDiningChair(kit, M, GI, -2.25, 11.27, PI, G, { matSeat: M.fabricOat, matBack: M.fabricCream });
    // runner, plates, glasses and styling
    kit.box(GI, M.fabricTeal, -2.25, G + 0.814, 9.1, 0.38, 0.012, 3.1);
    kit.box(GI, M.goldAged, -2.25, G + 0.822, 7.62, 0.3, 0.006, 0.02);
    kit.box(GI, M.goldAged, -2.25, G + 0.822, 10.58, 0.3, 0.006, 0.02);
    const seats = [[-2.56, 7.78], [-2.56, 8.63], [-2.56, 9.48], [-2.56, 10.33], [-1.94, 7.78], [-1.94, 8.63], [-1.94, 9.48], [-1.94, 10.33], [-2.25, 7.6], [-2.25, 10.6]];
    for (const [px, pz] of seats) {
      kit.cyl(GI, M.ceramicCream, px, G + 0.825, pz, 0.115, 0.1, 0.018, { seg: 22 });
      kit.cyl(GI, M.ceramicCream, px, G + 0.842, pz - 0.01, 0.07, 0.055, 0.03, { seg: 18 });
      if (Math.abs(pz - 9.1) > 0.4) kit.cyl(GI, M.glassWare, px + (px < -2.25 ? -0.23 : 0.23), G + 0.89, pz - 0.1, 0.034, 0.028, 0.12, { seg: 12, open: true });
    }
    // centerpiece
    addVase(kit, M, GI, -2.25, G + 0.815, 9.15, M.ceramicCream, 1.05, true);
    kit.cyl(GI, M.woodFurn, -2.25, G + 0.84, 8.35, 0.24, 0.28, 0.06, { seg: 24 });
    for (let i = 0; i < 5; i++) {
      const a = i * 1.256;
      kit.sphere(GI, i % 2 ? M.ceramicRust : M.candleOrange || M.ceramicRust, -2.25 + Math.cos(a) * 0.12, G + 0.91, 8.35 + Math.sin(a) * 0.12, 0.075, { seg: 12 });
    }
    // linear pendant
    kit.box(GI, M.brassDark, -2.25, G + 2.38, 9.1, 0.06, 0.06, 3.2);
    for (const z of [7.95, 10.25]) kit.cyl(GI, M.brassDark, -2.25, G + 2.67, z, 0.012, 0.012, 0.56, { seg: 6 });
    for (const z of [7.85, 8.48, 9.1, 9.72, 10.35]) {
      kit.cyl(GI, M.brassDark, -2.25, G + 2.28, z, 0.012, 0.012, 0.16, { seg: 6 });
      kit.cyl(GI, M.lampShadeCream, -2.25, G + 2.12, z, 0.085, 0.145, 0.2, { seg: 20, open: true });
      kit.sphere(GI, M.lampGlow, -2.25, G + 2.12, z, 0.06, { seg: 12 });
    }
    // sideboard on west wall (before study doors)
    kit.softBox(GI, M.woodFurn, -5.18, G + 0.52, 7.47, 0.38, 0.82, 1.46, { r: 0.03, bevel: 0.015 });
    kit.box(GI, M.counter, -5.16, G + 0.95, 7.47, 0.43, 0.035, 1.52);
    for (let i = 0; i < 3; i++) kit.box(GI, M.woodMid, -4.98, G + 0.55, 6.97 + i * 0.47, 0.025, 0.66, 0.36);
    for (let i = 0; i < 3; i++) kit.box(GI, M.goldAged, -4.96, G + 0.66, 7.1 + i * 0.47, 0.025, 0.18, 0.035);
    addTableLamp(kit, M, GI, -5.14, G + 0.98, 6.95, 0.85, M.lampShadeCream, M.ceramicGreen);
    addVase(kit, M, GI, -5.12, G + 0.98, 7.85, M.ceramicRust, 0.8, false);
    kit.box(GI, M.fabricTeal, -5.12, G + 0.99, 7.6, 0.26, 0.035, 0.34, { rot: [0, 0.2, 0] });
    addArt(kit, M, GI, { axis: 'x', face: -5.28, dir: 1, uc: 7.48, yc: 2.55, w: 0.98, h: 0.78, mat: M.art2 });
    // curtains at the sliding doors
    curtainsZ(kit, M, GI, M.curtainOat, -2.7, 4.2, 11.84, G, 3.68, -1);
    addPlant(kit, M, GI, -5.0, 11.35, G, 0.95, M.ceramicCream, M.leafBanana);
    addCeilingFan(kit, M, GI, -3.9, 10.8, 3.88, 0.2, 0.62, 5);
  }

  // ---------------- KITCHEN (Dapur) ----------------
  {
    // base run along rear wall
    kit.box(GI, M.woodFurn, 3.5, G + 0.44, 11.69, 4.0, 0.84, 0.6);
    kit.box(GI, M.blackMetal, 3.5, G + 0.05, 11.86, 3.96, 0.08, 0.28);
    kit.box(GI, M.counter, 3.5, G + 0.9, 11.67, 4.06, 0.055, 0.65);
    // door fronts (rear run)
    for (let i = 0; i < 5; i++) {
      const dx = 1.68 + i * 0.76;
      kit.box(GI, i % 2 ? M.woodMid : M.woodFurn, dx + 0.36, G + 0.47, 11.385, 0.7, 0.76, 0.025);
      kit.box(GI, M.goldAged, dx + 0.36, G + 0.8, 11.362, 0.26, 0.028, 0.025);
    }
    // backsplash strips & shelf
    kit.box(GI, M.bathTile, 1.85, G + 1.14, 11.985, 0.7, 0.48, 0.03);
    kit.box(GI, M.bathTile, 5.18, G + 1.14, 11.985, 0.74, 0.48, 0.03);
    kit.box(GI, M.counter, 3.5, G + 1.08, 11.98, 2.6, 0.36, 0.035);
    // sink and faucet
    kit.box(GI, M.steelDark, 3.55, G + 0.925, 11.72, 0.82, 0.04, 0.42);
    kit.box(GI, M.steel, 3.55, G + 0.95, 11.72, 0.74, 0.015, 0.34);
    kit.box(GI, M.steelDark, 3.55, G + 0.87, 11.74, 0.68, 0.08, 0.27);
    kit.cyl(GI, M.gold, 3.55, G + 1.12, 11.92, 0.022, 0.025, 0.36, { seg: 12 });
    kit.beam(GI, M.gold, V3(3.55, G + 1.3, 11.92), V3(3.55, G + 1.3, 11.67), 0.036, 0.036);
    kit.cyl(GI, M.gold, 3.55, G + 1.25, 11.67, 0.018, 0.018, 0.11, { seg: 10 });
    // fruit bowl + board
    kit.softBox(GI, M.woodMid, 4.55, G + 0.935, 11.65, 0.8, 0.035, 0.4, { r: 0.06, bevel: 0.015 });
    kit.lathe(GI, M.ceramicCream, [[0, 0], [0.14, 0], [0.2, 0.06], [0.22, 0.14], [0.19, 0.16]], 2.15, G + 0.93, 11.62, { seg: 22 });
    for (const [dx, dz, mat] of [[-0.08, 0, M.ceramicRust], [0.08, 0.03, M.ceramicGreen], [0.01, -0.08, M.goldAged], [0.02, 0.09, M.ceramicRust]]) kit.sphere(GI, mat, 2.15 + dx, G + 1.08, 11.62 + dz, 0.07, { seg: 12 });
    // tall units: integrated fridge + oven tower
    kit.box(GI, M.woodFurn, 6.35, G + 1.33, 11.68, 1.4, 2.56, 0.62);
    kit.box(GI, M.steel, 5.74, G + 1.35, 11.36, 0.68, 1.9, 0.035);
    kit.box(GI, M.woodFurn, 5.74, G + 2.36, 11.345, 0.68, 0.36, 0.035);
    kit.box(GI, M.steel, 5.65, G + 1.35, 11.33, 0.035, 1.1, 0.045);
    kit.box(GI, M.steel, 5.83, G + 1.35, 11.33, 0.035, 1.1, 0.045);
    // oven & combi
    kit.box(GI, M.blackMetal, 6.68, G + 1.18, 11.355, 0.6, 0.52, 0.035);
    kit.box(GI, M.glass, 6.68, G + 1.2, 11.33, 0.5, 0.34, 0.02);
    kit.box(GI, M.steel, 6.68, G + 1.47, 11.33, 0.56, 0.035, 0.035);
    kit.box(GI, M.blackMetal, 6.68, G + 1.82, 11.355, 0.6, 0.42, 0.035);
    kit.box(GI, M.glass, 6.68, G + 1.84, 11.33, 0.5, 0.26, 0.02);
    kit.box(GI, M.steel, 6.68, G + 2.05, 11.33, 0.56, 0.03, 0.035);
    // counter styling: kettle, canisters, bowls
    kit.cyl(GI, M.blackMetal, 1.88, G + 1.03, 11.62, 0.09, 0.11, 0.2, { seg: 18 });
    kit.beam(GI, M.blackMetal, V3(1.97, G + 1.14, 11.62), V3(2.08, G + 1.1, 11.62), 0.03, 0.035);
    for (let i = 0; i < 3; i++) kit.cyl(GI, i === 1 ? M.ceramicGreen : M.ceramicCream, 4.95 + i * 0.15, G + 1.03 + i * 0.025, 11.82, 0.055, 0.06, 0.2 + i * 0.05, { seg: 14 });
    // upper open shelf
    kit.box(GI, M.woodMid, 1.82, G + 1.68, 11.86, 0.58, 0.035, 0.24);
    kit.box(GI, M.woodMid, 1.82, G + 2.04, 11.86, 0.58, 0.035, 0.22);
    for (let i = 0; i < 3; i++) kit.cyl(GI, i % 2 ? M.ceramicRust : M.ceramicCream, 1.66 + i * 0.15, G + 1.83, 11.86, 0.045, 0.055, 0.22, { seg: 12 });
    addPlant(kit, M, GI, 1.7, 11.86, G + 2.1, 0.42, M.ceramicCream, M.leafShrub);
    // island
    kit.softBox(GI, M.woodFurn, 3.9, G + 0.45, 8.62, 3.02, 0.78, 1.12, { r: 0.04, bevel: 0.018 });
    kit.box(GI, M.woodDark, 3.9, G + 0.05, 8.72, 2.8, 0.08, 0.7);
    kit.box(GI, M.woodMid, 2.4, G + 0.46, 8.62, 0.035, 0.72, 1.06);
    for (let i = 0; i < 4; i++) kit.box(GI, i % 2 ? M.woodFurn : M.woodMid, 3.52 + i * 0.7, G + 0.46, 8.045, 0.64, 0.7, 0.03);
    for (let i = 0; i < 4; i++) { kit.cyl(GI, M.goldAged, 2.75 + i * 0.58, G + 0.69, 8.025, 0.016, 0.016, 0.12, { rot: [0, 0, PI / 2], seg: 8 }); }
    kit.box(GI, M.counter, 3.9, G + 0.86, 8.62, 3.12, 0.055, 1.2);
    // induction hob
    kit.box(GI, M.blackMetal, 3.12, G + 0.895, 8.6, 0.78, 0.024, 0.58);
    for (const [ax, az, ar] of [[-0.2, -0.14, 0.11], [0.2, -0.14, 0.1], [-0.2, 0.15, 0.1], [0.2, 0.15, 0.11]]) kit.torus(GI, M.steelDark, 3.12 + ax, G + 0.912, 8.6 + az, ar, 0.008, { rot: [PI / 2, 0, 0], seg: 8, seg2: 24 });
    // prep sink and faucet
    kit.box(GI, M.steelDark, 4.68, G + 0.895, 8.6, 0.48, 0.03, 0.38);
    kit.box(GI, M.steel, 4.68, G + 0.912, 8.6, 0.42, 0.012, 0.32);
    kit.cyl(GI, M.gold, 4.68, G + 1.06, 8.86, 0.02, 0.022, 0.3, { seg: 10 });
    kit.beam(GI, M.gold, V3(4.68, G + 1.2, 8.86), V3(4.68, G + 1.2, 8.64), 0.032, 0.032);
    kit.cyl(GI, M.gold, 4.68, G + 1.15, 8.64, 0.016, 0.016, 0.09, { seg: 8 });
    // bowl of citrus and utensils on island
    kit.lathe(GI, M.ceramicGreen, [[0, 0], [0.15, 0], [0.22, 0.07], [0.23, 0.15], [0.2, 0.16]], 4.55, G + 0.9, 8.95, { seg: 22 });
    for (const [dx, dz] of [[-0.07, 0], [0.08, 0.02], [0.0, -0.08], [0.01, 0.09]]) kit.sphere(GI, M.goldAged, 4.55 + dx, G + 1.04, 8.95 + dz, 0.07, { seg: 12 });
    // bar stools
    for (const x of [2.95, 3.78, 4.62]) addBarStool(kit, M, GI, x, 7.66, 0, G);
    // hood and pendants
    kit.cyl(GI, M.blackMetal, 3.12, G + 2.8, 8.6, 0.11, 0.13, 0.82, { seg: 16 });
    kit.softBox(GI, M.blackMetal, 3.12, G + 2.36, 8.6, 0.7, 0.12, 0.42, { r: 0.08, bevel: 0.025 });
    kit.box(GI, M.brassDark, 3.12, G + 2.43, 8.6, 0.74, 0.025, 0.46);
    addGlobePendant(kit, M, GI, 4.28, 8.6, 3.86, 0.94, 0.13, M.lampShadeCream);
    addGlobePendant(kit, M, GI, 4.88, 8.6, 3.86, 1.06, 0.13, M.lampShadeCream);
    addCeilingFan(kit, M, GI, 2.2, 10.2, 3.88, 0.22, 0.7, 5);
    // small herb pots on counter
    for (const x of [2.4, 2.72]) addPlant(kit, M, GI, x, 11.55, G + 0.92, 0.34, M.ceramicRust, M.leafShrub);
    // under-cabinet light strip
    kit.box(GI, M.lampGlow, 3.5, G + 0.79, 11.93, 2.8, 0.02, 0.02);
  }

  // ---------------- WET KITCHEN & LAUNDRY ----------------
  {
    // counter run along east wall
    kit.box(GI, M.woodFurn, 10.7, G + 0.44, 9.4, 0.6, 0.84, 4.4);
    kit.box(GI, M.blackMetal, 10.86, G + 0.05, 9.4, 0.25, 0.08, 4.3);
    kit.box(GI, M.counter, 10.68, G + 0.9, 9.4, 0.64, 0.055, 4.45);
    for (let i = 0; i < 5; i++) {
      kit.box(GI, i % 2 ? M.woodMid : M.woodFurn, 10.39, G + 0.47, 7.5 + i * 0.84, 0.03, 0.74, 0.78);
      kit.box(GI, M.goldAged, 10.365, G + 0.8, 7.5 + i * 0.84, 0.028, 0.028, 0.28);
    }
    kit.box(GI, M.bathTile, 10.985, G + 1.14, 9.4, 0.03, 0.48, 4.3);
    // sink & gas hob
    kit.box(GI, M.steelDark, 10.68, G + 0.935, 8.66, 0.42, 0.04, 0.62);
    kit.box(GI, M.steel, 10.68, G + 0.96, 8.66, 0.34, 0.015, 0.54);
    kit.cyl(GI, M.gold, 10.9, G + 1.12, 8.66, 0.02, 0.022, 0.32, { seg: 10 });
    kit.beam(GI, M.gold, V3(10.9, G + 1.28, 8.66), V3(10.62, G + 1.28, 8.66), 0.032, 0.032);
    kit.cyl(GI, M.gold, 10.62, G + 1.23, 8.66, 0.016, 0.016, 0.1, { seg: 8 });
    kit.box(GI, M.blackMetal, 10.68, G + 0.905, 9.88, 0.5, 0.03, 0.72);
    for (const [dz, r] of [[-0.2, 0.11], [0.2, 0.11], [-0.05, 0.08]]) kit.torus(GI, M.steelDark, 10.68, G + 0.925, 9.88 + dz, r, 0.009, { rot: [PI / 2, 0, 0], seg: 8, seg2: 22 });
    kit.cyl(GI, M.steelDark, 10.68, G + 1.02, 9.88, 0.16, 0.2, 0.28, { seg: 16 });
    // wall cabinets and hood
    kit.box(GI, M.woodFurn, 10.86, G + 2.52, 9.88, 0.3, 0.44, 0.86);
    kit.box(GI, M.steelDark, 10.6, G + 2.28, 9.88, 0.5, 0.14, 0.8);
    kit.cyl(GI, M.steelDark, 10.7, G + 2.9, 9.88, 0.09, 0.09, 1.5, { seg: 12 });
    kit.box(GI, M.woodFurn, 10.88, G + 2.3, 7.62, 0.28, 0.72, 1.15);
    for (let i = 0; i < 3; i++) kit.box(GI, M.lampGlow, 10.72, G + 2.28, 7.2 + i * 0.38, 0.014, 0.018, 0.2);
    // laundry: washer and dryer stack, plus utility sink
    for (let i = 0; i < 2; i++) {
      const y = G + 0.45 + i * 0.86;
      kit.softBox(GI, M.ceramicWhite, 7.88, y, 6.84, 0.62, 0.82, 0.62, { r: 0.05, bevel: 0.02 });
      kit.cyl(GI, M.glassDark, 7.88, y + 0.02, 6.5, 0.22, 0.22, 0.035, { rot: [PI / 2, 0, 0], seg: 24 });
      kit.torus(GI, M.steel, 7.88, y + 0.02, 6.48, 0.23, 0.025, { seg: 8, seg2: 28 });
      kit.box(GI, M.blackMetal, 8.08, y + 0.3, 6.5, 0.22, 0.06, 0.03);
      kit.cyl(GI, M.steel, 7.62, y + 0.36, 6.5, 0.05, 0.05, 0.035, { rot: [PI / 2, 0, 0], seg: 14 });
    }
    kit.box(GI, M.woodFurn, 8.75, G + 0.44, 6.84, 0.85, 0.84, 0.6);
    kit.box(GI, M.counter, 8.75, G + 0.9, 6.84, 0.9, 0.055, 0.63);
    kit.box(GI, M.steelDark, 8.75, G + 0.925, 6.82, 0.6, 0.02, 0.38);
    kit.cyl(GI, M.gold, 8.95, G + 1.05, 7.05, 0.018, 0.02, 0.28, { seg: 10 });
    kit.beam(GI, M.gold, V3(8.95, G + 1.19, 7.05), V3(8.95, G + 1.19, 6.84), 0.03, 0.03);
    // shelves with baskets and bottles
    for (let s = 0; s < 2; s++) {
      kit.box(GI, M.woodMid, 8.72, G + 2.1 + s * 0.45, 6.58, 1.9, 0.035, 0.28);
      for (let i = 0; i < 3; i++) kit.softBox(GI, i % 2 ? M.fabricOat : M.woodMid, 7.95 + i * 0.62, G + 2.24 + s * 0.45, 6.6, 0.42, 0.28, 0.26, { r: 0.04, bevel: 0.02 });
      kit.box(GI, M.ceramicGreen, 9.35, G + 2.3 + s * 0.45, 6.58, 0.18, 0.32, 0.16);
    }
    // tall pantry on north wall
    kit.box(GI, M.woodFurn, 10.2, G + 1.33, 6.74, 1.42, 2.56, 0.56);
    for (let i = 0; i < 2; i++) {
      kit.box(GI, M.woodMid, 9.85 + i * 0.7, G + 1.35, 7.04, 0.64, 2.3, 0.03);
      kit.box(GI, M.goldAged, 10.18 + i * 0.62, G + 1.35, 7.07, 0.03, 0.38, 0.035);
    }
    // cleaning corner + herb pots
    kit.cyl(GI, M.woodMid, 10.72, G + 0.45, 11.5, 0.17, 0.15, 0.82, { seg: 16 });
    kit.cyl(GI, M.woodDark, 10.72, G + 0.94, 11.5, 0.018, 0.018, 1.2, { seg: 8 });
    addPlant(kit, M, GI, 10.72, 8.2, G + 0.94, 0.45, M.ceramicRust, M.leafShrub);
    addPlant(kit, M, GI, 10.72, 10.9, G + 0.94, 0.45, M.ceramicCream, M.leafShrub);
    // drying rail
    kit.cyl(GI, M.steel, 10.58, G + 2.42, 10.8, 0.025, 0.025, 1.1, { rot: [PI / 2, 0, 0], seg: 8 });
    // floor mat
    addRug(kit, GI, M.fabricOat, 8.35, 9.35, 8.1, 10.7, G, M.leather);
  }

  // ---------------- STUDY / LIBRARY (Bilik Belajar) ----------------
  {
    addRug(kit, GI, M.rugEarth, -10.4, -6.6, 7.9, 10.7, G, M.fabricCharcoal);
    addBookcase(kit, M, GI, { axis: 'x', front: 6.92, dir: 1, u0: -10.85, u1: -5.72, fy: G, h: 2.78, depth: 0.4, levels: 5, seed: 11, bookMats: BOOKS });
    addBookcase(kit, M, GI, { axis: 'z', front: -5.86, dir: -1, u0: 6.58, u1: 8.22, fy: G, h: 2.78, depth: 0.36, levels: 5, seed: 12, bookMats: BOOKS });
    addBookcase(kit, M, GI, { axis: 'z', front: -5.86, dir: -1, u0: 10.14, u1: 11.82, fy: G, h: 2.78, depth: 0.36, levels: 5, seed: 13, bookMats: BOOKS });
    // desk
    kit.softBox(GI, M.woodMid, -6.7, G + 0.76, 11.55, 2.0, 0.065, 0.82, { r: 0.05, bevel: 0.02 });
    kit.box(GI, M.woodDark, -6.7, G + 0.7, 11.9, 1.92, 0.08, 0.08);
    for (const dx of [-0.92, 0.92]) kit.box(GI, M.woodDark, -6.7 + dx, G + 0.36, 11.55, 0.07, 0.72, 0.72);
    // drawer pedestal
    kit.softBox(GI, M.woodFurn, -5.95, G + 0.43, 11.58, 0.42, 0.62, 0.62, { r: 0.025, bevel: 0.012 });
    for (let i = 0; i < 3; i++) { kit.box(GI, M.woodMid, -5.95, G + 0.24 + i * 0.19, 11.265, 0.36, 0.16, 0.02); kit.box(GI, M.goldAged, -5.95, G + 0.29 + i * 0.19, 11.245, 0.14, 0.022, 0.025); }
    // laptop, books, lamp, mug
    kit.softBox(GI, M.steel, -6.95, G + 0.805, 11.42, 0.36, 0.022, 0.26, { r: 0.02, bevel: 0.008 });
    kit.box(GI, M.blackMetal, -6.78, G + 0.846, 11.56, 0.34, 0.012, 0.22, { rot: [0, 0, Math.PI / 2] });
    kit.box(GI, M.steel, -6.87, G + 0.956, 11.66, 0.34, 0.23, 0.015, { rot: [-0.28, 0, 0] });
    kit.box(GI, M.blackMetal, -6.87, G + 0.962, 11.665, 0.3, 0.19, 0.017, { rot: [-0.28, 0, 0] });
    addTableLamp(kit, M, GI, -7.45, G + 0.8, 11.72, 0.92, M.lampShadeCream, M.brassDark);
    kit.cyl(GI, M.ceramicCream, -6.2, G + 0.85, 11.5, 0.045, 0.038, 0.1, { seg: 16 });
    kit.cyl(GI, M.woodDark, -6.2, G + 0.83, 11.5, 0.075, 0.075, 0.015, { seg: 18 });
    for (let i = 0; i < 3; i++) kit.box(GI, [M.fabricTeal, M.fabricRust, M.fabricOat][i], -6.25, G + 0.815 + i * 0.028, 11.3, 0.3, 0.026, 0.22, { rot: [0, 0.12 * i, 0] });
    // desk chair
    addDeskChair(kit, M, GI, -6.75, 10.62, 0, G, M.leather);
    // reading chairs facing each other across a round table
    addSeat(kit, M, GI, { x: -10.05, z: 8.8, rot: PI / 2, fy: G, length: 0.86, depth: 0.86, seats: 1, mat: M.fabricRust, seatMat: M.fabricRust, backMat: M.fabricRust, armMat: M.fabricRust, pillowA: M.fabricTeal, pillowB: M.cushionSongket });
    addSeat(kit, M, GI, { x: -8.7, z: 9.2, rot: -PI / 2, fy: G, length: 0.86, depth: 0.86, seats: 1, mat: M.fabricTeal, seatMat: M.fabricTeal, backMat: M.fabricTeal, armMat: M.fabricTeal, pillowA: M.fabricOat, pillowB: M.cushionSongket });
    kit.cyl(GI, M.woodMid, -9.25, G + 0.55, 9.0, 0.26, 0.26, 0.035, { seg: 24 });
    kit.cyl(GI, M.brassDark, -9.25, G + 0.28, 9.0, 0.035, 0.035, 0.5, { seg: 10 });
    kit.cyl(GI, M.brassDark, -9.25, G + 0.025, 9.0, 0.18, 0.2, 0.04, { seg: 22 });
    addVase(kit, M, GI, -9.25, G + 0.57, 9.0, M.ceramicCream, 0.55, true);
    // library ladder against the south shelves
    for (const x of [-10.55, -10.05]) {
      kit.beam(GI, M.woodMid, V3(x, G + 0.04, 7.55), V3(x, G + 2.7, 6.95), 0.06, 0.06);
    }
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const y = G + 0.04 + 2.66 * t, z = 7.55 - 0.6 * t;
      kit.cyl(GI, M.woodMid, -10.3, y, z, 0.024, 0.024, 0.5, { rot: [0, 0, PI / 2], seg: 8 });
    }
    // framed art on the east wall above the door
    addArt(kit, M, GI, { axis: 'x', face: -5.3, dir: 1, uc: 11.1, yc: 2.95, w: 0.8, h: 0.7, mat: M.art1 });
    addPlant(kit, M, GI, -10.45, 11.35, G, 1.15, M.ceramicCream, M.leafBanana);
    curtainsZ(kit, M, GI, M.curtainOat, -8.8, 2.0, 11.84, G, 3.7, -1);
    curtainsX(kit, M, GI, M.curtainOat, 8.0, 1.6, -10.84, G, 3.7, 1);
    curtainsX(kit, M, GI, M.curtainOat, 10.6, 1.6, -10.84, G, 3.7, 1);
    addCeilingFan(kit, M, GI, -9.75, 9.0, 3.88, 0.22, 0.58, 5);
  }

  // ---------------- GUEST SUITE 1 (Bilik 4) ----------------
  {
    addRug(kit, GI, M.rugEarth, -10.45, -6.9, 3.72, 6.0, G, M.fabricCharcoal);
    addBed(kit, M, GI, { cx: -8.9, cz: 5.25, w: 1.8, l: 2.1, head: 'N', fy: G, headboard: 'carved', throwMat: M.fabricTeal, accentMat: M.fabricRust });
    addNightstand(kit, M, GI, -10.2, 6.02, G, 0.5, 0.4, PI);
    addNightstand(kit, M, GI, -7.6, 6.02, G, 0.5, 0.4, PI);
    addTableLamp(kit, M, GI, -10.2, G + 0.72, 6.02, 0.9, M.lampShadeCream, M.ceramicGreen);
    addTableLamp(kit, M, GI, -7.6, G + 0.72, 6.02, 0.9, M.lampShadeCream, M.ceramicRust);
    // built-in wardrobe
    addBuiltIn(kit, M, GI, { axis: 'z', front: -5.86, dir: -1, u0: 0.95, u1: 3.32, fy: G, h: 2.55, depth: 0.42 });
    // writing desk under the front window
    kit.softBox(GI, M.woodMid, -8.0, G + 0.74, 0.84, 2.0, 0.06, 0.7, { r: 0.045, bevel: 0.018 });
    for (const dx of [-0.88, 0.88]) kit.box(GI, M.woodDark, -8.0 + dx, G + 0.36, 0.84, 0.06, 0.72, 0.58);
    kit.box(GI, M.woodDark, -8.0, G + 0.68, 1.14, 1.8, 0.07, 0.06);
    addTableLamp(kit, M, GI, -8.65, G + 0.78, 0.95, 0.72, M.lampShadeCream, M.ceramicCream);
    for (let i = 0; i < 2; i++) kit.box(GI, i ? M.fabricRust : M.fabricTeal, -7.55, G + 0.785 + i * 0.035, 0.9, 0.3, 0.03, 0.22, { rot: [0, 0.25, 0] });
    addDiningChair(kit, M, GI, -8.0, 1.62, PI, G, { matSeat: M.fabricCream, matBack: M.fabricOat });
    // armchair by the wardrobe
    addSeat(kit, M, GI, { x: -6.45, z: 2.35, rot: PI / 2, fy: G, length: 0.86, depth: 0.86, seats: 1, mat: M.fabricOat, seatMat: M.fabricCream, backMat: M.fabricOat, armMat: M.fabricOat, pillowA: M.fabricTeal, pillowB: M.cushionSongket });
    addArt(kit, M, GI, { axis: 'z', face: 6.32, dir: -1, uc: -8.9, yc: 3.15, w: 0.95, h: 0.52, mat: M.art2 });
    curtainsZ(kit, M, GI, M.curtainOat, -7.2, 2.4, 0.16, G, 3.72, 1);
    addPlant(kit, M, GI, -10.5, 2.65, G, 0.9, M.ceramicCream, M.leafBanana);
    addCeilingFan(kit, M, GI, -8.2, 3.5, 3.88, 0.22, 0.8, 5);
    // ensuite 4
    addShower(kit, M, GI, -10.92, -9.82, 0.12, 1.05, G, ['x1', 'z1'], 'x0');
    addVanity(kit, M, GI, -10.64, 1.62, PI / 2, G, 0.86, 0.5);
    addToilet(kit, M, GI, -8.95, 1.64, -PI / 2, G);
    kit.box(GI, M.bathTile, -10.96, G + 1.7, 1.62, 0.025, 1.2, 1.2);
    kit.box(GI, M.fabricOat, -8.9, G + 1.35, 2.12, 0.28, 0.42, 0.045);
    kit.cyl(GI, M.goldAged, -8.9, G + 1.58, 2.1, 0.016, 0.016, 0.45, { rot: [0, 0, PI / 2], seg: 8 });
  }

  // ---------------- GUEST SUITE 2 (Bilik 5) ----------------
  {
    addRug(kit, GI, M.rugEarth, 6.9, 10.45, 3.72, 6.0, G, M.fabricCharcoal);
    addBed(kit, M, GI, { cx: 8.9, cz: 5.25, w: 1.8, l: 2.1, head: 'N', fy: G, headboard: 'carved', throwMat: M.fabricTeal, accentMat: M.fabricRust });
    addNightstand(kit, M, GI, 7.6, 6.02, G, 0.5, 0.4, PI);
    addNightstand(kit, M, GI, 10.2, 6.02, G, 0.5, 0.4, PI);
    addTableLamp(kit, M, GI, 7.6, G + 0.72, 6.02, 0.9, M.lampShadeCream, M.ceramicRust);
    addTableLamp(kit, M, GI, 10.2, G + 0.72, 6.02, 0.9, M.lampShadeCream, M.ceramicGreen);
    addBuiltIn(kit, M, GI, { axis: 'z', front: 5.86, dir: 1, u0: 0.95, u1: 3.32, fy: G, h: 2.55, depth: 0.42 });
    kit.softBox(GI, M.woodMid, 8.0, G + 0.74, 0.84, 2.0, 0.06, 0.7, { r: 0.045, bevel: 0.018 });
    for (const dx of [-0.88, 0.88]) kit.box(GI, M.woodDark, 8.0 + dx, G + 0.36, 0.84, 0.06, 0.72, 0.58);
    kit.box(GI, M.woodDark, 8.0, G + 0.68, 1.14, 1.8, 0.07, 0.06);
    addTableLamp(kit, M, GI, 8.65, G + 0.78, 0.95, 0.72, M.lampShadeCream, M.ceramicCream);
    for (let i = 0; i < 2; i++) kit.box(GI, i ? M.fabricRust : M.fabricTeal, 7.55, G + 0.785 + i * 0.035, 0.9, 0.3, 0.03, 0.22, { rot: [0, -0.25, 0] });
    addDiningChair(kit, M, GI, 8.0, 1.62, PI, G, { matSeat: M.fabricCream, matBack: M.fabricOat });
    addSeat(kit, M, GI, { x: 6.45, z: 2.35, rot: -PI / 2, fy: G, length: 0.86, depth: 0.86, seats: 1, mat: M.fabricOat, seatMat: M.fabricCream, backMat: M.fabricOat, armMat: M.fabricOat, pillowA: M.fabricTeal, pillowB: M.cushionSongket });
    addArt(kit, M, GI, { axis: 'z', face: 6.32, dir: -1, uc: 8.9, yc: 3.15, w: 0.95, h: 0.52, mat: M.art3 });
    curtainsZ(kit, M, GI, M.curtainOat, 7.2, 2.4, 0.16, G, 3.72, 1);
    addPlant(kit, M, GI, 10.5, 2.65, G, 0.9, M.ceramicCream, M.leafBanana);
    addCeilingFan(kit, M, GI, 8.2, 3.5, 3.88, 0.22, 0.8, 5);
    // ensuite 5
    addShower(kit, M, GI, 9.82, 10.92, 0.12, 1.05, G, ['x0', 'z1'], 'x1');
    addVanity(kit, M, GI, 10.64, 1.62, -PI / 2, G, 0.86, 0.5);
    addToilet(kit, M, GI, 8.95, 1.64, PI / 2, G);
    kit.box(GI, M.bathTile, 10.96, G + 1.7, 1.62, 0.025, 1.2, 1.2);
    kit.box(GI, M.fabricOat, 8.9, G + 1.35, 2.12, 0.28, 0.42, 0.045);
  }

  // ---------------- POWDER ROOM (under stair) ----------------
  {
    kit.softBox(GI, M.woodFurn, 4.4, G + 0.62, 4.84, 0.66, 0.46, 0.34, { r: 0.02, bevel: 0.01 });
    kit.box(GI, M.counter, 4.4, G + 0.87, 4.84, 0.7, 0.035, 0.38);
    kit.softBox(GI, M.ceramicWhite, 4.4, G + 0.92, 4.88, 0.3, 0.09, 0.24, { r: 0.08, bevel: 0.025 });
    kit.cyl(GI, M.gold, 4.4, G + 0.96, 4.7, 0.015, 0.018, 0.18, { seg: 8 });
    addMirrorPanel(kit, M, GI, { axis: 'z', face: 4.61, dir: 1, u0: 4.05, u1: 4.75, y0: 1.75, y1: 2.55, lit: false });
    addToilet(kit, M, GI, 5.08, 5.4, -PI / 2, G);
    kit.box(GI, M.fabricOat, 4.2, G + 1.2, 5.98, 0.34, 0.44, 0.04);
    kit.cyl(GI, M.goldAged, 4.2, G + 1.42, 5.95, 0.013, 0.013, 0.36, { rot: [0, 0, PI / 2], seg: 8 });
    kit.box(GI, M.rubberMat, 4.25, G + 0.035, 5.2, 0.7, 0.02, 0.6);
  }

  // =====================================================================
  // UPPER FLOOR
  // =====================================================================

  // ---------------- MASTER SUITE (Bilik Utama) ----------------
  {
    addRug(kit, UI, M.rugEarth, -10.25, -6.25, 1.9, 4.3, U, M.fabricCharcoal);
    addBed(kit, M, UI, { cx: -8.2, cz: 3.12, w: 1.8, l: 2.12, head: 'N', fy: U, headboard: 'upholstered', throwMat: M.fabricRust, accentMat: M.cushionSongket });
    addNightstand(kit, M, UI, -9.55, 4.04, U, 0.52, 0.42, PI);
    addNightstand(kit, M, UI, -6.85, 4.04, U, 0.52, 0.42, PI);
    addTableLamp(kit, M, UI, -9.55, U + 0.74, 4.04, 0.8, M.lampShadeCream, M.ceramicGreen);
    addTableLamp(kit, M, UI, -6.85, U + 0.74, 4.04, 0.8, M.lampShadeCream, M.ceramicRust);
    // bed wall: timber slat feature behind headboard
    kit.box(UI, M.woodDark, -8.8, U + 1.36, 4.3, 2.64, 2.52, 0.055);
    for (let i = 0; i < 26; i++) kit.box(UI, i % 3 === 0 ? M.woodMid : M.woodFurn, -10.02 + i * 0.098, U + 1.38, 4.255, 0.055, 2.36, 0.035);
    for (const x of [-10.08, -7.52]) kit.box(UI, M.goldAged, x, U + 1.36, 4.245, 0.035, 2.5, 0.035);
    // bench at the foot
    kit.softBox(UI, M.fabricOat, -8.2, U + 0.46, 1.78, 1.35, 0.12, 0.46, { r: 0.1, bevel: 0.035 });
    for (const dx of [-0.52, 0.52]) for (const dz of [-0.13, 0.13]) kit.cyl(UI, M.brassDark, -8.2 + dx, U + 0.22, 1.78 + dz, 0.024, 0.03, 0.38, { seg: 10 });
    kit.softBox(UI, M.cushionSongket, -8.68, U + 0.57, 1.78, 0.42, 0.1, 0.36, { r: 0.07, bevel: 0.03 });
    // armchair by the front window
    addSeat(kit, M, UI, { x: -6.15, z: 1.32, rot: 0, fy: U, length: 0.88, depth: 0.9, seats: 1, mat: M.fabricRust, seatMat: M.fabricRust, backMat: M.fabricRust, armMat: M.fabricRust, pillowA: M.fabricOat, pillowB: M.cushionSongket });
    // vanity at the west wall
    addVanity(kit, M, UI, -10.63, 0.82, PI / 2, U, 0.8, 0.46);
    // bedside pendant lights
    addGlobePendant(kit, M, UI, -9.55, 4.0, 7.0, 1.52, 0.12, M.lampShadeCream);
    addGlobePendant(kit, M, UI, -6.85, 4.0, 7.0, 1.52, 0.12, M.lampShadeCream);
    // curtains
    curtainsZ(kit, M, UI, M.curtainOat, -7.2, 2.4, 0.16, U, 6.75, 1);
    curtainsX(kit, M, UI, M.curtainOat, 2.3, 2.2, -10.84, U, 6.75, 1);
    addCeilingFan(kit, M, UI, -8.2, 2.35, 7.02, 0.28, 0.64, 5);
    addPlant(kit, M, UI, -10.35, 1.9, U, 0.85, M.ceramicCream, M.leafBanana);
    // dressing room joinery
    addBuiltIn(kit, M, UI, { axis: 'x', front: 5.94, dir: -1, u0: -8.6, u1: -7.2, fy: U, h: 2.68, depth: 0.44 });
    addBuiltIn(kit, M, UI, { axis: 'x', front: 5.94, dir: -1, u0: -5.95, u1: -5.4, fy: U, h: 2.68, depth: 0.44 });
    addBuiltIn(kit, M, UI, { axis: 'z', front: -8.2, dir: 1, u0: 4.45, u1: 5.25, fy: U, h: 2.68, depth: 0.38 });
    addMirrorPanel(kit, M, UI, { axis: 'x', face: -5.48, dir: -1, u0: 4.55, u1: 5.65, y0: 4.95, y1: 6.45 });
    addGlobePendant(kit, M, UI, -7.0, 5.25, 7.0, 1.0, 0.12, M.lampShadeCream);
    // master ensuite
    addShower(kit, M, UI, -10.92, -9.78, 5.04, 6.34, U, ['x1', 'z0'], 'x0');
    addVanity(kit, M, UI, -10.3, 4.78, 0, U, 0.9, 0.48);
    addToilet(kit, M, UI, -9.2, 4.86, 0, U);
    addMirrorPanel(kit, M, UI, { axis: 'z', face: 4.48, dir: 1, u0: -10.78, u1: -9.82, y0: 5.15, y1: 6.15 });
    kit.box(UI, M.bathTile, -8.64, U + 1.7, 5.3, 0.02, 1.2, 0.8);
    kit.box(UI, M.rubberMat, -9.5, U + 0.03, 5.55, 0.75, 0.02, 0.55);
    kit.box(UI, M.fabricOat, -8.9, U + 1.32, 6.2, 0.32, 0.44, 0.04);
  }

  // ---------------- BEDROOM 2 SUITE (Bilik 2) ----------------
  {
    addRug(kit, UI, M.rugEarth, 6.25, 10.25, 1.9, 4.3, U, M.fabricCharcoal);
    addBed(kit, M, UI, { cx: 8.2, cz: 3.12, w: 1.8, l: 2.12, head: 'N', fy: U, headboard: 'upholstered', throwMat: M.fabricTeal, accentMat: M.cushionSongket });
    addNightstand(kit, M, UI, 6.85, 4.04, U, 0.52, 0.42, PI);
    addNightstand(kit, M, UI, 9.55, 4.04, U, 0.52, 0.42, PI);
    addTableLamp(kit, M, UI, 6.85, U + 0.74, 4.04, 0.8, M.lampShadeCream, M.ceramicRust);
    addTableLamp(kit, M, UI, 9.55, U + 0.74, 4.04, 0.8, M.lampShadeCream, M.ceramicGreen);
    kit.box(UI, M.woodDark, 8.8, U + 1.36, 4.3, 2.64, 2.52, 0.055);
    for (let i = 0; i < 26; i++) kit.box(UI, i % 3 === 0 ? M.woodMid : M.woodFurn, 7.56 + i * 0.098, U + 1.38, 4.255, 0.055, 2.36, 0.035);
    for (const x of [7.52, 10.08]) kit.box(UI, M.goldAged, x, U + 1.36, 4.245, 0.035, 2.5, 0.035);
    kit.softBox(UI, M.fabricOat, 8.2, U + 0.46, 1.78, 1.35, 0.12, 0.46, { r: 0.1, bevel: 0.035 });
    for (const dx of [-0.52, 0.52]) for (const dz of [-0.13, 0.13]) kit.cyl(UI, M.brassDark, 8.2 + dx, U + 0.22, 1.78 + dz, 0.024, 0.03, 0.38, { seg: 10 });
    kit.softBox(UI, M.cushionSongket, 8.68, U + 0.57, 1.78, 0.42, 0.1, 0.36, { r: 0.07, bevel: 0.03 });
    addSeat(kit, M, UI, { x: 6.15, z: 1.32, rot: 0, fy: U, length: 0.88, depth: 0.9, seats: 1, mat: M.fabricTeal, seatMat: M.fabricTeal, backMat: M.fabricTeal, armMat: M.fabricTeal, pillowA: M.fabricOat, pillowB: M.cushionSongket });
    addVanity(kit, M, UI, 10.63, 0.82, -PI / 2, U, 0.8, 0.46);
    addGlobePendant(kit, M, UI, 6.85, 4.0, 7.0, 1.52, 0.12, M.lampShadeCream);
    addGlobePendant(kit, M, UI, 9.55, 4.0, 7.0, 1.52, 0.12, M.lampShadeCream);
    curtainsZ(kit, M, UI, M.curtainOat, 7.2, 2.4, 0.16, U, 6.75, 1);
    curtainsX(kit, M, UI, M.curtainOat, 2.3, 2.2, 10.84, U, 6.75, -1);
    addCeilingFan(kit, M, UI, 8.2, 2.35, 7.02, 0.28, 0.64, 5);
    addPlant(kit, M, UI, 10.35, 1.9, U, 0.85, M.ceramicCream, M.leafBanana);
    // dressing joinery
    addBuiltIn(kit, M, UI, { axis: 'x', front: 5.94, dir: -1, u0: 5.4, u1: 5.95, fy: U, h: 2.68, depth: 0.44 });
    addBuiltIn(kit, M, UI, { axis: 'x', front: 5.94, dir: -1, u0: 7.2, u1: 8.6, fy: U, h: 2.68, depth: 0.44 });
    addBuiltIn(kit, M, UI, { axis: 'z', front: 8.2, dir: -1, u0: 4.45, u1: 5.25, fy: U, h: 2.68, depth: 0.38 });
    addMirrorPanel(kit, M, UI, { axis: 'x', face: 5.48, dir: 1, u0: 4.55, u1: 5.65, y0: 4.95, y1: 6.45 });
    addGlobePendant(kit, M, UI, 7.0, 5.25, 7.0, 1.0, 0.12, M.lampShadeCream);
    // ensuite 2
    addShower(kit, M, UI, 9.78, 10.92, 5.04, 6.34, U, ['x0', 'z0'], 'x1');
    addVanity(kit, M, UI, 10.3, 4.78, 0, U, 0.9, 0.48);
    addToilet(kit, M, UI, 9.2, 4.86, 0, U);
    addMirrorPanel(kit, M, UI, { axis: 'z', face: 4.48, dir: 1, u0: 9.82, u1: 10.78, y0: 5.15, y1: 6.15 });
    kit.box(UI, M.bathTile, 8.64, U + 1.7, 5.3, 0.02, 1.2, 0.8);
    kit.box(UI, M.rubberMat, 9.5, U + 0.03, 5.55, 0.75, 0.02, 0.55);
    kit.box(UI, M.fabricOat, 8.9, U + 1.32, 6.2, 0.32, 0.44, 0.04);
  }

  // ---------------- BEDROOM 3 SUITE (Bilik 3) ----------------
  {
    addRug(kit, UI, M.rugEarth, 5.72, 8.75, 8.55, 11.68, U, M.fabricCharcoal);
    addBed(kit, M, UI, { cx: 6.62, cz: 10.1, w: 1.8, l: 2.12, head: 'W', fy: U, headboard: 'upholstered', throwMat: M.fabricRust, accentMat: M.cushionSongket });
    // headboard wall at west
    kit.box(UI, M.woodDark, 5.48, U + 1.34, 10.08, 0.06, 2.5, 2.6);
    for (let i = 0; i < 23; i++) kit.box(UI, i % 3 === 0 ? M.woodMid : M.woodFurn, 5.44, U + 1.36, 8.85 + i * 0.112, 0.04, 2.34, 0.06);
    for (const z of [8.8, 11.36]) kit.box(UI, M.goldAged, 5.43, U + 1.36, z, 0.04, 2.48, 0.035);
    addNightstand(kit, M, UI, 5.74, 8.75, U, 0.46, 0.42, PI / 2);
    addNightstand(kit, M, UI, 5.74, 11.43, U, 0.46, 0.42, PI / 2);
    addTableLamp(kit, M, UI, 5.74, U + 0.72, 8.75, 0.78, M.lampShadeCream, M.ceramicGreen);
    addTableLamp(kit, M, UI, 5.74, U + 0.72, 11.43, 0.78, M.lampShadeCream, M.ceramicRust);
    // bench at the foot of the bed
    kit.softBox(UI, M.fabricOat, 8.0, U + 0.46, 10.1, 0.42, 0.12, 1.32, { r: 0.1, bevel: 0.03 });
    for (const dz of [-0.5, 0.5]) for (const dx of [-0.12, 0.12]) kit.cyl(UI, M.brassDark, 8.0 + dx, U + 0.22, 10.1 + dz, 0.022, 0.028, 0.38, { seg: 10 });
    // desk under the rear window
    kit.softBox(UI, M.woodMid, 9.45, U + 0.75, 11.55, 2.0, 0.06, 0.68, { r: 0.045, bevel: 0.018 });
    for (const dx of [-0.9, 0.9]) kit.box(UI, M.woodDark, 9.45 + dx, U + 0.36, 11.55, 0.06, 0.72, 0.58);
    addTableLamp(kit, M, UI, 8.75, U + 0.78, 11.72, 0.75, M.lampShadeCream, M.ceramicCream);
    for (let i = 0; i < 3; i++) kit.box(UI, [M.fabricTeal, M.fabricRust, M.fabricOat][i], 10.05, U + 0.795 + i * 0.028, 11.6, 0.3, 0.026, 0.22, { rot: [0, -0.15, 0] });
    addDiningChair(kit, M, UI, 9.45, 10.82, 0, U, { matSeat: M.fabricCream, matBack: M.fabricOat });
    // armchair by the side window
    addSeat(kit, M, UI, { x: 9.85, z: 8.95, rot: PI, fy: U, length: 0.88, depth: 0.88, seats: 1, mat: M.fabricTeal, seatMat: M.fabricTeal, backMat: M.fabricTeal, armMat: M.fabricTeal, pillowA: M.fabricOat, pillowB: M.cushionSongket });
    // wardrobe between entry and ensuite doors
    addBuiltIn(kit, M, UI, { axis: 'x', front: 8.42, dir: 1, u0: 6.94, u1: 8.38, fy: U, h: 2.6, depth: 0.56 });
    addArt(kit, M, UI, { axis: 'x', face: 5.49, dir: 1, uc: 11.26, yc: 6.1, w: 0.5, h: 0.7, mat: M.art2 });
    curtainsZ(kit, M, UI, M.curtainOat, 8.2, 3.2, 11.84, U, 6.75, -1);
    addCeilingFan(kit, M, UI, 8.2, 10.1, 7.02, 0.28, 0.72, 5);
    addPlant(kit, M, UI, 10.55, 11.3, U, 0.75, M.ceramicCream, M.leafBanana);
    // ensuite 3
    addShower(kit, M, UI, 10.02, 10.92, 6.5, 7.74, U, ['x0', 'z1'], 'x1');
    addVanity(kit, M, UI, 9.4, 6.78, 0, U, 0.92, 0.5);
    addToilet(kit, M, UI, 7.9, 6.82, 0, U);
    addMirrorPanel(kit, M, UI, { axis: 'z', face: 6.48, dir: 1, u0: 8.92, u1: 9.88, y0: 5.15, y1: 6.15 });
    kit.box(UI, M.rubberMat, 9.45, U + 0.03, 7.35, 0.75, 0.02, 0.5);
  }

  // ---------------- FAMILY LOFT & GALLERY (Ruang Keluarga) ----------------
  {
    addRug(kit, UI, M.rugEarth, 0.8, 4.55, 7.42, 11.55, U, M.fabricCharcoal);
    addSeat(kit, M, UI, { x: 1.36, z: 9.7, rot: PI / 2, fy: U, length: 3.0, depth: 0.95, seats: 3, mat: M.fabricOat, seatMat: M.fabricCream, backMat: M.fabricOat, armMat: M.fabricOat, pillowA: M.fabricTeal, pillowB: M.cushionSongket, throwMat: M.fabricRust });
    addSeat(kit, M, UI, { x: 3.9, z: 7.98, rot: 0, fy: U, length: 0.88, depth: 0.88, seats: 1, mat: M.fabricTeal, seatMat: M.fabricTeal, backMat: M.fabricTeal, armMat: M.fabricTeal, pillowA: M.fabricRust, pillowB: M.cushionSongket });
    addSeat(kit, M, UI, { x: 3.9, z: 11.08, rot: PI, fy: U, length: 0.88, depth: 0.88, seats: 1, mat: M.fabricRust, seatMat: M.fabricRust, backMat: M.fabricRust, armMat: M.fabricRust, pillowA: M.fabricOat, pillowB: M.cushionSongket });
    addCoffeeTable(kit, M, UI, 3.12, 9.55, U, 'round');
    // reading chair by the gallery
    addSeat(kit, M, UI, { x: -2.7, z: 7.95, rot: PI / 2, fy: U, length: 0.88, depth: 0.88, seats: 1, mat: M.fabricOat, seatMat: M.fabricCream, backMat: M.fabricOat, armMat: M.fabricOat, pillowA: M.fabricTeal, pillowB: M.cushionSongket });
    floorLamp(UI, -3.35, 7.55, U, 1.0);
    // window seat under the grand window
    kit.softBox(UI, M.woodDark, 0, U + 0.25, 11.8, 5.4, 0.42, 0.5, { r: 0.04, bevel: 0.02 });
    kit.softBox(UI, M.fabricOat, 0, U + 0.52, 11.78, 5.35, 0.14, 0.52, { r: 0.1, bevel: 0.035 });
    for (let i = 0; i < 5; i++) kit.softBox(UI, i % 2 ? M.fabricCream : M.fabricOat, -2.1 + i * 1.05, U + 0.61, 11.76, 0.95, 0.08, 0.48, { r: 0.08, bevel: 0.025 });
    kit.softBox(UI, M.cushionSongket, -2.2, U + 0.75, 11.95, 0.42, 0.38, 0.14, { r: 0.08, bevel: 0.04, rot: [0, 0.2, 0] });
    kit.softBox(UI, M.fabricRust, 2.2, U + 0.75, 11.95, 0.42, 0.38, 0.14, { r: 0.08, bevel: 0.04, rot: [0, -0.2, 0] });
    kit.softBox(UI, M.fabricTeal, 0.9, U + 0.74, 11.93, 0.4, 0.36, 0.13, { r: 0.08, bevel: 0.04, rot: [0, 0.12, 0] });
    // media wall on the east side
    kit.box(UI, M.woodDark, 5.43, U + 1.36, 9.85, 0.06, 2.35, 3.35);
    for (let i = 0; i < 27; i++) kit.box(UI, i % 3 === 0 ? M.woodMid : M.woodFurn, 5.385, U + 1.38, 8.3 + i * 0.12, 0.035, 2.2, 0.06);
    kit.box(UI, M.blackMetal, 5.33, U + 1.58, 9.85, 0.055, 1.04, 1.8);
    kit.plane(UI, M.art1, 5.283, U + 1.58, 9.85, 1.66, 0.93, { rot: [0, -PI / 2, 0], uv: 'unit' });
    kit.box(UI, M.brassDark, 5.32, U + 1.58, 9.85, 0.065, 1.02, 1.7);
    kit.box(UI, M.goldAged, 5.28, U + 1.58, 9.85, 0.012, 0.93, 1.66);
    kit.softBox(UI, M.blackMetal, 5.19, U + 1.0, 9.85, 0.11, 0.09, 1.3, { r: 0.03, bevel: 0.015 });
    kit.softBox(UI, M.woodFurn, 5.16, U + 0.34, 9.85, 0.44, 0.48, 3.0, { r: 0.03, bevel: 0.015 });
    kit.box(UI, M.counter, 5.16, U + 0.6, 9.85, 0.48, 0.035, 3.04);
    for (let i = 0; i < 3; i++) {
      kit.box(UI, i % 2 ? M.woodFurn : M.woodMid, 4.92, U + 0.35, 8.66 + i * 0.95, 0.025, 0.42, 0.92);
      kit.box(UI, M.goldAged, 4.9, U + 0.46, 8.85 + i * 0.95, 0.025, 0.025, 0.32);
    }
    addVase(kit, M, UI, 4.99, U + 0.62, 8.6, M.ceramicGreen, 0.65, true);
    kit.softBox(UI, M.cushionSongket, 4.99, U + 0.68, 8.95, 0.24, 0.12, 0.32, { r: 0.02, bevel: 0.012 });
    addPlant(kit, M, UI, 4.98, 11.2, U + 0.62, 0.42, M.ceramicCream, M.leafShrub);
    // bar / pantry on the west side
    kit.box(UI, M.woodFurn, -5.22, U + 0.5, 10.55, 0.42, 0.86, 2.2);
    kit.box(UI, M.blackMetal, -5.32, U + 0.05, 10.55, 0.25, 0.08, 2.14);
    kit.box(UI, M.counter, -5.2, U + 0.95, 10.55, 0.46, 0.045, 2.24);
    for (let i = 0; i < 3; i++) {
      kit.box(UI, i % 2 ? M.woodMid : M.woodFurn, -4.98, U + 0.52, 9.82 + i * 0.66, 0.03, 0.74, 0.62);
      kit.box(UI, M.goldAged, -4.96, U + 0.86, 10.0 + i * 0.64, 0.028, 0.028, 0.26);
    }
    // wine fridge / glass door
    kit.box(UI, M.blackMetal, -5.0, U + 0.52, 11.32, 0.06, 0.7, 0.42);
    kit.box(UI, M.glassDark, -4.96, U + 0.53, 11.32, 0.02, 0.58, 0.34);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) kit.cyl(UI, M.ceramicGreen, -5.02, U + 0.28 + i * 0.15, 11.23 + j * 0.15, 0.035, 0.035, 0.2, { seg: 10 });
    // coffee machine, cups, bottles
    kit.softBox(UI, M.blackMetal, -5.16, U + 1.15, 9.85, 0.28, 0.36, 0.34, { r: 0.025, bevel: 0.015 });
    kit.box(UI, M.steel, -5.16, U + 1.2, 9.69, 0.22, 0.14, 0.03);
    for (let i = 0; i < 4; i++) kit.cyl(UI, M.ceramicCream, -5.14, U + 1.02, 10.34 + i * 0.14, 0.04, 0.032, 0.09, { seg: 12 });
    // shelves above bar
    for (let s = 0; s < 2; s++) {
      kit.box(UI, M.woodMid, -5.33, U + 1.6 + s * 0.46, 10.55, 0.34, 0.035, 2.05);
      for (let i = 0; i < 4; i++) { kit.cyl(UI, i % 2 ? M.ceramicGreen : M.ceramicRust, -5.3, U + 1.84 + s * 0.46, 9.7 + i * 0.48, 0.035, 0.04, 0.26, { seg: 10 }); kit.cyl(UI, M.goldAged, -5.3, U + 1.98 + s * 0.46, 9.7 + i * 0.48, 0.012, 0.012, 0.08, { seg: 6 }); }
    }
    kit.box(UI, M.goldAged, -5.16, U + 1.48, 10.55, 0.02, 0.025, 1.9);
    // pendant cluster over coffee table
    addWovenPendant(kit, M, UI, 3.12, 9.55, 10.2, 0.85, 0.42, 0.44);
    addWovenPendant(kit, M, UI, 2.62, 9.9, 10.2, 1.2, 0.34, 0.38);
    addWovenPendant(kit, M, UI, 3.6, 9.25, 10.2, 1.1, 0.38, 0.4);
    // warm table lamps on console & window
    addTableLamp(kit, M, UI, 5.1, U + 0.65, 11.05, 0.72, M.lampShadeCream, M.ceramicCream);
    addPlant(kit, M, UI, -4.65, 11.45, U, 0.95, M.ceramicCream, M.leafBanana);
    curtainsZ(kit, M, UI, M.curtainOat, 0, 6.0, 11.84, U, 7.62, -1);
    // floor lamp at reading corner
    floorLamp(UI, -3.35, 8.45, U, 0.95);
  }

  // ---------------- GYM / FLEX ROOM ----------------
  {
    kit.box(UI, M.rubberMat, -8.5, U + 0.035, 10.0, 4.1, 0.025, 3.2);
    // treadmill
    kit.softBox(UI, M.blackMetal, -10.32, U + 0.16, 10.55, 0.82, 0.24, 1.95, { r: 0.05, bevel: 0.02 });
    kit.box(UI, M.rubberMat, -10.32, U + 0.29, 10.45, 0.62, 0.025, 1.55);
    for (const s of [-1, 1]) kit.cylBetween(UI, M.steelDark, V3(-10.32 + s * 0.38, U + 0.26, 11.38), V3(-10.32 + s * 0.38, U + 1.35, 11.6), 0.03, 0.03, { seg: 8 });
    kit.softBox(UI, M.blackMetal, -10.32, U + 1.42, 11.55, 0.9, 0.1, 0.36, { r: 0.05, bevel: 0.02, rot: [-0.45, 0, 0] });
    kit.box(UI, M.lampGlow, -10.32, U + 1.45, 11.44, 0.42, 0.02, 0.02);
    for (const s of [-1, 1]) kit.cylBetween(UI, M.steelDark, V3(-10.32 + s * 0.42, U + 0.9, 10.65), V3(-10.32 + s * 0.42, U + 1.1, 11.2), 0.022, 0.022, { seg: 8 });
    // yoga mat and props
    kit.box(UI, M.fabricTeal, -8.05, U + 0.065, 10.45, 1.7, 0.03, 1.5);
    kit.box(UI, M.fabricOat, -8.05, U + 0.085, 10.45, 1.62, 0.02, 1.42);
    kit.cyl(UI, M.fabricRust, -7.05, U + 0.14, 11.3, 0.08, 0.08, 0.55, { rot: [0, 0, PI / 2], seg: 12 });
    kit.sphere(UI, M.ceramicGreen, -6.3, U + 0.36, 11.3, 0.36, { seg: 20, scale: [1, 1, 1] });
    // weight bench
    kit.softBox(UI, M.leather, -8.1, U + 0.48, 8.6, 1.25, 0.12, 0.36, { r: 0.06, bevel: 0.03 });
    for (const dz of [-0.14, 0.14]) for (const dx of [-0.45, 0.45]) kit.cyl(UI, M.steelDark, -8.1 + dx, U + 0.25, 8.6 + dz, 0.028, 0.028, 0.44, { seg: 8 });
    // dumbbell rack
    kit.box(UI, M.woodDark, -10.72, U + 0.5, 8.65, 0.4, 0.06, 1.0);
    kit.box(UI, M.woodDark, -10.72, U + 0.22, 8.65, 0.36, 0.06, 0.9);
    for (const s of [-1, 1]) kit.box(UI, M.woodDark, -10.72, U + 0.32, 8.65 + s * 0.44, 0.36, 0.7, 0.06);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const z = 8.3 + i * 0.22;
      kit.cyl(UI, M.steelDark, -10.72 + s * 0.17, U + 0.58, z, 0.11, 0.11, 0.07, { rot: [0, 0, PI / 2], seg: 14 });
      kit.cyl(UI, M.steel, -10.72 + s * 0.12, U + 0.58, z, 0.025, 0.025, 0.18, { rot: [0, 0, PI / 2], seg: 8 });
    }
    // kettlebell and bottle
    kit.sphere(UI, M.blackMetal, -9.25, U + 0.2, 9.25, 0.16, { seg: 16, scale: [1, 1, 1] });
    kit.torus(UI, M.blackMetal, -9.25, U + 0.37, 9.25, 0.11, 0.025, { seg: 8, seg2: 18 });
    kit.cyl(UI, M.steel, -7.0, U + 0.18, 9.1, 0.045, 0.05, 0.28, { seg: 12 });
    kit.cyl(UI, M.ceramicWhite, -7.3, U + 0.06, 10.8, 0.11, 0.11, 0.07, { seg: 14 });
    // mirror wall on the family side
    addMirrorPanel(kit, M, UI, { axis: 'x', face: -5.48, dir: -1, u0: 9.5, u1: 11.75, y0: U + 0.3, y1: U + 2.35 });
    addPlant(kit, M, UI, -6.0, 8.35, U, 0.8, M.ceramicCream, M.leafShrub);
    addCeilingFan(kit, M, UI, -8.2, 10.0, 7.02, 0.28, 0.75, 5);
    // wall-mounted TV / timer
    kit.box(UI, M.blackMetal, -10.95, U + 2.0, 10.9, 0.05, 0.38, 0.6);
    kit.box(UI, M.tv, -10.92, U + 2.0, 10.9, 0.02, 0.32, 0.52);
    addArt(kit, M, UI, { axis: 'x', face: 5.49, dir: -1, uc: 10.5, yc: 6.0, w: 0.7, h: 0.7, mat: M.art3 });
  }

  // ---------------- UPPER LAUNDRY / LINEN ----------------
  {
    for (let i = 0; i < 2; i++) {
      const y = U + 0.48 + i * 0.82;
      kit.softBox(UI, M.ceramicWhite, -10.38, y, 6.86, 0.62, 0.78, 0.6, { r: 0.05, bevel: 0.02 });
      kit.cyl(UI, M.glassDark, -10.38, y + 0.02, 6.54, 0.21, 0.21, 0.035, { rot: [PI / 2, 0, 0], seg: 22 });
      kit.torus(UI, M.steel, -10.38, y + 0.02, 6.52, 0.22, 0.022, { seg: 8, seg2: 26 });
      kit.box(UI, M.blackMetal, -10.18, y + 0.28, 6.54, 0.2, 0.055, 0.03);
    }
    kit.box(UI, M.woodFurn, -9.25, U + 0.46, 6.86, 0.9, 0.82, 0.58);
    kit.box(UI, M.counter, -9.25, U + 0.9, 6.86, 0.94, 0.05, 0.62);
    kit.box(UI, M.steelDark, -9.25, U + 0.93, 6.84, 0.62, 0.025, 0.4);
    kit.cyl(UI, M.gold, -9.05, U + 1.06, 7.05, 0.018, 0.02, 0.28, { seg: 10 });
    kit.beam(UI, M.gold, V3(-9.05, U + 1.2, 7.05), V3(-9.05, U + 1.2, 6.86), 0.03, 0.03);
    for (let s = 0; s < 2; s++) {
      kit.box(UI, M.woodMid, -8.85, U + 2.05 + s * 0.46, 6.6, 1.8, 0.035, 0.3);
      for (let i = 0; i < 3; i++) kit.softBox(UI, i % 2 ? M.fabricOat : M.fabricCream, -9.5 + i * 0.62, U + 2.2 + s * 0.46, 6.62, 0.5, 0.26, 0.28, { r: 0.04, bevel: 0.02 });
    }
    kit.box(UI, M.fabricOat, -7.75, U + 0.45, 7.1, 0.38, 0.7, 0.7);
    kit.cyl(UI, M.ceramicGreen, -7.5, U + 0.9, 7.45, 0.12, 0.16, 0.28, { seg: 14 });
    addPlant(kit, M, UI, -7.8, 7.55, U, 0.55, M.ceramicCream, M.leafShrub);
    addCeilingFan(kit, M, UI, -9.0, 7.1, 7.02, 0.25, 0.55, 5);
  }

  // ---------------- soft subtle rugs and details in circulation ----------------
  // (lobbies left clear for movement)
}
