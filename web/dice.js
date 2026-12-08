// VERSION: v1.21.0 — 2026-12-08 — dice 3.2 → 4.4 cm (user "주사위 크기는 더 크게"); cup unchanged (two dice span ≈13.7 cm < mouth 16.4 cm)
// v0.9.1 — 2026-12-06 — dice kit for the 블라인드 다이스 game: one cup + 2 dice per player at the result spots (play.js);
//   the corner display set is gone. Game scale: dice 3.2 cm, cup Ø 17.6 cm × 18 cm (the table is 4.2 m wide)
// v0.9.0 — 2026-12-06 — blind-dice set (dice cup + 5 dice), built in code with images 57–61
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

// orientation that puts `pips` on top (+y) — used by play.js after a roll
export const DIE_UP = UP;
export const DIE_SIZE = 0.044;   // v1.21.0 (user "주사위 크기는 더 크게하고") 3.2 → 4.4 cm; the pair (±0.85 size apart) still fits the cup mouth (inner Ø 16.4 cm)
export const CUP = { R0: 0.075, R1: 0.088, H: 0.18, T: 0.006 };   // base radius, mouth radius, height, wall

/** materials + builders for the game's cups and dice (images 57–61; a missing image = plain colour, logged) */
export function makeDiceKit(imgs, makeTex, log) {
  const tex = (k, o) => { const im = imgs[k]; if (!im) return null; const t = makeTex(im, o); t.name = DICE_IMAGES[k]; return t; };
  const faces = tex('faces', { repeat: false }), bone = tex('bone', { srgb: false });
  const dieMat = new THREE.MeshStandardMaterial({ name: 'dice_bone', map: faces, color: faces ? '#ffffff' : '#d8ccb0', roughness: 0.55,
    bumpMap: bone, bumpScale: bone ? 0.02 : 0 });   // 0.25 drew the bone grain as stripes
  const dieGeo = roundedDie(DIE_SIZE, DIE_SIZE * 0.16);
  // 59 as delivered: the stitched seam is at 21.7 % of the width (measured, darkest column) → offset so it sits at u = 0 = back
  const LEATHER_SEAM_U = 0.217;
  const leather = tex('leather', {}); if (leather) { leather.wrapS = THREE.RepeatWrapping; leather.wrapT = THREE.ClampToEdgeWrapping; leather.offset.x = LEATHER_SEAM_U; }
  const inside = tex('inside', {}); if (inside) inside.repeat.set(3, 1);
  const rimT = tex('rim', {}); if (rimT) rimT.repeat.set(4, 0.25);
  // 59/60 are dark by request (leather mean RGB 55/30/22, felt 36/41/29) → in the dim room they read black; lift ×1.4 / ×1.3
  const outM = new THREE.MeshStandardMaterial({ name: 'dice_cup_leather', map: leather, color: leather ? new THREE.Color(1.4, 1.4, 1.4) : '#4a1612', roughness: 0.55 });
  const inM = new THREE.MeshStandardMaterial({ name: 'dice_cup_felt', map: inside, color: inside ? new THREE.Color(1.3, 1.3, 1.3) : '#2a2a2a', roughness: 0.95, side: THREE.BackSide });
  const brM = new THREE.MeshStandardMaterial({ name: 'dice_cup_brass', map: rimT, color: rimT ? '#ffffff' : '#7a5a2a', roughness: 0.45, metalness: 0.8 });
  const floorM = inM.clone(); floorM.side = THREE.FrontSide; if (inside) { floorM.map = inside.clone(); floorM.map.repeat.set(1, 1); floorM.map.needsUpdate = true; }
  const missing = Object.keys(DICE_IMAGES).filter(k => !imgs[k]).map(k => DICE_IMAGES[k]);
  log('BUILD', { step: 'dice_kit', images: Object.keys(DICE_IMAGES).length - missing.length + '/' + Object.keys(DICE_IMAGES).length, pending_chatgpt: missing.join(',') || 'none',
    die_cm: +(DIE_SIZE * 100).toFixed(1), cup_cm: `${(CUP.R1 * 200).toFixed(1)}x${(CUP.H * 100).toFixed(0)}` }, missing.length ? 'WARNING' : 'INFO');

  // a die: mesh inside a yaw group (yaw = rotation on the table, mesh = which face is up)
  function newDie(name) {
    const w = new THREE.Group(); w.name = name;
    const d = new THREE.Mesh(dieGeo, dieMat); d.name = name + '_body'; d.castShadow = d.receiveShadow = true; w.add(d);
    w.userData.body = d; w.position.y = DIE_SIZE / 2; return w;
  }
  const setTop = (die, n, yaw = 0) => { die.userData.body.rotation.set(...UP[n]); die.rotation.y = yaw; die.userData.top = n; };
  // a cup, mouth up, base at y 0 (the game turns it over the dice)
  function newCup(name) {
    const { R0, R1, H, T } = CUP;
    const cup = new THREE.Group(); cup.name = name;
    const add = (part, geo, mat, y) => { const o = new THREE.Mesh(geo, mat); o.name = `${name}_${part}`; o.position.y = y; o.castShadow = true; o.receiveShadow = true; cup.add(o); return o; };
    add('outer', new THREE.CylinderGeometry(R1, R0, H, 48, 1, true, Math.PI, Math.PI * 2), outM, H / 2);   // u once around, seam at the back
    add('inner', new THREE.CylinderGeometry(R1 - T, R0 - T, H - T, 48, 1, true), inM, T + (H - T) / 2).castShadow = false;
    add('floor', new THREE.CircleGeometry(R0 - T, 40).rotateX(-Math.PI / 2), floorM, T).castShadow = false;
    add('bottom', new THREE.CircleGeometry(R0, 40).rotateX(Math.PI / 2), outM, 0);
    add('lip', new THREE.TorusGeometry(R1 - T / 2, T * 0.9, 10, 56).rotateX(Math.PI / 2), brM, H);
    add('band', new THREE.CylinderGeometry(R0 + 0.003, R0 + 0.004, 0.02, 48, 1, true), brM, 0.01);
    return cup;
  }
  return { newDie, newCup, setTop, faces: !!faces };
}
