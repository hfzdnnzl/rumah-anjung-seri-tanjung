import * as THREE from 'three';
import {
  deck, lower, upper, balcony, stair, lowerFFL, lowerCeiling, upperFFL, upperCeiling,
  lowerOpenings, upperOpenings, lowerDoors, upperDoors, lowerRooms, upperRooms,
  frontStair, rearStair, verandaPostsX, verandaPostsZ
} from '../layout.mjs';

export function buildInteriorShell(scene, tk) {
  const { m, box, round, cyl, tube } = tk;
  const root = new THREE.Group(); root.name = 'Architectural shell'; scene.add(root);
  const lowerGroup = new THREE.Group(); lowerGroup.name = 'Lower architectural shell'; root.add(lowerGroup);
  const upperGroup = new THREE.Group(); upperGroup.name = 'Upper architectural shell'; root.add(upperGroup);

  const lowerFull = new THREE.Group(); lowerFull.name = 'Lower full walls'; lowerGroup.add(lowerFull);
  const lowerCut = new THREE.Group(); lowerCut.name = 'Lower cutaway bands'; lowerGroup.add(lowerCut);
  const upperFull = new THREE.Group(); upperFull.name = 'Upper full walls'; upperGroup.add(upperFull);
  const upperCut = new THREE.Group(); upperCut.name = 'Upper cutaway bands'; upperGroup.add(upperCut);
  const lowerFullDoors = new THREE.Group(), lowerCutDoors = new THREE.Group();
  const upperFullDoors = new THREE.Group(), upperCutDoors = new THREE.Group();
  lowerGroup.add(lowerFullDoors, lowerCutDoors);
  upperGroup.add(upperFullDoors, upperCutDoors);

  const [dx0, dx1, dz0, dz1] = deck;
  const [lx0, lx1, lz0, lz1] = lower;
  const [ux0, ux1, uz0, uz1] = upper;
  const [sx0, sx1, sz0, sz1] = stair;
  const [bx0, bx1, bz0, bz1] = balcony;

  // Ground plinth / deck & veranda railings.
  round('Raised timber plinth', 0, lowerFFL - 0.15, (dz0 + dz1) / 2, dx1 - dx0 + 0.14, 0.28, dz1 - dz0 + 0.14, 0.03, m.darkOak, 0, lowerGroup, true);
  box('Veranda timber deck', 0, lowerFFL - 0.012, (dz0 + dz1) / 2, dx1 - dx0, 0.024, dz1 - dz0, m.verandaDeck, 0, lowerGroup, false);
  box('Lower enclosed floor', 0, lowerFFL + 0.002, (lz0 + lz1) / 2, lx1 - lx0 - 0.08, 0.008, lz1 - lz0 - 0.08, m.merbauFloor, 0, lowerGroup, false);
  box('Lower wet floor · bath', (lowerRooms.bath[0] + lowerRooms.bath[1]) / 2, lowerFFL + 0.008, (lowerRooms.bath[2] + lowerRooms.bath[3]) / 2,
    lowerRooms.bath[1] - lowerRooms.bath[0] - 0.06, 0.010, lowerRooms.bath[3] - lowerRooms.bath[2] - 0.06, m.bathFloorSage, 0, lowerGroup, false);
  box('Lower wet floor · utility', (lowerRooms.utility[0] + lowerRooms.utility[1]) / 2, lowerFFL + 0.008, (lowerRooms.utility[2] + lowerRooms.utility[3]) / 2,
    lowerRooms.utility[1] - lowerRooms.utility[0] - 0.06, 0.010, lowerRooms.utility[3] - lowerRooms.utility[2] - 0.06, m.bathFloorTile, 0, lowerGroup, false);
  box('Kitchen porcelain floor', (lowerRooms.kitchen[0] + lowerRooms.kitchen[1]) / 2, lowerFFL + 0.008, (lowerRooms.kitchen[2] + lowerRooms.kitchen[3]) / 2,
    lowerRooms.kitchen[1] - lowerRooms.kitchen[0] - 0.06, 0.010, lowerRooms.kitchen[3] - lowerRooms.kitchen[2] - 0.06, m.kitchenTile, 0, lowerGroup, false);

  // Veranda posts (full height vs cutaway) & railings.
  const postCoords = [];
  for (const x of verandaPostsX) for (const z of [verandaPostsZ[0], verandaPostsZ[4]]) postCoords.push([x, z]);
  for (const x of [verandaPostsX[0], verandaPostsX[5]]) for (const z of verandaPostsZ.slice(1, -1)) postCoords.push([x, z]);
  for (const [x, z] of postCoords) {
    box('Veranda post', x, lowerFFL + 1.12, z, 0.16, 2.24, 0.16, m.darkOak, 0, lowerFull, true);
    box('Veranda post stub', x, lowerFFL + 0.45, z, 0.16, 0.90, 0.16, m.darkOak, 0, lowerCut, true);
  }
  const rail = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.floor(len / 0.12));
    tube('Veranda handrail', [x0, lowerFFL + 0.88, z0], [x1, lowerFFL + 0.88, z1], 0.032, m.oak, lowerGroup);
    tube('Veranda bottom rail', [x0, lowerFFL + 0.14, z0], [x1, lowerFFL + 0.14, z1], 0.026, m.darkOak, lowerGroup);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      box('Baluster', x0 + (x1 - x0) * t, lowerFFL + 0.51, z0 + (z1 - z0) * t, 0.024, 0.68, 0.024, m.oak, 0, lowerGroup, false);
    }
  };
  for (let i = 0; i < verandaPostsX.length - 1; i++) {
    const a = verandaPostsX[i] + 0.08, b = verandaPostsX[i + 1] - 0.08;
    if (a < frontStair[1] && b > frontStair[0]) {
      if (a < frontStair[0]) rail(a, verandaPostsZ[0], frontStair[0], verandaPostsZ[0]);
      if (b > frontStair[1]) rail(frontStair[1], verandaPostsZ[0], b, verandaPostsZ[0]);
    } else rail(a, verandaPostsZ[0], b, verandaPostsZ[0]);
  }
  for (const x of [verandaPostsX[0], verandaPostsX[5]]) {
    for (let i = 0; i < verandaPostsZ.length - 1; i++) rail(x, verandaPostsZ[i] + 0.08, x, verandaPostsZ[i + 1] - 0.08);
  }
  for (let i = 0; i < verandaPostsX.length - 1; i++) {
    const a = verandaPostsX[i] + 0.08, b = verandaPostsX[i + 1] - 0.08;
    if (a < rearStair[1] && b > rearStair[0]) {
      if (a < rearStair[0]) rail(a, verandaPostsZ[4], rearStair[0], verandaPostsZ[4]);
      if (b > rearStair[1]) rail(rearStair[1], verandaPostsZ[4], b, verandaPostsZ[4]);
    } else rail(a, verandaPostsZ[4], b, verandaPostsZ[4]);
  }

  // Front & rear entry stairs.
  for (const [x0, x1, z0, z1, dir] of [[...frontStair, 1], [...rearStair, -1]]) {
    const cx = (x0 + x1) / 2, w = x1 - x0, start = dir > 0 ? z0 : z1;
    for (let i = 1; i < 4; i++) {
      const z = start + dir * 0.285 * (i - 0.5);
      box('Entry tread', cx, i * 0.15 - 0.03, z, w, 0.06, 0.30, m.oak, 0, lowerGroup, true);
    }
  }

  // Upper floor deck & balcony deck (with stair aperture).
  for (const [a, b, c, d] of [
    [ux0, sx0, uz0, uz1], [sx1, ux1, uz0, uz1], [sx0, sx1, uz0, sz0], [sx0, sx1, sz1, uz1],
  ]) {
    box('Upper floor slab', (a + b) / 2, upperFFL - 0.07, (c + d) / 2, b - a, 0.14, d - c, m.darkOak, 0, upperGroup, true);
    box('Upper oak floor', (a + b) / 2, upperFFL + 0.003, (c + d) / 2, b - a - 0.02, 0.006, d - c - 0.02, m.oakFloor, 0, upperGroup, false);
  }
  for (const [id, r] of [['ensuite', upperRooms.ensuite], ['shared', upperRooms.shared]]) {
    box('Upper wet floor · ' + id, (r[0] + r[1]) / 2, upperFFL + 0.009, (r[2] + r[3]) / 2,
      r[1] - r[0] - 0.06, 0.010, r[3] - r[2] - 0.06, m.bathFloorTile, 0, upperGroup, false);
  }
  box('Balcony slab', (bx0 + bx1) / 2, upperFFL - 0.05, (bz0 + bz1) / 2, bx1 - bx0, 0.10, bz1 - bz0, m.verandaDeck, 0, upperGroup, true);
  const bGuard = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.floor(len / 0.10));
    tube('Balcony rail', [x0, upperFFL + 0.96, z0], [x1, upperFFL + 0.96, z1], 0.036, m.oak, upperGroup);
    tube('Balcony bottom', [x0, upperFFL + 0.10, z0], [x1, upperFFL + 0.10, z1], 0.024, m.darkOak, upperGroup);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      box('Balcony baluster', x0 + (x1 - x0) * t, upperFFL + 0.53, z0 + (z1 - z0) * t, 0.024, 0.80, 0.024, m.oak, 0, upperGroup, false);
    }
  };
  bGuard(bx0 + 0.07, bz0 + 0.07, bx1 - 0.07, bz0 + 0.07);
  bGuard(bx0 + 0.07, bz0 + 0.07, bx0 + 0.07, 0);
  bGuard(bx1 - 0.07, bz0 + 0.07, bx1 - 0.07, 0);
  for (const x of [bx0 + 0.07, bx1 - 0.07]) box('Balcony post', x, upperFFL + 1.08, bz0 + 0.07, 0.13, 2.16, 0.13, m.darkOak, 0, upperFull, true);

  // Interior dogleg timber stair (lowerFFL 0.60 -> upperFFL 4.10).
  const rise = (upperFFL - lowerFFL) / 20, tread = 0.238, landingZ = sz1 - 0.90, startZ = landingZ - 9 * tread;
  const flight = (x, r0, n, dir) => {
    const zs = dir > 0 ? startZ : landingZ;
    for (let i = 1; i <= n; i++) {
      const z = zs + dir * (i - 0.5) * tread, h = lowerFFL + (r0 + i) * rise;
      box('Stair tread', x, h - 0.03, z, 0.98, 0.056, tread + 0.015, m.oak, 0, lowerGroup, true);
    }
    const end = zs + dir * n * tread, y0 = lowerFFL + r0 * rise, y1 = y0 + n * rise;
    for (const q of [x - 0.36, x + 0.36]) tube('Stair stringer', [q, y0 - 0.09, zs], [q, y1 - 0.09, end], 0.05, m.darkOak, lowerGroup);
    for (const q of [x - 0.48, x + 0.48]) {
      tube('Stair handrail', [q, y0 + 0.94, zs], [q, y1 + 0.94, end], 0.028, m.oak, lowerGroup);
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        box('Stair baluster', q, y0 + 0.49 + (y1 - y0) * t, zs + (end - zs) * t, 0.022, 0.86, 0.022, m.darkOak, 0, lowerGroup, false);
      }
    }
  };
  flight(-1.07, 0, 9, 1);
  box('Stair mid landing', (sx0 + sx1) / 2, lowerFFL + 10 * rise - 0.05, (landingZ + sz1) / 2, sx1 - sx0, 0.10, sz1 - landingZ, m.oak, 0, lowerGroup, true);
  flight(0.07, 10, 9, -1);
  // Upper stairwell guardrails around aperture (open along south exit).
  const uGuard = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.floor(len / 0.11));
    tube('Well handrail', [x0, upperFFL + 0.98, z0], [x1, upperFFL + 0.98, z1], 0.032, m.oak, upperGroup);
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = i === 0 || i === n;
      box('Well baluster', x0 + (x1 - x0) * t, upperFFL + 0.49, z0 + (z1 - z0) * t, p ? 0.065 : 0.024, 0.98, p ? 0.065 : 0.024, p ? m.oak : m.paleOak, 0, upperGroup, false);
    }
  };
  uGuard(sx1 - 0.04, sz0 + 0.04, sx1 - 0.04, sz1 - 0.04);
  uGuard(sx0 + 0.04, sz1 - 0.04, sx1 - 0.04, sz1 - 0.04);
  uGuard(sx0 + 0.04, sz0 + 0.04, -0.50, sz0 + 0.04);

  // Shared wall + opening + animated door builder for both levels.
  const doors = [];
  function buildLevelWalls(bounds, ffl, ceilY, openings, partSpecs, doorSpecs, fullG, cutG, fullDG, cutDG) {
    const [x0, x1, z0, z1] = bounds;
    const wallH = ceilY - ffl;
    const cutH = 0.42;
    const thick = 0.12;

    const solid = (dest, name, axis, fixed, a, b, y0, y1, mat, th = thick) => {
      if (b - a < 0.004 || y1 - y0 < 0.004) return;
      if (axis === 'x') box(name, (a + b) / 2, (y0 + y1) / 2, fixed, b - a, y1 - y0, th, mat, 0, dest, true);
      else box(name, fixed, (y0 + y1) / 2, (a + b) / 2, th, y1 - y0, b - a, mat, 0, dest, true);
    };

    // Exterior perimeter walls with windows & exterior doors.
    const sides = [
      ['S', 'x', z0, x0, x1, 1],
      ['N', 'x', z1, x0, x1, -1],
      ['W', 'z', x0, z0, z1, 1],
      ['E', 'z', x1, z0, z1, -1],
    ];
    for (const [key, axis, fixed, sStart, sEnd, outDir] of sides) {
      const aps = [...openings[key]].sort((a, b) => a[0] - b[0]);
      let cur = sStart;
      for (const [a, b, kind] of aps) {
        solid(fullG, 'Exterior wall', axis, fixed, cur, a, ffl, ceilY, m.plaster);
        solid(fullG, 'Exterior timber cladding', axis, fixed - outDir * 0.068, cur, a, ffl, ceilY, m.darkOak, 0.025);
        solid(cutG, 'Cutaway exterior wall', axis, fixed, cur, a, ffl, ffl + cutH, m.cutCap);
        if (kind === 'door') {
          solid(fullG, 'Door lintel', axis, fixed, a, b, ffl + 2.20, ceilY, m.plaster);
          solid(cutG, 'Threshold', axis, fixed, a, b, ffl, ffl + 0.02, m.oak);
        } else {
          const sill = kind === 'vent' ? ffl + 1.50 : ffl + 0.86;
          const head = ffl + 2.23;
          solid(fullG, 'Window sill wall', axis, fixed, a, b, ffl, sill, m.plaster);
          solid(fullG, 'Window lintel', axis, fixed, a, b, head, ceilY, m.plaster);
          solid(fullG, 'Window timber outer', axis, fixed - outDir * 0.068, a, b, ffl, sill, m.darkOak, 0.025);
          solid(fullG, 'Window timber top', axis, fixed - outDir * 0.068, a, b, head, ceilY, m.darkOak, 0.025);
          // Timber window mullions & daylight glass.
          solid(fullG, 'Window frame top', axis, fixed, a, b, head - 0.04, head, m.oak, 0.14);
          solid(fullG, 'Window frame bot', axis, fixed, a, b, sill, sill + 0.04, m.oak, 0.14);
          for (const u of [a + 0.02, (a + b) / 2, b - 0.02]) solid(fullG, 'Window stile', axis, fixed, u - 0.02, u + 0.02, sill, head, m.oak, 0.14);
          solid(fullG, 'Window glass', axis, fixed, a + 0.03, b - 0.03, sill + 0.03, head - 0.03, kind === 'vent' ? m.privacyGlass : m.glass, 0.012);
          const nLouv = Math.max(4, Math.round((head - sill - 0.14) / 0.14));
          for (let li = 0; li < nLouv; li++) {
            const ly = sill + 0.09 + li * ((head - sill - 0.18) / Math.max(1, nLouv - 1));
            solid(fullG, 'Shutter louver', axis, fixed - outDir * 0.052, a + 0.03, b - 0.03, ly - 0.011, ly + 0.011, m.oak, 0.050);
          }
          // Low cutaway reveal.
          solid(cutG, 'Cutaway window reveal', axis, fixed, a, b, ffl, ffl + 0.14, m.cutCap);
          solid(cutG, 'Cutaway window sill', axis, fixed, a, b, ffl + 0.14, ffl + 0.18, m.oak);
        }
        cur = b;
      }
      solid(fullG, 'Exterior wall', axis, fixed, cur, sEnd, ffl, ceilY, m.plaster);
      solid(fullG, 'Exterior timber cladding', axis, fixed - outDir * 0.068, cur, sEnd, ffl, ceilY, m.darkOak, 0.025);
      solid(cutG, 'Cutaway exterior wall', axis, fixed, cur, sEnd, ffl, ffl + cutH, m.cutCap);
    }

    // Internal partitions + doorway openings.
    for (const [axis, fixed, sStart, sEnd, doorList] of partSpecs) {
      const sorted = [...doorList].sort((u, v) => u[0] - v[0]);
      let cur = sStart;
      for (const [a, b] of sorted) {
        solid(fullG, 'Partition', axis, fixed, cur, a, ffl, ceilY, m.plaster, 0.105);
        solid(cutG, 'Cutaway partition', axis, fixed, cur, a, ffl, ffl + cutH, m.cutCap, 0.105);
        solid(fullG, 'Partition lintel', axis, fixed, a, b, ffl + 2.13, ceilY, m.plaster, 0.105);
        for (const f of [-1, 1]) solid(fullG, 'Skirting', axis, fixed + f * 0.056, cur, a, ffl + 0.005, ffl + 0.10, m.oak, 0.015);
        cur = b;
      }
      solid(fullG, 'Partition', axis, fixed, cur, sEnd, ffl, ceilY, m.plaster, 0.105);
      solid(cutG, 'Cutaway partition', axis, fixed, cur, sEnd, ffl, ffl + cutH, m.cutCap, 0.105);
      for (const f of [-1, 1]) solid(fullG, 'Skirting', axis, fixed + f * 0.056, cur, sEnd, ffl + 0.005, ffl + 0.10, m.oak, 0.015);
    }

    // Hinged door leaves + cutaway swing arcs.
    for (const { axis, fixed, span: [a, b], hinge, swingDir, double = false } of doorSpecs) {
      const leaves = double ? [[a, (a + b) / 2, 'left'], [(a + b) / 2, b, 'right']] : [[a, b, hinge]];
      // Frame jambs & head.
      for (const u of [a, b]) solid(fullG, 'Door jamb', axis, fixed, u - 0.025, u + 0.025, ffl, ffl + 2.14, m.oak, 0.14);
      solid(fullG, 'Door head', axis, fixed, a - 0.03, b + 0.03, ffl + 2.12, ffl + 2.18, m.oak, 0.14);

      for (const [la, lb, hSide] of leaves) {
        const w = lb - la - 0.04;
        const hx = axis === 'x' ? (hSide === 'left' ? la + 0.02 : lb - 0.02) : fixed;
        const hz = axis === 'x' ? fixed : (hSide === 'left' ? la + 0.02 : lb - 0.02);
        const dirSign = hSide === 'left' ? 1 : -1;
        // Closed vector in XZ plane: (dx, dz)
        const closedAngle = axis === 'x' ? (dirSign > 0 ? 0 : Math.PI) : (dirSign > 0 ? Math.PI / 2 : -Math.PI / 2);
        // Open angle rotates +/- 82 deg toward swingDir (+1 = +Z or +X, -1 = -Z or -X)
        const openSign = axis === 'x' ? (dirSign * swingDir > 0 ? 1 : -1) : (dirSign * swingDir > 0 ? -1 : 1);
        const delta = openSign * (Math.PI * 0.45);

        const fg = new THREE.Group(), cg = new THREE.Group();
        fg.position.set(hx, ffl, hz); cg.position.set(hx, ffl, hz);
        fullDG.add(fg); cutDG.add(cg);
        // Leaf extends along +X in local space before rotation.y = -angle.
        round('Door leaf', w / 2, 1.05, 0, w, 2.08, 0.042, 0.008, m.oak, 0, fg, true);
        for (const fy of [0.44, 1.54]) box('Cane insert', w / 2, fy, 0, w - 0.14, fy < 1 ? 0.54 : 0.72, 0.048, m.cane, 0, fg, false);
        for (const side of [-1, 1]) cyl('Lever', w - 0.09, 1.00, side * 0.032, 0.014, 0.014, 0.04, m.brass, fg, false);
        box('Cutaway door leaf', w / 2, 0.21, 0, w, 0.40, 0.038, m.oak, 0, cg, false);

        // Floor swing arc in cutaway mode.
        const pts = [];
        for (let i = 0; i <= 20; i++) {
          const ang = closedAngle + delta * (i / 20);
          pts.push(new THREE.Vector3(hx + w * Math.cos(ang), ffl + 0.015, hz + w * Math.sin(ang)));
        }
        const arc = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineDashedMaterial({ color: '#7a6149', dashSize: 0.06, gapSize: 0.04, transparent: true, opacity: 0.75 })
        );
        arc.computeLineDistances();
        cutDG.add(arc);
        doors.push({ fg, cg, closedAngle, delta });
      }
    }
  }

  // Lower partitions & doors.
  buildLevelWalls(
    lower, lowerFFL, lowerCeiling, lowerOpenings,
    [
      ['z', -2.20, 0.00, 4.45, [lowerDoors.dining]],
      ['z', 2.05, 0.00, 4.45, [lowerDoors.living]],
      ['x', 4.45, -7.30, 5.10, [lowerDoors.study, lowerDoors.kitchen, lowerDoors.utility, lowerDoors.guest]],
      ['z', -4.35, 4.45, 8.40, []],
      ['z', -0.60, 4.45, 8.40, []],
      ['z', 2.05, 4.45, 8.40, []],
      ['z', 5.10, 4.45, 8.40, []],
      ['x', 5.95, -0.60, 2.05, [lowerDoors.bath]],
    ],
    [
      { axis: 'x', fixed: 0.00, span: [-0.75, 0.75], hinge: 'left', swingDir: 1, double: true },
      { axis: 'x', fixed: 8.40, span: [5.45, 6.45], hinge: 'left', swingDir: -1 },
      { axis: 'z', fixed: -2.20, span: lowerDoors.dining, hinge: 'left', swingDir: -1 },
      { axis: 'z', fixed: 2.05, span: lowerDoors.living, hinge: 'left', swingDir: 1 },
      { axis: 'x', fixed: 4.45, span: lowerDoors.study, hinge: 'left', swingDir: 1 },
      { axis: 'x', fixed: 4.45, span: lowerDoors.kitchen, hinge: 'right', swingDir: 1 },
      { axis: 'x', fixed: 4.45, span: lowerDoors.utility, hinge: 'right', swingDir: 1 },
      { axis: 'x', fixed: 4.45, span: lowerDoors.guest, hinge: 'left', swingDir: 1 },
      { axis: 'x', fixed: 5.95, span: lowerDoors.bath, hinge: 'left', swingDir: 1 },
    ],
    lowerFull, lowerCut, lowerFullDoors, lowerCutDoors
  );

  // Upper partitions & doors.
  buildLevelWalls(
    upper, upperFFL, upperCeiling, upperOpenings,
    [
      ['z', -1.60, 0.00, 5.10, [upperDoors.primary]],
      ['x', 5.10, -6.00, -0.35, [upperDoors.ensuite, upperDoors.br3]],
      ['z', -3.50, 5.10, 8.40, []],
      ['z', -0.35, 5.10, 8.40, []],
      ['x', 5.20, -0.35, 2.05, [upperDoors.shared]],
      ['z', 2.05, 0.00, 8.40, [upperDoors.br2, upperDoors.br4]],
      ['x', 4.25, 2.05, 6.00, []],
    ],
    [
      { axis: 'x', fixed: 0.00, span: [-0.70, 0.70], hinge: 'left', swingDir: 1, double: true },
      { axis: 'z', fixed: -1.60, span: upperDoors.primary, hinge: 'right', swingDir: -1 },
      { axis: 'x', fixed: 5.10, span: upperDoors.ensuite, hinge: 'left', swingDir: 1 },
      { axis: 'x', fixed: 5.10, span: upperDoors.br3, hinge: 'right', swingDir: 1 },
      { axis: 'x', fixed: 5.20, span: upperDoors.shared, hinge: 'left', swingDir: 1 },
      { axis: 'z', fixed: 2.05, span: upperDoors.br2, hinge: 'right', swingDir: 1 },
      { axis: 'z', fixed: 2.05, span: upperDoors.br4, hinge: 'left', swingDir: 1 },
    ],
    upperFull, upperCut, upperFullDoors, upperCutDoors
  );

  function setMode({ wallMode = 'cutaway', level = 'both' }) {
    const isFull = wallMode === 'full';
    lowerGroup.visible = level === 'both' || level === 'lower';
    upperGroup.visible = level === 'both' || level === 'upper';
    lowerFull.visible = lowerFullDoors.visible = isFull;
    lowerCut.visible = lowerCutDoors.visible = !isFull;
    upperFull.visible = upperFullDoors.visible = isFull;
    upperCut.visible = upperCutDoors.visible = !isFull;
  }

  function setDoorOpen(fraction) {
    for (const { fg, cg, closedAngle, delta } of doors) {
      fg.rotation.y = cg.rotation.y = -(closedAngle + delta * fraction);
    }
  }

  setDoorOpen(0.88);
  setMode({ wallMode: 'cutaway', level: 'both' });

  // Downward-facing ceilings (invisible from above in cutaway/exhibit, solid in Walk/Full-height).
  const ceilingPlane = (name, x0, x1, z0, z1, y, dest) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), m.eggshell);
    p.name = name; p.rotation.x = Math.PI / 2;
    p.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    p.receiveShadow = true; dest.add(p);
  };
  for (const [a, b, c, d] of [[lx0, sx0, lz0, lz1], [sx1, lx1, lz0, lz1], [sx0, sx1, lz0, sz0], [sx0, sx1, sz1, lz1]]) {
    ceilingPlane('Lower ceiling', a, b, c, d, lowerCeiling, lowerFull);
  }
  ceilingPlane('Upper ceiling', ux0, ux1, uz0, uz1, upperCeiling, upperFull);
  box('Balcony canopy roof', 0, upperCeiling - 0.15, (bz0 - 0.30) / 2, bx1 - bx0 + 0.50, 0.08, 2.05, m.darkOak, 0, upperFull, true);

  return { root, lowerGroup, upperGroup, setMode, setDoorOpen };
}

// Builds an unobstructed 2-cutaway-wall exhibit plinth for any individual room (still-house-japandi pattern).
export function buildRoomExhibit(tk, furnitureRoot, { bounds, ffl, ceilY, elevated = [], wet = false, doors = [], openings = [] }) {
  const { m, box, round } = tk;
  const group = new THREE.Group(); group.name = 'Room Exhibit';
  const [x0, x1, z0, z1] = bounds;
  const w = x1 - x0, d = z1 - z0, t = 0.14;
  const floorMat = wet === 'sage' ? m.bathFloorSage : wet === 'tile' ? m.bathFloorTile : wet === 'kitchen' ? m.kitchenTile : (ffl > 2 ? m.oakFloor : m.merbauFloor);
  round('Exhibit plinth', (x0 + x1) / 2, ffl - 0.11, (z0 + z1) / 2, w + 2 * t, 0.20, d + 2 * t, 0.025, m.darkOak, 0, group, true);
  box('Exhibit floor', (x0 + x1) / 2, ffl + 0.004, (z0 + z1) / 2, w, 0.008, d, floorMat, 0, group, false);

  const edges = [
    ['N', 'x', z1 + t / 2, x0 - t, x1 + t],
    ['S', 'x', z0 - t / 2, x0 - t, x1 + t],
    ['W', 'z', x0 - t / 2, z0, z1],
    ['E', 'z', x1 + t / 2, z0, z1],
  ];
  for (const [edge, axis, fixed, start, end] of edges) {
    const high = elevated.includes(edge);
    const top = high ? ceilY : ffl + 0.24;
    const wallMat = high ? m.plaster : m.cutCap;
    const ops = [
      ...doors.filter(o => o.edge === edge).map(o => ({ lo: o.span[0], hi: o.span[1], kind: 'door' })),
      ...openings.filter(o => o.edge === edge).map(o => ({ lo: o.span[0], hi: o.span[1], kind: o.kind })),
    ].sort((a, b) => a.lo - b.lo);

    const seg = (a, b, y0, y1, mat, th = t) => {
      if (b - a < 0.004 || y1 - y0 < 0.004) return;
      if (axis === 'x') box('Exhibit wall', (a + b) / 2, (y0 + y1) / 2, fixed, b - a, y1 - y0, th, mat, 0, group, true);
      else box('Exhibit wall', fixed, (y0 + y1) / 2, (a + b) / 2, th, y1 - y0, b - a, mat, 0, group, true);
    };
    let cur = start;
    for (const op of ops) {
      seg(cur, op.lo, ffl, top, wallMat);
      if (op.kind === 'door') {
        if (high) seg(op.lo, op.hi, ffl + 2.15, top, wallMat);
        seg(op.lo, op.hi, ffl, ffl + 0.015, m.oak);
      } else if (high) {
        const sill = op.kind === 'vent' ? ffl + 1.50 : ffl + 0.86, head = ffl + 2.23;
        seg(op.lo, op.hi, ffl, sill, wallMat);
        seg(op.lo, op.hi, head, top, wallMat);
        seg(op.lo, op.hi, sill, sill + 0.04, m.oak);
        seg(op.lo, op.hi, head - 0.04, head, m.oak);
        seg(op.lo + 0.02, op.hi - 0.02, sill + 0.03, head - 0.03, op.kind === 'vent' ? m.privacyGlass : m.glass, 0.014);
      } else {
        seg(op.lo, op.hi, ffl, ffl + 0.12, m.oak);
      }
      cur = op.hi;
    }
    seg(cur, end, ffl, top, wallMat);
  }

  // Clone meshes from furnitureRoot whose world bounding-box centers fall inside bounds.
  furnitureRoot.updateWorldMatrix(true, true);
  const bb = new THREE.Box3(), ctr = new THREE.Vector3();
  furnitureRoot.traverse(o => {
    if (!o.isMesh) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getCenter(ctr);
    if (ctr.x < x0 - 0.05 || ctr.x > x1 + 0.05 || ctr.z < z0 - 0.05 || ctr.z > z1 + 0.05 || ctr.y < ffl - 0.15 || ctr.y > ceilY + 0.15) return;
    const clone = o.clone(false);
    o.matrixWorld.decompose(clone.position, clone.quaternion, clone.scale);
    group.add(clone);
  });
  return group;
}

