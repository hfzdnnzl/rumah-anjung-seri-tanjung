// Roofs, gables, finials and exposed roof structure.
import * as THREE from 'three';
import { roofSlab, roofQuad } from './kit.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

function normalY(a0, a1, b0) {
  const u = a1.clone().sub(a0), v = b0.clone().sub(a0);
  return u.cross(v).y;
}

// Add a roof slab, ensuring the top surface faces upward.
function addSlab(kit, group, mat, a0, a1, b0, b1, t = 0.12) {
  if (normalY(a0, a1, b0) < 0) {
    const ta = a0.clone(); a0 = a1.clone(); a1 = ta;
    const tb = b0.clone(); b0 = b1.clone(); b1 = tb;
  }
  const g = roofSlab(a0, a1, b0, b1, t);
  kit.batch.add(group, mat, g);
}

function addSoffit(kit, group, mat, a0, a1, b0, b1) {
  // wood underside, offset slightly below the roof slab
  const d = V3(0, -0.17, 0);
  let A0 = a0.clone().add(d), A1 = a1.clone().add(d), B0 = b0.clone().add(d), B1 = b1.clone().add(d);
  // orient downward
  if (normalY(A0, A1, B0) > 0) { const t = A0.clone(); A0 = A1.clone(); A1 = t; const s = B0.clone(); B0 = B1.clone(); B1 = s; }
  const g = roofQuad(A0, A1, B0, B1, 1);
  kit.batch.add(group, mat, g);
}

function addFinial(kit, M, group, x, y, z, s = 1, big = false) {
  // dark timber collar + brass flame finial
  kit.cyl(group, M.woodDark, x, y + 0.02 * s, z, 0.15 * s, 0.22 * s, 0.16 * s, { seg: 12 });
  kit.cyl(group, M.goldAged, x, y + 0.11 * s, z, 0.19 * s, 0.21 * s, 0.045 * s, { seg: 16 });
  const pts = [
    [0.10, 0.0], [0.16, 0.035], [0.17, 0.1], [0.12, 0.2], [0.075, 0.3], [0.075, 0.38],
    [0.115, 0.5], [0.155, 0.64], [0.15, 0.8], [0.115, 0.94], [0.07, 1.06], [0.032, 1.18], [0.01, 1.3], [0.0, 1.42]
  ];
  kit.lathe(group, M.gold, pts, x, y + 0.1 * s, z, { seg: 24, scale: [s, s, s] });
  if (big) {
    kit.sphere(group, M.gold, x, y + 0.68 * s, z, 0.055 * s, { seg: 12 });
    // small side horns / crown points
    for (const sx of [-1, 1]) {
      kit.lathe(group, M.gold, [[0.0, 0.0], [0.035, 0.06], [0.028, 0.16], [0.0, 0.28]], x + sx * 0.17 * s, y + 0.42 * s, z, { seg: 10, rot: [0, 0, -sx * 0.55], scale: [s, s, s] });
    }
  }
}

function triGeom(p0, p1, p2) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z
  ]), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0.5, 1]), 2));
  g.setIndex([0, 1, 2]);
  g.computeVertexNormals();
  return g;
}

function addZScreen(kit, M, group, { cx, z, out, baseY, peakY, halfW, depthMat = M.woodDark, ornamentMat = M.gableOrnament, big = false }) {
  // dark board triangle in x-y at z
  const shape = new THREE.Shape();
  const b = baseY - 0.08, p = peakY - 0.06;
  shape.moveTo(cx - halfW, b); shape.lineTo(cx + halfW, b); shape.lineTo(cx, p); shape.closePath();
  kit.shape(group, depthMat, shape, 0.09, [0, 0, z], [0, 0, 0]);
  // ornament overlay
  const zz = z + out * 0.055;
  const g = triGeom(V3(cx - halfW, b, zz), V3(cx + halfW, b, zz), V3(cx, p, zz));
  kit.batch.add(group, ornamentMat, g);
  // gold medallion relief at the ornament's sunburst position
  const my = baseY + (1 - 330 / 640) * (peakY - baseY);
  const r = big ? 0.36 : 0.2;
  kit.torus(group, M.goldAged, cx, my, z + out * 0.11, r, big ? 0.038 : 0.026, { seg2: 28 });
  kit.cyl(group, M.goldAged, cx, my, z + out * 0.1, r * 0.28, r * 0.28, 0.04, { rot: [Math.PI / 2, 0, 0], seg: 16 });
  // vents near base
  for (const dx of [-0.22, 0, 0.22]) {
    kit.box(group, M.blackMetal, cx + dx * halfW * 1.5, b + 0.17, z + out * 0.06, 0.13, 0.12, 0.04);
    for (let i = 0; i < 3; i++) kit.box(group, M.woodMid, cx + dx * halfW * 1.5, b + 0.13 + i * 0.04, z + out * 0.085, 0.16, 0.018, 0.025);
  }
  // bargeboards along gable slopes
  const A = V3(cx - halfW - 0.02, baseY - 0.03, z);
  const P = V3(cx, peakY + 0.03, z);
  const B = V3(cx + halfW + 0.02, baseY - 0.03, z);
  kit.beam(group, M.woodDark, A, P, 0.13, 0.28);
  kit.beam(group, M.woodDark, P, B, 0.13, 0.28);
  kit.beam(group, M.goldAged, A.clone().setZ(z + out * 0.075), P.clone().setZ(z + out * 0.075), 0.035, 0.035);
  kit.beam(group, M.goldAged, P.clone().setZ(z + out * 0.075), B.clone().setZ(z + out * 0.075), 0.035, 0.035);
  // eave drop pendants
  for (const s of [-1, 1]) {
    const ex = cx + s * (halfW + 0.02);
    kit.lathe(group, M.woodDark, [[0.06, 0], [0.11, 0.05], [0.1, 0.14], [0.055, 0.22], [0.085, 0.32], [0.06, 0.42], [0.012, 0.5], [0, 0.56]], ex, baseY - 0.6, z, { seg: 12, scale: [1, 1, 1] });
    kit.sphere(group, M.goldAged, ex, baseY - 0.63, z, 0.045, { seg: 10 });
  }
  // peak finial
  addFinial(kit, M, group, cx, peakY - 0.02, z, big ? 1.35 : 0.98, big);
}

function addXScreen(kit, M, group, { x, out, cz, baseY, peakY, halfW, big = false }) {
  const shape = new THREE.Shape();
  const b = baseY - 0.08, p = peakY - 0.06;
  shape.moveTo(cz - halfW, b); shape.lineTo(cz + halfW, b); shape.lineTo(cz, p); shape.closePath();
  kit.shape(group, M.woodDark, shape, 0.09, [x, 0, 0], [0, -Math.PI / 2, 0]);
  const xx = x + out * 0.055;
  const g = triGeom(V3(xx, b, cz - halfW), V3(xx, b, cz + halfW), V3(xx, p, cz));
  kit.batch.add(group, M.gableOrnament, g);
  const my = baseY + (1 - 330 / 640) * (peakY - baseY);
  const r = big ? 0.3 : 0.23;
  kit.torus(group, M.goldAged, x + out * 0.1, my, cz, r, 0.03, { rot: [0, Math.PI / 2, 0], seg2: 26 });
  kit.cyl(group, M.goldAged, x + out * 0.1, my, cz, r * 0.28, r * 0.28, 0.04, { rot: [0, 0, Math.PI / 2], seg: 16 });
  // bargeboards on gable roof end
  for (const s of [-1, 1]) {
    const A = V3(x, baseY - 0.03, cz + s * (halfW + 0.03));
    const P = V3(x, peakY + 0.03, cz);
    kit.beam(group, M.woodDark, A, P, 0.13, 0.28);
    kit.beam(group, M.goldAged, A.clone().setX(x + out * 0.075), P.clone().setX(x + out * 0.075), 0.035, 0.035);
    const ex = cz + s * (halfW + 0.03);
    kit.lathe(group, M.woodDark, [[0.06, 0], [0.11, 0.05], [0.1, 0.14], [0.055, 0.22], [0.085, 0.32], [0.06, 0.42], [0.012, 0.5], [0, 0.56]], x, baseY - 0.6, ex, { seg: 12 });
    kit.sphere(group, M.goldAged, x, baseY - 0.63, ex, 0.045, { seg: 10 });
  }
  addFinial(kit, M, group, x, peakY - 0.02, cz, big ? 1.2 : 1.0, big);
}

export function buildRoofs(kit, M) {
  const RG = 'roofs', RS = 'roofStructure';

  // ================= MAIN ROOF =================
  // ridge x -7.2..7.2 at z=6.0, y=13.2; eaves z=-1.8 / 13.8 at y=7.2
  const mainRidgeL = V3(-7.2, 13.2, 6.0), mainRidgeR = V3(7.2, 13.2, 6.0);
  const mainEaveFL = V3(-7.2, 7.2, -1.8), mainEaveFR = V3(7.2, 7.2, -1.8);
  const mainEaveBL = V3(-7.2, 7.2, 13.8), mainEaveBR = V3(7.2, 7.2, 13.8);
  addSlab(kit, RG, M.roof, mainEaveFL, mainEaveFR, mainRidgeL, mainRidgeR, 0.14);
  addSlab(kit, RG, M.roof, mainEaveBL, mainEaveBR, mainRidgeL, mainRidgeR, 0.14);
  addSoffit(kit, RS, M.soffit, mainEaveFL, mainEaveFR, mainRidgeL, mainRidgeR);
  addSoffit(kit, RS, M.soffit, mainEaveBL, mainEaveBR, mainRidgeL, mainRidgeR);
  // ridge cap
  kit.boxBounds(RG, M.roofRidge, -7.28, 7.28, 13.17, 13.4, 5.8, 6.2);
  kit.boxBounds(RG, M.goldAged, -7.2, 7.2, 13.39, 13.44, 5.96, 6.04);
  for (let x = -6.3; x <= 6.3; x += 1.4) kit.sphere(RG, M.goldAged, x, 13.47, 6.0, 0.065, { seg: 10 });
  addFinial(kit, M, RG, -7.06, 13.35, 6.0, 1.12, true);
  addFinial(kit, M, RG, 7.06, 13.35, 6.0, 1.12, true);
  // main eave fascias + rafter tails
  for (const [z, out] of [[-1.86, -1], [13.86, 1]]) {
    kit.boxBounds(RG, M.woodDark, -7.22, 7.22, 7.05, 7.28, z - 0.07, z + 0.07);
    kit.boxBounds(RG, M.goldAged, -7.12, 7.12, 7.11, 7.145, z + out * 0.07, z + out * 0.09);
    for (let x = -6.9; x <= 6.9; x += 0.6) {
      kit.beam(RS, M.woodDark, V3(x, 6.97, z + out * 0.02), V3(x, 7.58, z - out * 0.95), 0.075, 0.13);
    }
  }
  // main gable walls at x=±5.4 (z-y plane) up to the roof
  const mainGableShape = new THREE.Shape();
  mainGableShape.moveTo(0, 7.05); mainGableShape.lineTo(0, 8.42); mainGableShape.lineTo(6.0, 12.98); mainGableShape.lineTo(12, 8.42); mainGableShape.lineTo(12, 7.05); mainGableShape.closePath();
  for (const s of [-1, 1]) {
    kit.shape(RG, M.woodWall, mainGableShape, 0.22, [s * 5.4, 0, 0], [0, -Math.PI / 2, 0]);
    // louvre slats in the gable above the wing roofs (below ornament base)
    for (let i = 0; i < 5; i++) {
      const y = 9.55 + i * 0.16;
      kit.box(RG, M.blackMetal, s * 5.55, y, 3.4, 0.05, 0.08, 1.1);
      kit.box(RG, M.blackMetal, s * 5.55, y, 8.6, 0.05, 0.08, 1.1);
    }
    addXScreen(kit, M, RG, { x: s * 5.56, out: s, cz: 6.0, baseY: 9.82, peakY: 12.92, halfW: 3.3, big: true });
    // matched ornament on the inner face so the gable reads richly from the front & rear too
    {
      const xi = s * 5.27, outIn = -s;
      const bY = 9.78, pY = 12.86, hw = 3.24;
      const gg = triGeom(V3(xi, bY, 6.0 - hw), V3(xi, bY, 6.0 + hw), V3(xi, pY, 6.0));
      kit.batch.add(RG, M.gableOrnament, gg);
      const my = bY + (1 - 330 / 640) * (pY - bY);
      kit.torus(RG, M.goldAged, xi + outIn * 0.05, my, 6.0, 0.28, 0.028, { rot: [0, Math.PI / 2, 0], seg2: 26 });
      kit.cyl(RG, M.goldAged, xi + outIn * 0.05, my, 6.0, 0.08, 0.08, 0.035, { rot: [0, 0, Math.PI / 2], seg: 16 });
    }
  }
  // carved gable ornament on the front of the main roof? The porch gable is the hero in front; main gable ends are on the sides.

  // ================= WING ROOFS (cross gables) =================
  // left wing: ridge x=-8.45 y=9.8, z -2.8..14.8; eaves x=-11.9 and -5.0, y=6.95
  // right wing mirror.
  for (const s of [-1, 1]) {
    const ridgeX = s * 8.45, eaveOuterX = s * 11.9, eaveInnerX = s * 5.4;
    const ridgeA = V3(ridgeX, 9.8, -2.8), ridgeB = V3(ridgeX, 9.8, 14.8);
    // outer slope
    const eoA = V3(eaveOuterX, 6.95, -2.8), eoB = V3(eaveOuterX, 6.95, 14.8);
    addSlab(kit, RG, M.roof, eoA, eoB, ridgeA, ridgeB, 0.13);
    addSoffit(kit, RS, M.soffit, eoA, eoB, ridgeA, ridgeB);
    // inner slope
    const eiA = V3(eaveInnerX, 6.95, -2.8), eiB = V3(eaveInnerX, 6.95, 14.8);
    addSlab(kit, RG, M.roof, eiA, eiB, ridgeA, ridgeB, 0.13);
    addSoffit(kit, RS, M.soffit, eiA, eiB, ridgeA, ridgeB);
    // ridge cap
    kit.boxBounds(RG, M.roofRidge, ridgeX - 0.17, ridgeX + 0.17, 9.78, 10.0, -2.86, 14.86);
    kit.boxBounds(RG, M.goldAged, ridgeX - 0.035, ridgeX + 0.035, 9.99, 10.035, -2.8, 14.8);
    for (let z = -1.6; z <= 13.8; z += 1.7) kit.sphere(RG, M.goldAged, ridgeX, 10.06, z, 0.055, { seg: 10 });
    // outer eave fascia, rafter tails
    kit.boxBounds(RG, M.woodDark, eaveOuterX - s * 0.05 - 0.07, eaveOuterX - s * 0.05 + 0.07, 6.81, 7.02, -2.84, 14.84);
    kit.boxBounds(RG, M.goldAged, eaveOuterX - s * 0.05 - 0.03, eaveOuterX - s * 0.05 + 0.03, 6.86, 6.9, -2.8, 14.8);
    for (let z = -2.5; z <= 14.6; z += 0.62) {
      kit.beam(RS, M.woodDark, V3(eaveOuterX - s * 0.03, 6.8, z), V3(eaveOuterX - s * 1.0, 7.55, z), 0.075, 0.13);
    }
    // gable screens front and rear
    addZScreen(kit, M, RG, { cx: ridgeX, z: -2.86, out: -1, baseY: 7.1, peakY: 9.75, halfW: 3.15, big: false });
    addZScreen(kit, M, RG, { cx: ridgeX, z: 14.86, out: 1, baseY: 7.1, peakY: 9.75, halfW: 3.15, big: false });
    // finials at ridge ends
    addFinial(kit, M, RG, ridgeX, 9.95, -2.78, 0.72, false);
    addFinial(kit, M, RG, ridgeX, 9.95, 14.78, 0.72, false);
  }
  // wing gable walls above the upper exterior walls (z=0 and z=12), set back under the roof overhang
  const wingGable = (s) => {
    const pts = s < 0
      ? [[-11, 7.05], [-11, 7.56], [-8.45, 9.68], [-5.4, 7.16], [-5.4, 7.05]]
      : [[5.4, 7.05], [5.4, 7.16], [8.45, 9.68], [11, 7.56], [11, 7.05]];
    for (const z of [0.02, 11.98]) {
      const sh = new THREE.Shape();
      sh.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
      sh.closePath();
      // extrude thin and place at z; shape uses absolute x,y
      kit.shape(RG, M.woodWall, sh, 0.16, [0, 0, z], [0, 0, 0]);
    }
    // louvre vents in gable triangles
    for (const z of [-0.02, 12.02]) {
      for (let i = 0; i < 4; i++) {
        kit.box(RG, M.blackMetal, s * 8.45, 7.42 + i * 0.14, z, 1.2, 0.06, 0.04);
        kit.box(RG, M.woodMid, s * 8.45, 7.49 + i * 0.14, z + (z < 6 ? -0.02 : 0.02), 1.3, 0.025, 0.03);
      }
    }
  };
  wingGable(-1); wingGable(1);

  // ================= ANJUNG (PORCH) GABLE ROOF =================
  // ridge along z at x=0, y=9.8, z -5.6..0.9; eaves x=±5.1, y=4.7
  const pRidgeA = V3(0, 9.8, -5.6), pRidgeB = V3(0, 9.8, 0.9);
  const pEaveLA = V3(-5.1, 4.7, -5.6), pEaveLB = V3(-5.1, 4.7, 0.9);
  const pEaveRA = V3(5.1, 4.7, -5.6), pEaveRB = V3(5.1, 4.7, 0.9);
  addSlab(kit, RG, M.roof, pEaveLA, pEaveLB, pRidgeA, pRidgeB, 0.14);
  addSlab(kit, RG, M.roof, pEaveRA, pEaveRB, pRidgeA, pRidgeB, 0.14);
  addSoffit(kit, RS, M.soffit, pEaveLA, pEaveLB, pRidgeA, pRidgeB);
  addSoffit(kit, RS, M.soffit, pEaveRA, pEaveRB, pRidgeA, pRidgeB);
  // ridge cap
  kit.boxBounds(RG, M.roofRidge, -0.17, 0.17, 9.78, 10.0, -5.66, 0.96);
  kit.boxBounds(RG, M.goldAged, -0.035, 0.035, 9.99, 10.035, -5.6, 0.9);
  for (let z = -4.9; z <= 0.6; z += 1.1) kit.sphere(RG, M.goldAged, 0, 10.06, z, 0.06, { seg: 10 });
  // eave fascias along x=±5.1
  for (const s of [-1, 1]) {
    kit.boxBounds(RG, M.woodDark, s * 5.1 - 0.07, s * 5.1 + 0.07, 4.59, 4.8, -5.66, 0.96);
    kit.boxBounds(RG, M.goldAged, s * 5.1 - 0.03, s * 5.1 + 0.03, 4.63, 4.67, -5.6, 0.9);
  }
  // hero front gable screen
  addZScreen(kit, M, RG, { cx: 0, z: -5.62, out: -1, baseY: 4.95, peakY: 9.74, halfW: 4.82, big: true });
  // rear (buried in main roof) simple closure
  kit.box(RG, M.woodDark, 0, 4.78, 0.9, 10.2, 0.15, 0.12);
  addFinial(kit, M, RG, 0, 9.82, -5.6, 1.05, false);

  // exposed porch roof structure: rafters, purlins, trusses
  for (let z = -5.45; z <= 0.55; z += 0.62) {
    kit.beam(RS, M.woodDark, V3(-4.95, 4.62, z), V3(0, 9.55, z), 0.065, 0.1);
    kit.beam(RS, M.woodDark, V3(4.95, 4.62, z), V3(0, 9.55, z), 0.065, 0.1);
  }
  for (const x of [-4.4, -1.5, 1.5, 4.4]) {
    const yr = 9.8 - Math.abs(x) / 5.1 * 5.1 - 0.26;
    kit.beam(RS, M.woodDark, V3(x, yr, -5.5), V3(x, yr, 0.65), 0.1, 0.12);
  }
  kit.beam(RS, M.woodDark, V3(0, 9.58, -5.5), V3(0, 9.58, 0.65), 0.16, 0.2);
  // king-post truss above the porch tie beam at z=-4.5
  const zt = -4.5;
  kit.beam(RS, M.woodDark, V3(0, 4.62, zt), V3(0, 9.5, zt), 0.17, 0.19);
  for (const s of [-1, 1]) {
    kit.beam(RS, M.woodDark, V3(s * 4.4, 4.62, zt), V3(s * 4.4, 5.06, zt), 0.14, 0.16);
    kit.beam(RS, M.woodDark, V3(s * 1.5, 4.62, zt), V3(s * 1.5, 7.98, zt), 0.14, 0.16);
    kit.beam(RS, M.woodDark, V3(s * 4.85, 4.62, zt), V3(s * 4.85, 4.56, zt), 0.12, 0.14);
    // diagonal braces from tie beam to struts
    kit.beam(RS, M.woodDark, V3(s * 2.9, 4.64, zt), V3(s * 1.5, 6.7, zt), 0.11, 0.13);
    kit.beam(RS, M.woodDark, V3(s * 0.85, 4.64, zt), V3(s * 0.0, 7.0, zt), 0.11, 0.13);
    // curved-ish knee braces to outer columns
    kit.beam(RS, M.woodDark, V3(s * 3.95, 4.64, zt), V3(s * 4.4, 4.98, zt), 0.11, 0.13);
  }
  // small king post braces to ridge
  kit.beam(RS, M.woodDark, V3(-0.9, 7.8, zt), V3(0, 9.35, zt), 0.1, 0.12);
  kit.beam(RS, M.woodDark, V3(0.9, 7.8, zt), V3(0, 9.35, zt), 0.1, 0.12);

  // ================= FRONT VERANDAH LEAN-TO ROOFS =================
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -11.9 : 4.95, xb = s < 0 ? -5.02 : 11.9;
    // eave at z=-2.86, y=3.92; wall at z=0.25, y=4.36
    const eA = V3(xa, 3.92, -2.86), eB = V3(xb, 3.92, -2.86);
    const wA = V3(xa, 4.36, 0.35), wB = V3(xb, 4.36, 0.35);
    addSlab(kit, RG, M.roof, eA, eB, wA, wB, 0.1);
    addSoffit(kit, RS, M.soffit, eA, eB, wA, wB);
    // fascia
    kit.boxBounds(RG, M.woodDark, xa, xb, 3.82, 4.0, -2.92, -2.8);
    kit.boxBounds(RG, M.goldAged, xa + 0.1, xb - 0.1, 3.86, 3.895, -2.935, -2.91);
    for (let x = xa + 0.3; x < xb; x += 0.68) {
      kit.beam(RS, M.woodDark, V3(x, 3.73, -2.86), V3(x, 4.16, 0.25), 0.07, 0.11);
    }
  }

  // ================= REAR VERANDAH LEAN-TO ROOF =================
  {
    const eA = V3(-11.9, 3.9, 14.55), eB = V3(11.9, 3.9, 14.55);
    const wA = V3(-11.9, 4.36, 12.05), wB = V3(11.9, 4.36, 12.05);
    addSlab(kit, RG, M.roof, eA, eB, wA, wB, 0.1);
    addSoffit(kit, RS, M.soffit, eA, eB, wA, wB);
    kit.boxBounds(RG, M.woodDark, -11.9, 11.9, 3.8, 3.98, 14.5, 14.62);
    kit.boxBounds(RG, M.goldAged, -11.8, 11.8, 3.84, 3.875, 14.62, 14.65);
    for (let x = -11.5; x < 11.9; x += 0.68) {
      kit.beam(RS, M.woodDark, V3(x, 3.72, 14.55), V3(x, 4.15, 12.05), 0.07, 0.11);
    }
  }

  // ================= RIDGE LANTERN (tingkap layar) =================
  {
    const x0 = -2.7, x1 = 2.7, z0 = 5.3, z1 = 6.7, yb = 12.98, yt = 13.72;
    // slim sill and head
    kit.boxBounds(RG, M.woodDark, x0 - 0.05, x1 + 0.05, yb - 0.08, yb + 0.07, z0 - 0.05, z1 + 0.05);
    kit.boxBounds(RG, M.woodDark, x0 - 0.05, x1 + 0.05, yt - 0.01, yt + 0.11, z0 - 0.05, z1 + 0.05);
    for (const z of [z0, z1]) {
      for (let x = x0; x <= x1 + 0.01; x += 0.9) {
        kit.boxBounds(RG, M.woodDark, x - 0.045, x + 0.045, yb, yt, z - 0.045, z + 0.045);
      }
      kit.plane(RG, M.glass, 0, (yb + yt) / 2, z, x1 - x0, yt - yb, { uv: 'none' });
      for (let i = 0; i < 4; i++) {
        const yy = yb + 0.14 + i * 0.135;
        kit.boxBounds(RG, M.woodMid, x0 + 0.04, x1 - 0.04, yy, yy + 0.07, z + (z > 6 ? 0.05 : -0.1), z + (z > 6 ? 0.1 : -0.05));
      }
    }
    // ends with carved panels
    for (const x of [x0, x1]) {
      kit.boxBounds(RG, M.woodDark, x - 0.05, x + 0.05, yb, yt, z0, z1);
      kit.plane(RG, M.woodCarved, x + Math.sign(x) * 0.056, (yb + yt) / 2, 6.0, z1 - z0 - 0.16, yt - yb - 0.14, { rot: [0, x > 0 ? Math.PI / 2 : -Math.PI / 2, 0] });
    }
    // small crowning roof: ridge along x at z=6.0, y=14.22, eaves z=5.02/6.98, y=13.78
    const lrA = V3(-2.95, 14.22, 6.0), lrB = V3(2.95, 14.22, 6.0);
    addSlab(kit, RG, M.roof, V3(-2.95, 13.76, 5.0), V3(2.95, 13.76, 5.0), lrA, lrB, 0.08);
    addSlab(kit, RG, M.roof, V3(-2.95, 13.76, 7.0), V3(2.95, 13.76, 7.0), lrA, lrB, 0.08);
    kit.boxBounds(RG, M.roofRidge, -3.04, 3.04, 14.18, 14.36, 5.83, 6.17);
    kit.boxBounds(RG, M.goldAged, -2.98, 2.98, 14.35, 14.39, 5.96, 6.04);
    for (const s of [-1, 1]) {
      // small gable infill
      const sh = new THREE.Shape();
      sh.moveTo(5.0, 13.76); sh.lineTo(6.0, 14.21); sh.lineTo(7.0, 13.76); sh.lineTo(7.0, 13.6); sh.lineTo(5.0, 13.6); sh.closePath();
      kit.shape(RG, M.woodDark, sh, 0.07, [s * 2.94, 0, 0], [0, -Math.PI / 2, 0]);
      kit.torus(RG, M.goldAged, s * 3.0, 13.92, 6.0, 0.17, 0.03, { rot: [0, Math.PI / 2, 0], seg2: 20 });
    }
    addFinial(kit, M, RG, -2.9, 14.23, 6.0, 0.5, false);
    addFinial(kit, M, RG, 2.9, 14.23, 6.0, 0.5, false);
    // warm glow inside the lantern (visible through the louvres)
    kit.boxBounds(RG, M.lampGlow, -2.4, 2.4, yb + 0.14, yb + 0.2, 5.97, 6.03);
  }

  // ================= MAIN ROOF INTERIOR STRUCTURE =================
  // ridge beam
  kit.beam(RS, M.woodDark, V3(-5.35, 13.0, 6.0), V3(5.35, 13.0, 6.0), 0.2, 0.3);
  // common rafters (sloping z-y) at 0.65 m centres
  const roofYAt = (z) => z <= 6.0 ? 7.2 + ((z + 1.8) / 7.8) * 6.0 : 7.2 + ((13.8 - z) / 7.8) * 6.0;
  for (let x = -5.2; x <= 5.2; x += 0.65) {
    kit.beam(RS, M.woodDark, V3(x, 8.34, 0.0), V3(x, 12.92, 6.0), 0.07, 0.12);
    kit.beam(RS, M.woodDark, V3(x, 8.34, 12.0), V3(x, 12.92, 6.0), 0.07, 0.12);
  }
  // purlins (along x) at roof positions
  for (const z of [1.0, 2.2, 3.4, 4.6, 5.4, 6.6, 7.4, 8.6, 9.8, 11.0]) {
    const y = z < 6 ? (7.2 + ((z + 1.8) / 7.8) * 6.0 - 0.26) : (7.2 + ((13.8 - z) / 7.8) * 6.0 - 0.26);
    kit.beam(RS, M.woodDark, V3(-5.35, y, z), V3(5.35, y, z), 0.1, 0.13);
  }
  // three principal trusses across the hall & loft
  for (const x of [-4.2, 0.0, 4.2]) {
    // tie beam from front rafter to rear rafter, kept below the roof soffit
    const zf = 0.6, zr = 11.4;
    kit.beam(RS, M.woodDark, V3(x, 8.72, zf), V3(x, 8.72, zr), 0.17, 0.22);
    // king post
    kit.beam(RS, M.woodDark, V3(x, 8.80, 6.0), V3(x, 12.82, 6.0), 0.16, 0.18);
    // diagonal struts from tie to rafters (front and rear sides handled symmetrically)
    for (const s of [-1, 1]) {
      const z1 = 6.0 + s * 1.45; // on tie
      const z2 = 6.0 + s * 2.6; // on rafter
      const yr = roofYAt(z2) - 0.2;
      kit.beam(RS, M.woodDark, V3(x, 8.84, z1), V3(x, yr, z2), 0.115, 0.14);
      // curved-ish knee braces near tie ends
      kit.beam(RS, M.woodDark, V3(x, 8.88, 1.4), V3(x, 9.95, 2.4), 0.09, 0.12);
      kit.beam(RS, M.woodDark, V3(x, 8.88, 10.6), V3(x, 9.95, 9.6), 0.09, 0.12);
    }
  }
  // roof plane underside decorative ridge board
  kit.boxBounds(RS, M.woodDark, -5.35, 5.35, 12.95, 13.1, 5.84, 6.16);

  // verify mainRoof bargeboards at gable ends
  for (const s of [-1, 1]) {
    const x = s * 7.18;
    kit.beam(RG, M.woodDark, V3(x, 7.16, -1.84), V3(x, 13.22, 6.0), 0.08, 0.3);
    kit.beam(RG, M.woodDark, V3(x, 13.22, 6.0), V3(x, 7.16, 13.84), 0.08, 0.3);
    kit.beam(RG, M.goldAged, V3(x + s * 0.055, 7.22, -1.8), V3(x + s * 0.055, 13.27, 6.0), 0.03, 0.035);
    kit.beam(RG, M.goldAged, V3(x + s * 0.055, 13.27, 6.0), V3(x + s * 0.055, 7.22, 13.8), 0.03, 0.035);
  }

  // rain water downpipes
  for (const s of [-1, 1]) {
    for (const z of [-1.9, 13.9]) {
      kit.cylBetween(RG, M.bronze, V3(s * 7.05, 7.25, z), V3(s * 7.2, 6.9, z), 0.055, 0.055, { seg: 8 });
      kit.cylBetween(RG, M.bronze, V3(s * 7.2, 6.9, z), V3(s * 7.2, 0.25, z), 0.06, 0.06, { seg: 8 });
      kit.cylBetween(RG, M.bronze, V3(s * 7.2, 0.25, z), V3(s * 7.35, 0.12, z), 0.06, 0.06, { seg: 8 });
    }
  }
}
