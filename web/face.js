// VERSION: v1.15.0 — 2026-12-07 — opp_face_pant.jpg is now expressionless (closed mouth, no 'O' — user "가면 50%이하일 때 표정이상해 …");
//   the picture follows HP / shock only (dread no longer swaps to the pant picture) · collapse() for HP 0 (falls forward and fades)
// v1.14.0 — 2026-12-07 — two NEW pictures instead of warping the grin (user "가면 웃는 표정을 재사용하지말고 표정을 2개
//   각각 다시 만들고 헐떡거리는건 아래 위로 흔들리는 정도를 조절해(커졌다 작아졌다 하지말고)"): opp_face_pant.jpg (open gasping
//   mouth) and opp_face_pain.jpg (clenched teeth, knotted brow, squint) made by tools/build_opp_expr.py; the face shows calm / pant /
//   pain by swapping the picture (pain = HP ≤ 25 % or a shock, pant = HP ≤ 50 % or dread before a shock). The 'pant' morph and the
//   grin rows of 'dread'/'pain' are gone (they bent the smile); panting = a vertical heave only (no scale pulse) — FACE.pantMove
// v1.12.0 — 2026-12-07 — 'pant' expression (grin gone, mouth open, chin drops) + setHealth(frac): ≤50 % HP panting
//   (not smiling), ≤25 % pain face + hard fast panting · lookAt(point) / lookFront(): the face turns toward what it uses
// v1.11.0 — 2026-12-07 — lookAway(on): the face turns round (155°) while my 경보 스위치 rings, eased back after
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
//   and eye sockets + mouth pushed in (all positions in image u/v, so the relief follows the picture). The textured rounded back follows the existing front silhouette.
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
      // v1.14.0 grin rows removed — the mouth comes from the pant picture now
      [0.40, 0.31, 0.07, 0.05, 0.004, -0.022, 0], [0.62, 0.31, 0.07, 0.05, -0.004, -0.022, 0], // inner brows rise
      ['pull', 0.30, 0.42, 0.11, 0.08, -0.18, -0.22], ['pull', 0.72, 0.42, 0.11, 0.08, -0.18, -0.22],   // sockets widen
    ],
    pain: [
      ['pull', 0.30, 0.42, 0.12, 0.09, 0.15, 0.55], ['pull', 0.72, 0.42, 0.12, 0.09, 0.15, 0.55],     // eyes squeezed shut-ish
      [0.33, 0.30, 0.10, 0.05, 0.015, 0.03, -0.006], [0.69, 0.30, 0.10, 0.05, -0.015, 0.03, -0.006],   // brows crush down + in
      // v1.14.0 grimace / lip rows removed — the clenched mouth comes from the pain picture now
      [0.52, 0.52, 0.06, 0.05, 0, -0.015, 0.006],                                                    // nose wrinkles up
      [0.50, 0.95, 0.20, 0.08, 0, -0.02, 0],                                                          // chin pulls up
    ],
  },
  light: { color: '#e9e6e0', intensity: 0.9, range: 1.5, at: [0, -0.05, 0.55] },   // v1.8.0 neutral (was warm #c89a6a → ochre face)
  self: 0.05,   // v1.8.0 emissive = the picture × this (a touch, so the dark sockets stay dark)
  // v1.14.0 panting = the head heaves up and down on the breath (m / rad), no size change; hard = HP ≤ 25 %
  pantMove: { rate: 6.5, rateHard: 9.0, lift: 0.009, liftHard: 0.014, nod: 0.025, nodHard: 0.035 },
  tint: '#a6a6a6',   // v1.8.0 neutral grey multiplier: the room spot made the picture read near-white; this brings it to the source's mid grey
};

function faceDepth(cfg, u, v) {
  const nx = (u - 0.5) * 2, ny = (v - 0.52) * 2;
  const r2 = Math.min(1, nx * nx * 0.92 + ny * ny * 0.55);
  let z = cfg.depth * Math.sqrt(1 - r2) - cfg.depth * 0.35 * nx * nx;
  for (const [bu, bv, ru, rv, height] of cfg.bumps) {
    z += height * Math.exp(-(((u - bu) / ru) ** 2 + ((v - bv) / rv) ** 2));
  }
  return z;
}

// Extend a sample of the original mask over the back. Near the seam the texture
// borrows the same colour as the adjoining front edge, including its weathering.
function headTexture(face, edges, cfg) {
  const size = 256, source = document.createElement('canvas');
  source.width = source.height = size;
  const reader = source.getContext('2d');
  reader.drawImage(face, 0, 0, size, size);
  const pixels = reader.getImageData(0, 0, size, size).data;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d'), image = ctx.createImageData(size, size);
  const at = (u, v) => (Math.round(v * (size - 1)) * size + Math.round(u * (size - 1))) * 4;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = 2 * (x + 0.5) / size - 1, dy = 1 - 2 * (y + 0.5) / size;
    const radius = Math.min(1, Math.hypot(dx, dy));
    const segment = ((Math.atan2(dy, dx) / (2 * Math.PI) + 1) % 1) * edges.length;
    const start = Math.floor(segment), f = segment - start;
    const [ax, ay] = edges[start], [bx, by] = edges[(start + 1) % edges.length];
    const shoulder = at(0.5 + 0.93 * THREE.MathUtils.lerp(ax, bx, f) / cfg.width,
      0.5 - 0.93 * THREE.MathUtils.lerp(ay, by, f) / cfg.height);
    const grain = at(0.47 + dx * 0.14, 0.23 - dy * 0.09);
    const blend = THREE.MathUtils.smoothstep(radius, 0.78, 1);
    const offset = (y * size + x) * 4;
    for (let channel = 0; channel < 3; channel++) {
      image.data[offset + channel] = THREE.MathUtils.lerp(pixels[grain + channel] * 0.94, pixels[shoulder + channel], blend);
    }
    image.data[offset + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// Trace the existing mask silhouette so the front picture and the rounded back share the same edge.
function roundedHead(cfg, alpha, face) {
  let mask;
  const size = 256;
  if (alpha) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(alpha, 0, 0, size, size);
    mask = ctx.getImageData(0, 0, size, size).data;
  }
  const segments = 96, rings = 20, rearDepth = 0.17;
  const positions = [0, 0, -rearDepth], uv = [0.5, 0.5], indices = [];
  const edges = Array.from({ length: segments }, (_, i) => {
    const angle = i / segments * Math.PI * 2, x = Math.cos(angle), y = Math.sin(angle);
    let r = 0.46;
    if (mask) {
      for (let px = size / 2 - 1; px > 0; px--) {
        const u = Math.floor(size / 2 + x * px), v = Math.floor(size / 2 - y * px);
        if (mask[(v * size + u) * 4 + 1] >= 128) { r = (px + 0.3) / size; break; }
      }
    }
    const u = 0.5 + x * r, v = 0.5 - y * r;
    return [x * r * cfg.width, y * r * cfg.height, faceDepth(cfg, u, v) - 0.0015];
  });
  for (let ring = 1; ring <= rings; ring++) {
    const angle = ring / rings * Math.PI / 2, r = Math.sin(angle), bulge = Math.cos(angle);
    for (let i = 0; i < segments; i++) {
      const [x, y, z] = edges[i], theta = 2 * Math.PI * i / segments;
      positions.push(x * r, y * r, z * r * r - rearDepth * bulge);
      uv.push(0.5 + 0.5 * r * Math.cos(theta), 0.5 + 0.5 * r * Math.sin(theta));
    }
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments, row = 1 + (ring - 1) * segments;
      if (ring === 1) indices.push(0, row + j, row + i);
      else indices.push(row - segments + i, row + j, row + i,
        row - segments + i, row - segments + j, row + j);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return { geo, map: headTexture(face, edges, cfg) };
}

/** imgs: { face, alpha, pant, pain } (Image or null) → { group, ok } — v1.14.0 pant / pain = expression pictures (same size and outline) */
export function buildFloatingFace(imgs, makeTex, log, cfg = FACE) {
  const g = new THREE.Group(); g.name = 'opponent_face';
  if (!imgs.face) { log('BUILD', { step: 'opponent_face', result: 'image missing', file: 'assets/textures/opp_face.jpg', next: 'no opponent shown' }, 'WARNING'); return { group: g, ok: false }; }
  const geo = new THREE.PlaneGeometry(cfg.width, cfg.height, 56, 72), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    p.setZ(i, faceDepth(cfg, uv.getX(i), 1 - uv.getY(i)));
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
  // v1.14.0 expression pictures: calm = the grin, pant / pain = their own images (a missing one falls back to calm, logged)
  const pics = { calm: map, pant: imgs.pant ? makeTex(imgs.pant, { repeat: false }) : null, pain: imgs.pain ? makeTex(imgs.pain, { repeat: false }) : null };
  for (const k of ['pant', 'pain']) if (!pics[k]) { log('BUILD', { step: 'opponent_face_picture', picture: k, result: 'image missing', file: `assets/textures/opp_face_${k}.jpg`, next: 'calm picture used' }, 'WARNING'); pics[k] = map; }
  let picNow = 'calm';
  const front = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, alphaMap, alphaTest: 0.5, roughness: 0.78, metalness: 0, color: cfg.tint || '#ffffff', emissive: '#ffffff', emissiveMap: map, emissiveIntensity: cfg.self ?? 0 }));
  front.name = 'opponent_face_front'; front.castShadow = true; front.receiveShadow = true;
  const rear = roundedHead(cfg, imgs.alpha, imgs.face);
  const back = new THREE.Mesh(rear.geo, new THREE.MeshStandardMaterial({
    map: rear.map, bumpMap: rear.map, bumpScale: 0.00065, roughness: front.material.roughness,
    color: front.material.color, emissive: front.material.emissive, emissiveMap: rear.map, emissiveIntensity: Math.max(0.12, cfg.self ?? 0),
  }));
  back.name = 'opponent_face_back';
  back.castShadow = true;
  back.receiveShadow = true;
  const inner = new THREE.Group(); inner.add(front, back); g.add(inner);
  const want = Object.fromEntries(exprNames.map(n => [n, 0])), cur = { ...want }, idx = Object.fromEntries(exprNames.map((n, i) => [n, i]));
  front.morphTargetInfluences = exprNames.map(() => 0);
  const baseCol = front.material.color.clone(), painCol = new THREE.Color('#9a7c74');
  let lastT = null, twitchAt = 3, twitch = 0, tw = [0, 0], away = 0, awayWant = 0;
  let dead = 0, deadWant = 0;   // v1.15.0 collapse 0..1
  let vis = 1, visWant = 1, visRate = 0.5, visSet = -1;   // v1.15.0 fade in (the opening)
  let watchTarget = null;
  let hp = 1, look = [0, 0], lookWant = [0, 0];   // v1.12.0 health fraction · look yaw / pitch (rad, + = toward +x / down)   // v1.11.0 away: 0 = facing me · 1 = turned round (경보)
  g.userData.inner = inner;
  const L = new THREE.PointLight(cfg.light.color, cfg.light.intensity, cfg.light.range, 2); L.position.set(...cfg.light.at); L.name = 'opponent_face_light'; g.add(L);
  log('BUILD', { step: 'opponent_face', size_m: `${cfg.width}x${cfg.height}x${cfg.depth}`, verts: p.count, relief_bumps: cfg.bumps.length, alpha: imgs.alpha ? 'image' : 'none', tone: 'source tones, scars painted', self_light: cfg.self ?? 0 });
  log('BUILD', { step: 'opponent_face_expressions', pictures: 'calm/pant/pain', targets: exprNames.join('/'), idle: Object.entries(cfg.idle || {}).map(([k, v]) => k + '=' + v).join(' ') });
  return { group: g, ok: true,
    /** v1.9.0 expression targets 0..1 (eased toward in update): { dread, pain }; `rate` = per second */
    setExpr(o, rate = 4) { for (const k in o) if (k in want) want[k] = THREE.MathUtils.clamp(o[k], 0, 1); g.userData.exprRate = rate;
      log('FACE', { step: 'expression', ...Object.fromEntries(Object.entries(want).map(([k, v]) => [k, +v.toFixed(2)])), rate }); },
    /** v1.11.0 경보 스위치: the face turns round to look behind (true) and comes back (false), eased ~0.6 s */
    lookAway(on) { awayWant = on ? 1 : 0; log('FACE', { step: 'look_away', on: !!on, turn_deg: on ? 155 : 0 }); },
    get away() { return away; },
    /** v1.12.0 health 0..1 → >50 % calm · ≤50 % panting (no grin) · ≤25 % pain face + hard, fast panting */
    setHealth(f) { const was = hp > 0.5 ? 'calm' : hp > 0.25 ? 'panting' : 'pain_panting'; hp = THREE.MathUtils.clamp(f, 0, 1);
      const now = hp > 0.5 ? 'calm' : hp > 0.25 ? 'panting' : 'pain_panting'; if (now !== was) log('FACE', { step: 'health_face', hp: +hp.toFixed(2), face: now }); },
    get healthFace() { return hp > 0.5 ? 'calm' : hp > 0.25 ? 'panting' : 'pain_panting'; },
    /** v1.12.0 turn toward a world point (an item it uses, an object it picks up) / back to me */
    lookAt(p) {
      const lp = g.worldToLocal(p.clone()), h = Math.hypot(lp.x, lp.z) || 1e-3;
      lookWant = [THREE.MathUtils.clamp(Math.atan2(lp.x, lp.z), -0.5, 0.5), THREE.MathUtils.clamp(Math.atan2(-lp.y, h), -0.3, 0.3)];
      log('FACE', { step: 'look_at', yaw: +lookWant[0].toFixed(2), pitch: +lookWant[1].toFixed(2) }, 'DEBUG');
    },
    watch(p) { watchTarget = p.clone(); },
    look(yaw, pitch) { lookWant = [yaw, pitch]; },
    lookFront() { watchTarget = null; lookWant = [0, 0]; },
    get lookNow() { return look.slice(); },
    get expr() { return { ...cur }; },
    /** v1.15.0 HP 0 (user "상대,나 생명력 다되면 쓰러지는 연출"): the face sags, tips forward and drops below the table edge while it
     *  darkens (≈ 2.2 s); revive() puts it back for a new match */
    collapse() { if (deadWant) return; deadWant = 1; log('FACE', { step: 'collapse', seconds: 2.2, motion: 'head bows → falls below the table → hidden' }); },
    revive() { deadWant = 0; dead = 0; inner.visible = true; L.intensity = cfg.light.intensity; log('FACE', { step: 'revive' }); },
    get dead() { return dead; },
    /** v1.15.0 the opening: hide() = not there yet · appear(sec) = fades in from nothing (opacity + its light) */
    hide() { vis = 0; visWant = 0; log('FACE', { step: 'hidden', why: 'opening (appears later)' }); },
    appear(sec = 2.4) { visWant = 1; visRate = 1 / Math.max(0.1, sec); log('FACE', { step: 'appear', seconds: sec }); },
    get shown() { return vis; },
    /** v1.14.0 the picture on the face now: calm | pant | pain */
    get picture() { return picNow; },
    update(t) {
      const dt = lastT === null ? 0 : Math.min(0.1, Math.max(0, t - lastT)); lastT = t;
      const I = cfg.idle || {}, rate = g.userData.exprRate || 4;
      // v1.14.0 health / shock → picture: pain (HP ≤ 25 % or a shock) · pant (HP ≤ 50 % or dread) · calm; panting = vertical heave
      const PM = cfg.pantMove, panting = hp <= 0.5, hard = hp <= 0.25, bw = hard ? PM.rateHard : PM.rate;
      const breath = 0.5 + 0.5 * Math.sin(t * bw), gasp = breath * breath * (3 - 2 * breath);   // eased: a quick lift, a slower fall
      const extra = { pain: hard ? 0.3 : 0 };
      for (const k of exprNames) { cur[k] += THREE.MathUtils.clamp(want[k] - cur[k], -rate * dt, rate * dt); front.morphTargetInfluences[idx[k]] = Math.max(cur[k], extra[k] || 0); }
      // v1.15.0 the picture follows HP and the shock only: ≤ 25 % or a shock → pain · ≤ 50 % → pant (expressionless) · else calm
      const pic = (hard || (cur.pain || 0) > 0.35) ? 'pain' : panting ? 'pant' : 'calm';
      if (pic !== picNow) { const was = picNow; picNow = pic; front.material.map = front.material.emissiveMap = pics[pic]; front.material.needsUpdate = true;
        log('FACE', { step: 'picture', from: was, to: pic, hp: +hp.toFixed(2), shock: +(cur.pain || 0).toFixed(2), dread: +(cur.dread || 0).toFixed(2) }); }
      let gaze = lookWant;
      if (watchTarget) {
        const p = g.worldToLocal(watchTarget.clone());
        gaze = [Math.atan2(p.x, p.z), THREE.MathUtils.clamp(Math.atan2(-p.y, Math.hypot(p.x, p.z)), -0.9, 0.9)];
      }
      for (let i = 0; i < 2; i++) look[i] += THREE.MathUtils.clamp(gaze[i] - look[i], -2.4 * dt, 2.4 * dt);
      // idle life: breathing (scale), slow drifting head turn / nod / tilt, and now and then a small twitch
      if (t >= twitchAt) { twitch = 1; tw = [(Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2]; twitchAt = t + 3 + Math.random() * 5; }
      twitch = Math.max(0, twitch - dt * 5);
      const tk = twitch * twitch * (I.twitch || 0), pain = Math.max(cur.pain || 0, extra.pain);
      // v1.14.0 no scale pulse at all (user "커졌다 작아졌다 하지말고"); calm breathing = a tiny lift, panting = PM.lift / liftHard
      const lift = panting ? (gasp - 0.5) * 2 * (hard ? PM.liftHard : PM.lift) : Math.sin(t * 1.6) * (I.breathe || 0) * 0.25;
      inner.scale.set(1, 1, 1);
      inner.position.y = Math.sin(t * 0.9) * cfg.bob + lift;
      away += THREE.MathUtils.clamp(awayWant - away, -1.8 * dt, 1.8 * dt); const aw = away * away * (3 - 2 * away);
      inner.rotation.y = Math.sin(t * 0.31) * (I.yaw || 0) + Math.sin(t * 0.83) * (I.yaw || 0) * 0.3 + tw[0] * tk + aw * 2.7 + look[0];   // + the turn round + v1.12.0 look
      inner.rotation.x = Math.sin(t * 0.47 + 1) * (I.pitch || 0) + tw[1] * tk * 0.6 - (cur.dread || 0) * 0.08 + look[1] + (panting ? -(gasp - 0.5) * (hard ? PM.nodHard : PM.nod) : 0);   // v1.14.0 the chin lifts on the in-breath · dread: the chin drops a little · look pitch · the head heaves
      inner.rotation.z = Math.sin(t * 0.53) * (I.roll || 0) + (Math.random() - 0.5) * 0.06 * pain;            // pain: a shiver on top of the head jolt
      front.material.color.copy(baseCol).lerp(painCol, pain * 0.6);
      // The chin drops first. The whole head then falls straight below the table.
      if (deadWant) {
        dead = Math.min(1, dead + dt / 2.2);
        const bow = Math.min(1, dead / 0.32);
        const fall = Math.max(0, (dead - 0.32) / 0.68);
        inner.position.y -= 0.06 * bow + 0.94 * fall * fall;
        inner.position.z = 0.08 * bow;
        inner.rotation.x += 0.8 * bow + 0.25 * fall;
        inner.rotation.z *= 1 - bow;
        inner.rotation.y *= 1 - bow;
        front.material.color.multiplyScalar(1 - 0.75 * fall);
        L.intensity = cfg.light.intensity * (1 - fall);
        inner.visible = dead < 1;
      } else inner.position.z = 0;
      back.material.color.copy(front.material.color);
      // v1.15.0 fade: opacity with the outline cut kept at the same edge (alphaTest scales with the opacity), light follows
      if (vis !== visWant) vis = THREE.MathUtils.clamp(vis + Math.sign(visWant - vis) * visRate * dt, 0, 1);
      if (vis !== visSet) { visSet = vis; const op = vis * vis * (3 - 2 * vis);
        for (const mm of [front, back]) { mm.material.transparent = op < 1; mm.material.opacity = op; mm.material.alphaTest = mm === front ? Math.max(0.002, 0.5 * op) : 0; mm.material.needsUpdate = true; mm.visible = op > 0.003; }
        if (!dead) L.intensity = cfg.light.intensity * op; }
    } };
}
