// Room label sprites for the 3D cutaway floor plans.
import * as THREE from 'three';

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
}

function makeLabelTexture({ ms, en, area, no }) {
  const w = 1024, h = 232, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  // plate
  roundRect(g, 8, 8, w - 16, h - 16, 28);
  g.fillStyle = 'rgba(15, 24, 20, 0.9)'; g.fill();
  g.lineWidth = 5; g.strokeStyle = '#C7A252'; g.stroke();
  roundRect(g, 22, 22, w - 44, h - 44, 20);
  g.lineWidth = 2; g.strokeStyle = 'rgba(231, 207, 154, 0.38)'; g.stroke();
  // number badge
  g.fillStyle = '#C7A252';
  g.beginPath(); g.arc(88, h / 2, 40, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#14201B'; g.font = '700 36px Manrope, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(no, 88, h / 2 + 2);
  // Malay name
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#F4ECDC';
  const nameSize = ms.length > 20 ? 54 : 66;
  g.font = `600 ${nameSize}px "Cormorant Garamond", Georgia, serif`;
  g.fillText(ms, 152, 118);
  // English
  g.fillStyle = 'rgba(244, 236, 220, 0.72)';
  g.font = '500 27px Manrope, sans-serif';
  g.fillText(en.toUpperCase(), 154, 166);
  // area
  g.textAlign = 'right';
  g.fillStyle = '#D9B86E'; g.font = '600 26px Manrope, sans-serif';
  g.fillText(area, w - 52, 166);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

const GROUND_LABELS = [
  { ms: 'Ruang Tamu', en: 'Great Hall · Double Height', area: '69.1 m²', no: '01', x: -1.0, z: 3.1, y: 4.65, w: 3.9 },
  { ms: 'Bilik 4', en: 'Guest Suite 1', area: '35.8 m²', no: '02', x: -8.2, z: 4.6, y: 4.65, w: 3.1 },
  { ms: 'Bilik 5', en: 'Guest Suite 2', area: '35.8 m²', no: '03', x: 8.2, z: 4.6, y: 4.65, w: 3.1 },
  { ms: 'Bilik Belajar', en: 'Study & Library', area: '31.4 m²', no: '04', x: -8.2, z: 9.4, y: 4.65, w: 3.2 },
  { ms: 'Ruang Makan', en: 'Dining', area: '37.0 m²', no: '05', x: -2.4, z: 9.3, y: 4.65, w: 3.3 },
  { ms: 'Dapur', en: 'Kitchen', area: '33.6 m²', no: '06', x: 4.2, z: 9.4, y: 4.65, w: 2.8 },
  { ms: 'Dapur Basah', en: 'Wet Kitchen & Laundry', area: '21.3 m²', no: '07', x: 9.0, z: 9.6, y: 4.65, w: 3.2 },
  { ms: 'Serambi', en: 'Front Verandah', area: '52.8 m²', no: '08', x: 8.2, z: -1.2, y: 4.35, w: 2.7 },
  { ms: 'Anjung', en: 'Entrance Porch', area: '23.0 m²', no: '09', x: -1.0, z: -3.6, y: 5.3, w: 2.4 },
  { ms: 'Serambi Belakang', en: 'Rear Verandah', area: '48.4 m²', no: '10', x: 0.2, z: 13.1, y: 4.35, w: 3.5 },
  { ms: 'Tandas', en: 'Powder · Under Stair', area: '2.7 m²', no: '11', x: 4.4, z: 5.3, y: 4.1, w: 2.2 }
];

const UPPER_LABELS = [
  { ms: 'Bilik Utama', en: 'Master Suite', area: '35.8 m²', no: '12', x: -8.2, z: 2.6, y: 8.35, w: 3.2 },
  { ms: 'Bilik 2', en: 'Bedroom 2 Suite', area: '35.8 m²', no: '13', x: 8.2, z: 2.6, y: 8.35, w: 3.2 },
  { ms: 'Bilik 3', en: 'Bedroom 3 Suite', area: '28.8 m²', no: '14', x: 8.2, z: 9.9, y: 8.35, w: 3.1 },
  { ms: 'Ruang Keluarga', en: 'Family Loft & Gallery', area: '60.5 m²', no: '15', x: -0.3, z: 9.7, y: 8.35, w: 3.7 },
  { ms: 'Gim / Fleksi', en: 'Gym / Flex Room', area: '23.5 m²', no: '16', x: -8.2, z: 9.9, y: 8.35, w: 3.2 },
  { ms: 'Cucian', en: 'Laundry / Linen', area: '5.3 m²', no: '17', x: -9.2, z: 7.1, y: 8.35, w: 2.5 },
  { ms: 'Lobi Barat', en: 'West Lobby', area: '2.5 m²', no: '18', x: -6.3, z: 7.1, y: 8.35, w: 2.1 },
  { ms: 'Lobi Timur', en: 'East Lobby', area: '2.5 m²', no: '19', x: 6.3, z: 7.1, y: 8.35, w: 2.1 },
  { ms: 'Lompang', en: 'Void over Great Hall', area: 'Open', no: '20', x: 0.0, z: 3.6, y: 4.7, w: 3.4 }
];

export function createLabels() {
  const ground = new THREE.Group(); ground.name = 'labelsGround';
  const upper = new THREE.Group(); upper.name = 'labelsUpper';
  const add = (group, L) => {
    const tex = makeLabelTexture(L);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
    const sp = new THREE.Sprite(mat);
    const h = 0.82 * (L.w / 3.4);
    sp.scale.set(L.w, L.w * (232 / 1024), 1);
    sp.position.set(L.x, L.y, L.z);
    sp.renderOrder = 20;
    group.add(sp);
  };
  for (const L of GROUND_LABELS) add(ground, L);
  for (const L of UPPER_LABELS) add(upper, L);
  ground.visible = false; upper.visible = false;
  return { ground, upper };
}
