import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import {
  deck, lower, upper as upperBounds, balcony, stair, lowerRoof,
  lowerOpenings, upperOpenings, lowerDoors, upperDoors,
  lowerRooms, upperRooms, frontStair, rearStair, verandaPostsX, verandaPostsZ
} from '../layout.mjs';

const W = 1720, H = 1080, S = 38, B = 755, P = '#faf7ef';
const wall = '#523b30', wet = '#45655b', ink = '#22372e', copper = '#935839';
const fmt = x => Math.round(x * 100) / 100;
const svg = [];
const add = s => svg.push(s);
const text = (x, y, s, cls = '', align = 'start') =>
  add(`<text x="${fmt(x)}" y="${fmt(y)}" class="${cls}" text-anchor="${align}">${s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</text>`);
const line = (x, y, a, b, style = '') => add(`<line x1="${fmt(x)}" y1="${fmt(y)}" x2="${fmt(a)}" y2="${fmt(b)}" ${style}/>`);
const rect = (x, y, w, h, style = '') => add(`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" ${style}/>`);
const circle = (x, y, r, style = '') => add(`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" ${style}/>`);
const path = (d, style = '') => add(`<path d="${d}" ${style}/>`);
const dim = 'stroke="#61716a" stroke-width=".84"';

function hdim(a, b, y, base, caption) {
  for (const x of [a, b]) { line(x, base, x, y - 4, dim); line(x - 3, y + 3, x + 3, y - 3, dim); }
  line(a, y, b, y, dim); rect((a + b) / 2 - 36, y - 12, 72, 15, `fill="${P}"`);
  text((a + b) / 2, y - 1, caption, 'dim', 'middle');
}
function vdim(x, a, b, base, caption) {
  for (const y of [a, b]) { line(base, y, x - 4, y, dim); line(x - 3, y + 3, x + 3, y - 3, dim); }
  line(x, a, x, b, dim); rect(x - 9, (a + b) / 2 - 22, 18, 44, `fill="${P}"`);
  add(`<text x="${fmt(x + 3)}" y="${fmt((a + b) / 2)}" class="dim" text-anchor="middle" transform="rotate(-90 ${fmt(x + 3)} ${fmt((a + b) / 2)})">${caption}</text>`);
}

function plan(cx, upper) {
  const X = x => cx + x * S, Y = z => B - z * S;
  const L = (x0, z0, x1, z1, style) => line(X(x0), Y(z0), X(x1), Y(z1), style);
  const R = (x, z, w, d, style) => rect(X(x), Y(z + d), w * S, d * S, style);
  const C = (x, z, r, style) => circle(X(x), Y(z), r * S, style);
  const T = (x, z, label, cls = 'room', align = 'middle') => text(X(x), Y(z), label, cls, align);
  const label = (x, z, name, sub = '') => { T(x, z, name, 'room'); if (sub) T(x, z - 0.30, sub, 'sub'); };
  const bounds = ([x0, x1, z0, z1], style) => R(x0, z0, x1 - x0, z1 - z0, style);
  const partition = (x0, z0, x1, z1, col = wall) => L(x0, z0, x1, z1, `stroke="${col}" stroke-width="3.9"`);
  const wood = 'fill="#ebd8bf" stroke="#856548" stroke-width=".9" rx="1.6"';
  const soft = 'fill="#faf4e8" stroke="#99826a" stroke-width=".8" rx="1.4"';
  const equip = 'fill="#eef4f0" stroke="#628073" stroke-width=".82" rx="1.4"';

  function door(x, z, axis, span, side, inswing, threshold = false) {
    const a = X(x), b = Y(z), len = span * S;
    if (axis === 'x') {
      line(a, b, a + side * len, b, `stroke="${threshold ? '#efe6d6' : P}" stroke-width="5.6"`);
      line(a, b, a, b - inswing * len, 'stroke="#7e5b3f" stroke-width="1.35"');
      path(`M${fmt(a + side * len)},${fmt(b)} A${fmt(len)} ${fmt(len)} 0 0 ${(side * inswing > 0) ? 0 : 1} ${fmt(a)},${fmt(b - inswing * len)}`, 'fill="none" stroke="#82654c" stroke-width=".77" stroke-dasharray="2.5 2.5"');
    } else {
      line(a, b, a, b - side * len, `stroke="${P}" stroke-width="4.9"`);
      line(a, b, a + inswing * len, b, 'stroke="#7e5b3f" stroke-width="1.35"');
      path(`M${fmt(a)},${fmt(b - side * len)} A${fmt(len)} ${fmt(len)} 0 0 ${(side * inswing > 0) ? 1 : 0} ${fmt(a + inswing * len)},${fmt(b)}`, 'fill="none" stroke="#82654c" stroke-width=".77" stroke-dasharray="2.5 2.5"');
    }
  }
  function win(a, b, fixed, axis, privacy = false) {
    const h = axis === 'x';
    if (h) line(X(a), Y(fixed), X(b), Y(fixed), `stroke="${P}" stroke-width="7.8"`);
    else line(X(fixed), Y(a), X(fixed), Y(b), `stroke="${P}" stroke-width="7.8"`);
    const sty = 'stroke="#517b79" stroke-width=".85"';
    for (const w of [-0.052, 0.052]) if (h) L(a, fixed + w, b, fixed + w, sty); else L(fixed + w, a, fixed + w, b, sty);
    for (const n of [a, (a + b) / 2, b]) if (h) L(n, fixed - 0.083, n, fixed + 0.083, sty); else L(fixed - 0.083, n, fixed + 0.083, n, sty);
    if (privacy && h) L(a, fixed - 0.15, b, fixed - 0.15, 'stroke="#517b79" stroke-width=".8" stroke-dasharray="2 2"');
  }
  function bed(x, z, w, d, head = 'north') {
    R(x, z, w, d, wood); R(x + 0.06, z + 0.06, w - 0.12, d - 0.12, soft);
    const q = head === 'north' ? z + d - 0.43 : z + 0.13;
    if (w < 1.2) R(x + w / 2 - 0.28, q, 0.56, 0.28, soft);
    else for (let i = 0; i < 2; i++) R(x + 0.10 + i * (w - 0.16) / 2, q, (w - 0.24) / 2, 0.28, soft);
    const a = head === 'north' ? z + d - 0.53 : z + 0.53;
    for (const t of [0, head === 'north' ? -0.13 : 0.13]) L(x + 0.08, a + t, x + w - 0.08, a + t, 'stroke="#a59076" stroke-width=".68"');
  }
  function storage(x, z, w, d) {
    R(x, z, w, d, wood);
    if (w > d) for (let i = 1; i < 3; i++) L(x + w * i / 3, z + 0.03, x + w * i / 3, z + d - 0.03, 'stroke="#a18c74" stroke-width=".75"');
    else for (let i = 1; i < 3; i++) L(x + 0.03, z + d * i / 3, x + w - 0.03, z + d * i / 3, 'stroke="#a18c74" stroke-width=".75"');
  }
  function stairs(x0, x1, z0, z1, up) {
    const mid = (x0 + x1) / 2, half = z1 - 0.90;
    R(x0, z0, x1 - x0, z1 - z0, `fill="${up ? '#e5c49f' : '#eee6d9'}" stroke="#6f5440" stroke-width="1.25"`);
    R(x0, half, x1 - x0, 0.90, 'fill="url(#deck)" stroke="#947252" stroke-width=".7"');
    R(mid - 0.05, z0, 0.10, half - z0, 'fill="#7d5c43"');
    for (let k = 1; k < 9; k++) {
      const z = z0 + (half - z0) * k / 9;
      L(x0, z, mid - 0.05, z, `stroke="#8b6a50" stroke-width=".77" ${up ? '' : 'stroke-dasharray="3 2"'}`);
      L(mid + 0.05, z, x1, z, `stroke="#8b6a50" stroke-width=".77" ${up && k < 5 ? 'stroke-dasharray="3 2"' : ''}`);
    }
    const a = up ? (x0 + mid) / 2 : (mid + x1) / 2, b = up ? (mid + x1) / 2 : (x0 + mid) / 2;
    path(`M${X(a)},${Y(z0 + 0.19)} V${Y(z1 - 0.45)} H${X(b)} V${Y(z0 + 1.15)}`, 'fill="none" stroke="#965238" stroke-width="1.35" marker-end="url(#arrow)"');
    for (const x of [x0, x1]) L(x, z0, x, z1, 'stroke="#654f3e" stroke-width="2"');
    L(up ? mid : x0, z0, up ? x1 : mid, z0, 'stroke="#654f3e" stroke-width="2"');
    T(a, z0 - 0.27, up ? 'UP' : 'DN', 'arrow-note');
  }
  function extSteps(x, z, w, d, north) {
    R(x, z, w, d, 'fill="url(#deck)" stroke="#8a664c" stroke-width="1.3"');
    for (let k = 1; k < 4; k++) L(x, z + d * k / 4, x + w, z + d * k / 4, 'stroke="#8a664c" stroke-width=".8"');
    L(x + w * 0.5, z + d * (north ? 0.88 : 0.12), x + w * 0.5, z + d * (north ? 0.12 : 0.88), 'stroke="#965238" stroke-width="1.5" marker-end="url(#arrow)"');
  }

  const roofStyle = 'fill="#ece5d7" stroke="#9c784c" stroke-width="1.1" stroke-dasharray="5 4"';
  const rail = 'stroke="#916a4d" stroke-width="2.2"';
  const casework = 'fill="#d5bd9e" stroke="#8d735d" stroke-width=".85" rx="2"';
  const badge = (x, z, n) => { C(x, z, 0.16, 'fill="#935839"'); T(x, z - 0.065, n, 'badge'); };
  function openDoor([a, b], fixed, axis, side, inswing, threshold = false) {
    door(side === 1 ? a : b, fixed, axis, b - a, side, inswing, threshold);
  }
  function sideDoor([a, b], x, side, inswing) { door(x, side === 1 ? a : b, 'z', b - a, side, inswing); }
  function doubleDoor([a, b], fixed, inswing) {
    door(a, fixed, 'x', (b - a) / 2, 1, inswing, true);
    door(b, fixed, 'x', (b - a) / 2, -1, inswing, true);
  }
  function envelope(box, openings) {
    bounds(box, `fill="none" stroke="${wall}" stroke-width="7.0"`);
    const [x0, x1, z0, z1] = box;
    for (const [key, fixed, axis] of [['S', z0, 'x'], ['N', z1, 'x'], ['W', x0, 'z'], ['E', x1, 'z']]) {
      for (const [a, b, k] of openings[key]) {
        if (k === 'door') {
          if (b - a > 1.2) doubleDoor([a, b], fixed, key === 'S' ? 1 : -1);
          else openDoor([a, b], fixed, 'x', 1, key === 'S' ? 1 : -1, true);
        } else win(a, b, fixed, axis, k === 'vent');
      }
    }
  }

  if (!upper) {
    bounds(lowerRoof, 'fill="none" stroke="#9c784c" stroke-width="1.1" stroke-dasharray="5 4"');
    bounds(deck, 'fill="url(#deck)" stroke="#926849" stroke-width="1.3"');
    for (const x of [verandaPostsX[0], verandaPostsX[5]]) L(x, verandaPostsZ[0], x, verandaPostsZ[4], rail);
    for (const [a, b] of [[verandaPostsX[0], frontStair[0]], [frontStair[1], verandaPostsX[5]]]) L(a, verandaPostsZ[0], b, verandaPostsZ[0], rail);
    for (const [a, b] of [[verandaPostsX[0], rearStair[0]], [rearStair[1], verandaPostsX[5]]]) L(a, verandaPostsZ[4], b, verandaPostsZ[4], rail);
    for (const x of [verandaPostsX[0], verandaPostsX[5]]) for (const z of verandaPostsZ) R(x - 0.09, z - 0.09, 0.18, 0.18, `fill="${wall}"`);
    for (const z of [verandaPostsZ[0], verandaPostsZ[4]]) for (const x of verandaPostsX.slice(1, -1)) R(x - 0.09, z - 0.09, 0.18, 0.18, `fill="${wall}"`);
    for (const [i, [x, a, z, b]] of [frontStair, rearStair].entries()) extSteps(x, z, a - x, b - z, i === 1);
    T(1.55, -2.85, 'FRONT STAIR', 'small', 'start');
    T(4.95, 10.75, 'GARDEN STAIR', 'small', 'end');

    bounds(lower, 'fill="url(#boards)"');
    bounds(lowerRooms.bath, 'fill="url(#tiles)"');
    bounds(lowerRooms.utility, 'fill="url(#tiles)"');

    // Kitchen: West cooking run, North sink counter joined to East appliance bay; freestanding fridge south of the L-run facing WEST.
    R(-4.27, 4.75, 0.62, 2.80, casework); // West hob run
    R(-4.27, 7.65, 3.61, 0.63, casework); // North sink run meets East appliance return
    R(-3.16, 7.72, 0.62, 0.46, equip); R(-3.10, 7.77, 0.44, 0.34, 'fill="none" stroke="#789184" stroke-width=".75"');
    R(-4.22, 5.82, 0.52, 0.56, equip); for (const a of [5.96, 6.23]) C(-3.96, a, 0.065, 'fill="none" stroke="#76887b" stroke-width=".7"');
    R(-1.33, 4.99, 0.66, 0.72, equip); // Freestanding fridge facing west
    L(-1.36, 5.35, -3.58, 5.35, 'stroke="#517b79" stroke-width=".8" stroke-dasharray="3 2"');
    T(-2.55, 5.68, '2.27 m CLEAR AISLE', 'micro');
    R(-1.25, 6.05, 0.58, 1.58, casework); // East appliance return, north of fridge
    R(-1.09, 7.02, 0.34, 0.46, equip); // microwave
    R(-1.07, 6.72, 0.26, 0.26, equip); C(-0.94, 6.85, 0.095, equip); // rice cooker
    C(-0.94, 6.51, 0.11, equip); // blender
    R(-1.07, 6.08, 0.30, 0.28, equip); // air fryer

    // Lower Bath: door shifted left [-0.25, 0.60], shower west, WC north, vanity east.
    R(-0.55, 7.25, 1.15, 1.10, equip); L(0.60, 7.35, 0.60, 8.35, 'stroke="#517b79" stroke-width="1.2"');
    R(0.88, 8.05, 0.36, 0.20, equip); C(1.06, 7.80, 0.18, equip);
    R(1.50, 6.20, 0.48, 0.90, equip); C(1.70, 6.65, 0.15, 'fill="none" stroke="#789184" stroke-width=".75"');
    R(-0.55, 4.75, 0.62, 0.65, equip); C(-0.24, 5.07, 0.19, 'fill="none" stroke="#789184" stroke-width=".7"');

    // Downstairs Study (2.95 x 3.95 = 11.65 m2): north desk, swivel chair, east shelving, west-window armchair facing east.
    R(-6.60, 7.50, 1.60, 0.72, wood); C(-5.80, 7.06, 0.24, soft);
    storage(-4.72, 5.30, 0.32, 1.75);
    R(-7.08, 5.74, 0.80, 0.82, soft); R(-7.08, 5.74, 0.18, 0.82, wood); C(-6.72, 6.86, 0.22, wood);

    // Guest Bedroom 05 (3.05 x 3.95 = 12.05 m2) & Mudroom (2.20 x 3.95 = 8.69 m2).
    bed(2.90, 6.18, 1.54, 2.02); storage(2.14, 6.25, 0.50, 1.40); R(4.56, 7.65, 0.36, 0.40, wood);
    storage(6.72, 5.65, 0.48, 1.45); R(6.78, 7.25, 0.42, 0.85, wood);

    // Dining (22.70 m2) & Living (23.36 m2).
    R(-6.05, 1.75, 2.55, 0.96, wood);
    for (const x of [-5.65, -4.775, -3.90]) for (const z of [1.28, 2.82]) R(x - 0.22, z - 0.20, 0.44, 0.40, soft);
    storage(-4.85, 3.88, 1.45, 0.44);

    R(2.65, 1.30, 3.20, 2.85, 'fill="#ddc2a0" stroke="#bb946c" stroke-width=".75" rx="5"');
    R(5.02, 1.55, 0.86, 2.40, wood); R(5.12, 1.63, 0.56, 2.24, soft);
    R(3.74, 0.90, 0.82, 0.80, soft); R(3.74, 0.90, 0.82, 0.16, wood);
    R(3.55, 2.13, 0.74, 1.24, wood);
    R(2.13, 2.02, 0.42, 1.48, casework); R(2.11, 2.05, 0.08, 1.42, 'fill="#3e4643"');

    // Partitions & doors.
    for (const x of [-4.35, -0.60, 2.05, 5.10]) partition(x, 4.45, x, 8.40);
    partition(-0.60, 5.95, 2.05, 5.95, wet);
    partition(-7.30, 4.45, 5.10, 4.45);
    partition(-2.20, 0, -2.20, 4.45); partition(2.05, 0, 2.05, 4.45);
    stairs(...stair, true);

    for (const n of ['study', 'kitchen', 'utility', 'guest']) openDoor(lowerDoors[n], 4.45, 'x', n === 'guest' || n === 'study' ? -1 : 1, 1, true);
    openDoor(lowerDoors.bath, 5.95, 'x', 1, 1);
    sideDoor(lowerDoors.dining, -2.20, 1, -1);
    sideDoor(lowerDoors.living, 2.05, 1, 1);

    label(-4.75, 3.60, 'DINING', '22.7 m²'); label(4.70, 0.88, 'LIVING', '23.4 m²');
    label(-5.82, 5.85, 'STUDY', '11.7 m²'); label(-2.55, 6.20, 'KITCHEN', '14.8 m²');
    label(0.85, 7.05, 'BATH 01'); label(3.65, 5.55, 'BEDROOM 05', '12.1 m²');
    T(1.15, 5.30, 'UTILITY', 'micro'); label(6.15, 6.45, 'MUDROOM');
    T(-0.50, 0.90, 'FOYER', 'small');
    label(0, -1.12, 'OPEN SERAMBI VERANDA', '2.20 m front · 1.60 m sides & back');
    label(0, 9.20, 'OPEN REAR VERANDA', '1.60 m deep (matches sides)');

    badge(2.58, 3.38, '1'); badge(-1.65, 7.25, '2'); badge(0.25, 6.45, '3'); badge(-1.65, 5.35, '4');
    envelope(lower, lowerOpenings);
    hdim(X(deck[0]), X(deck[1]), 220, Y(deck[3]) - 5, '17.80 m');
    hdim(X(lower[0]), X(lower[1]), 262, Y(lower[3]) - 8, '14.60 m');
    vdim(X(deck[0]) - 30, Y(deck[3]), Y(deck[2]), X(deck[0]) - 4, '12.20 m');
  } else {
    bounds(lowerRoof, roofStyle);
    const [e0, e1, s, n] = lowerRoof, [u0, u1, v, w] = upperBounds;
    for (const [x, z, u, vv] of [[e0, s, u0, v], [e1, s, u1, v], [e0, n, u0, w], [e1, n, u1, w]]) {
      L(x, z, u, vv, 'stroke="#b6a286" stroke-width=".85" stroke-dasharray="3 3"');
    }
    T(-4.20, -1.45, 'LOWER ROOF TIER', 'small');
    T(-4.20, -1.75, 'Curved layar roof · peak 5.20 m', 'micro');

    bounds(upperBounds, 'fill="url(#boards)"');
    bounds(upperRooms.shared, 'fill="url(#tiles)"');
    bounds(upperRooms.ensuite, 'fill="url(#tiles)"');
    bounds(balcony, 'fill="url(#deck)" stroke="#936946" stroke-width="1.25"');
    const [bl, br, bz] = balcony;
    L(bl, 0, bl, bz, rail); L(bl, bz, br, bz, rail); L(br, bz, br, 0, rail);
    for (const x of [bl + 0.08, br - 0.08]) R(x - 0.06, bz + 0.03, 0.12, 0.12, `fill="${wall}"`);
    L(bl - 0.28, -2.15, br + 0.28, -2.15, 'stroke="#9c784c" stroke-width="1.1" stroke-dasharray="3 2"');
    T(0, -0.95, 'ANJUNG ATAS', 'small'); T(0, -1.25, '3.40 × 1.75 m', 'micro');

    // Primary Bedroom (22.44 m2 — largest bedroom): king bed, bench, wardrobe, armchair.
    bed(-5.05, 0.55, 1.85, 2.12, 'south');
    for (const x of [-5.58, -3.05]) R(x, 0.30, 0.42, 0.42, wood);
    R(-4.65, 2.85, 1.15, 0.42, wood);
    storage(-2.22, 1.25, 0.52, 2.10);
    R(-5.72, 3.40, 1.35, 1.20, 'fill="#e6dfca" stroke="#b7aa8b" stroke-width=".7" rx="4"');
    C(-5.25, 4.10, 0.41, soft); R(-5.56, 3.90, 0.42, 0.62, soft); C(-4.50, 3.92, 0.20, wood);

    // Ensuite (8.25 m2).
    R(-5.90, 7.10, 1.10, 1.20, equip); L(-4.80, 7.20, -4.80, 8.30, 'stroke="#517b79" stroke-width="1.2"');
    R(-4.15, 7.98, 0.38, 0.22, equip); C(-3.96, 7.75, 0.18, equip);
    R(-4.08, 6.05, 0.50, 1.00, equip); C(-3.82, 6.55, 0.16, 'fill="none" stroke="#789184" stroke-width=".75"');

    // Bedroom 03 (10.40 m2).
    bed(-2.85, 6.28, 1.45, 1.98, 'north'); R(-3.32, 7.75, 0.38, 0.38, wood);
    storage(-0.92, 6.45, 0.50, 1.45);

    // Shared Bath 02 (7.68 m2).
    R(-0.28, 7.20, 1.10, 1.12, equip); L(0.82, 7.30, 0.82, 8.32, 'stroke="#517b79" stroke-width="1.2"');
    R(1.36, 7.98, 0.38, 0.22, equip); C(1.55, 7.75, 0.18, equip);
    R(1.50, 5.95, 0.48, 0.90, equip); C(1.72, 6.40, 0.15, 'fill="none" stroke="#789184" stroke-width=".75"');

    // Bedroom 02 (16.79 m2) & Bedroom 04 (16.39 m2).
    bed(3.45, 0.45, 1.60, 2.06, 'south'); for (const x of [2.95, 5.18]) R(x, 0.32, 0.40, 0.40, wood);
    storage(2.14, 1.25, 0.52, 1.55);
    bed(3.45, 6.25, 1.50, 2.00, 'north'); for (const x of [2.95, 5.08]) R(x, 7.78, 0.40, 0.40, wood);
    storage(2.14, 5.85, 0.52, 1.55);

    // Partitions & doors.
    partition(-1.60, 0, -1.60, 5.10);
    partition(-6.00, 5.10, -0.35, 5.10);
    partition(-3.50, 5.10, -3.50, 8.40, wet);
    partition(-0.35, 5.10, -0.35, 8.40, wet);
    partition(-0.35, 5.20, 2.05, 5.20);
    partition(2.05, 0, 2.05, 8.40);
    partition(2.05, 4.25, 6.00, 4.25);
    stairs(...stair, false);

    sideDoor(upperDoors.primary, -1.60, -1, -1);
    openDoor(upperDoors.ensuite, 5.10, 'x', 1, 1);
    openDoor(upperDoors.br3, 5.10, 'x', -1, 1);
    openDoor(upperDoors.shared, 5.20, 'x', 1, 1);
    sideDoor(upperDoors.br2, 2.05, -1, 1);
    sideDoor(upperDoors.br4, 2.05, 1, 1);

    label(-3.90, 4.25, 'PRIMARY BEDROOM', '22.4 m² (Largest)');
    label(-4.75, 6.65, 'ENSUITE', '8.3 m²');
    label(-2.10, 5.75, 'BEDROOM 03', '10.4 m²');
    label(0.85, 6.80, 'BATH 02', '7.7 m²');
    label(4.15, 3.60, 'BEDROOM 02', '16.8 m²');
    label(4.15, 5.65, 'BEDROOM 04', '16.4 m²');
    T(0.25, 0.72, 'GALLERY', 'micro');
    T(1.30, 3.00, 'HALL', 'small');

    envelope(upperBounds, upperOpenings);
    hdim(X(-6.0), X(6.0), 282, Y(8.4) - 7, '12.00 m');
    vdim(X(e0) - 18, Y(8.4), Y(0), X(u0) - 3, '8.40 m');
    hdim(X(bl), X(br), 842, Y(bz) + 6, '3.40 m');
  }
}

add(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="title desc">
<title id="title">Rumah Anjung Seri Tanjung – Revision E floor plans</title>
<desc id="desc">Widened lower floor with equal 1.60 m side and back verandas, larger study, ergonomic kitchen fridge bay; curved Malay layar lower roof with arched left and right gable ends; matched arched balcony canopy; enlarged 22.4 m2 primary bedroom.</desc>
<defs>
<pattern id="boards" patternUnits="userSpaceOnUse" width="8" height="58"><rect width="8" height="58" fill="#f4e8d7"/><path d="M.5 0 V58" fill="none" stroke="#e2cdb0" stroke-width=".46"/></pattern>
<pattern id="deck" patternUnits="userSpaceOnUse" width="10" height="70"><rect width="10" height="70" fill="#e5c6a2"/><path d="M.5 0 V70" stroke="#a97950" stroke-width=".55" opacity=".68"/></pattern>
<pattern id="tiles" patternUnits="userSpaceOnUse" width="10" height="10"><rect width="10" height="10" fill="#dce8df"/><path d="M.5 0 V10 M0 .5 H10" fill="none" stroke="#adc5b7" stroke-width=".54"/></pattern>
<marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0 0 L6 3 L0 6 Z" fill="#965238"/></marker>
</defs>
<style>
text{font-family:ui-sans-serif,system-ui,-apple-system,Arial,sans-serif;fill:${ink}}.head{font-family:Georgia,serif;font-size:46px;font-weight:bold;letter-spacing:-1.4px}.title{font-family:Georgia,serif;font-size:27px;font-weight:bold}.super,.small{font-weight:760;letter-spacing:1.8px;fill:${copper}}.super{font-size:11px}.small{font-size:9.6px;letter-spacing:.9px}.room{font-size:10px;font-weight:780;letter-spacing:.3px}.sub,.micro,.dim{font-size:9.2px;fill:#44574a}.dim,.arrow-note{font-weight:690}.arrow-note{font-size:9px;fill:${copper}}.details{font-size:11.3px;fill:#405347}.intro{font-size:14.8px;fill:#405347}.foot{font-size:9px;letter-spacing:.8px;fill:#485b50}.badge{fill:#fff9ef;font-size:7.4px;font-weight:800}
</style>`);

rect(0, 0, W, H, `fill="${P}"`); rect(0, 0, 9, H, 'fill="#946046"');
text(52, 40, 'RUMAH ANJUNG SERI TANJUNG / CONCEPT DESIGN', 'super');
text(51, 94, 'Arched Malay layar roof, larger master & study', 'head');
text(53, 122, 'Revision E adds curved layar gables at left, right and the upper balcony, enlarges the primary bedroom (22.4 m²) and study (11.7 m²), and clears 2.27 m in front of the fridge.', 'intro');
rect(1360, 44, 330, 74, 'fill="#eee6d7"');
text(1378, 70, 'REVISION E / PLAN SHEET A–01', 'super');
text(1378, 94, '5 bedrooms · 1 study · 3 bathrooms', 'details');
line(52, 144, 1690, 144, 'stroke="#c3b4a2"');
text(80, 176, '01 / Raised ground floor', 'title');
text(82, 197, '+0.60 m · 122.6 m² enclosed · 94.5 m² open wraparound veranda', 'small');
text(952, 176, '02 / Set-back upper floor', 'title');
text(954, 197, '+4.10 m · 100.8 m² enclosed · 6.0 m² centered covered balcony', 'small');

plan(435, false);
plan(1290, true);

text(875, 420, 'N', 'super', 'middle');
path('M875 430 L868 458 L875 452 L882 458 Z', 'fill="#3c5246"');
line(875, 449, 875, 474, 'stroke="#3c5246"');
text(875, 496, 'SOUTH', 'small', 'middle'); text(875, 513, 'FRONT', 'small', 'middle');

line(52, 916, 1690, 916, 'stroke="#c3b4a2"');
text(53, 942, '01 / REVISION E KEY FIXES', 'super');
text(53, 964, '1 · Smart TV & 0.90 m living door   |   2 · Appliance counter: microwave, rice cooker, blender, air fryer', 'details');
text(53, 984, '3 · Bath door shifted left clear of vanity   |   4 · Freestanding fridge: 2.27 m clear aisle, no counter in front', 'details');
text(53, 1004, 'Back veranda 1.60 m; primary 22.4 m²; matching layar gables on both roof tiers and balcony.', 'details');
text(780, 942, '02 / MATERIAL KEY', 'super');
rect(780, 954, 16, 11, 'fill="url(#deck)" stroke="#926849" stroke-width=".9"'); text(804, 964, 'Open timber veranda or balcony', 'details');
rect(780, 974, 16, 11, 'fill="url(#boards)" stroke="#856548" stroke-width=".9"'); text(804, 984, 'Enclosed timber floor', 'details');
rect(780, 994, 16, 11, 'fill="url(#tiles)" stroke="#628073" stroke-width=".9"'); text(804, 1004, 'Waterproof wet room', 'details');
rect(780, 1014, 16, 11, 'fill="#ece5d7" stroke="#9c784c" stroke-width=".9" stroke-dasharray="3 2"'); text(804, 1024, 'Curved layar lower roof', 'details');
text(1240, 942, '03 / GRAPHIC SCALE', 'super');
for (let i = 0; i < 4; i++) {
  rect(1240 + i * S, 958, S, 8, `fill="${i % 2 ? '#faf7ef' : '#523b30'}" stroke="#523b30" stroke-width=".8"`);
  text(1240 + i * S, 982, `${i}`, 'dim', 'middle');
}
text(1240 + 4 * S, 982, '4 m', 'dim', 'middle');
text(1240, 1004, 'Dimensions in metres · Furniture indicative', 'details');
text(53, 1054, 'CONCEPT ONLY · VERIFY STRUCTURE, STAIR HEADROOM, EGRESS AND WEATHERPROOFING IN DETAILED DESIGN', 'foot');
text(1690, 1054, 'RE / A–01', 'foot', 'end');
add('</svg>');

const outSvg = fileURLToPath(new URL('floor-plans.svg', import.meta.url));
const outPng = fileURLToPath(new URL('floor-plans.png', import.meta.url));
mkdirSync(fileURLToPath(new URL('.', import.meta.url)), { recursive: true });
writeFileSync(outSvg, svg.join('\n'));

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await page.goto(new URL('floor-plans.svg', import.meta.url).href, { waitUntil: 'load' });
  await page.screenshot({ path: outPng, type: 'png' });
} finally { await browser.close(); }
console.log('Built Revision E floor plans:', outSvg, outPng);
