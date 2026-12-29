import {
  deck, lower, upper, lowerFFL, upperFFL, lowerCeiling,
  stair, lowerRoof, lowerRoofLevels, frontStair, rearStair,
  mainPostsX, mainPostsZ, verandaPostsX, verandaPostsZ
} from '../layout.mjs';
import { buildLayar } from './layar.mjs';

// Curved Malay layar lower roof with arched left/right gable ends, equal 1.60 m side/rear verandas, 2.20 m front veranda and aligned structural grid.
export function addLowerStorey({
  V, mat, addBox: box, bar, surface, boards, framing, detailed,
  ivory, honey, dark, plinth, roofing, seam, trimMetal, rand
}) {
  const lowerRoofMats = ['#464d4d', '#495050', '#434a4a', '#4c5352', '#474e4d'].map(
    c => mat(c, { side: roofing[0].side, roughness: 0.78, metalness: 0.16 })
  );
  const shingleEdge = mat('#a99b7f', { roughness: 0.72 });
  const underside = mat('#664a34', { side: roofing[0].side });
  const layarBrass = mat('#b6955b', { metalness: 0.68, roughness: 0.34 });
  const [dx0, dx1, dz0, dz1] = deck;
  const width = dx1 - dx0;
  const depth = dz1 - dz0;
  const midZ = (dz0 + dz1) / 2;
  const [lx0, lx1, lz0, lz1] = lower;
  const [ux0, ux1, uz0, uz1] = upper;

  // Concrete plinths & metal shoes beneath every structural post.
  const pier = (x, z) => {
    const m = plinth[Math.floor(rand() * plinth.length)];
    box(x, 0.048, z, 0.50, 0.17, 0.50, m);
    box(x, 0.19, z, 0.34, 0.18, 0.34, m);
    box(x, 0.292, z, 0.26, 0.052, 0.26, trimMetal);
    box(x, 0.363, z, 0.205, 0.108, 0.205, framing);
  };
  for (const x of verandaPostsX) for (const z of verandaPostsZ) pier(x, z);
  for (const x of mainPostsX) for (const z of mainPostsZ) pier(x, z);

  // Raised timber deck (17.80 x 12.20 m) at FFL +0.60 m.
  for (let z = dz0; z < dz1 - 0.001; z += 0.148) {
    const w = Math.min(0.148, dz1 - z);
    box(0, lowerFFL - 0.047, z + w / 2, width, 0.094, w - 0.003, boards[Math.floor(rand() * boards.length)]);
  }
  for (const x of verandaPostsX) box(x, 0.421, midZ, 0.172, 0.215, depth - 0.04, framing);
  for (const z of [dz0 + 0.02, dz1 - 0.02]) box(0, 0.504, z, width + 0.05, 0.195, 0.128, framing);
  for (const x of [dx0 + 0.02, dx1 - 0.02]) box(x, 0.504, midZ, 0.123, 0.195, depth + 0.03, framing);
  for (const z of [dz0 - 0.048, dz1 + 0.048]) box(0, 0.572, z, width + 0.03, 0.028, 0.022, honey);
  for (const x of [dx0 - 0.046, dx1 + 0.046]) box(x, 0.572, midZ, 0.022, 0.028, depth, honey);

  // Upper storey structural floor deck & joists at upperFFL (+4.10 m), excluding the stair aperture.
  const [sx0, sx1, sz0, sz1] = stair;
  const slabY = upperFFL - 0.09;
  box((ux0 + sx0) / 2, slabY, (uz0 + uz1) / 2, sx0 - ux0, 0.18, uz1 - uz0, framing);
  box((sx1 + ux1) / 2, slabY, (uz0 + uz1) / 2, ux1 - sx1, 0.18, uz1 - uz0, framing);
  box((sx0 + sx1) / 2, slabY, (uz0 + sz0) / 2, sx1 - sx0, 0.18, sz0 - uz0, framing);
  box((sx0 + sx1) / 2, slabY, (sz1 + uz1) / 2, sx1 - sx0, 0.18, uz1 - sz1, framing);

  const joistY = upperFFL - 0.21;
  for (let z = uz0 + 0.18; z < uz1 - 0.02; z += 0.31) {
    if (z >= sz0 && z <= sz1) {
      box((ux0 + sx0) / 2, joistY, z, sx0 - ux0, 0.12, 0.082, framing);
      box((sx1 + ux1) / 2, joistY, z, ux1 - sx1, 0.12, 0.082, framing);
    } else {
      box(0, joistY, z, ux1 - ux0 + 0.04, 0.12, 0.082, framing);
    }
  }
  for (const z of [uz0 + 0.05, uz1 - 0.05]) box(0, joistY, z, ux1 - ux0 + 0.09, 0.24, 0.22, framing);
  for (const x of [ux0 + 0.07, ux1 - 0.07]) box(x, joistY, (uz0 + uz1) / 2, 0.22, 0.24, uz1 - uz0 + 0.05, framing);
  for (const x of [sx0, sx1]) box(x, joistY + 0.01, (sz0 + sz1) / 2, 0.14, 0.22, sz1 - sz0 + 0.06, framing);
  for (const z of [sz0, sz1]) box((sx0 + sx1) / 2, joistY + 0.02, z, sx1 - sx0 + 0.08, 0.23, 0.13, framing);

  // Enclosed lower ceiling at y = lowerCeiling (3.28 m), stopping cleanly around the stair aperture.
  const lining = mat('#d6c6ad', { roughness: 0.90 });
  for (const [a, b, c, d] of [
    [lx0, sx0, lz0, lz1],
    [sx1, lx1, lz0, lz1],
    [sx0, sx1, lz0, sz0],
    [sx0, sx1, sz1, lz1],
  ]) {
    box((a + b) / 2, lowerCeiling + 0.02, (c + d) / 2, b - a, 0.04, d - c, lining);
  }

  // Timber posts on aligned grids.
  const post = (x, z, top, w = 0.175, foot = lowerFFL) => {
    box(x, (foot + top) / 2, z, w, top - foot, w, framing);
    box(x, foot + 0.081, z, w * 1.22, 0.161, w * 1.22, framing);
    box(x, top - 0.054, z, w * 1.25, 0.107, w * 1.25, framing);
    box(x, top - 0.18, z - w / 2 - 0.005, 0.032, 0.042, 0.016, honey);
  };
  const beamY = 2.77; // Bottom at 2.68 m -> 2.08 m clear headroom above 0.60 m deck.
  for (const x of verandaPostsX) for (const z of [verandaPostsZ[0], verandaPostsZ[4]]) post(x, z, beamY + 0.06);
  for (const x of [verandaPostsX[0], verandaPostsX[5]]) for (const z of verandaPostsZ.slice(1, -1)) post(x, z, beamY + 0.06);
  for (const x of mainPostsX) for (const z of mainPostsZ) post(x, z, Math.abs(x) > ux1 ? 3.31 : upperFFL - 0.21, 0.195);

  // Perimeter veranda beams & compact knee braces (>= 1.98 m clear height at post corners).
  for (const x of [verandaPostsX[0], verandaPostsX[5]]) box(x, beamY, midZ, 0.15, 0.18, depth - 0.08, framing);
  for (const z of [verandaPostsZ[0], verandaPostsZ[4]]) box(0, beamY, z, width - 0.08, 0.18, 0.15, framing);
  for (const z of [verandaPostsZ[0], verandaPostsZ[4]]) {
    for (let i = 0; i < verandaPostsX.length; i++) {
      const x = verandaPostsX[i];
      for (const d of [-1, 1]) {
        if ((i > 0 || d > 0) && (i < verandaPostsX.length - 1 || d < 0)) {
          bar(V(x, 2.55, z), V(x + 0.26 * d, 2.77, z), 0.082, 0.086, detailed);
        }
      }
    }
  }
  for (const x of [verandaPostsX[0], verandaPostsX[5]]) {
    for (let i = 0; i < verandaPostsZ.length; i++) {
      const z = verandaPostsZ[i];
      for (const d of [-1, 1]) {
        if ((i > 0 || d > 0) && (i < verandaPostsZ.length - 1 || d < 0)) {
          bar(V(x, 2.55, z), V(x, 2.77, z + 0.26 * d), 0.082, 0.086, detailed);
        }
      }
    }
  }

  // Malay layar lower roof: one continuous curved gable roof sweeping from front to rear,
  // with arched left and right gable ends. The portion inside the upper storey footprint is omitted.
  const layarMats = { V, box, bar, surface, roofing, boards, framing, detailed, honey, dark, ivory, seam, brass: layarBrass };
  const lowerGable = {
    axis: 'x',
    center: 4.00,
    halfSpan: 6.75,
    peakY: 5.20,
    baseY: 2.92,
    lift: 0.12,
    bottomY: 3.01,
    roofOffset: 1,
    finialHeight: 0.40,
    underside,
    skip: (x, z) => Math.abs(x) < 5.96 && z > 0.03 && z < 8.37,
  };
  buildLayar(layarMats, { ...lowerGable, face: 9.55, inward: -1, depth: 19.10, buildRoof: true, buildGable: true });
  buildLayar(layarMats, { ...lowerGable, face: -9.55, inward: 1, depth: 0.65, roofOffset: 4, buildRoof: false, buildGable: true });

  // Veranda perimeter timber balustrades.
  const edgeRail = (a, b) => {
    const l = a.distanceTo(b), n = Math.max(2, Math.floor(l / 0.115)), level = (p, y) => V(p.x, y, p.z);
    bar(level(a, 1.48), level(b, 1.48), 0.064, 0.074, detailed);
    bar(level(a, 0.74), level(b, 0.74), 0.060, 0.052, framing);
    for (let i = 1; i < n; i++) {
      const p = a.clone().lerp(b, i / n);
      box(p.x, 1.10, p.z, 0.025, 0.69, 0.026, detailed);
    }
  };
  function steps(x, start, top, direction, widthS, count = 4) {
    const h = top / count, g = 0.285;
    for (let i = 1; i < count; i++) {
      const z = start + direction * g * (i - 0.5);
      box(x, i * h - 0.032, z, widthS, 0.064, g + 0.026, boards[i + 2]);
      box(x, i * h - 0.083, z + direction * g * 0.40, widthS - 0.024, 0.118, 0.030, framing);
      box(x, i * h - 0.014, z - direction * g * 0.5, widthS - 0.009, 0.019, 0.034, honey);
    }
    const end = start + direction * g * count;
    for (const q of [x - widthS * 0.32, x + widthS * 0.32]) {
      bar(V(q, 0.048, start - 0.035 * direction), V(q, top - 0.07, end), 0.135, 0.172, framing);
    }
    for (const q of [x - widthS * 0.49, x + widthS * 0.49]) {
      const a = V(q, 0.998, start + direction * 0.121), b = V(q, top + 0.88, end);
      bar(a, b, 0.060, 0.066, detailed);
      for (let i = 0; i <= count; i++) {
        const p = a.clone().lerp(b, i / count), y = i * h;
        box(q, (p.y + y) / 2, p.z, i === 0 || i === count ? 0.095 : 0.032, p.y - y, 0.035, framing);
      }
    }
  }
  steps((frontStair[0] + frontStair[1]) / 2, frontStair[2], lowerFFL, 1, frontStair[1] - frontStair[0]);
  steps((rearStair[0] + rearStair[1]) / 2, rearStair[3], lowerFFL, -1, rearStair[1] - rearStair[0]);

  for (let i = 0; i < verandaPostsX.length - 1; i++) {
    const a = verandaPostsX[i] + 0.09, b = verandaPostsX[i + 1] - 0.09;
    if (a < frontStair[1] && b > frontStair[0]) {
      if (a < frontStair[0]) edgeRail(V(a, 0, verandaPostsZ[0]), V(frontStair[0], 0, verandaPostsZ[0]));
      if (b > frontStair[1]) edgeRail(V(frontStair[1], 0, verandaPostsZ[0]), V(b, 0, verandaPostsZ[0]));
    } else {
      edgeRail(V(a, 0, verandaPostsZ[0]), V(b, 0, verandaPostsZ[0]));
    }
  }
  for (const x of [verandaPostsX[0], verandaPostsX[5]]) {
    for (let i = 0; i < verandaPostsZ.length - 1; i++) {
      edgeRail(V(x, 0, verandaPostsZ[i] + 0.09), V(x, 0, verandaPostsZ[i + 1] - 0.09));
    }
  }
  for (let i = 0; i < verandaPostsX.length - 1; i++) {
    const a = verandaPostsX[i] + 0.09, b = verandaPostsX[i + 1] - 0.09;
    if (a < rearStair[1] && b > rearStair[0]) {
      if (a < rearStair[0]) edgeRail(V(a, 0, verandaPostsZ[4]), V(rearStair[0], 0, verandaPostsZ[4]));
      if (b > rearStair[1]) edgeRail(V(rearStair[1], 0, verandaPostsZ[4]), V(b, 0, verandaPostsZ[4]));
    } else {
      edgeRail(V(a, 0, verandaPostsZ[4]), V(b, 0, verandaPostsZ[4]));
    }
  }

  // Two-flight interior dogleg stair: lowerFFL (0.60) -> upperFFL (4.10), 20 rises of 175 mm.
  const rise = (upperFFL - lowerFFL) / 20;
  const tread = 0.238;
  const lowX = -1.07, highX = 0.07;
  const landingZ = sz1 - 0.90; // 3.55..4.45 m landing depth 0.90 m, 9 treads = 2.14 m (1.41..3.55)
  const startZ = landingZ - 9 * tread;
  function flight(x, r0, n, dir) {
    const zs = dir > 0 ? startZ : landingZ;
    for (let i = 1; i <= n; i++) {
      const z = zs + dir * (i - 0.5) * tread;
      const h = lowerFFL + (r0 + i) * rise;
      box(x, h - 0.032, z, 1.00, 0.064, tread + 0.016, boards[i % boards.length]);
      box(x, h - 0.050, z - dir * (tread * 0.45), 1.01, 0.028, 0.028, honey);
    }
    const end = zs + dir * n * tread, y0 = lowerFFL + r0 * rise, y1 = y0 + n * rise;
    for (const q of [x - 0.37, x + 0.37]) bar(V(q, y0 - 0.095, zs - dir * 0.03), V(q, y1 - 0.095, end), 0.088, 0.135, framing);
    for (const q of [x - 0.50, x + 0.50]) {
      const a = V(q, y0 + 0.98, zs), b = V(q, y1 + 0.98, end);
      bar(a, b, 0.052, 0.065, detailed);
      for (let i = 0; i <= n * 2; i++) {
        const p = a.clone().lerp(b, i / (n * 2));
        box(p.x, p.y - 0.42, p.z, 0.024, 0.84, 0.024, framing);
      }
    }
  }
  flight(lowX, 0, 9, 1);
  const midY = lowerFFL + 10 * rise;
  box((sx0 + sx1) / 2, midY - 0.055, (landingZ + sz1) / 2, sx1 - sx0, 0.11, sz1 - landingZ, boards[1]);
  box((sx0 + sx1) / 2, midY - 0.145, sz1 - 0.06, sx1 - sx0 + 0.04, 0.17, 0.14, framing);
  flight(highX, 10, 9, -1);

  // Warm veranda lanterns along the front & rear covered galleries.
  const light = mat('#f3d29b', { emissive: '#f5b96b', emissiveIntensity: 0.32 });
  for (const [x, z, y] of [[-5.30, -1.20, 2.66], [0, -1.20, 2.66], [5.30, -1.20, 2.66], [0, 9.20, 2.66]]) {
    box(x, y + 0.22, z, 0.018, 0.39, 0.018, framing);
    box(x, y, z, 0.20, 0.23, 0.20, light);
    for (const dx of [-0.108, 0.108]) for (const dz of [-0.108, 0.108]) box(x + dx, y, z + dz, 0.022, 0.29, 0.020, framing);
    for (const dy of [-0.145, 0.145]) box(x, y + dy, z, 0.245, 0.048, 0.245, detailed);
  }
}
