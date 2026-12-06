// VERSION: v1.8.0 — 2026-12-06 — the user's picture with its own tones/contrast (no sallow tint), sharper, finer grain; bigger
//   (0.46 → 0.58 m tall); scars only on clean skin — forehead ×3, temples ×2, jaw ×2, chin ×2, cheek edge — none over an eye
//   (user "색대비 등 완전하게 똑같도록 디테일을 더 살려 … 가면을 더 크게 하고 깨끗한 부분은 흉터를 더 넣어 눈에 흉터 걸쳐져 있는것
//   같이 어색한건 삭제"); texture made by tools/build_opp_face.py; neutral light + a little self-light so it reads like the picture
// v1.6.0 — 2026-12-06 — the opponent is only a floating face (user 2026-12-06 "내 팔, 상대 모습 제거하고 내가 첨부한 이미지로
//   상대 얼굴 모델링 만들어서 그것만 상대 자리에 놓자 흉터 같은 수감자스러운 넣고 너무 하얗게는 하지마").
// * Image: assets/textures/opp_face.jpg + opp_face_alpha.jpg — the user's face picture cropped to the face (the generator's watermark
//   corner left out), toned down to a sallow grey-ochre (×0.80/0.72/0.60 and blotchy grime), bruised eye sockets, stitched scars
//   (brow → cheek, right cheek, forehead, lip corner, chin) painted on; the alpha is the face outline traced on the source.
// * Shape: a curved shell in the image's own proportions — an ellipsoid front with a nose ridge, brow, cheekbones and chin pushed out
//   and eye sockets + mouth pushed in (all positions in image u/v, so the relief follows the picture). Back = a dark hollow.
// * Placement (main.js): parented to the (hidden) prisoner's head bone, so the head sway, breathing and the taser pain/jolt of the
//   opponent actor still move it; a slow float bob is added on top.
// Research/educational build.
import * as THREE from 'three';

export const FACE = {
  height: 0.58, width: 0.435, depth: 0.19,   // m — bigger than a head (it floats alone in a dark chair; must read from my seat)
  // relief: [u, v (from the top), radius u, radius v, height in m] — + out, − in
  bumps: [
    [0.52, 0.53, 0.06, 0.13, 0.045],    // nose ridge → tip
    [0.52, 0.60, 0.07, 0.04, 0.02],     // nose tip
    [0.30, 0.33, 0.13, 0.05, 0.012], [0.72, 0.33, 0.13, 0.05, 0.012],   // brow
    [0.25, 0.58, 0.10, 0.08, 0.012], [0.79, 0.58, 0.10, 0.08, 0.012],   // cheekbones
    [0.51, 0.88, 0.14, 0.07, 0.014],    // chin
    [0.30, 0.42, 0.10, 0.07, -0.028], [0.72, 0.42, 0.10, 0.07, -0.028], // eye sockets
    [0.50, 0.71, 0.24, 0.06, -0.016],   // grin
  ],
  bob: 0.012,
  light: { color: '#e9e6e0', intensity: 0.9, range: 1.5, at: [0, -0.05, 0.55] },   // v1.8.0 neutral (was warm #c89a6a → ochre face)
  self: 0.05,   // v1.8.0 emissive = the picture × this (a touch, so the dark sockets stay dark)
  tint: '#a6a6a6',   // v1.8.0 neutral grey multiplier: the room spot made the picture read near-white; this brings it to the source's mid grey
};

/** imgs: { face, alpha } (Image or null) → { group, ok } */
export function buildFloatingFace(imgs, makeTex, log, cfg = FACE) {
  const g = new THREE.Group(); g.name = 'opponent_face';
  if (!imgs.face) { log('BUILD', { step: 'opponent_face', result: 'image missing', file: 'assets/textures/opp_face.jpg', next: 'no opponent shown' }, 'WARNING'); return { group: g, ok: false }; }
  const geo = new THREE.PlaneGeometry(cfg.width, cfg.height, 56, 72), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i), v = 1 - uv.getY(i), nx = (u - 0.5) * 2, ny = (v - 0.52) * 2;
    const r2 = Math.min(1, nx * nx * 0.92 + ny * ny * 0.55);
    let z = cfg.depth * Math.sqrt(1 - r2) - cfg.depth * 0.35 * nx * nx;     // rounder at the sides (wraps toward the ears)
    for (const [bu, bv, ru, rv, hgt] of cfg.bumps) z += hgt * Math.exp(-(((u - bu) / ru) ** 2 + ((v - bv) / rv) ** 2));
    p.setZ(i, z);
  }
  geo.computeVertexNormals();
  const map = makeTex(imgs.face, { repeat: false }), alphaMap = imgs.alpha ? makeTex(imgs.alpha, { srgb: false, repeat: false }) : null;
  const front = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, alphaMap, alphaTest: 0.5, roughness: 0.78, metalness: 0, color: cfg.tint || '#ffffff', emissive: '#ffffff', emissiveMap: map, emissiveIntensity: cfg.self ?? 0 }));
  front.name = 'opponent_face_front'; front.castShadow = true; front.receiveShadow = true;
  const back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ alphaMap, alphaTest: 0.5, color: '#120e0c', roughness: 1, side: THREE.BackSide }));
  back.name = 'opponent_face_back';
  const inner = new THREE.Group(); inner.add(front, back); g.add(inner);
  g.userData.inner = inner;
  const L = new THREE.PointLight(cfg.light.color, cfg.light.intensity, cfg.light.range, 2); L.position.set(...cfg.light.at); L.name = 'opponent_face_light'; g.add(L);
  log('BUILD', { step: 'opponent_face', size_m: `${cfg.width}x${cfg.height}x${cfg.depth}`, verts: p.count, relief_bumps: cfg.bumps.length, alpha: imgs.alpha ? 'image' : 'none', tone: 'source tones, scars painted', self_light: cfg.self ?? 0 });
  return { group: g, ok: true, update(t) { inner.position.y = Math.sin(t * 0.9) * cfg.bob; inner.rotation.z = Math.sin(t * 0.53) * 0.02; } };
}
