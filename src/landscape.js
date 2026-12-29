// Site, pool, planting, carport, garden pavilion and cars.
import * as THREE from 'three';
import { roofSlab, roofQuad } from './kit.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function mulberry32(a) { let s = a >>> 0; return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function normalY(a0, a1, b0) { return a1.clone().sub(a0).cross(b0.clone().sub(a0)).y; }
function addSlab(kit, group, mat, a0, a1, b0, b1, t = 0.1) {
  if (normalY(a0, a1, b0) < 0) { const ta = a0.clone(); a0 = a1.clone(); a1 = ta; const tb = b0.clone(); b0 = b1.clone(); b1 = tb; }
  kit.batch.add(group, mat, roofSlab(a0, a1, b0, b1, t));
}

function planeUV(kit, group, mat, x, y, z, w, h, rot = [0, 0, 0]) {
  kit.plane(group, mat, x, y, z, w, h, { rot, uv: 'unit' });
}

function frondGeometry(len = 3.4, wid = 1.5, droop = 1.2, segs = 7) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = t * len;
    const y = -droop * t * t + 0.22 * Math.sin(t * Math.PI) * 0.3;
    const w = wid * (0.35 + 0.65 * Math.sin(Math.pow(t, 0.75) * Math.PI * 0.9 + 0.2));
    pos.push(x, y, -w / 2, x, y, w / 2);
    uv.push(t, 0, t, 1);
    if (i < segs) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function addPalm(kit, M, group, x, z, h = 8, seed = 1, style = 'areca') {
  const rnd = mulberry32(seed * 71 + 5);
  const leanX = (rnd() - 0.5) * (style === 'coconut' ? 1.6 : 0.8), leanZ = (rnd() - 0.5) * 0.7;
  const baseR = style === 'coconut' ? 0.23 : 0.145;
  const topR = style === 'coconut' ? 0.13 : 0.075;
  // curved trunk in segments
  const n = 6;
  let prev = V3(x, 0, z);
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const p = V3(x + leanX * t * t, h * t, z + leanZ * t * t);
    kit.cylBetween(group, M.trunkPalm, prev, p, baseR + (topR - baseR) * ((i - 1) / n), baseR + (topR - baseR) * (i / n), { seg: 9 });
    if (i > 1) {
      kit.cylBetween(group, M.woodDark, prev.clone().lerp(p, 0.04), prev.clone().lerp(p, 0.12), baseR + 0.025 + (topR - baseR) * ((i - 1) / n), baseR + 0.025 + (topR - baseR) * ((i - 1) / n), { seg: 9 });
    }
    prev = p;
  }
  const crown = V3(x + leanX, h, z + leanZ);
  // crown shaft
  kit.cyl(group, M.trunkPalm, crown.x, crown.y + 0.15, crown.z, 0.1, 0.19, 0.55, { seg: 8 });
  const nF = style === 'coconut' ? 21 : 17;
  for (let f = 0; f < nF; f++) {
    const yaw = (f / nF) * Math.PI * 2 + rnd() * 0.25;
    const len = (style === 'coconut' ? 4.05 : 2.95) * (0.8 + rnd() * 0.32);
    const wid = (style === 'coconut' ? 1.35 : 1.0) * (0.85 + rnd() * 0.25);
    const droop = (style === 'coconut' ? 2.15 : 1.75) * (0.72 + rnd() * 0.45);
    const g = frondGeometry(len, wid, droop, 6);
    const m = new THREE.Matrix4().makeRotationY(yaw).premultiply(new THREE.Matrix4().makeTranslation(crown.x, crown.y + 0.1 + rnd() * 0.15, crown.z));
    // tilt up / out
    m.multiply(new THREE.Matrix4().makeRotationZ(0.16 + rnd() * 0.42));
    kit.batch.add(group, M.leafPalm, g, m);
  }
  // mulch ring
  kit.cyl(group, M.mulch, x, 0.04, z, 0.9, 1.0, 0.08, { seg: 16 });
}

function addFrangipani(kit, M, group, x, z, h = 4.2, seed = 1) {
  const rnd = mulberry32(seed * 97 + 13);
  const trunkTop = V3(x + (rnd() - 0.5) * 0.3, h * 0.42, z + (rnd() - 0.5) * 0.3);
  kit.cylBetween(group, M.trunkBark, V3(x, 0, z), trunkTop, 0.22, 0.16, { seg: 9 });
  const tips = [];
  const nB = 4;
  for (let b = 0; b < nB; b++) {
    const a = (b / nB) * Math.PI * 2 + rnd() * 0.6;
    const len = 1.2 + rnd() * 0.9;
    const tip = V3(trunkTop.x + Math.cos(a) * len, h * (0.7 + rnd() * 0.12), trunkTop.z + Math.sin(a) * len);
    kit.cylBetween(group, M.trunkBark, trunkTop.clone().lerp(tip, 0.15), tip, 0.1, 0.06, { seg: 7 });
    // secondary fork
    const tip2 = V3(tip.x + Math.cos(a + 0.8) * 0.7, tip.y + 0.35, tip.z + Math.sin(a + 0.8) * 0.7);
    kit.cylBetween(group, M.trunkBark, tip, tip2, 0.055, 0.03, { seg: 6 });
    tips.push(tip, tip2);
  }
  // canopy cards
  const nC = 9;
  for (let i = 0; i < nC; i++) {
    const base = tips[Math.floor(rnd() * tips.length)];
    const pos = V3(base.x + (rnd() - 0.5) * 1.8, base.y + 0.45 + rnd() * 0.95, base.z + (rnd() - 0.5) * 1.8);
    const size = 1.9 + rnd() * 1.25;
    const m = new THREE.Matrix4().makeRotationY(rnd() * Math.PI * 2).premultiply(new THREE.Matrix4().makeTranslation(pos.x, pos.y, pos.z));
    m.multiply(new THREE.Matrix4().makeRotationX((rnd() - 0.5) * 0.9));
    kit.batch.add(group, M.leafFrangipani, new THREE.PlaneGeometry(size, size), m);
  }
  kit.cyl(group, M.mulch, x, 0.04, z, 0.8, 0.9, 0.08, { seg: 14 });
}

function addShrub(kit, M, group, x, z, r = 0.8, seed = 1, mat = M.leafShrub, y = null) {
  const rnd = mulberry32(seed * 33 + 7);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const px = x + (rnd() - 0.5) * r * 1.1, pz = z + (rnd() - 0.5) * r * 1.1;
    const py = (y ?? 0) + r * (0.55 + rnd() * 0.35);
    const size = r * (1.55 + rnd() * 0.6);
    const m = new THREE.Matrix4().makeRotationY(rnd() * Math.PI * 2).premultiply(new THREE.Matrix4().makeTranslation(px, py, pz));
    kit.batch.add(group, mat, new THREE.PlaneGeometry(size, size), m);
  }
}

function addBanana(kit, M, group, x, z, s = 1, seed = 1) {
  const rnd = mulberry32(seed * 19 + 3);
  for (let i = 0; i < 3; i++) {
    const px = x + (rnd() - 0.5) * 0.5, pz = z + (rnd() - 0.5) * 0.5;
    const h = (1.0 + rnd() * 0.7) * s;
    kit.cyl(group, M.trunkPalm, px, h / 2, pz, 0.07, 0.11, h, { seg: 6 });
    for (let k = 0; k < 3; k++) {
      const size = (1.8 + rnd() * 0.7) * s;
      const m = new THREE.Matrix4().makeRotationY(rnd() * Math.PI * 2).premultiply(new THREE.Matrix4().makeTranslation(px, h + size * 0.25, pz));
      m.multiply(new THREE.Matrix4().makeRotationX((rnd() - 0.5) * 0.8));
      kit.batch.add(group, M.leafBanana, new THREE.PlaneGeometry(size, size), m);
    }
  }
}

function addHedge(kit, M, group, x0, z0, x1, z1, h = 1.0, width = 0.9, seed = 1) {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(2, Math.round(len / 0.7));
  const rnd = mulberry32(seed * 51 + 11);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
    for (let k = 0; k < 3; k++) {
      const size = h * (1.5 + rnd() * 0.5);
      const m = new THREE.Matrix4().makeRotationY(rnd() * Math.PI * 2).premultiply(new THREE.Matrix4().makeTranslation(x + (rnd() - 0.5) * width * 0.6, h * (0.55 + rnd() * 0.25), z + (rnd() - 0.5) * width * 0.6));
      kit.batch.add(group, M.leafShrub, new THREE.PlaneGeometry(size, size * 0.85), m);
    }
  }
}

function addPathLight(kit, M, group, x, z, y = 0) {
  kit.cyl(group, M.bronze, x, y + 0.28, z, 0.045, 0.055, 0.56, { seg: 8 });
  kit.box(group, M.lampGlow, x, y + 0.62, z, 0.14, 0.16, 0.14);
  kit.box(group, M.brassDark, x, y + 0.72, z, 0.2, 0.035, 0.2);
  kit.box(group, M.brassDark, x, y + 0.53, z, 0.18, 0.03, 0.18);
}

function addUrnPlant(kit, M, group, x, z, s = 1, seed = 1) {
  kit.lathe(group, M.stone, [[0.0, 0], [0.28, 0], [0.32, 0.06], [0.26, 0.16], [0.2, 0.24], [0.24, 0.42], [0.3, 0.58], [0.34, 0.64], [0.3, 0.68], [0.0, 0.68]], x, 0.02, z, { seg: 20, scale: [s, s, s] });
  kit.cyl(group, M.goldAged, x, 0.02 + 0.44 * s, z, 0.255 * s, 0.26 * s, 0.035 * s, { seg: 20 });
  kit.cyl(group, M.soil, x, 0.02 + 0.66 * s, z, 0.3 * s, 0.3 * s, 0.035, { seg: 16 });
  addShrub(kit, M, group, x, z, 0.55 * s, seed, M.leafShrub, 0.6 * s);
  addBanana(kit, M, group, x, z, 0.45 * s, seed + 2);
}

function addCar(kit, M, group, x, z, bodyMat, seed = 1) {
  // side profile in (u=z relative to centre, v=y), extruded along x
  const sh = new THREE.Shape();
  sh.moveTo(-2.1, 0.32); sh.lineTo(-2.2, 0.62); sh.quadraticCurveTo(-2.2, 0.88, -1.9, 0.94);
  sh.lineTo(-1.15, 0.99); sh.lineTo(-0.55, 0.98); sh.lineTo(-0.08, 1.44); sh.quadraticCurveTo(0.02, 1.55, 0.2, 1.56);
  sh.lineTo(0.9, 1.56); sh.quadraticCurveTo(1.12, 1.55, 1.3, 1.38); sh.lineTo(1.72, 1.05);
  sh.lineTo(2.08, 0.98); sh.quadraticCurveTo(2.24, 0.88, 2.22, 0.62); sh.lineTo(2.12, 0.32); sh.closePath();
  // extrude body profile along x; shape coords u=z, v=y
  const g = new THREE.ExtrudeGeometry(sh, { depth: 1.72, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -0.86);
  const m = new THREE.Matrix4().makeRotationY(-Math.PI / 2).premultiply(new THREE.Matrix4().makeTranslation(x, 0.02, z));
  kit.batch.add(group, bodyMat, g, m);
  // greenhouse / windows as dark band box, slightly inset
  kit.boxBounds(group, M.carGlass, x - 0.78, x + 0.78, 1.06, 1.42, z - 0.35, z + 0.95);
  kit.boxBounds(group, bodyMat, x - 0.8, x + 0.8, 1.48, 1.58, z + 0.02, z + 0.92);
  // windscreen slopes - thin dark panels
  kit.box(group, M.carGlass, x, 1.25, z - 0.24, 1.5, 0.44, 0.05, { rot: [-0.75, 0, 0] });
  kit.box(group, M.carGlass, x, 1.22, z + 1.42, 1.45, 0.4, 0.05, { rot: [0.7, 0, 0] });
  // wheels
  for (const sx of [-1, 1]) for (const sz of [-1.38, 1.38]) {
    kit.cyl(group, M.tyre, x + sx * 0.86, 0.36, z + sz, 0.36, 0.36, 0.24, { rot: [0, 0, Math.PI / 2], seg: 20 });
    kit.cyl(group, M.steel, x + sx * 0.985, 0.36, z + sz, 0.2, 0.2, 0.03, { rot: [0, 0, Math.PI / 2], seg: 16 });
    kit.cyl(group, M.blackMetal, x + sx * 1.0, 0.36, z + sz, 0.08, 0.08, 0.035, { rot: [0, 0, Math.PI / 2], seg: 12 });
  }
  // lights
  for (const sx of [-1, 1]) {
    kit.box(group, M.lampGlow, x + sx * 0.62, 0.76, z - 2.16, 0.34, 0.12, 0.05);
    kit.box(group, M.ceramicRust, x + sx * 0.62, 0.76, z + 2.2, 0.34, 0.1, 0.04);
  }
  // number plate
  kit.box(group, M.ceramicCream, x, 0.52, z - 2.22, 0.44, 0.12, 0.02);
  // mirrors
  for (const sx of [-1, 1]) kit.box(group, bodyMat, x + sx * 1.0, 1.05, z - 0.38, 0.18, 0.1, 0.12);
}

function addCarport(kit, M, group) {
  const x0 = -20.0, x1 = -12.4, z0 = 3.8, z1 = 13.2;
  kit.boxBounds(group, M.paving, x0, x1, 0.02, 0.1, z0, z1);
  kit.boxBounds(group, M.stoneDark, x0 - 0.05, x1 + 0.05, 0.0, 0.12, z0 - 0.05, z1 + 0.05);
  // posts
  for (const x of [x0 + 0.45, x1 - 0.35]) for (const z of [z0 + 0.45, z1 - 0.45]) {
    kit.box(group, M.stone, x, 0.2, z, 0.5, 0.4, 0.5);
    kit.cyl(group, M.woodDark, x, 2.0, z, 0.13, 0.17, 3.2, { seg: 8 });
    kit.cyl(group, M.goldAged, x, 0.55, z, 0.18, 0.19, 0.06, { seg: 8 });
    kit.box(group, M.woodDark, x, 3.54, z, 0.44, 0.12, 0.44);
    // brackets
    const b = (dx, dz) => kit.beam(group, M.woodDark, V3(x + dx * 0.18, 3.0, z + dz * 0.18), V3(x + dx * 0.62, 3.42, z + dz * 0.62), 0.1, 0.12);
    b(1, 0); b(-1, 0); b(0, 1); b(0, -1);
  }
  // beams
  for (const z of [z0 + 0.45, z1 - 0.45]) { kit.boxBounds(group, M.woodDark, x0 + 0.2, x1 - 0.15, 3.55, 3.8, z - 0.12, z + 0.12); }
  for (const x of [x0 + 0.45, x1 - 0.35]) { kit.boxBounds(group, M.woodDark, x - 0.12, x + 0.12, 3.55, 3.8, z0 + 0.2, z1 - 0.2); }
  // gable roof ridge along z at x=-16.2 y=4.5; eaves x -20.2 / -12.2, y=3.55
  const ridgeA = V3(-16.2, 4.5, z0 - 0.45), ridgeB = V3(-16.2, 4.5, z1 + 0.45);
  addSlab(kit, group, M.roof, V3(-20.2, 3.55, z0 - 0.45), V3(-20.2, 3.55, z1 + 0.45), ridgeA, ridgeB, 0.1);
  addSlab(kit, group, M.roof, V3(-12.2, 3.55, z0 - 0.45), V3(-12.2, 3.55, z1 + 0.45), ridgeA, ridgeB, 0.1);
  kit.boxBounds(group, M.roofRidge, -16.37, -16.03, 4.48, 4.68, z0 - 0.5, z1 + 0.5);
  kit.boxBounds(group, M.goldAged, -16.24, -16.16, 4.67, 4.71, z0 - 0.45, z1 + 0.45);
  // gable ends
  for (const [z, out] of [[z0 - 0.45, -1], [z1 + 0.45, 1]]) {
    const sh = new THREE.Shape();
    sh.moveTo(-20.1, 3.62); sh.lineTo(-16.2, 4.46); sh.lineTo(-12.3, 3.62); sh.closePath();
    kit.shape(group, M.woodDark, sh, 0.1, [0, 0, z], [0, 0, 0]);
    for (let i = 0; i < 6; i++) kit.box(group, M.goldAged, -16.2, 3.72 + i * 0.1, z + out * 0.06, 0.32 - i * 0.03, 0.03, 0.02, { rot: [0, 0, Math.PI / 4] });
    kit.lathe(group, M.gold, [[0.08, 0], [0.13, 0.06], [0.1, 0.2], [0.06, 0.32], [0.1, 0.46], [0.13, 0.6], [0.08, 0.76], [0.02, 0.92], [0, 1.0]], -16.2, 4.48, z, { seg: 16, scale: [0.8, 0.8, 0.8] });
  }
  addCar(kit, M, group, -18.2, 8.6, M.carPale, 1);
  addCar(kit, M, group, -14.4, 8.2, M.carDark, 2);
  // EV charger on post
  kit.box(group, M.ceramicCream, -12.75, 1.45, 6.4, 0.22, 0.42, 0.16);
  kit.box(group, M.blackMetal, -12.62, 1.45, 6.4, 0.03, 0.24, 0.11);
  // wheel stops
  for (const x of [-18.2, -14.4]) kit.boxBounds(group, M.stoneDark, x - 0.9, x + 0.9, 0.1, 0.22, 6.15, 6.35);
}

function addPavilion(kit, M, group) {
  const x0 = -6.5, x1 = -3.3, z0 = 16.8, z1 = 20.0, cx = -4.9, cz = 18.4;
  kit.boxBounds(group, M.woodDeck, x0, x1, 0.36, 0.46, z0, z1);
  kit.boxBounds(group, M.stone, x0 - 0.15, x1 + 0.15, 0, 0.36, z0 - 0.15, z1 + 0.15);
  for (const x of [x0 + 0.2, x1 - 0.2]) for (const z of [z0 + 0.2, z1 - 0.2]) {
    kit.box(group, M.stone, x, 0.6, z, 0.38, 0.3, 0.38);
    kit.cyl(group, M.woodDark, x, 1.85, z, 0.1, 0.13, 2.5, { seg: 8 });
    kit.cyl(group, M.goldAged, x, 0.78, z, 0.14, 0.15, 0.05, { seg: 8 });
    kit.box(group, M.woodDark, x, 3.06, z, 0.36, 0.12, 0.36);
  }
  for (const z of [z0 + 0.2, z1 - 0.2]) kit.boxBounds(group, M.woodDark, x0, x1, 3.05, 3.27, z - 0.09, z + 0.09);
  for (const x of [x0 + 0.2, x1 - 0.2]) kit.boxBounds(group, M.woodDark, x - 0.09, x + 0.09, 3.05, 3.27, z0, z1);
  // roof: ridge along z at x=cx, y=4.2; eaves x -6.85/-2.95, y=3.35
  const rA = V3(cx, 4.15, z0 - 0.35), rB = V3(cx, 4.15, z1 + 0.35);
  addSlab(kit, group, M.roof, V3(x0 - 0.5, 3.3, z0 - 0.35), V3(x0 - 0.5, 3.3, z1 + 0.35), rA, rB, 0.1);
  addSlab(kit, group, M.roof, V3(x1 + 0.5, 3.3, z0 - 0.35), V3(x1 + 0.5, 3.3, z1 + 0.35), rA, rB, 0.1);
  kit.boxBounds(group, M.roofRidge, cx - 0.15, cx + 0.15, 4.12, 4.3, z0 - 0.4, z1 + 0.4);
  for (const [z, out] of [[z0 - 0.35, -1], [z1 + 0.35, 1]]) {
    const sh = new THREE.Shape();
    sh.moveTo(x0 - 0.45, 3.36); sh.lineTo(cx, 4.12); sh.lineTo(x1 + 0.45, 3.36); sh.closePath();
    kit.shape(group, M.woodDark, sh, 0.08, [0, 0, z], [0, 0, 0]);
    kit.plane(group, M.gableOrnament, cx, 3.68, z + out * 0.05, 2.8, 1.0, { rot: [0, out > 0 ? 0 : Math.PI, 0], uv: 'unit' });
    kit.lathe(group, M.gold, [[0.06, 0], [0.1, 0.05], [0.08, 0.16], [0.045, 0.26], [0.075, 0.4], [0.1, 0.52], [0.06, 0.66], [0.015, 0.8], [0, 0.9]], cx, 4.14, z, { seg: 14, scale: [0.75, 0.75, 0.75] });
  }
  // benches and cushions
  for (const s of [-1, 1]) {
    kit.box(group, M.woodDark, cx + s * 1.05, 0.78, cz, 0.5, 0.12, 2.0);
    kit.box(group, M.fabricOat, cx + s * 1.05, 0.89, cz, 0.46, 0.1, 1.8);
    for (const dz of [-0.85, 0.85]) kit.box(group, M.woodDark, cx + s * 1.05, 0.6, cz + dz, 0.42, 0.3, 0.1);
    kit.box(group, M.cushionSongket, cx + s * 0.74, 0.98, cz - 0.5, 0.16, 0.36, 0.42, { rot: [0, 0, s * 0.2] });
    kit.box(group, M.fabricRust, cx + s * 1.05, 0.98, cz + 0.55, 0.34, 0.12, 0.5, { rot: [0, 0, 0] });
  }
  kit.cyl(group, M.woodDark, cx, 0.72, cz, 0.42, 0.42, 0.06, { seg: 20 });
  kit.cyl(group, M.goldAged, cx, 0.76, cz, 0.08, 0.08, 0.05, { seg: 12 });
}

function addBroadleaf(kit, M, group, x, z, h = 11, seed = 1, matIdx = 0) {
  const rnd = mulberry32(seed * 61 + 3);
  const mats = [M.canopyFar1, M.canopyFar2, M.canopyFar3];
  const mat = mats[matIdx % 3];
  kit.cylBetween(group, M.woodDark, V3(x, 0, z), V3(x + (rnd() - 0.5) * 0.8, h * 0.52, z + (rnd() - 0.5) * 0.8), 0.32, 0.15, { seg: 6 });
  const cx = x + (rnd() - 0.5) * 0.7, cz = z + (rnd() - 0.5) * 0.7;
  // irregular canopy, built from smaller lobes
  for (let i = 0; i < 7; i++) {
    const a = rnd() * Math.PI * 2, rr = rnd() * h * 0.23;
    const rr2 = h * (0.13 + rnd() * 0.1);
    kit.sphere(group, mat, cx + Math.cos(a) * rr, h * 0.68 + (rnd() - 0.5) * h * 0.26, cz + Math.sin(a) * rr, rr2, { seg: 8, seg2: 6, scale: [1.15, 0.8, 1.05], uv: 'none' });
  }
  // a couple of emergent crowns
  for (let i = 0; i < 2; i++) {
    const a = rnd() * Math.PI * 2;
    kit.sphere(group, mats[(matIdx + 1) % 3], cx + Math.cos(a) * h * 0.12, h * 0.88 + rnd() * 0.6, cz + Math.sin(a) * h * 0.12, h * (0.1 + rnd() * 0.05), { seg: 8, seg2: 6, scale: [1.05, 0.95, 1.05], uv: 'none' });
  }
}

function addFarLandscape(kit, M, group) {
  // distant hill silhouettes (hazy, far outside the lot)
  const hill = (x, y, z, sx, sy, sz, mat) => kit.sphere(group, mat, x, y, z, 1, { seg: 28, seg2: 12, scale: [sx, sy, sz], uv: 'none' });
  hill(0, -10, 196, 130, 28, 48, M.hillNear);
  hill(-108, -10, 178, 98, 26, 44, M.hillFar);
  hill(112, -10, 182, 104, 30, 46, M.hillFar);
  hill(196, -12, 40, 64, 25, 100, M.hillFar);
  hill(-196, -12, 38, 66, 24, 102, M.hillFar);
  hill(-30, -10, -196, 126, 27, 48, M.hillNear);
  hill(92, -10, -188, 100, 25, 44, M.hillFar);
  hill(-120, -11, -184, 94, 24, 44, M.hillNear);
  // far tree belts (hazed by fog; mainly fill the skyline)
  const rnd = mulberry32(909);
  let seed = 1;
  for (let z = 72; z <= 112; z += 13.5) {
    for (let x = -76; x <= 76; x += 9.8) {
      if (rnd() < 0.24) continue;
      addBroadleaf(kit, M, group, x + (rnd() - 0.5) * 7, z + (rnd() - 0.5) * 7, 11 + rnd() * 7.5, seed++, Math.floor(rnd() * 3));
    }
  }
  for (let z = -74; z >= -108; z -= 12.5) {
    for (let x = -76; x <= 76; x += 9.8) {
      if (rnd() < 0.26) continue;
      addBroadleaf(kit, M, group, x + (rnd() - 0.5) * 7, z + (rnd() - 0.5) * 7, 11 + rnd() * 7, seed++, Math.floor(rnd() * 3));
    }
  }
  for (const sx of [-1, 1]) {
    for (let x = 48; x <= 84; x += 10.5) {
      for (let z = -52; z <= 62; z += 12.0) {
        if (rnd() < 0.34) continue;
        addBroadleaf(kit, M, group, sx * (x + (rnd() - 0.5) * 7), z + (rnd() - 0.5) * 7, 10.5 + rnd() * 7.5, seed++, Math.floor(rnd() * 3));
      }
    }
  }
  // tall palms for a kampung skyline
  for (const [x, z, h, sd] of [[-58, 68, 13.0, 501], [42, 76, 14.0, 502], [72, 28, 12.5, 503], [-74, -6, 12.0, 504], [38, -82, 13.0, 505], [-48, -80, 12.5, 506], [36, 86, 11.5, 507], [-28, 90, 11.5, 508]]) {
    addPalm(kit, M, group, x, z, h, sd, 'coconut');
  }
}

export function buildSiteBase(kit, M) {
  // large lawn plane with world-scaled UVs
  const s = 170;
  const g = new THREE.PlaneGeometry(s, s);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 4.5, pos.getZ(i) / 4.5);
  uv.needsUpdate = true;
  kit.batch.add('site', M.lawn, g, new THREE.Matrix4().makeTranslation(0, 0, -2));
  // soft earth under garden beds (slightly raised)
  // forecourt & paths
  kit.floor('site', M.paving, -9.6, 9.6, -8.6, -4.85, 0.035, { uv: 'metric' });
  kit.floor('site', M.stoneFloor, -1.5, 1.5, -8.6, -4.85, 0.045, { uv: 'metric' });
  // pool-side paths from the pedestrian gate and along the pool
  for (const sx of [-1, 1]) {
    const xc = sx * 3.95;
    kit.floor('site', M.paving, xc - 0.42, xc + 0.42, -25.9, -13.5, 0.03, { uv: 'metric' });
    kit.floor('site', M.paving, xc - 0.42, xc + 0.42, -13.5, -8.58, 0.03, { uv: 'metric' });
  }
  // garden walk along the east side (outside the raised plinth)
  kit.floor('site', M.paving, 11.45, 12.8, -8.6, 14.4, 0.03, { uv: 'metric' });
  kit.floor('site', M.paving, 9.6, 11.45, -8.6, -7.2, 0.03, { uv: 'metric' });
  // driveway
  kit.floor('site', M.paving, -20, -12.4, -26, 13.2, 0.02, { uv: 'metric' });
  // driveway border stones
  for (const sx of [-1, 1]) {
    const x = sx < 0 ? -20.2 : -12.2;
    kit.boxBounds('site', M.stoneDark, x - 0.1, x + 0.1, 0.0, 0.13, -26, 13.2);
  }
  // stepping stones through the garden to the rear pavilion
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const px = 0.2 + Math.sin(t * Math.PI) * 0.5 + t * (-3.5), pz = 15.9 + t * 2.2;
    kit.cyl('site', M.stone, px, 0.05, pz, 0.42, 0.45, 0.07, { seg: 9 });
  }
  for (let i = 0; i < 6; i++) {
    kit.cyl('site', M.stone, -5.0 + i * 0.65, 0.05, 15.9 + i * 0.45, 0.38, 0.42, 0.07, { seg: 9 });
  }
  // low garden walls at front boundary
  for (const [xa, xb] of [[-12.2, -2.2], [2.2, 20.0]]) {
    const xc = (xa + xb) / 2;
    kit.boxBounds('site', M.stone, xa, xb, 0.0, 0.72, -26.15, -25.85);
    kit.boxBounds('site', M.stoneDark, xa - 0.05, xb + 0.05, 0.72, 0.84, -26.22, -25.78);
  }
  // gate piers
  for (const x of [-2.2, 2.2, -20.0, -12.2]) {
    kit.boxBounds('site', M.stone, x - 0.3, x + 0.3, 0.0, 1.65, -26.38, -25.62);
    kit.boxBounds('site', M.stoneDark, x - 0.38, x + 0.38, 1.65, 1.82, -26.46, -25.54);
  }
  // front boundary hedges (leave the car gate and pedestrian gate clear)
  addHedge(kit, M, 'site', -12.2, -25.6, -2.6, -25.6, 0.9, 0.8, 102);
  addHedge(kit, M, 'site', 2.6, -25.6, 19.2, -25.6, 0.9, 0.8, 103);
}

export function buildLandscape(kit, M) {
  const LG = 'landscape', LT = 'landscapeTrees';
  // gate pier lanterns
  for (const x of [-2.2, 2.2, -20.0, -12.2]) {
    kit.box(LG, M.brassDark, x, 2.02, -26.0, 0.26, 0.08, 0.26);
    kit.box(LG, M.lampGlow, x, 2.24, -26.0, 0.2, 0.34, 0.2);
    for (const dx of [-0.11, 0.11]) for (const dz of [-0.11, 0.11]) kit.box(LG, M.brassDark, x + dx, 2.24, -26.0 + dz, 0.03, 0.38, 0.03);
    kit.cyl(LG, M.brassDark, x, 2.5, -26.0, 0.1, 0.25, 0.16, { seg: 8 });
    kit.sphere(LG, M.goldAged, x, 2.62, -26.0, 0.06, { seg: 10 });
  }
  // open pedestrian gate leaves (rotated inward, along sides)
  for (const s of [-1, 1]) {
    kit.box(LG, M.woodDark, s * 2.02, 0.95, -25.0, 0.06, 1.1, 1.9);
    for (let i = 0; i < 7; i++) kit.box(LG, M.woodMid, s * 2.06, 0.95, -25.8 + i * 0.27, 0.03, 0.9, 0.07);
    kit.cyl(LG, M.goldAged, s * 2.08, 1.5, -24.1, 0.06, 0.06, 0.04, { rot: [0, 0, Math.PI / 2], seg: 12 });
  }
  // car gate: sliding slatted gate parked open (stacked at left)
  for (let i = 0; i < 5; i++) kit.box(LG, M.woodDark, -19.4 + i * 0.12, 1.05, -25.0, 0.07, 1.7, 3.4);
  for (let i = 0; i < 12; i++) kit.box(LG, M.woodMid, -19.15, 1.05, -26.55 + i * 0.28, 0.06, 1.5, 0.07);

  // boundary hedges: right side, rear, and a narrow strip between driveway and house
  addHedge(kit, M, LG, 19.4, -24.0, 19.4, 20.0, 1.5, 1.0, 111);
  addHedge(kit, M, LG, -19.0, 20.3, 19.0, 20.3, 1.6, 1.1, 112);
  addHedge(kit, M, LG, -11.95, -8.4, -11.95, 13.4, 0.75, 0.7, 113);

  // pool
  const px0 = -3.2, px1 = 3.2, pz0 = -13.5, pz1 = -8.6, rimW = 0.32, rimH = 0.36;
  // pool shell
  kit.boxBounds(LG, M.poolTile, px0, px1, -0.32, -0.02, pz0, pz1);
  kit.boxBounds(LG, M.stone, px0 - rimW, px0, 0.0, rimH, pz0 - rimW, pz1 + rimW);
  kit.boxBounds(LG, M.stone, px1, px1 + rimW, 0.0, rimH, pz0 - rimW, pz1 + rimW);
  kit.boxBounds(LG, M.stone, px0, px1, 0.0, rimH, pz0 - rimW, pz0);
  kit.boxBounds(LG, M.stone, px0, px1, 0.0, rimH, pz1, pz1 + rimW);
  // caps
  kit.boxBounds(LG, M.stoneDark, px0 - rimW - 0.04, px0 + 0.03, rimH, rimH + 0.06, pz0 - rimW - 0.04, pz1 + rimW + 0.04);
  kit.boxBounds(LG, M.stoneDark, px1 - 0.03, px1 + rimW + 0.04, rimH, rimH + 0.06, pz0 - rimW - 0.04, pz1 + rimW + 0.04);
  kit.boxBounds(LG, M.stoneDark, px0, px1, rimH, rimH + 0.06, pz0 - rimW - 0.04, pz0 + 0.03);
  kit.boxBounds(LG, M.stoneDark, px0, px1, rimH, rimH + 0.06, pz1 - 0.03, pz1 + rimW + 0.04);
  // inner tile walls
  kit.boxBounds(LG, M.poolTile, px0, px1, -0.25, rimH + 0.02, pz0, pz0 + 0.05);
  kit.boxBounds(LG, M.poolTile, px0, px1, -0.25, rimH + 0.02, pz1 - 0.05, pz1);
  kit.boxBounds(LG, M.poolTile, px0, px0 + 0.05, -0.25, rimH + 0.02, pz0, pz1);
  kit.boxBounds(LG, M.poolTile, px1 - 0.05, px1, -0.25, rimH + 0.02, pz0, pz1);
  // fountain plinth
  const fx = 0, fz = -11.05;
  kit.cyl(LG, M.stoneDark, fx, 0.12, fz, 0.85, 0.95, 0.36, { seg: 24 });
  kit.cyl(LG, M.stone, fx, 0.36, fz, 0.7, 0.82, 0.14, { seg: 24 });
  kit.cyl(LG, M.stone, fx, 0.62, fz, 0.26, 0.34, 0.44, { seg: 20 });
  kit.lathe(LG, M.stone, [[0.0, 0], [0.36, 0], [0.48, 0.08], [0.5, 0.16], [0.36, 0.22], [0.1, 0.24], [0.09, 0.38], [0.16, 0.44], [0.22, 0.48], [0.16, 0.52], [0.0, 0.52]], fx, 0.8, fz, { seg: 24 });
  kit.cyl(LG, M.goldAged, fx, 1.34, fz, 0.05, 0.07, 0.14, { seg: 12 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    kit.cylBetween(LG, M.waterJet, V3(fx, 1.38, fz), V3(fx + Math.cos(a) * 0.45, 1.1, fz + Math.sin(a) * 0.45), 0.035, 0.012, { seg: 6 });
  }
  kit.sphere(LG, M.waterJet, fx, 1.42, fz, 0.08, { seg: 10, scale: [1, 1.8, 1] });
  // lily pads and lotus
  const pads = [[-1.8, -12.4, 0.62], [-1.2, -9.5, 0.5], [1.9, -12.8, 0.72], [2.2, -10.0, 0.52], [1.2, -12.0, 0.45], [-2.0, -9.8, 0.55], [0.7, -9.3, 0.42]];
  for (const [x, z, r] of pads) {
    kit.plane(LG, M.lotusPad, x, 0.2 - 0.02, z, r * 2, r * 2, { rot: [-Math.PI / 2, 0, 0], uv: 'unit' });
  }
  // pink lotus blossoms
  for (const [x, z] of [[-1.8, -12.4], [1.9, -12.8], [2.2, -10.0]]) {
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      kit.sphere(LG, M.lotusPink, x + Math.cos(a) * 0.1, 0.32, z + Math.sin(a) * 0.1, 0.12, { scale: [1.2, 0.45, 0.55], rot: [0, -a, 0.55], seg: 8 });
    }
    kit.sphere(LG, M.goldAged, x, 0.35, z, 0.06, { seg: 10 });
  }
  // pool-side urns
  addUrnPlant(kit, M, LG, -4.4, -6.2, 1.05, 21);
  addUrnPlant(kit, M, LG, 4.4, -6.2, 1.05, 22);

  // garden beds flanking the pool
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -8.6 : 4.55, xb = s < 0 ? -4.55 : 8.6;
    kit.floor(LG, M.mulch, xa, xb, -15.4, -8.9, 0.06, { uv: 'metric' });
    kit.box(LG, M.stone, (xa + xb) / 2, 0.11, -8.88, Math.abs(xb - xa), 0.12, 0.16);
    kit.box(LG, M.stone, (xa + xb) / 2, 0.11, -15.42, Math.abs(xb - xa), 0.12, 0.16);
    addFrangipani(kit, M, LT, s * 8.1, -10.9, 3.8, 31 + (s > 0 ? 1 : 0));
    addBanana(kit, M, LT, s * 5.2, -13.8, 1.05, 41 + (s > 0 ? 1 : 0));
    addBanana(kit, M, LT, s * 7.8, -14.3, 0.9, 43 + (s > 0 ? 1 : 0));
    for (let i = 0; i < 5; i++) addShrub(kit, M, LT, s * (4.7 + i * 0.8), -12.4 - (i % 2) * 0.9, 0.55 + (i % 3) * 0.16, 50 + i + (s > 0 ? 10 : 0));
    for (let i = 0; i < 4; i++) addShrub(kit, M, LT, s * (4.6 + i * 1.0), -9.8 - (i % 2) * 0.45, 0.45 + (i % 2) * 0.15, 61 + i + (s > 0 ? 10 : 0));
    addPathLight(kit, M, LG, s * 10.1, -10.9, 0.03);
    addPathLight(kit, M, LG, s * 10.9, -3.6, 0.03);
    if (s > 0) {
      addPathLight(kit, M, LG, 13.05, -6.0, 0.03);
      addPathLight(kit, M, LG, 13.05, 0.2, 0.03);
      addPathLight(kit, M, LG, 13.05, 6.4, 0.03);
      addPathLight(kit, M, LG, 13.05, 12.4, 0.03);
    }
  }
  // feature palms (areca & coconut)
  const palms = [
    [-18.4, 15.6, 7.2, 3, 'areca'],
    [17.4, 17.8, 7.8, 5, 'areca'], [-18.2, 19.0, 7.6, 6, 'areca'],
    [18.0, 19.2, 8.2, 10, 'coconut'],
    [-11.4, 19.3, 6.6, 11, 'areca'], [12.4, 19.4, 7.0, 12, 'areca']
  ];
  for (const [x, z, h, seed, style] of palms) addPalm(kit, M, LT, x, z, h, seed, style);

  // extra garden shrubs and beds
  addFrangipani(kit, M, LT, 7.6, 17.2, 4.0, 71);
  addFrangipani(kit, M, LT, -8.4, -17.4, 3.5, 72);
  addFrangipani(kit, M, LT, -9.8, 15.9, 3.2, 73);
  for (const [x, z, r, seed] of [
    [-11.0, -17.2, 0.9, 201], [11.0, -17.0, 0.95, 203], [13.2, -11.2, 0.8, 204],
    [12.8, -2.0, 0.8, 205], [13.6, 3.6, 0.75, 206], [12.4, 14.6, 0.8, 207], [-10.2, 14.9, 0.8, 208],
    [16.4, 11.0, 0.9, 209], [-17.4, 14.2, 0.8, 210], [7.8, 15.9, 0.6, 211], [-9.8, 15.6, 0.65, 212],
    [12.4, 18.4, 0.85, 213], [-12.2, 19.0, 0.8, 214], [5.4, 18.6, 0.6, 215], [-1.8, 19.8, 0.7, 216]
  ]) addShrub(kit, M, LT, x, z, r, seed);

  // rear garden beds & pavilion
  kit.floor(LG, M.mulch, -7.6, -2.4, 16.2, 20.6, 0.06, { uv: 'metric' });
  kit.floor(LG, M.mulch, 6.2, 13.2, 15.9, 20.4, 0.06, { uv: 'metric' });
  addPavilion(kit, M, LG);
  for (let i = 0; i < 5; i++) addShrub(kit, M, LT, 7.0 + i * 0.8, 19.8 - (i % 2) * 0.6, 0.6, 301 + i);
  for (let i = 0; i < 4; i++) addShrub(kit, M, LT, -6.7 - 0.6, 16.3 + i * 0.8, 0.55, 311 + i);
  addBanana(kit, M, LT, 9.8, 16.5, 1.1, 321);
  addBanana(kit, M, LT, 11.4, 19.0, 0.95, 322);
  addBanana(kit, M, LT, -8.2, 19.4, 1.0, 323);

  // distant tree belt and hills
  addFarLandscape(kit, M, LT);

  // carport + cars
  addCarport(kit, M, LG);
  // stepping stone path from driveway to porch forecourt
  for (let i = 0; i < 5; i++) kit.cyl(LG, M.stone, -12.2 + i * 0.5, 0.05, -7.4 - i * 0.6, 0.36, 0.4, 0.06, { seg: 9 });
  // small service yard / rainwater tanks behind wet kitchen
  kit.cyl(LG, M.ceramicGreen, 12.6, 0.95, 15.0, 0.62, 0.62, 1.75, { seg: 20 });
  kit.cyl(LG, M.ceramicGreen, 13.9, 0.95, 15.1, 0.62, 0.62, 1.75, { seg: 20 });
  kit.box(LG, M.stoneDark, 12.0, 0.08, 14.4, 2.9, 0.16, 1.5);
  addHedge(kit, M, LG, 12.4, 13.6, 14.9, 13.6, 1.25, 0.9, 333);
  // rear gate / screen
  for (let i = 0; i < 6; i++) kit.box(LG, M.woodDark, -11.0 + i * 0.5, 0.5, 13.0, 0.12, 0.9, 0.12);

  return {
    water: { x0: px0 + 0.06, x1: px1 - 0.06, z0: pz0 + 0.06, z1: pz1 - 0.06, y: 0.205 },
    pathLights: [[-10.9, 0.62, -10.8], [10.9, 0.62, -10.8], [-10.9, 0.62, 9.0], [10.9, 0.62, 9.0]]
  };
}
