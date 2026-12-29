// Procedural textures for Rumah Besar Seri Tanjung
// Everything is generated on canvas at runtime; no external image assets are required.

import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rgba = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
const jitter = (c, rnd, amt = 12) => {
  const j = (rnd() - 0.5) * amt;
  return [Math.max(0, Math.min(255, c[0] + j)), Math.max(0, Math.min(255, c[1] + j * 0.9)), Math.max(0, Math.min(255, c[2] + j * 0.8))];
};

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function toTexture(canvas, { srgb = true, repeat = null, anisotropy = 8 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = anisotropy;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  t.needsUpdate = true;
  return t;
}

function makeWood({ size = 1024, base, dark, light, planks = 7, dir = 'h', seed = 1, seamDark = 0.75, weather = 0, knots = 2 }) {
  const rnd = mulberry32(seed);
  const c = makeCanvas(size, size); const g = c.getContext('2d');
  g.fillStyle = rgba(base); g.fillRect(0, 0, size, size);
  const vertical = dir === 'v';
  const strip = size / planks;
  for (let i = 0; i < planks; i++) {
    const s0 = i * strip;
    const tone = 0.86 + rnd() * 0.28;
    const col = jitter(mix(base, rnd() > 0.5 ? light : dark, rnd() * 0.22), rnd, 10);
    g.fillStyle = rgba(col); g.fillRect(s0, 0, strip + 0.5, size);
    // broad tonal washes along the plank
    for (let w = 0; w < 7; w++) {
      const off = s0 + rnd() * strip;
      const ww = strip * (0.2 + rnd() * 0.7);
      const grad = vertical
        ? g.createLinearGradient(off, 0, off + ww, 0)
        : g.createLinearGradient(0, off, 0, off + ww);
      grad.addColorStop(0, rgba(light, 0));
      grad.addColorStop(0.5, rgba(rnd() > 0.5 ? light : dark, 0.06 + rnd() * 0.08));
      grad.addColorStop(1, rgba(dark, 0));
      g.fillStyle = grad;
      if (vertical) g.fillRect(off, 0, ww, size); else g.fillRect(0, off, size, ww);
    }
    // grain lines
    const nLines = 42 + Math.floor(strip / 10);
    for (let l = 0; l < nLines; l++) {
      const p = s0 + 3 + rnd() * (strip - 6);
      const amp = 0.6 + rnd() * 3.5 * (strip / 110);
      const freq = 0.004 + rnd() * 0.009;
      const alpha = 0.035 + rnd() * 0.11;
      g.strokeStyle = rgba(rnd() > 0.35 ? dark : light, alpha);
      g.lineWidth = 0.6 + rnd() * 1.6;
      g.beginPath();
      if (vertical) {
        for (let y = 0; y <= size; y += 16) {
          const x = p + Math.sin(y * freq + rnd() * 0.4) * amp + (rnd() - 0.5) * 1.2;
          if (y === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
      } else {
        for (let x = 0; x <= size; x += 16) {
          const y = p + Math.sin(x * freq + rnd() * 0.4) * amp + (rnd() - 0.5) * 1.2;
          if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
      }
      g.stroke();
    }
    // knots
    for (let k = 0; k < knots; k++) {
      if (rnd() > 0.55) {
        const kp = s0 + strip * (0.25 + rnd() * 0.5);
        const kt = size * (0.1 + rnd() * 0.8);
        const rx = strip * (0.09 + rnd() * 0.1), ry = rx * (1.4 + rnd());
        for (let r = 0; r < 4; r++) {
          g.strokeStyle = rgba(dark, 0.1 + r * 0.05);
          g.lineWidth = 1.2;
          g.beginPath();
          g.ellipse(vertical ? kp : kt, vertical ? kt : kp, vertical ? rx * (0.5 + r * 0.4) : ry * (0.5 + r * 0.4), vertical ? ry * (0.5 + r * 0.4) : rx * (0.5 + r * 0.4), vertical ? 0 : Math.PI / 2, 0, Math.PI * 2);
          g.stroke();
        }
        g.fillStyle = rgba(dark, 0.35);
        g.beginPath(); g.ellipse(vertical ? kp : kt, vertical ? kt : kp, rx * 0.3, ry * 0.3, 0, 0, Math.PI * 2); g.fill();
      }
    }
    // seams
    if (i > 0) {
      g.fillStyle = rgba(dark, seamDark);
      if (vertical) g.fillRect(s0 - 2.5, 0, 5, size); else g.fillRect(0, s0 - 2.5, size, 5);
      g.fillStyle = rgba(light, 0.22);
      if (vertical) g.fillRect(s0 + 2.5, 0, 2, size); else g.fillRect(0, s0 + 2.5, size, 2);
    }
    // butt joints
    if (rnd() > 0.25) {
      const bt = size * (0.15 + rnd() * 0.7);
      g.fillStyle = rgba(dark, seamDark * 0.8);
      if (vertical) g.fillRect(s0, bt - 2, strip, 4); else g.fillRect(bt - 2, s0, 4, strip);
    }
  }
  // weathering
  if (weather > 0) {
    for (let i = 0; i < 90; i++) {
      const x = rnd() * size, y = rnd() * size, r = 8 + rnd() * 70;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, rgba(rnd() > 0.5 ? [175, 170, 155] : [48, 40, 30], weather * rnd()));
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  return toTexture(c);
}

function makePlaster() {
  const size = 512, c = makeCanvas(size, size), g = c.getContext('2d');
  const rnd = mulberry32(77);
  g.fillStyle = '#E7DBC0'; g.fillRect(0, 0, size, size);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * size, y = rnd() * size, r = 20 + rnd() * 110;
    const light = rnd() > 0.48;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, light ? 'rgba(255,247,226,0.11)' : 'rgba(136,112,78,0.08)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
  }
  for (let i = 0; i < 1100; i++) {
    const x = rnd() * size, y = rnd() * size, l = 2 + rnd() * 14;
    g.strokeStyle = rnd() > 0.5 ? 'rgba(255,248,228,0.08)' : 'rgba(110,92,64,0.055)';
    g.lineWidth = 0.6 + rnd();
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.4, y + (rnd() - 0.5) * 3, x + l, y + (rnd() - 0.5) * 2); g.stroke();
  }
  const img = g.getImageData(0, 0, size, size), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() - 0.5) * 11;
    d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.85;
  }
  g.putImageData(img, 0, 0);
  return toTexture(c);
}

function makeStone({ size = 512, base = [142, 137, 124], light = [176, 169, 150], dark = [82, 79, 70], rows = 4, cols = 3, mortar = '#4e4a42', seed = 4, blocks = true, variation = 16 }) {
  const rnd = mulberry32(seed);
  const c = makeCanvas(size, size), g = c.getContext('2d');
  g.fillStyle = mortar; g.fillRect(0, 0, size, size);
  if (blocks) {
    const rh = size / rows, cw = size / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * cw * 0.5;
      for (let k = -1; k <= cols; k++) {
        const x = k * cw + off, y = r * rh;
        const col = jitter(mix(base, rnd() > 0.5 ? light : dark, rnd() * 0.45), rnd, variation);
        g.fillStyle = rgba(col); g.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        const gr = g.createLinearGradient(x, y, x + cw, y + rh);
        gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.14)');
        g.fillStyle = gr; g.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        // chisel texture
        for (let s = 0; s < 38; s++) {
          g.strokeStyle = rnd() > 0.5 ? 'rgba(255,248,230,0.07)' : 'rgba(0,0,0,0.09)';
          g.lineWidth = 0.7 + rnd() * 1.2;
          const sx = x + 4 + rnd() * (cw - 10), sy = y + 4 + rnd() * (rh - 10);
          g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rnd() - 0.5) * 14, sy + (rnd() - 0.5) * 6); g.stroke();
        }
      }
    }
  } else {
    g.fillStyle = rgba(base); g.fillRect(0, 0, size, size);
    for (let i = 0; i < 120; i++) {
      const x = rnd() * size, y = rnd() * size, r = 10 + rnd() * 90;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, rgba(rnd() > 0.5 ? light : dark, 0.1 + rnd() * 0.12)); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 35; i++) {
      g.strokeStyle = rgba(rnd() > 0.5 ? light : dark, 0.2 + rnd() * 0.2);
      g.lineWidth = 0.7 + rnd() * 1.8;
      g.beginPath();
      let x = rnd() * size, y = rnd() * size; g.moveTo(x, y);
      for (let k = 0; k < 8; k++) { x += (rnd() - 0.5) * 80; y += (rnd() - 0.5) * 34; g.lineTo(x, y); }
      g.stroke();
    }
  }
  const img = g.getImageData(0, 0, size, size), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() - 0.5) * 14;
    d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.9;
  }
  g.putImageData(img, 0, 0);
  return toTexture(c);
}

function makeRoof() {
  const size = 1024, c = makeCanvas(size, size), g = c.getContext('2d');
  const rnd = mulberry32(303);
  g.fillStyle = '#252927'; g.fillRect(0, 0, size, size);
  const rows = 5, cols = 7, rh = size / rows, cw = size / cols;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    for (let k = -1; k <= cols; k++) {
      const off = (r % 2) * cw * 0.5;
      const x = k * cw + off;
      const col = jitter([46 + rnd() * 10, 50 + rnd() * 10, 47 + rnd() * 9], rnd, 9);
      g.fillStyle = rgba(col); g.fillRect(x + 1.5, y + 1.5, cw - 3, rh - 3);
      const gr = g.createLinearGradient(x, y, x + cw, y + rh);
      gr.addColorStop(0, 'rgba(198,206,194,0.14)'); gr.addColorStop(0.45, 'rgba(255,255,255,0)'); gr.addColorStop(0.8, 'rgba(0,0,0,0.24)'); gr.addColorStop(1, 'rgba(0,0,0,0.38)');
      g.fillStyle = gr; g.fillRect(x + 1.5, y + 1.5, cw - 3, rh - 3);
      // subtle tile curve
      g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(x + 2, y + rh - 5); g.quadraticCurveTo(x + cw * 0.5, y + rh + 2, x + cw - 2, y + rh - 5); g.stroke();
      g.strokeStyle = 'rgba(190,200,190,0.14)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x + 3, y + 4); g.lineTo(x + cw - 3, y + 4); g.stroke();
    }
    g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(0, y + rh - 3, size, 5);
  }
  for (let i = 0; i < 110; i++) {
    const x = rnd() * size, y = rnd() * size, r = 10 + rnd() * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rnd() > 0.6 ? 'rgba(93,108,75,0.14)' : 'rgba(135,130,110,0.09)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return { map: toTexture(c), bump: toTexture(c, { srgb: false }) };
}

function makeFabric(base, seed = 1, lineAlpha = 0.16) {
  const size = 256, c = makeCanvas(size, size), g = c.getContext('2d');
  const rnd = mulberry32(seed);
  g.fillStyle = rgba(base); g.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 3) {
    g.strokeStyle = rgba(rnd() > 0.5 ? [255, 255, 255] : [0, 0, 0], lineAlpha * (0.5 + rnd() * 0.6));
    g.lineWidth = 0.7; g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(size, y + 0.5); g.stroke();
  }
  for (let x = 0; x < size; x += 3) {
    g.strokeStyle = rgba(rnd() > 0.5 ? [255, 255, 255] : [0, 0, 0], lineAlpha * (0.35 + rnd() * 0.55));
    g.lineWidth = 0.7; g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, size); g.stroke();
  }
  for (let i = 0; i < 200; i++) {
    g.fillStyle = rgba(rnd() > 0.5 ? [255, 255, 255] : [0, 0, 0], 0.025 + rnd() * 0.04);
    g.fillRect(rnd() * size, rnd() * size, 1.4, 1.4);
  }
  return toTexture(c);
}

function makeRattan() {
  const size = 512, c = makeCanvas(size, size), g = c.getContext('2d');
  const rnd = mulberry32(44);
  g.fillStyle = '#7a572f'; g.fillRect(0, 0, size, size);
  const n = 14, w = size / n;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const horizontal = (i + j) % 2 === 0;
      const x = i * w, y = j * w;
      const col = jitter(horizontal ? [186, 143, 86] : [157, 114, 64], rnd, 18);
      g.fillStyle = rgba(col);
      if (horizontal) {
        const gr = g.createLinearGradient(x, y, x, y + w);
        gr.addColorStop(0, 'rgba(60,38,16,0.55)'); gr.addColorStop(0.3, rgba(mix(col, [255, 225, 170], 0.25))); gr.addColorStop(0.7, rgba(col)); gr.addColorStop(1, 'rgba(46,28,10,0.5)');
        g.fillStyle = gr; g.fillRect(x - 1, y + w * 0.18, w + 2, w * 0.64);
      } else {
        const gr = g.createLinearGradient(x, y, x + w, y);
        gr.addColorStop(0, 'rgba(60,38,16,0.55)'); gr.addColorStop(0.3, rgba(mix(col, [255, 225, 170], 0.25))); gr.addColorStop(0.7, rgba(col)); gr.addColorStop(1, 'rgba(46,28,10,0.5)');
        g.fillStyle = gr; g.fillRect(x + w * 0.18, y - 1, w * 0.64, w + 2);
      }
    }
  }
  return toTexture(c);
}

function drawDiamond(g, x, y, w, h, col, lw = 2) {
  g.strokeStyle = col; g.lineWidth = lw;
  g.beginPath(); g.moveTo(x, y - h / 2); g.lineTo(x + w / 2, y); g.lineTo(x, y + h / 2); g.lineTo(x - w / 2, y); g.closePath(); g.stroke();
}
function drawRosette(g, x, y, r, petals, colors, rot = 0, lw = 2) {
  for (let i = 0; i < petals; i++) {
    const a = rot + (i / petals) * Math.PI * 2;
    const px = x + Math.cos(a) * r * 0.55, py = y + Math.sin(a) * r * 0.55;
    g.save(); g.translate(px, py); g.rotate(a);
    g.fillStyle = colors[i % colors.length];
    g.beginPath(); g.ellipse(0, 0, r * 0.48, r * 0.2, 0, 0, Math.PI * 2); g.fill();
    if (lw) { g.strokeStyle = 'rgba(30,22,14,0.5)'; g.lineWidth = lw * 0.5; g.stroke(); }
    g.restore();
  }
  g.fillStyle = colors[0]; g.beginPath(); g.arc(x, y, r * 0.2, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(20,15,10,0.5)'; g.lineWidth = lw * 0.6; g.stroke();
}

function makeSongketRug() {
  const w = 1024, h = 768, c = makeCanvas(w, h), g = c.getContext('2d');
  const rnd = mulberry32(515);
  const emerald = [23, 64, 58], emeraldD = [14, 43, 39], gold = [201, 164, 91], ochre = [177, 123, 55], cream = [232, 220, 192], rust = [166, 88, 55], ink = [24, 28, 25];
  g.fillStyle = rgba(emerald); g.fillRect(0, 0, w, h);
  // woven texture
  for (let i = 0; i < 3000; i++) {
    g.fillStyle = rgba(rnd() > 0.5 ? [255, 255, 255] : [0, 0, 0], 0.018);
    g.fillRect(rnd() * w, rnd() * h, 2, 1);
  }
  // borders
  g.fillStyle = rgba(ink); g.fillRect(0, 0, w, 38); g.fillRect(0, h - 38, w, 38); g.fillRect(0, 0, 38, h); g.fillRect(w - 38, 0, 38, h);
  g.strokeStyle = rgba(gold); g.lineWidth = 5; g.strokeRect(46, 46, w - 92, h - 92);
  g.strokeStyle = rgba(cream); g.lineWidth = 1.5; g.strokeRect(58, 58, w - 116, h - 116);
  // border diamonds
  for (let x = 85; x < w - 60; x += 44) {
    drawDiamond(g, x, 38, 20, 22, rgba(gold, 0.9), 2);
    drawDiamond(g, x, h - 38, 20, 22, rgba(gold, 0.9), 2);
  }
  for (let y = 85; y < h - 60; y += 44) {
    drawDiamond(g, 38, y, 22, 20, rgba(gold, 0.9), 2);
    drawDiamond(g, w - 38, y, 22, 20, rgba(gold, 0.9), 2);
  }
  // field lattice
  g.save(); g.beginPath(); g.rect(70, 70, w - 140, h - 140); g.clip();
  for (let x = -h; x < w + h; x += 64) {
    g.strokeStyle = rgba(gold, 0.26); g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x, 70); g.lineTo(x + h, 70 + h); g.stroke();
    g.beginPath(); g.moveTo(x, 70); g.lineTo(x - h, 70 + h); g.stroke();
  }
  // field rosettes on lattice intersections
  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 14; col++) {
      const x = 104 + col * 64 + (row % 2) * 32, y = 107 + row * 60;
      if (x > 96 && x < w - 96 && y > 96 && y < h - 96) {
        drawDiamond(g, x, y, 20, 20, rgba(cream, 0.35), 1.3);
        drawRosette(g, x, y, 12, 6, [rgba(gold, 0.9), rgba(rust, 0.9), rgba(cream, 0.85)], Math.PI / 6, 0);
      }
    }
  }
  // central medallion
  const cx = w / 2, cy = h / 2;
  g.save(); g.translate(cx, cy);
  g.fillStyle = rgba(ink, 0.88); g.beginPath();
  g.moveTo(0, -200); g.lineTo(300, 0); g.lineTo(0, 200); g.lineTo(-300, 0); g.closePath(); g.fill();
  g.strokeStyle = rgba(gold); g.lineWidth = 8; g.stroke();
  g.strokeStyle = rgba(cream); g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(0, -168); g.lineTo(252, 0); g.lineTo(0, 168); g.lineTo(-252, 0); g.closePath(); g.stroke();
  g.fillStyle = rgba(emerald); g.beginPath(); g.moveTo(0, -140); g.lineTo(210, 0); g.lineTo(0, 140); g.lineTo(-210, 0); g.closePath(); g.fill();
  // outer petals around medallion
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.save(); g.rotate(a);
    g.fillStyle = rgba(i % 2 ? rust : ochre, 0.9);
    g.beginPath(); g.ellipse(0, -236, 24, 46, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = rgba(gold, 0.95); g.lineWidth = 3; g.stroke();
    g.restore();
  }
  drawRosette(g, 0, 0, 116, 16, [rgba(gold, 1), rgba(cream, 0.95), rgba(rust, 0.95), rgba(ochre, 0.95)], 0, 3);
  drawRosette(g, 0, 0, 58, 8, [rgba(emerald, 1), rgba(gold, 0.95), rgba(cream, 0.9)], Math.PI / 8, 2);
  g.fillStyle = rgba(gold); g.beginPath(); g.arc(0, 0, 17, 0, Math.PI * 2); g.fill();
  g.restore();
  // corner spandrels
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    g.save(); g.translate(cx + sx * 330, cy + sy * 230); g.scale(sx, sy);
    for (let k = 0; k < 3; k++) drawDiamond(g, 0, -k * 28, 44 - k * 9, 36, rgba(gold, 0.7 - k * 0.15), 2);
    g.restore();
  }
  g.restore();
  // subtle weave
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = rgba(rnd() > 0.5 ? [255, 255, 255] : [0, 0, 0], 0.02);
    g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
  }
  return toTexture(c);
}

function makeRugEarth() {
  const w = 1024, h = 768, c = makeCanvas(w, h), g = c.getContext('2d');
  const rnd = mulberry32(717);
  const cream = [225, 214, 194], oat = [203, 188, 163], rust = [164, 84, 53], charcoal = [46, 45, 40], ochre = [181, 139, 73];
  g.fillStyle = rgba(oat); g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4000; i++) {
    g.fillStyle = rgba(rnd() > 0.5 ? [255, 250, 235] : [70, 55, 38], 0.035);
    g.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
  g.fillStyle = rgba(cream); g.fillRect(42, 42, w - 84, h - 84);
  g.strokeStyle = rgba(charcoal, 0.85); g.lineWidth = 10; g.strokeRect(58, 58, w - 116, h - 116);
  g.strokeStyle = rgba(rust); g.lineWidth = 5; g.strokeRect(76, 76, w - 152, h - 152);
  g.strokeStyle = rgba(charcoal, 0.65); g.lineWidth = 2; g.strokeRect(90, 90, w - 180, h - 180);
  // abstract stepped diamond bands
  for (let i = 0; i < 9; i++) {
    const inset = 120 + i * 28;
    g.strokeStyle = rgba(i % 2 ? rust : charcoal, 0.55); g.lineWidth = 3;
    g.beginPath();
    g.moveTo(w / 2, inset); g.lineTo(w - inset, h / 2); g.lineTo(w / 2, h - inset); g.lineTo(inset, h / 2); g.closePath(); g.stroke();
  }
  g.fillStyle = rgba(rust, 0.9);
  g.beginPath(); g.moveTo(w / 2, h / 2 - 80); g.lineTo(w / 2 + 150, h / 2); g.lineTo(w / 2, h / 2 + 80); g.lineTo(w / 2 - 150, h / 2); g.closePath(); g.fill();
  g.fillStyle = rgba(ochre, 0.9); g.beginPath(); g.arc(w / 2, h / 2, 34, 0, Math.PI * 2); g.fill();
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    g.save(); g.translate(w / 2 + dx * 330, h / 2 + dy * 210);
    g.strokeStyle = rgba(charcoal, 0.65); g.lineWidth = 4;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-50 + k * 14, 0); g.lineTo(0, -34 + k * 10); g.lineTo(50 - k * 14, 0); g.lineTo(0, 34 - k * 10); g.closePath(); g.stroke(); }
    g.restore();
  }
  // fringe
  for (let y = 0; y < h; y += 4) {
    g.strokeStyle = rgba(cream, 0.85); g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(8, y + rnd() * 2); g.lineTo(34, y + rnd() * 3); g.stroke();
    g.beginPath(); g.moveTo(w - 8, y + rnd() * 2); g.lineTo(w - 34, y + rnd() * 3); g.stroke();
  }
  return toTexture(c);
}

function makeSongketPattern() {
  const size = 512, c = makeCanvas(size, size), g = c.getContext('2d');
  const rnd = mulberry32(818);
  g.fillStyle = '#18433c'; g.fillRect(0, 0, size, size);
  const gold = [201, 164, 91], cream = [235, 223, 198], rust = [167, 86, 54];
  for (let x = -size; x < size * 2; x += 64) {
    g.strokeStyle = rgba(gold, 0.28); g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + size, size); g.stroke();
    g.beginPath(); g.moveTo(x + size, 0); g.lineTo(x, size); g.stroke();
  }
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const x = 32 + i * 64, y = 32 + j * 64;
    drawDiamond(g, x, y, 34, 34, rgba(gold, 0.8), 2);
    drawRosette(g, x, y, 16, 6, [rgba(gold), rgba(rust), rgba(cream)], 0, 0);
  }
  for (let i = 0; i < 1200; i++) { g.fillStyle = rgba(rnd() > 0.5 ? [255, 255, 255] : [0, 0, 0], 0.025); g.fillRect(rnd() * size, rnd() * size, 1.5, 1.5); }
  return toTexture(c);
}

function makeArt(index) {
  const w = 640, h = 860, c = makeCanvas(w, h), g = c.getContext('2d');
  const rnd = mulberry32(900 + index);
  if (index === 1) {
    const bg = [20, 58, 52];
    g.fillStyle = rgba(bg); g.fillRect(0, 0, w, h);
    // kawung / ceplok grid
    for (let y = 70; y < h - 40; y += 128) {
      for (let x = 70; x < w - 40; x += 128) {
        const ox = x + ((Math.round((y - 70) / 128) % 2) * 64);
        for (let k = 0; k < 4; k++) {
          const a = k * Math.PI / 2 + Math.PI / 4;
          g.save(); g.translate(ox + Math.cos(a) * 36, y + Math.sin(a) * 36); g.rotate(a);
          g.fillStyle = rgba(k % 2 ? [190, 148, 74] : [225, 207, 168], 0.9);
          g.beginPath(); g.ellipse(0, 0, 42, 19, 0, 0, Math.PI * 2); g.fill();
          g.strokeStyle = rgba([18, 32, 27], 0.7); g.lineWidth = 4; g.stroke();
          g.restore();
        }
        g.fillStyle = rgba([160, 83, 51], 0.95); g.beginPath(); g.arc(ox, y, 12, 0, Math.PI * 2); g.fill();
      }
    }
    g.strokeStyle = rgba([201, 164, 91], 0.9); g.lineWidth = 10; g.strokeRect(22, 22, w - 44, h - 44);
    g.strokeStyle = rgba([235, 223, 198], 0.8); g.lineWidth = 2.5; g.strokeRect(38, 38, w - 76, h - 76);
  } else if (index === 2) {
    g.fillStyle = '#D9C7AB'; g.fillRect(0, 0, w, h);
    // pucuk rebung / fern scrolls
    const cols = [[160, 81, 52], [28, 71, 62], [40, 42, 36], [190, 148, 74]];
    for (let s = 0; s < 9; s++) {
      g.save(); g.translate(w * 0.5 + (rnd() - 0.5) * 130, h * (0.14 + s * 0.09));
      g.strokeStyle = rgba(cols[s % cols.length], 0.92); g.lineWidth = 10 + rnd() * 12; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, 0);
      g.bezierCurveTo(-180 * (s % 2 ? 1 : -1), -80, -100 * (s % 2 ? 1 : -1), 110, 120 * (s % 2 ? 1 : -1), 50);
      g.stroke();
      g.fillStyle = rgba(cols[(s + 1) % cols.length], 0.9);
      for (let k = 0; k < 5; k++) {
        const px = (s % 2 ? -1 : 1) * (rnd() * 190 - 95), py = -60 + k * 34 + rnd() * 15;
        g.beginPath(); g.ellipse(px, py, 18 + rnd() * 16, 7 + rnd() * 5, rnd() * 3, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }
    for (let i = 0; i < 24; i++) drawDiamond(g, 40 + rnd() * (w - 80), 40 + rnd() * (h - 80), 18, 18, rgba([40, 42, 36], 0.45), 2);
    g.strokeStyle = rgba([40, 42, 36], 0.85); g.lineWidth = 7; g.strokeRect(20, 20, w - 40, h - 40);
  } else {
    g.fillStyle = '#262D29'; g.fillRect(0, 0, w, h);
    // songket diamond bands
    const bands = [[190, 148, 74], [225, 207, 168], [165, 84, 53], [62, 112, 98]];
    for (let b = 0; b < 5; b++) {
      const y = 90 + b * 155;
      g.strokeStyle = rgba(bands[b % bands.length], 0.85); g.lineWidth = 3;
      for (let x = 30; x < w - 30; x += 40) {
        drawDiamond(g, x, y, 38, 54, rgba(bands[b % bands.length], 0.9), 3);
        drawDiamond(g, x, y, 18, 26, rgba(bands[(b + 1) % bands.length], 0.8), 2);
        if (b % 2 === 0) drawRosette(g, x, y, 12, 4, [rgba(bands[(b + 2) % bands.length], 0.9)], Math.PI / 4, 0);
      }
      g.strokeStyle = rgba([225, 207, 168], 0.35); g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(24, y + 40); g.lineTo(w - 24, y + 40); g.stroke();
    }
    g.strokeStyle = rgba([190, 148, 74], 0.9); g.lineWidth = 9; g.strokeRect(20, 20, w - 40, h - 40);
    for (let i = 0; i < 15; i++) g.fillStyle = rgba([225, 207, 168], 0.11 + rnd() * 0.08), g.fillRect(50 + rnd() * (w - 100), 50 + rnd() * (h - 100), 2 + rnd() * 6, 2 + rnd() * 6);
  }
  // canvas grain
  for (let i = 0; i < 2000; i++) { g.fillStyle = rgba(rnd() > 0.5 ? [255, 255, 255] : [0, 0, 0], 0.02); g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
  return toTexture(c);
}

// Transparent gold ornament sheet for the carved gable screens
function makeGableOrnament() {
  const w = 1024, h = 640, c = makeCanvas(w, h), g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  const gold = '#D2AB5C', light = '#F0D9A0', deep = '#8A6228', wood = '#5A341C';
  // Composition is designed for a triangular board: apex (512, 28), base (28, 610)–(996, 610)
  const apex = [512, 44], bl = [52, 596], br = [972, 596];
  // border following triangle
  g.strokeStyle = gold; g.lineWidth = 11; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(bl[0] + 26, bl[1] - 16); g.lineTo(apex[0], apex[1] + 18); g.lineTo(br[0] - 26, br[1] - 16); g.stroke();
  g.strokeStyle = deep; g.lineWidth = 3;
  g.beginPath(); g.moveTo(bl[0] + 48, bl[1] - 34); g.lineTo(apex[0], apex[1] + 48); g.lineTo(br[0] - 48, br[1] - 34); g.stroke();
  // central sunburst medallion
  const cx = 512, cy = 330;
  g.save(); g.translate(cx, cy);
  for (let ring = 0; ring < 3; ring++) {
    const r = 122 - ring * 30;
    g.fillStyle = ring === 1 ? deep : light;
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = gold; g.lineWidth = 6; g.stroke();
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    g.save(); g.rotate(a);
    g.fillStyle = i % 2 ? gold : deep;
    g.beginPath(); g.moveTo(0, -132); g.quadraticCurveTo(16, -160, 0, -196); g.quadraticCurveTo(-16, -160, 0, -132); g.fill();
    g.strokeStyle = light; g.lineWidth = 2; g.stroke();
    g.restore();
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    g.save(); g.rotate(a);
    g.fillStyle = wood; g.beginPath(); g.ellipse(0, -78, 33, 15, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = gold; g.lineWidth = 4; g.stroke();
    g.restore();
  }
  g.fillStyle = wood; g.beginPath(); g.arc(0, 0, 42, 0, Math.PI * 2); g.fill();
  g.strokeStyle = gold; g.lineWidth = 7; g.stroke();
  drawRosette(g, 0, 0, 36, 8, [gold, light, '#A87A32'], Math.PI / 8, 2);
  g.fillStyle = gold; g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill();
  g.restore();
  // side scrolls (pucuk rebung) mirrored
  for (const side of [-1, 1]) {
    g.save(); g.translate(cx + side * 270, 420); g.scale(side, 1);
    g.strokeStyle = gold; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 70); g.bezierCurveTo(40, 20, 6, -70, 82, -100); g.bezierCurveTo(148, -126, 170, -50, 118, -26); g.bezierCurveTo(84, -12, 62, -50, 92, -66); g.stroke();
    g.strokeStyle = light; g.lineWidth = 3;
    g.beginPath(); g.moveTo(6, 60); g.bezierCurveTo(46, 14, 16, -64, 86, -92); g.stroke();
    g.fillStyle = gold;
    for (let k = 0; k < 4; k++) {
      g.save(); g.translate(22 + k * 26, -78    - k * 16); g.rotate(-0.5 - k * 0.25);
      g.beginPath(); g.ellipse(0, 0, 28, 10, 0, 0, Math.PI * 2); g.fill(); g.restore();
    }
    // lower scroll
    g.strokeStyle = deep; g.lineWidth = 7;
    g.beginPath(); g.moveTo(-20, 128); g.bezierCurveTo(70, 110, 110, 130, 150, 86); g.stroke();
    g.restore();
  }
  // base band: diamonds and buds
  for (let i = 0; i < 13; i++) {
    const x = 90 + i * 70, y = 560;
    drawDiamond(g, x, y, 34, 36, gold, 5);
    drawDiamond(g, x, y, 17, 18, deep, 2);
    if (i < 12) { g.fillStyle = gold; g.beginPath(); g.ellipse(x + 35, y, 12, 5, 0, 0, Math.PI * 2); g.fill(); }
  }
  // apex crest
  g.save(); g.translate(512, 92);
  g.fillStyle = light; g.beginPath(); g.moveTo(0, -48); g.quadraticCurveTo(28, -16, 0, 22); g.quadraticCurveTo(-28, -16, 0, -48); g.fill();
  g.strokeStyle = gold; g.lineWidth = 4; g.stroke();
  drawRosette(g, 0, -8, 22, 6, [gold, deep], 0, 1);
  g.restore();
  // small stars/dots filling the field
  for (let i = 0; i < 46; i++) {
    const side = i % 2 ? 1 : -1;
    const t = (i % 23) / 23;
    const x = 512 + side * (150 + t * 300);
    const y = 170 + t * 380;
    if (Math.abs(x - 512) < 470 - (y - 44) * 0.95) {
      g.fillStyle = i % 3 ? gold : light;
      g.beginPath(); g.arc(x, y, 3 + (i % 4), 0, Math.PI * 2); g.fill();
    }
  }
  const t = toTexture(c);
  return t;
}

function makeCarvedPanel() {
  const size = 512, c = makeCanvas(size, size), g = c.getContext('2d');
  const rnd = mulberry32(611);
  g.fillStyle = '#2c1d13'; g.fillRect(0, 0, size, size);
  // wood grain
  for (let i = 0; i < 120; i++) {
    g.strokeStyle = rgba(rnd() > 0.5 ? [98, 66, 42] : [12, 8, 5], 0.18);
    g.lineWidth = 0.6 + rnd() * 1.4;
    const y = rnd() * size;
    g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(size * 0.3, y + (rnd() - 0.5) * 18, size * 0.6, y + (rnd() - 0.5) * 18, size, y + (rnd() - 0.5) * 8); g.stroke();
  }
  // outer frame
  g.strokeStyle = 'rgba(151, 106, 58, 0.95)'; g.lineWidth = 14; g.strokeRect(15, 15, size - 30, size - 30);
  g.strokeStyle = 'rgba(18, 11, 7, 0.9)'; g.lineWidth = 5; g.strokeRect(34, 34, size - 68, size - 68);
  g.strokeStyle = 'rgba(206, 167, 94, 0.75)'; g.lineWidth = 2.5; g.strokeRect(45, 45, size - 90, size - 90);
  // inner ketupat lattice
  g.save(); g.beginPath(); g.rect(58, 58, size - 116, size - 116); g.clip();
  for (let x = -size; x < size * 2; x += 64) {
    g.strokeStyle = 'rgba(140, 97, 53, 0.85)'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(x, 58); g.lineTo(x + size, 58 + size); g.stroke();
    g.beginPath(); g.moveTo(x + size, 58); g.lineTo(x, 58 + size); g.stroke();
    g.strokeStyle = 'rgba(214, 174, 102, 0.28)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x + 5, 58); g.lineTo(x + size + 5, 58 + size); g.stroke();
  }
  g.restore();
  // central rosette on a raised square
  g.save(); g.translate(size / 2, size / 2);
  g.fillStyle = '#1c120c'; g.fillRect(-98, -98, 196, 196);
  g.strokeStyle = '#b48442'; g.lineWidth = 9; g.strokeRect(-98, -98, 196, 196);
  g.strokeStyle = '#e0b973'; g.lineWidth = 2.5; g.strokeRect(-82, -82, 164, 164);
  g.fillStyle = 'rgba(60, 38, 22, 0.95)'; g.beginPath(); g.arc(0, 0, 68, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#c0954f'; g.lineWidth = 6; g.stroke();
  drawRosette(g, 0, 0, 58, 12, ['rgba(196, 146, 76, 0.95)', 'rgba(231, 199, 134, 0.9)', 'rgba(128, 82, 42, 0.95)'], 0, 2);
  g.fillStyle = '#d4ae67'; g.beginPath(); g.arc(0, 0, 12, 0, Math.PI * 2); g.fill();
  g.restore();
  // corner squares
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    g.save(); g.translate(size / 2 + sx * 170, size / 2 + sy * 170);
    g.fillStyle = '#1d130c'; g.fillRect(-32, -32, 64, 64); g.strokeStyle = '#b48442'; g.lineWidth = 5; g.strokeRect(-32, -32, 64, 64);
    drawDiamond(g, 0, 0, 44, 44, 'rgba(206, 166, 98, 0.85)', 4);
    g.restore();
  }
  const b = makeCanvas(256, 256); const bg = b.getContext('2d'); bg.drawImage(c, 0, 0, 256, 256);
  return { map: toTexture(c), bump: toTexture(b, { srgb: false }) };
}

// ---------- Foliage / alpha cards ----------
function leafShape(g, x, y, len, wid, angle, c1, c2) {
  g.save(); g.translate(x, y); g.rotate(angle);
  const grad = g.createLinearGradient(0, 0, len, 0);
  grad.addColorStop(0, rgba(c1)); grad.addColorStop(0.65, rgba(c2)); grad.addColorStop(1, rgba(mix(c2, [140, 170, 80], 0.3)));
  g.fillStyle = grad;
  g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(len * 0.28, -wid * 0.65, len * 0.72, -wid * 0.55, len, 0);
  g.bezierCurveTo(len * 0.72, wid * 0.55, len * 0.28, wid * 0.65, 0, 0);
  g.fill();
  g.strokeStyle = 'rgba(190, 210, 150, 0.4)'; g.lineWidth = Math.max(1, len * 0.014);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(len, 0); g.stroke();
  g.strokeStyle = 'rgba(30, 50, 25, 0.28)'; g.lineWidth = Math.max(0.7, len * 0.008);
  for (let k = 1; k <= 5; k++) { const px = len * (k / 6); g.beginPath(); g.moveTo(px, 0); g.lineTo(px + len * 0.11, -wid * 0.32 * (1 - k / 8)); g.stroke(); g.beginPath(); g.moveTo(px, 0); g.lineTo(px + len * 0.11, wid * 0.32 * (1 - k / 8)); g.stroke(); }
  g.restore();
}

function makePalmFrond() {
  const w = 768, h = 384, c = makeCanvas(w, h), g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  const rnd = mulberry32(1201);
  // arching rachis
  g.strokeStyle = '#6B8540'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(10, h * 0.58); g.quadraticCurveTo(w * 0.52, h * 0.36, w - 10, h * 0.46); g.stroke();
  const n = 46;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const px = 20 + t * (w - 56);
    const py = h * 0.58 - Math.sin(t * Math.PI) * h * 0.16 - t * h * 0.04;
    const len = (h * 0.42) * (0.32 + Math.sin(t * Math.PI) * 0.82) * (0.78 + rnd() * 0.42);
    const wid = 10 + rnd() * 7;
    const cols = [[32, 70, 32], [49, 96, 40], [71, 116, 48]];
    const angUp = -0.86 - t * 0.35 + (rnd() - 0.5) * 0.13;
    leafShape(g, px, py, len, wid, angUp, cols[0], cols[1]);
    leafShape(g, px, py, len * 0.94, wid, Math.PI - angUp + (rnd() - 0.5) * 0.08, cols[1], cols[2]);
  }
  return toTexture(c);
}

function makeFrangipaniCanopy() {
  const s = 768, c = makeCanvas(s, s), g = c.getContext('2d');
  g.clearRect(0, 0, s, s);
  const rnd = mulberry32(1313);
  // branches
  g.strokeStyle = '#5E513C'; g.lineCap = 'round';
  for (let b = 0; b < 7; b++) {
    g.lineWidth = 10 + rnd() * 12;
    const a = -Math.PI * 0.5 + (rnd() - 0.5) * 2.2;
    const x0 = s * (0.35 + rnd() * 0.3), y0 = s * (0.6 + rnd() * 0.25);
    const x1 = x0 + Math.cos(a) * s * (0.25 + rnd() * 0.18), y1 = y0 + Math.sin(a) * s * (0.25 + rnd() * 0.2);
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + Math.cos(a + 0.5) * 40, y0 + Math.sin(a + 0.5) * 40, x1, y1); g.stroke();
    // leaf clusters
    for (let l = 0; l < 26; l++) {
      const lx = x1 + (rnd() - 0.5) * s * 0.36, ly = y1 + (rnd() - 0.5) * s * 0.3;
      const len = 60 + rnd() * 55, wid = 26 + rnd() * 18;
      const cols = [[38, 78, 34], [56, 99, 43], [82, 124, 56]];
      leafShape(g, lx, ly, len, wid, rnd() * Math.PI * 2, cols[0], cols[1]);
    }
  }
  // frangipani blossoms
  for (let f = 0; f < 34; f++) {
    const fx = s * (0.16 + rnd() * 0.68), fy = s * (0.14 + rnd() * 0.56);
    const r = 15 + rnd() * 11;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 + rnd() * 0.3;
      g.save(); g.translate(fx, fy); g.rotate(a);
      const gr = g.createLinearGradient(0, 0, r, 0);
      gr.addColorStop(0, '#F0C95C'); gr.addColorStop(0.35, '#F7EBCB'); gr.addColorStop(1, '#FFFDF4');
      g.fillStyle = gr; g.beginPath(); g.ellipse(r * 0.62, 0, r * 0.72, r * 0.36, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(180, 140, 60, 0.35)'; g.lineWidth = 1; g.stroke();
      g.restore();
    }
    g.fillStyle = '#E5B33B'; g.beginPath(); g.arc(fx, fy, r * 0.18, 0, Math.PI * 2); g.fill();
  }
  return toTexture(c);
}

function makeShrubLeaves() {
  const s = 512, c = makeCanvas(s, s), g = c.getContext('2d');
  g.clearRect(0, 0, s, s);
  const rnd = mulberry32(1414);
  for (let i = 0; i < 260; i++) {
    const a = rnd() * Math.PI * 2, r = Math.pow(rnd(), 0.55) * s * 0.42;
    const x = s * 0.5 + Math.cos(a) * r, y = s * 0.52 + Math.sin(a) * r * 0.85;
    const len = 26 + rnd() * 32, wid = 12 + rnd() * 13;
    const cols = [[38, 77, 39], [57, 100, 49], [88, 128, 64], [30, 64, 34]];
    leafShape(g, x, y, len, wid, rnd() * Math.PI * 2, cols[Math.floor(rnd() * 3)], cols[Math.floor(rnd() * 3)]);
  }
  return toTexture(c);
}

function makeBananaLeaf() {
  const s = 512, c = makeCanvas(s, s), g = c.getContext('2d');
  g.clearRect(0, 0, s, s);
  const rnd = mulberry32(1515);
  const cx = s * 0.5, cy = s * 0.55;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * 0.92 + i * 0.36 + (rnd() - 0.5) * 0.2;
    g.save(); g.translate(cx, cy); g.rotate(a);
    const len = s * (0.38 + rnd() * 0.12), wid = s * 0.13;
    const gr = g.createLinearGradient(0, 0, len, 0);
    gr.addColorStop(0, '#4D7A32'); gr.addColorStop(0.5, '#6E9D42'); gr.addColorStop(1, '#95B95C');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.25, -wid * 1.2, len * 0.8, -wid * 0.8, len, 0); g.bezierCurveTo(len * 0.8, wid * 0.8, len * 0.25, wid * 1.2, 0, 0); g.fill();
    g.strokeStyle = 'rgba(220, 232, 170, 0.65)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(len, 0); g.stroke();
    for (let k = 1; k < 12; k++) {
      g.strokeStyle = 'rgba(35, 65, 25, 0.35)'; g.lineWidth = 1.5;
      const px = len * (k / 12);
      g.beginPath(); g.moveTo(px, 0); g.lineTo(px + 8, -wid * 0.74 * (1 - k / 16)); g.stroke();
      g.beginPath(); g.moveTo(px, 0); g.lineTo(px + 8, wid * 0.74 * (1 - k / 16)); g.stroke();
    }
    g.restore();
  }
  return toTexture(c);
}

function makeLotusPad() {
  const s = 256, c = makeCanvas(s, s), g = c.getContext('2d');
  g.clearRect(0, 0, s, s);
  const gr = g.createRadialGradient(s * 0.45, s * 0.45, 10, s * 0.5, s * 0.5, s * 0.45);
  gr.addColorStop(0, '#5E8D4F'); gr.addColorStop(0.7, '#3F6E43'); gr.addColorStop(1, '#2E5638');
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(s * 0.5, s * 0.5); g.arc(s * 0.5, s * 0.5, s * 0.45, 0.28, Math.PI * 2 + 0.02); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(190, 214, 150, 0.35)'; g.lineWidth = 2;
  for (let i = 0; i < 14; i++) { const a = 0.32 + (i / 14) * Math.PI * 1.92; g.beginPath(); g.moveTo(s * 0.5, s * 0.5); g.lineTo(s * 0.5 + Math.cos(a) * s * 0.4, s * 0.5 + Math.sin(a) * s * 0.4); g.stroke(); }
  return toTexture(c);
}

function makeWaterNormal() {
  const s = 512, c = makeCanvas(s, s), g = c.getContext('2d');
  const img = g.createImageData(s, s), d = img.data;
  const H = new Float32Array(s * s);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const u = x / s * Math.PI * 2, v = y / s * Math.PI * 2;
    let h = Math.sin(u * 3 + Math.sin(v * 2) * 1.5) * 0.45 + Math.sin(v * 5 + u * 2) * 0.28 + Math.sin((u + v) * 7) * 0.16 + Math.sin(u * 11 - v * 9) * 0.09;
    H[y * s + x] = h;
  }
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const i = (y * s + x) * 4;
    const dx = H[y * s + (x + 1) % s] - H[y * s + (x + s - 1) % s];
    const dy = H[((y + 1) % s) * s + x] - H[((y + s - 1) % s) * s + x];
    const nx = -dx * 1.6, ny = -dy * 1.6, nz = 1;
    const l = Math.hypot(nx, ny, nz);
    d[i] = (nx / l * 0.5 + 0.5) * 255; d[i + 1] = (ny / l * 0.5 + 0.5) * 255; d[i + 2] = (nz / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return toTexture(c, { srgb: false });
}

function makeLawn() {
  const s = 512, c = makeCanvas(s, s), g = c.getContext('2d');
  const rnd = mulberry32(1717);
  g.fillStyle = '#5D7B3F'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 160; i++) {
    const x = rnd() * s, y = rnd() * s, r = 15 + rnd() * 80;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(rnd() > 0.5 ? [112, 138, 70] : [62, 88, 44], 0.2)); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 9000; i++) {
    const x = rnd() * s, y = rnd() * s, l = 3 + rnd() * 7;
    g.strokeStyle = rgba(rnd() > 0.45 ? [143, 168, 88] : [44, 67, 33], 0.25 + rnd() * 0.25);
    g.lineWidth = 0.8 + rnd() * 0.9;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 4, y - l); g.stroke();
  }
  return toTexture(c);
}

export function createTextures() {
  const woodFloor = makeWood({ base: [121, 74, 45], dark: [69, 37, 21], light: [166, 110, 68], planks: 6, dir: 'h', seed: 11 });
  const woodWall = makeWood({ base: [96, 62, 39], dark: [45, 28, 17], light: [144, 96, 59], planks: 9, dir: 'v', seed: 12 });
  const woodDark = makeWood({ base: [50, 33, 22], dark: [20, 13, 9], light: [88, 60, 38], planks: 7, dir: 'v', seed: 13 });
  const woodDeck = makeWood({ base: [112, 91, 65], dark: [62, 48, 33], light: [155, 128, 93], planks: 10, dir: 'h', seed: 14, weather: 0.1 });
  const woodFurn = makeWood({ base: [119, 73, 44], dark: [65, 38, 22], light: [167, 111, 69], planks: 5, dir: 'h', seed: 15, knots: 1 });
  const woodMid = makeWood({ base: [158, 104, 60], dark: [98, 58, 31], light: [201, 150, 93], planks: 5, dir: 'h', seed: 16, knots: 1 });
  const woodBlack = makeWood({ base: [36, 29, 24], dark: [14, 11, 9], light: [67, 55, 43], planks: 6, dir: 'v', seed: 17 });
  const plaster = makePlaster();
  const stone = makeStone({ base: [138, 133, 120], light: [174, 166, 147], dark: [84, 80, 70], rows: 4, cols: 3, seed: 4 });
  const stoneFloor = makeStone({ base: [196, 187, 170], light: [224, 216, 200], dark: [154, 145, 128], rows: 2, cols: 2, mortar: '#a99f8d', seed: 5, blocks: true, variation: 9, blocksBrick: false });
  const paving = makeStone({ base: [179, 169, 150], light: [205, 197, 180], dark: [143, 133, 115], rows: 2, cols: 1, mortar: '#8f866f', seed: 6, variation: 9 });
  const roof = makeRoof();
  const terrazzo = makeStone({ base: [224, 216, 202], light: [243, 237, 226], dark: [170, 160, 144], rows: 4, cols: 4, mortar: '#c9bfad', seed: 8, variation: 22, blocks: true });
  const bathTile = makeStone({ base: [74, 92, 85], light: [108, 126, 115], dark: [48, 64, 58], rows: 4, cols: 2, mortar: '#33443d', seed: 9, variation: 12 });
  const fabricTeal = makeFabric([25, 77, 69], 21, 0.16);
  const fabricCream = makeFabric([226, 216, 198], 22, 0.12);
  const fabricRust = makeFabric([163, 89, 55], 23, 0.15);
  const fabricOat = makeFabric([188, 173, 150], 24, 0.14);
  const fabricCharcoal = makeFabric([52, 51, 46], 25, 0.12);
  const leather = makeFabric([91, 54, 32], 26, 0.08);
  const rattan = makeRattan();
  const songketRug = makeSongketRug();
  const rugEarth = makeRugEarth();
  const songket = makeSongketPattern();
  const art1 = makeArt(1), art2 = makeArt(2), art3 = makeArt(3);
  const gableOrnament = makeGableOrnament();
  const carved = makeCarvedPanel();
  const palmFrond = makePalmFrond();
  const frangipani = makeFrangipaniCanopy();
  const shrub = makeShrubLeaves();
  const bananaLeaf = makeBananaLeaf();
  const lotusPad = makeLotusPad();
  const waterNormal = makeWaterNormal();
  const lawn = makeLawn();
  return {
    woodFloor, woodWall, woodDark, woodDeck, woodFurn, woodMid, woodBlack, plaster, stone, stoneFloor, paving,
    roof, terrazzo, bathTile, fabricTeal, fabricCream, fabricRust, fabricOat, fabricCharcoal, leather, rattan,
    songketRug, rugEarth, songket, art1, art2, art3, gableOrnament, carved, palmFrond, frangipani, shrub, bananaLeaf, lotusPad, waterNormal, lawn
  };
}
