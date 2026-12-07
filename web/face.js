// VERSION: v1.11.0 — 2026-12-07 — lookAway(on): the face turns round (155°) while my 경보 스위치 rings, eased back after
// v1.9.0 — 2026-12-06 — idle life (breathing, slow head turn/tilt, an occasional small twitch) + two expressions as morph
//   targets that warp the picture itself: 'dread' (grin corners sag, inner brows rise, sockets widen) and 'pain' (sockets squeeze,
//   brows drop, the grin stretches into a grimace, the nose wrinkles) — play.js sets them through setExpr() around a shock
//   (user "가면 평소 움직임도 살짝넣어 전기충격 시 모자 내려오기 전 가면 표정이 안좋아지고 충격받으면 고통스러워하는 표정 잠깐 나오고")
// v1.8.0 — 2026-12-06 — the user's picture with its own tones/contrast (no sallow tint), sharper, finer grain; bigger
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
  // v1.9.0 idle: breathing scale, slow yaw/pitch/roll drift (rad), twitch every few seconds
  idle: { breathe: 0.012, yaw: 0.06, pitch: 0.035, roll: 0.03, twitch: 0.05 },
  // v1.9.0 expressions — warps in picture space: [u, v, radius u, radius v, du, dv, dz(m)]; du/dv in picture fractions
  //   'pull' rows squeeze toward (u, v) by a fraction instead: ['pull', u, v, ru, rv, kx, ky]
  expr: {
    dread: [
      [0.22, 0.60, 0.09, 0.07, 0.012, 0.035, 0], [0.80, 0.60, 0.09, 0.07, -0.012, 0.035, 0],   // grin corners sag
      [0.50, 0.70, 0.18, 0.05, 0, 0.012, 0],                                                   // the grin flattens
      [0.40, 0.31, 0.07, 0.05, 0.004, -0.022, 0], [0.62, 0.31, 0.07, 0.05, -0.004, -0.022, 0], // inner brows rise
      ['pull', 0.30, 0.42, 0.11, 0.08, -0.18, -0.22], ['pull', 0.72, 0.42, 0.11, 0.08, -0.18, -0.22],   // sockets widen
    ],
    pain: [
      ['pull', 0.30, 0.42, 0.12, 0.09, 0.15, 0.55], ['pull', 0.72, 0.42, 0.12, 0.09, 0.15, 0.55],     // eyes squeezed shut-ish
      [0.33, 0.30, 0.10, 0.05, 0.015, 0.03, -0.006], [0.69, 0.30, 0.10, 0.05, -0.015, 0.03, -0.006],   // brows crush down + in
      [0.21, 0.60, 0.08, 0.07, -0.03, 0.02, 0], [0.81, 0.60, 0.08, 0.07, 0.03, 0.02, 0],             // grimace: corners stretched out
      [0.50, 0.66, 0.16, 0.04, 0, -0.018, 0.004], [0.50, 0.80, 0.18, 0.05, 0, 0.022, 0],             // lips part (upper up, lower down)
      [0.52, 0.52, 0.06, 0.05, 0, -0.015, 0.006],                                                    // nose wrinkles up
      [0.50, 0.95, 0.20, 0.08, 0, -0.02, 0],                                                          // chin pulls up
    ],
  },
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
  // v1.9.0 expression morph targets (relative): each vertex moves in picture space (u, v) → plane x / y, plus z
  geo.morphAttributes.position = []; geo.morphTargetsRelative = true;
  const exprNames = Object.keys(cfg.expr || {});
  for (const nm of exprNames) {
    const d = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i), v = 1 - uv.getY(i); let du = 0, dv = 0, dz = 0;
      for (const r of cfg.expr[nm]) {
        if (r[0] === 'pull') { const [, cu, cv, ru, rv, kx, ky] = r, w = Math.exp(-(((u - cu) / ru) ** 2 + ((v - cv) / rv) ** 2)); du += (cu - u) * kx * w; dv += (cv - v) * ky * w; }
        else { const [cu, cv, ru, rv, mu, mv, mz] = r, w = Math.exp(-(((u - cu) / ru) ** 2 + ((v - cv) / rv) ** 2)); du += mu * w; dv += mv * w; dz += mz * w; }
      }
      d[i * 3] = du * cfg.width; d[i * 3 + 1] = -dv * cfg.height; d[i * 3 + 2] = dz;
    }
    const a = new THREE.BufferAttribute(d, 3); a.name = nm; geo.morphAttributes.position.push(a);
  }
  const map = makeTex(imgs.face, { repeat: false }), alphaMap = imgs.alpha ? makeTex(imgs.alpha, { srgb: false, repeat: false }) : null;
  const front = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, alphaMap, alphaTest: 0.5, roughness: 0.78, metalness: 0, color: cfg.tint || '#ffffff', emissive: '#ffffff', emissiveMap: map, emissiveIntensity: cfg.self ?? 0 }));
  front.name = 'opponent_face_front'; front.castShadow = true; front.receiveShadow = true;
  const back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ alphaMap, alphaTest: 0.5, color: '#120e0c', roughness: 1, side: THREE.BackSide }));
  back.name = 'opponent_face_back';
  const inner = new THREE.Group(); inner.add(front, back); g.add(inner);
  const want = Object.fromEntries(exprNames.map(n => [n, 0])), cur = { ...want }, idx = Object.fromEntries(exprNames.map((n, i) => [n, i]));
  for (const mm of [front, back]) mm.morphTargetInfluences = exprNames.map(() => 0);
  const baseCol = front.material.color.clone(), painCol = new THREE.Color('#9a7c74');
  let lastT = null, twitchAt = 3, twitch = 0, tw = [0, 0], away = 0, awayWant = 0;   // v1.11.0 away: 0 = facing me · 1 = turned round (경보)
  g.userData.inner = inner;
  const L = new THREE.PointLight(cfg.light.color, cfg.light.intensity, cfg.light.range, 2); L.position.set(...cfg.light.at); L.name = 'opponent_face_light'; g.add(L);
  log('BUILD', { step: 'opponent_face', size_m: `${cfg.width}x${cfg.height}x${cfg.depth}`, verts: p.count, relief_bumps: cfg.bumps.length, alpha: imgs.alpha ? 'image' : 'none', tone: 'source tones, scars painted', self_light: cfg.self ?? 0 });
  log('BUILD', { step: 'opponent_face_expressions', targets: exprNames.join('/'), idle: Object.entries(cfg.idle || {}).map(([k, v]) => k + '=' + v).join(' ') });
  return { group: g, ok: true,
    /** v1.9.0 expression targets 0..1 (eased toward in update): { dread, pain }; `rate` = per second */
    setExpr(o, rate = 4) { for (const k in o) if (k in want) want[k] = THREE.MathUtils.clamp(o[k], 0, 1); g.userData.exprRate = rate;
      log('FACE', { step: 'expression', ...Object.fromEntries(Object.entries(want).map(([k, v]) => [k, +v.toFixed(2)])), rate }); },
    /** v1.11.0 경보 스위치: the face turns round to look behind (true) and comes back (false), eased ~0.6 s */
    lookAway(on) { awayWant = on ? 1 : 0; log('FACE', { step: 'look_away', on: !!on, turn_deg: on ? 155 : 0 }); },
    get away() { return away; },
    get expr() { return { ...cur }; },
    update(t) {
      const dt = lastT === null ? 0 : Math.min(0.1, Math.max(0, t - lastT)); lastT = t;
      const I = cfg.idle || {}, rate = g.userData.exprRate || 4;
      for (const k of exprNames) { cur[k] += THREE.MathUtils.clamp(want[k] - cur[k], -rate * dt, rate * dt); front.morphTargetInfluences[idx[k]] = back.morphTargetInfluences[idx[k]] = cur[k]; }
      // idle life: breathing (scale), slow drifting head turn / nod / tilt, and now and then a small twitch
      if (t >= twitchAt) { twitch = 1; tw = [(Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2]; twitchAt = t + 3 + Math.random() * 5; }
      twitch = Math.max(0, twitch - dt * 5);
      const br = 1 + Math.sin(t * 1.6) * (I.breathe || 0), tk = twitch * twitch * (I.twitch || 0), pain = cur.pain || 0;
      inner.scale.set(br, br, 1 + (br - 1) * 2);
      inner.position.y = Math.sin(t * 0.9) * cfg.bob;
      away += THREE.MathUtils.clamp(awayWant - away, -1.8 * dt, 1.8 * dt); const aw = away * away * (3 - 2 * away);
      inner.rotation.y = Math.sin(t * 0.31) * (I.yaw || 0) + Math.sin(t * 0.83) * (I.yaw || 0) * 0.3 + tw[0] * tk + aw * 2.7;   // + the turn round
      inner.rotation.x = Math.sin(t * 0.47 + 1) * (I.pitch || 0) + tw[1] * tk * 0.6 - (cur.dread || 0) * 0.08;   // dread: the chin drops a little
      inner.rotation.z = Math.sin(t * 0.53) * (I.roll || 0) + (Math.random() - 0.5) * 0.06 * pain;            // pain: a shiver on top of the head jolt
      front.material.color.copy(baseCol).lerp(painCol, pain * 0.6);
    } };
}
