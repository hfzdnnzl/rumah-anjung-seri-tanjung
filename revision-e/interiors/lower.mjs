import * as THREE from 'three';
import { lowerFFL, lowerCeiling } from '../layout.mjs';

export function furnishLower(tk) {
  const { m, box, round, cyl, tube, orb, torus, plant, rug, seat, lamp, fan, flushLight } = tk;
  const G = new THREE.Group(); G.name = 'Lower furnishings · Revision E';
  const F = lowerFFL, C = lowerCeiling, PI = Math.PI;
  const at = (x, z, a, u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];

  function diningChair(x, z, a) {
    const b = (u, y, v, w, h, d, mat, r = 0.010) => {
      const [px, pz] = at(x, z, a, u, v);
      return round('Dining chair', px, F + y, pz, w, h, d, r, mat, a, G);
    };
    for (const i of [-1, 1]) for (const j of [-1, 1]) b(i * 0.18, 0.215, j * 0.15, 0.044, 0.43, 0.044, m.darkOak, 0.008);
    b(0, 0.42, 0, 0.45, 0.065, 0.39, m.oak);
    b(0, 0.47, -0.005, 0.40, 0.055, 0.35, m.linen, 0.015);
    for (const i of [-1, 1]) b(i * 0.19, 0.67, 0.16, 0.048, 0.55, 0.056, m.darkOak, 0.008);
    b(0, 0.77, 0.155, 0.36, 0.23, 0.022, m.cane, 0.008);
    b(0, 0.90, 0.16, 0.44, 0.042, 0.055, m.oak, 0.010);
  }

  function lantern(x, z, y, diam) {
    tube('Lantern cord', [x, y + 0.12, z], [x, C, z], 0.010, m.darkOak, G);
    const shadeGeo = new THREE.CylinderGeometry(diam * 0.34, diam * 0.60, 0.23, 30, 1, true);
    const shade = new THREE.Mesh(shadeGeo, m.cane);
    shade.position.set(x, y, z); shade.material.side = THREE.DoubleSide; shade.castShadow = true; G.add(shade);
    for (let k = 0; k < 24; k++) {
      const a = k * PI / 12;
      tube('Lantern rib', [x + Math.cos(a) * diam * 0.34, y + 0.115, z + Math.sin(a) * diam * 0.34],
        [x + Math.cos(a) * diam * 0.60, y - 0.115, z + Math.sin(a) * diam * 0.60], 0.005, m.darkOak, G);
    }
    torus('Lantern rim', x, y + 0.115, z, diam * 0.343, 0.012, m.darkOak, 'y', G);
    torus('Lantern rim', x, y - 0.115, z, diam * 0.603, 0.014, m.darkOak, 'y', G);
    orb('Frosted pendant globe', x, y - 0.035, z, 0.068, 0.075, 0.068, m.shadeGlow, G);
  }

  // 1. LIVING ROOM (x: 2.05..7.30, z: 0..4.45 — 23.36 m2). Aligned zero-post obstruction, 0.90 m door at front.
  rug(4.25, F, 2.72, 3.20, 2.85, '#c8a982', '#8f6948', '#a87d56', G);
  seat(5.45, F, 2.75, 2.40, PI / 2, { accent: m.ochre, dest: G });
  seat(4.15, F, 1.30, 0.82, PI - 0.10, { chair: true, accent: m.ochre, dest: G });
  round('Coffee table', 3.92, F + 0.39, 2.75, 0.74, 0.058, 1.24, 0.016, m.oak, 0, G);
  for (const [dx, dz] of [[-0.28, -0.48], [0.28, -0.48], [0.28, 0.48], [-0.28, 0.48]]) {
    tube('Coffee table leg', [3.92 + dx, F + 0.02, 2.75 + dz], [3.92 + dx * 0.85, F + 0.38, 2.75 + dz * 0.85], 0.030, m.darkOak, G);
  }
  cyl('Tray', 3.90, F + 0.43, 2.65, 0.15, 0.16, 0.032, m.darkOak, G);
  orb('Ceramic vase', 3.85, F + 0.50, 2.64, 0.065, 0.082, 0.065, m.clay, G);
  cyl('Cup', 4.02, F + 0.46, 2.86, 0.045, 0.042, 0.06, m.porcelain, G);
  // Wall-mounted 65-inch Smart TV on x=2.05 partition facing +X, credenza & soundbar.
  box('TV mount', 2.135, F + 1.30, 2.75, 0.04, 0.34, 0.56, m.charcoal, 0, G);
  round('Smart TV frame', 2.175, F + 1.30, 2.75, 0.035, 0.84, 1.46, 0.010, m.charcoal, 0, G);
  box('Smart TV OLED panel', 2.196, F + 1.30, 2.75, 0.008, 0.79, 1.41, m.tvGlow, 0, G, false);
  round('Soundbar', 2.29, F + 0.55, 2.75, 0.09, 0.055, 0.82, 0.012, m.charcoal, 0, G);
  round('Media credenza', 2.34, F + 0.35, 2.75, 0.40, 0.34, 1.65, 0.015, m.oak, 0, G);
  for (const z of [2.22, 2.75, 3.28]) box('Credenza cane', 2.548, F + 0.35, z, 0.018, 0.27, 0.48, m.cane, 0, G);
  plant(6.72, F, 0.58, 1.15, G);
  lantern(4.10, 2.75, 2.66, 0.56);

  // 2. DINING ROOM (x: -7.30..-2.20, z: 0..4.45 — 22.70 m2).
  const tx = -4.75, tz = 2.15;
  round('Dining table', tx, F + 0.745, tz, 2.55, 0.062, 0.96, 0.022, m.oak, 0, G);
  for (const dx of [-1.05, 1.05]) for (const dz of [-0.34, 0.34]) round('Table leg', tx + dx, F + 0.36, tz + dz, 0.085, 0.70, 0.085, 0.012, m.darkOak, 0, G);
  for (const dz of [-0.35, 0.35]) box('Table apron', tx, F + 0.67, tz + dz, 2.25, 0.095, 0.048, m.darkOak, 0, G);
  for (const dx of [-0.86, 0, 0.86]) {
    diningChair(tx + dx, tz - 0.78, PI);
    diningChair(tx + dx, tz + 0.78, 0);
    for (const dz of [-0.27, 0.27]) {
      box('Placemat', tx + dx, F + 0.78, tz + dz, 0.36, 0.010, 0.24, m.cane, 0, G, false);
      cyl('Plate', tx + dx, F + 0.798, tz + dz, 0.105, 0.105, 0.016, m.porcelain, G, false);
    }
  }
  box('Table runner', tx, F + 0.78, tz, 2.36, 0.012, 0.22, m.sage, 0, G, false);
  orb('Table vase', tx, F + 0.86, tz, 0.11, 0.10, 0.11, m.clay, G);
  round('Dining sideboard', -4.05, F + 0.42, 4.10, 1.45, 0.82, 0.44, 0.015, m.oak, 0, G);
  for (const dx of [-0.46, 0, 0.46]) box('Sideboard cane', -4.05 + dx, F + 0.45, 3.875, 0.42, 0.62, 0.016, m.cane, 0, G);
  plant(-6.68, F, 0.62, 1.05, G);
  lantern(tx, tz, 2.66, 0.60);

  // 3. DOWNSTAIRS STUDY (x: -7.30..-4.35, z: 4.45..8.40 — 11.65 m2).
  const sx = -5.80, sz = 7.82;
  round('Study desk top', sx, F + 0.745, sz, 1.60, 0.048, 0.72, 0.016, m.oak, 0, G);
  for (const dx of [-0.70, 0.70]) for (const dz of [-0.28, 0.28]) box('Desk leg', sx + dx, F + 0.365, sz + dz, 0.052, 0.73, 0.052, m.darkOak, 0, G);
  round('Desk drawers', sx + 0.48, F + 0.62, sz, 0.42, 0.20, 0.62, 0.012, m.paleOak, 0, G);
  box('Desk mat', sx - 0.12, F + 0.774, sz - 0.05, 0.72, 0.008, 0.38, m.sage, 0, G, false);
  round('Laptop base', sx - 0.12, F + 0.786, sz - 0.02, 0.34, 0.016, 0.24, 0.005, m.steel, 0, G);
  const lScreen = round('Laptop screen', sx - 0.12, F + 0.895, sz + 0.095, 0.34, 0.22, 0.014, 0.005, m.charcoal, 0, G);
  lScreen.rotation.x = 0.18;
  const lGlow = box('Laptop display', sx - 0.12, F + 0.896, sz + 0.086, 0.31, 0.19, 0.005, m.tvGlow, 0, G, false);
  lGlow.rotation.x = 0.18;
  lamp(sx - 0.62, F + 0.77, sz + 0.10, 0.26, G);
  plant(sx + 0.60, F + 0.77, sz + 0.12, 0.40, G);
  // Ergonomic swivel task chair (5-star base + gas lift + contoured back).
  const cx = -5.80, cz = 7.06;
  cyl('Chair hub', cx, F + 0.09, cz, 0.036, 0.044, 0.06, m.charcoal, G);
  cyl('Chair lift', cx, F + 0.28, cz, 0.026, 0.026, 0.34, m.steel, G);
  for (let i = 0; i < 5; i++) {
    const a = i * PI * 2 / 5;
    tube('Chair leg', [cx, F + 0.08, cz], [cx + Math.cos(a) * 0.26, F + 0.045, cz + Math.sin(a) * 0.26], 0.016, m.charcoal, G);
    cyl('Caster', cx + Math.cos(a) * 0.26, F + 0.024, cz + Math.sin(a) * 0.26, 0.022, 0.022, 0.024, m.charcoal, G);
  }
  round('Chair seat', cx, F + 0.46, cz, 0.48, 0.075, 0.46, 0.024, m.sage, 0, G);
  round('Chair back', cx, F + 0.76, cz - 0.21, 0.44, 0.42, 0.065, 0.025, m.sage, 0, G);
  for (const dx of [-0.24, 0.24]) round('Chair arm', cx + dx, F + 0.61, cz - 0.02, 0.045, 0.035, 0.28, 0.01, m.charcoal, 0, G);
  // East bookcase with varied books & baskets.
  box('Bookcase back', -4.43, F + 1.00, 6.20, 0.025, 1.98, 1.72, m.darkOak, 0, G);
  for (const z of [5.34, 6.20, 7.06]) box('Bookcase upright', -4.56, F + 1.00, z, 0.28, 1.98, 0.038, m.oak, 0, G);
  const bookColors = [m.rust, m.sage, m.ochre, m.slateBlue, m.linen, m.darkOak];
  for (let sh = 0; sh < 5; sh++) {
    const sy = F + 0.14 + sh * 0.41;
    box('Shelf', -4.56, sy, 6.20, 0.27, 0.028, 1.72, m.oak, 0, G);
    for (let i = 0; i < 14; i++) {
      if ((i + sh) % 5 === 0) continue;
      const bh = 0.16 + ((i * 7 + sh * 3) % 5) * 0.025;
      const bt = 0.035 + ((i + sh) % 3) * 0.012;
      box('Book', -4.53, sy + 0.015 + bh / 2, 5.42 + i * 0.112, 0.18, bh, bt, bookColors[(i + sh) % bookColors.length], 0, G);
    }
  }
  // Study reading lounge corner on west wall.
  rug(-5.48, F, 6.15, 1.70, 2.10, '#d8c7a6', '#8d6c4d', '#ad8a64', G);
  seat(-6.68, F, 6.15, 0.82, -PI / 2, { chair: true, accent: m.sage, dest: G });
  cyl('Side table', -6.72, F + 0.25, 6.86, 0.22, 0.22, 0.48, m.oak, G);
  flushLight(-5.80, C, 6.40, G);

  // 4. KITCHEN (x: -4.35..-0.60, z: 4.45..8.40 — 14.81 m2).
  // Freestanding east-wall fridge bay facing WEST into a 2.27 m clear aisle.
  function cabinet(x, z, w, d, rot = 0, style = 'drawer') {
    const p = (u, y, v, ww, hh, dd, mat) => {
      const [px, pz] = at(x, z, rot, u, v);
      return box('Cabinet part', px, F + y, pz, ww, hh, dd, mat, rot, G);
    };
    p(0, 0.055, 0.015, w - 0.04, 0.11, d - 0.06, m.darkOak);
    p(0, 0.455, 0.018, w - 0.008, 0.74, d - 0.036, m.oak);
    if (style === 'drawer') {
      for (const [yy, hh] of [[0.69, 0.18], [0.47, 0.24], [0.22, 0.23]]) {
        const [px, pz] = at(x, z, rot, 0, -d / 2 + 0.005);
        round('Drawer front', px, F + yy, pz, w - 0.02, hh, 0.026, 0.005, m.sageCabinet, rot, G);
        const [hx, hz] = at(x, z, rot, 0, -d / 2 - 0.018);
        box('Handle', hx, F + yy + 0.03, hz, w * 0.34, 0.014, 0.02, m.brass, rot, G, false);
      }
    } else if (style === 'doors') {
      for (const u of [-w / 4, w / 4]) {
        const [px, pz] = at(x, z, rot, u, -d / 2 + 0.005);
        round('Door front', px, F + 0.46, pz, w * 0.48, 0.70, 0.026, 0.005, m.oak, rot, G);
        const [hx, hz] = at(x, z, rot, u + (u < 0 ? w * 0.14 : -w * 0.14), -d / 2 - 0.018);
        box('Handle', hx, F + 0.65, hz, 0.014, 0.14, 0.02, m.brass, rot, G, false);
      }
    } else if (style === 'oven') {
      const [px, pz] = at(x, z, rot, 0, -d / 2 - 0.005);
      round('Oven body', px, F + 0.46, pz, w - 0.02, 0.69, 0.035, 0.008, m.applianceSide, rot, G);
      const [gx, gz] = at(x, z, rot, 0, -d / 2 - 0.025);
      round('Oven glass', gx, F + 0.42, gz, w - 0.10, 0.38, 0.018, 0.006, m.screen, rot, G);
      box('Oven handle', gx, F + 0.63, gz - (rot ? 0 : 0.02), w * 0.60, 0.018, 0.022, m.steel, rot, G);
    }
  }
  const counterTop = (x0, x1, z0, z1) => round('Quartz top', (x0 + x1) / 2, F + 0.86, (z0 + z1) / 2, x1 - x0, 0.055, z1 - z0, 0.008, m.stone, 0, G);

  // North sink run (x = -4.27..-1.48, z = 7.66..8.28).
  for (const [x, w, s] of [[-3.95, 0.60, 'drawer'], [-3.30, 0.64, 'doors'], [-2.60, 0.72, 'doors'], [-1.85, 0.70, 'drawer'], [-1.10, 0.72, 'drawer']]) cabinet(x, 7.96, w, 0.62, 0, s);
  counterTop(-4.28, -3.20, 7.63, 8.29); counterTop(-2.46, -0.66, 7.63, 8.29);
  counterTop(-3.21, -2.45, 7.63, 7.75); counterTop(-3.21, -2.45, 8.15, 8.29);
  round('Sink rim', -2.83, F + 0.88, 7.95, 0.66, 0.032, 0.46, 0.008, m.steel, 0, G);
  box('Sink basin', -2.83, F + 0.892, 7.95, 0.56, 0.018, 0.36, m.applianceSide, 0, G);
  tube('Tap riser', [-2.83, F + 0.89, 8.19], [-2.83, F + 1.17, 8.19], 0.013, m.brass, G);
  tube('Tap spout', [-2.83, F + 1.17, 8.19], [-2.83, F + 1.13, 8.01], 0.012, m.brass, G);
  plant(-3.98, F + 0.89, 8.02, 0.42, G);

  // West cooking run (x = -3.98, z = 4.78..7.56): hob, oven, chimney hood, upper wall cabinets.
  for (const [z, w, s] of [[5.15, 0.64, 'drawer'], [5.85, 0.68, 'oven'], [6.56, 0.66, 'drawer'], [7.24, 0.64, 'doors']]) cabinet(-3.97, z, w, 0.60, -PI / 2, s);
  counterTop(-4.28, -3.65, 4.78, 7.62);
  round('Induction hob', -3.95, F + 0.895, 5.85, 0.52, 0.018, 0.56, 0.006, m.screen, 0, G);
  for (const dx of [-0.12, 0.12]) for (const dz of [-0.13, 0.13]) torus('Burner ring', -3.95 + dx, F + 0.906, 5.85 + dz, 0.08, 0.005, m.steel, 'y', G);
  round('Chimney duct', -4.16, F + 2.15, 5.85, 0.24, 0.95, 0.34, 0.01, m.steel, 0, G);
  round('Range hood', -3.96, F + 1.62, 5.85, 0.52, 0.085, 0.72, 0.015, m.steel, 0, G);
  box('Hood light', -3.90, F + 1.575, 5.85, 0.08, 0.008, 0.44, m.ledGlow, 0, G, false);
  for (const [z, w] of [[5.10, 0.68], [6.66, 0.74]]) {
    round('Upper cabinet', -4.12, F + 1.92, z, 0.34, 0.74, w, 0.008, m.oak, 0, G);
    round('Upper door', -3.94, F + 1.92, z, 0.022, 0.70, w - 0.02, 0.005, m.sageCabinet, 0, G);
  }
  box('Kitchen backsplash', -4.275, F + 1.24, 6.20, 0.016, 0.70, 2.85, m.kitchenTile, 0, G, false).userData.fullOnly = true;
  box('North backsplash', -2.85, F + 1.04, 8.32, 2.85, 0.30, 0.016, m.kitchenTile, 0, G, false).userData.fullOnly = true;

  // Freestanding east-wall fridge bay (south of the L-counter) facing WEST into a 2.27 m clear aisle.
  const fx = -1.00, fz = 5.35;
  round('Fridge body', fx, F + 1.00, fz, 0.66, 1.98, 0.72, 0.02, m.applianceSide, 0, G);
  round('Fridge upper door', fx - 0.34, F + 1.32, fz, 0.048, 1.30, 0.69, 0.012, m.steel, 0, G);
  round('Fridge lower door', fx - 0.34, F + 0.33, fz, 0.048, 0.62, 0.69, 0.012, m.steel, 0, G);
  tube('Fridge handle', [fx - 0.38, F + 0.80, fz - 0.25], [fx - 0.38, F + 1.35, fz - 0.25], 0.012, m.charcoal, G);
  tube('Freezer handle', [fx - 0.38, F + 0.56, fz - 0.18], [fx - 0.38, F + 0.56, fz + 0.18], 0.011, m.charcoal, G);
  box('Fridge panel', fx - 0.368, F + 1.48, fz + 0.16, 0.008, 0.14, 0.10, m.screen, 0, G, false);

  // East Appliance Bay (x = -0.96, z = 6.05..7.63): L-shaped run clear of the fridge.
  for (const [z, w, s] of [[6.30, 0.50, 'doors'], [6.82, 0.54, 'drawer'], [7.34, 0.49, 'doors']]) cabinet(-0.96, z, w, 0.58, PI / 2, s);
  counterTop(-1.26, -0.66, 6.05, 7.63);
  box('East backsplash', -0.665, F + 1.24, 6.84, 0.016, 0.70, 1.58, m.kitchenTile, 0, G, false).userData.fullOnly = true;
  for (const [z, w] of [[6.47, 0.72], [7.21, 0.72]]) {
    round('Appliance upper cab', -0.82, F + 1.92, z, 0.32, 0.74, w, 0.008, m.oak, 0, G).userData.fullOnly = true;
    round('Appliance upper door', -0.99, F + 1.92, z, 0.022, 0.70, w - 0.02, 0.005, m.sageCabinet, 0, G).userData.fullOnly = true;
  }
  box('Under-cabinet LED', -0.85, F + 1.545, 6.84, 0.03, 0.008, 1.46, m.ledGlow, 0, G, false).userData.fullOnly = true;

  const on = F + 0.89;
  // Microwave (refined scale 0.34 x 0.27 x 0.46 m).
  round('Microwave body', -0.92, on + 0.135, 7.25, 0.34, 0.27, 0.46, 0.014, m.applianceSide, 0, G);
  round('Microwave door', -1.095, on + 0.135, 7.29, 0.024, 0.23, 0.33, 0.008, m.screen, 0, G);
  tube('Microwave handle', [-1.115, on + 0.07, 7.16], [-1.115, on + 0.20, 7.16], 0.008, m.steel, G);
  box('Microwave display', -1.098, on + 0.20, 7.07, 0.010, 0.035, 0.055, m.ledGlow, 0, G, false);
  // Rice cooker.
  cyl('Rice cooker', -0.94, on + 0.10, 6.85, 0.13, 0.11, 0.20, m.porcelain, G);
  orb('Rice cooker lid', -0.94, on + 0.205, 6.85, 0.132, 0.038, 0.132, m.charcoal, G);
  box('Rice cooker display', -1.06, on + 0.11, 6.85, 0.018, 0.045, 0.065, m.charcoal, 0, G);
  // Blender.
  round('Blender base', -0.94, on + 0.075, 6.51, 0.17, 0.15, 0.17, 0.022, m.applianceSide, 0, G);
  cyl('Blender jar', -0.94, on + 0.26, 6.51, 0.082, 0.065, 0.21, m.glass, G, false);
  cyl('Blender lid', -0.94, on + 0.37, 6.51, 0.084, 0.084, 0.024, m.charcoal, G);
  torus('Blender handle', -0.94, on + 0.26, 6.60, 0.055, 0.008, m.charcoal, 'x', G);
  // Air fryer.
  round('Air fryer body', -0.93, on + 0.155, 6.22, 0.28, 0.31, 0.28, 0.038, m.charcoal, 0, G);
  round('Air fryer basket', -1.075, on + 0.10, 6.22, 0.022, 0.15, 0.22, 0.016, m.applianceSide, 0, G);
  tube('Air fryer handle', [-1.105, on + 0.07, 6.22], [-1.105, on + 0.16, 6.22], 0.010, m.steel, G);
  flushLight(-2.45, C, 6.40, G);

  // 5. UTILITY & LOWER BATH (x: -0.60..2.05, z: 4.45..8.40).
  // Washer facing EAST (+X) on west utility wall.
  round('Washer', -0.25, F + 0.43, 5.15, 0.60, 0.86, 0.62, 0.016, m.porcelain, 0, G);
  const wDoor = cyl('Washer door', 0.06, F + 0.40, 5.15, 0.19, 0.19, 0.035, m.steel, G); wDoor.rotation.z = PI / 2;
  const wGlass = cyl('Washer glass', 0.08, F + 0.40, 5.15, 0.145, 0.145, 0.015, m.screen, G); wGlass.rotation.z = PI / 2;
  round('Laundry shelf', -0.35, F + 1.48, 5.15, 0.42, 0.038, 0.90, 0.008, m.oak, 0, G);

  // Bath 01: Door shifted left [-0.25, 0.60], shower west (-0.55..0.60, 7.25..8.35), WC north, vanity east (clear!).
  box('Bath tile west', -0.535, F + 1.15, 7.18, 0.016, 2.25, 2.35, m.bathWallSage, 0, G, false).userData.fullOnly = true;
  box('Bath tile north', 0.72, F + 1.15, 8.33, 2.52, 2.25, 0.016, m.bathWallSage, 0, G, false).userData.fullOnly = true;
  round('Shower base', 0.02, F + 0.03, 7.80, 1.12, 0.036, 1.08, 0.006, m.stone, 0, G, false);
  box('Shower glass', 0.60, F + 1.08, 7.80, 0.012, 2.08, 1.05, m.glass, 0, G, false);
  tube('Shower post', [0.60, F + 0.05, 8.32], [0.60, F + 2.12, 8.32], 0.014, m.brass, G);
  tube('Shower brace', [0.60, F + 2.04, 7.30], [-0.52, F + 2.04, 7.30], 0.012, m.brass, G);
  tube('Shower riser', [-0.51, F + 1.05, 7.80], [-0.51, F + 2.02, 7.80], 0.014, m.brass, G);
  tube('Shower arm', [-0.51, F + 2.02, 7.80], [-0.22, F + 2.02, 7.80], 0.013, m.brass, G);
  cyl('Rain head', -0.22, F + 2.00, 7.80, 0.10, 0.10, 0.018, m.brass, G);
  // WC at [1.15, 7.95].
  round('WC tank', 1.15, F + 0.54, 8.18, 0.36, 0.42, 0.18, 0.03, m.porcelain, 0, G);
  round('WC pedestal', 1.15, F + 0.21, 7.90, 0.34, 0.40, 0.44, 0.08, m.porcelain, 0, G);
  round('WC seat', 1.15, F + 0.41, 7.88, 0.36, 0.04, 0.46, 0.02, m.porcelain, 0, G);
  // East-wall floating vanity (clear of shifted door [-0.25, 0.60]!).
  round('Vanity cabinet', 1.74, F + 0.46, 6.65, 0.44, 0.52, 0.88, 0.016, m.oak, 0, G);
  round('Vanity top', 1.73, F + 0.74, 6.65, 0.48, 0.05, 0.92, 0.012, m.stone, 0, G);
  round('Vessel sink', 1.72, F + 0.81, 6.65, 0.32, 0.09, 0.44, 0.035, m.porcelain, 0, G);
  tube('Vanity tap', [1.92, F + 0.77, 6.65], [1.92, F + 0.98, 6.65], 0.012, m.brass, G);
  tube('Vanity spout', [1.92, F + 0.98, 6.65], [1.79, F + 0.96, 6.65], 0.010, m.brass, G);
  round('Mirror frame', 1.98, F + 1.44, 6.65, 0.03, 0.74, 0.74, 0.01, m.oak, 0, G);
  box('Mirror glass', 1.96, F + 1.44, 6.65, 0.008, 0.68, 0.68, m.mirror, 0, G, false);
  box('Mirror backlight', 1.985, F + 1.44, 6.65, 0.012, 0.78, 0.78, m.ledGlow, 0, G, false);
  flushLight(0.85, C, 6.95, G); flushLight(0.85, C, 5.20, G);

  // 6. GUEST BEDROOM 05 (x: 2.05..5.10, z: 4.45..8.40 — 12.05 m2) & MUDROOM (x: 5.10..7.30 — 8.69 m2).
  round('Guest bed base', 3.67, F + 0.24, 7.18, 1.56, 0.28, 2.02, 0.025, m.oak, 0, G);
  round('Guest mattress', 3.67, F + 0.43, 7.18, 1.50, 0.18, 1.96, 0.04, m.bone, 0, G);
  round('Guest duvet', 3.67, F + 0.48, 6.92, 1.54, 0.12, 1.40, 0.03, m.sage, 0, G);
  round('Guest throw', 3.67, F + 0.55, 6.45, 1.56, 0.03, 0.42, 0.01, m.ochre, 0, G);
  round('Guest headboard', 3.67, F + 0.78, 8.21, 1.62, 0.92, 0.06, 0.015, m.oak, 0, G);
  box('Guest cane head', 3.67, F + 0.84, 8.17, 1.46, 0.62, 0.02, m.cane, 0, G);
  for (const dx of [-0.38, 0.38]) round('Pillow', 3.67 + dx, F + 0.57, 7.90, 0.60, 0.14, 0.36, 0.045, m.bone, 0, G);
  round('Guest nightstand', 4.74, F + 0.26, 7.85, 0.38, 0.46, 0.40, 0.012, m.oak, 0, G);
  lamp(4.74, F + 0.49, 7.85, 0.24, G);
  round('Guest wardrobe', 2.38, F + 1.06, 6.95, 0.50, 2.08, 1.38, 0.014, m.oak, 0, G);
  for (const dz of [-0.33, 0.33]) box('Wardrobe cane', 2.635, F + 1.10, 6.95 + dz, 0.016, 1.75, 0.58, m.cane, 0, G);
  rug(3.67, F, 5.75, 1.60, 1.10, '#c8a982', '#8f6948', '#a87d56', G);
  flushLight(3.55, C, 6.35, G);

  // Mudroom bench & coat hooks (x = 5.10..7.30).
  round('Mudroom bench', 6.98, F + 0.44, 6.35, 0.44, 0.055, 1.35, 0.014, m.oak, 0, G);
  for (const dz of [-0.55, 0.55]) box('Bench leg', 6.98, F + 0.21, 6.35 + dz, 0.38, 0.42, 0.05, m.darkOak, 0, G);
  box('Coat rail', 7.21, F + 1.52, 6.35, 0.032, 0.12, 1.32, m.oak, 0, G);
  for (let i = 0; i < 5; i++) tube('Coat hook', [7.19, F + 1.52, 5.82 + i * 0.26], [7.11, F + 1.57, 5.82 + i * 0.26], 0.010, m.brass, G);
  flushLight(6.20, C, 6.35, G);

  // 7. OPEN VERANDA FURNITURE (Front Serambi).
  seat(-4.20, F, -1.15, 1.65, 0, { accent: m.ochre, dest: G });
  cyl('Serambi tea table', -2.95, F + 0.24, -1.15, 0.28, 0.28, 0.46, m.oak, G);
  seat(4.20, F, -1.15, 1.65, 0, { accent: m.ochre, dest: G });
  plant(-7.95, F, -1.45, 0.95, G);
  plant(7.95, F, -1.45, 0.95, G);

  return G;
}
