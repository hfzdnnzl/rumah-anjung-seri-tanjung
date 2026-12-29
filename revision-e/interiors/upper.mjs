import * as THREE from 'three';
import { upperFFL, upperCeiling } from '../layout.mjs';

export function furnishUpper(tk) {
  const { m, box, round, cyl, tube, orb, plant, rug, seat, lamp, fan, flushLight } = tk;
  const G = new THREE.Group(); G.name = 'Upper furnishings · Revision E';
  const F = upperFFL, C = upperCeiling;

  function bed(x, z, w, d, orientation, accent, secondary) {
    const N = orientation === 'north' ? 1 : -1, head = z + N * d * 0.52;
    round('Bed frame', x, F + 0.27, z, w + 0.08, 0.24, d + 0.06, 0.024, m.oak, 0, G);
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) box('Bed leg', x + dx * w * 0.40, F + 0.12, z + dz * d * 0.41, 0.065, 0.24, 0.065, m.darkOak, 0, G);
    round('Mattress', x, F + 0.46, z, w - 0.02, 0.18, d - 0.03, 0.055, m.bone, 0, G);
    const throwZ = z - N * d * 0.14;
    round('Duvet', x, F + 0.56, throwZ, w + 0.01, 0.06, d * 0.70, 0.022, accent, 0, G);
    for (const side of [-1, 1]) round('Duvet drape', x + side * w * 0.485, F + 0.47, throwZ, 0.055, 0.19, d * 0.67, 0.025, accent, 0, G);
    round('Bed runner', x, F + 0.60, z - N * d * 0.36, w + 0.03, 0.03, 0.28, 0.012, secondary, 0, G);
    for (const ix of [-1, 1]) {
      const px = w > 1.2 ? x + ix * w * 0.24 : x;
      if (w > 1.2 || ix === -1) round('Pillow', px, F + 0.62, z + N * d * 0.31, w > 1.2 ? w * 0.42 : w * 0.72, 0.13, 0.33, 0.05, m.bone, ix * 0.04, G);
    }
    if (w > 1.45) for (const ix of [-1, 1]) round('Cushion', x + ix * 0.22, F + 0.64, z + N * d * 0.17, 0.32, 0.14, 0.24, 0.042, secondary, ix * 0.09, G);
    round('Headboard', x, F + 0.72, head, w + 0.12, 0.94, 0.06, 0.015, m.oak, 0, G);
    box('Headboard cane', x, F + 0.84, head - N * 0.035, w - 0.02, 0.62, 0.02, m.cane, 0, G);
    box('Headboard cap', x, F + 1.20, head, w + 0.14, 0.045, 0.08, m.paleOak, 0, G);
  }

  function nightstand(x, z, w = 0.40, d = 0.40) {
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) box('Stand leg', x + dx * w * 0.38, F + 0.18, z + dz * d * 0.38, 0.04, 0.36, 0.04, m.darkOak, 0, G);
    round('Stand body', x, F + 0.35, z, w, 0.26, d, 0.012, m.oak, 0, G);
    round('Stand top', x, F + 0.495, z, w + 0.04, 0.04, d + 0.03, 0.01, m.paleOak, 0, G);
    box('Stand pull', x, F + 0.36, z + (z < 4 ? 0.21 : -0.21), 0.08, 0.015, 0.025, m.brass, 0, G, false);
    lamp(x, F + 0.515, z, 0.25, G);
  }

  function wardrobe(x, z, w, d, rot = 0, h = 2.12) {
    round('Wardrobe carcase', x, F + h / 2 + 0.03, z, w, h, d, 0.014, m.oak, rot, G);
    const X = (dx, dz) => [x + Math.cos(rot) * dx + Math.sin(rot) * dz, z - Math.sin(rot) * dx + Math.cos(rot) * dz];
    for (const k of [-1, 1]) {
      const [ax, az] = X(k * w * 0.24, d * 0.505);
      round('Wardrobe door', ax, F + h / 2 + 0.03, az, w * 0.47, h - 0.07, 0.022, 0.005, m.paleOak, rot, G);
      const [cx, cz] = X(k * w * 0.24, d * 0.522);
      box('Wardrobe cane', cx, F + h * 0.58, cz, w * 0.39, h * 0.58, 0.012, m.cane, rot, G);
      const [hx, hz] = X(k * 0.045, d * 0.545);
      box('Wardrobe handle', hx, F + 1.05, hz, 0.016, 0.14, 0.026, m.brass, rot, G, false);
    }
  }

  // 1. PRIMARY BEDROOM (x: -6.00..-1.60, z: 0..5.10 — 22.44 m2 — LARGEST BEDROOM).
  rug(-4.10, F, 1.85, 2.55, 2.25, '#727861', '#cfb287', '#c6ad82', G);
  bed(-4.10, 1.52, 1.85, 2.10, 'south', m.moss, m.ochre);
  nightstand(-5.32, 0.56, 0.42, 0.42);
  nightstand(-2.88, 0.56, 0.42, 0.42);
  round('End bench', -4.10, F + 0.42, 2.95, 1.25, 0.08, 0.44, 0.025, m.ochre, 0, G);
  for (const dx of [-0.50, 0.50]) for (const dz of [-0.15, 0.15]) box('Bench leg', -4.10 + dx, F + 0.20, 2.95 + dz, 0.045, 0.40, 0.045, m.darkOak, 0, G);
  wardrobe(-1.95, 2.15, 2.05, 0.54, -Math.PI / 2);
  // Reading armchair set in the northwest corner, facing back into the room.
  rug(-5.05, F, 4.00, 1.35, 1.20, '#cfc39f', '#8f7c5d', '#b09a70', G);
  seat(-5.25, F, 4.10, 0.82, -Math.PI / 4, { chair: true, accent: m.ochre, dest: G });
  cyl('Side stool', -4.50, F + 0.23, 3.92, 0.20, 0.20, 0.46, m.oak, G);
  plant(-5.58, F, 3.25, 0.85, G);
  fan(-4.05, C, 2.25, 1.05, G);

  // 2. PRIVATE ENSUITE (x: -6.00..-3.50, z: 5.10..8.40 — 8.25 m2).
  box('Ensuite tile north', -4.75, F + 1.15, 8.33, 2.40, 2.25, 0.016, m.bathWallClay, 0, G, false).userData.fullOnly = true;
  box('Ensuite tile west', -5.93, F + 1.15, 7.20, 0.016, 2.25, 2.30, m.bathWallClay, 0, G, false).userData.fullOnly = true;
  round('Ensuite tray', -5.35, F + 0.03, 7.72, 1.10, 0.036, 1.18, 0.006, m.stone, 0, G, false);
  box('Ensuite glass', -4.80, F + 1.06, 7.72, 0.012, 2.04, 1.10, m.glass, 0, G, false);
  tube('Shower post', [-4.80, F + 0.05, 8.26], [-4.80, F + 2.10, 8.26], 0.014, m.brass, G);
  tube('Shower riser', [-5.88, F + 1.02, 7.75], [-5.88, F + 2.02, 7.75], 0.014, m.brass, G);
  tube('Shower arm', [-5.88, F + 2.02, 7.75], [-5.56, F + 2.02, 7.75], 0.013, m.brass, G);
  cyl('Rain head', -5.56, F + 2.00, 7.75, 0.10, 0.10, 0.018, m.brass, G);
  round('Ensuite WC tank', -3.96, F + 0.54, 8.16, 0.38, 0.44, 0.19, 0.03, m.porcelain, 0, G);
  round('Ensuite WC bowl', -3.96, F + 0.22, 7.86, 0.35, 0.40, 0.46, 0.08, m.porcelain, 0, G);
  round('Ensuite vanity', -3.80, F + 0.46, 6.55, 0.48, 0.52, 0.98, 0.016, m.oak, 0, G);
  round('Ensuite top', -3.81, F + 0.74, 6.55, 0.52, 0.05, 1.02, 0.012, m.stone, 0, G);
  round('Ensuite basin', -3.82, F + 0.81, 6.55, 0.34, 0.09, 0.48, 0.035, m.porcelain, 0, G);
  tube('Ensuite tap', [-3.61, F + 0.77, 6.55], [-3.61, F + 0.98, 6.55], 0.012, m.brass, G);
  tube('Ensuite spout', [-3.61, F + 0.98, 6.55], [-3.74, F + 0.96, 6.55], 0.010, m.brass, G);
  round('Ensuite mirror frame', -3.57, F + 1.46, 6.55, 0.03, 0.78, 0.84, 0.01, m.oak, 0, G);
  box('Ensuite mirror', -3.59, F + 1.46, 6.55, 0.008, 0.72, 0.78, m.mirror, 0, G, false);
  box('Ensuite mirror LED', -3.565, F + 1.46, 6.55, 0.012, 0.82, 0.88, m.ledGlow, 0, G, false);
  flushLight(-4.65, C, 6.80, G);

  // 3. BEDROOM 03 (x: -3.50..-0.35, z: 5.10..8.40 — 10.40 m2).
  rug(-2.15, F, 6.80, 1.80, 1.50, '#7d8d83', '#e1d4ba', '#ded3b7', G);
  bed(-2.15, 7.28, 1.44, 1.96, 'north', m.slateBlue, m.bone);
  nightstand(-3.14, 7.98, 0.36, 0.36);
  wardrobe(-0.68, 7.15, 1.40, 0.50, -Math.PI / 2);
  fan(-1.95, C, 6.70, 0.88, G);

  // 4. SHARED BATH 02 (x: -0.35..2.05, z: 5.20..8.40 — 7.68 m2).
  box('Shared tile north', 0.85, F + 1.15, 8.33, 2.30, 2.25, 0.016, m.bathWallSage, 0, G, false).userData.fullOnly = true;
  box('Shared tile west', -0.28, F + 1.15, 7.25, 0.016, 2.25, 2.20, m.bathWallSage, 0, G, false).userData.fullOnly = true;
  round('Shared tray', 0.28, F + 0.03, 7.76, 1.10, 0.036, 1.10, 0.006, m.stone, 0, G, false);
  box('Shared glass', 0.83, F + 1.06, 7.76, 0.012, 2.04, 1.04, m.glass, 0, G, false);
  tube('Shared post', [0.83, F + 0.05, 8.28], [0.83, F + 2.10, 8.28], 0.014, m.brass, G);
  tube('Shared riser', [-0.24, F + 1.02, 7.76], [-0.24, F + 2.02, 7.76], 0.014, m.brass, G);
  tube('Shared arm', [-0.24, F + 2.02, 7.76], [0.06, F + 2.02, 7.76], 0.013, m.brass, G);
  cyl('Shared head', 0.06, F + 2.00, 7.76, 0.10, 0.10, 0.018, m.brass, G);
  round('Shared WC tank', 1.56, F + 0.54, 8.16, 0.36, 0.42, 0.18, 0.03, m.porcelain, 0, G);
  round('Shared WC bowl', 1.56, F + 0.22, 7.88, 0.34, 0.40, 0.44, 0.08, m.porcelain, 0, G);
  round('Shared vanity', 1.74, F + 0.46, 6.40, 0.46, 0.52, 0.88, 0.016, m.oak, 0, G);
  round('Shared top', 1.73, F + 0.74, 6.40, 0.50, 0.05, 0.92, 0.012, m.stone, 0, G);
  round('Shared basin', 1.72, F + 0.81, 6.40, 0.32, 0.09, 0.44, 0.035, m.porcelain, 0, G);
  tube('Shared tap', [1.92, F + 0.77, 6.40], [1.92, F + 0.98, 6.40], 0.012, m.brass, G);
  tube('Shared spout', [1.92, F + 0.98, 6.40], [1.79, F + 0.96, 6.40], 0.010, m.brass, G);
  round('Shared mirror frame', 1.98, F + 1.44, 6.40, 0.03, 0.74, 0.74, 0.01, m.oak, 0, G);
  box('Shared mirror', 1.96, F + 1.44, 6.40, 0.008, 0.68, 0.68, m.mirror, 0, G, false);
  box('Shared mirror LED', 1.985, F + 1.44, 6.40, 0.012, 0.78, 0.78, m.ledGlow, 0, G, false);
  flushLight(0.85, C, 6.80, G);

  // 5. BEDROOM 02 (x: 2.05..6.00, z: 0..4.25 — 16.79 m2).
  rug(4.25, F, 1.85, 2.20, 1.70, '#b07d5a', '#e3c7a1', '#ead0ab', G);
  bed(4.25, 1.48, 1.60, 2.06, 'south', m.rust, m.linen);
  nightstand(3.16, 0.54, 0.38, 0.38);
  nightstand(5.34, 0.54, 0.38, 0.38);
  wardrobe(2.38, 1.95, 1.50, 0.50, Math.PI / 2);
  fan(4.25, C, 2.25, 0.98, G);

  // 6. BEDROOM 04 (x: 2.05..6.00, z: 4.25..8.40 — 16.39 m2).
  rug(4.25, F, 6.65, 2.15, 1.65, '#aca378', '#eee0bb', '#e6d4a4', G);
  bed(4.25, 7.25, 1.50, 2.00, 'north', m.indigo, m.ochre);
  nightstand(3.18, 7.98, 0.38, 0.38);
  nightstand(5.32, 7.98, 0.38, 0.38);
  wardrobe(2.38, 6.60, 1.50, 0.50, Math.PI / 2);
  fan(4.25, C, 6.30, 0.95, G);

  // 7. HALL & CENTERED ANJUNG BALCONY.
  rug(1.30, F, 2.85, 0.72, 2.40, '#b5a07a', '#ead7ad', '#e4c89a', G);
  flushLight(0.10, C, 0.75, G); flushLight(1.30, C, 2.85, G); flushLight(0.10, C, 4.80, G);
  // Balcony timber & cane lounge chairs + side table (x: -1.70..1.70, z: -1.75..0).
  for (const bx of [-1.02, 1.02]) {
    const rot = bx < 0 ? 0.32 : -0.32;
    const atB = (u, v) => [bx + u * Math.cos(rot) + v * Math.sin(rot), -0.92 - u * Math.sin(rot) + v * Math.cos(rot)];
    for (const dx of [-0.26, 0.26]) for (const dz of [-0.24, 0.24]) {
      const [lx, lz] = atB(dx, dz);
      box('Balcony leg', lx, F + 0.18, lz, 0.045, 0.36, 0.045, m.darkOak, rot, G);
    }
    round('Balcony chair frame', bx, F + 0.32, -0.92, 0.66, 0.07, 0.62, 0.015, m.darkOak, rot, G);
    round('Balcony chair seat', bx, F + 0.39, -0.92, 0.58, 0.08, 0.54, 0.022, m.linen, rot, G);
    const [kx, kz] = atB(0, -0.27);
    round('Balcony chair back', kx, F + 0.60, kz, 0.62, 0.36, 0.045, 0.012, m.cane, rot, G);
    for (const dx of [-0.29, 0.29]) {
      const [ax, az] = atB(dx, 0);
      round('Balcony chair arm', ax, F + 0.52, az, 0.048, 0.036, 0.54, 0.01, m.oak, rot, G);
    }
  }
  cyl('Balcony tea table', 0, F + 0.23, -1.02, 0.25, 0.25, 0.45, m.oak, G);
  plant(-1.35, F, -1.40, 0.55, G);

  return G;
}
