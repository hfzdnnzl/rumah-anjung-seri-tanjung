import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { buildWorld } from './world.js';

const $ = (sel) => document.querySelector(sel);
const qs = new URLSearchParams(location.search);
const noUI = qs.get('ui') === '0' || qs.get('ui') === 'false';
if (noUI) document.documentElement.classList.add('ui-hidden');

const canvas = $('#stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.66;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xdbcbb2, 46, 155);

const camera = new THREE.PerspectiveCamera(33, window.innerWidth / window.innerHeight, 0.08, 500);
camera.position.set(-20.2, 9.9, -33.0);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.rotateSpeed = 0.55;
controls.zoomSpeed = 0.8;
controls.panSpeed = 0.65;
controls.minDistance = 1.2;
controls.maxDistance = 80;
controls.maxPolarAngle = Math.PI * 0.495;
controls.target.set(0, 5.1, 2.4);
controls.autoRotateSpeed = 0.32;
controls.enabled = false;

// ---------- Sky dome, sun, environment ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
  uniforms: {
    topColor: { value: new THREE.Color(0x6789a2) },
    midColor: { value: new THREE.Color(0xd8bca2) },
    horizonColor: { value: new THREE.Color(0xf2d3ab) },
    cloudColor: { value: new THREE.Color(0xffead1) },
    sunColor: { value: new THREE.Color(0xffe2b2) },
    sunDir: { value: new THREE.Vector3(0.6, 0.3, -0.7) },
    glow: { value: 1.0 }
  },
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    varying vec3 vDir;
    uniform vec3 topColor, midColor, horizonColor, cloudColor, sunColor, sunDir;
    uniform float glow;
    float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y); }
    float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise2(p); p = p * 2.07 + 17.3; a *= 0.5; } return v; }
    void main(){
      vec3 d = normalize(vDir);
      float h = clamp(d.y, 0.0, 1.0);
      vec3 col = mix(horizonColor, topColor, smoothstep(0.0, 0.3, h));
      col = mix(col, midColor, 0.6 * smoothstep(0.01, 0.1, h) * (1.0 - smoothstep(0.11, 0.28, h)));
      float sd = max(dot(d, normalize(sunDir)), 0.0);
      col += sunColor * (pow(sd, 6.0) * 0.18 + pow(sd, 42.0) * 0.32 + pow(sd, 520.0) * 0.8) * glow;
      // wispy high clouds, mostly near the horizon
      vec2 uv = vec2(atan(d.z, d.x) / 6.2831853, asin(clamp(d.y, -1.0, 1.0)) / 1.5707963);
      float n = fbm(vec2(uv.x * 6.0 + 2.3, uv.y * 9.0 + 1.7));
      n += 0.5 * fbm(vec2(uv.x * 13.0 + 9.0, uv.y * 18.0 + 4.0));
      float cloud = smoothstep(0.7, 1.06, n) * smoothstep(0.02, 0.09, h) * (1.0 - smoothstep(0.26, 0.46, h));
      col = mix(col, cloudColor, cloud * 0.5);
      gl_FragColor = vec4(col, 1.0);
    }`
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(430, 48, 28), skyMat);
skyDome.frustumCulled = false;
skyDome.renderOrder = -10;
scene.add(skyDome);
const skyU = skyMat.uniforms;

const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;
scene.environmentIntensity = 0.5;

const hemi = new THREE.HemisphereLight(0xdfe9f7, 0x6d5a43, 1.05);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffdfb8, 3.9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -23; sun.shadow.camera.right = 23; sun.shadow.camera.top = 24; sun.shadow.camera.bottom = -21;
sun.shadow.camera.near = 2; sun.shadow.camera.far = 95;
sun.shadow.bias = -0.00035; sun.shadow.normalBias = 0.028;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight(0xbfd8ff, 0.55);
scene.add(fill);

const LIGHTING = {
  dayFront: { dir: [-0.52, 0.42, -0.74], sunColor: 0xffe1ba, sunInt: 4.6, fillColor: 0xc9ddff, fillInt: 0.7, fillDir: [0.66, 0.34, -0.67], hemiInt: 1.0, exposure: 0.7, env: 0.52, fog: 0xd7c3aa, fogNear: 42, fogFar: 205, top: 0x6d8fa8, mid: 0xdabfa6, horizon: 0xf2d4ae, cloud: 0xffead3, sunSky: 0xffe2b2, glow: 0.9 },
  dayRear: { dir: [-0.5, 0.43, 0.75], sunColor: 0xffe3c0, sunInt: 4.4, fillColor: 0xc9ddff, fillInt: 0.6, fillDir: [0.52, 0.32, -0.8], hemiInt: 0.98, exposure: 0.7, env: 0.5, fog: 0xd7c3aa, fogNear: 42, fogFar: 205, top: 0x698ca6, mid: 0xdcbfa5, horizon: 0xf3d4ad, cloud: 0xffead3, sunSky: 0xffe1b0, glow: 0.85 },
  dayInterior: { dir: [-0.5, 0.55, -0.68], sunColor: 0xffe4c2, sunInt: 3.4, fillColor: 0xc4dcff, fillInt: 0.48, fillDir: [0.6, 0.35, -0.7], hemiInt: 0.92, exposure: 0.72, env: 0.5, fog: 0xd7c3aa, fogNear: 42, fogFar: 205, top: 0x6d8fa8, mid: 0xdabfa6, horizon: 0xf2d4ae, cloud: 0xffead3, sunSky: 0xffe2b2, glow: 0.85 },
  dusk: { dir: [-0.8, 0.075, -0.6], sunColor: 0xffad70, sunInt: 1.55, fillColor: 0x8a9ac4, fillInt: 0.16, fillDir: [0.55, 0.3, -0.75], hemiInt: 0.32, exposure: 0.6, env: 0.24, fog: 0x2b2528, fogNear: 34, fogFar: 165, top: 0x233356, mid: 0x7d575f, horizon: 0xf09a62, cloud: 0xffb680, sunSky: 0xffca8f, glow: 1.4 }
};
const _sunDir = new THREE.Vector3();
function applyLighting(key) {
  const L = LIGHTING[key] || LIGHTING.dayFront;
  _sunDir.set(-L.dir[0], L.dir[1], L.dir[2]).normalize();
  skyU.sunDir.value.copy(_sunDir);
  skyU.topColor.value.setHex(L.top); skyU.midColor.value.setHex(L.mid); skyU.horizonColor.value.setHex(L.horizon); skyU.cloudColor.value.setHex(L.cloud); skyU.sunColor.value.setHex(L.sunSky); skyU.glow.value = L.glow;
  sun.color.setHex(L.sunColor); sun.intensity = L.sunInt;
  sun.position.copy(_sunDir).multiplyScalar(52).add(new THREE.Vector3(0, 2, 4));
  sun.target.position.set(0, 4, 4);
  fill.color.setHex(L.fillColor); fill.intensity = L.fillInt;
  fill.position.set(-L.fillDir[0], L.fillDir[1], L.fillDir[2]).multiplyScalar(30).add(new THREE.Vector3(0, 3, 4));
  hemi.intensity = L.hemiInt;
  renderer.toneMappingExposure = L.exposure;
  scene.fog.color.setHex(L.fog);
  scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  scene.environmentIntensity = L.env;
  scene.background = new THREE.Color(L.fog);
  for (const l of warmLights) {
    const isExt = l.userData.exterior;
    l.intensity = key === 'dusk' ? (isExt ? l.userData.dusk ?? 90 : l.userData.dusk ?? 75) : (isExt ? l.userData.day ?? 6 : l.userData.day ?? 24);
  }
  renderer.shadowMap.needsUpdate = true;
}

// ---------- Warm interior & exterior lights ----------
const warmLights = [];
function addWarm(name, x, y, z, day, dusk, dist, exterior = false, color = 0xffc98c) {
  const l = new THREE.PointLight(color, day, dist, 2);
  l.position.set(-x, y, z);
  l.userData = { day, dusk, exterior, name };
  scene.add(l); warmLights.push(l);
  return l;
}
// interior
addWarm('hallChandelier', 0.0, 8.35, 3.0, 95, 165, 17, false, 0xffcf9a);
addWarm('hallWest', -3.7, 2.7, 1.4, 14, 36, 6.5);
addWarm('hallEast', 1.6, 2.8, 5.4, 14, 34, 6.5);
addWarm('loft', 0.2, 8.7, 9.4, 65, 130, 14, false, 0xffd0a0);
addWarm('dining', -2.4, 3.05, 9.3, 30, 75, 8);
addWarm('kitchen', 3.9, 3.1, 9.4, 30, 72, 8, false, 0xffd8ad);
addWarm('study', -8.2, 2.9, 9.3, 25, 64, 7.5, false, 0xffd2a2);
addWarm('master', -8.3, 6.3, 2.7, 24, 58, 7.5);
addWarm('bed2', 8.3, 6.3, 2.7, 22, 56, 7.5);
addWarm('bed3', 8.2, 6.2, 10.0, 20, 52, 7);
addWarm('gym', -8.2, 6.2, 10.0, 18, 48, 7);
addWarm('guest4', -8.4, 2.8, 4.2, 20, 52, 7);
addWarm('guest5', 8.4, 2.8, 4.2, 20, 52, 7);
addWarm('porch', 0, 3.8, -4.9, 16, 95, 9, true, 0xffc384);
addWarm('entry', 0, 3.3, -0.8, 10, 65, 7, true, 0xffc98c);
addWarm('steps', 0, 2.2, -6.6, 8, 55, 8, true, 0xffc98c);
addWarm('garden1', 10.1, 0.8, -10.9, 3, 34, 7, true, 0xffc98c);
addWarm('garden2', 10.1, 0.8, -3.6, 0.5, 9, 5, true, 0xffc98c);
addWarm('gate', 0, 2.3, -25.8, 10, 60, 8, true, 0xffc98c);

// ---------- Shots ----------
const SHOTS = {
  exterior: { pos: [20.2, 9.9, -33.0], target: [0.2, 5.1, 2.4], fov: 31, lighting: 'dayFront', mode: 'default' },
  front: { pos: [0, 8.0, -42.5], target: [0, 5.4, 2.0], fov: 27, lighting: 'dayFront', mode: 'default' },
  rear: { pos: [-19.4, 9.2, 31.5], target: [0, 4.5, 7.2], fov: 33, lighting: 'dayRear', mode: 'default' },
  aerial: { pos: [25.5, 27.0, -33.0], target: [-0.5, 1.6, 4.0], fov: 38, lighting: 'dayFront', mode: 'default' },
  detail: { pos: [7.6, 4.2, -12.4], target: [0.0, 6.4, -2.2], fov: 38, lighting: 'dayFront', mode: 'default' },
  hall: { pos: [-2.9, 2.35, 0.65], target: [1.15, 3.55, 8.5], fov: 64, lighting: 'dayInterior', mode: 'default' },
  dining: { pos: [-4.7, 2.35, 6.85], target: [3.2, 2.25, 10.2], fov: 67, lighting: 'dayInterior', mode: 'default' },
  master: { pos: [-6.1, 5.85, 0.65], target: [-8.5, 5.1, 4.4], fov: 68, lighting: 'dayInterior', mode: 'default' },
  study: { pos: [-6.7, 2.45, 9.1], target: [-8.55, 2.0, 11.3], fov: 65, lighting: 'dayInterior', mode: 'default' },
  loft: { pos: [-2.65, 6.45, 7.15], target: [3.1, 5.05, 10.2], fov: 67, lighting: 'dayInterior', mode: 'default' },
  ground: { pos: [0, 54, 4.75], target: [0, 0.9, 4.75], fov: 23, lighting: 'dayFront', mode: 'ground' },
  upper: { pos: [0, 54, 6.25], target: [0, 4.2, 6.25], fov: 23, lighting: 'dayFront', mode: 'upper' }
};

let world, groups, labels, water, info;
let currentMode = 'default';
let currentShot = 'exterior';
let timeOfDay = 'day';
let labelsOn = true;
let autoRotate = false;
let activeLighting = 'dayFront';
let tween = null;
const savedViews = {};

function setGroupsForMode(mode) {
  currentMode = mode;
  const hide = {
    default: [],
    ground: ['roofs', 'roofStructure', 'upperWalls', 'ceilingsGround', 'ceilingsUpper', 'upperFloor', 'upperInterior', 'landscapeTrees', 'labelsUpper', 'labelsGround'],
    upper: ['roofs', 'roofStructure', 'ceilingsUpper', 'landscapeTrees', 'labelsGround', 'labelsUpper']
  }[mode] || [];
  for (const [name, grp] of Object.entries(groups)) {
    if (!grp || name === 'labelsGround' || name === 'labelsUpper' || name === 'voidOverlay') continue;
    grp.visible = !hide.includes(name);
  }
  if (groups.voidOverlay) groups.voidOverlay.visible = mode === 'upper';
  if (labels) {
    labels.ground.visible = mode === 'ground' && labelsOn;
    labels.upper.visible = mode === 'upper' && labelsOn;
  }
  if (water) water.visible = mode !== 'ground' || true;
  // hide small details that would clutter plans
  const hideInPlan = ['landscapeTrees'];
  for (const n of hideInPlan) if (groups[n]) groups[n].visible = mode === 'default';
  const badge = $('#plan-badge');
  if (badge) {
    if (mode === 'ground') { badge.hidden = false; badge.innerHTML = '<span>3D Floor Plan</span> Ground Floor · 264 m²'; }
    else if (mode === 'upper') { badge.hidden = false; badge.innerHTML = '<span>3D Floor Plan</span> Upper Floor · 195 m²'; }
    else badge.hidden = true;
  }
  document.body.classList.toggle('in-plan', mode !== 'default');
}

function applyLightingForShot(shot) {
  let key = shot.lighting || 'dayFront';
  if (timeOfDay === 'dusk') key = 'dusk';
  activeLighting = key;
  applyLighting(key);
}

function setCamera(pos, target, fov, up = [0, 1, 0], instant = true) {
  camera.up.set(...up);
  camera.position.set(-pos[0], pos[1], pos[2]);
  camera.fov = fov;
  camera.updateProjectionMatrix();
  controls.target.set(-target[0], target[1], target[2]);
  camera.lookAt(-target[0], target[1], target[2]);
  controls.update();
}

function setShot(name, { instant = false, uiFramed = false } = {}) {
  const shot = { ...(SHOTS[name] || SHOTS.exterior) };
  if (uiFramed && name === 'exterior') { shot.pos = [18.6, 10.3, -34.6]; shot.target = [-2.25, 5.15, 2.4]; shot.fov = 33; }
  document.querySelectorAll('#topbar, #side-card, #scene-nav').forEach(el => { el.style.transition = 'opacity .4s ease'; });
  const side = $('#side-card');
  if (side && !document.documentElement.classList.contains('ui-hidden')) {
    if (name !== 'exterior' && name !== 'front' && name !== 'rear' && name !== 'aerial') side.classList.add('collapsed');
    else side.classList.remove('collapsed');
  }
  currentShot = name;
  controls.enabled = false;
  controls.autoRotate = false;
  if (tween) { cancelAnimationFrame(tween.raf); tween = null; }
  setGroupsForMode(shot.mode);
  if (timeOfDay !== 'dusk') applyLightingForShot(shot);
  else applyLighting('dusk');
  const isPlan = shot.mode !== 'default';
  if (isPlan) {
    camera.up.set(0, 0, 1);
    setCamera(shot.pos, shot.target, shot.fov, [0, 0, 1], true);
    controls.enabled = false;
  } else {
    camera.up.set(0, 1, 0);
    if (instant) {
      setCamera(shot.pos, shot.target, shot.fov, [0, 1, 0], true);
    } else {
      const start = { pos: camera.position.clone(), target: controls.target.clone(), fov: camera.fov };
      const end = { pos: new THREE.Vector3(-shot.pos[0], shot.pos[1], shot.pos[2]), target: new THREE.Vector3(-shot.target[0], shot.target[1], shot.target[2]), fov: shot.fov };
      const t0 = performance.now();
      const dur = 1000;
      tween = { raf: 0 };
      const step = (now) => {
        const t = Math.min(1, (now - t0) / dur);
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        camera.position.lerpVectors(start.pos, end.pos, e);
        controls.target.lerpVectors(start.target, end.target, e);
        camera.fov = start.fov + (end.fov - start.fov) * e;
        camera.updateProjectionMatrix(); camera.lookAt(controls.target);
        if (t < 1) tween.raf = requestAnimationFrame(step); else { tween = null; controls.enabled = true; }
      };
      tween.raf = requestAnimationFrame(step);
    }
    if (instant) { controls.enabled = true; controls.update(); }
  }
  document.body.classList.toggle('interior-view', shot.mode === 'default' && !['exterior', 'front', 'rear', 'aerial', 'detail'].includes(name));
  updateNav();
  renderer.shadowMap.needsUpdate = true;
}

function updateNav() {
  document.querySelectorAll('[data-shot]').forEach(el => el.classList.toggle('active', el.dataset.shot === currentShot));
}

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

// ---------- Animation loop ----------
let last = performance.now();
let running = true;
function animate(now) {
  if (!running) return;
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (tween) { /* tween handles itself */ }
  else if (controls.enabled) controls.update();
  if (water && water.material && water.material.normalMap) {
    water.material.normalMap.offset.x += dt * 0.008;
    water.material.normalMap.offset.y += dt * 0.011;
  }
  if (world) renderer.render(scene, camera);
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') document.documentElement.classList.toggle('ui-hidden');
  if (e.key === 'Escape') closeDrawer();
});

// ---------- Lighting toggle ----------
function setTimeOfDay(mode) {
  timeOfDay = mode;
  const shot = SHOTS[currentShot] || SHOTS.exterior;
  const key = mode === 'dusk' ? 'dusk' : (shot.lighting || 'dayFront');
  applyLighting(key);
  document.querySelectorAll('[data-daynight]').forEach(el => el.textContent = mode === 'dusk' ? 'Dusk' : 'Dusk');
  const b = $('#btn-daynight'); if (b) { b.dataset.mode = mode; b.textContent = mode === 'dusk' ? 'Daylight' : 'Dusk'; b.classList.toggle('active', mode === 'dusk'); }
  renderer.shadowMap.needsUpdate = true;
}

// ---------- Drawer ----------
function openDrawer() { const d = $('#drawer'); if (d) { d.hidden = false; requestAnimationFrame(() => d.classList.add('open')); } }
function closeDrawer() { const d = $('#drawer'); if (d) { d.classList.remove('open'); setTimeout(() => { d.hidden = true; }, 350); } }

// ---------- GLB export ----------
async function exportGLBBase64(maxTextureSize = 1024) {
  const prevMode = currentMode;
  const visibility = {};
  for (const [name, grp] of Object.entries(groups)) { if (grp) { visibility[name] = grp.visible; grp.visible = (name === 'labelsGround' || name === 'labelsUpper' || name === 'voidOverlay') ? false : true; } }
  if (labels) { labels.ground.visible = false; labels.upper.visible = false; }
  world.updateMatrixWorld(true);
  const exporter = new GLTFExporter();
  const buf = await new Promise((resolve, reject) => {
    exporter.parse(world, (result) => resolve(result), (err) => reject(err), { binary: true, onlyVisible: true, maxTextureSize });
  });
  for (const [name, grp] of Object.entries(groups)) { if (grp && name in visibility) grp.visible = visibility[name]; }
  setGroupsForMode(prevMode);
  const bytes = new Uint8Array(buf);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  return btoa(binary);
}

// ---------- UI wiring ----------
function wireUI() {
  document.querySelectorAll('[data-shot]').forEach(el => el.addEventListener('click', () => setShot(el.dataset.shot, { uiFramed: !noUI })));
  const dn = $('#btn-daynight'); if (dn) dn.addEventListener('click', () => setTimeOfDay(timeOfDay === 'dusk' ? 'day' : 'dusk'));
  const rot = $('#btn-rotate'); if (rot) rot.addEventListener('click', () => {
    autoRotate = !autoRotate;
    rot.classList.toggle('active', autoRotate);
    if (currentMode === 'default') { controls.enabled = true; controls.autoRotate = autoRotate; if (autoRotate) { const s = SHOTS[currentShot] || SHOTS.exterior; controls.target.set(-s.target[0], s.target[1], s.target[2]); } }
    else { autoRotate = false; rot.classList.remove('active'); }
  });
  const ab = $('#btn-about'); if (ab) ab.addEventListener('click', openDrawer);
  document.querySelectorAll('[data-close-drawer]').forEach(el => el.addEventListener('click', closeDrawer));
  const lb = $('#btn-labels'); if (lb) {
    lb.classList.toggle('active', labelsOn);
    lb.addEventListener('click', () => {
      labelsOn = !labelsOn; lb.classList.toggle('active', labelsOn);
      if (labels) { labels.ground.visible = currentMode === 'ground' && labelsOn; labels.upper.visible = currentMode === 'upper' && labelsOn; }
    });
  }
  const infoClose = $('#side-close'); if (infoClose) infoClose.addEventListener('click', () => $('#side-card')?.classList.add('collapsed'));
  const infoOpen = $('#side-open'); if (infoOpen) infoOpen.addEventListener('click', () => $('#side-card')?.classList.remove('collapsed'));
}

// ---------- Boot ----------
async function boot() {
  wireUI();
  const statusEl = $('#loader-status'), bar = $('#loader-bar'), loader = $('#loader');
  const onProgress = (pct, msg) => { if (bar) bar.style.width = pct + '%'; if (statusEl) statusEl.textContent = msg; };
  // fonts for canvas labels
  try { await Promise.all([document.fonts.load('600 66px "Cormorant Garamond"'), document.fonts.load('500 27px Manrope'), document.fonts.load('700 36px Manrope')]); } catch (e) {}
  await document.fonts.ready;
  const built = await buildWorld({ onProgress });
  world = built.world; groups = built.groups; labels = built.labels; water = built.water; info = built.info;
  scene.add(world);
  for (const grp of Object.values(groups)) if (grp) { grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
  // water should not cast/receive harsh shadows
  water.castShadow = false; water.receiveShadow = false;

  const shot = qs.get('shot') || 'exterior';
  const initial = SHOTS[shot] ? shot : 'exterior';
  if (qs.get('dusk') === '1') timeOfDay = 'dusk';
  setShot(initial, { instant: true, uiFramed: !noUI });
  if (timeOfDay === 'dusk') setTimeOfDay('dusk');
  if (qs.get('labels') === '0') { labelsOn = false; const lb = $('#btn-labels'); if (lb) lb.classList.remove('active'); setGroupsForMode(currentMode); }

  resize();
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  running = true;
  requestAnimationFrame(animate);
  // hide loader
  if (loader) { loader.classList.add('done'); setTimeout(() => loader.remove(), 900); }
  updateNav();

  // API for render harness and curious users
  window.__viewer = {
    scene, camera, renderer, controls, world, groups, labels, water, info, SHOTS,
    setShot, setTimeOfDay, setGroupsForMode,
    setView({ pos, target, fov = 40, up = [0, 1, 0], mode = 'default', lighting = 'dayFront', labels: lab = null, time = null }) {
      if (time) { timeOfDay = time; applyLighting(time === 'dusk' ? 'dusk' : lighting); }
      else applyLighting(lighting);
      currentMode = mode; setGroupsForMode(mode);
      if (lab !== null) { labelsOn = lab; setGroupsForMode(mode); }
      camera.up.set(...up);
      camera.position.set(-pos[0], pos[1], pos[2]); camera.fov = fov; camera.updateProjectionMatrix();
      controls.target.set(-target[0], target[1], target[2]); camera.lookAt(-target[0], target[1], target[2]); controls.update();
      controls.enabled = false;
      renderer.shadowMap.needsUpdate = true;
      updateNav();
      renderer.render(scene, camera);
    },
    orbit(on = true) { controls.enabled = on; },
    pause() { running = false; },
    resume() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(animate); } },
    renderOnce() { renderer.render(scene, camera); },
    exportGLBBase64,
    stats() { return built.stats; }
  };
  window.__ready = true;
}

boot().catch((err) => {
  console.error(err);
  window.__error = String(err && err.stack || err);
  const s = $('#loader-status'); if (s) s.textContent = 'Could not load the model: ' + err.message;
  const l = $('#loader'); if (l) l.classList.add('error');
});
