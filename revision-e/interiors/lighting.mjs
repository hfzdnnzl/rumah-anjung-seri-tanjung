import * as THREE from 'three';

// Studio lighting with Daylight and Evening presets; zero camera-mounted flashlight.
export function buildLighting({ scene, renderer, sun, sky, fill, ground, furniture }) {
  const layer = new THREE.Group(); layer.name = 'Evening interior pools'; scene.add(layer);
  const zones = new Map();
  const glowMats = new Map();

  function zone(id) {
    if (!zones.has(id)) {
      const g = new THREE.Group(); g.name = `Lighting · ${id}`;
      layer.add(g); zones.set(id, g);
    }
    return zones.get(id);
  }

  function spot(id, xyz, aim, intensity, angle = 0.78, tint = '#ffcf96', range = 5.4) {
    const light = new THREE.SpotLight(tint, intensity, range, angle, 0.75, 1.8);
    light.position.set(...xyz);
    light.target.position.set(...aim);
    zone(id).add(light, light.target);
  }

  // Lower floor pools.
  spot('living', [4.2, 3.22, 2.75], [4.2, 0.65, 2.75], 18, 0.88);
  spot('dining', [-4.75, 3.22, 2.15], [-4.75, 0.65, 2.15], 18, 0.88);
  spot('kitchen', [-2.45, 3.22, 6.40], [-2.55, 0.70, 6.50], 19, 0.92, '#ffe1bd', 5.8);
  spot('study', [-5.80, 3.22, 6.40], [-5.80, 0.75, 6.80], 15, 0.85);
  spot('guest', [3.55, 3.22, 6.35], [3.65, 0.65, 7.00], 14, 0.82);
  spot('bath-lower', [0.85, 3.22, 6.95], [0.85, 0.65, 7.10], 13, 0.82, '#ffdfba');
  spot('mudroom', [6.20, 3.22, 6.35], [6.20, 0.65, 6.35], 12, 0.80);

  // Upper floor pools.
  spot('primary', [-4.05, 6.70, 2.25], [-4.10, 4.15, 1.80], 20, 0.90);
  spot('ensuite', [-4.65, 6.70, 6.80], [-4.65, 4.15, 6.90], 14, 0.84, '#ffdfba');
  spot('bedroom-2', [4.25, 6.70, 2.25], [4.25, 4.15, 1.65], 16, 0.86);
  spot('bedroom-3', [-1.95, 6.70, 6.70], [-2.10, 4.15, 7.00], 15, 0.86);
  spot('bedroom-4', [4.25, 6.70, 6.30], [4.25, 4.15, 6.80], 16, 0.86);
  spot('bath-upper', [0.85, 6.70, 6.80], [0.85, 4.15, 6.90], 13, 0.82, '#ffdfba');
  spot('hall', [0.80, 6.70, 2.50], [0.60, 4.15, 2.50], 14, 0.88);
  spot('balcony', [0.0, 6.45, -0.95], [0.0, 4.10, -0.95], 11, 0.88);

  // Collect emissive shade/LED materials so Daylight & Evening switch their glow cleanly.
  furniture.updateWorldMatrix(true, true);
  furniture.traverse(o => {
    if (!o.isMesh || !o.material?.emissive) return;
    if (/shade|globe|LED|TV OLED|Laptop display|Microwave display/i.test(o.name)) {
      const mat = o.material;
      if (!glowMats.has(mat)) {
        glowMats.set(mat, { mat, dayIntensity: mat.emissiveIntensity, dayColor: mat.emissive.clone() });
      }
    }
  });

  let evening = false;
  let activeZone = null;

  function updateZones() {
    layer.visible = evening;
    for (const [id, group] of zones) group.visible = !activeZone || activeZone === id;
  }

  function set(preset) {
    evening = preset === 'evening';
    sun.intensity = evening ? 0.35 : 3.05;
    sun.color.set(evening ? '#adc4ff' : '#fff0da');
    sky.intensity = evening ? 0.78 : 1.32;
    sky.color.set(evening ? '#b8c5e2' : '#fff6ea');
    sky.groundColor.set(evening ? '#42332e' : '#96846f');
    fill.intensity = evening ? 0.65 : 0.60;
    fill.color.set(evening ? '#a5c0ff' : '#dde8ff');
    scene.environmentIntensity = evening ? 0.20 : 0.38;
    scene.background.set(evening ? '#222d3b' : '#e6dfd1');
    if (ground) ground.material.color.set(evening ? '#3f4959' : '#d8cdba');
    renderer.toneMappingExposure = evening ? 1.24 : 1.12;
    for (const { mat, dayIntensity, dayColor } of glowMats.values()) {
      if (dayColor.getHexString() === '27444e') {
        mat.emissiveIntensity = evening ? 0.55 : dayIntensity;
      } else {
        mat.emissive.set(evening ? '#ffbe78' : dayColor);
        mat.emissiveIntensity = evening ? 1.45 : dayIntensity;
      }
    }
    updateZones();
  }

  return {
    set,
    room(id) { activeZone = id; updateZones(); },
    isEvening: () => evening,
  };
}
