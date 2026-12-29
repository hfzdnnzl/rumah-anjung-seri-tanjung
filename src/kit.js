// Geometry batching and modelling helpers.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();

export function metricUV(geom, scale = 1) {
  if (!geom.attributes.normal) geom.computeVertexNormals();
  const pos = geom.attributes.position, nor = geom.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i));
    let u, v;
    if (ny >= nx && ny >= nz) { u = x; v = z; }
    else if (nx >= ny && nx >= nz) { u = z; v = y; }
    else { u = x; v = y; }
    uv[i * 2] = u * scale; uv[i * 2 + 1] = v * scale;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geom;
}

function cylUV(geom, radius = 0.2) {
  if (!geom.attributes.normal) geom.computeVertexNormals();
  const pos = geom.attributes.position, nor = geom.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (Math.abs(nor.getY(i)) > 0.92) { uv[i * 2] = x; uv[i * 2 + 1] = z; }
    else { uv[i * 2] = Math.atan2(z, x) * Math.max(0.12, radius); uv[i * 2 + 1] = y; }
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geom;
}

export function eulerMatrix(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  _e.set(rx, ry, rz, 'XYZ');
  _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q, new THREE.Vector3(sx, sy, sz));
}

export class Batch {
  constructor(name = 'world') {
    this.name = name;
    this.groups = new Map();
    this.stats = { geoms: 0, verts: 0 };
  }

  add(group, material, geometry, matrix = null) {
    if (!material) throw new Error('Batch.add: missing material');
    if (!this.groups.has(group)) this.groups.set(group, new Map());
    const mats = this.groups.get(group);
    if (!mats.has(material)) mats.set(material, []);
    let g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) {
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    }
    for (const key of Object.keys(g.attributes)) {
      if (!['position', 'normal', 'uv'].includes(key)) g.deleteAttribute(key);
    }
    g.morphAttributes = {};
    g.clearGroups();
    if (matrix) g.applyMatrix4(matrix);
    mats.get(material).push(g);
    this.stats.geoms++;
    this.stats.verts += g.attributes.position.count;
  }

  build(parent, { prefix = '' } = {}) {
    const built = {};
    for (const [groupName, mats] of this.groups) {
      const grp = new THREE.Group();
      grp.name = prefix + groupName;
      for (const [mat, geoms] of mats) {
        let merged = null;
        if (geoms.length === 1) merged = geoms[0];
        else {
          try { merged = mergeGeometries(geoms, false); } catch (e) { merged = null; }
        }
        if (merged) {
          merged.computeBoundingSphere();
          const mesh = new THREE.Mesh(merged, mat);
          mesh.castShadow = mat.userData?.castShadow !== false;
          mesh.receiveShadow = mat.userData?.receiveShadow !== false;
          if (mat.userData?.leaf) {
            mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
              depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: mat.alphaTest ?? 0.4
            });
          }
          if (mat.transparent) mesh.renderOrder = mat.userData?.renderOrder ?? 2;
          grp.add(mesh);
        } else {
          // fallback: keep separate meshes
          for (const g of geoms) {
            const mesh = new THREE.Mesh(g, mat);
            mesh.castShadow = mat.userData?.castShadow !== false;
            mesh.receiveShadow = mat.userData?.receiveShadow !== false;
            grp.add(mesh);
          }
        }
      }
      parent.add(grp);
      built[groupName] = grp;
    }
    return built;
  }
}

export class Kit {
  constructor(batch) {
    this.batch = batch;
  }

  // box centred at (x,y,z)
  box(group, mat, x, y, z, w, h, d, opts = {}) {
    const g = new THREE.BoxGeometry(w, h, d);
    if (opts.uv !== 'unit' && opts.uv !== 'none') metricUV(g);
    const [rx, ry, rz] = opts.rot || [0, 0, 0];
    this.batch.add(group, mat, g, eulerMatrix(x, y, z, rx, ry, rz));
  }

  boxBounds(group, mat, x0, x1, y0, y1, z0, z1, opts = {}) {
    this.box(group, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), opts);
  }

  cyl(group, mat, x, y, z, rTop, rBot, h, opts = {}) {
    const g = new THREE.CylinderGeometry(rTop, rBot, h, opts.seg || 16, 1, opts.open || false);
    if (opts.uv !== 'none') cylUV(g, opts.radius ?? Math.max(rTop, rBot));
    const [rx, ry, rz] = opts.rot || [0, 0, 0];
    this.batch.add(group, mat, g, eulerMatrix(x, y, z, rx, ry, rz));
  }

  cylBetween(group, mat, a, b, rA, rB, opts = {}) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 1e-5) return;
    const g = new THREE.CylinderGeometry(rB, rA, len, opts.seg || 10, 1, false);
    if (opts.uv !== 'none') cylUV(g, opts.radius ?? Math.max(rA, rB));
    _q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    this.batch.add(group, mat, g, new THREE.Matrix4().compose(mid, _q, new THREE.Vector3(1, 1, 1)));
  }

  sphere(group, mat, x, y, z, r, opts = {}) {
    const g = new THREE.SphereGeometry(r, opts.seg || 16, opts.seg2 || 12);
    if (opts.uv === 'metric') metricUV(g);
    const [rx, ry, rz] = opts.rot || [0, 0, 0];
    const sc = opts.scale || [1, 1, 1];
    const m = eulerMatrix(x, y, z, rx, ry, rz, sc[0], sc[1], sc[2]);
    this.batch.add(group, mat, g, m);
  }

  // vertical plane facing +Z by default, centred at x,y,z; rot in radians.
  plane(group, mat, x, y, z, w, h, opts = {}) {
    const g = new THREE.PlaneGeometry(w, h, opts.segX || 1, opts.segY || 1);
    if (opts.uv === 'metric') metricUV(g);
    else if (opts.uv !== 'none' && opts.uv !== 'unit') {
      // default unit; callers use opt uv for custom
    }
    const [rx, ry, rz] = opts.rot || [0, 0, 0];
    this.batch.add(group, mat, g, eulerMatrix(x, y, z, rx, ry, rz));
  }

  // horizontal plane with world-scaled UVs (one texture tile per metre) unless uv:'unit'
  floor(group, mat, x0, x1, z0, z1, y, opts = {}) {
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0);
    const g = new THREE.PlaneGeometry(w, d, 1, 1);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position, uv = g.attributes.uv;
    if (opts.uv === 'unit') {
      for (let i = 0; i < pos.count; i++) {
        uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getZ(i) + d / 2) / d);
      }
    } else {
      const tile = opts.tile || 1;
      for (let i = 0; i < pos.count; i++) {
        uv.setXY(i, pos.getX(i) / tile, pos.getZ(i) / tile);
      }
    }
    uv.needsUpdate = true;
    const [rx, ry, rz] = opts.rot || [0, 0, 0];
    this.batch.add(group, mat, g, eulerMatrix((x0 + x1) / 2, y, (z0 + z1) / 2, rx, ry, rz));
  }

  // rectangular beam between two world points
  beam(group, mat, a, b, w = 0.15, h = 0.2, opts = {}) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 1e-5) return;
    _x.copy(dir).normalize();
    _z.crossVectors(_x, new THREE.Vector3(0, 1, 0));
    if (_z.lengthSq() < 1e-6) _z.set(1, 0, 0);
    _z.normalize();
    _y.crossVectors(_z, _x).normalize();
    const g = new THREE.BoxGeometry(len, h, w);
    metricUV(g);
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const m = new THREE.Matrix4().makeBasis(_x, _y, _z).setPosition(mid);
    this.batch.add(group, mat, g, m);
  }

  // extruded planar wall with rectangular holes. axis 'z' => wall in XY at world z=at; axis 'x' => wall in ZY at world x=at.
  wall(group, mat, axis, at, u0, u1, v0, v1, thickness = 0.2, holes = [], opts = {}) {
    const shape = new THREE.Shape();
    shape.moveTo(u0, v0); shape.lineTo(u1, v0); shape.lineTo(u1, v1); shape.lineTo(u0, v1); shape.closePath();
    for (const h of holes) {
      const p = new THREE.Path();
      p.moveTo(h[0], h[2]); p.lineTo(h[1], h[2]); p.lineTo(h[1], h[3]); p.lineTo(h[0], h[3]); p.closePath();
      shape.holes.push(p);
    }
    const g = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, steps: 1, curveSegments: 4 });
    g.translate(0, 0, -thickness / 2);
    let m;
    if (axis === 'z') m = new THREE.Matrix4().makeTranslation(0, 0, at);
    else m = new THREE.Matrix4().makeRotationY(-Math.PI / 2).premultiply(new THREE.Matrix4().makeTranslation(at, 0, 0));
    this.batch.add(group, mat, g, m);
  }

  shape(group, mat, shape, depth, pos = [0, 0, 0], rot = [0, 0, 0], opts = {}) {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: opts.bevel ?? false, bevelSize: opts.bevelSize ?? 0.02, bevelThickness: opts.bevelThickness ?? 0.02, bevelSegments: 2, steps: 1, curveSegments: opts.curves ?? 10 });
    g.translate(0, 0, -depth / 2);
    // ExtrudeGeometry provides UVs in world-ish units; keep them
    const m = eulerMatrix(pos[0], pos[1], pos[2], rot[0], rot[1], rot[2]);
    this.batch.add(group, mat, g, m);
  }

  // soft/bevelled box with rounded vertical corners, centred at (x,y,z). Ideal for cushions and upholstery.
  softBox(group, mat, x, y, z, w, h, d, opts = {}) {
    const r = Math.min(opts.r ?? Math.min(w, d) * 0.16, Math.min(w, d) * 0.48);
    const bevel = opts.bevel ?? 0.025;
    const b = Math.max(0.001, Math.min(bevel, h * 0.35));
    const shape = roundedRectShape(w - 2 * b, d - 2 * b, Math.max(0.01, r - b));
    const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.005, h - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 6 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -(h - 2 * b) / 2, 0);
    const [rx, ry, rz] = opts.rot || [0, 0, 0];
    this.batch.add(group, mat, g, eulerMatrix(x, y, z, rx, ry, rz));
  }

  lathe(group, mat, points, x, y, z, opts = {}) {
    const g = new THREE.LatheGeometry(points.map(p => new THREE.Vector2(p[0], p[1])), opts.seg || 24);
    const m = eulerMatrix(x, y, z, ...(opts.rot || [0, 0, 0]), ...(opts.scale || [1, 1, 1]));
    this.batch.add(group, mat, g, m);
  }

  torus(group, mat, x, y, z, R, r, opts = {}) {
    const g = new THREE.TorusGeometry(R, r, opts.seg || 8, opts.seg2 || 24, opts.arc || Math.PI * 2);
    const [rx, ry, rz] = opts.rot || [0, 0, 0];
    this.batch.add(group, mat, g, eulerMatrix(x, y, z, rx, ry, rz, ...(opts.scale || [1, 1, 1])));
  }
}

// ---------- utility geometry builders ----------

export function panelUV(geom) {
  // PlaneGeometry already has 0..1 uvs
  return geom;
}

export function quadSlope(x0, x1, zEave, zRidge, yEave, yRidge, side, tile = 1) {
  // side = 'front' (eave at zEave < zRidge) or 'back' (eave at zEave > zRidge). Returns a sloped plane geometry with metric-style UVs.
  // We'll construct with 2 segments for slight thickness normals.
  const dz = zRidge - zEave, dy = yRidge - yEave;
  const run = Math.hypot(dz, dy);
  const xa = x0, xb = x1;
  const geoms = [];
  return { xa, xb, zEave, zRidge, yEave, yRidge };
}

// Custom roof plane between two eave points and two ridge points (allows rectangular slope with arbitrary axis).
export function roofQuad(a0, a1, b0, b1, tile = 1) {
  // top face quad: eave edge a0->a1, ridge edge b0->b1. UVs: u along eave, v along slope.
  const p = [a0, a1, b1, b0];
  const pos = new Float32Array(18);
  const uv = new Float32Array(12);
  const idx = [0, 1, 2, 0, 2, 3];
  const ux = new THREE.Vector3().subVectors(a1, a0).length();
  const vx = new THREE.Vector3().subVectors(b0, a0).length();
  for (let i = 0; i < 4; i++) {
    pos[i * 3] = p[i].x; pos[i * 3 + 1] = p[i].y; pos[i * 3 + 2] = p[i].z;
  }
  const uvs = [[0, 0], [ux / tile, 0], [ux / tile, vx / tile], [0, vx / tile]];
  for (let i = 0; i < 4; i++) { uv[i * 2] = uvs[i][0]; uv[i * 2 + 1] = uvs[i][1]; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Thin roof slab from top quad + bottom quad (extruded by t along -normal).
export function roofSlab(a0, a1, b0, b1, thickness = 0.12, tile = 1) {
  const top = roofQuad(a0, a1, b0, b1, tile);
  // normal from top
  top.computeVertexNormals();
  const n = new THREE.Vector3(0, 1, 0).transformDirection(new THREE.Matrix4().lookAt(new THREE.Vector3(), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0))); // unused
  // approximate downward vector in y
  const down = new THREE.Vector3(0, -thickness, 0);
  const botA0 = a0.clone().add(down), botA1 = a1.clone().add(down), botB0 = b0.clone().add(down), botB1 = b1.clone().add(down);
  const bot = roofQuad(botA0, botA1, botB0, botB1, tile);
  // flip bottom winding
  const bi = bot.index.array; const tmp = bi[1]; bi[1] = bi[2]; bi[2] = tmp; bot.index.needsUpdate = true; bot.computeVertexNormals();
  // side skirts
  const parts = [top, bot];
  const edges = [[a0, a1, botA0, botA1], [b0, b1, botB0, botB1], [a0, b0, botA0, botB0], [a1, b1, botA1, botB1]];
  for (const [p0, p1, q0, q1] of edges) {
    const pg = roofQuad(p0, p1, p1.clone().add(down), p0.clone().add(down), tile);
    // use approximate normals
    pg.computeVertexNormals();
    parts.push(pg);
  }
  // merge parts into non-indexed
  const merged = mergeGeometries(parts.map(g => g.index ? g.toNonIndexed() : g), false);
  return merged || top;
}

export function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
}
