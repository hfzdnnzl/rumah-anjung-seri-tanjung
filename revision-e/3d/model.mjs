import * as THREE from 'three';
import { addLowerStorey } from './lower.mjs';
import { buildLayar } from './layar.mjs';
import {
  lower, lowerFFL, lowerWallTop, lowerOpenings,
  upper, upperFFL, upperWallTop, upperOpenings, balcony
} from '../layout.mjs';

// Signed metres: +X east, +Z north/rear, -Z south/front, +Y up.
export function makeSite(scene, { interior = false } = {}) {
  const house = new THREE.Group(); house.name = 'Rumah Anjung Seri Tanjung · Revision E'; scene.add(house);
  const site = new THREE.Group(); site.name = 'Concept landscape'; scene.add(site);
  const distant = new THREE.Group(); distant.name = 'Distant woodland'; site.add(distant);
  let seed = 1749;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const range = (a, b) => a + (b - a) * rand();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const mat = (color, options = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.80, ...options });

  const woodTexture = (warm, dark, board = false) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const blend = ctx.createLinearGradient(0, 0, 256, 0);
    blend.addColorStop(0, dark); blend.addColorStop(0.14, warm);
    blend.addColorStop(0.55, warm); blend.addColorStop(1, dark);
    ctx.fillStyle = blend; ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 1600; i++) {
      ctx.strokeStyle = rand() > 0.5 ? `rgba(232,165,98,${range(0.015, 0.13)})` : `rgba(25,13,8,${range(0.02, 0.14)})`;
      const x = range(0, 256), y = range(-30, 512), h = range(10, 140);
      ctx.lineWidth = range(0.4, 2.0);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + range(-1.8, 1.8), y + h); ctx.stroke();
    }
    if (board) {
      ctx.fillStyle = 'rgba(20,10,5,0.28)';
      ctx.fillRect(0, 0, 4, 512);
      ctx.fillRect(252, 0, 4, 512);
    }
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  };

  const boards = ['#73452d', '#75472c', '#815037', '#69412e', '#754b36', '#7a4c34', '#6d4431', '#865331', '#714630', '#7b4b2d']
    .map(c => mat(0xffffff, { map: woodTexture(c, '#4d2d22', true), roughness: 0.74 }));
  const framing = mat(0xffffff, { map: woodTexture('#623c28', '#4b291c'), roughness: 0.72 });
  const detailed = mat(0xffffff, { map: woodTexture('#946240', '#71472f'), roughness: 0.68 });
  const honey = mat('#ad7f53', { roughness: 0.64 });
  const dark = mat('#3f291c', { roughness: 0.76 });
  const gap = mat('#221610');
  const glass = mat('#303737', { roughness: 0.18, metalness: 0.35 });
  const glassShade = mat('#161b1b', { roughness: 0.32, metalness: 0.25 });
  const daylightGlass = mat('#d6e8e0', { transparent: true, opacity: 0.14, depthWrite: false, roughness: 0.10, side: THREE.DoubleSide });
  const privacyGlass = mat('#d0dac2', { transparent: true, opacity: 0.56, depthWrite: false, roughness: 0.72, side: THREE.DoubleSide });
  const plinth = ['#5d5c55', '#52514c', '#63615b'].map(c => mat(c, { roughness: 0.92 }));
  const roofing = ['#353c3d', '#313839', '#383f40', '#3a4142', '#33393a'].map(c => mat(c, { roughness: 0.68, metalness: 0.20, side: THREE.DoubleSide }));
  const seam = mat('#272f31', { roughness: 0.58, metalness: 0.34 });
  const trimMetal = mat('#524c44', { roughness: 0.48, metalness: 0.48 });
  const brass = mat('#b18b4e', { roughness: 0.34, metalness: 0.72 });
  const undersideLayar = mat('#664a34', { side: roofing[0].side });

  const unit = new THREE.BoxGeometry(1, 1, 1);
  const addBox = (x, y, z, w, h, d, m, parent = house, rot = 0) => {
    if (![x, y, z, w, h, d, rot].every(Number.isFinite)) throw new Error('Non-finite shell box');
    const mesh = new THREE.Mesh(unit, m);
    mesh.position.set(x, y, z); mesh.scale.set(w, h, d); mesh.rotation.y = rot;
    mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  const bar = (a, b, w, d, m, parent = house) => {
    const mid = a.clone().add(b).multiplyScalar(0.5), len = a.distanceTo(b);
    const mesh = addBox(mid.x, mid.y, mid.z, w, len, d, m, parent);
    mesh.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    return mesh;
  };
  const surface = (points, indices, m, parent = house, uvs) => {
    const coordinates = points.flat();
    if (!coordinates.every(Number.isFinite)) throw new Error('Non-finite shell surface');
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(coordinates, 3));
    if (uvs) g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs.flat(), 2));
    g.setIndex(indices); g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };

  const ivory = mat('#c8b18a'), plaster = mat('#867466');
  function faces([x0, x1, z0, z1]) {
    return {
      S: { key: 'S', len: x1 - x0, offset: -x0, p: (u, v, n = 0) => V(x0 + u, v, z0 - n), side: false, r: 0 },
      N: { key: 'N', len: x1 - x0, offset: -x0, p: (u, v, n = 0) => V(x0 + u, v, z1 + n), side: false, r: 0 },
      E: { key: 'E', len: z1 - z0, offset: -z0, p: (u, v, n = 0) => V(x1 + n, v, z0 + u), side: true, r: Math.PI / 2 },
      W: { key: 'W', len: z1 - z0, offset: -z0, p: (u, v, n = 0) => V(x0 - n, v, z0 + u), side: true, r: Math.PI / 2 },
    };
  }
  const upperFaces = faces(upper), lowerFaces = faces(lower);
  const { S: front, N: back, E: east, W: west } = upperFaces;
  const W = (u, w, b, t, kind = 'double') => ({ u, w, b, t, kind });

  function panel(f, u, y, n, w, h, d, m) {
    const p = f.p(u, y, n);
    return addBox(p.x, p.y, p.z, f.side ? d : w, h, f.side ? w : d, m);
  }

  function makeWall(f, bot, top, windows, posts, sp = 0.186) {
    panel(f, f.len / 2, bot + 0.13, 0.056, f.len + 0.21, 0.22, 0.21, framing);
    panel(f, f.len / 2, top - 0.13, 0.056, f.len + 0.19, 0.20, 0.21, framing);
    const edges = [0, f.len];
    for (const w of windows) edges.push(w.u - w.w / 2, w.u + w.w / 2);
    edges.sort((a, b) => a - b);
    for (let j = 0; j < edges.length - 1; j++) {
      const a = edges[j], b = edges[j + 1], cnt = Math.max(1, Math.ceil((b - a) / sp));
      const opening = windows.find(w => Math.abs((a + b) / 2 - w.u) < w.w / 2);
      const dw = (b - a) / cnt;
      const zones = opening ? [[bot, opening.b], [opening.t, top]] : [[bot, top]];
      for (const [lo, hi] of zones) if (hi - lo > 0.014) {
        panel(f, (a + b) / 2, (hi + lo) / 2, -0.053, b - a, hi - lo, 0.083, dark);
        for (let i = 0; i < cnt; i++) {
          panel(f, a + (i + 0.5) * dw, (hi + lo) / 2, 0, dw - 0.004, hi - lo, 0.060, boards[Math.floor(rand() * 10)]);
        }
      }
    }
    for (const w of windows) if (w.kind === 'door') serviceDoor(f, w); else shutter(f, w);
    for (const u of posts) {
      panel(f, u, (bot + top) / 2, 0.057, 0.162, top - bot, 0.174, framing);
      for (const y of [bot + 0.18, top - 0.205]) panel(f, u, y, 0.153, 0.032, 0.032, 0.019, honey);
    }
  }

  function shutter(f, w) {
    const y = (w.b + w.t) / 2, h = w.t - w.b, u = w.u;
    if (interior) {
      const pane = panel(f, u, y, 0.011, w.w - 0.10, h - 0.11, 0.012, w.kind === 'vent' ? privacyGlass : daylightGlass);
      pane.castShadow = false;
    } else {
      panel(f, u, y, -0.059, w.w, h, 0.087, gap);
      panel(f, u, y, -0.012, w.w - 0.11, h - 0.13, 0.023, w.kind === 'vent' ? glassShade : glass);
    }
    for (const x of [u - w.w / 2, u + w.w / 2]) panel(f, x, y, 0.045, 0.080, h + 0.10, 0.134, detailed);
    panel(f, u, w.t + 0.019, 0.062, w.w + 0.13, 0.087, 0.17, framing);
    panel(f, u, w.b - 0.024, 0.085, w.w + 0.17, 0.080, 0.208, detailed);
    const leaves = w.kind === 'single' ? 1 : (!interior && w.w > 2.05 ? 3 : 2);
    const lw = (w.w - 0.10) / leaves;
    for (let i = 0; i < leaves; i++) {
      const cx = u - w.w / 2 + 0.05 + (i + 0.5) * lw;
      for (const x of [cx - lw / 2 + 0.022, cx + lw / 2 - 0.022]) panel(f, x, y, 0.054, 0.041, h - 0.062, 0.062, framing);
      for (const yy of [w.b + 0.080, w.t - 0.068]) panel(f, cx, yy, 0.058, lw - 0.019, 0.047, 0.065, detailed);
      const n = Math.max(3, Math.round((h - 0.23) / 0.105));
      for (let j = 0; j < n; j++) {
        const p = panel(f, cx, w.b + 0.144 + j * ((h - 0.253) / Math.max(1, n - 1)), 0.054, lw - 0.079, 0.036, 0.081, j % 3 === 0 ? detailed : framing);
        if (f.side) p.rotateX(f.key === 'E' ? -0.47 : 0.47); else p.rotation.x = f.key === 'S' ? 0.47 : -0.47;
      }
    }
    panel(f, u, w.t + 0.092, 0.084, w.w + 0.20, 0.024, 0.18, honey);
  }

  function serviceDoor(f, w) {
    const y = (w.t + w.b) / 2;
    const glazed = w.w > 1.2, leaves = glazed ? 2 : 1, width = (w.w - 0.075) / leaves;
    for (let i = 0; i < leaves; i++) {
      const u = w.u - w.w / 2 + 0.0375 + (i + 0.5) * width;
      for (const dir of [-1, 1]) panel(f, u + dir * (width / 2 - 0.033), y, 0, 0.065, w.t - w.b - 0.042, 0.083, framing);
      if (glazed) {
        const glassPanel = panel(f, u, w.b + 1.54, 0.013, width - 0.13, 1.14, 0.016, interior ? daylightGlass : glass);
        if (interior) glassPanel.castShadow = false;
        for (let j = 0; j < 4; j++) panel(f, u, w.b + 1.06 + j * 0.29, 0.048, width - 0.13, 0.032, 0.036, detailed);
      }
      const boardH = glazed ? 0.86 : w.t - w.b - 0.09;
      for (let j = 0; j < 5; j++) panel(f, u + (j - 2) * (width - 0.13) / 5, w.b + 0.034 + boardH / 2, 0.019, (width - 0.13) / 5 - 0.002, boardH, 0.055, boards[j]);
    }
    for (const x of [w.u - w.w / 2, w.u + w.w / 2]) panel(f, x, y, 0.056, 0.082, w.t - w.b, 0.128, detailed);
    for (const t of [w.b + 0.29, w.t - 0.31]) panel(f, w.u, t, 0.065, w.w - 0.09, 0.053, 0.046, detailed);
    panel(f, w.u, w.t, 0.065, w.w + 0.13, 0.088, 0.167, detailed);
    panel(f, w.u + 0.29, w.b + 1.06, 0.075, 0.041, 0.108, 0.048, brass);
  }

  function wrap(lvl, ffl, top, openings, isUpper) {
    for (const [key, f] of Object.entries(lvl)) {
      const apertures = openings[key].map(([a, b, k]) => {
        const lo = k === 'door' ? ffl : k === 'vent' ? (isUpper ? 5.62 : 2.10) : isUpper ? 4.98 : (key === 'N' && a > -3.8 && a < -3.5 ? 1.64 : 1.46);
        const hi = k === 'door' ? ffl + 2.23 : isUpper ? 6.46 : 2.83;
        return W(f.offset + (a + b) / 2, b - a, lo, hi, k);
      });
      const bars = f.side ? [0.07, 4.25, f.len - 0.07] : [0.071, f.len * 0.25, f.len * 0.50, f.len * 0.75, f.len - 0.07];
      makeWall(f, ffl, top, apertures, bars.filter(x => !apertures.some(w => Math.abs(x - w.u) < w.w / 2 + 0.12)));
    }
  }

  wrap(upperFaces, upperFFL, upperWallTop, upperOpenings, true);
  wrap(lowerFaces, lowerFFL, lowerWallTop, lowerOpenings, false);
  addLowerStorey({ V, mat, addBox, bar, surface, boards, framing, detailed, ivory, honey, dark, plinth, roofing, seam, trimMetal, rand });
  // Deep timber eave upstand closes the junction where the curved lower roof meets the upper storey.
  addBox(0, 3.84, -0.055, 12.25, 0.56, 0.15, framing);
  addBox(0, 3.84, 8.455, 12.25, 0.56, 0.15, framing);
  for (const x of [-6.055, 6.055]) addBox(x, 3.84, 4.2, 0.15, 0.56, 8.4, framing);

  // Centered Anjung Atas (upper balcony): curved layar canopy above the deck and clear of the main roof eave.
  const [bx0, bx1, bz0, bz1] = balcony, bcx = (bx0 + bx1) / 2, bcz = (bz0 + bz1) / 2;
  addBox(bcx, upperFFL - 0.105, bcz, bx1 - bx0, 0.145, bz1 - bz0, framing);
  for (let x = bx0, i = 0; x < bx1 - 0.001; i++) {
    const w = Math.min(0.138, bx1 - x);
    addBox(x + w / 2, upperFFL - 0.030, bcz, w - 0.003, 0.060, bz1 - bz0, boards[i % boards.length]);
    x += w;
  }
  for (const x of [bx0 + 0.07, bx1 - 0.07]) bar(V(x, 3.94, 0), V(x, 3.94, bz0 + 0.025), 0.13, 0.16, detailed);
  addBox(bcx, 3.97, bz0 + 0.014, bx1 - bx0 + 0.11, 0.185, 0.17, framing);
  addBox(bcx, 3.92, 0.030, bx1 - bx0 + 0.24, 0.12, 0.13, trimMetal);
  const guard = (x0, z0, x1, z1) => {
    const a = V(x0, 0, z0), b = V(x1, 0, z1), n = Math.ceil(a.distanceTo(b) / 0.095);
    for (let i = 1; i < n; i++) {
      const p = a.clone().lerp(b, i / n);
      addBox(p.x, upperFFL + 0.495, p.z, 0.028, 0.835, 0.032, framing);
      addBox(p.x, upperFFL + 0.565, p.z, 0.040, 0.218, 0.038, detailed);
    }
    for (const [dy, w, d, m] of [[0.09, 0.057, 0.067, framing], [0.985, 0.088, 0.080, detailed], [0.892, 0.051, 0.053, framing]]) {
      bar(V(x0, upperFFL + dy, z0), V(x1, upperFFL + dy, z1), w, d, m);
    }
  };
  const fx0 = bx0 + 0.075, fx1 = bx1 - 0.075, fz = bz0 + 0.075;
  guard(fx0, fz, fx1, fz);
  for (const x of [fx0, fx1]) {
    guard(x, fz, x, -0.067);
    for (const z of [fz, -0.067]) {
      const top = 6.16;
      addBox(x, (upperFFL + top) / 2, z, 0.142, top - upperFFL, 0.143, framing);
      addBox(x, upperFFL + 0.072, z, 0.179, 0.144, 0.181, detailed);
      addBox(x, top - 0.119, z, 0.183, 0.143, 0.184, detailed);
    }
    bar(V(x, 5.88, fz), V(x, 6.06, fz + 0.355), 0.098, 0.090, detailed);
    bar(V(x, 5.88, fz), V(x + 0.34 * Math.sign(-x), 6.06, fz), 0.098, 0.088, detailed);
  }
  addBox(bcx, 6.08, fz, bx1 - bx0, 0.160, 0.149, framing);
  // Arched Malay layar gable over the front balcony, replacing the former mono-pitch canopy.
  // The curved ridge sits below the 6.94 m main roof eave, and its eaves clear the lowered front posts.
  const layarMats = { V, box: addBox, bar, surface, roofing, boards, framing, detailed, honey, dark, ivory, seam, brass };
  buildLayar(layarMats, {
    axis: 'z',
    face: bz0 - 0.62,
    inward: 1,
    center: 0,
    halfSpan: 2.08,
    peakY: 6.86,
    baseY: 6.10,
    lift: 0.12,
    bottomY: 6.18,
    depth: 2.54,
    roofOffset: 2,
    finialHeight: 0.30,
    underside: undersideLayar,
  });

  // Main upper roof: Seri Menanti upswept bumbung panjang over upper [-6.00..6.00, 0..8.40].
  const xTip = 7.05, roofHalf = 5.20;
  const roofY = (x, t) => 6.94 + 2.25 * (1 - t) ** 1.17 + 0.35 * (1 - t) ** 2 + (0.65 + 0.21 * t) * Math.max(0, (Math.abs(x) - 4.80) / (xTip - 4.80)) ** 2.40;
  function mainPoint(x, t, side, yoff = 0) { return V(x, roofY(x, t) + yoff, 4.2 + side * roofHalf * t); }
  const xs = Array.from({ length: 41 }, (_, i) => -xTip + 2 * xTip * i / 40);
  const ts = Array.from({ length: 19 }, (_, i) => i / 18);
  for (const side of [-1, 1]) {
    for (let i = 1; i < xs.length; i++) {
      const pts = [], indices = [];
      for (let j = 0; j < ts.length; j++) {
        pts.push(mainPoint(xs[i - 1], ts[j], side).toArray(), mainPoint(xs[i], ts[j], side).toArray());
        if (j > 0) {
          const a = 2 * j - 2;
          indices.push(...(side === -1 ? [a, a + 2, a + 1, a + 1, a + 2, a + 3] : [a, a + 1, a + 2, a + 1, a + 3, a + 2]));
        }
      }
      surface(pts, indices, roofing[(i * 13) % roofing.length]);
      for (let j = 1; j < ts.length; j++) bar(mainPoint(xs[i], ts[j - 1], side, 0.016), mainPoint(xs[i], ts[j], side, 0.016), 0.017, 0.021, seam);
    }
    for (let i = 1; i < xs.length; i++) {
      const a = mainPoint(xs[i - 1], 1, side, -0.079), b = mainPoint(xs[i], 1, side, -0.079);
      bar(a, b, 0.173, 0.122, dark);
      bar(a.clone().add(V(0, 0.077, side * 0.044)), b.clone().add(V(0, 0.077, side * 0.044)), 0.057, 0.065, trimMetal);
      bar(a.clone().add(V(0, -0.060, side * 0.069)), b.clone().add(V(0, -0.060, side * 0.069)), 0.032, 0.026, ivory);
    }
    for (const x of [-xTip, xTip]) for (let j = 1; j < ts.length; j++) {
      const a = mainPoint(x, ts[j - 1], side, -0.060), b = mainPoint(x, ts[j], side, -0.060);
      bar(a, b, 0.18, 0.15, framing);
      bar(a.clone().add(V(Math.sign(x) * 0.053, 0.080, 0)), b.clone().add(V(Math.sign(x) * 0.053, 0.080, 0)), 0.052, 0.073, trimMetal);
      bar(a.clone().add(V(Math.sign(x) * 0.082, -0.064, 0)), b.clone().add(V(Math.sign(x) * 0.082, -0.064, 0)), 0.023, 0.025, detailed);
    }
  }
  for (let i = 1; i < xs.length; i++) bar(mainPoint(xs[i - 1], 0, 1, 0.020), mainPoint(xs[i], 0, 1, 0.020), 0.058, 0.163, trimMetal);
  for (const x of [-5.96, -4.80, -3.60, -2.40, -1.20, 0, 1.20, 2.40, 3.60, 4.80, 5.96]) for (const side of [-1, 1]) {
    bar(mainPoint(x, 0.77, side, -0.145), mainPoint(x, 0.988, side, -0.132), 0.085, 0.088, framing);
  }
  for (const f of [front, back]) {
    const t = 4.2 / roofHalf, base = upperWallTop - 0.005;
    const h = u => roofY(u - 6.0, t) - 0.007;
    for (let i = 0; i < 64; i++) {
      const a = i * 12 / 64, b = (i + 1) * 12 / 64;
      const points = [f.p(a, base, 0.024), f.p(b, base, 0.024), f.p(b, h(b), 0.024), f.p(a, h(a), 0.024)];
      surface(points.map(p => p.toArray()), f === front ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3], boards[i % boards.length], house, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    }
  }
  for (const f of [east, west]) {
    const x = f === east ? 6.0 : -6.0;
    for (let i = 0; i < 43; i++) {
      const lo = i * 8.4 / 43, hi = (i + 1) * 8.4 / 43 - 0.005;
      const near = f.p(lo, upperWallTop - 0.01, 0.004), far = f.p(hi, upperWallTop - 0.01, 0.004);
      const h = u => roofY(x, Math.abs(u - 4.2) / roofHalf) - 0.083;
      const p1 = f.p(lo, h(lo), 0.004), p2 = f.p(hi, h(hi), 0.004);
      surface([near.toArray(), far.toArray(), p2.toArray(), p1.toArray()], f === east ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3], boards[i % boards.length], house, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    }
    for (const side of [-1, 1]) for (let j = 1; j < ts.length; j++) {
      bar(mainPoint(x + Math.sign(x) * 0.029, ts[j - 1], side, -0.111), mainPoint(x + Math.sign(x) * 0.029, ts[j], side, -0.111), 0.097, 0.085, framing);
    }
  }
  // Matching Malay layar gable screens on the second-floor roof ends. They sit inside the
  // existing upswept roof overhang, following the same curved silhouette as its bargeboards.
  const upperLayarMats = { V, box: addBox, bar, surface, roofing, boards, framing, detailed, honey, dark, ivory, seam, brass };
  for (const side of [-1, 1]) {
    const faceX = side * 6.38;
    buildLayar(upperLayarMats, {
      axis: 'x',
      face: faceX,
      inward: -side,
      center: 4.2,
      halfSpan: 5.13,
      peakY: roofY(Math.abs(faceX), 0) - 0.17,
      baseY: roofY(Math.abs(faceX), 1) - 0.17,
      lift: 0,
      bottomY: 7.48,
      depth: 0.85,
      roofOffset: 3,
      finialHeight: 0.50,
      buildRoof: false,
      buildGable: true,
      curve: u => roofY(Math.abs(faceX), Math.min(1, Math.abs(u) / roofHalf)) - 0.17,
    });
  }

  makeLandscape();
  return { house, site, distant };

  function makeLandscape() {
    const terrainTex = document.createElement('canvas'); terrainTex.width = terrainTex.height = 512;
    const c = terrainTex.getContext('2d'); c.fillStyle = '#7c8254'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 42000; i++) {
      c.fillStyle = ['#87916b', '#9d9d70', '#696f4b', '#666c49', '#92966c', '#aaa17b'][i % 6];
      c.globalAlpha = range(0.08, 0.28);
      c.fillRect(range(0, 512), range(0, 512), range(0.5, 3.0), range(0.8, 4.5));
    }
    const groundTex = new THREE.CanvasTexture(terrainTex);
    groundTex.colorSpace = THREE.SRGBColorSpace; groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping; groundTex.repeat.set(48, 48); groundTex.anisotropy = 8;
    const gg = new THREE.PlaneGeometry(160, 160, 80, 80); gg.rotateX(-Math.PI / 2);
    const pos = gg.getAttribute('position'), cols = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const dist = Math.max(Math.abs(x) - 9.8, Math.abs(z - 3.5) - 8.2);
      pos.setY(i, -0.021 + Math.min(1, Math.max(0, dist / 12)) * (0.24 * Math.sin(x * 0.11 + z * 0.17) + 0.19 * Math.sin(x * 0.32 - z * 0.16)));
      const n = 1 + 0.06 * Math.sin(x * 0.37 + z * 0.15) + 0.06 * Math.sin(x * 0.13 - z * 0.36) + range(-0.025, 0.025);
      cols.push(n, n, n);
    }
    gg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); gg.computeVertexNormals();
    const lawn = new THREE.Mesh(gg, mat(0xffffff, { map: groundTex, vertexColors: true, roughness: 0.96 }));
    lawn.receiveShadow = true; site.add(lawn);

    const gravelCanvas = document.createElement('canvas'); gravelCanvas.width = gravelCanvas.height = 256;
    const gc = gravelCanvas.getContext('2d'); gc.fillStyle = '#a48f73'; gc.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 19000; i++) {
      gc.fillStyle = ['#b39c80', '#76644e', '#cfba9a', '#988065', '#b5a387', '#746451'][i % 6];
      gc.globalAlpha = range(0.09, 0.42); gc.fillRect(range(0, 256), range(0, 256), range(0.5, 2.9), range(0.55, 3));
    }
    const stoneTex = new THREE.CanvasTexture(gravelCanvas); stoneTex.colorSpace = THREE.SRGBColorSpace; stoneTex.wrapS = stoneTex.wrapT = THREE.RepeatWrapping; stoneTex.anisotropy = 8;
    const gravel = mat(0xffffff, { map: stoneTex, side: THREE.DoubleSide, roughness: 0.95 });
    const pave = mat(0xffffff, { map: stoneTex, color: '#dbcfbc', roughness: 0.88 });
    const pathP = [], pathU = [], pathI = [];
    for (let i = 0; i <= 38; i++) {
      const z = -3.10 - i * 0.63, cx = 0.042 * (i / 2) ** 1.45, w = 1.45 + Math.min(0.40, i * 0.025);
      for (const t of [-1, 1]) { const x = cx + t * (w + range(-0.055, 0.055)); pathP.push([x, 0.001, z]); pathU.push([x * 0.71, z * 0.71]); }
      if (i) { const n = 2 * i - 2; pathI.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); }
    }
    surface(pathP, pathI, gravel, site, pathU).castShadow = false;
    for (let i = 0; i < 9; i++) {
      const z = -3.68 - i * 0.87, cx = 0.042 * ((-3.10 - z) / 1.26) ** 1.45;
      addBox(cx, 0.011, z, 1.76, 0.06, 0.56, pave, site, range(-0.024, 0.024));
    }
    const rockM = [mat('#676254'), mat('#766d5a'), mat('#807765'), mat('#534c3e')];
    const coarse = new THREE.DodecahedronGeometry(1, 0);
    for (let i = 0; i < 66; i++) {
      const z = range(-15.6, -3.15), cx = 0.042 * ((-3.10 - z) / 1.26) ** 1.45;
      const x = cx + (rand() > 0.5 ? 1 : -1) * (1.52 + Math.min(0.29, (-3.1 - z) * 0.038) + range(0.01, 0.08));
      const mesh = new THREE.Mesh(coarse, rockM[i % 4]);
      mesh.position.set(x, 0.018, z); mesh.scale.set(range(0.058, 0.124), range(0.028, 0.055), range(0.059, 0.126));
      mesh.rotation.y = range(0, 6.28); mesh.castShadow = true; mesh.receiveShadow = true; site.add(mesh);
    }

    const leafM = ['#4b672f', '#5d7c43', '#38592f', '#6e8f4e', '#435e37', '#537642', '#576c31', '#6b7f46']
      .map(x => mat(x, { side: THREE.DoubleSide, roughness: 0.72 }));
    const stemMat = mat('#7b6b49', { roughness: 0.90 });
    function leaf(origin, angle, length, width, height, drop, m, colorLines = false, dest = site) {
      const pts = [], idx = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10, grow = Math.sin(Math.PI * t) ** 0.66;
        const along = length * t, y = height * Math.sin(Math.PI * t * 0.78) - drop * t * t;
        for (const side of [-1, 0, 1]) {
          const spread = (width * 0.5 * grow + 0.002 * side) * side;
          pts.push([origin.x + along * Math.cos(angle) - spread * Math.sin(angle), origin.y + y - grow * 0.075 * Math.abs(side), origin.z + along * Math.sin(angle) + spread * Math.cos(angle)]);
        }
        if (i) { const a = (i - 1) * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
      }
      const obj = surface(pts, idx, m, dest);
      if (colorLines) for (let k = 1; k < 6; k++) {
        const a = pts[(k * 2 - 2) * 3 + 1], b = pts[(k * 2) * 3 + 1];
        bar(V(a[0], a[1] + 0.004, a[2]), V(b[0], b[1] + 0.004, b[2]), 0.008, 0.008, stemMat, dest);
      }
      return obj;
    }
    function banana(x, z, s) {
      for (let i = 0; i < 8; i++) {
        const a = range(-0.2, 0.24) + i * 2 * Math.PI / 8, h = range(0.58, 1.32) * s;
        const o = V(x + 0.23 * s * Math.cos(a), h, z + 0.23 * s * Math.sin(a));
        bar(V(x, 0.02, z), o, 0.034 * s, 0.036 * s, stemMat, site);
        leaf(o, a, range(0.68, 1.12) * s, range(0.22, 0.44) * s, range(0.37, 0.69) * s, range(0.26, 0.55) * s, leafM[Math.floor(rand() * leafM.length)], true);
      }
    }
    function fern(x, z, s) {
      for (let i = 0; i < 7; i++) {
        const a = i * 0.91 + range(-0.18, 0.18), len = range(0.53, 0.83) * s, h = range(0.32, 0.55) * s;
        const b = t => V(x + len * t * Math.cos(a), 0.03 + h * Math.sin(Math.PI * t * 0.82) - 0.11 * t * t, z + len * t * Math.sin(a));
        for (let j = 1; j <= 7; j++) {
          const t = j / 8, p = b(t), span = 0.29 * s * Math.sin(Math.PI * t) ** 0.74;
          for (const dir of [-1, 1]) leaf(p, a + dir * 0.98, span, 0.092 * s, 0.039 * s, 0.025 * s, leafM[Math.floor(rand() * 6)]);
        }
        for (let j = 1; j <= 4; j++) bar(b((j - 1) / 4), b(j / 4), 0.011, 0.011, stemMat, site);
      }
    }
    function palm(x, z, s, lean = 0.6, dest = site) {
      const n = 11;
      const trunk = t => V(x + lean * s * t * t, 6.1 * s * t, z + 0.57 * s * t * t);
      for (let i = 0; i < n; i++) {
        const a = trunk(i / n), b = trunk((i + 1) / n), r = s * (0.164 - 0.065 * i / n);
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r, a.distanceTo(b) + 0.018, 9), i % 3 === 0 ? mat('#69624a') : stemMat);
        mesh.position.copy(a.clone().add(b).multiplyScalar(0.5));
        mesh.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
        mesh.castShadow = dest === site; mesh.receiveShadow = true; dest.add(mesh);
      }
      for (let i = 0; i < 12; i++) {
        const a = i * 0.526 + range(-0.22, 0.22), len = range(1.80, 2.61) * s, h = range(0.65, 1.04) * s, drop = range(0.76, 1.40) * s;
        const o = trunk(1);
        const b = t => V(o.x + len * t * Math.cos(a), o.y + h * Math.sin(Math.PI * t * 0.78) - drop * t * t, o.z + len * t * Math.sin(a));
        for (let k = 1; k <= 14; k++) for (const dir of [-1, 1]) {
          const t = k / 15, span = range(0.31, 0.58) * s * Math.sin(Math.PI * t) ** 0.60;
          leaf(b(t), a + dir * 0.84, span, span * 0.20, 0.043 * s, 0.16 * s, leafM[Math.floor(rand() * leafM.length)], false, dest);
        }
        for (let j = 1; j <= 5; j++) bar(b((j - 1) / 5), b(j / 5), 0.016 * s, 0.017 * s, stemMat, dest);
      }
    }

    // Layered tropical palms and branching woodland trees (no cartoon spheres).
    for (const [x, z, s] of [[12.5, 6.5, 1.05], [-13.5, 3.0, 1.08], [-12.5, 11.0, 1.24], [12.5, 13.0, 1.31], [17.0, 9.0, 1.19], [-17.5, 10.0, 1.22], [-18.5, 2.0, 1.17], [15.0, 15.0, 1.42]]) {
      palm(x, z, s, rand() > 0.5 ? 0.75 : -0.64);
    }
    for (const [x, z, s] of [[10.8, 1.2, 0.82], [-10.7, 2.4, 0.95], [10.8, 8.2, 0.94], [11.2, 9.4, 1.14], [14.0, -0.5, 1.0], [-13.2, -2.1, 1.22]]) {
      banana(x, z, s);
    }
    for (const [x, z, s] of [[9.7, -1.9, 0.88], [10.5, 1.0, 0.92], [-9.7, -2.5, 0.74], [-10.8, 0.6, 0.94], [9.9, 6.8, 0.89], [-9.9, 7.1, 0.95], [-3.4, -3.1, 0.58], [3.5, -3.2, 0.68], [-4.8, -2.9, 0.61], [4.9, -2.9, 0.65]]) {
      fern(x, z, s);
    }
    // Distant palm & broad-leaf canopy cluster trees.
    for (let i = 0; i < 24; i++) {
      const x = range(-46, 46), z = range(26, 48), s = range(0.95, 1.55);
      if (i % 3 === 0) {
        palm(x, z, s * 1.1, range(-0.5, 0.5), distant);
      } else {
        const h = range(3.5, 6.2) * s;
        bar(V(x, 0, z), V(x + range(-0.3, 0.3), h, z + range(-0.2, 0.2)), 0.24 * s, 0.24 * s, stemMat, distant);
        for (let b = 0; b < 5; b++) {
          const ba = b * 1.25 + range(-0.2, 0.2), tip = V(x + Math.cos(ba) * 1.6 * s, h + range(0.6, 1.5) * s, z + Math.sin(ba) * 1.6 * s);
          bar(V(x, h * 0.78, z), tip, 0.11 * s, 0.11 * s, stemMat, distant);
          for (let f = 0; f < 5; f++) {
            leaf(tip, ba + (f - 2) * 0.65, range(1.1, 1.7) * s, range(0.55, 0.95) * s, 0.45 * s, 0.55 * s, leafM[(i + b + f) % leafM.length], false, distant);
          }
        }
      }
    }

    const grassPts = [], grassI = [], grassC = [];
    const grassColors = ['#677947', '#798754', '#7d8e55', '#5e744a', '#8a955d'].map(s => new THREE.Color(s));
    for (let i = 0; i < 6200; i++) {
      const x = range(-22, 22), z = range(-20, 15), trailX = 0.042 * (Math.max(0, -3.10 - z) / 1.26) ** 1.45;
      if ((Math.abs(x - trailX) < 1.85 && z < -2.98) || (Math.abs(x) < 9.0 && z >= -2.28 && z <= 10.1)) continue;
      const c = grassColors[Math.floor(rand() * grassColors.length)], n = grassPts.length / 3, scale = range(0.04, 0.14), angle = range(0, 6.28), w = scale * 0.10;
      grassPts.push(x - w, 0, z, x + w, 0, z, x + Math.cos(angle) * scale * 0.45, scale, z + Math.sin(angle) * scale * 0.40);
      grassI.push(n, n + 1, n + 2);
      grassC.push(c.r * 0.84, c.g * 0.84, c.b * 0.84, c.r * 0.84, c.g * 0.84, c.b * 0.84, c.r, c.g, c.b);
    }
    const grassGeo = new THREE.BufferGeometry();
    grassGeo.setAttribute('position', new THREE.Float32BufferAttribute(grassPts, 3));
    grassGeo.setAttribute('color', new THREE.Float32BufferAttribute(grassC, 3));
    grassGeo.setIndex(grassI); grassGeo.computeVertexNormals();
    const grasses = new THREE.Mesh(grassGeo, mat(0xffffff, { vertexColors: true, side: THREE.DoubleSide }));
    grasses.receiveShadow = true; site.add(grasses);
  }
}
