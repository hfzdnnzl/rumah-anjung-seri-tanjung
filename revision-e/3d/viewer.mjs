import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeSite } from './model.mjs';

const app = document.querySelector('#stage');
const still = new URLSearchParams(location.search).has('still');
if (still) document.body.classList.add('still');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2('#d0d8c8', 0.012);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: still });
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(still ? 1 : Math.min(devicePixelRatio, 1.8));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
app.prepend(renderer.domElement);
renderer.domElement.setAttribute('aria-label', 'Orbitable 3D exterior of Rumah Anjung Seri Tanjung, Revision E');

const env = new RoomEnvironment();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(env, 0.06).texture;
scene.environmentIntensity = 0.28;
env.dispose(); pmrem.dispose();

scene.add(new THREE.HemisphereLight('#eef4ff', '#9c8870', 1.78));
const sun = new THREE.DirectionalLight('#ffe8c4', 2.95);
sun.position.set(-15, 21, -14); sun.castShadow = true;
sun.shadow.mapSize.set(still ? 4096 : 2048, still ? 4096 : 2048);
sun.shadow.camera.left = -21; sun.shadow.camera.right = 21; sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
sun.shadow.camera.near = 1.5; sun.shadow.camera.far = 62; sun.shadow.bias = -0.00022; sun.shadow.normalBias = 0.020; sun.shadow.radius = 2.6;
const rim = new THREE.DirectionalLight('#dce6fb', 0.85); rim.position.set(8, 10, 12);
scene.add(sun, rim);

const { house, site, distant } = makeSite(scene);
for (const object of [house, site, distant]) {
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
    const g = mergeGeometries(geoms); geoms.forEach(x => x.dispose());
    if (!g) continue;
    const mesh = new THREE.Mesh(g, meshes[0].material);
    mesh.castShadow = meshes[0].castShadow; mesh.receiveShadow = meshes[0].receiveShadow;
    object.remove(...meshes); object.add(mesh);
  }
}

const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 130);
const ortho = new THREE.OrthographicCamera(-11, 11, 6, -6, 0.1, 130);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.12;
controls.maxPolarAngle = Math.PI * 0.52; controls.minPolarAngle = 0.15; controls.minDistance = 5; controls.maxDistance = 60;
const shots = {
  hero: { camera: [19.5, 9.2, -29.5], target: [0, 4.2, 3.0], fov: 33 },
  front: { camera: [0, 4.7, -26], target: [0, 4.7, 3.8], orthographic: 12.6 },
  rear: { camera: [-18.5, 8.0, 29.5], target: [0, 4.2, 4.5], fov: 35 },
  high: { camera: [18.0, 18.8, -25.5], target: [0, 3.8, 3.5], fov: 34 },
  serambi: { camera: [10.8, 2.35, -10.8], target: [0.8, 2.8, 1.5], fov: 42 },
  left: { camera: [-28.0, 4.4, 4.0], target: [0, 4.4, 4.0], orthographic: true },
  right: { camera: [28.0, 4.4, 4.0], target: [0, 4.4, 4.0], orthographic: true },
};
let active = 'hero', staticCam = false, includeSite = true, sitePreference = true;
function resize() {
  const width = app.clientWidth, height = app.clientHeight, asp = width / height;
  camera.aspect = asp; camera.updateProjectionMatrix();
  const h = shots.front.orthographic / 2 * Math.max(1, 1.42 / asp);
  ortho.top = h; ortho.bottom = -h; ortho.left = -h * asp; ortho.right = h * asp; ortho.updateProjectionMatrix();
  renderer.setSize(width, height, false); render();
}
function setShot(name) {
  const shot = shots[name]; if (!shot) return;
  active = name; staticCam = !!shot.orthographic; controls.enabled = !staticCam;
  const bareGable = name === 'left' || name === 'right';
  includeSite = bareGable ? false : sitePreference;
  site.visible = includeSite;
  document.querySelector('#site').setAttribute('aria-pressed', String(includeSite));
  distant.visible = !staticCam && name !== 'rear' && includeSite;
  if (name === 'rear') { sun.position.set(-14, 18, 18); rim.position.set(7, 10, -14); }
  else { sun.position.set(-15, 21, -14); rim.position.set(8, 10, 12); }
  const cmap = staticCam ? ortho : camera; cmap.position.set(...shot.camera); cmap.lookAt(...shot.target);
  camera.fov = (shot.fov || 35) * Math.max(1, 1.2 / (app.clientWidth / app.clientHeight)); camera.updateProjectionMatrix();
  controls.target.set(...shot.target); controls.update();
  for (const el of document.querySelectorAll('[data-shot]')) el.setAttribute('aria-pressed', String(el.dataset.shot === name));
  document.querySelector('#mode').textContent = staticCam ? 'True elevation · select another view to orbit' : 'Drag to orbit · scroll or pinch to zoom';
  render();
}
function setSite(on) { sitePreference = !!on; includeSite = !!on; site.visible = includeSite; document.querySelector('#site').setAttribute('aria-pressed', String(includeSite)); render(); }
function render() { renderer.render(scene, staticCam ? ortho : camera); }
for (const el of document.querySelectorAll('[data-shot]')) el.addEventListener('click', () => setShot(el.dataset.shot));
document.querySelector('#site').addEventListener('click', () => setSite(!includeSite));
new ResizeObserver(resize).observe(app);
resize(); setShot('hero');
if (!still) { controls.addEventListener('change', render); renderer.setAnimationLoop(() => controls.update()); }
window.revisionE = { setShot, setSite, render, stats: () => ({ objects: house.children.length + site.children.length, triangles: renderer.info.render.triangles, active, includeSite, camera: camera.position.toArray() }) };
document.documentElement.dataset.ready = 'true';
