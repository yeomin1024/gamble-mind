// VERSION: v1.5.0 — 2026-12-06 — finger poses + hand orientation + grip point (data/hand_grips.json): setHand(side, {pose,
//   orient}, sec), gripOffset(side, orient) = wrist → the point a held thing sits at (user "1번으로 하자 기본 작업부터 해")
// v1.4.0 — 2026-12-06 — live hands: both arms re-solved every frame toward wrist targets that play.js moves (item scenes:
//   pick up, show, use, put back); the whole pair leans forward when a target is past arm's reach; things can be held in a hand
// v1.2.0 — 2026-12-06 — the player's own hands on the table edge (user's rigged hands model) + an old bracelet on the
//   left wrist, built in code
// User (2026-12-06): "hands 모델은 내 손모양이야 손목에 낡은 팔찌 만들어서 도박방에 추가해봐"
// * Model: assets/models/player_hands.glb = Sketchfab "Hands model rigged" by SomeOne34321, CC BY 4.0
//   (https://sketchfab.com/3d-models/hands-model-rigged-cbefd9fe847541dd8192e3281adf1bce) — textures re-encoded (≤ 2048 px).
//   First-person arms (shoulder caps, no body), +X = forward, +Z = the right arm; the hands are separate bones (not children of
//   the forearms), so after the arm IK each hand bone is moved onto its wrist.
// * Pose: shoulders hidden under the bottom of the seat view, forearms over the table edge, hands flat near the edge
//   (fingertips stop short of the card rack at z 1.02), fingers relaxed. Hidden with the player's chair in the whole-table view.
// * Bracelet: three strands of braided cord (leather image 59, darkened) + a dented tarnished plate and two worn beads (brass
//   image 61), loose round the left wrist (its shape measured from the posed wrist), hung on the hand bone.
// Research/educational build.
import * as THREE from 'three';
import { aim, twoBoneIK, setWorldQuat, frameRotation, wpos, wquat, bonesOf, LiveArm, FingerPoser, HandFrame, FINGER_NAMES } from './rig.js';

export const HANDS = {
  file: 'player_hands',
  credit: '"Hands model rigged" by SomeOne34321 (Sketchfab), CC BY 4.0 — posed, bracelet added',
  scale: 1.5,                                  // the room's people are drawn big (opponent × 1.3, player eye 1.33 m over the table)
  shoulders: [0, 1.30, 1.74],                  // mid-shoulder, below the bottom of the seat view
  wrists: { R: [0.25, 0.9, 1.13], L: [-0.25, 0.9, 1.13] },
  bracelet: 'L',
  curl: [0.04, 0.22, 0.35],                  // finger joints, knuckle → tip (rise over run, downward)
};
const B = {
  armR: /^Bone_02$/, foreR: /^Bone001_03$/, endR: /^Bone018_end_041$/, slotR: /^Bone020_024$/, handR: /^Bone002_025$/,
  idxR: /^Bone012_035$/, midR: /^Bone009_032$/, pinR: /^Bone003_026$/,   // checked posed: thumb (Bone015) sits by 012
  armL: /^Bone1_05$/, foreL: /^Bone0011_06$/, endL: /^Bone0181_end_042$/, slotL: /^Bone182_07$/, handL: /^Bone0021_08$/,
  idxL: /^Bone0121_018$/, midL: /^Bone0091_015$/, pinL: /^Bone0031_09$/,
};
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function placeHands(model, log, cfg = HANDS) {
  if (!model) return null;
  const g = new THREE.Group(); g.name = 'player_hands'; g.add(model);
  g.rotation.y = Math.PI / 2; g.scale.setScalar(cfg.scale); g.updateMatrixWorld(true);   // model +X (forward) → world −Z
  const b = bonesOf(model, B), missing = Object.keys(B).filter(k => !b[k]);
  if (missing.length) { log('BUILD', { step: 'player_hands', result: 'bones missing', missing: missing.join(','), next: 'hidden' }, 'WARNING'); return null; }
  const mid = wpos(b.armR).add(wpos(b.armL)).multiplyScalar(0.5);
  g.position.add(V(...cfg.shoulders).sub(mid)); g.updateMatrixWorld(true);
  const reach = {}, tips = {};
  for (const [side, sx] of [['R', 1], ['L', -1]]) {
    const sh = wpos(b['arm' + side]);
    reach[side] = +twoBoneIK(b['arm' + side], b['fore' + side], b['end' + side], V(...cfg.wrists[side]), sh.clone().add(V(0.6 * sx, -0.25, -0.05))).toFixed(2);
    // the hand bones hang off the rig root: move the hand slot onto the wrist, then lay the hand flat
    const slot = b['slot' + side], w = wpos(b['end' + side]);
    slot.position.copy(slot.parent.worldToLocal(w.clone())); slot.updateWorldMatrix(false, true);
    const H = b['hand' + side], W0 = wpos(H), f0 = wpos(b['mid' + side]).sub(W0), l0 = wpos(b['idx' + side]).sub(wpos(b['pin' + side]));
    setWorldQuat(H, frameRotation(f0, l0, V(-0.25 * sx, -0.04, -1), V(-sx, 0, 0)).multiply(wquat(H)));
    // fingers: the bind pose grips — each finger joint is turned to point level (keeping its own sideways spread), then a little
    // more curl per joint toward the tip, so the hand rests flat on the felt
    for (const k of H.children.filter(o => o.isBone)) {
      const chain = [k]; while (chain[chain.length - 1].children.find(o => o.isBone)) chain.push(chain[chain.length - 1].children.find(o => o.isBone));
      chain.slice(0, -1).forEach((bone, j) => { const d = wpos(chain[j + 1]).sub(wpos(bone)); d.y = 0; d.normalize(); d.y = -cfg.curl[Math.min(j, cfg.curl.length - 1)]; aim(bone, chain[j + 1], d); });
    }
    let tip = Infinity; H.traverse(o => { if (o.isBone && /_end_/.test(o.name)) tip = Math.min(tip, wpos(o).y); }); tips[side] = +tip.toFixed(3);
  }
  model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
  g.updateMatrixWorld(true);
  log('BUILD', { step: 'player_hands', scale: cfg.scale, shoulders: cfg.shoulders.join(','), reach_R: reach.R, reach_L: reach.L, fingertip_y_R: tips.R, fingertip_y_L: tips.L, table_y: 0.85,
    wrist_R: wpos(b.handR).toArray().map(v => +v.toFixed(2)).join(','), wrist_L: wpos(b.handL).toArray().map(v => +v.toFixed(2)).join(',') });
  return { group: g, bones: b };
}

/** posed skin points of the hands mesh near a plane (centre c, normal a) → radius per angle sector */
function wristProfile(model, c, a, x0, y0, half = 0.012, sectors = 24, maxR = 0.09) {
  const r = new Float32Array(sectors), p = new THREE.Vector3(), d = new THREE.Vector3();
  model.traverse(o => { if (!o.isSkinnedMesh) return; const n = o.geometry.attributes.position.count;
    for (let i = 0; i < n; i++) { o.getVertexPosition(i, p); p.applyMatrix4(o.matrixWorld); d.subVectors(p, c); const t = d.dot(a); if (Math.abs(t) > half) continue;
      d.addScaledVector(a, -t); if (d.length() > maxR) continue; const ang = Math.atan2(d.dot(y0), d.dot(x0)), k = ((Math.round(ang / (2 * Math.PI) * sectors) % sectors) + sectors) % sectors;
      r[k] = Math.max(r[k], d.length()); } });
  // fill empty sectors from neighbours
  for (let pass = 0; pass < 3; pass++) for (let k = 0; k < sectors; k++) if (!r[k]) r[k] = Math.max(r[(k + 1) % sectors], r[(k + sectors - 1) % sectors]);
  return r;
}

/** the old bracelet round one wrist; returns the group (parented to the hand bone) */
export function addBracelet(hands, imgs, makeTex, log, cfg = HANDS) {
  if (!hands) return null;
  const side = cfg.bracelet, b = hands.bones, model = hands.group.children[0];
  const elbow = wpos(b['fore' + side]), wrist = wpos(b['hand' + side]);
  const a = wrist.clone().sub(elbow).normalize();                       // forearm axis (toward the hand)
  const c = wrist.clone().addScaledVector(a, -0.012 * cfg.scale);       // on the wrist joint (also hides the hand/forearm seam)
  const x0 = new THREE.Vector3().crossVectors(a, V(0, 1, 0)).normalize(), y0 = new THREE.Vector3().crossVectors(x0, a).normalize();  // y0 ≈ up
  const prof = wristProfile(model, c, a, x0, y0), S = prof.length, sag = 0.006;
  if (!(Math.min(...prof) > 0)) throw new Error(`wrist not found near ${c.toArray().map(v => v.toFixed(2))} (profile ${Array.from(prof).map(v => v.toFixed(3)).join(' ')})`);
  const ring = (t, extra) => { const ang = t * Math.PI * 2, k = ang / (2 * Math.PI) * S, i = ((Math.floor(k) % S) + S) % S, f = k - Math.floor(k);   // t may be slightly < 0
    const r = prof[i] * (1 - f) + prof[(i + 1) % S] * f + extra;
    return c.clone().addScaledVector(x0, Math.cos(ang) * r).addScaledVector(y0, Math.sin(ang) * r - sag * (1 - Math.sin(ang)) * 0.5); };
  const leatherT = imgs.leather ? makeTex(imgs.leather, {}) : null; if (leatherT) { leatherT.repeat.set(10, 0.3); leatherT.wrapS = THREE.RepeatWrapping; }
  const brassT = imgs.brass ? makeTex(imgs.brass, {}) : null;
  const cord = new THREE.MeshStandardMaterial({ name: 'bracelet_cord', map: leatherT, color: leatherT ? '#f0d2b0' : '#5b3a22', roughness: 0.85 });
  const metal = new THREE.MeshStandardMaterial({ name: 'bracelet_brass', map: brassT, color: brassT ? '#d8c49a' : '#8f7a4b', roughness: 0.6, metalness: 0.75 });
  const grp = new THREE.Group(); grp.name = 'player_bracelet';
  // three cords braided: each one weaves round the ring line (phase 120° apart), worn uneven thickness
  for (let s = 0; s < 3; s++) {
    const pts = []; for (let i = 0; i <= 160; i++) { const t = i / 160, ph = t * Math.PI * 2 * 9 + s * Math.PI * 2 / 3;
      const p = ring(t, 0.009 + Math.sin(ph) * 0.0026); const tan = ring(t + 0.002, 0.009).sub(ring(t - 0.002, 0.009)).normalize();
      p.addScaledVector(tan.clone().cross(p.clone().sub(c)).normalize(), Math.cos(ph) * 0.0026); pts.push(p); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 320, 0.0024 + s * 0.0003, 6, true), cord);
    m.name = `player_bracelet_cord_${s}`; m.castShadow = true; grp.add(m);
  }
  // plate on top of the wrist (y0 side), bent to the ring, dented; two beads beside it
  const top = ring(0.25, 0.0145), nrm = top.clone().sub(c).normalize(), along = new THREE.Vector3().crossVectors(nrm, a).normalize();
  const plateG = new THREE.BoxGeometry(0.038, 0.0035, 0.019, 12, 1, 6); const pp = plateG.attributes.position;
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i); pp.setY(i, pp.getY(i) - x * x * 6 - Math.max(0, 0.0012 - Math.hypot(x - 0.006, z + 0.002) * 0.25) * 0.6); }
  plateG.computeVertexNormals();
  const plate = new THREE.Mesh(plateG, metal); plate.name = 'player_bracelet_plate';
  plate.matrix.makeBasis(along, nrm, a).setPosition(top); plate.matrix.decompose(plate.position, plate.quaternion, plate.scale); plate.castShadow = true; grp.add(plate);
  for (const t of [0.17, 0.33]) { const bead = new THREE.Mesh(new THREE.IcosahedronGeometry(0.0055, 1), metal); bead.name = 'player_bracelet_bead'; bead.position.copy(ring(t, 0.012)); bead.castShadow = true; grp.add(bead); }
  b['hand' + side].attach(grp);
  log('BUILD', { step: 'bracelet', wrist: side, radius_cm: `${(Math.min(...prof) * 100).toFixed(1)}-${(Math.max(...prof) * 100).toFixed(1)}`, parts: grp.children.length,
    images: [leatherT && 'prop_dice_cup_leather', brassT && 'prop_dice_cup_rim'].filter(Boolean).join(',') || 'none (plain colour)' });
  return grp;
}

/** finger chains under a hand bone: first joint name number → finger (checked posed: 015 thumb, 012 index, 009 middle, 006 ring, 003 pinky) */
const FINGER_OF = { '15': 'thumb', '12': 'index', '09': 'middle', '06': 'ring', '03': 'pinky' };
function fingerChains(H) {
  const out = {};
  for (const k of H.children.filter(o => o.isBone)) { const m = /^Bone0(\d\d)/.exec(k.name); const f = m && FINGER_OF[m[1]]; if (!f) continue;
    const ch = [k]; while (ch.length < 3) { const n = ch[ch.length - 1].children.find(o => o.isBone && !/_end_/.test(o.name)); if (!n) break; ch.push(n); } out[f] = ch; }
  return out;
}
/** shared by both rigs: per hand a FingerPoser + HandFrame + rest grip offset; tweened orientation; poses by name */
export function makeHandControl(arms, chainsOf, grips, log, who, { thumbRoot = -1 } = {}) {
  const poses = grips?.poses || { open: {} }, ctl = {};
  for (const side of Object.keys(arms)) {
    const a = arms[side], ch = chainsOf(side), H = a.hand, W = wpos(H);
    const fp = new FingerPoser(ch, { name: who + '_' + side, thumbRoot });
    const base = (f) => wpos(ch[f][0]);
    const F = base('middle').sub(W).normalize(), T = base('index').sub(base('pinky')).normalize();
    const frame = new HandFrame(F, T);
    // grip centre: under the palm, between the wrist and the knuckles (where a handle sits in a closed hand)
    const knuck = ['index', 'middle', 'ring', 'pinky'].reduce((s, f) => s.add(base(f)), new THREE.Vector3()).multiplyScalar(0.25);
    const tip = (() => { let b = ch.middle[ch.middle.length - 1]; const e = b.children.find(o => o.isBone); return wpos(e || b); })();
    const handLen = W.distanceTo(tip);
    const G = W.clone().lerp(knuck, 0.8).addScaledVector(frame.U, -handLen * 0.17);
    ctl[side] = { fp, frame, dG: G.sub(W), orient: { roll: 0, pitch: 0, yaw: 0 }, from: null, to: null, t: 0, dur: 0, pose: 'open', handLen };
  }
  const api = {
    poses, grips: grips?.grips || {},
    /** pose (name or object) and/or orientation ({roll,pitch,yaw} degrees) for one hand, blended over `sec`; resolves when done */
    setHand(side, { pose, orient } = {}, sec = 0.25) {
      const c = ctl[side]; if (!c) return Promise.resolve();
      if (pose) { const p = typeof pose === 'string' ? poses[pose] : pose; if (!p) log('HANDS', { who, step: 'pose_missing', pose }, 'WARNING'); else { c.fp.set(p, sec); c.pose = typeof pose === 'string' ? pose : 'custom'; } }
      if (orient) { const to = { roll: 0, pitch: 0, yaw: 0, ...orient }; if (sec <= 0) { c.orient = to; c.to = null; } else { c.from = { ...c.orient }; c.to = to; c.t = 0; c.dur = sec; } }
      return new Promise(r => setTimeout(r, 0)).then(() => api.wait(side));
    },
    wait(side) { const c = ctl[side]; return new Promise(r => { const chk = () => (c.to || c.fp.busy) ? requestAnimationFrame(chk) : r(); chk(); }); },
    orientOf(side) { return { ...ctl[side].orient }; },
    poseOf(side) { return ctl[side].pose; },
    /** world vector wrist → grip centre for an orientation (default: the current one) */
    gripOffset(side, orient = ctl[side].orient) { return ctl[side].dG.clone().applyQuaternion(ctl[side].frame.quat(orient)); },
    frame(side) { return ctl[side].frame; },
    handLen(side) { return ctl[side].handLen; },
    /** per frame, before the arms are solved: orientation tween → arm.extra; after: fingers */
    pre(dt) { for (const side of Object.keys(ctl)) { const c = ctl[side];
      if (c.to) { c.t += dt; const k = Math.min(1, c.t / c.dur), e = k * k * (3 - 2 * k); for (const n of ['roll', 'pitch', 'yaw']) c.orient[n] = c.from[n] + (c.to[n] - c.from[n]) * e; if (k >= 1) c.to = null; }
      c.frame.quat(c.orient, arms[side].extra); } },
    post(dt) { for (const side of Object.keys(ctl)) ctl[side].fp.update(dt); },
  };
  log('HANDS', { who, step: 'hand_control', poses: Object.keys(poses).join('/'), grips: Object.keys(api.grips).length,
    joints: Object.values(ctl).map(c => c.fp.joints.length).join('/'), grip_offset_cm: Object.entries(ctl).map(([s, c]) => s + ':' + c.dG.toArray().map(v => (v * 100).toFixed(0)).join(',')).join(' ') });
  return api;
}

/** v1.4.0 the hands as actors: targets per side (world wrist position), hold/release props, lean when out of reach */
export function makeHandsActor(hands, log, cfg = HANDS, grips = null) {
  if (!hands) return null;
  const b = hands.bones, g = hands.group, g0 = g.position.clone();
  const arms = {};
  for (const [side, sx] of [['R', 1], ['L', -1]]) {
    const sh = wpos(b['arm' + side]);
    arms[side] = new LiveArm({ a: b['arm' + side], b: b['fore' + side], c: b['end' + side], hand: b['hand' + side], slot: b['slot' + side],
      poleOff: sh.clone().add(V(0.6 * sx, -0.25, -0.05)).sub(sh), name: 'my_' + side });
  }
  const rest = { R: arms.R.rest.clone(), L: arms.L.rest.clone() }, lean = new THREE.Vector3(), want = new THREE.Vector3();
  const LEAN_AT = 0.86, LEAN_MAX = 0.6;
  let frames = 0, maxLean = 0;
  const ctl = makeHandControl(arms, (side) => fingerChains(b['hand' + side]), grips, log, 'me');
  const actor = {
    ctl, setHand: ctl.setHand, gripOffset: ctl.gripOffset, lean, leanMax: LEAN_MAX,
    arms, rest, bones: b, group: g,
    /** world-space hand bone (to parent held things) */
    handBone(side) { return b['hand' + side]; },
    /** attach a mesh list to a hand keeping its world transform; returns a release function that puts them back */
    hold(side, meshes) {
      const H = b['hand' + side], back = meshes.map(o => ({ o, parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }));
      for (const o of meshes) H.attach(o);
      return () => { for (const r of back) { r.parent.add(r.o); r.o.position.copy(r.p); r.o.quaternion.copy(r.q); r.o.scale.copy(r.s); } };
    },
    update(dt = 0.016) {
      // lean: move both shoulders toward a target that is past 86 % of the arm (max 0.6 m forward, 0.3 m down) — v1.5.0 the
      // seat camera leans with them (main.js), so reaching my far board reads as leaning over the table, not as long arms
      want.set(0, 0, 0);
      for (const side of ['R', 'L']) { const a = arms[side], sh = wpos(a.a).sub(lean), d = a.target.clone().sub(sh), over = d.length() - a.len * LEAN_AT;
        if (over > 0) { d.normalize().multiplyScalar(over); if (Math.abs(d.z) > Math.abs(want.z)) want.z = d.z; want.y = Math.min(want.y, d.y); if (Math.abs(d.x) > Math.abs(want.x)) want.x = d.x * 0.6; } }
      want.z = Math.max(want.z, -LEAN_MAX); want.y = Math.max(want.y, -0.3); want.x = THREE.MathUtils.clamp(want.x, -0.3, 0.3);
      lean.lerp(want, 1 - Math.exp(-dt * 10)); maxLean = Math.max(maxLean, lean.length());
      g.position.copy(g0).add(lean); g.updateMatrixWorld(true);
      ctl.pre(dt); arms.R.solve(); arms.L.solve(); ctl.post(dt);
      if (++frames % 600 === 0 && maxLean > 0.01) { log('HANDS', { step: 'lean_max_m', value: +maxLean.toFixed(2) }, 'DEBUG'); maxLean = 0; }
    },
  };
  log('HANDS', { step: 'live_arms', arm_len_R: +arms.R.len.toFixed(2), arm_len_L: +arms.L.len.toFixed(2), rest_R: rest.R.toArray().map(v => +v.toFixed(2)).join(','), rest_L: rest.L.toArray().map(v => +v.toFixed(2)).join(',') });
  return actor;
}
