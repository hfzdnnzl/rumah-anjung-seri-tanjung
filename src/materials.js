import * as THREE from 'three';

export const C = {
  ivory: 0xE8DCC3,
  ink: 0x17241F,
  merbau: 0x7A4A2A,
  chengal: 0x2E1F16,
  roof: 0x2A2D2B,
  stone: 0x8D897C,
  brass: 0xC7A252,
  emerald: 0x1F5B53,
  terracotta: 0xB5643C,
  linen: 0xEDE5D6
};

export function createMaterials(tex) {
  const std = (o) => new THREE.MeshStandardMaterial({ metalness: 0, roughness: 0.8, envMapIntensity: 0.6, ...o });
  const phys = (o) => new THREE.MeshPhysicalMaterial({ metalness: 0, roughness: 0.5, envMapIntensity: 0.6, ...o });
  const M = {};

  // --- exterior / timber ---
  M.plaster = std({ map: tex.plaster, color: 0xFFF9EA, roughness: 0.94 });
  M.plasterInt = std({ map: tex.plaster, color: 0xF6EFDF, roughness: 0.95 });
  M.woodWall = std({ map: tex.woodWall, roughness: 0.7 });
  M.woodDark = std({ map: tex.woodDark, roughness: 0.62, envMapIntensity: 0.5 });
  M.woodBlack = std({ map: tex.woodBlack, roughness: 0.6 });
  M.woodDeck = std({ map: tex.woodDeck, roughness: 0.82 });
  M.woodFloor = std({ map: tex.woodFloor, roughness: 0.42, envMapIntensity: 0.55 });
  M.woodFurn = std({ map: tex.woodFurn, roughness: 0.5, envMapIntensity: 0.5 });
  M.woodMid = std({ map: tex.woodMid, roughness: 0.52, envMapIntensity: 0.5 });
  M.woodLight = std({ map: tex.woodMid, color: 0xFFE8C8, roughness: 0.55 });
  M.woodCarved = std({ map: tex.carved.map, bumpMap: tex.carved.bump, bumpScale: 0.07, roughness: 0.58, metalness: 0.12, envMapIntensity: 0.7 });

  // --- masonry / roof ---
  M.stone = std({ map: tex.stone, bumpMap: tex.stone, bumpScale: 0.035, roughness: 0.9, color: 0xF3EDE1 });
  M.stoneDark = std({ map: tex.stone, color: 0x9D978A, roughness: 0.9 });
  M.stoneFloor = std({ map: tex.stoneFloor, roughness: 0.58, envMapIntensity: 0.55 });
  M.paving = std({ map: tex.paving, roughness: 0.86, color: 0xF2EBDD });
  M.terrazzo = std({ map: tex.terrazzo, roughness: 0.38, envMapIntensity: 0.6 });
  M.bathTile = std({ map: tex.bathTile, roughness: 0.3, envMapIntensity: 0.9 });
  M.counter = std({ map: tex.stoneFloor, color: 0xFFFAF0, roughness: 0.28, envMapIntensity: 0.8 });
  M.roof = std({ map: tex.roof.map, bumpMap: tex.roof.bump, bumpScale: 0.07, roughness: 0.82, color: 0xFFFFFF, envMapIntensity: 0.45, side: THREE.DoubleSide });
  M.roofRidge = std({ color: 0x1D2220, roughness: 0.7, metalness: 0.2 });
  M.soffit = std({ map: tex.woodMid, color: 0xB98D63, roughness: 0.75, side: THREE.DoubleSide });

  // --- metals / glass ---
  M.gold = std({ color: 0xC9A24B, metalness: 0.95, roughness: 0.26, envMapIntensity: 1.5 });
  M.goldAged = std({ color: 0xA9863E, metalness: 0.88, roughness: 0.38, envMapIntensity: 1.2 });
  M.brassDark = std({ color: 0x7C5D2E, metalness: 0.9, roughness: 0.4, envMapIntensity: 1.1 });
  M.bronze = std({ color: 0x4C3B28, metalness: 0.75, roughness: 0.48 });
  M.blackMetal = std({ color: 0x1B1C1A, metalness: 0.65, roughness: 0.36 });
  M.steel = std({ color: 0xC7C8C4, metalness: 0.92, roughness: 0.28, envMapIntensity: 1.2 });
  M.glass = new THREE.MeshPhysicalMaterial({
    color: 0xCFE4DE, metalness: 0.0, roughness: 0.045, transparent: true, opacity: 0.26,
    side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.5, clearcoat: 1, clearcoatRoughness: 0.04
  });
  M.glass.userData = { castShadow: false, receiveShadow: false };
  M.glassDark = new THREE.MeshPhysicalMaterial({
    color: 0x4B6964, metalness: 0.1, roughness: 0.06, transparent: true, opacity: 0.5,
    side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.5
  });
  M.glassDark.userData = { castShadow: false, receiveShadow: false };
  M.mirror = std({ color: 0xD4DEDB, metalness: 1.0, roughness: 0.04, envMapIntensity: 1.6 });
  M.water = new THREE.MeshPhysicalMaterial({
    color: 0x1B4545, metalness: 0.12, roughness: 0.05, transparent: true, opacity: 0.88,
    normalMap: tex.waterNormal, normalScale: new THREE.Vector2(0.42, 0.42), envMapIntensity: 1.8,
    clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false
  });
  M.water.userData = { castShadow: false, receiveShadow: false, water: true };
  M.waterJet = new THREE.MeshPhysicalMaterial({ color: 0xD7ECE8, roughness: 0.05, transparent: true, opacity: 0.55, metalness: 0, envMapIntensity: 1.4, depthWrite: false });
  M.waterJet.userData = { castShadow: false, receiveShadow: false };

  // --- interior fabrics, rugs, art ---
  M.fabricTeal = std({ map: tex.fabricTeal, roughness: 0.92 });
  M.fabricCream = std({ map: tex.fabricCream, roughness: 0.93 });
  M.fabricRust = std({ map: tex.fabricRust, roughness: 0.92 });
  M.fabricOat = std({ map: tex.fabricOat, roughness: 0.93 });
  M.fabricCharcoal = std({ map: tex.fabricCharcoal, roughness: 0.92 });
  M.leather = std({ map: tex.leather, roughness: 0.58, envMapIntensity: 0.65 });
  M.cushionSongket = std({ map: tex.songket, roughness: 0.86 });
  M.curtainCream = std({ map: tex.fabricCream, color: 0xF8F0E2, roughness: 0.96, side: THREE.DoubleSide });
  M.curtainOat = std({ map: tex.fabricOat, color: 0xF2E2CC, roughness: 0.96, side: THREE.DoubleSide });
  M.curtainTeal = std({ map: tex.fabricTeal, color: 0x8FB2AA, roughness: 0.96, side: THREE.DoubleSide });
  M.rubberMat = std({ color: 0x1F2D29, roughness: 0.95 });
  M.glassWare = new THREE.MeshPhysicalMaterial({ color: 0xDCEBE5, roughness: 0.08, metalness: 0.0, transparent: true, opacity: 0.35, envMapIntensity: 1.4, depthWrite: false });
  M.glassWare.userData = { castShadow: false, receiveShadow: false };
  M.steelDark = std({ color: 0x3F4442, metalness: 0.85, roughness: 0.32, envMapIntensity: 1.0 });
  M.rattan = std({ map: tex.rattan, roughness: 0.72 });
  M.rattanWarm = std({ map: tex.rattan, color: 0xFFD9A0, roughness: 0.7 });
  M.rugSongket = std({ map: tex.songketRug, roughness: 1.0 });
  M.rugEarth = std({ map: tex.rugEarth, roughness: 1.0 });
  M.art1 = std({ map: tex.art1, roughness: 0.82 });
  M.art2 = std({ map: tex.art2, roughness: 0.82 });
  M.art3 = std({ map: tex.art3, roughness: 0.82 });
  M.gableOrnament = new THREE.MeshStandardMaterial({
    map: tex.gableOrnament, transparent: true, alphaTest: 0.08, roughness: 0.42, metalness: 0.55,
    envMapIntensity: 1.1, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
  });
  M.gableOrnament.userData = { castShadow: false, receiveShadow: false, alphaTest: 0.08 };

  // --- ceramics / lamps / utensils ---
  M.ceramicWhite = std({ color: 0xF3EFE6, roughness: 0.26, envMapIntensity: 0.8 });
  M.ceramicCream = std({ color: 0xE4D6BC, roughness: 0.55 });
  M.ceramicDark = std({ color: 0x2C3531, roughness: 0.35 });
  M.ceramicRust = std({ color: 0xA95838, roughness: 0.62 });
  M.ceramicGreen = std({ color: 0x2B5A50, roughness: 0.4 });
  M.lampShade = std({ map: tex.rattan, color: 0xFFD9A6, roughness: 0.7, emissive: 0xFFA24A, emissiveIntensity: 0.55, side: THREE.DoubleSide });
  M.lampShade.userData = { castShadow: false };
  M.lampGlow = std({ color: 0xFFF1D2, roughness: 0.5, emissive: 0xFFB55A, emissiveIntensity: 3.2 });
  M.lampGlow.userData = { castShadow: false };
  M.lampShadeCream = std({ color: 0xF1E4CB, roughness: 0.8, emissive: 0xFFB35C, emissiveIntensity: 0.75, side: THREE.DoubleSide });
  M.lampShadeCream.userData = { castShadow: false };
  M.tv = std({ color: 0x0B0E0E, metalness: 0.5, roughness: 0.12, envMapIntensity: 1.2 });
  M.book = std({ color: 0x7C3F2E, roughness: 0.8 });

  // --- landscape ---
  M.lawn = std({ map: tex.lawn, roughness: 1.0, color: 0xE7F0D4 });
  M.soil = std({ color: 0x40352A, roughness: 1.0 });
  M.mulch = std({ color: 0x5A4330, roughness: 1.0 });
  M.pebble = std({ color: 0x9B9587, roughness: 0.95 });
  M.poolTile = std({ map: tex.bathTile, color: 0x89B0A6, roughness: 0.4, envMapIntensity: 0.7 });
  M.trunkPalm = std({ map: tex.woodDeck, color: 0xADA089, roughness: 0.95 });
  M.trunkBark = std({ map: tex.woodDark, color: 0x9B8A72, roughness: 0.95 });
  M.leafPalm = std({ map: tex.palmFrond, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, color: 0xDDEBC8 });
  M.leafPalm.userData = { castShadow: true, leaf: true };
  M.leafFrangipani = std({ map: tex.frangipani, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85, color: 0xE6F1D4 });
  M.leafFrangipani.userData = { castShadow: true, leaf: true };
  M.leafShrub = std({ map: tex.shrub, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.88, color: 0xE2EED2 });
  M.leafShrub.userData = { castShadow: true, leaf: true };
  M.leafBanana = std({ map: tex.bananaLeaf, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.82, color: 0xE6F0D4 });
  M.leafBanana.userData = { castShadow: true, leaf: true };
  M.lotusPad = std({ map: tex.lotusPad, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.8 });
  M.lotusPad.userData = { castShadow: false, leaf: true };
  M.lotusPink = std({ color: 0xE9B6B0, roughness: 0.7, side: THREE.DoubleSide });
  M.carPale = std({ color: 0xCFC9BC, roughness: 0.35, metalness: 0.2, envMapIntensity: 0.8 });
  M.carDark = std({ color: 0x27322F, roughness: 0.3, metalness: 0.3, envMapIntensity: 0.9 });
  M.carGlass = std({ color: 0x22302E, roughness: 0.1, metalness: 0.5 });
  M.tyre = std({ color: 0x161615, roughness: 0.9 });

  // --- signage / labels handled in UI ---
  M.windowGlow = new THREE.MeshBasicMaterial({ color: 0xFFC77A });
  M.canopyFar1 = std({ color: 0x5F775D, roughness: 1.0 });
  M.canopyFar2 = std({ color: 0x6F8365, roughness: 1.0 });
  M.canopyFar3 = std({ color: 0x566D56, roughness: 1.0 });
  M.hillNear = std({ color: 0x7D9786, roughness: 1.0 });
  M.hillFar = std({ color: 0x94A9AA, roughness: 1.0 });
  M.canopyFar1.userData = { castShadow: false, receiveShadow: false };
  M.canopyFar2.userData = { castShadow: false, receiveShadow: false };
  M.canopyFar3.userData = { castShadow: false, receiveShadow: false };
  M.hillNear.userData = { castShadow: false, receiveShadow: false };
  M.hillFar.userData = { castShadow: false, receiveShadow: false };
  return M;
}
