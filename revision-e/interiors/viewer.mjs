import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildInteriorShell, buildRoomExhibit } from './shell.mjs';
import { createToolkit } from './toolkit.mjs';
import { furnishLower } from './lower.mjs';
import { furnishUpper } from './upper.mjs';
import { buildLighting } from './lighting.mjs';
import { makeSite } from '../3d/model.mjs';
import {
  lowerFFL, lowerCeiling, upperFFL, upperCeiling,
  lowerRooms, upperRooms, lowerOpenings, upperOpenings, lowerDoors, upperDoors, balcony
} from '../layout.mjs';

const $ = s => document.querySelector(s);
const stage = $('#stage'), params = new URLSearchParams(location.search), still = params.has('still');
document.body.classList.toggle('still', still);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#e6dfd1');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: still });
renderer.setPixelRatio(still ? 1 : Math.min(2, devicePixelRatio));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.prepend(renderer.domElement);
renderer.domElement.setAttribute('aria-label', 'Interactive 3D architectural model of Rumah Anjung Seri Tanjung Revision E');

const env = new RoomEnvironment();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(env, 0.06).texture;
scene.environmentIntensity = 0.38;
env.dispose(); pmrem.dispose();

const sky = new THREE.HemisphereLight('#fff6ea', '#96846f', 1.32); scene.add(sky);
const sun = new THREE.DirectionalLight('#fff0da', 3.05);
sun.position.set(-14, 22, -16); sun.target.position.set(0, 2.2, 4.2);
sun.castShadow = true; sun.shadow.mapSize.set(still ? 3072 : 2048, still ? 3072 : 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
sun.shadow.normalBias = 0.018; sun.shadow.bias = -0.00022; sun.shadow.radius = 2.4;
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight('#dde8ff', 0.60); fill.position.set(12, 11, 16); scene.add(fill);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: '#d8cdba', roughness: 1 }));
ground.position.set(0, -0.02, 4.2); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

const tk = createToolkit(scene);
const shell = buildInteriorShell(scene, tk);
const furniture = new THREE.Group(); furniture.name = 'All furnishings'; scene.add(furniture);
const lowerFurn = furnishLower(tk); furniture.add(lowerFurn);
const upperFurn = furnishUpper(tk); furniture.add(upperFurn);
const lighting = buildLighting({ scene, renderer, sun, sky, fill, ground, furniture });

// Full exterior house + landscape (same source model as revision-e/3d) so the studio can show both inside and out.
const exteriorGroup = new THREE.Group();
exteriorGroup.name = 'Full exterior house and landscape';
scene.add(exteriorGroup);
const exteriorModel = makeSite(exteriorGroup, { interior: false });
function mergeStatic(object) {
  object.updateMatrixWorld(true);
  const groups = new Map();
  for (const child of object.children) {
    if (!child.isMesh || Array.isArray(child.material) || child.material.transparent) continue;
    const key = [child.material.uuid, child.castShadow, child.receiveShadow, Object.keys(child.geometry.attributes).sort().join(',')].join(':');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(child);
  }
  for (const meshes of groups.values()) {
    if (meshes.length < 2) continue;
    const geoms = meshes.map(m => (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrixWorld));
    const merged = mergeGeometries(geoms); geoms.forEach(g => g.dispose());
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, meshes[0].material);
    mesh.castShadow = meshes[0].castShadow; mesh.receiveShadow = meshes[0].receiveShadow;
    object.remove(...meshes); object.add(mesh);
  }
}
for (const group of [exteriorModel.house, exteriorModel.site, exteriorModel.distant]) mergeStatic(group);
exteriorGroup.visible = false;

const ROOMS = {
  living: {
    title: 'Living room (23.4 m²)', desc: 'Linen sofa faces the wall-mounted 65-inch Smart TV across the oak coffee table; angled armchair and 0.90 m door clear of seating.',
    bounds: lowerRooms.living, ffl: lowerFFL, ceilY: lowerCeiling, elevated: ['W', 'N'],
    exhibitDir: [0.92, 0.72, -0.95], eye: [6.60, 2.15, 0.65], look: [3.55, 1.62, 2.55],
    doors: [{ edge: 'W', span: lowerDoors.living }], openings: [{ edge: 'S', span: [3.45, 5.95], kind: 'window' }, { edge: 'E', span: [1.30, 3.15], kind: 'window' }],
  },
  dining: {
    title: 'Dining room (22.7 m²)', desc: 'Six-seat solid timber dining table, cane sideboard and dual shuttered veranda windows.',
    bounds: lowerRooms.dining, ffl: lowerFFL, ceilY: lowerCeiling, elevated: ['W', 'N'],
    exhibitDir: [0.95, 0.75, -0.90], eye: [-2.65, 2.18, 2.55], look: [-5.10, 1.45, 2.05],
    doors: [{ edge: 'E', span: lowerDoors.dining }], openings: [{ edge: 'S', span: [-5.95, -3.55], kind: 'window' }, { edge: 'W', span: [1.30, 3.15], kind: 'window' }],
  },
  kitchen: {
    title: 'Kitchen & fridge bay (14.8 m²)', desc: 'Fridge faces west into a 2.27 m clear aisle; L-shaped east appliance bay houses microwave, rice cooker, blender & air fryer.',
    bounds: lowerRooms.kitchen, ffl: lowerFFL, ceilY: lowerCeiling, elevated: ['N', 'E'], wet: 'kitchen',
    exhibitDir: [-0.90, 0.76, -0.95], eye: [-3.05, 2.15, 7.08], look: [-0.98, 1.28, 5.55], fov: 70,
    doors: [{ edge: 'S', span: lowerDoors.kitchen }], openings: [{ edge: 'N', span: [-3.65, -2.05], kind: 'window' }],
  },
  'cooking-run': {
    title: 'Kitchen cooking & sink run', desc: 'West induction hob, built-in oven and chimney hood beside the north window sink.',
    bounds: lowerRooms.kitchen, ffl: lowerFFL, ceilY: lowerCeiling, elevated: ['W', 'N'], wet: 'kitchen',
    exhibitDir: [0.95, 0.75, -0.92], eye: [-2.10, 2.12, 5.10], look: [-3.85, 1.58, 6.65],
    doors: [{ edge: 'S', span: lowerDoors.kitchen }], openings: [{ edge: 'N', span: [-3.65, -2.05], kind: 'window' }],
  },
  study: {
    title: 'Downstairs study (11.7 m²)', desc: 'Generous 2.95 × 3.95 m west room with executive desk, swivel chair, full bookcase and a properly oriented window-side armchair.',
    bounds: lowerRooms.study, ffl: lowerFFL, ceilY: lowerCeiling, elevated: ['N', 'E'],
    exhibitDir: [-0.92, 0.74, -0.95], eye: [-4.95, 2.12, 5.30], look: [-6.55, 1.45, 6.45],
    doors: [{ edge: 'S', span: lowerDoors.study }], openings: [{ edge: 'N', span: [-6.55, -5.05], kind: 'window' }, { edge: 'W', span: [5.45, 7.35], kind: 'window' }],
  },
  'bath-lower': {
    title: 'Lower bathroom', desc: 'Entrance shifted left [-0.25, 0.60] away from the east-wall vanity, leaving clear standing room.',
    bounds: lowerRooms.bath, ffl: lowerFFL, ceilY: lowerCeiling, elevated: ['N', 'E'], wet: 'sage',
    exhibitDir: [-0.88, 0.85, -0.95], eye: [0.15, 2.12, 6.20], look: [1.35, 1.58, 7.15],
    doors: [{ edge: 'S', span: lowerDoors.bath }], openings: [{ edge: 'N', span: [0.35, 1.25], kind: 'vent' }],
  },
  guest: {
    title: 'Guest bedroom 05 (12.1 m²)', desc: 'Ground-floor queen suite with cane wardrobe, bedside lamp and north shuttered window.',
    bounds: lowerRooms.guest, ffl: lowerFFL, ceilY: lowerCeiling, elevated: ['N', 'W'],
    exhibitDir: [0.85, 0.78, -0.95], eye: [3.25, 2.15, 5.20], look: [3.75, 1.45, 7.35],
    doors: [{ edge: 'S', span: lowerDoors.guest }], openings: [{ edge: 'N', span: [2.85, 4.35], kind: 'window' }],
  },
  mudroom: {
    title: 'Mudroom & rear entry (8.7 m²)', desc: 'Built-in shoe bench and brass coat rail connecting the living room directly to the rear garden stair.',
    bounds: lowerRooms.mud, ffl: lowerFFL, ceilY: lowerCeiling, elevated: ['N', 'E'],
    exhibitDir: [-0.88, 0.78, -0.95], eye: [5.45, 2.15, 4.75], look: [6.55, 1.55, 7.20],
    doors: [{ edge: 'N', span: [5.45, 6.45] }], openings: [{ edge: 'E', span: [5.65, 7.25], kind: 'window' }],
  },
  primary: {
    title: 'Primary bedroom (22.4 m² · Largest)', desc: 'King bed, 2.1 m cane wardrobe, corner reading armchair facing the room, and direct access to the private ensuite.',
    bounds: upperRooms.primary, ffl: upperFFL, ceilY: upperCeiling, elevated: ['S', 'W'],
    exhibitDir: [0.95, 0.74, 0.90], eye: [-2.00, 5.75, 4.70], look: [-4.95, 4.90, 2.15],
    doors: [{ edge: 'E', span: upperDoors.primary }], openings: [{ edge: 'S', span: [-4.75, -2.85], kind: 'window' }, { edge: 'W', span: [1.55, 3.45], kind: 'window' }],
  },
  ensuite: {
    title: 'Private primary ensuite (8.3 m²)', desc: 'Walk-in glass shower, WC and wide backlit oak vanity accessed exclusively from the primary bedroom.',
    bounds: upperRooms.ensuite, ffl: upperFFL, ceilY: upperCeiling, elevated: ['N', 'E'], wet: 'tile',
    exhibitDir: [-0.85, 0.86, -0.95], eye: [-4.50, 5.65, 5.85], look: [-4.45, 5.00, 7.45],
    doors: [{ edge: 'S', span: upperDoors.ensuite }], openings: [{ edge: 'N', span: [-5.20, -4.30], kind: 'vent' }, { edge: 'W', span: [6.35, 7.45], kind: 'vent' }],
  },
  'bedroom-2': {
    title: 'Bedroom 02 (16.8 m²)', desc: 'Southeast double bedroom with two shuttered windows and west-wall doorway.',
    bounds: upperRooms.br2, ffl: upperFFL, ceilY: upperCeiling, elevated: ['S', 'E'],
    exhibitDir: [-0.90, 0.76, 0.92], eye: [2.70, 5.68, 3.35], look: [4.35, 4.95, 1.35],
    doors: [{ edge: 'W', span: upperDoors.br2 }], openings: [{ edge: 'S', span: [3.10, 4.95], kind: 'window' }, { edge: 'E', span: [1.35, 3.05], kind: 'window' }],
  },
  'bedroom-3': {
    title: 'Bedroom 03 (10.4 m²)', desc: 'Compact north double bedroom with clear entry swing and north window.',
    bounds: upperRooms.br3, ffl: upperFFL, ceilY: upperCeiling, elevated: ['N', 'E'],
    exhibitDir: [-0.88, 0.82, -0.95], eye: [-2.95, 5.65, 5.55], look: [-1.75, 4.95, 7.35],
    doors: [{ edge: 'S', span: upperDoors.br3 }], openings: [{ edge: 'N', span: [-2.70, -1.15], kind: 'window' }],
  },
  'bedroom-4': {
    title: 'Bedroom 04 (16.4 m²)', desc: 'Northeast bedroom balancing Bedroom 02, eliminating the old dead-end hall.',
    bounds: upperRooms.br4, ffl: upperFFL, ceilY: upperCeiling, elevated: ['N', 'E'],
    exhibitDir: [-0.92, 0.76, -0.92], eye: [3.05, 5.68, 5.35], look: [4.35, 4.95, 7.15],
    doors: [{ edge: 'W', span: upperDoors.br4 }], openings: [{ edge: 'N', span: [3.20, 4.85], kind: 'window' }, { edge: 'E', span: [5.60, 7.30], kind: 'window' }],
  },
  'bath-upper': {
    title: 'Shared upstairs bathroom (7.7 m²)', desc: 'Independent hall access serving Bedrooms 02–04, with glass shower, WC and backlit mirror vanity.',
    bounds: upperRooms.shared, ffl: upperFFL, ceilY: upperCeiling, elevated: ['N', 'E'], wet: 'tile',
    exhibitDir: [-0.88, 0.86, -0.95], eye: [0.15, 5.65, 6.25], look: [1.45, 5.05, 7.05],
    doors: [{ edge: 'S', span: upperDoors.shared }], openings: [{ edge: 'N', span: [0.45, 1.25], kind: 'vent' }],
  },
  balcony: {
    title: 'Anjung Atas balcony (3.40 × 1.75 m)', desc: 'Centered covered balcony off the front upper gallery, clear of the continuous lower roof.',
    bounds: [balcony[0], balcony[1], balcony[2], 1.45], ffl: upperFFL, ceilY: upperCeiling, elevated: ['N'],
    exhibitDir: [0.85, 0.65, -1.05], eye: [1.48, 5.55, -0.35], look: [-0.85, 4.75, -1.25],
    doors: [{ edge: 'N', span: [-0.70, 0.70] }], openings: [],
  },
};

const WHOLE_PRESETS = {
  exterior: { title: 'Exterior · Revision E', desc: 'Full raised timber house with curved Malay layar gables on both the lower and upper roof tiers, plus an arched front balcony canopy.', level: 'both', wall: 'full', pos: [19.5, 9.2, -29.5], target: [0, 4.2, 3.0], fov: 33, exterior: true },
  overview: { title: 'Whole-house cutaway', desc: 'Interactive 3D model of both floors. Drag to orbit, right-drag to pan, scroll to zoom.', level: 'both', wall: 'cutaway', pos: [16.5, 15.5, -16.5], target: [0, 2.2, 4.2], fov: 36 },
  'ground-cut': { title: 'Lower floor cutaway', desc: '17.80 × 12.20 m deck with equal 1.60 m side/rear verandas, 11.7 m² study, and a freestanding fridge with 2.27 m clear aisle.', level: 'lower', wall: 'cutaway', pos: [0.01, 21.5, -10.5], target: [0, 0.7, 4.0], fov: 34 },
  'upper-cut': { title: 'Upper floor cutaway', desc: 'Primary bedroom is largest at 22.4 m² with private ensuite, plus centered front Anjung balcony.', level: 'upper', wall: 'cutaway', pos: [0.01, 20.5, -9.0], target: [0, 4.1, 3.8], fov: 34 },
};

const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 160);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.12;
controls.enablePan = true; controls.minDistance = 2.0; controls.maxDistance = 48;
controls.maxPolarAngle = Math.PI * 0.485;
controls.listenToKeyEvents(window);

let currentKey = 'overview';
let viewMode = 'whole'; // 'whole' | 'exhibit' | 'walk'
let wallMode = 'cutaway';
let levelMode = 'both';
let doorsOpen = true;
let doorVal = 0.88, doorTarget = 0.88;
let activeExhibit = null;
const exhibits = new Map();
const keysDown = new Set();
const gaze = new THREE.Euler(0, 0, 0, 'YXZ');
let walkDrag = null;

function resize() {
  const w = Math.max(stage.clientWidth, 1), h = Math.max(stage.clientHeight, 1);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}

function syncUI() {
  for (const b of document.querySelectorAll('[data-shot]')) b.setAttribute('aria-pressed', String(b.dataset.shot === currentKey));
  for (const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', String(b.dataset.mode === viewMode));
  for (const b of document.querySelectorAll('[data-wall]')) b.setAttribute('aria-pressed', String(b.dataset.wall === wallMode));
  for (const b of document.querySelectorAll('[data-level]')) b.setAttribute('aria-pressed', String(b.dataset.level === levelMode));
  const doorBtn = $('#doors');
  if (doorBtn) { doorBtn.setAttribute('aria-pressed', String(doorsOpen)); doorBtn.textContent = doorsOpen ? 'Doors open' : 'Doors closed'; }
  const walkHint = viewMode === 'walk'
    ? 'Drag to look · WASD / Arrow keys to walk · Q/E up & down · scroll zoom'
    : viewMode === 'exterior'
      ? 'Full exterior model · Drag to orbit · Right-drag to pan · Scroll to zoom'
      : 'Drag to orbit · Right-drag to pan · Scroll to zoom · Arrow keys';
  $('#hint').textContent = walkHint;
}

function applySceneVisibility() {
  if (activeExhibit) { activeExhibit.visible = false; activeExhibit = null; }
  const showExhibit = viewMode === 'exhibit' && ROOMS[currentKey];
  const showExterior = viewMode === 'exterior';
  exteriorGroup.visible = showExterior;
  shell.root.visible = !showExhibit && !showExterior;
  furniture.visible = !showExhibit && !showExterior;
  ground.visible = !showExhibit && !showExterior;
  scene.background.set(showExterior ? (lighting.isEvening() ? '#26313f' : '#cfdcd9') : (lighting.isEvening() ? '#222d3b' : '#e6dfd1'));

  if (showExhibit) {
    if (!exhibits.has(currentKey)) {
      const ex = buildRoomExhibit(tk, furniture, ROOMS[currentKey]);
      exhibits.set(currentKey, ex);
      scene.add(ex);
    }
    activeExhibit = exhibits.get(currentKey);
    activeExhibit.visible = true;
    lighting.room(currentKey);
  } else if (showExterior) {
    lighting.room('__none__');
  } else {
    const effectiveWall = viewMode === 'walk' ? 'full' : wallMode;
    shell.setMode({ wallMode: effectiveWall, level: levelMode });
    lowerFurn.visible = levelMode === 'both' || levelMode === 'lower';
    upperFurn.visible = levelMode === 'both' || levelMode === 'upper';
    furniture.traverse(o => { if (o.userData.fullOnly) o.visible = effectiveWall === 'full'; });
    lighting.room(viewMode === 'walk' && ROOMS[currentKey] ? currentKey : null);
  }
}

function selectView(key, forceMode = null) {
  currentKey = key;
  if (WHOLE_PRESETS[key]) {
    const p = WHOLE_PRESETS[key];
    viewMode = p.exterior ? 'exterior' : 'whole';
    wallMode = p.wall;
    levelMode = p.level;
    controls.enabled = true;
    camera.fov = p.fov; camera.updateProjectionMatrix();
    camera.position.set(...p.pos);
    controls.target.set(...p.target);
    controls.update();
    $('#room-title').textContent = p.title;
    $('#room-description').textContent = p.desc;
  } else if (ROOMS[key]) {
    const r = ROOMS[key];
    viewMode = forceMode ?? (viewMode === 'walk' ? 'walk' : 'exhibit');
    levelMode = r.ffl > 2 ? 'upper' : 'lower';
    if (viewMode === 'exhibit') {
      controls.enabled = true;
      const cx = (r.bounds[0] + r.bounds[1]) / 2, cz = (r.bounds[2] + r.bounds[3]) / 2;
      const span = Math.max(r.bounds[1] - r.bounds[0], r.bounds[3] - r.bounds[2]);
      const dir = new THREE.Vector3(...r.exhibitDir).normalize().multiplyScalar(span * 1.45 + 2.2);
      camera.fov = 38; camera.updateProjectionMatrix();
      controls.target.set(cx, r.ffl + 0.95, cz);
      camera.position.copy(controls.target).add(dir);
      controls.update();
    } else {
      controls.enabled = false;
      camera.fov = r.fov ?? 62; camera.updateProjectionMatrix();
      camera.position.set(...r.eye);
      camera.lookAt(...r.look);
      gaze.setFromQuaternion(camera.quaternion, 'YXZ');
    }
    $('#room-title').textContent = r.title;
    $('#room-description').textContent = r.desc;
  }
  applySceneVisibility();
  syncUI();
  renderer.render(scene, camera);
}

// Interactive walk / look-around in Walk mode.
const canvas = renderer.domElement;
canvas.addEventListener('pointerdown', e => {
  if (viewMode === 'walk') { walkDrag = { x: e.clientX, y: e.clientY, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); }
});
canvas.addEventListener('pointermove', e => {
  if (!walkDrag || viewMode !== 'walk' || walkDrag.id !== e.pointerId) return;
  gaze.y -= (e.clientX - walkDrag.x) * 0.0036;
  gaze.x = THREE.MathUtils.clamp(gaze.x - (e.clientY - walkDrag.y) * 0.0036, -1.2, 1.2);
  camera.quaternion.setFromEuler(gaze);
  walkDrag.x = e.clientX; walkDrag.y = e.clientY;
});
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(ev, () => { walkDrag = null; });
canvas.addEventListener('wheel', e => {
  if (viewMode !== 'walk') return;
  e.preventDefault();
  camera.fov = THREE.MathUtils.clamp(camera.fov + e.deltaY * 0.03, 34, 78);
  camera.updateProjectionMatrix();
}, { passive: false });
window.addEventListener('keydown', e => keysDown.add(e.code));
window.addEventListener('keyup', e => keysDown.delete(e.code));

// Build navigation UI.
const groups = [
  ['House', [['exterior', 'Exterior 3D'], ['overview', 'Whole cutaway'], ['ground-cut', 'Lower cutaway'], ['upper-cut', 'Upper cutaway']]],
  ['Lower floor', [['living', 'Living'], ['dining', 'Dining'], ['kitchen', 'Kitchen & fridge'], ['cooking-run', 'Hob & sink'], ['study', 'Study'], ['bath-lower', 'Lower bath'], ['guest', 'Guest room'], ['mudroom', 'Mudroom']]],
  ['Upper floor', [['primary', 'Primary (22.4m²)'], ['ensuite', 'Ensuite'], ['bedroom-2', 'Bedroom 02'], ['bedroom-3', 'Bedroom 03'], ['bedroom-4', 'Bedroom 04'], ['bath-upper', 'Shared bath'], ['balcony', 'Balcony']]],
];
for (const [label, items] of groups) {
  const wrap = document.createElement('div'); wrap.className = 'nav-group';
  const cap = document.createElement('span'); cap.className = 'nav-label'; cap.textContent = label; wrap.append(cap);
  for (const [id, text] of items) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.shot = id; b.textContent = text;
    b.addEventListener('click', () => selectView(id));
    wrap.append(b);
  }
  $('#nav').append(wrap);
}

for (const b of document.querySelectorAll('[data-mode]')) b.addEventListener('click', () => {
  const next = b.dataset.mode;
  if (next === 'exterior') {
    selectView('exterior');
  } else if (next === 'exhibit') {
    if (ROOMS[currentKey]) selectView(currentKey, 'exhibit');
    else selectView('living', 'exhibit');
  } else if (next === 'walk') {
    if (!ROOMS[currentKey]) selectView('living', 'walk');
    else selectView(currentKey, 'walk');
  } else {
    if (currentKey === 'exterior') { selectView('overview'); return; }
    viewMode = 'whole';
    controls.enabled = true;
    applySceneVisibility();
    syncUI();
  }
});
for (const b of document.querySelectorAll('[data-wall]')) b.addEventListener('click', () => {
  const nextWall = b.dataset.wall;
  if (viewMode === 'exterior') selectView('overview');
  wallMode = nextWall;
  if (viewMode !== 'whole') { viewMode = 'whole'; controls.enabled = true; }
  applySceneVisibility(); syncUI(); renderer.render(scene, camera);
});
for (const b of document.querySelectorAll('[data-level]')) b.addEventListener('click', () => {
  const nextLevel = b.dataset.level;
  if (viewMode === 'exterior') selectView('overview');
  levelMode = nextLevel;
  if (viewMode !== 'whole') { viewMode = 'whole'; controls.enabled = true; }
  applySceneVisibility(); syncUI(); renderer.render(scene, camera);
});
for (const b of document.querySelectorAll('[data-light]')) b.addEventListener('click', () => {
  lighting.set(b.dataset.light);
  for (const x of document.querySelectorAll('[data-light]')) x.setAttribute('aria-pressed', String(x === b));
  applySceneVisibility();
  renderer.render(scene, camera);
});
$('#doors')?.addEventListener('click', () => {
  doorsOpen = !doorsOpen; doorTarget = doorsOpen ? 0.88 : 0.0;
  if (still) { doorVal = doorTarget; shell.setDoorOpen(doorVal); }
  syncUI(); renderer.render(scene, camera);
});
$('#reset')?.addEventListener('click', () => selectView(currentKey));

let lastTime = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000); lastTime = now;
  if (Math.abs(doorVal - doorTarget) > 0.004) {
    doorVal = THREE.MathUtils.lerp(doorVal, doorTarget, 0.16);
    shell.setDoorOpen(doorVal);
  }
  if (viewMode === 'walk' && keysDown.size) {
    const speed = 2.6 * dt;
    const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    if (keysDown.has('KeyW') || keysDown.has('ArrowUp')) camera.position.addScaledVector(fwd, speed);
    if (keysDown.has('KeyS') || keysDown.has('ArrowDown')) camera.position.addScaledVector(fwd, -speed);
    if (keysDown.has('KeyD') || keysDown.has('ArrowRight')) camera.position.addScaledVector(right, speed);
    if (keysDown.has('KeyA') || keysDown.has('ArrowLeft')) camera.position.addScaledVector(right, -speed);
    if (keysDown.has('KeyE')) camera.position.y += speed * 0.7;
    if (keysDown.has('KeyQ')) camera.position.y -= speed * 0.7;
  }
  if (controls.enabled) controls.update();
  renderer.render(scene, camera);
  if (!still) requestAnimationFrame(tick);
}

new ResizeObserver(resize).observe(stage);
resize();
lighting.set('daylight');
selectView(params.get('room') && (ROOMS[params.get('room')] || WHOLE_PRESETS[params.get('room')]) ? params.get('room') : 'exterior');
if (!still) requestAnimationFrame(tick);

window.interiorStudio = {
  setShot: (k, mode) => selectView(k, mode),
  setLighting: p => { lighting.set(p); applySceneVisibility(); renderer.render(scene, camera); },
  setMode: opts => { if (opts.wallMode) wallMode = opts.wallMode; if (opts.level) levelMode = opts.level; viewMode = 'whole'; applySceneVisibility(); syncUI(); renderer.render(scene, camera); },
  keys: () => [...Object.keys(WHOLE_PRESETS), ...Object.keys(ROOMS)],
  render: () => renderer.render(scene, camera),
  stats: () => ({ active: currentKey, mode: viewMode, wallMode, levelMode, exteriorVisible: exteriorGroup.visible, interiorVisible: shell.root.visible, camera: camera.position.toArray(), triangles: renderer.info.render.triangles }),
};
document.documentElement.dataset.ready = 'true';
