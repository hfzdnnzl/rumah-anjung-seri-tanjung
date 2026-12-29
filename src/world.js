// Assemble the complete 3D world.
import * as THREE from 'three';
import { createTextures } from './textures.js';
import { createMaterials } from './materials.js';
import { Batch, Kit } from './kit.js';
import { buildHouse } from './house.js';
import { buildRoofs } from './roofs.js';
import { buildSiteBase, buildLandscape } from './landscape.js';
import { buildInteriors } from './interiors.js';
import { createLabels } from './labels.js';

const nextFrame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));

// Liang-Barsky clip of a 2D segment to a rectangle; returns [x0,z0,x1,z1] or null.
function lineRectClip(x0, z0, x1, z1, rx0, rx1, rz0, rz1) {
  let t0 = 0, t1 = 1;
  const dx = x1 - x0, dz = z1 - z0;
  const p = [-dx, dx, -dz, dz];
  const q = [x0 - rx0, rx1 - x0, z0 - rz0, rz1 - z0];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) { if (q[i] < 0) return null; }
    else {
      const r = q[i] / p[i];
      if (p[i] < 0) { if (r > t1) return null; if (r > t0) t0 = r; }
      else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
  }
  return [x0 + t0 * dx, z0 + t0 * dz, x0 + t1 * dx, z0 + t1 * dz];
}

export async function buildWorld({ onProgress = () => {} } = {}) {
  onProgress(8, 'Weaving timber, stone and roof textures');
  await nextFrame();
  const textures = createTextures();
  const mats = createMaterials(textures);
  textures.waterNormal.repeat.set(3, 3);
  const batch = new Batch('SeriTanjung');
  const kit = new Kit(batch);

  onProgress(22, 'Raising the stone plinth, walls and carved verandah');
  await nextFrame();
  buildSiteBase(kit, mats);
  buildHouse(kit, mats);

  onProgress(42, 'Shaping the tiered roofs, gables and brass finials');
  await nextFrame();
  buildRoofs(kit, mats);

  onProgress(58, 'Planting the tropical garden');
  await nextFrame();
  const info = buildLandscape(kit, mats);

  onProgress(72, 'Furnishing the rooms and hanging the lights');
  await nextFrame();
  buildInteriors(kit, mats, { textures, batch });

  onProgress(88, 'Assembling the model');
  await nextFrame();
  const world = new THREE.Group();
  world.name = 'RumahBesarSeriTanjung';
  // Mirror X so that the 3D views, cutaway plans and 2D drawings all share the same
  // orientation: front/south at the bottom, x increasing to the right (Dapur on the right).
  world.scale.x = -1;
  const groups = batch.build(world);

  // Reflecting pool water (animated normal map in the viewer)
  const w = info.water;
  const waterGeo = new THREE.PlaneGeometry(w.x1 - w.x0, w.z1 - w.z0);
  const waterMat = mats.water;
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set((w.x0 + w.x1) / 2, w.y, (w.z0 + w.z1) / 2);
  water.receiveShadow = false;
  water.renderOrder = 1;
  const waterGroup = new THREE.Group();
  waterGroup.name = 'waterMesh';
  waterGroup.add(water);
  world.add(waterGroup);
  groups.waterMesh = waterGroup;

  // Subtle hatch overlay for the upper-floor void so cutaway reads clearly as open-to-below
  const voidGroup = new THREE.Group();
  voidGroup.name = 'voidOverlay';
  {
    const vx0 = -5.4, vx1 = 3.4, vz0 = 0, vz1 = 6.4, vy = 4.24;
    const w = vx1 - vx0, d = vz1 - vz0;
    const planeMat = new THREE.MeshBasicMaterial({ color: 0x0f2420, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, d), planeMat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set((vx0 + vx1) / 2, vy, (vz0 + vz1) / 2);
    plane.renderOrder = 4;
    voidGroup.add(plane);
    const lineMat = new THREE.LineBasicMaterial({ color: 0xd9b86e, transparent: true, opacity: 0.55 });
    const pts = [];
    for (let x = vx0 - d; x <= vx1 + d; x += 0.9) {
      // diagonal lines clipped to rectangle via param
      const p1 = lineRectClip(x, vz0, x - d, vz0 + d, vx0, vx1, vz0, vz1);
      if (p1) pts.push(p1[0], p1[1], p1[2], p1[3]);
    }
    for (let x = vx0; x <= vx1 + d; x += 0.9) {
      const p1 = lineRectClip(x, vz1, x - d, vz0, vx0, vx1, vz0, vz1);
      if (p1) pts.push(p1[0], p1[1], p1[2], p1[3]);
    }
    const pos = new Float32Array(pts.length / 2 * 3);
    for (let i = 0; i < pts.length / 2; i++) {
      pos[i * 3] = pts[i * 2]; pos[i * 3 + 1] = vy + 0.01; pos[i * 3 + 2] = pts[i * 2 + 1];
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const lines = new THREE.LineSegments(lg, lineMat);
    lines.renderOrder = 5;
    voidGroup.add(lines);
    voidGroup.visible = false;
  }
  world.add(voidGroup);
  groups.voidOverlay = voidGroup;

  // Room labels for the 3D cutaway plans
  const labels = createLabels();
  world.add(labels.ground, labels.upper);
  groups.labelsGround = labels.ground;
  groups.labelsUpper = labels.upper;

  onProgress(100, 'Ready');
  return { world, groups, mats, textures, labels, stats: batch.stats, info, water };
}
