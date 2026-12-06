// VERSION: v1.5.0 — 2026-12-06 — finger poses + hand orientation (shared makeHandControl): the opponent's hands can grip, point
//   and turn like mine (user "1번으로 하자 기본 작업부터 해")
// v1.4.0 — 2026-12-06 — live arms (hands no longer slide with the breathing), pain under the taser, hand targets for item scenes
// v1.3.0 — 2026-12-06 — mask: fitted to the skin (beard hidden under it, chin overhang trimmed), brow tops follow the eye hole (no stitch
//   streaks); strap laid on the scalp by raycasts (user "가면 턱 아래 뜬 거랑 끈도 다듬어")
// v1.2.0 — 2026-12-06 — the opponent = the user's rigged prisoner model, seated in the opponent chair, scaled up,
//   wearing a WHITE mask with BLACK features fitted to its face (attached to the head bone), scars + grime painted on.
// User (2026-12-06): "prisoner 모델 올렸으니 교체하고 의자에 앉아 그리고 상대 크기가 너무 작아 크기도 적당하게 조절해 그리고 가면을
//   하얀색으로 하고 이목구비는 모두 검은색으로 해 얼굴에 딱 씌우고 … 너무 깨끗하니까 수감자 느낌나게 흉터 같은 요소도 추가할 수
//   있으면 추가해"
// v1.1.0 — 2026-12-06 — (replaced) the unrigged undead convict standing in front of the chair, mask from images 62–66.
//
// * Model: assets/models/opponent_prisoner.glb = Sketchfab "Prisoner 3" by pierson3972, CC BY 4.0
//   (https://sketchfab.com/3d-models/prisoner-3-143c832d9736475cbaceb5c52646b794) — textures re-encoded for the web (JPEG/PNG,
//   ≤ 1024 px), mesh/rig unchanged. Character Creator rig (CC_Base_*), A-pose, faces +Z, 1.85 m.
// * Pose (rig.js, once at load, world space): legs bent onto the seat, back leaning toward the table, forearms on the table edge
//   (two-bone IK to fixed hand spots clear of the card rack), head turned to look at the player's eye.
// * Size: real × 1.3 (the room is built big — the player eye is 1.33 m above the table); the chair moves 0.2 m toward the table so
//   the arms reach it. Both numbers are in OPPONENT and logged.
// * Mask (images 62 shape/holes, 63 height, 66 pores; 64 inside; 65 strap): coloured in code — white with the 62 cracks/stitches
//   faintly kept, every feature hole (eyes, nostrils, mouth, stitch gaps) filled solid black and slightly sunk; sized from the
//   distance between the eyes, the eye holes over the eyes, conformed to the posed face, then parented to the head bone.
// * Scars/grime: painted into the model's own skin / jumpsuit textures by projecting 3-D scar paths (bind-pose cm) onto the mesh.
// Research/educational build.
import * as THREE from 'three';
import { aim, twoBoneIK, setWorldQuat, frameRotation, wpos, wquat, bonesOf, LiveArm } from './rig.js';
import { makeHandControl } from './hands.js';

export const OPPONENT = {
  file: 'opponent_prisoner',
  credit: '"Prisoner 3" by pierson3972 (Sketchfab), CC BY 4.0 — posed, masked, scarred',
  realHeight: 1.85,            // m, the model as built
  scale: 1.3,                  // × real size — user: "상대 크기가 너무 작아"
  chairShift: 0.2,             // m toward the table (+z): chair front −1.63 → −1.43 (table edge −1.35)
  pelvisZ: -1.66,              // pelvis over the front half of the shifted seat (seat z −2.11 … −1.43)
  seatTop: 0.57,               // room GLB opponent_chair_seat top
  hands: { L: [0.30, 0.895, -1.20], R: [-0.30, 0.895, -1.20] },   // wrists — model's left = +x (it faces +z)
  lookAt: [0, 2.0, 2.17],      // a little under the player's eye
  // mask: holes measured on 63 (u from left, v from top): eyes at u 0.258 / 0.703, v 0.47 → eye span 0.445 of the width
  mask: { eyeU: 0.4805, eyeV: 0.47, eyeSpan: 0.445, depth: 0.05, clear: 0.004, relief: 0.3,
    chinFrom: 0.62, chinGap: 0.02, strapAbove: 0.03 },
};
export const MASK_IMAGES = { front: 'mask_front', height: 'mask_height', inside: 'mask_inside', twine: 'mask_twine', surface: 'mask_surface' };

const BONES = {
  hip: /^CC_Base_Hip/, pelvis: /^CC_Base_Pelvis/, waist: /^CC_Base_Waist/, spine1: /^CC_Base_Spine01/, spine2: /^CC_Base_Spine02/,
  neck1: /^CC_Base_NeckTwist01/, neck2: /^CC_Base_NeckTwist02/, head: /^CC_Base_Head_/, eyeL: /^CC_Base_L_Eye/, eyeR: /^CC_Base_R_Eye/,
  thighL: /^CC_Base_L_Thigh_/, calfL: /^CC_Base_L_Calf_/, footL: /^CC_Base_L_Foot_/, toeL: /^CC_Base_L_ToeBase_/,
  thighR: /^CC_Base_R_Thigh_/, calfR: /^CC_Base_R_Calf_/, footR: /^CC_Base_R_Foot_/, toeR: /^CC_Base_R_ToeBase_/,
  clavL: /^CC_Base_L_Clavicle/, armL: /^CC_Base_L_Upperarm_/, foreL: /^CC_Base_L_Forearm_/, handL: /^CC_Base_L_Hand_/,
  clavR: /^CC_Base_R_Clavicle/, armR: /^CC_Base_R_Upperarm_/, foreR: /^CC_Base_R_Forearm_/, handR: /^CC_Base_R_Hand_/,
  midL: /^CC_Base_L_Mid1_/, indexL: /^CC_Base_L_Index1_/, pinkyL: /^CC_Base_L_Pinky1_/,
  midR: /^CC_Base_R_Mid1_/, indexR: /^CC_Base_R_Index1_/, pinkyR: /^CC_Base_R_Pinky1_/,
};
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ───────────────────────── pose ─────────────────────────
/** scale + seat the model; returns { group, bones } or null */
export function poseOpponent(model, log, cfg = OPPONENT) {
  if (!model) return null;
  const g = new THREE.Group(); g.name = 'opponent_person'; g.add(model);
  model.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(model), h0 = bb.max.y - bb.min.y;
  const s = cfg.realHeight * cfg.scale / h0; g.scale.setScalar(s); g.updateMatrixWorld(true);
  const b = bonesOf(model, BONES), missing = Object.keys(BONES).filter(k => !b[k]);
  if (missing.length) { log('BUILD', { step: 'opponent_pose', result: 'bones missing', missing: missing.join(','), next: 'shown in its own pose' }, 'WARNING'); }
  const headQ0 = b.head ? wquat(b.head) : null; if (b.head) b.head.userData.q0inv = headQ0.clone().invert();
  if (!missing.length) {
    // back: lean toward the table (shortest-arc aims keep the model's own twist)
    aim(b.waist, b.spine1, V(0, 1, 0.22)); aim(b.spine1, b.spine2, V(0, 1, 0.42)); aim(b.spine2, b.neck1, V(0, 1, 0.55));
    aim(b.neck1, b.neck2, V(0, 1, 0.25)); aim(b.neck2, b.head, V(0, 1, 0.05));
    // legs: thighs forward along the seat, shins down, feet flat
    for (const [side, sx] of [['L', 1], ['R', -1]]) {
      aim(b['thigh' + side], b['calf' + side], V(0.1 * sx, -0.08, 1));
      aim(b['calf' + side], b['foot' + side], V(0.04 * sx, -1, 0.1));
      aim(b['foot' + side], b['toe' + side], V(0.05 * sx, -0.3, 1));
    }
  }
  // sit: pelvis onto the seat (hip joints ~ 9 cm above the cushion at real size)
  const pelvis = wpos(b.pelvis || model);
  g.position.set(-pelvis.x, cfg.seatTop + 0.09 * cfg.scale - pelvis.y, cfg.pelvisZ - pelvis.z); g.updateMatrixWorld(true);
  const reach = {};
  if (!missing.length) {
    for (const [side, sx] of [['L', 1], ['R', -1]]) {
      aim(b['clav' + side], b['arm' + side], V(sx, -0.05, 0.3));
      const sh = wpos(b['arm' + side]), tgt = V(...cfg.hands[side]);
      reach[side] = +twoBoneIK(b['arm' + side], b['fore' + side], b['hand' + side], tgt, sh.clone().add(V(0.45 * sx, -0.35, -0.25))).toFixed(2);
      // hand flat on the table, fingers toward the player and a little inward, thumb side toward the middle
      const W = wpos(b['hand' + side]), f0 = wpos(b['mid' + side]).sub(W), l0 = wpos(b['index' + side]).sub(wpos(b['pinky' + side]));
      const R = frameRotation(f0, l0, V(-0.3 * sx, -0.12, 1), V(-sx, 0, 0));
      setWorldQuat(b['hand' + side], R.multiply(wquat(b['hand' + side])));
    }
    // head: face the player (the bind head faces +z, upright)
    const hp = wpos(b.head), dc = V(...cfg.lookAt).sub(hp).normalize();
    const look = frameRotation(V(0, 0, 1), V(1, 0, 0), dc, new THREE.Vector3().crossVectors(V(0, 1, 0), dc));
    setWorldQuat(b.head, look.multiply(headQ0.clone()));
  }
  model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
  g.updateMatrixWorld(true);
  log('BUILD', { step: 'opponent_pose', scale: +s.toFixed(4), height_m: +(cfg.realHeight * cfg.scale).toFixed(2), pelvis: wpos(b.pelvis || model).toArray().map(v => +v.toFixed(2)).join(','),
    hand_reach_L: reach.L ?? '-', hand_reach_R: reach.R ?? '-', head: b.head ? wpos(b.head).toArray().map(v => +v.toFixed(2)).join(',') : '-' });
  return { group: g, bones: b, ok: !missing.length };
}

/** v1.4.0 the seated prisoner, live: breathing (spine) + head sway, arms re-solved every frame so the hands stay where their
 *  targets are (user 2026-12-06 "상대랑 내 손이 이상하게 움직이는 거 다시 확인해봐": v1.2.0 breathed the spine under arms posed once,
 *  so the hands slid across the felt with every breath). Also: pain (테이저건 hit + the 3-turn effect) and hand targets that
 *  play.js moves (polygraph hand rest, reaching for an item). */
export function makeOppActor(bones, log, cfg = OPPONENT, grips = null) {
  if (!bones.spine2 || !bones.head || !bones.armL) return null;
  const s0 = bones.spine2.quaternion.clone(), h0 = bones.head.quaternion.clone(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const arms = {};
  for (const [side, sx] of [['L', 1], ['R', -1]]) arms[side] = new LiveArm({ a: bones['arm' + side], b: bones['fore' + side], c: bones['hand' + side], poleOff: V(0.45 * sx, -0.35, -0.25), name: 'opp_' + side });
  const st = { pain: 0, jolt: 0, drift: 0, frames: 0 };
  const rest = { L: arms.L.rest.clone(), R: arms.R.rest.clone() };
  const NAME = { thumb: 'Thumb', index: 'Index', middle: 'Mid', ring: 'Ring', pinky: 'Pinky' };
  const chainsOf = (side) => { const all = []; bones['hand' + side].traverse(o => { if (o.isBone) all.push(o); });
    return Object.fromEntries(Object.entries(NAME).map(([f, n]) => [f, [1, 2, 3].map(i => all.find(o => new RegExp(`^CC_Base_${side}_${n}${i}_`).test(o.name))).filter(Boolean)])); };
  let ctl = null; try { ctl = makeHandControl(arms, chainsOf, grips, log, 'opp', { thumbRoot: +1 }); } catch (e) { log('OPPONENT', { step: 'hand_control', result: 'failed', error: e.message, next: 'hands keep the rest pose' }, 'WARNING'); }
  const actor = {
    arms, rest, ctl, setHand: ctl ? ctl.setHand : () => Promise.resolve(), gripOffset: ctl ? ctl.gripOffset : () => new THREE.Vector3(),
    /** 0 = calm · 1 = hurting (taser effect running); jolt = a short violent spasm (the shot) */
    setPain(v) { if (v !== st.pain) log('OPPONENT', { step: 'pain', level: v }); st.pain = v; },
    jolt(sec = 1.1) { st.jolt = Math.max(st.jolt, sec); log('OPPONENT', { step: 'taser_jolt', seconds: sec }); },
    get pain() { return st.pain; },
    update(t, dt = 0.016) {
      st.jolt = Math.max(0, st.jolt - dt);
      const p = Math.max(st.pain * 0.45, Math.min(1, st.jolt * 1.6)), tr = (f, a) => Math.sin(t * f) * a * p;
      // breathing (faster + shallow while hurting) and a hunched back under pain
      bones.spine2.quaternion.copy(s0).multiply(q.setFromEuler(e.set(Math.sin(t * (1.1 + p * 3)) * 0.012 + p * 0.12 + tr(37, 0.02), tr(29, 0.025), tr(41, 0.02))));
      bones.head.quaternion.copy(h0).multiply(q.setFromEuler(e.set(Math.sin(t * 0.37) * 0.02 * (1 - p) + p * 0.35 + tr(31, 0.05), Math.sin(t * 0.23) * 0.035 * (1 - p) + tr(23, 0.08), tr(43, 0.05))));
      bones.spine2.updateWorldMatrix(true, true);
      if (ctl) ctl.pre(dt);
      for (const side of ['L', 'R']) {
        const a = arms[side], k = Math.sin(t * 47 + (side === 'L' ? 0 : 1.7)) * 0.006 * p;   // hands quiver while hurting
        const tgt = a.target, keep = tgt.clone(); tgt.x += k; tgt.y += Math.abs(k) * 0.5; a.solve(); tgt.copy(keep);
      }
      if (ctl) ctl.post(dt);
      // drift check (planted hands must not move while only breathing): logged once per ~10 s at DEBUG
      if (++st.frames % 600 === 0) log('OPPONENT', { step: 'hand_drift_mm', L: +(wpos(bones.handL).distanceTo(arms.L.target) * 1000).toFixed(1), R: +(wpos(bones.handR).distanceTo(arms.R.target) * 1000).toFixed(1), pain: st.pain }, 'DEBUG');
    },
  };
  log('OPPONENT', { step: 'live_arms', solve: 'every frame after breathing', reach_L: +arms.L.need().toFixed(2), reach_R: +arms.R.need().toFixed(2) });
  return actor;
}
/** (v1.2.0, kept for old callers) breathing + head sway only — v1.4.0 uses makeOppActor */
export function makeIdle(bones) {
  if (!bones.spine2 || !bones.head) return () => {};
  const s0 = bones.spine2.quaternion.clone(), h0 = bones.head.quaternion.clone(), q = new THREE.Quaternion(), e = new THREE.Euler();
  return (t) => {
    bones.spine2.quaternion.copy(s0).multiply(q.setFromEuler(e.set(Math.sin(t * 1.1) * 0.012, 0, 0)));
    bones.head.quaternion.copy(h0).multiply(q.setFromEuler(e.set(Math.sin(t * 0.37) * 0.02, Math.sin(t * 0.23) * 0.035, 0)));
  };
}

// ───────────────────────── mask ─────────────────────────
function imageData(img, w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, blur = 0) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
  if (blur) x.filter = `blur(${blur}px)`; x.drawImage(img, 0, 0, w, h); return { c, x, d: x.getImageData(0, 0, w, h).data, w, h };
}
const sampler = (D) => (u, v) => { const fx = u * (D.w - 1), fy = (1 - v) * (D.h - 1), x0 = Math.max(0, Math.min(D.w - 2, Math.floor(fx))), y0 = Math.max(0, Math.min(D.h - 2, Math.floor(fy))),
  tx = fx - x0, ty = fy - y0, at = (x, y) => D.d[(y * D.w + x) * 4] / 255;
  return (at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty) + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty; };

/** white mask texture: outside (black in 63, reached from the border) = transparent; other black in 63 = solid black feature */
function maskColour(front, height) {
  const H = imageData(height), F = imageData(front, H.w, H.h), n = H.w * H.h;
  const kind = new Uint8Array(n);            // 0 solid, 1 outside, 2 feature
  for (let i = 0; i < n; i++) if (H.d[i * 4] <= 10) kind[i] = 2;
  const st = new Int32Array(n); let sp = 0;   // flood the border-connected black → outside
  const push = (i) => { if (kind[i] === 2) { kind[i] = 1; st[sp++] = i; } };
  for (let x = 0; x < H.w; x++) { push(x); push((H.h - 1) * H.w + x); } for (let y = 0; y < H.h; y++) { push(y * H.w); push(y * H.w + H.w - 1); }
  while (sp) { const i = st[--sp], x = i % H.w, y = (i / H.w) | 0; if (x > 0) push(i - 1); if (x < H.w - 1) push(i + 1); if (y > 0) push(i - H.w); if (y < H.h - 1) push(i + H.w); }
  // v1.2.0 "이목구비는 모두 검은색": eyes and mouth are already black holes; paint the brows (an arc just above each eye hole)
  // and the nose (highest part of 63 between the eyes and the mouth) black too — colour only, the relief stays (kind 3)
  { const cols = new Int32Array(H.w).fill(-1), span = new Int32Array(H.w), yA = Math.round(H.h * 0.35), yB = Math.round(H.h * 0.56); let mouthTop = H.h, eyeBottom = 0;
    for (let y = 0; y < H.h; y++) for (let x = 0; x < H.w; x++) { if (kind[y * H.w + x] !== 2) continue;
      if (y > yA && y < yB) span[x]++; }
    // top of the eye hole per column = start of the first run ≥ 2 % of the height (a stitch dot above the eye is not it)
    for (let x = 0; x < H.w; x++) { let run = 0; for (let y = yA + 1; y < yB; y++) { if (kind[y * H.w + x] === 2) { if (++run >= H.h * 0.02) { cols[x] = y - run + 1; break; } } else run = 0; } }
    for (let x = 0; x < H.w; x++) if (span[x] >= H.h * 0.03 && cols[x] >= 0) eyeBottom = Math.max(eyeBottom, cols[x] + span[x]);
    for (let y = Math.round(eyeBottom + H.h * 0.06); y < H.h && mouthTop === H.h; y++) for (let x = Math.round(H.w * 0.3); x < H.w * 0.7; x++) if (kind[y * H.w + x] === 2) { mouthTop = y; break; }
    const paint = (x, y) => { if (x < 0 || y < 0 || x >= H.w || y >= H.h) return; const i = y * H.w + x; if (kind[i] === 0) kind[i] = 3; };
    // brows: an arc above each eye hole (columns crossing a real hole only — the forehead stitches are small black dots in 63 too)
    for (let x = 0; x < H.w; x++) { if (span[x] < H.h * 0.03 || cols[x] < 0) continue; const y0 = cols[x];
      for (let y = Math.round(y0 - H.h * 0.075); y <= Math.round(y0 - H.h * 0.04); y++) paint(x, y); }
    // nose: a solid silhouette between the eyes and the mouth — narrow bridge, wide base with a rounded bottom
    const top = eyeBottom - H.h * 0.01, bot = Math.min(mouthTop - H.h * 0.04, eyeBottom + H.h * 0.17), cx = H.w * 0.5;
    for (let y = Math.round(top); y <= bot; y++) { const t = (y - top) / Math.max(1, bot - top);
      const half = H.w * (0.012 + 0.07 * Math.pow(t, 2.2)) * (t > 0.85 ? Math.sqrt(Math.max(0, 1 - ((t - 0.85) / 0.15) ** 2)) * 0.6 + 0.4 : 1);
      for (let x = Math.round(cx - half); x <= cx + half; x++) paint(x, y); } }
  // 62 luminance → faint grey detail on white (mean-normalised)
  let sum = 0, cnt = 0; for (let i = 0; i < n; i++) if (!kind[i]) { const o = i * 4; sum += F.d[o] * 0.3 + F.d[o + 1] * 0.59 + F.d[o + 2] * 0.11; cnt++; }
  const mean = sum / Math.max(1, cnt), out = F.x.createImageData(H.w, H.h), A = new Uint8ClampedArray(n * 4);
  let feat = 0;
  for (let i = 0; i < n; i++) { const o = i * 4;
    if (kind[i] === 1) { out.data[o + 3] = 0; continue; }
    out.data[o + 3] = 255; A[o] = A[o + 1] = A[o + 2] = 255; A[o + 3] = 255;
    if (kind[i] >= 2) { out.data[o] = out.data[o + 1] = out.data[o + 2] = 8; feat++; continue; }
    const l = (F.d[o] * 0.3 + F.d[o + 1] * 0.59 + F.d[o + 2] * 0.11) / mean, k = Math.max(0.55, Math.min(1.04, 0.82 + 0.2 * l));
    out.data[o] = 236 * k; out.data[o + 1] = 232 * k; out.data[o + 2] = 222 * k; }
  F.x.putImageData(out, 0, 0);
  const ac = document.createElement('canvas'); ac.width = H.w; ac.height = H.h; const ax = ac.getContext('2d'); const ad = ax.createImageData(H.w, H.h);
  for (let i = 0; i < n; i++) { const v = kind[i] === 1 ? 0 : 255; ad.data[i * 4] = ad.data[i * 4 + 1] = ad.data[i * 4 + 2] = v; ad.data[i * 4 + 3] = 255; }
  ax.putImageData(ad, 0, 0);
  return { colour: F.c, alpha: ac, kind, w: H.w, h: H.h, featurePct: +(100 * feat / n).toFixed(1) };
}

/** the mask mesh (plane W×H facing +Z, rim plane z = 0) — W/H from the face; null if 62/63 are missing */
export function buildMask(imgs, makeTex, log, W, H, cfg = OPPONENT.mask) {
  if (!imgs.front || !imgs.height) { log('BUILD', { step: 'mask', result: 'skipped', pending_chatgpt: 'mask_front,mask_height' }, 'WARNING'); return null; }
  const D = cfg.depth, col = maskColour(imgs.front, imgs.height);
  const raw = imageData(imgs.height, 256, 384), blur = imageData(imgs.height, 256, 384, 3);
  const hRaw = sampler(raw), hBlur = sampler(blur);
  const kindAt = (u, v) => col.kind[Math.min(col.h - 1, Math.max(0, Math.round((1 - v) * (col.h - 1)))) * col.w + Math.min(col.w - 1, Math.max(0, Math.round(u * (col.w - 1))))];
  const geo = new THREE.PlaneGeometry(W, H, 128, 192), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const u = uv.getX(i), v = uv.getY(i), k = kindAt(u, v);
    // solid: blurred height (stitches stay a few mm); feature: sunk 30 % below its blurred surroundings; outside: rim plane
    p.setZ(i, k === 1 ? 0 : k === 2 ? hBlur(u, v) * D * 0.7 : Math.max(hBlur(u, v), hRaw(u, v) * 0.5) * D); }
  // outside the oval: copy the depth of the nearest mask point (lattice dilation) — left at the rim plane, the cut edge became a
  // steep wall that alpha-cut into a saw-tooth at grazing angles
  { const GX = 129, GY = 193, out = []; for (let i = 0; i < p.count; i++) if (kindAt(uv.getX(i), uv.getY(i)) === 1) out.push(i);
    const filled = new Uint8Array(p.count).fill(1); for (const i of out) filled[i] = 0;
    for (let pass = 0; pass < 24 && out.length; pass++) { const next = [];
      for (const i of out) { const x = i % GX, y = (i / GX) | 0; let s = 0, n = 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || xx >= GX || yy < 0 || yy >= GY) continue; const j = yy * GX + xx; if (filled[j]) { s += p.getZ(j); n++; } }
        if (n) next.push([i, s / n]); }
      for (const [i, z] of next) { p.setZ(i, z); filled[i] = 1; } out.splice(0, out.length, ...out.filter(i => !filled[i])); } }
  geo.computeVertexNormals();
  const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const alpha = new THREE.CanvasTexture(col.alpha); alpha.colorSpace = THREE.NoColorSpace;
  const surface = imgs.surface ? makeTex(imgs.surface, { srgb: false }) : null; if (surface) { surface.repeat.set(3, 4.5); surface.name = MASK_IMAGES.surface; }
  const inside = imgs.inside ? makeTex(imgs.inside, {}) : null; if (inside) { inside.repeat.set(1.5, 2); inside.name = MASK_IMAGES.inside; }
  const g = new THREE.Group(); g.name = 'opponent_mask';
  const front = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ name: 'mask_white', map: tex(col.colour), alphaMap: alpha, alphaTest: 0.5, roughness: 0.62,
    bumpMap: surface, bumpScale: surface ? 0.35 : 0 }));
  front.name = 'opponent_mask_front'; front.castShadow = true; front.receiveShadow = true; g.add(front);
  const back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ name: 'mask_inside', map: inside, color: inside ? '#ffffff' : '#5a5246', alphaMap: alpha, alphaTest: 0.5, roughness: 0.95, side: THREE.BackSide }));
  back.name = 'opponent_mask_inside'; back.position.z = -0.0015; g.add(back);
  g.userData = { geo, W, H, kindAt, alphaCanvas: col.alpha, alphaTex: alpha, twine: imgs.twine ? makeTex(imgs.twine, {}) : null };
  log('BUILD', { step: 'mask', colour: 'white', features: 'black (solid, sunk)', feature_area_pct: col.featurePct, size_cm: `${(W * 100).toFixed(1)}x${(H * 100).toFixed(1)}x${(D * 100).toFixed(1)}`,
    images: Object.values(imgs).filter(Boolean).length + '/5' });
  return g;
}

/** face meshes, posed, in world space: [{ P: Float32Array xyz, idx: index list }] */
function faceTriangles(root) {
  const out = [], a = new THREE.Vector3(), re = /Skin_Head|Eye|Cornea|Teeth|Tongue|Eyelash|Tearline|Occlusion/i;   // v1.3.0: no Beard — the mask lies on the skin
  root.updateMatrixWorld(true);
  root.traverse(o => { if (!o.isMesh || !re.test(o.material?.name || '')) return; const pa = o.geometry.attributes.position, ix = o.geometry.index;
    const P = new Float32Array(pa.count * 3);
    for (let i = 0; i < pa.count; i++) { o.isSkinnedMesh ? o.getVertexPosition(i, a) : a.fromBufferAttribute(pa, i); a.applyMatrix4(o.matrixWorld); P[i * 3] = a.x; P[i * 3 + 1] = a.y; P[i * 3 + 2] = a.z; }
    out.push({ P, idx: ix ? ix.array : Array.from({ length: pa.count }, (_, i) => i) }); });
  return out;
}

/** size the mask from the eyes, conform it to the posed face, hang it on the head bone (+ twine strap round the head) */
export function fitMask(model, bones, makeMask, log, cfg = OPPONENT.mask) {
  if (!bones.eyeL || !bones.eyeR || !bones.head) { log('BUILD', { step: 'mask_fit', result: 'no eye/head bones' }, 'WARNING'); return null; }
  const eL = wpos(bones.eyeL), eR = wpos(bones.eyeR), mid = eL.clone().add(eR).multiplyScalar(0.5);
  const X = eL.clone().sub(eR); const span = X.length(); X.normalize();
  // face forward = head's bind +z carried by its current rotation (head faces +z in the bind pose)
  const Z = V(0, 0, 1).applyQuaternion(wquat(bones.head).multiply(bones.head.userData.q0inv || new THREE.Quaternion())).normalize();
  Z.addScaledVector(X, -Z.dot(X)).normalize(); const Y = new THREE.Vector3().crossVectors(Z, X);
  const W = span / cfg.eyeSpan, H = W * 1.5;
  const mask = makeMask(W, H); if (!mask) return null;
  const C = mid.clone().addScaledVector(X, -(cfg.eyeU - 0.5) * W).addScaledVector(Y, -(0.5 - cfg.eyeV) * H);
  const toMask = (x, y, z, out) => { const dx = x - C.x, dy = y - C.y, dz = z - C.z; return out.set(dx * X.x + dy * X.y + dz * X.z, dx * Y.x + dy * Y.y + dz * Y.z, dx * Z.x + dy * Z.y + dz * Z.z); };
  // head depth on the mask lattice: rasterise face triangles (front half only)
  const { geo, kindAt } = mask.userData, segX = geo.parameters.widthSegments, segY = geo.parameters.heightSegments, GX = segX + 1, GY = segY + 1;
  const grid = new Float32Array(GX * GY).fill(-Infinity), A = V(), B = V(), Cc = V(), Q = V(), cell = W / segX;
  let band = { xmax: 0, zmin: 0 };
  for (const { P, idx } of faceTriangles(model)) {
    for (let t = 0; t + 2 < idx.length; t += 3) {
      toMask(P[idx[t] * 3], P[idx[t] * 3 + 1], P[idx[t] * 3 + 2], A); toMask(P[idx[t + 1] * 3], P[idx[t + 1] * 3 + 1], P[idx[t + 1] * 3 + 2], B); toMask(P[idx[t + 2] * 3], P[idx[t + 2] * 3 + 1], P[idx[t + 2] * 3 + 2], Cc);
      for (const q of [A, B, Cc]) if (Math.abs(q.y) < 0.03) { band.xmax = Math.max(band.xmax, Math.abs(q.x)); band.zmin = Math.min(band.zmin, q.z); }
      if (Math.max(A.z, B.z, Cc.z) < -0.04) continue;
      const e = Math.max(A.distanceTo(B), B.distanceTo(Cc), Cc.distanceTo(A)), m = Math.min(40, Math.ceil(e / cell * 1.5) + 1);
      for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const u = i / m, w = j / m;
        Q.copy(A).multiplyScalar(1 - u - w).addScaledVector(B, u).addScaledVector(Cc, w);
        const gx = Math.round((Q.x / W + 0.5) * segX), gy = Math.round((0.5 - Q.y / H) * segY);
        if (gx >= 0 && gx < GX && gy >= 0 && gy < GY) { const k = gy * GX + gx; if (Q.z > grid[k]) grid[k] = Q.z; } } } }
  const maxf = (src, r) => { const out = src.slice(); for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { let m = src[y * GX + x];
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < GX && yy >= 0 && yy < GY) m = Math.max(m, src[yy * GX + xx]); } out[y * GX + x] = m; } return out; };
  const blur = (src, r) => { const out = src.slice(); for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { let s = 0, c = 0;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < GX && yy >= 0 && yy < GY) { s += src[yy * GX + xx]; c++; } } out[y * GX + x] = s / c; } return out; };
  const head = maxf(grid, 2), pos = geo.attributes.position, uv = geo.attributes.uv, need = [];
  const solid = (i) => kindAt(uv.getX(i), uv.getY(i)) !== 1;
  for (let i = 0; i < pos.count; i++) if (head[i] > -Infinity && solid(i)) need.push(head[i] - pos.getZ(i));
  need.sort((a, b) => a - b);
  // "딱 씌우고": the mask's own relief is placed with its rim where 70 % of the face is behind it, then every point over the
  // face is drawn onto the face (face + clear) keeping 30 % of the relief it stood out by — a cast of this face, never inside it
  const rim = need.length ? need[Math.floor(need.length * 0.7)] + cfg.clear : 0;
  const onFace = new Float32Array(GX * GY);
  for (let i = 0; i < pos.count; i++) { const own = pos.getZ(i) + rim; onFace[i] = head[i] > -Infinity ? head[i] + cfg.clear + Math.max(0, own - head[i] - cfg.clear) * cfg.relief : own; }
  // soften the step between face-covered and off-face points, then take the larger of (smoothed, face + clear)
  const soft = blur(blur(onFace, 2), 1);
  let pushed = 0, maxPush = 0;
  for (let i = 0; i < pos.count; i++) { const floor = head[i] > -Infinity ? head[i] + cfg.clear : -Infinity, z = Math.max(floor, soft[i]);
    const d = z - (pos.getZ(i) + rim); if (Math.abs(d) > 1e-4) pushed++; maxPush = Math.max(maxPush, Math.abs(d)); pos.setZ(i, z); }
  // v1.3.0 chin (user "가면 턱 아래 뜬 거 … 다듬어"): below the mouth the face falls away (jaw → neck) while the mask kept its
  // height, so its lower edge hung in the air. Per column, cut the mask where it stands off the face by more than chinGap,
  // smooth the cut line across columns, and paint it out of the alpha map (the cut part counts as outside from here on).
  const cutRow = new Float32Array(GX).fill(GY), yCut0 = Math.round(segY * cfg.chinFrom);
  for (let x = 0; x < GX; x++) for (let y = yCut0; y < GY; y++) { const i = y * GX + x; if (!solid(i)) continue;
    const gap = head[i] > -Infinity ? pos.getZ(i) - head[i] : Infinity; if (gap > cfg.chinGap) { cutRow[x] = y; break; } }
  const cutSm = cutRow.map((_, x) => { let s = 0, n = 0; for (let d = -6; d <= 6; d++) { const xx = Math.max(0, Math.min(GX - 1, x + d)); s += Math.min(cutRow[xx], GY); n++; } return s / n; });
  const cut = (i) => (i / GX | 0) >= cutSm[i % GX];
  let trimmed = 0; for (let i = 0; i < pos.count; i++) if (solid(i) && cut(i)) trimmed++;
  if (trimmed && mask.userData.alphaCanvas) {
    const ac = mask.userData.alphaCanvas, ax = ac.getContext('2d'); ax.fillStyle = '#000'; ax.beginPath(); ax.moveTo(0, ac.height);
    for (let x = 0; x < GX; x++) ax.lineTo(x / segX * ac.width, Math.min(GY - 1, cutSm[x]) / segY * ac.height + 1);
    ax.lineTo(ac.width, ac.height); ax.closePath(); ax.fill(); mask.userData.alphaTex.needsUpdate = true;
  }
  // smooth a band along the cut edge (≤ 6 lattice steps from the outside): the pushes there differ cell to cell and the alpha
  // edge showed them as saw teeth. (v1.2.0 first try pulled the edge back onto the head instead — it interleaved with the scalp.)
  const dist = new Uint8Array(GX * GY).fill(255); let ring = [];
  for (let i = 0; i < pos.count; i++) if (!solid(i) || cut(i)) { dist[i] = 0; ring.push(i); }
  for (let d = 1; d <= 6 && ring.length; d++) { const next = []; for (const i of ring) { const x = i % GX, y = (i / GX) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || xx >= GX || yy < 0 || yy >= GY) continue; const j = yy * GX + xx; if (dist[j] === 255) { dist[j] = d; next.push(j); } } } ring = next; }
  let smoothed = 0;
  for (let pass = 0; pass < 8; pass++) { const z = new Float32Array(pos.count); for (let i = 0; i < pos.count; i++) z[i] = pos.getZ(i);
    for (let i = 0; i < pos.count; i++) { if (dist[i] > 6) continue; const x = i % GX, y = (i / GX) | 0; let s = z[i] * 2, n = 2;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || xx >= GX || yy < 0 || yy >= GY) continue; s += z[yy * GX + xx]; n++; }
      // never sink below the face
      const floor = head[i] > -Infinity ? head[i] + cfg.clear : -Infinity; pos.setZ(i, Math.max(floor, s / n)); if (pass === 0) smoothed++; } }
  pos.needsUpdate = true; geo.computeVertexNormals();
  // v1.3.0: the beard hairs under the mask would poke through it (the mask now lies on the skin) → drop the beard triangles
  // inside the mask's outline that are less than 3 cm behind the mask surface; the beard below/beside the mask stays
  let beardHidden = 0, beardTotal = 0;
  { const a = V(), q = V();
    model.traverse(o => { if (!o.isMesh || !/Beard/i.test(o.material?.name || '')) return; const pa = o.geometry.attributes.position, ix = o.geometry.index; if (!ix) return;
      const inside = new Uint8Array(pa.count);
      for (let i = 0; i < pa.count; i++) { o.isSkinnedMesh ? o.getVertexPosition(i, a) : a.fromBufferAttribute(pa, i); a.applyMatrix4(o.matrixWorld); toMask(a.x, a.y, a.z, q);
        const gx = Math.round((q.x / W + 0.5) * segX), gy = Math.round((0.5 - q.y / H) * segY); if (gx < 0 || gx >= GX || gy < 0 || gy >= GY) continue;
        const k = gy * GX + gx; if (solid(k) && !cut(k) && q.z > pos.getZ(k) - 0.03) inside[i] = 1; }
      const keep = []; for (let t = 0; t + 2 < ix.count; t += 3) { const i0 = ix.getX(t), i1 = ix.getX(t + 1), i2 = ix.getX(t + 2); beardTotal++;
        if (inside[i0] || inside[i1] || inside[i2]) { beardHidden++; continue; } keep.push(i0, i1, i2); }
      o.geometry = o.geometry.clone(); o.geometry.setIndex(keep); });
  }
  // place: mask frame (X, Y, Z) at C, rim plane at `rim` along Z
  // z is already absolute in the mask frame
  mask.matrix.makeBasis(X, Y, Z).setPosition(C); mask.matrix.decompose(mask.position, mask.quaternion, mask.scale);
  // strap: from the mask's side edges round the back of the head at eye height
  const tw = mask.userData.twine; let strapPts = 0;
  if (tw) {
    // v1.3.0 strap (user "끈도 다듬어"): was an ellipse at eye height off the scalp (a halo from behind, a stick over the ear).
    // Now it lies on the head: rays from outside toward the head axis, above the ears, round the back; each hit is lifted
    // 4 mm off the skin. Ends = the mask's side edges at that height.
    tw.repeat.set(14, 1); tw.name = MASK_IMAGES.twine;
    mask.updateMatrixWorld(true);
    const skin = []; model.traverse(o => { if (o.isMesh && !/Beard|Eyelash|Brow|Tearline|Occlusion|Cornea|Eye/i.test(o.material?.name || '')) { if (o.isSkinnedMesh) { o.computeBoundingBox(); o.computeBoundingSphere(); } skin.push(o); } });   // posed bounds (stale bind-pose bounds made side rays miss)
    const ys = (0.5 - cfg.eyeV) * H + cfg.strapAbove, row = Math.max(0, Math.min(GY - 1, Math.round((0.5 - ys / H) * segY)));
    let xl = -1, xr = -1; for (let x = 0; x < GX; x++) { const i = row * GX + x; if (solid(i) && !cut(i)) { if (xl < 0) xl = x; xr = x; } }
    const edgePt = (x) => V(pos.getX(row * GX + x), pos.getY(row * GX + x), pos.getZ(row * GX + x) - 0.003);
    const cz = band.zmin / 2, hc = V(0, ys, cz), rc = new THREE.Raycaster(), toW = (p) => p.clone().applyMatrix4(mask.matrixWorld), inv = mask.matrixWorld.clone().invert();
    const eR = edgePt(xl + 1), eL = edgePt(xr - 1);   // lattice x grows with +X (model's left)
    const ang = (p) => Math.atan2(p.x - hc.x, p.z - hc.z);
    const dbgA = []; const a0 = ang(eL) + 0.12, a1 = ang(eR) + Math.PI * 2 - 0.12, pts = [eL];
    for (let k = 0; k <= 40; k++) { const a = a0 + (a1 - a0) * k / 40, d = V(Math.sin(a), 0, Math.cos(a));
      const o = toW(hc.clone().addScaledVector(d, 0.3)), dirW = toW(hc).sub(o).normalize(); rc.set(o, dirW); rc.far = 0.3;
      const hit = rc.intersectObjects(skin, false)[0]; dbgA.push((a * 57.3).toFixed(0) + (hit ? ':' + hit.object.material.name.slice(0, 12) + ':' + hit.distance.toFixed(3) : ':-')); if (!hit) continue;
      const p = hit.point.applyMatrix4(inv); p.y = ys; pts.push(p.addScaledVector(d, 0.004)); strapPts++; }
    pts.push(eR); log('DEBUG', { step: 'strap', skin: skin.length, hc: hc.toArray().map(v => v.toFixed(3)).join(','), rays: dbgA.length }, 'DEBUG');
    const strap = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.0035, 8, false), new THREE.MeshStandardMaterial({ name: 'mask_twine', map: tw, roughness: 0.9 }));
    strap.name = 'opponent_mask_strap'; strap.castShadow = true; mask.add(strap);
  }
  bones.head.attach(mask);
  log('BUILD', { step: 'mask_fit', eye_span_cm: +(span * 100).toFixed(1), size_cm: `${(W * 100).toFixed(1)}x${(H * 100).toFixed(1)}`, rim_cm: +(rim * 100).toFixed(1),
    pushed_vertices: pushed, max_push_cm: +(maxPush * 100).toFixed(1), edge_smoothed: smoothed, chin_trimmed_vertices: trimmed, beard_hidden_tris: `${beardHidden}/${beardTotal}`, strap: !!tw, strap_hits: strapPts, parent: bones.head.name });
  return mask;
}

// ───────────────────────── scars + grime ─────────────────────────
// Scar paths. Two kinds of path:
//   bind:  points in the model's bind space (cm, y up, +z front, model's left = +x) — the head (it is not bent by the pose)
//   posed: along a bone segment of the SEATED body (t = 0 at the first bone, 1 at the second), sprayed from a world direction —
//          the forearms lie on the table, so "from above" lands on the side the player sees
const SCARS = [
  { mat: /Skin_Head/, pts: [[-7, 183.2, 3], [-3.5, 184.7, -1], [1.5, 184.8, -5], [6, 183.2, -8.5]], n: [0, 1, 0], kind: 'stitched' },   // across the crown
  { mat: /Skin_Head/, pts: [[10.8, 175.5, -1], [11.2, 178.5, -5], [10.2, 181, -8.5]], n: [1, 0.2, 0], kind: 'stitched' },              // left side, above the ear
  { mat: /Skin_Head/, pts: [[-9.5, 180.5, -6], [-7, 182.5, -9.5]], n: [-1, 0.6, -0.4], kind: 'thin' },                                   // right back, short
  { mat: /Skin_Head/, pts: [[5.5, 158, -1], [4.5, 154.5, 3.5]], n: [1, 0, 0.6], kind: 'thin' },                                         // neck, left
  { mat: /Skin_Arm/, seg: ['foreL', 'handL'], ts: [[0.18, 0], [0.5, 0.004], [0.8, -0.002]], from: [0, 1, 0.3], kind: 'stitched' },       // left forearm, long
  { mat: /Skin_Arm/, seg: ['foreR', 'handR'], ts: [[0.32, -0.03], [0.4, 0.03]], from: [0, 1, 0.3], kind: 'thin' },                        // right forearm, three slashes
  { mat: /Skin_Arm/, seg: ['foreR', 'handR'], ts: [[0.47, -0.03], [0.55, 0.03]], from: [0, 1, 0.3], kind: 'thin' },
  { mat: /Skin_Arm/, seg: ['foreR', 'handR'], ts: [[0.62, -0.03], [0.7, 0.03]], from: [0, 1, 0.3], kind: 'thin' },
  { mat: /Skin_Arm/, seg: ['armR', 'foreR'], ts: [[0.62, 0]], from: [-1, 0.4, 0.3], kind: 'burn', r: 1.6 },                              // right upper arm, burn
  { mat: /Skin_Arm/, seg: ['foreL', 'handL'], ts: [[0.93, 0]], from: [0, 1, 0.3], kind: 'bruise', r: 2.6 },                              // both wrists, cuff bruises
  { mat: /Skin_Arm/, seg: ['foreR', 'handR'], ts: [[0.93, 0]], from: [0, 1, 0.3], kind: 'bruise', r: 2.6 },
];

function canvasOf(tex) {
  // at least 1024 px so the scars stay crisp (the model's skin maps are 512)
  const img = tex.image, w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.max(1, 1024 / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
}
function swapMap(mat, canvas) {
  const o = mat.map, t = new THREE.CanvasTexture(canvas);
  t.flipY = o.flipY; t.colorSpace = o.colorSpace; t.wrapS = o.wrapS; t.wrapT = o.wrapT; t.channel = o.channel; t.anisotropy = 8; t.name = (o.name || 'map') + '_scarred';
  mat.map = t; mat.needsUpdate = true;
}

/** ray-cast targets for a skinned mesh: its bind geometry (local) and a posed world-space copy */
function targetsOf(mesh) {
  if (mesh.userData.scarTargets) return mesh.userData.scarTargets;
  const mat = new THREE.MeshBasicMaterial({ side: THREE.FrontSide });
  const bind = new THREE.Mesh(mesh.geometry, mat);
  const g = new THREE.BufferGeometry(), pa = mesh.geometry.attributes.position, P = new Float32Array(pa.count * 3), v = new THREE.Vector3();
  mesh.updateMatrixWorld(true);
  for (let i = 0; i < pa.count; i++) { mesh.isSkinnedMesh ? mesh.getVertexPosition(i, v) : v.fromBufferAttribute(pa, i); v.applyMatrix4(mesh.matrixWorld); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', mesh.geometry.attributes.uv); if (mesh.geometry.index) g.setIndex(mesh.geometry.index);
  const posed = new THREE.Mesh(g, mat);
  return (mesh.userData.scarTargets = { bind, posed });
}
const _ray = new THREE.Raycaster();
/** spray a point onto a surface from direction `from`: uv of the first hit facing that way (or null) */
function sprayUV(target, p, from, reach) {
  _ray.set(p.clone().addScaledVector(from, reach), from.clone().negate()); _ray.far = reach * 2;
  const hit = _ray.intersectObject(target, false)[0]; return hit && hit.uv ? hit.uv.clone() : null;
}

export function scarAndGrime(model, bones, log, cfg = OPPONENT, seed = 1184) {
  let rnd = seed; const R = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
  const byMat = new Map(); model.traverse(o => { if (o.isMesh && o.material?.map) byMat.set(o.material, o); });
  const done = { scars: 0, segments: 0, grime: 0, skipped: [] };
  const canv = new Map(); const ctxOf = (mat) => { if (!canv.has(mat)) canv.set(mat, canvasOf(mat.map)); return canv.get(mat); };
  const cm = 100 / cfg.scale;   // posed metres → real-size cm
  for (const sc of SCARS) {
    const entry = [...byMat].find(([m]) => sc.mat.test(m.name)); if (!entry) { done.skipped.push(String(sc.mat)); continue; }
    const [mat, mesh] = entry, c = ctxOf(mat), x = c.getContext('2d'), T = targetsOf(mesh);
    // the path (in cm-ish units for spacing), and how to get a uv for each sample
    let S, toUV, unit;
    if (sc.pts) { const hint = V(...sc.n).normalize(); S = sc.pts.map(p => V(...p)); unit = 1; toUV = (p) => sprayUV(T.bind, p, hint, 12); }
    else { const [b0, b1] = sc.seg.map(k => bones[k]); if (!b0 || !b1) { done.skipped.push(sc.seg.join('-')); continue; }
      const A = wpos(b0), B = wpos(b1), ax = B.clone().sub(A), side = new THREE.Vector3().crossVectors(ax, V(0, 1, 0)).normalize(), from = V(...sc.from).normalize();
      S = sc.ts.map(([t, o]) => A.clone().addScaledVector(ax, t).addScaledVector(side, o * cfg.scale)); unit = cm; toUV = (p) => sprayUV(T.posed, p, from, 0.25); }
    const P = []; if (S.length === 1) P.push(S[0]); else { for (let i = 0; i + 1 < S.length; i++) { const L = S[i].distanceTo(S[i + 1]) * unit, m = Math.max(1, Math.ceil(L / 0.4)); for (let k = 0; k < m; k++) P.push(S[i].clone().lerp(S[i + 1], k / m)); } P.push(S[S.length - 1]); }
    S = P;
    // uv tiles: the arm skin sits in u 2…3 (repeat wrap) → keep the fraction
    const uvs = S.map(p => { const u = toUV(p); return u && new THREE.Vector2((u.x - Math.floor(u.x)) * c.width, (u.y - Math.floor(u.y)) * c.height); });
    if (!uvs.some(Boolean)) { done.skipped.push((sc.seg || ['head']).join('-') + ':' + sc.kind); continue; }
    const first = uvs.find(Boolean); log('DEBUG', { step: 'scar', mat: mat.name, kind: sc.kind, at: (sc.seg || ['head']).join('-'), hits: uvs.filter(Boolean).length + '/' + uvs.length, uv_px: first.x.toFixed(0) + ',' + first.y.toFixed(0), tex: c.width + 'x' + c.height }, 'DEBUG');
    // pixels per cm here
    const ppc = []; for (let i = 0; i + 1 < S.length; i++) if (uvs[i] && uvs[i + 1]) { const d3 = S[i].distanceTo(S[i + 1]) * unit; if (d3 > 0.05) ppc.push(uvs[i].distanceTo(uvs[i + 1]) / d3); }
    ppc.sort((a, b) => a - b); const k = ppc.length ? ppc[ppc.length >> 1] : 6;
    const line = (w, col, blurPx = 0) => { x.save(); x.filter = blurPx ? `blur(${blurPx}px)` : 'none'; x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath(); let pen = false; for (let i = 0; i < uvs.length; i++) { const u = uvs[i]; if (!u) { pen = false; continue; }
        if (pen && uvs[i - 1] && u.distanceTo(uvs[i - 1]) > 0.04 * c.width) pen = false;   // uv seam
        pen ? x.lineTo(u.x, u.y) : x.moveTo(u.x, u.y); pen = true; done.segments++; } x.stroke(); x.restore(); };
    if (sc.kind === 'burn' || sc.kind === 'bruise') { const u = uvs[0];
        const r = sc.r * k, gr = x.createRadialGradient(u.x, u.y, 0, u.x, u.y, r);
      if (sc.kind === 'burn') { gr.addColorStop(0, 'rgba(205,150,140,0.85)'); gr.addColorStop(0.55, 'rgba(150,80,70,0.6)'); gr.addColorStop(1, 'rgba(120,60,50,0)'); }
      else { gr.addColorStop(0, 'rgba(70,40,80,0.45)'); gr.addColorStop(0.6, 'rgba(90,80,40,0.25)'); gr.addColorStop(1, 'rgba(90,80,40,0)'); }
      x.fillStyle = gr; x.beginPath(); x.arc(u.x, u.y, r, 0, Math.PI * 2); x.fill(); done.scars++; continue; }
    const wide = sc.kind === 'stitched' ? 1.0 : 0.55;
    line(wide * 1.6 * k, 'rgba(110,45,40,0.45)', 2);          // inflamed edge
    line(wide * 0.75 * k, 'rgba(150,70,62,0.8)');              // scar body
    line(wide * 0.28 * k, 'rgba(232,192,180,0.85)');           // pale raised line
    if (sc.kind === 'stitched') {                               // healed suture marks across the line every ~1.1 cm
      x.save(); x.strokeStyle = 'rgba(60,25,22,0.85)'; x.lineWidth = 0.16 * k; x.lineCap = 'round';
      for (let i = 2; i + 2 < uvs.length; i += 3) { const a = uvs[i - 1], b = uvs[i + 1], u = uvs[i]; if (!a || !b || !u) continue;
        const t = b.clone().sub(a); if (t.length() > 0.04 * c.width) continue; t.normalize(); const nrm = new THREE.Vector2(-t.y, t.x).multiplyScalar(0.65 * k);
        x.beginPath(); x.moveTo(u.x - nrm.x, u.y - nrm.y); x.lineTo(u.x + nrm.x, u.y + nrm.y); x.stroke(); }
      x.restore(); }
    done.scars++;
  }
  // grime: skin (dull blotches) and the jumpsuit/shoes (dirt, sweat, dark stains), spread in texture space
  for (const [mat] of byMat) {
    const skin = /Skin_(Head|Body|Arm)/.test(mat.name), suit = /^(material|Mat_0|MI_Cahal_Prisoner)$/.test(mat.name);
    if (!skin && !suit) continue;
    const c = ctxOf(mat), x = c.getContext('2d'), W = c.width, H = c.height, n = skin ? 40 : 90;
    x.save(); x.globalCompositeOperation = 'multiply';
    for (let i = 0; i < n; i++) { const px = R() * W, py = R() * H, r = (skin ? 0.02 : 0.03 + R() * 0.05) * W, gr = x.createRadialGradient(px, py, 0, px, py, r);
      const a = skin ? 0.10 + R() * 0.08 : 0.12 + R() * 0.2, col = skin ? '120,100,85' : R() < 0.15 ? '70,35,25' : '115,95,70';
      gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); x.fillStyle = gr; x.fillRect(px - r, py - r, r * 2, r * 2); done.grime++; }
    if (suit) for (let i = 0; i < 14; i++) { const px = R() * W, py = R() * H; x.fillStyle = `rgba(55,30,20,${0.35 + R() * 0.3})`; x.beginPath();   // small dark spatters
      for (let k = 0; k < 6; k++) { x.moveTo(px + (R() - 0.5) * 0.03 * W, py + (R() - 0.5) * 0.03 * H); x.arc(px + (R() - 0.5) * 0.03 * W, py + (R() - 0.5) * 0.03 * H, (0.002 + R() * 0.005) * W, 0, Math.PI * 2); } x.fill(); }
    x.restore();
  }
  for (const [mat, c] of canv) swapMap(mat, c);
  log('BUILD', { step: 'opponent_scars', scars: done.scars, of: SCARS.length, path_samples: done.segments, grime_spots: done.grime, textures_repainted: canv.size, skipped: done.skipped.join(',') || 'none' },
    done.skipped.length ? 'WARNING' : 'INFO');
}
