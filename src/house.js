// Architecture shell: plinth, walls, facades, verandah, railings and staircase.
import * as THREE from 'three';
import layout from '../layout.json';

export const G = 0.9;       // ground floor finished level
export const GC = 3.9;      // ground ceiling / underside of upper slab
export const U = 4.2;       // upper floor finished level
export const UC = 7.05;     // upper ceiling
export const EXT = 0.22;    // exterior wall thickness
export const INT = 0.16;    // interior wall thickness

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function getWindowSpec(w) {
  const id = w.id;
  let style = 'casement';
  if (['W02', 'W07', 'W14', 'W17', 'W20', 'W24', 'W27'].includes(id)) style = 'high';
  if (['W04', 'W05'].includes(id)) style = 'tall';
  if (['W12', 'W13'].includes(id)) style = 'service';
  if (id === 'W11') style = 'desk';
  if (['W15', 'W18', 'W22', 'W25'].includes(id)) style = 'triple';
  if (id === 'W21') style = 'grand';
  let y0, y1;
  if (w.floor === 'G') {
    if (style === 'high') { y0 = 2.8; y1 = 3.5; }
    else if (style === 'tall') { y0 = 1.55; y1 = 4.05; }
    else if (style === 'service') { y0 = 2.2; y1 = 3.55; }
    else { y0 = 1.75; y1 = 3.55; }
  } else {
    y0 = w.sill; y1 = w.head;
  }
  return { style, y0, y1 };
}

function facadeOf(w) {
  if (w.wall === 'z') return { axis: 'z', at: w.at, out: w.at === 0 ? -1 : 1 };
  return { axis: 'x', at: w.at, out: w.at < 0 ? -1 : 1 };
}

// facade-relative helpers: u runs along the wall, n is outward offset, d is thickness along normal
function fbox(kit, group, wall, mat, u, y, n, w, h, d, opts = {}) {
  if (wall.axis === 'z') kit.box(group, mat, u, y, wall.at + wall.out * n, w, h, d, opts);
  else kit.box(group, mat, wall.at + wall.out * n, y, u, d, h, w, opts);
}
function fplane(kit, group, wall, mat, u, y, n, w, h, opts = {}) {
  const rotY = wall.axis === 'z' ? (wall.out > 0 ? 0 : Math.PI) : (wall.out > 0 ? Math.PI / 2 : -Math.PI / 2);
  if (wall.axis === 'z') kit.plane(group, mat, u, y, wall.at + wall.out * n, w, h, { ...opts, rot: opts.rot || [0, rotY, 0] });
  else kit.plane(group, mat, wall.at + wall.out * n, y, u, w, h, { ...opts, rot: opts.rot || [0, rotY, 0] });
}
function frot(wall, sw, sd, sn = 0) {
  // return a Vector3 for objects that need world coordinates
  if (wall.axis === 'z') return V3(sw, 0, wall.at + wall.out * sn);
  return V3(wall.at + wall.out * sn, 0, sw);
}

function addShutter(kit, M, group, wall, u, y, n, w, h) {
  // carved solid shutter panel opened flat against the wall
  const t = 0.055;
  fbox(kit, group, wall, M.woodDark, u, y, n, w, h, t);
  fplane(kit, group, wall, M.woodCarved, u, y, n + t / 2 + 0.003, w - 0.09, h - 0.1);
  // battens
  fbox(kit, group, wall, M.woodMid, u, y + h / 2 - 0.09, n + t / 2 + 0.01, w - 0.04, 0.07, 0.025);
  fbox(kit, group, wall, M.woodMid, u, y - h / 2 + 0.09, n + t / 2 + 0.01, w - 0.04, 0.07, 0.025);
  // brass hinges/studs
  for (const dy of [-h * 0.3, h * 0.3]) {
    fbox(kit, group, wall, M.goldAged, u - w * 0.42, y + dy, n + t / 2 + 0.018, 0.04, 0.09, 0.02);
  }
}

export function addWindow(kit, M, group, w) {
  const wall = facadeOf(w);
  const { style, y0, y1 } = getWindowSpec(w);
  const u0 = w.from, u1 = w.to;
  const u = (u0 + u1) / 2, width = u1 - u0, height = y1 - y0;
  const fr = 0.085;
  let transomH = 0.42, lights = 2, shutters = true, bottomPanel = 0, hood = true;
  if (style === 'high') { transomH = 0; lights = 2; shutters = false; hood = false; }
  if (style === 'tall') { transomH = 0.5; lights = 3; shutters = false; bottomPanel = 0.42; hood = true; }
  if (style === 'triple') { transomH = 0.45; lights = 3; shutters = false; }
  if (style === 'grand') { transomH = 0.55; lights = 5; shutters = false; }
  if (style === 'service') { transomH = 0.3; lights = 2; shutters = false; hood = false; }
  if (style === 'desk') { transomH = 0.38; lights = 2; shutters = false; }
  if (['W12', 'W13', 'W14', 'W11'].includes(w.id)) shutters = false;
  const yT = y1 - transomH;

  // outer frame & reveals
  const nd = style === 'grand' ? 0.26 : 0.2;
  fbox(kit, group, wall, M.woodDark, u0 + fr / 2, y0 + height / 2, 0.01, fr, height + fr, nd);
  fbox(kit, group, wall, M.woodDark, u1 - fr / 2, y0 + height / 2, 0.01, fr, height + fr, nd);
  fbox(kit, group, wall, M.woodDark, u, y1 - fr / 2, 0.01, width, fr, nd);
  fbox(kit, group, wall, M.woodDark, u, y0 + fr / 2, 0.01, width, fr, nd);
  // sill and hood
  fbox(kit, group, wall, M.woodDark, u, y0 - 0.055, 0.1, width + 0.28, 0.11, 0.3);
  fbox(kit, group, wall, M.woodMid, u, y0 - 0.005, 0.16, width + 0.2, 0.035, 0.14);
  if (hood) {
    fbox(kit, group, wall, M.woodDark, u, y1 + 0.085, 0.09, width + 0.34, 0.13, 0.28);
    fbox(kit, group, wall, M.woodMid, u, y1 + 0.17, 0.12, width + 0.24, 0.04, 0.2);
    // small brackets under hood
    for (const s of [-1, 1]) {
      fbox(kit, group, wall, M.woodDark, u + s * (width / 2 + 0.09), y1 - 0.03, 0.11, 0.08, 0.2, 0.16);
    }
  }
  // transom rail and panel
  if (transomH > 0) {
    fbox(kit, group, wall, M.woodDark, u, yT, 0.0, width, 0.08, nd);
    fbox(kit, group, wall, M.woodDark, u, yT + transomH / 2, -0.02, width - 0.1, transomH - 0.08, 0.1);
    fplane(kit, group, wall, M.woodCarved, u, yT + transomH / 2, 0.045, width - 0.22, transomH - 0.16);
    // vertical mullions over transom
    for (const mx of mullionPositions(u0, u1, lights)) {
      fbox(kit, group, wall, M.woodDark, mx, yT + transomH / 2, 0.07, 0.055, transomH, 0.09);
      fbox(kit, group, wall, M.goldAged, mx, yT + 0.02, 0.11, 0.085, 0.035, 0.05);
    }
  }
  // glass area
  const gy0 = y0 + fr + (bottomPanel ? bottomPanel : 0.02), gy1 = (transomH > 0 ? yT - 0.04 : y1 - fr);
  fplane(kit, group, wall, M.glass, u, (gy0 + gy1) / 2, 0.0, width - fr * 1.6, Math.max(0.1, gy1 - gy0), { uv: 'none' });
  // bottom carved panel for tall windows
  if (bottomPanel) {
    fbox(kit, group, wall, M.woodDark, u, y0 + fr + bottomPanel / 2, 0.0, width - 0.1, bottomPanel - 0.02, 0.11);
    fplane(kit, group, wall, M.woodCarved, u, y0 + fr + bottomPanel / 2, 0.058, width - 0.24, bottomPanel - 0.12);
  }
  // vertical mullions in glass area
  for (const mx of mullionPositions(u0 + fr, u1 - fr, lights)) {
    fbox(kit, group, wall, M.woodDark, mx, (gy0 + gy1) / 2, 0.045, 0.055, gy1 - gy0, 0.085);
  }
  // horizontal glazing bar for tall/grand/high
  if (style === 'tall') {
    for (const my of [y0 + 1.25, y0 + 2.05, y0 + 2.85]) fbox(kit, group, wall, M.woodDark, u, my, 0.045, width - 0.14, 0.045, 0.08);
  } else if (style === 'grand') {
    for (const my of [y0 + 1.4, y0 + 2.4]) fbox(kit, group, wall, M.woodDark, u, my, 0.05, width - 0.14, 0.07, 0.1);
  } else if (style === 'high') {
    fbox(kit, group, wall, M.woodDark, u, (gy0 + gy1) / 2, 0.045, width - 0.14, 0.045, 0.08);
  }
  // interior sill & architrave
  fbox(kit, group, wall, M.woodDark, u, y0 - 0.04, -0.14, width + 0.16, 0.07, 0.14);
  fbox(kit, group, wall, M.woodMid, u, y0 + 0.005, -0.1, width + 0.08, 0.035, 0.08);
  // brass corner studs
  for (const su of [-1, 1]) for (const sy of [-1, 1]) {
    fbox(kit, group, wall, M.goldAged, u + su * (width / 2 - 0.07), y1 - 0.07 + (sy < 0 ? 0 : 0), 0.125, 0.045, 0.045, 0.02);
  }
  // side pilasters for triple/grand
  if (style === 'triple' || style === 'grand') {
    for (const s of [-1, 1]) {
      fbox(kit, group, wall, M.woodDark, u + s * (width / 2 + 0.13), (y0 + y1) / 2, 0.06, 0.16, height + 0.35, 0.24);
      fbox(kit, group, wall, M.woodMid, u + s * (width / 2 + 0.13), y1 + 0.06, 0.09, 0.22, 0.11, 0.28);
      fbox(kit, group, wall, M.goldAged, u + s * (width / 2 + 0.13), y0 + 0.18, 0.19, 0.12, 0.06, 0.04);
    }
  }
  // open carved shutters
  if (shutters) {
    const sh = Array.from(new Set([Math.max(0.12, (yT - y0) - 0.1), Math.min(0.58, width * 0.26)]));
    const sw = Math.max(0.12, Math.min(0.54, width * 0.25));
    const shh = (yT - y0) - 0.06;
    const sy = (y0 + yT) / 2;
    fbox(kit, group, wall, M.goldAged, u0 - 0.025, sy + shh * 0.3, 0.12, 0.07, 0.12, 0.05);
    fbox(kit, group, wall, M.goldAged, u0 - 0.025, sy - shh * 0.3, 0.12, 0.07, 0.12, 0.05);
    addShutter(kit, M, group, wall, u0 - sw / 2 - 0.06, sy, 0.16, sw, shh);
    addShutter(kit, M, group, wall, u1 + sw / 2 + 0.06, sy, 0.16, sw, shh);
  }
  // under-window carved wainscot
  const floorY = w.floor === 'G' ? G : U;
  const avail = y0 - 0.11 - (floorY + 0.08);
  if (avail > 0.25) {
    const ph = Math.min(0.72, avail);
    const py = y0 - 0.11 - ph / 2;
    fbox(kit, group, wall, M.woodDark, u, py, 0.03, width + 0.12, ph + 0.08, 0.08);
    fplane(kit, group, wall, M.woodCarved, u, py, 0.075, width - 0.06, ph - 0.06);
    fbox(kit, group, wall, M.woodMid, u, py + ph / 2 + 0.02, 0.09, width + 0.22, 0.06, 0.1);
    fbox(kit, group, wall, M.goldAged, u, py, 0.095, 0.06, 0.06, 0.02);
  }
  // brass medallion in transom centre
  if (transomH > 0 && (style === 'triple' || style === 'casement' || style === 'grand')) {
    fbox(kit, group, wall, M.goldAged, u, yT + transomH / 2, 0.1, 0.14, 0.14, 0.035, { rot: [0, 0, Math.PI / 4] });
  }
}

function mullionPositions(u0, u1, lights) {
  const out = [];
  for (let i = 1; i < lights; i++) out.push(u0 + (u1 - u0) * (i / lights));
  return out;
}

function addMainPortal(kit, M, group) {
  // located at z=0, x -3.2..3.2, y 0.9..4.35
  const z = 0;
  const frame = (x, y, w, h, d, mat = M.woodDark, n = 0) => kit.box(group, mat, x, y, z + n, w, h, d);
  // massive carved surround
  for (const s of [-1, 1]) {
    frame(s * 3.3, 2.62, 0.3, 3.72, 0.36);
    frame(s * 3.22, 2.62, 0.16, 3.6, 0.42, M.woodCarved, -0.03);
    // base plinths
    frame(s * 3.3, 1.04, 0.42, 0.32, 0.44);
    frame(s * 3.3, 1.24, 0.38, 0.08, 0.48, M.goldAged, -0.02);
    // capitals
    frame(s * 3.3, 4.3, 0.5, 0.16, 0.44, M.woodMid, -0.02);
    frame(s * 3.3, 4.43, 0.62, 0.1, 0.5, M.woodDark, -0.02);
    frame(s * 3.3, 4.52, 0.36, 0.14, 0.5, M.goldAged, -0.02);
  }
  // header carved frieze
  frame(0, 4.44, 6.6, 0.28, 0.34, M.woodDark, -0.02);
  kit.plane(group, M.woodCarved, 0, 4.46, z - 0.2, 5.9, 0.32);
  frame(0, 4.66, 7.0, 0.14, 0.46, M.woodDark, -0.03);
  frame(0, 4.78, 6.0, 0.08, 0.52, M.woodMid, -0.04);
  kit.plane(group, M.goldAged, 0, 4.84, z - 0.305, 5.6, 0.028);
  // top carved crest
  frame(0, 5.02, 3.0, 0.36, 0.2, M.woodCarved, 0.02);
  for (const s of [-1, 1]) {
    // crest scroll brackets
    frame(s * 2.15, 4.94, 0.7, 0.16, 0.28, M.woodDark, 0.01);
    frame(s * 2.5, 4.86, 0.2, 0.26, 0.32, M.woodDark, 0.0);
  }
  // brass name plaque: SULTAN-style house name, rendered as geometry text is skipped - a blank brass cartouche
  frame(0, 5.06, 1.72, 0.2, 0.06, M.goldAged, -0.11);
  frame(0, 5.06, 1.84, 0.07, 0.07, M.woodDark, -0.1);

  // sidelights x -3.1..-1.9 and 1.9..3.1
  for (const s of [-1, 1]) {
    const cx = s * 2.5;
    // frame
    frame(cx, 2.55, 0.06, 2.6, 0.16, M.woodDark, -0.02);
    frame(cx - 0.54, 2.55, 0.08, 2.6, 0.18, M.woodDark, -0.02);
    frame(cx + 0.54, 2.55, 0.08, 2.6, 0.18, M.woodDark, -0.02);
    frame(cx, 3.86, 1.1, 0.08, 0.18, M.woodDark, -0.02);
    frame(cx, 1.3, 1.1, 0.08, 0.18, M.woodDark, -0.02);
    // lower carved panel
    frame(cx, 1.7, 1.02, 0.7, 0.1, M.woodDark, -0.03);
    kit.plane(group, M.woodCarved, cx, 1.7, z - 0.085, 0.92, 0.6);
    // glass
    kit.plane(group, M.glass, cx, 2.72, z - 0.01, 0.98, 1.3, { uv: 'none' });
    // muntins
    for (const mx of [-0.17, 0.17]) frame(cx + mx, 2.72, 0.035, 1.32, 0.07, M.woodDark, -0.04);
    frame(cx, 2.72, 1.0, 0.035, 0.07, M.woodDark, -0.04);
    // transom carved panel
    frame(cx, 4.02, 1.08, 0.32, 0.12, M.woodDark, -0.02);
    kit.plane(group, M.woodCarved, cx, 4.02, z - 0.085, 0.98, 0.26);
    // gold medallion
    kit.cyl(group, M.goldAged, cx, 4.02, z - 0.11, 0.09, 0.09, 0.03, { rot: [Math.PI / 2, 0, 0], seg: 16 });
  }

  // four door leaves, each 0.9 wide, from -1.8 to 1.8, y 0.9..3.55
  const leafW = 0.9, leafH = 2.65, baseY = 0.9;
  for (let i = 0; i < 4; i++) {
    const xc = -1.8 + leafW * (i + 0.5);
    // stiles and rails
    frame(xc - leafW / 2 + 0.045, baseY + leafH / 2 + 0.0, 0.09, leafH, 0.1, M.woodDark, -0.015);
    frame(xc + leafW / 2 - 0.045, baseY + leafH / 2, 0.09, leafH, 0.1, M.woodDark, -0.015);
    frame(xc, baseY + leafH - 0.06, leafW, 0.12, 0.1, M.woodDark, -0.015);
    frame(xc, baseY + 0.06, leafW, 0.12, 0.1, M.woodDark, -0.015);
    frame(xc, baseY + 0.82, leafW, 0.1, 0.1, M.woodDark, -0.015);
    frame(xc, baseY + 2.02, leafW, 0.08, 0.1, M.woodDark, -0.015);
    // lower carved panel
    frame(xc, baseY + 0.45, leafW - 0.14, 0.62, 0.08, M.woodDark, -0.025);
    kit.plane(group, M.woodCarved, xc, baseY + 0.45, z - 0.075, leafW - 0.26, 0.5);
    // glass with muntins
    kit.plane(group, M.glass, xc, baseY + 1.56, z - 0.005, leafW - 0.16, 1.3, { uv: 'none' });
    for (const mx of [-leafW / 4 + 0.02, leafW / 4 - 0.02]) frame(xc + mx, baseY + 1.56, 0.035, 1.34, 0.07, M.woodDark, -0.035);
    for (const my of [baseY + 1.15, baseY + 1.75, baseY + 2.08]) frame(xc, my, leafW - 0.14, 0.035, 0.07, M.woodDark, -0.035);
    // brass kick plate
    frame(xc, baseY + 0.24, leafW - 0.2, 0.22, 0.02, M.goldAged, -0.075);
    // handles on inner leaves
    if (i === 1 || i === 2) {
      const hx = i === 1 ? xc + leafW / 2 - 0.14 : xc - leafW / 2 + 0.14;
      kit.box(group, M.gold, hx, 1.82, z - 0.11, 0.045, 0.48, 0.045);
      kit.box(group, M.gold, hx, 2.06, z - 0.11, 0.14, 0.045, 0.045);
      kit.box(group, M.gold, hx, 1.58, z - 0.11, 0.14, 0.045, 0.045);
    }
  }
  // central astragal
  frame(0, 2.25, 0.07, 2.66, 0.13, M.woodDark, -0.03);
  // transom over doors: 4 carved panels
  for (let i = 0; i < 4; i++) {
    const xc = -1.8 + leafW * (i + 0.5);
    frame(xc, 3.9, leafW - 0.02, 0.56, 0.13, M.woodDark, -0.02);
    kit.plane(group, M.woodCarved, xc, 3.9, z - 0.095, leafW - 0.15, 0.46);
    kit.cyl(group, M.goldAged, xc, 3.9, z - 0.12, 0.075, 0.075, 0.025, { rot: [Math.PI / 2, 0, 0], seg: 16 });
  }
  frame(0, 4.2, 5.0, 0.09, 0.2, M.woodDark, -0.02);
  frame(0, 3.62, 3.74, 0.09, 0.2, M.woodDark, -0.02);
  // threshold
  frame(0, 0.94, 3.8, 0.08, 0.26, M.stoneDark, -0.04);
}

function addExteriorFrenchDoor(kit, M, group, wall, u0, u1, y0, y1, panels = 2) {
  // wall.out is exterior; opening filled with framed glazed doors
  const u = (u0 + u1) / 2, width = u1 - u0, height = y1 - y0;
  fbox(kit, group, wall, M.woodDark, u0 + 0.05, y0 + height / 2, 0.01, 0.1, height, 0.22);
  fbox(kit, group, wall, M.woodDark, u1 - 0.05, y0 + height / 2, 0.01, 0.1, height, 0.22);
  fbox(kit, group, wall, M.woodDark, u, y1 - 0.06, 0.01, width, 0.12, 0.22);
  fbox(kit, group, wall, M.woodDark, u, y0 + 0.05, 0.01, width, 0.1, 0.22);
  fbox(kit, group, wall, M.woodDark, u, y1 + 0.12, 0.1, width + 0.3, 0.14, 0.28);
  const pw = width / panels;
  for (let i = 0; i < panels; i++) {
    const xc = u0 + pw * (i + 0.5);
    // stiles/rails
    for (const dx of [-pw / 2 + 0.06, pw / 2 - 0.06]) fbox(kit, group, wall, M.woodDark, xc + dx, y0 + height / 2, 0.04, 0.08, height - 0.16, 0.1);
    for (const dy of [y0 + 0.11, y0 + 0.6, y0 + height - 0.12]) fbox(kit, group, wall, M.woodDark, xc, dy, 0.04, pw - 0.08, 0.09, 0.1);
    // lower panel
    fbox(kit, group, wall, M.woodCarved, xc, y0 + 0.34, 0.015, pw - 0.2, 0.38, 0.08);
    // glass
    fplane(kit, group, wall, M.glass, xc, y0 + (0.65 + height - 0.14) / 2, 0.03, pw - 0.2, height - 0.88, { uv: 'none' });
    // muntins
    for (const dx of [-pw / 4, 0, pw / 4]) fbox(kit, group, wall, M.woodDark, xc + dx, y0 + (0.65 + height - 0.14) / 2, 0.07, 0.03, height - 0.9, 0.06);
    for (const dy of [y0 + 1.35, y0 + 1.95]) fbox(kit, group, wall, M.woodDark, xc, dy, 0.07, pw - 0.16, 0.035, 0.06);
    // brass handle near meeting stile
    const hx = i === 0 ? u1 - 0.2 : u0 + 0.2;
    if (panels === 2) {
      fbox(kit, group, wall, M.gold, hx, y0 + 1.15, 0.12, 0.045, 0.3, 0.045);
      fbox(kit, group, wall, M.gold, hx, y0 + 1.26, 0.12, 0.12, 0.04, 0.05);
    }
  }
  fbox(kit, group, wall, M.woodDark, u, y0 + height / 2, 0.002, 0.06, height, 0.12);
}

function addSlidingDoor(kit, M, group, wall, u0, u1, y0, y1, panels = 4) {
  const u = (u0 + u1) / 2, width = u1 - u0, height = y1 - y0;
  fbox(kit, group, wall, M.woodDark, u, y1 - 0.08, 0.0, width + 0.16, 0.16, 0.24);
  fbox(kit, group, wall, M.stoneDark, u, y0 + 0.025, 0.0, width + 0.06, 0.05, 0.2);
  fbox(kit, group, wall, M.woodDark, u0 - 0.05, y0 + height / 2, 0.0, 0.12, height, 0.22);
  fbox(kit, group, wall, M.woodDark, u1 + 0.05, y0 + height / 2, 0.0, 0.12, height, 0.22);
  const pw = width / panels;
  for (let i = 0; i < panels; i++) {
    const xc = u0 + pw * (i + 0.5);
    const n = (i % 2 === 0) ? 0.07 : -0.02;
    // slim dark bronze frames
    fbox(kit, group, wall, M.blackMetal, xc - pw / 2 + 0.045, y0 + height / 2, n, 0.055, height - 0.08, 0.06);
    fbox(kit, group, wall, M.blackMetal, xc + pw / 2 - 0.045, y0 + height / 2, n, 0.055, height - 0.08, 0.06);
    fbox(kit, group, wall, M.blackMetal, xc, y1 - 0.1, n, pw, 0.07, 0.06);
    fbox(kit, group, wall, M.blackMetal, xc, y0 + 0.09, n, pw, 0.07, 0.06);
    fplane(kit, group, wall, M.glass, xc, y0 + height / 2 + 0.01, n + 0.005, pw - 0.13, height - 0.24, { uv: 'none' });
    // vertical handle
    const hx = i === 1 ? xc + pw / 2 - 0.16 : (i === 2 ? xc - pw / 2 + 0.16 : null);
    if (hx) fbox(kit, group, wall, M.gold, hx, y0 + 1.25, n + 0.07, 0.04, 0.36, 0.04);
  }
}

function addSingleGlassDoor(kit, M, group, wall, u0, u1, y0, y1, n = 0.02) {
  const u = (u0 + u1) / 2, w = u1 - u0, h = y1 - y0;
  const f = 0.075;
  fbox(kit, group, wall, M.woodDark, u0 + f / 2, y0 + h / 2, n, f, h, 0.12);
  fbox(kit, group, wall, M.woodDark, u1 - f / 2, y0 + h / 2, n, f, h, 0.12);
  fbox(kit, group, wall, M.woodDark, u, y1 - f / 2, n, w, f, 0.12);
  fbox(kit, group, wall, M.woodDark, u, y0 + f / 2, n, w, f, 0.12);
  fbox(kit, group, wall, M.woodDark, u, y0 + 0.62, n, w - 0.1, 0.09, 0.1);
  fbox(kit, group, wall, M.woodCarved, u, y0 + 0.31, n, w - 0.17, 0.42, 0.08);
  fplane(kit, group, wall, M.glass, u, y0 + (0.7 + h - f) / 2, n + 0.02, w - 0.18, h - 0.84, { uv: 'none' });
  for (const dx of [-w / 4, w / 4]) fbox(kit, group, wall, M.woodDark, u + dx, y0 + (0.7 + h - f) / 2, n + 0.05, 0.03, h - 0.86, 0.06);
  for (const dy of [y0 + 1.35, y0 + 2.0]) fbox(kit, group, wall, M.woodDark, u, dy, n + 0.05, w - 0.16, 0.035, 0.06);
  // handle
  fbox(kit, group, wall, M.gold, u1 - 0.18, y0 + 1.18, n + 0.1, 0.04, 0.3, 0.04);
  fbox(kit, group, wall, M.gold, u1 - 0.24, y0 + 1.3, n + 0.1, 0.14, 0.035, 0.045);
}

// -------------------- INTERIOR DOORS --------------------
function swingDoor(kit, M, group, { axis, at, from, to, y0, y1, hingeAtMin = true, toward = 1, angleDeg = 75, glass = false, mat = M.woodDark, open = true, thickness = 0.045, frame = true }) {
  const width = Math.abs(to - from) - 0.07;
  const height = y1 - y0 - 0.04;
  const uHinge = hingeAtMin ? Math.min(from, to) : Math.max(from, to);
  // frame
  if (frame) {
    const fd = 0.12;
    if (axis === 'x') {
      kit.box(group, M.woodDark, at, (y0 + y1) / 2, Math.min(from, to) + 0.035, 0.2, y1 - y0 + 0.06, 0.07);
      kit.box(group, M.woodDark, at, (y0 + y1) / 2, Math.max(from, to) - 0.035, 0.2, y1 - y0 + 0.06, 0.07);
      kit.box(group, M.woodDark, at, y1 - 0.035, (from + to) / 2, 0.2, 0.07, Math.abs(to - from) + 0.06);
      kit.box(group, M.woodDark, at, y0 + 0.03, (from + to) / 2, 0.2, 0.06, Math.abs(to - from) + 0.06);
    } else {
      kit.box(group, M.woodDark, Math.min(from, to) + 0.035, (y0 + y1) / 2, at, 0.07, y1 - y0 + 0.06, 0.2);
      kit.box(group, M.woodDark, Math.max(from, to) - 0.035, (y0 + y1) / 2, at, 0.07, y1 - y0 + 0.06, 0.2);
      kit.box(group, M.woodDark, (from + to) / 2, y1 - 0.035, at, Math.abs(to - from) + 0.06, 0.07, 0.2);
      kit.box(group, M.woodDark, (from + to) / 2, y0 + 0.03, at, Math.abs(to - from) + 0.06, 0.06, 0.2);
    }
  }
  if (!open) return;
  const ang = (angleDeg * Math.PI) / 180;
  let theta, dx, dz;
  if (axis === 'x') {
    // opening spans z; hinge at x=at, z=uHinge; closed leaf extends in z direction
    dz = hingeAtMin ? 1 : -1;
    dx = 0;
    theta = toward > 0 ? (dz > 0 ? ang : -ang) : (dz > 0 ? -ang : ang);
  } else {
    dx = hingeAtMin ? 1 : -1;
    dz = 0;
    theta = toward < 0 ? (dx > 0 ? ang : -ang) : (dx > 0 ? -ang : ang);
  }
  // leaf group matrix: T(hinge) * RY(theta) * T(offset)
  const hingeX = axis === 'x' ? at : uHinge;
  const hingeZ = axis === 'x' ? uHinge : at;
  const cy = y0 + height / 2 + 0.02;
  const m = new THREE.Matrix4().makeRotationY(theta).premultiply(new THREE.Matrix4().makeTranslation(hingeX, 0, hingeZ));
  // local centre for a leaf of width `width` extending along closedDir from hinge
  const local = new THREE.Vector3(dx * width / 2, cy, dz * width / 2);
  // build leaf pieces directly with matrices: use kit.batch.add for each local box transformed
  const addLeafBox = (lx, ly, lz, w, h, d, material, localZ = 0) => {
    // local frame: leaf extends from x=0..width along closed direction; we build in leaf-local coordinates where +u is closedDir
    let g;
    if (axis === 'x') {
      // local u along z; leaf thickness along x
      g = new THREE.BoxGeometry(d, h, w); g.translate(lx, ly, lz); // lx along thickness, lz along u
    } else {
      g = new THREE.BoxGeometry(w, h, d); g.translate(lx, ly, lz);
    }
    return { g, material };
  };
  // We'll build a small helper: coordinates (u along leaf, y, n thickness)
  const add = (u0, u1, ya, yb, t, mat, side = 0) => {
    toNonIndexedAndTransform(kit, group, mat, u0, u1, ya, yb, t, { axis, hingeX, hingeZ, dx, dz, theta, side });
  };
  // stiles
  add(0, 0.09, 0, height, thickness, mat);
  add(width - 0.09, width, 0, height, thickness, mat);
  // rails
  add(0.09, width - 0.09, 0, 0.12, thickness, mat);
  add(0.09, width - 0.09, height - 0.12, height, thickness, mat);
  add(0.09, width - 0.09, 0.76, 0.86, thickness, mat);
  if (glass) {
    // glass from 0.86 to top
    add(0.09, width - 0.09, 0.86, height - 0.12, 0.02, M.glass);
    add(width / 2 - 0.02, width / 2 + 0.02, 0.86, height - 0.12, thickness * 0.8, mat);
    // carve lower panel
    add(0.15, width - 0.15, 0.16, 0.72, 0.025, M.woodCarved);
  } else {
    // recessed carved panels
    add(0.14, width - 0.14, 0.16, 0.72, 0.025, M.woodCarved);
    add(0.14, width - 0.14, 0.9, height - 0.2, 0.025, M.woodCarved);
  }
  // handle (on both sides near free edge)
  const hu = width - 0.16;
  const handleMat = M.goldAged;
  for (const side of [-1, 1]) {
    add(hu - 0.03, hu + 0.03, 0.98, 1.28, thickness + 0.05, handleMat, side);
    add(hu - 0.16, hu + 0.1, 1.2, 1.24, thickness + 0.05, handleMat, side);
  }
}

// Add a local box defined in door-leaf space to the scene, properly rotated about the hinge.
function toNonIndexedAndTransform(kit, group, mat, u0, u1, ya, yb, t, { axis, hingeX, hingeZ, dx, dz, theta, side = 0 }) {
  // Door leaf local coordinates: +u along closedDir, y up, n thickness.
  // For axis 'z' (door in z-plane): closedDir along x (dx=±1); leaf thickness along z.
  // For axis 'x' (door in x-plane): closedDir along z (dz=±1); leaf thickness along x.
  let g;
  const len = u1 - u0, h = yb - ya, uc = (u0 + u1) / 2, yc = (ya + yb) / 2;
  if (axis === 'z') {
    g = new THREE.BoxGeometry(len, h, t + Math.abs(side) * 0.03);
    // local box: x along closedDir, z thickness; if dx=-1 flip x
    g.translate(dx * uc, 0, side * 0.03);
  } else {
    g = new THREE.BoxGeometry(t + Math.abs(side) * 0.03, h, len);
    g.translate(side * 0.03, 0, dz * uc);
  }
  const rot = new THREE.Matrix4().makeRotationY(theta);
  // hinge position in y: floor + height handled by ya..yb passed absolute
  const trans = new THREE.Matrix4().makeTranslation(hingeX, yc, hingeZ);
  const m = trans.multiply(rot);
  // For axis z, rotation Y maps local x (closedDir) into world; for axis x, local z maps.
  // For axis 'x' with dz=-1 we already flipped local z so thickness offset is correct.
  m.multiply(new THREE.Matrix4().makeTranslation(0, 0, 0));
  // For axis 'z', thickness offset n along world z (before rotation) is handled by local z.
  kit.batch.add(group, mat, g, m);
}

function addCasedOpening(kit, M, group, { axis, at, from, to, y0, y1, wide = false }) {
  const w = Math.abs(to - from);
  const mid = (from + to) / 2;
  const jambW = wide ? 0.16 : 0.12;
  if (axis === 'x') {
    kit.box(group, M.woodDark, at, (y0 + y1) / 2, Math.min(from, to) + jambW / 2, 0.24, y1 - y0, jambW);
    kit.box(group, M.woodDark, at, (y0 + y1) / 2, Math.max(from, to) - jambW / 2, 0.24, y1 - y0, jambW);
    kit.box(group, M.woodDark, at, y1 - 0.08, mid, 0.24, 0.16, w);
    kit.box(group, M.goldAged, at, y1 - 0.17, mid, 0.27, 0.025, w + 0.02);
  } else {
    kit.box(group, M.woodDark, Math.min(from, to) + jambW / 2, (y0 + y1) / 2, at, jambW, y1 - y0, 0.24);
    kit.box(group, M.woodDark, Math.max(from, to) - jambW / 2, (y0 + y1) / 2, at, jambW, y1 - y0, 0.24);
    kit.box(group, M.woodDark, mid, y1 - 0.08, at, w, 0.16, 0.24);
    kit.box(group, M.goldAged, mid, y1 - 0.17, at, w + 0.02, 0.025, 0.27);
  }
}

// -------------------- SHELL --------------------
export function buildHouse(kit, M) {
  const GW = 'groundWalls', UW = 'upperWalls', VG = 'verandah', ST = 'stairs', PL = 'plinth', GI = 'groundInterior', UI = 'upperInterior';

  // ============ PLINTH ============
  // raised stone base under house and verandahs
  kit.boxBounds(PL, M.stone, -11.16, 11.16, 0, 0.86, -0.04, 12.04);
  kit.boxBounds(PL, M.stone, -11.1, 11.1, 0, 0.86, -2.42, 0.0);
  kit.boxBounds(PL, M.stone, -4.86, 4.86, 0, 0.86, -4.86, -2.42);
  kit.boxBounds(PL, M.stone, -11.1, 11.1, 0, 0.86, 12.0, 14.3);
  // plinth cap stones
  kit.boxBounds(PL, M.stoneDark, -11.18, 11.18, 0.82, 0.9, -0.06, 12.06);
  // vent grilles on plinth front
  for (const x of [-9.2, -6.6, 6.6, 9.2]) {
    kit.boxBounds(PL, M.bronze, x - 0.55, x + 0.55, 0.34, 0.62, -2.47, -2.40);
    for (let i = 0; i < 5; i++) kit.boxBounds(PL, M.blackMetal, x - 0.48, x + 0.48, 0.37 + i * 0.05, 0.39 + i * 0.05, -2.49, -2.42);
  }
  // vent grilles on sides
  for (const side of [-1, 1]) for (const z of [2.2, 4.8, 7.4, 10.0]) {
    kit.boxBounds(PL, M.bronze, side * 11.18 - 0.03, side * 11.18 + 0.03, 0.34, 0.62, z - 0.5, z + 0.5);
    for (let i = 0; i < 5; i++) kit.boxBounds(PL, M.blackMetal, side * 11.2 - 0.015, side * 11.2 + 0.015, 0.37 + i * 0.05, 0.39 + i * 0.05, z - 0.44, z + 0.44);
  }
  // vent grilles rear
  for (const x of [-8.8, -5.8, 5.8, 8.8]) {
    kit.boxBounds(PL, M.bronze, x - 0.5, x + 0.5, 0.34, 0.62, 14.3, 14.37);
    for (let i = 0; i < 5; i++) kit.boxBounds(PL, M.blackMetal, x - 0.44, x + 0.44, 0.37 + i * 0.05, 0.39 + i * 0.05, 14.32, 14.39);
  }
  // front steps (5 treads + porch plinth landing)
  for (let i = 0; i < 5; i++) {
    const z1 = -4.8 - i * 0.3, z0 = z1 - 0.3, top = 0.75 - i * 0.15;
    kit.boxBounds(PL, M.stone, -3.0, 3.0, 0, top, z0, z1);
    kit.boxBounds(PL, M.stoneLight || M.stone, -3.02, 3.02, top - 0.04, top, z0, z1 + 0.02);
  }
  // stone cheek blocks and lantern pedestals
  for (const s of [-1, 1]) {
    kit.boxBounds(PL, M.stoneDark, s * 3.25, s * 3.62, 0, 1.2, -6.55, -6.25);
    kit.boxBounds(PL, M.stone, s * 3.2, s * 3.67, 1.15, 1.27, -6.6, -6.2);
    kit.boxBounds(PL, M.stone, s * 3.2, s * 3.67, 0, 0.15, -6.6, -6.2);
    // low stepped cheek wall
    kit.boxBounds(PL, M.stoneDark, s * 3.06, s * 3.24, 0, 0.7, -5.1, -4.8);
  }
  // rear steps
  for (let i = 0; i < 5; i++) {
    const z0 = 14.2 + i * 0.3, z1 = z0 + 0.3, top = 0.75 - i * 0.15;
    kit.boxBounds(PL, M.stone, -2.2, 2.2, 0, top, z0, z1);
    kit.boxBounds(PL, M.stone, -2.22, 2.22, top - 0.04, top, z0 - 0.02, z1);
  }
  // front plinth fascia & deck edge
  kit.boxBounds(PL, M.woodDark, -11.12, 11.12, 0.78, 0.92, -2.46, -2.38);
  kit.boxBounds(PL, M.woodDark, -4.9, 4.9, 0.78, 0.92, -4.9, -4.82);
  for (const s of [-1, 1]) kit.boxBounds(PL, M.woodDark, s * 4.86, s * 4.94, 0.78, 0.92, -4.86, -2.4);
  kit.boxBounds(PL, M.woodDark, -11.12, 11.12, 0.78, 0.92, 14.22, 14.3);
  // gold end caps on the porch fascia
  for (const s of [-1, 1]) kit.boxBounds(PL, M.goldAged, s * 4.9, s * 4.95, 0.8, 0.9, -4.92, -4.4);

  // ============ WALLS ============
  // window holes (per facade) derived from layout.json
  const winSpecs = layout.windows.map(w => ({ w, spec: getWindowSpec(w) }));
  const holesFor = (floor, axis, at, uMin = -99, uMax = 99) => winSpecs
    .filter(({ w, spec }) => w.floor === floor && w.wall === axis && w.at === at && w.from >= uMin - 1e-6 && w.to <= uMax + 1e-6)
    .map(({ w, spec }) => [w.from, w.to, spec.y0, spec.y1]);

  // ---- ground: front wings ----
  kit.wall(GW, M.plaster, 'z', 0, -11, -5.4, G, GC, EXT, holesFor('G', 'z', 0, -11, -5.4));
  kit.wall(GW, M.plaster, 'z', 0, 5.4, 11, G, GC, EXT, holesFor('G', 'z', 0, 5.4, 11));
  // ground: central front wall up into the main roof
  kit.wall(GW, M.plaster, 'z', 0, -5.4, 5.4, G, 8.44, EXT, [
    [-3.2, 3.2, G, 4.35], [-4.8, -3.6, 1.55, 4.05], [3.6, 4.8, 1.55, 4.05]
  ]);
  // ground: rear full width
  kit.wall(GW, M.plaster, 'z', 12, -11, 11, G, GC, EXT, [
    ...holesFor('G', 'z', 12),
    [-9.8, -7.8, G, 3.35], [-4.8, -0.6, G, 3.35], [9.0, 10.0, G, 3.25]
  ]);
  // ground: sides
  kit.wall(GW, M.plaster, 'x', -11, 0, 12, G, GC, EXT, holesFor('G', 'x', -11));
  kit.wall(GW, M.plaster, 'x', 11, 0, 12, G, GC, EXT, holesFor('G', 'x', 11));

  // ground interior walls
  // bed4 & bed5 partitions to hall
  kit.wall(GW, M.plasterInt, 'x', -5.4, 0, 6.4, G, GC, INT, [[3.5, 4.4, G, 3.3]]);
  kit.wall(GW, M.plasterInt, 'x', 5.4, 0, 6.4, G, GC, INT, [[3.5, 4.4, G, 3.3]]);
  // bed4/study and bed5/kitchen
  kit.wall(GW, M.plasterInt, 'z', 6.4, -11, -5.4, G, GC, INT, []);
  kit.wall(GW, M.plasterInt, 'z', 6.4, 5.4, 11, G, GC, INT, []);
  // ensuites
  kit.wall(GW, M.plasterInt, 'z', 2.2, -11, -8.6, G, GC, 0.14, [[-10.2, -9.4, G, 3.1]]);
  kit.wall(GW, M.plasterInt, 'x', -8.6, 0, 2.2, G, GC, 0.14, []);
  kit.wall(GW, M.plasterInt, 'z', 2.2, 8.6, 11, G, GC, 0.14, [[9.4, 10.2, G, 3.1]]);
  kit.wall(GW, M.plasterInt, 'x', 8.6, 0, 2.2, G, GC, 0.14, []);
  // study/dining wall with double doors
  kit.wall(GW, M.plasterInt, 'x', -5.4, 6.4, 12, G, GC, INT, [[8.4, 10.0, G, 3.3]]);
  // wet kitchen partition
  kit.wall(GW, M.plasterInt, 'x', 7.2, 6.4, 12, G, GC, INT, [[8.7, 9.7, G, 3.25]]);
  // powder under stair
  kit.wall(GW, M.woodWall, 'x', 3.5, 4.6, 6.0, G, 3.05, 0.1, [[5.0, 5.75, G, 2.8]]);
  kit.wall(GW, M.woodWall, 'z', 4.6, 3.5, 5.4, G, 3.05, 0.1, []);
  kit.wall(GW, M.woodWall, 'z', 6.0, 3.5, 5.4, G, 3.05, 0.1, []);
  kit.boxBounds(GW, M.woodDark, 3.5, 5.4, 3.0, 3.08, 4.6, 6.0);
  // timber door frame at powder entry
  addCasedOpening(kit, M, GW, { axis: 'x', at: 3.5, from: 5.0, to: 5.75, y0: G, y1: 2.8 });

  // ---- upper: front wings ----
  kit.wall(UW, M.plaster, 'z', 0, -11, -5.4, U, UC, EXT, holesFor('U', 'z', 0, -11, -5.4));
  kit.wall(UW, M.plaster, 'z', 0, 5.4, 11, U, UC, EXT, holesFor('U', 'z', 0, 5.4, 11));
  // upper: rear wings
  kit.wall(UW, M.plaster, 'z', 12, -11, -5.4, U, UC, EXT, holesFor('U', 'z', 12, -11, -5.4));
  kit.wall(UW, M.plaster, 'z', 12, 5.4, 11, U, UC, EXT, holesFor('U', 'z', 12, 5.4, 11));
  // upper: rear central loft wall up to the roof
  kit.wall(UW, M.plaster, 'z', 12, -5.4, 5.4, U, 8.44, EXT, holesFor('U', 'z', 12, -5.4, 5.4));
  // upper: sides
  kit.wall(UW, M.plaster, 'x', -11, 0, 12, U, UC, EXT, holesFor('U', 'x', -11));
  kit.wall(UW, M.plaster, 'x', 11, 0, 12, U, UC, EXT, holesFor('U', 'x', 11));
  // interior walls
  kit.wall(UW, M.plasterInt, 'z', 6.4, -11, -5.4, U, UC, INT, [[-7.0, -6.1, U, 6.6]]);
  kit.wall(UW, M.plasterInt, 'z', 6.4, 5.4, 11, U, UC, INT, [[6.1, 7.0, U, 6.6]]);
  kit.wall(UW, M.plasterInt, 'x', -5.4, 6.4, 12, U, UC, INT, [[6.65, 7.55, U, 6.6], [8.2, 9.1, U, 6.6]]);
  kit.wall(UW, M.plasterInt, 'x', 5.4, 6.4, 12, U, UC, INT, [[6.65, 7.55, U, 6.6]]);
  // front bedroom dressing / bedroom partitions
  kit.wall(UW, M.plasterInt, 'z', 4.4, -11, -5.4, U, UC, INT, [[-7.4, -6.2, U, 6.6]]);
  kit.wall(UW, M.plasterInt, 'z', 4.4, 5.4, 11, U, UC, INT, [[6.2, 7.4, U, 6.6]]);
  kit.wall(UW, M.plasterInt, 'x', -8.6, 4.4, 6.4, U, UC, 0.14, [[5.4, 6.2, U, 6.4]]);
  kit.wall(UW, M.plasterInt, 'x', 8.6, 4.4, 6.4, U, UC, 0.14, [[5.4, 6.2, U, 6.4]]);
  // rear wing partitions
  kit.wall(UW, M.plasterInt, 'z', 7.8, -11, -5.4, U, UC, 0.15, []);
  kit.wall(UW, M.plasterInt, 'x', -7.2, 6.4, 7.8, U, UC, 0.14, [[6.8, 7.6, U, 6.4]]);
  kit.wall(UW, M.plasterInt, 'z', 7.8, 5.4, 11, U, UC, 0.15, [[5.9, 6.8, U, 6.6], [8.5, 9.4, U, 6.4]]);
  kit.wall(UW, M.plasterInt, 'x', 7.2, 6.4, 7.8, U, UC, 0.14, []);
  // timber capping around powder/stairwell? leave structural elements to stairs

  // ============ EXTERIOR TIMBER FRAMING & TRIM ============
  // corner boards
  for (const s of [-1, 1]) {
    for (const z of [-0.05, 12.05]) {
      kit.boxBounds(GW, M.woodDark, s * 11.0 - 0.14, s * 11.0 + 0.14, G, UC, z - 0.12, z + 0.12);
      if (z < 0) kit.boxBounds(GW, M.woodCarved, s * 11.0 - 0.12, s * 11.0 + 0.12, 1.2, 1.6, z - 0.17, z - 0.12);
    }
    // central front corners at x=±5.4
    for (const z of [-0.03, 12.03]) {
      kit.boxBounds(GW, M.woodDark, s * 5.4 - 0.13, s * 5.4 + 0.13, G, UC, z - 0.1, z + 0.1);
    }
  }
  // belt course between floors
  for (const s of [-1, 1]) {
    kit.boxBounds(GW, M.woodDark, -11.2, -3.5, 3.94, 4.2, -0.16, -0.04);
    kit.boxBounds(GW, M.woodDark, 3.5, 11.2, 3.94, 4.2, -0.16, -0.04);
    kit.boxBounds(GW, M.woodMid, -11.08, -3.6, 4.15, 4.21, -0.2, -0.08);
    kit.boxBounds(GW, M.woodMid, 3.6, 11.08, 4.15, 4.21, -0.2, -0.08);
    kit.boxBounds(GW, M.woodDark, s * 11.1 - 0.1, s * 11.1 + 0.1, 3.94, 4.2, -0.1, 12.1);
    kit.boxBounds(GW, M.goldAged, s * 11.1 - 0.11, s * 11.1 + 0.11, 4.03, 4.07, -0.1, 12.1);
  }
  // rear belt course
  kit.boxBounds(GW, M.woodDark, -11.2, 11.2, 3.94, 4.2, 12.04, 12.16);
  kit.boxBounds(GW, M.woodMid, -11.08, 11.08, 4.15, 4.21, 12.08, 12.2);
  kit.boxBounds(GW, M.woodDark, -11.25, -3.55, 4.96, 5.2, -0.17, -0.05);
  kit.boxBounds(GW, M.woodDark, 3.55, 11.25, 4.96, 5.2, -0.17, -0.05);

  // carved crest above the grand rear window
  kit.boxBounds(UW, M.woodDark, -3.9, 3.9, 7.52, 8.28, 12.02, 12.2);
  kit.plane(UW, M.woodCarved, 0, 7.9, 12.21, 7.4, 0.66);
  kit.boxBounds(UW, M.woodMid, -4.0, 4.0, 8.26, 8.4, 11.98, 12.26);
  kit.boxBounds(UW, M.goldAged, -4.0, 4.0, 8.39, 8.44, 12.21, 12.27);

  // ============ WINDOWS ============
  for (const w of layout.windows) {
    addWindow(kit, M, w.floor === 'G' ? GW : UW, w);
  }
  // main portal
  addMainPortal(kit, M, GW);
  // exterior rear doors
  addExteriorFrenchDoor(kit, M, GW, { axis: 'z', at: 12, out: 1 }, -9.8, -7.8, G, 3.35, 2);
  addSlidingDoor(kit, M, GW, { axis: 'z', at: 12, out: 1 }, -4.8, -0.6, G, 3.35, 4);
  addSingleGlassDoor(kit, M, GW, { axis: 'z', at: 12, out: 1 }, 9.0, 10.0, G, 3.25, 0.02);
  addSingleGlassDoor(kit, M, GW, { axis: 'x', at: 7.2, out: -1 }, 8.7, 9.7, G, 3.25, 0.02);

  // ============ INTERIOR DOORS ============
  // ground
  swingDoor(kit, M, GW, { axis: 'x', at: -5.4, from: 3.5, to: 4.4, y0: G, y1: 3.3, hingeAtMin: true, toward: -1, angleDeg: 78 });
  swingDoor(kit, M, GW, { axis: 'x', at: 5.4, from: 3.5, to: 4.4, y0: G, y1: 3.3, hingeAtMin: true, toward: 1, angleDeg: 78 });
  swingDoor(kit, M, GW, { axis: 'z', at: 2.2, from: -10.2, to: -9.4, y0: G, y1: 3.1, hingeAtMin: true, toward: -1, angleDeg: 80 });
  swingDoor(kit, M, GW, { axis: 'z', at: 2.2, from: 9.4, to: 10.2, y0: G, y1: 3.1, hingeAtMin: true, toward: -1, angleDeg: 80 });
  // study double doors (glazed, opening into study)
  swingDoor(kit, M, GW, { axis: 'x', at: -5.4, from: 8.4, to: 9.2, y0: G, y1: 3.3, hingeAtMin: true, toward: -1, angleDeg: 78, glass: true, thickness: 0.04 });
  swingDoor(kit, M, GW, { axis: 'x', at: -5.4, from: 9.2, to: 10.0, y0: G, y1: 3.3, hingeAtMin: false, toward: -1, angleDeg: 78, glass: true, thickness: 0.04, frame: false });
  // powder door
  swingDoor(kit, M, GW, { axis: 'x', at: 3.5, from: 5.0, to: 5.75, y0: G, y1: 2.8, hingeAtMin: true, toward: 1, angleDeg: 60, thickness: 0.04, frame: false });
  // upper
  swingDoor(kit, M, UW, { axis: 'z', at: 6.4, from: -7.0, to: -6.1, y0: U, y1: 6.6, hingeAtMin: true, toward: -1, angleDeg: 78 });
  swingDoor(kit, M, UW, { axis: 'z', at: 6.4, from: 6.1, to: 7.0, y0: U, y1: 6.6, hingeAtMin: false, toward: -1, angleDeg: 78 });
  swingDoor(kit, M, UW, { axis: 'x', at: -8.6, from: 5.4, to: 6.2, y0: U, y1: 6.4, hingeAtMin: true, toward: -1, angleDeg: 78 });
  swingDoor(kit, M, UW, { axis: 'x', at: 8.6, from: 5.4, to: 6.2, y0: U, y1: 6.4, hingeAtMin: true, toward: 1, angleDeg: 78 });
  swingDoor(kit, M, UW, { axis: 'z', at: 7.8, from: 5.9, to: 6.8, y0: U, y1: 6.6, hingeAtMin: true, toward: 1, angleDeg: 78 });
  swingDoor(kit, M, UW, { axis: 'z', at: 7.8, from: 8.5, to: 9.4, y0: U, y1: 6.4, hingeAtMin: false, toward: -1, angleDeg: 78 });
  swingDoor(kit, M, UW, { axis: 'x', at: -5.4, from: 8.2, to: 9.1, y0: U, y1: 6.6, hingeAtMin: true, toward: -1, angleDeg: 80 });
  swingDoor(kit, M, UW, { axis: 'x', at: -7.2, from: 6.8, to: 7.6, y0: U, y1: 6.4, hingeAtMin: true, toward: -1, angleDeg: 80 });
  // cased openings
  addCasedOpening(kit, M, UW, { axis: 'z', at: 4.4, from: -7.4, to: -6.2, y0: U, y1: 6.6, wide: true });
  addCasedOpening(kit, M, UW, { axis: 'z', at: 4.4, from: 6.2, to: 7.4, y0: U, y1: 6.6, wide: true });
  addCasedOpening(kit, M, UW, { axis: 'x', at: -5.4, from: 6.65, to: 7.55, y0: U, y1: 6.6 });
  addCasedOpening(kit, M, UW, { axis: 'x', at: 5.4, from: 6.65, to: 7.55, y0: U, y1: 6.6 });

  // ============ VERANDAH DECKS ============
  kit.boxBounds(VG, M.woodDeck, -11, 11, 0.86, 0.9, -2.4, 0);
  kit.boxBounds(VG, M.woodDeck, -4.8, 4.8, 0.86, 0.9, -4.8, -2.4);
  kit.boxBounds(VG, M.woodDeck, -11, 11, 0.86, 0.9, 12.0, 14.2);
  // deck border boards
  for (const [x0, x1, z0, z1] of [[-11, 11, -2.42, -2.34], [-4.82, 4.82, -4.82, -4.74], [-11, 11, 14.14, 14.22]]) {
    kit.boxBounds(VG, M.woodDark, x0, x1, 0.885, 0.915, z0, z1);
  }
  for (const s of [-1, 1]) {
    kit.boxBounds(VG, M.woodDark, s * 4.74, s * 4.82, 0.885, 0.915, -4.82, -2.4);
    kit.boxBounds(VG, M.woodDark, s * 10.94, s * 11.02, 0.885, 0.915, -2.4, 0);
    kit.boxBounds(VG, M.woodDark, s * 10.94, s * 11.02, 0.885, 0.915, 12.0, 14.2);
  }

  // columns
  const addColumn = (x, z, topY, opts = {}) => {
    const baseH = 0.34, shaftH = topY - G - baseH - 0.22;
    kit.cyl(VG, M.stone, x, G + baseH / 2, z, 0.25, 0.29, baseH, { seg: 8 });
    kit.cyl(VG, M.stoneDark, x, G + baseH + 0.035, z, 0.29, 0.29, 0.07, { seg: 8 });
    kit.cyl(VG, M.woodDark, x, G + baseH + 0.07 + shaftH / 2, z, 0.135, 0.175, shaftH, { seg: 8 });
    kit.cyl(VG, M.goldAged, x, G + baseH + 0.32, z, 0.18, 0.185, 0.06, { seg: 8 });
    kit.cyl(VG, M.goldAged, x, topY - 0.48, z, 0.16, 0.165, 0.055, { seg: 8 });
    // capital
    kit.cyl(VG, M.woodDark, x, topY - 0.36, z, 0.2, 0.15, 0.16, { seg: 8 });
    kit.box(VG, M.woodDark, x, topY - 0.21, z, 0.46, 0.12, 0.46, { rot: [0, Math.PI / 4, 0] });
    kit.box(VG, M.woodMid, x, topY - 0.13, z, 0.56, 0.08, 0.56);
    kit.box(VG, M.goldAged, x, topY - 0.08, z, 0.58, 0.035, 0.58);
    // carved collar ring
    kit.cyl(VG, M.woodMid, x, G + baseH + 0.7, z, 0.185, 0.185, 0.1, { seg: 8 });
    // brackets along x and z
    const br = (dx, dz) => {
      const a = V3(x + dx * 0.18, topY - 0.62, z + dz * 0.18);
      const b = V3(x + dx * 0.72, topY - 0.2, z + dz * 0.72);
      kit.beam(VG, M.woodDark, a, b, 0.11, 0.14);
    };
    if (opts.bx !== false) { br(1, 0); br(-1, 0); }
    if (opts.bz !== false) { br(0, 1); br(0, -1); }
  };
  // porch front row (4 carved columns)
  for (const x of [-4.4, -1.5, 1.5, 4.4]) addColumn(x, -4.5, 4.4, { bz: true });
  // porch rear corner posts
  for (const x of [-4.72, 4.72]) addColumn(x, -2.32, 4.4, { bx: false });
  // front verandah posts
  for (const x of [-10.5, -7.3, 7.3, 10.5]) addColumn(x, -2.25, 3.92, { bz: false });
  // rear verandah posts
  for (const x of [-10.5, -7.3, -4.8, 4.8, 7.3, 10.5]) addColumn(x, 13.92, 3.84, { bz: false });

  // porch beams
  kit.boxBounds(VG, M.woodDark, -5.0, 5.0, 4.36, 4.62, -4.64, -4.36);
  kit.boxBounds(VG, M.woodMid, -5.0, 5.0, 4.61, 4.67, -4.68, -4.32);
  kit.boxBounds(VG, M.goldAged, -4.86, 4.86, 4.56, 4.59, -4.69, -4.65);
  // frieze under porch beam
  kit.boxBounds(VG, M.woodDark, -4.8, 4.8, 4.28, 4.37, -4.68, -4.6);
  kit.plane(VG, M.woodCarved, 0, 4.32, -4.69, 9.4, 0.16);
  // porch side beams
  for (const s of [-1, 1]) {
    kit.boxBounds(VG, M.woodDark, s * 4.4 - 0.12, s * 4.4 + 0.12, 4.42, 4.62, -4.62, -2.2);
    kit.boxBounds(VG, M.woodMid, s * 4.4 - 0.16, s * 4.4 + 0.16, 4.59, 4.65, -4.64, -2.2);
  }
  // verandah beams (front & rear)
  kit.boxBounds(VG, M.woodDark, -11.1, 11.1, 3.82, 4.04, -2.35, -2.13);
  kit.boxBounds(VG, M.woodMid, -11.1, 11.1, 4.03, 4.09, -2.4, -2.08);
  kit.boxBounds(VG, M.goldAged, -10.95, 10.95, 3.98, 4.005, -2.4, -2.36);
  // carved frieze along verandah beam
  kit.plane(VG, M.woodCarved, 0, 3.92, -2.4, 21.4, 0.17);
  kit.boxBounds(VG, M.woodDark, -11.1, 11.1, 3.76, 3.84, 13.8, 14.02);
  kit.boxBounds(VG, M.woodMid, -11.1, 11.1, 3.9, 3.96, 13.76, 14.06);
  kit.plane(VG, M.woodCarved, 0, 3.82, 14.035, 21.4, 0.16);

  // railings
  const postSet = new Set();
  const addRailing = (x0, z0, x1, z1, baseY = G, height = 1.05, RG = VG) => {
    const alongX = Math.abs(z1 - z0) < 1e-4;
    const len = alongX ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1), za = Math.min(z0, z1), zb = Math.max(z0, z1);
    const topY = baseY + height;
    // rails
    if (alongX) {
      kit.boxBounds(RG, M.woodDark, xa, xb, topY - 0.07, topY + 0.02, z0 - 0.055, z0 + 0.055);
      kit.boxBounds(RG, M.woodMid, xa, xb, topY - 0.015, topY + 0.03, z0 - 0.075, z0 + 0.075);
      kit.boxBounds(RG, M.woodDark, xa, xb, baseY + 0.08, baseY + 0.15, z0 - 0.035, z0 + 0.035);
      kit.boxBounds(RG, M.woodDark, xa, xb, baseY + 0.38, baseY + 0.44, z0 - 0.025, z0 + 0.025);
    } else {
      kit.boxBounds(RG, M.woodDark, x0 - 0.055, x0 + 0.055, topY - 0.07, topY + 0.02, za, zb);
      kit.boxBounds(RG, M.woodMid, x0 - 0.075, x0 + 0.075, topY - 0.015, topY + 0.03, za, zb);
      kit.boxBounds(RG, M.woodDark, x0 - 0.035, x0 + 0.035, baseY + 0.08, baseY + 0.15, za, zb);
      kit.boxBounds(RG, M.woodDark, x0 - 0.025, x0 + 0.025, baseY + 0.38, baseY + 0.44, za, zb);
    }
    const nPosts = Math.max(2, Math.round(len / 1.65) + 1);
    for (let i = 0; i < nPosts; i++) {
      const t = i / (nPosts - 1);
      const px = alongX ? xa + (xb - xa) * t : x0, pz = alongX ? z0 : za + (zb - za) * t;
      const key = `${px.toFixed(2)},${pz.toFixed(2)},${baseY}`;
      if (!postSet.has(key)) {
        postSet.add(key);
        kit.box(RG, M.woodDark, px, baseY + height / 2 + 0.02, pz, 0.13, height + 0.14, 0.13);
        kit.box(RG, M.woodMid, px, topY + 0.08, pz, 0.19, 0.07, 0.19);
        kit.sphere(RG, M.goldAged, px, topY + 0.17, pz, 0.075, { seg: 12, scale: [1, 1.15, 1] });
      }
    }
    // balusters every ~0.13m
    const step = 0.135;
    const nB = Math.floor(len / step);
    for (let i = 1; i < nB; i++) {
      const d = i * step;
      const px = alongX ? xa + d : x0, pz = alongX ? z0 : za + d;
      const isPost = alongX
        ? Array.from({ length: nPosts }, (_, k) => xa + (xb - xa) * (k / (nPosts - 1))).some(q => Math.abs(q - px) < 0.14)
        : Array.from({ length: nPosts }, (_, k) => za + (zb - za) * (k / (nPosts - 1))).some(q => Math.abs(q - pz) < 0.14);
      if (isPost) continue;
      if (alongX) kit.box(RG, M.woodDark, px, baseY + 0.69, z0, 0.036, 0.55, 0.036);
      else kit.box(RG, M.woodDark, x0, baseY + 0.69, pz, 0.036, 0.55, 0.036);
    }
    // dentil / brass accents along top rail
    if (len > 1.2) {
      for (let d = 0.7; d < len - 0.4; d += 1.4) {
        if (alongX) kit.box(RG, M.goldAged, xa + d, topY - 0.025, z0 - 0.06, 0.16, 0.035, 0.025);
        else kit.box(RG, M.goldAged, x0 - 0.06, topY - 0.025, za + d, 0.025, 0.035, 0.16);
      }
    }
  };
  for (const r of layout.railings) {
    addRailing(r.x0, r.z0, r.x1, r.z1, r.floor === 'U' ? U : G, r.height || 1.05, r.floor === 'U' ? UI : VG);
  }

  // built-in verandah benches (front)
  for (const s of [-1, 1]) {
    const cx = s * 8.9, z = -1.95;
    kit.box(VG, M.woodDark, cx, 1.34, z, 2.0, 0.09, 0.5);
    kit.box(VG, M.woodMid, cx, 1.39, z, 2.06, 0.035, 0.54);
    for (const dx of [-0.85, 0.85]) for (const dz of [-0.18, 0.18]) kit.box(VG, M.woodDark, cx + dx, 1.12, z + dz, 0.1, 0.46, 0.1);
    // back
    kit.box(VG, M.woodDark, cx, 1.69, z - 0.24, 2.0, 0.62, 0.08);
    kit.plane(VG, M.woodCarved, cx, 1.72, z + 0.17 + 0.0, 1.8, 0.46, { rot: [0, 0, 0], uv: 'unit' });
  }

  // exterior lanterns (porch + door sconces)
  const addLantern = (x, y, z, s = 1, hang = 0.45) => {
    kit.cyl(VG, M.brassDark, x, y + hang + 0.12 * s, z, 0.012 * s, 0.012 * s, hang, { seg: 6 });
    kit.cyl(VG, M.brassDark, x, y + 0.18 * s, z, 0.12 * s, 0.22 * s, 0.11 * s, { seg: 8 });
    kit.cyl(VG, M.goldAged, x, y + 0.11 * s, z, 0.24 * s, 0.24 * s, 0.035 * s, { seg: 8 });
    kit.cyl(VG, M.lampGlow, x, y - 0.06 * s, z, 0.12 * s, 0.14 * s, 0.3 * s, { seg: 8, open: true });
    kit.cyl(VG, M.brassDark, x, y - 0.25 * s, z, 0.17 * s, 0.13 * s, 0.06 * s, { seg: 8 });
    kit.cyl(VG, M.goldAged, x, y - 0.3 * s, z, 0.07 * s, 0.02 * s, 0.07 * s, { seg: 8 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      kit.box(VG, M.brassDark, x + Math.cos(a) * 0.145 * s, y - 0.06 * s, z + Math.sin(a) * 0.145 * s, 0.018 * s, 0.34 * s, 0.018 * s);
    }
  };
  for (const x of [-3.1, 3.1]) addLantern(x, 3.15, -4.48, 1.0, 0.75);
  for (const s of [-1, 1]) {
    // wall sconces
    kit.box(VG, M.brassDark, s * 3.62, 3.3, -0.14, 0.08, 0.24, 0.12);
    kit.box(VG, M.lampGlow, s * 3.62, 3.3, -0.23, 0.12, 0.26, 0.12);
    kit.box(VG, M.brassDark, s * 3.62, 3.46, -0.23, 0.2, 0.045, 0.2);
    kit.box(VG, M.brassDark, s * 3.62, 3.14, -0.23, 0.2, 0.045, 0.2);
  }
  // garden / step pedestal lanterns
  for (const s of [-1, 1]) {
    kit.box(VG, M.brassDark, s * 3.44, 1.36, -6.42, 0.3, 0.06, 0.3);
    kit.box(VG, M.lampGlow, s * 3.44, 1.6, -6.42, 0.22, 0.36, 0.22);
    for (const dx of [-0.13, 0.13]) for (const dz of [-0.13, 0.13]) kit.box(VG, M.brassDark, s * 3.44 + dx, 1.6, -6.42 + dz, 0.035, 0.42, 0.035);
    kit.box(VG, M.brassDark, s * 3.44, 1.84, -6.42, 0.32, 0.07, 0.32);
    kit.cyl(VG, M.brassDark, s * 3.44, 1.94, -6.42, 0.08, 0.22, 0.16, { seg: 8 });
    kit.sphere(VG, M.goldAged, s * 3.44, 2.07, -6.42, 0.055, { seg: 10 });
  }

  // ============ GREAT STAIRCASE ============
  buildStair(kit, M, ST);

  // ============ CEILINGS ============
  // ground ceilings under upper floor
  // left wing, right wing, rear centre
  const CG = 'ceilingsGround', CU = 'ceilingsUpper';
  const addBeamedCeiling = (group, x0, x1, z0, z1, y, mat, beamMat, beamsX = [], beamsZ = [], cove = false) => {
    kit.floor(group, mat, x0, x1, z0, z1, y, { uv: 'metric' });
    for (const bx of beamsX) kit.boxBounds(group, beamMat, bx - 0.09, bx + 0.09, y - 0.22, y - 0.01, z0, z1);
    for (const bz of beamsZ) kit.boxBounds(group, beamMat, x0, x1, y - 0.22, y - 0.01, bz - 0.09, bz + 0.09);
    if (cove) {
      kit.boxBounds(group, M.lampGlow, x0 + 0.05, x0 + 0.08, y - 0.06, y - 0.035, z0 + 0.05, z1 - 0.05);
    }
  };
  // note kit.floor faces up; for ceilings we need downward-facing plane
  // helper for ceiling (faces down)
  const ceiling = (group, mat, x0, x1, z0, z1, y) => {
    const g = new THREE.PlaneGeometry(Math.abs(x1 - x0), Math.abs(z1 - z0));
    g.rotateX(Math.PI / 2);
    const pos = g.attributes.position, uv = g.attributes.uv;
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0);
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) + w / 2, pos.getZ(i) + d / 2);
    uv.needsUpdate = true;
    kit.batch.add(group, mat, g, new THREE.Matrix4().makeTranslation((x0 + x1) / 2, y, (z0 + z1) / 2));
  };
  // ground ceilings
  ceiling(CG, M.plasterInt, -11, -5.4, 0, 12, GC - 0.02);
  ceiling(CG, M.plasterInt, 5.4, 11, 0, 12, GC - 0.02);
  ceiling(CG, M.plasterInt, -5.4, 5.4, 6.4, 12, GC - 0.02);
  // timber beams in dining/kitchen/study/bedrooms
  for (const bx of [-8.2, -5.4, 1.2, 4.2, 7.2, 8.6]) {
    const xa = bx === -8.2 ? -11 : (bx === 8.6 ? 5.4 : Math.min(bx, 11));
    kit.boxBounds(CG, M.woodDark, bx - 0.08, bx + 0.08, GC - 0.24, GC - 0.02, 0, 12);
  }
  for (const bz of [2.2, 4.4, 6.4, 8.8, 10.6]) {
    if (bz < 6.4) {
      kit.boxBounds(CG, M.woodDark, -11, -5.4, GC - 0.25, GC - 0.02, bz - 0.09, bz + 0.09);
      kit.boxBounds(CG, M.woodDark, 5.4, 11, GC - 0.25, GC - 0.02, bz - 0.09, bz + 0.09);
    } else {
      kit.boxBounds(CG, M.woodDark, -11, 11, GC - 0.25, GC - 0.02, bz - 0.09, bz + 0.09);
    }
  }
  // upper wing ceilings
  ceiling(CU, M.plasterInt, -11, -5.4, 0, 12, UC - 0.02);
  ceiling(CU, M.plasterInt, 5.4, 11, 0, 12, UC - 0.02);
  for (const bx of [-8.6, -7.2, -5.4, 5.4, 7.2, 8.6]) {
    kit.boxBounds(CU, M.woodDark, bx - 0.075, bx + 0.075, UC - 0.22, UC - 0.02, bx === -5.4 || bx === 5.4 ? 0 : 0, 12);
  }
  for (const bz of [2.2, 4.4, 6.4, 7.8, 10.0]) {
    if (bz < 6.4) {
      kit.boxBounds(CU, M.woodDark, -11, -5.4, UC - 0.22, UC - 0.02, bz - 0.08, bz + 0.08);
      kit.boxBounds(CU, M.woodDark, 5.4, 11, UC - 0.22, UC - 0.02, bz - 0.08, bz + 0.08);
    } else {
      kit.boxBounds(CU, M.woodDark, -11, -5.4, UC - 0.22, UC - 0.02, bz - 0.08, bz + 0.08);
      kit.boxBounds(CU, M.woodDark, 5.4, 11, UC - 0.22, UC - 0.02, bz - 0.08, bz + 0.08);
    }
  }

  // ============ UPPER FLOOR SLAB + FINISHES ============
  const UF = 'upperFloor';
  // slab top at 4.2, bottom at 3.9; covers wings + rear central, void x[-5.4,5.4], z[0,6.4]
  kit.boxBounds(UF, M.stoneDark, -11.0, -5.4, 3.9, 4.19, 0, 12.0);
  kit.boxBounds(UF, M.stoneDark, 5.4, 11.0, 3.9, 4.19, 0, 12.0);
  kit.boxBounds(UF, M.stoneDark, -5.4, 5.4, 3.9, 4.19, 6.4, 12.0);
  // small landing at top of stair
  kit.boxBounds(UF, M.stoneDark, 3.4, 5.4, 3.9, 4.19, 6.3, 6.4);
  // upper floor wood finish (leaves void open)
  const floorFinish = 4.2;
  kit.floor(UI, M.woodFloor, -11, -5.4, 0, 6.4, floorFinish, { uv: 'metric' });
  kit.floor(UI, M.woodFloor, 5.4, 11, 0, 6.4, floorFinish, { uv: 'metric' });
  kit.floor(UI, M.woodFloor, -11, -5.4, 6.4, 12, floorFinish, { uv: 'metric' });
  kit.floor(UI, M.woodFloor, 5.4, 11, 6.4, 12, floorFinish, { uv: 'metric' });
  kit.floor(UI, M.woodFloor, -5.4, 5.4, 6.4, 12, floorFinish, { uv: 'metric' });
  kit.boxBounds(ST, M.woodFloor, 3.4, 5.4, 4.14, 4.2, 6.3, 6.4);

  // ground floor finishes
  // living hall: merbau floor
  kit.floor(GI, M.woodFloor, -5.4, 5.4, 0, 6.4, G + 0.02, { uv: 'metric' });
  // study, dining, kitchen, bedrooms
  kit.floor(GI, M.woodFloor, -11, -5.4, 6.4, 12, G + 0.02, { uv: 'metric' });
  kit.floor(GI, M.woodFloor, -5.4, 1.2, 6.4, 12, G + 0.02, { uv: 'metric' });
  kit.floor(GI, M.woodFloor, 1.2, 7.2, 6.4, 12, G + 0.02, { uv: 'metric' });
  kit.floor(GI, M.woodFloor, -11, -5.4, 0, 6.4, G + 0.02, { uv: 'metric' });
  kit.floor(GI, M.woodFloor, 5.4, 11, 0, 6.4, G + 0.02, { uv: 'metric' });
  // wet areas: terrazzo / bath tile
  kit.floor(GI, M.terrazzo, 7.2, 11, 6.4, 12, G + 0.03, { uv: 'metric' });
  kit.floor(GI, M.terrazzo, -11, -8.6, 0, 2.2, G + 0.03, { uv: 'metric' });
  kit.floor(GI, M.terrazzo, 8.6, 11, 0, 2.2, G + 0.03, { uv: 'metric' });
  kit.floor(GI, M.terrazzo, 3.5, 5.4, 4.6, 6.0, G + 0.03, { uv: 'metric' });
  // upper wet areas
  kit.floor(UI, M.terrazzo, -11, -8.6, 4.4, 6.4, floorFinish + 0.04, { uv: 'metric' });
  kit.floor(UI, M.terrazzo, 8.6, 11, 4.4, 6.4, floorFinish + 0.04, { uv: 'metric' });
  kit.floor(UI, M.terrazzo, 7.2, 11, 6.4, 7.8, floorFinish + 0.04, { uv: 'metric' });
  kit.floor(UI, M.terrazzo, -11, -7.2, 6.4, 7.8, floorFinish + 0.04, { uv: 'metric' });

  return { addColumn };
}

function buildStair(kit, M, ST) {
  const x0 = 3.4, x1 = 5.4, zStart = 1.0;
  const rise = 3.3 / 20, run = (6.32 - 1.0) / 19;
  // treads & risers
  for (let k = 1; k <= 19; k++) {
    const top = G + k * rise;
    const z0 = zStart + (k - 1) * run, z1 = z0 + run;
    kit.boxBounds(ST, M.woodMid, x0 + 0.02, x1 - 0.09, top - 0.055, top, z0 - 0.02, z1 + 0.015);
    kit.boxBounds(ST, M.woodFloor, x0 + 0.02, x1 - 0.09, top - 0.015, top + 0.006, z0 - 0.015, z1);
    kit.boxBounds(ST, M.goldAged, x0 + 0.04, x1 - 0.11, top - 0.002, top + 0.009, z0 - 0.025, z0 - 0.005);
    // riser
    kit.boxBounds(ST, M.woodDark, x0 + 0.02, x1 - 0.09, top - rise, top - 0.04, z0 - 0.025, z0 + 0.01);
    // side stringer caps
    kit.boxBounds(ST, M.woodDark, x0 - 0.05, x0 + 0.02, top - 0.09, top + 0.02, z0, z1);
  }
  // top riser
  kit.boxBounds(ST, M.woodDark, x0 + 0.02, x1 - 0.09, U - rise, U - 0.03, 6.32, 6.36);
  // stringers
  kit.beam(ST, M.woodDark, V3(x0 - 0.06, 0.73, 0.86), V3(x0 - 0.06, 4.2, 6.4), 0.14, 0.36);
  kit.beam(ST, M.woodDark, V3(x1 - 0.08, 0.73, 0.86), V3(x1 - 0.08, 4.2, 6.4), 0.12, 0.32);
  // west balustrade: balusters + handrail
  for (let k = 1; k <= 19; k++) {
    const top = G + k * rise;
    const z0 = zStart + (k - 1) * run;
    for (const t of [0.14, 0.34, 0.54, 0.74, 0.9]) {
      const z = z0 + t * run;
      const yb = top;
      const yt = yb + 1.0;
      kit.box(ST, M.woodDark, x0 - 0.055, (yb + yt) / 2 + 0.01, z, 0.038, yt - yb, 0.038);
      if (t === 0.34 || t === 0.74) kit.box(ST, M.goldAged, x0 - 0.055, yb + 0.62, z, 0.052, 0.06, 0.052);
    }
  }
  // handrail sloped
  kit.beam(ST, M.woodDark, V3(x0 - 0.055, G + 1.03, zStart - 0.02), V3(x0 - 0.055, U + 1.03, 6.34), 0.095, 0.085);
  kit.beam(ST, M.woodMid, V3(x0 - 0.055, G + 1.075, zStart - 0.02), V3(x0 - 0.055, U + 1.075, 6.34), 0.12, 0.03);
  // wall-side handrail
  kit.beam(ST, M.woodDark, V3(x1 - 0.08, G + 0.98, zStart), V3(x1 - 0.08, U + 0.98, 6.34), 0.075, 0.075);
  // newels
  const newel = (z, yBase, yTop) => {
    kit.box(ST, M.woodDark, x0 - 0.055, (yBase + yTop) / 2, z, 0.16, yTop - yBase, 0.16);
    kit.box(ST, M.woodMid, x0 - 0.055, yTop + 0.04, z, 0.22, 0.08, 0.22);
    kit.box(ST, M.goldAged, x0 - 0.055, yTop + 0.1, z, 0.24, 0.035, 0.24);
    kit.lathe(ST, M.gold, [[0.09, 0], [0.14, 0.06], [0.1, 0.16], [0.055, 0.24], [0.085, 0.36], [0.11, 0.46], [0.06, 0.58], [0.012, 0.7], [0, 0.76]], x0 - 0.055, yTop + 0.12, z, { seg: 16 });
    // carved panel
    for (const side of [-1, 1]) kit.box(ST, M.woodCarved, x0 - 0.055 + side * 0.085, (yBase + yTop) / 2, z, 0.02, (yTop - yBase) * 0.58, 0.1, { uv: 'unit' });
  };
  newel(0.98, 0.9, 2.02);
  newel(6.38, 4.2, 5.32);
}

// helper for brass house plaque / lantern points exported for lighting
export const LIGHT_POINTS = {
  porch: [[-3.1, 3.0, -4.5], [3.1, 3.0, -4.5]],
  entry: [[-3.6, 3.2, -0.3], [3.6, 3.2, -0.3]],
  steps: [[-3.44, 1.7, -6.42], [3.44, 1.7, -6.42]]
};
