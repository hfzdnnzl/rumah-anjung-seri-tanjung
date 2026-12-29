import * as THREE from 'three';

export function createToolkit(root) {
  let seed = 239723;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);

  function canvasTex(w, h, draw, repeat = [1, 1]) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
    t.anisotropy = 8;
    return t;
  }

  function plankTex(rgb, cols = 5, darkGap = 0.22) {
    return canvasTex(512, 512, (ctx, W, H) => {
      ctx.fillStyle = `rgb(${rgb.join(',')})`;
      ctx.fillRect(0, 0, W, H);
      for (let col = 0; col < cols; col++) {
        const lo = Math.round(col * W / cols), hi = Math.round((col + 1) * W / cols);
        const stagger = Math.round(rand() * 220);
        for (let z = stagger - H; z < H; z += 256) {
          const delta = (rand() - 0.5) * 18;
          const r = Math.min(255, Math.max(0, Math.round(rgb[0] + delta)));
          const g = Math.min(255, Math.max(0, Math.round(rgb[1] + delta * 0.8)));
          const b = Math.min(255, Math.max(0, Math.round(rgb[2] + delta * 0.6)));
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillRect(lo + 1, z + 1, hi - lo - 2, 254);
        }
        for (let n = 0; n < 320; n++) {
          const x = lo + 2 + rand() * (hi - lo - 4), amp = rand() * 1.3, ph = rand() * 6.28;
          ctx.strokeStyle = rand() > 0.45 ? `rgba(60,34,18,${0.03 + rand() * 0.14})` : `rgba(245,215,175,${0.02 + rand() * 0.08})`;
          ctx.lineWidth = 0.35 + rand() * 0.85;
          ctx.beginPath();
          for (let z = 0; z <= H; z += 10) {
            const u = x + amp * Math.sin(z / H * Math.PI * 2 + ph);
            z ? ctx.lineTo(u, z) : ctx.moveTo(u, z);
          }
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(34,20,11,${darkGap})`;
        ctx.fillRect(lo, 0, 1.5, H);
      }
    });
  }

  function stoneTileTex(baseRgb, groutRgb, grid = 4) {
    return canvasTex(512, 512, (ctx, W, H) => {
      ctx.fillStyle = `rgb(${groutRgb.join(',')})`;
      ctx.fillRect(0, 0, W, H);
      const s = W / grid;
      for (let gx = 0; gx < grid; gx++) for (let gy = 0; gy < grid; gy++) {
        const d = (rand() - 0.5) * 10;
        ctx.fillStyle = `rgb(${baseRgb.map(v => Math.min(255, Math.max(0, Math.round(v + d)))).join(',')})`;
        ctx.fillRect(gx * s + 2, gy * s + 2, s - 4, s - 4);
      }
      for (let i = 0; i < 28000; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,252,244,0.06)' : 'rgba(65,58,48,0.05)';
        ctx.fillRect(rand() * W, rand() * H, 1 + rand() * 2, 1 + rand() * 2);
      }
    });
  }

  function plasterTex(rgb) {
    return canvasTex(512, 512, (ctx, W, H) => {
      ctx.fillStyle = `rgb(${rgb.join(',')})`;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 16000; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,252,245,0.045)' : 'rgba(130,118,100,0.045)';
        ctx.fillRect(rand() * W, rand() * H, 2 + rand() * 5, 2 + rand() * 4);
      }
    }, [2, 2]);
  }

  function weaveTex() {
    return canvasTex(256, 256, (ctx, W, H) => {
      ctx.fillStyle = '#cfab72'; ctx.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 16) {
        ctx.fillStyle = ((x + y) / 16) % 2 ? '#806441' : '#aa8959';
        ctx.fillRect(x + 3, y + 3, 10, 10);
        ctx.strokeStyle = '#edd4a7'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(x + 2, y + 14); ctx.lineTo(x + 14, y + 2); ctx.stroke();
      }
    }, [3, 3]);
  }

  function linenTex(rgb) {
    return canvasTex(256, 256, (ctx, W, H) => {
      ctx.fillStyle = `rgb(${rgb.join(',')})`;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < W; i += 2) {
        ctx.fillStyle = i % 4 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.04)';
        ctx.fillRect(i, 0, 1, H);
        ctx.fillRect(0, i, W, 1);
      }
      for (let i = 0; i < 6000; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
        ctx.fillRect(rand() * W, rand() * H, 1.5, 1.5);
      }
    }, [2, 2]);
  }

  const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...opts });

  const m = {
    merbauFloor: mat('#ffffff', { map: plankTex([136, 86, 54], 6, 0.28), roughness: 0.62 }),
    oakFloor: mat('#ffffff', { map: plankTex([186, 146, 102], 6, 0.20), roughness: 0.64 }),
    verandaDeck: mat('#ffffff', { map: plankTex([154, 102, 66], 6, 0.30), roughness: 0.72 }),
    oak: mat('#ffffff', { map: plankTex([174, 122, 78], 4, 0.14), roughness: 0.58 }),
    darkOak: mat('#ffffff', { map: plankTex([96, 62, 42], 4, 0.18), roughness: 0.62 }),
    paleOak: mat('#ffffff', { map: plankTex([204, 166, 118], 4, 0.12), roughness: 0.60 }),
    trim: mat('#69462f', { roughness: 0.66 }),
    plaster: mat('#ffffff', { map: plasterTex([236, 228, 211]), roughness: 0.92 }),
    eggshell: mat('#ffffff', { map: plasterTex([244, 238, 224]), roughness: 0.90 }),
    accentDark: mat('#493225', { roughness: 0.78 }),
    cutCap: mat('#534438', { roughness: 0.85 }),
    cane: mat('#fff3d9', { map: weaveTex(), roughness: 0.82 }),
    linen: mat('#ffffff', { map: linenTex([231, 222, 202]), roughness: 0.92 }),
    bone: mat('#ffffff', { map: linenTex([245, 239, 224]), roughness: 0.90 }),
    sage: mat('#ffffff', { map: linenTex([126, 145, 128]), roughness: 0.88 }),
    moss: mat('#ffffff', { map: linenTex([96, 112, 90]), roughness: 0.88 }),
    ochre: mat('#ffffff', { map: linenTex([178, 128, 72]), roughness: 0.88 }),
    rust: mat('#ffffff', { map: linenTex([158, 88, 66]), roughness: 0.88 }),
    slateBlue: mat('#ffffff', { map: linenTex([106, 130, 132]), roughness: 0.88 }),
    indigo: mat('#ffffff', { map: linenTex([76, 98, 102]), roughness: 0.88 }),
    clay: mat('#a8694e', { roughness: 0.74 }),
    sageCabinet: mat('#627464', { roughness: 0.56 }),
    stone: mat('#ffffff', { map: stoneTileTex([218, 212, 198], [188, 182, 168], 2), roughness: 0.36 }),
    bathFloorTile: mat('#ffffff', { map: stoneTileTex([214, 212, 201], [176, 174, 164], 4), roughness: 0.58 }),
    bathFloorSage: mat('#ffffff', { map: stoneTileTex([172, 184, 172], [148, 158, 148], 4), roughness: 0.58 }),
    bathWallSage: mat('#ffffff', { map: stoneTileTex([154, 166, 154], [210, 208, 196], 4), roughness: 0.42 }),
    bathWallClay: mat('#ffffff', { map: stoneTileTex([170, 140, 124], [212, 204, 192], 4), roughness: 0.46 }),
    kitchenTile: mat('#ffffff', { map: stoneTileTex([226, 224, 214], [198, 196, 186], 4), roughness: 0.44 }),
    porcelain: mat('#f4f2eb', { roughness: 0.22, metalness: 0.04 }),
    brass: mat('#bfa065', { roughness: 0.30, metalness: 0.82 }),
    steel: mat('#c4c8c4', { roughness: 0.28, metalness: 0.84 }),
    applianceSide: mat('#686d6a', { roughness: 0.34, metalness: 0.62 }),
    charcoal: mat('#252826', { roughness: 0.52, metalness: 0.24 }),
    screen: mat('#111618', { roughness: 0.14, metalness: 0.25 }),
    tvGlow: mat('#1a2a30', { emissive: '#27444e', emissiveIntensity: 0.18, roughness: 0.18 }),
    mirror: mat('#dce5e1', { roughness: 0.04, metalness: 0.96, envMapIntensity: 1.9 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#d0e6df', roughness: 0.08, metalness: 0.04, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }),
    privacyGlass: new THREE.MeshPhysicalMaterial({ color: '#d4dec8', roughness: 0.68, metalness: 0.02, transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false }),
    shadeGlow: mat('#f4e2bc', { emissive: '#ffd28e', emissiveIntensity: 0.22, roughness: 0.72 }),
    ledGlow: mat('#fff4dc', { emissive: '#ffe0a8', emissiveIntensity: 0.35, roughness: 0.5 }),
    potSoil: mat('#544332', { roughness: 0.94 }),
    greens: ['#4a7048', '#3c5d42', '#5b7849', '#31543f', '#6b8751'].map(c => mat(c, { side: THREE.DoubleSide, roughness: 0.74 })),
  };

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 28);
  const taperGeo = new THREE.CylinderGeometry(1, 0.72, 1, 28);
  const sphereGeo = new THREE.SphereGeometry(1, 22, 14);
  const roundedCache = new Map();

  function place(obj, x, y, z, dest = root, cast = true, recv = true) {
    obj.position.set(x, y, z);
    obj.castShadow = cast;
    obj.receiveShadow = recv;
    dest.add(obj);
    return obj;
  }

  function box(name, x, y, z, w, h, d, material, rot = 0, dest = root, cast = true) {
    const mesh = new THREE.Mesh(boxGeo, material);
    mesh.name = name;
    mesh.scale.set(w, h, d);
    mesh.rotation.y = rot;
    return place(mesh, x, y, z, dest, cast, true);
  }

  function round(name, x, y, z, w, h, d, r, material, rot = 0, dest = root, cast = true) {
    const key = [w.toFixed(3), h.toFixed(3), d.toFixed(3), r.toFixed(3)].join(':');
    let g = roundedCache.get(key);
    if (!g) {
      const rad = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
      g = new THREE.BoxGeometry(w, h, d, 6, 6, 6);
      const pos = g.attributes.position, v = new THREE.Vector3(), inn = new THREE.Vector3(), dir = new THREE.Vector3();
      const lo = new THREE.Vector3(-w / 2 + rad, -h / 2 + rad, -d / 2 + rad);
      const hi = new THREE.Vector3(w / 2 - rad, h / 2 - rad, d / 2 - rad);
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        inn.copy(v).clamp(lo, hi);
        dir.subVectors(v, inn).normalize();
        v.copy(inn).addScaledVector(dir, rad);
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeVertexNormals();
      roundedCache.set(key, g);
    }
    const mesh = new THREE.Mesh(g, material);
    mesh.name = name;
    mesh.rotation.y = rot;
    return place(mesh, x, y, z, dest, cast, true);
  }

  function cyl(name, x, y, z, rTop, rBot, h, material, dest = root, cast = true) {
    const g = rTop === rBot ? cylGeo : new THREE.CylinderGeometry(rTop, rBot, h, 26);
    const mesh = new THREE.Mesh(g, material);
    mesh.name = name;
    if (rTop === rBot) mesh.scale.set(rTop, h, rTop);
    return place(mesh, x, y, z, dest, cast, true);
  }

  function tube(name, a, b, r, material, dest = root) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    const len = d.length();
    if (len < 1e-4) return null;
    const mesh = new THREE.Mesh(cylGeo, material);
    mesh.name = name;
    mesh.scale.set(r, len, r);
    mesh.position.copy(A.add(B).multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    mesh.castShadow = true; mesh.receiveShadow = true;
    dest.add(mesh);
    return mesh;
  }

  function orb(name, x, y, z, sx, sy, sz, material, dest = root) {
    const mesh = new THREE.Mesh(sphereGeo, material);
    mesh.name = name;
    mesh.scale.set(sx, sy, sz);
    return place(mesh, x, y, z, dest, true, true);
  }

  function torus(name, x, y, z, r, t, material, axis = 'y', dest = root) {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 32), material);
    mesh.name = name;
    if (axis === 'y') mesh.rotation.x = Math.PI / 2;
    else if (axis === 'x') mesh.rotation.y = Math.PI / 2;
    return place(mesh, x, y, z, dest, true, true);
  }

  function plant(x, y, z, s = 1, dest = root) {
    const pot = new THREE.Mesh(taperGeo, m.clay);
    pot.name = 'Planter pot';
    pot.scale.set(0.14 * s, 0.28 * s, 0.14 * s);
    place(pot, x, y + 0.14 * s, z, dest, true, true);
    torus('Pot rim', x, y + 0.265 * s, z, 0.13 * s, 0.012 * s, m.clay, 'y', dest);
    cyl('Soil', x, y + 0.26 * s, z, 0.128 * s, 0.128 * s, 0.016 * s, m.potSoil, dest, false);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.39997, r = (0.09 + (i % 3) * 0.03) * s, h = (0.45 + (i % 4) * 0.11) * s;
      const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      tube('Plant stem', [x, y + 0.26 * s, z], [px, y + h, pz], 0.006 * s, m.greens[0], dest);
      const lf = orb('Plant leaf', px + Math.cos(a) * 0.05 * s, y + h - 0.01 * s, pz + Math.sin(a) * 0.05 * s, 0.045 * s, 0.09 * s, 0.015 * s, m.greens[i % 5], dest);
      lf.rotation.set(0.45 * Math.sin(a), a, 0.45 * Math.cos(a));
    }
  }

  function rug(x, y, z, w, d, baseHex, borderHex, motifHex, dest = root) {
    const t = canvasTex(320, 440, (ctx, W, H) => {
      ctx.fillStyle = baseHex; ctx.fillRect(0, 0, W, H);
      for (let yy = 0; yy < H; yy += 4) {
        ctx.fillStyle = yy % 8 === 0 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.06)';
        ctx.fillRect(0, yy, W, 2);
      }
      ctx.strokeStyle = borderHex; ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, W - 28, H - 28); ctx.strokeRect(24, 24, W - 48, H - 48);
      ctx.strokeStyle = motifHex; ctx.lineWidth = 1.6;
      for (let yy = 52, j = 0; yy < H - 36; yy += 42, j++) {
        for (let xx = (j % 2 ? 64 : 48); xx < W - 36; xx += 32) {
          ctx.beginPath(); ctx.moveTo(xx - 11, yy); ctx.lineTo(xx, yy - 14); ctx.lineTo(xx + 11, yy); ctx.lineTo(xx, yy + 14); ctx.closePath(); ctx.stroke();
        }
      }
    });
    const rm = mat('#ffffff', { map: t, roughness: 0.94 });
    round('Rug', x, y + 0.011, z, w, 0.018, d, 0.006, rm, 0, dest, false);
  }

  // Group-based seating: local -Z faces the room / TV, local +Z is the back.
  function seat(x, y, z, w, rot = 0, opts = {}) {
    const { chair = false, accent = m.sage, dest = root } = opts;
    const dep = chair ? 0.78 : 0.86;
    const group = new THREE.Group();
    group.name = chair ? 'Armchair' : 'Sofa';
    group.position.set(x, y, z);
    group.rotation.y = rot;
    dest.add(group);
    const put = (name, u, h, v, ww, hh, dd, r = 0, material = m.oak) =>
      r ? round(name, u, h, v, ww, hh, dd, r, material, 0, group) : box(name, u, h, v, ww, hh, dd, material, 0, group);

    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      put('Seat foot', a * (w / 2 - 0.075), 0.16, b * (dep / 2 - 0.075), 0.058, 0.32, 0.058, 0.012, m.darkOak);
    }
    put('Seat timber base', 0, 0.33, 0, w, 0.085, dep, 0.018, m.darkOak);
    const backV = dep / 2 - 0.045;
    put('Cane back', 0, 0.61, backV, w - 0.09, 0.46, 0.038, 0.014, m.cane);
    put('Back crest rail', 0, 0.865, backV, w + 0.04, 0.06, 0.075, 0.016, m.oak);
    for (const a of [-1, 1]) put('Back stile', a * (w / 2 - 0.028), 0.61, backV, 0.058, 0.51, 0.075, 0.012, m.oak);
    for (const a of [-1, 1]) {
      put('Armrest', a * (w / 2 - 0.038), 0.635, -0.015, 0.072, 0.045, dep - 0.03, 0.014, m.oak);
      put('Arm front post', a * (w / 2 - 0.038), 0.36, -(dep / 2 - 0.075), 0.062, 0.56, 0.058, 0.012, m.oak);
      put('Arm rear post', a * (w / 2 - 0.038), 0.47, backV - 0.02, 0.058, 0.44, 0.058, 0.012, m.oak);
    }
    const n = chair ? 1 : 3, bay = (w - 0.16) / n;
    for (let i = 0; i < n; i++) {
      const u = -w / 2 + 0.08 + (i + 0.5) * bay;
      put('Seat cushion', u, 0.445, -0.05, bay - 0.022, 0.14, dep - 0.20, 0.036, m.linen);
      put('Back cushion', u, 0.65, dep / 2 - 0.155, bay - 0.035, 0.26, 0.14, 0.04, m.linen);
    }
    if (!chair) {
      const c1 = put('Accent cushion', -w * 0.28, 0.64, dep * 0.06, 0.34, 0.30, 0.13, 0.045, m.sage);
      c1.rotation.z = -0.15;
      const c2 = put('Accent cushion', w * 0.28, 0.65, dep * 0.05, 0.35, 0.32, 0.13, 0.045, accent);
      c2.rotation.z = 0.15;
    } else {
      const c = put('Lumbar cushion', 0, 0.625, dep * 0.02, w * 0.42, 0.22, 0.12, 0.04, accent);
      c.rotation.z = 0.04;
    }
    return group;
  }

  function lamp(x, y, z, s = 0.27, dest = root) {
    cyl('Lamp base', x, y + 0.02, z, s * 0.27, s * 0.31, 0.04, m.brass, dest);
    cyl('Lamp stem', x, y + s * 0.45, z, s * 0.055, s * 0.068, s * 0.80, m.charcoal, dest);
    const shade = cyl('Tapered shade', x, y + s * 0.98, z, s * 0.32, s * 0.54, s * 0.45, m.shadeGlow, dest);
    shade.castShadow = false;
    cyl('Lamp collar', x, y + s * 0.75, z, s * 0.54, s * 0.54, 0.01, m.brass, dest);
  }

  function fan(x, ceilingY, z, scale = 1, dest = root) {
    const y = ceilingY - 0.24;
    cyl('Fan canopy', x, ceilingY - 0.03, z, 0.11, 0.11, 0.06, m.darkOak, dest, false);
    cyl('Fan rod', x, y + 0.10, z, 0.024, 0.024, 0.15, m.charcoal, dest, false);
    cyl('Fan motor', x, y, z, 0.12, 0.14, 0.095, m.oak, dest, false);
    cyl('Frosted pendant globe', x, y - 0.065, z, 0.068, 0.085, 0.045, m.shadeGlow, dest, false);
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3 + 0.3, r = 0.34 * scale;
      round('Fan blade', x + Math.sin(a) * r, y - 0.012, z + Math.cos(a) * r, 0.12 * scale, 0.018, 0.53 * scale, 0.008, m.paleOak, a, dest, false);
    }
  }

  function flushLight(x, ceilingY, z, dest = root) {
    cyl('Ceiling bezel', x, ceilingY - 0.024, z, 0.145, 0.145, 0.046, m.oak, dest, false);
    cyl('Frosted pendant globe', x, ceilingY - 0.052, z, 0.130, 0.130, 0.016, m.shadeGlow, dest, false);
  }

  return { m, rand, canvasTex, box, round, cyl, tube, orb, torus, plant, rug, seat, lamp, fan, flushLight };
}
