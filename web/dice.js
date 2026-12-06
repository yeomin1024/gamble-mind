// VERSION: v0.9.0 — 2026-12-06 — blind-dice set (dice cup + 5 dice), built in code with images 57–61
// User (2026-12-05): "블라인드 다이스에서 사용할 주사위, 주사위 통 텍스처 이미지 생성 명령도 알려줘" → images 57–61 in
// assets/textures/textures_chatgpt_v2.md; (2026-12-06) "57~61 확인하고 주사위에 입혀줘".
// The repo GLBs have no dice, so the viewer builds them here (part names in the GLB style `dice_<part>`).
// No gameplay is attached yet — display only (research/educational build).
//
// Image use (missing image → plain colour stand-in, logged as pending):
//   57 prop_dice_faces       3×2 atlas, 512-px tiles: top row 1,2,3 · bottom row 4,5,6 → one tile per die face
//   58 prop_dice_bone        bone grain → bump on the dice (the rounded edges keep the face tile's border colour)
//   59 prop_dice_cup_leather wraps once around the cup outside (u = angle, v = height)
//   60 prop_dice_cup_inside  felt lining, tiled inside the cup and on its floor
//   61 prop_dice_cup_rim     tarnished brass for the lip ring and the base band
import * as THREE from 'three';

export const DICE_IMAGES = { faces: 'prop_dice_faces', bone: 'prop_dice_bone', leather: 'prop_dice_cup_leather', inside: 'prop_dice_cup_inside', rim: 'prop_dice_cup_rim' };

// BoxGeometry face order +x −x +y −y +z −z → pip count; opposite faces add up to 7
const FACE_PIPS = [3, 4, 1, 6, 2, 5];
// pip count → atlas tile (col,row), row 0 = top row of the image
const TILE = { 1: [0, 0], 2: [1, 0], 3: [2, 0], 4: [0, 1], 5: [1, 1], 6: [2, 1] };

// rounded cube: a subdivided box whose points are pulled onto an inner box + radius (keeps the per-face UVs/groups)
function roundedDie(size, radius, seg = 5) {
  const g = new THREE.BoxGeometry(size, size, size, seg, seg, seg);
  const p = g.attributes.position, h = size / 2, inner = h - radius, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(THREE.MathUtils.clamp(v.x, -inner, inner), THREE.MathUtils.clamp(v.y, -inner, inner), THREE.MathUtils.clamp(v.z, -inner, inner));
    const d = v.clone().sub(c); if (d.lengthSq() > 0) v.copy(c).add(d.normalize().multiplyScalar(radius));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  // atlas UVs: each face group gets its pip tile (texture flipY → v = 1 is the image top: row 0 → v 0.5–1, row 1 → v 0–0.5)
  const uv = g.attributes.uv, done = new Set();   // each face owns its vertices; indices repeat inside a face
  for (const [fi, grp] of g.groups.entries()) {
    const [col, row] = TILE[FACE_PIPS[fi]];
    for (let k = grp.start; k < grp.start + grp.count; k++) {
      const i = g.index.getX(k);
      if (done.has(i)) continue; done.add(i);
      uv.setXY(i, (col + uv.getX(i)) / 3, (1 - row + uv.getY(i)) / 2);
    }
  }
  g.clearGroups(); g.addGroup(0, g.index.count, 0);
  g.computeVertexNormals();
  return g;
}

// orientation that puts `pips` on top (+y)
const UP = {
  1: [0, 0, 0], 6: [Math.PI, 0, 0], 2: [-Math.PI / 2, 0, 0], 5: [Math.PI / 2, 0, 0], 3: [0, 0, Math.PI / 2], 4: [0, 0, -Math.PI / 2],
};

/**
 * @param imgs   loaded images keyed by DICE_IMAGES keys (null = missing)
 * @param makeTex materials.js makeTex
 * @param place  { pos:[x,y,z] (cup base centre), ry, dice:[[dx,dz,top,ry],…] relative to the cup }
 */
export function buildDiceSet(imgs, makeTex, place, log) {
  const g = new THREE.Group(); g.name = 'dice_set';
  g.position.set(...place.pos); g.rotation.y = place.ry || 0;
  const tex = (k, o) => { const im = imgs[k]; if (!im) return null; const t = makeTex(im, o); t.name = DICE_IMAGES[k]; return t; };

  // ---- dice ----
  const S = 0.016;
  const faces = tex('faces', { repeat: false }), bone = tex('bone', { srgb: false });
  if (faces) faces.anisotropy = 8;
  const dieMat = new THREE.MeshStandardMaterial({ name: 'dice_bone', map: faces, color: faces ? '#ffffff' : '#d8ccb0', roughness: 0.55,
    bumpMap: bone, bumpScale: bone ? 0.02 : 0 });
  const dieGeo = roundedDie(S, S * 0.16);
  for (const [i, [dx, dz, top, ry]] of place.dice.entries()) {
    const d = new THREE.Mesh(dieGeo, dieMat); d.name = `dice_die_${i + 1}`;
    d.rotation.set(...UP[top]); const w = new THREE.Group(); w.rotation.y = ry; w.position.set(dx, S / 2, dz); w.add(d);
    d.castShadow = d.receiveShadow = true; g.add(w);
  }

  // ---- cup: leather outside, felt inside, brass lip + base band ----
  const R0 = 0.040, R1 = 0.047, H = 0.105, T = 0.004;   // base radius, mouth radius, height, wall
  const cup = new THREE.Group(); cup.name = 'dice_cup'; cup.position.set(...(place.cup || [0, 0, 0])); g.add(cup);
  if (place.cupTilt) cup.rotation.set(...place.cupTilt);
  // 59 as delivered: the stitched seam is at 21.7 % of the width (measured, darkest column) → offset so it sits at u = 0 = back
  const LEATHER_SEAM_U = 0.217;
  const leather = tex('leather', {}); if (leather) { leather.wrapS = THREE.RepeatWrapping; leather.wrapT = THREE.ClampToEdgeWrapping; leather.offset.x = LEATHER_SEAM_U; }
  const inside = tex('inside', {}); if (inside) inside.repeat.set(3, 1);
  const rimT = tex('rim', {}); if (rimT) rimT.repeat.set(4, 0.25);
  // 59/60 are dark by request (leather mean RGB 55/30/22, felt 36/41/29) → in the dim room they read black; lift ×1.4 / ×1.3
  const outM = new THREE.MeshStandardMaterial({ name: 'dice_cup_leather', map: leather, color: leather ? new THREE.Color(1.4, 1.4, 1.4) : '#4a1612', roughness: 0.55 });
  const inM = new THREE.MeshStandardMaterial({ name: 'dice_cup_felt', map: inside, color: inside ? new THREE.Color(1.3, 1.3, 1.3) : '#2a2a2a', roughness: 0.95, side: THREE.BackSide });
  const brM = new THREE.MeshStandardMaterial({ name: 'dice_cup_brass', map: rimT, color: rimT ? '#ffffff' : '#7a5a2a', roughness: 0.45, metalness: 0.8 });
  // outside: open cylinder, UV u runs once around (the leather seam sits at the back, −z)
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(R1, R0, H, 48, 1, true, Math.PI, Math.PI * 2), outM); outer.name = 'dice_cup_outer';
  outer.position.y = H / 2; outer.castShadow = true; outer.receiveShadow = true; cup.add(outer);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(R1 - T, R0 - T, H - T, 48, 1, true), inM); inner.name = 'dice_cup_inner';
  inner.position.y = T + (H - T) / 2; cup.add(inner);
  const floorM = inM.clone(); floorM.side = THREE.FrontSide; if (inside) { floorM.map = inside.clone(); floorM.map.repeat.set(1, 1); floorM.map.needsUpdate = true; }
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R0 - T, 40).rotateX(-Math.PI / 2), floorM); floor.name = 'dice_cup_floor';
  floor.position.y = T; cup.add(floor);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(R0, 40).rotateX(Math.PI / 2), outM); bottom.name = 'dice_cup_bottom'; cup.add(bottom);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(R1 - T / 2, T * 0.9, 10, 56).rotateX(Math.PI / 2), brM); lip.name = 'dice_cup_lip';
  lip.position.y = H; lip.castShadow = true; cup.add(lip);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(R0 + 0.0022, R0 + 0.0028, 0.012, 48, 1, true), brM); band.name = 'dice_cup_band';
  band.position.y = 0.006; cup.add(band);

  const missing = Object.keys(DICE_IMAGES).filter(k => !imgs[k]).map(k => DICE_IMAGES[k]);
  log('BUILD', { step: 'dice_set', dice: place.dice.length, pos: place.pos.map(v => +v.toFixed(3)).join(','),
    images: Object.keys(DICE_IMAGES).length - missing.length + '/' + Object.keys(DICE_IMAGES).length, pending_chatgpt: missing.join(',') || 'none' }, missing.length ? 'WARNING' : 'INFO');
  return g;
}
