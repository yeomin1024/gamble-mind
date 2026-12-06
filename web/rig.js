// VERSION: v1.5.0 — 2026-12-06 — FingerPoser (finger poses blended by numbers: curl per joint + spread/swing) and hand
//   orientation (roll/pitch/yaw on the hand's rest frame) for both rigs — user 2026-12-06 "1번으로 하자 기본 작업부터 해"
// v1.4.0 — 2026-12-06 — LiveArm: an arm re-solved every frame toward a moving wrist target (hands stay planted while the
//   body breathes; item animations move the target). The arm bones are reset to their rest rotation before each solve, so the
//   result depends only on the target (no twist drift from chained shortest-arc turns).
// v1.2.0 — 2026-12-06 — pose helpers for rigged models (opponent prisoner, player hands)
// User (2026-12-06): "prisoner 모델 올렸으니 교체하고 의자에 앉아 … hands 모델은 내 손모양이야"
// The models come in a T/A pose; the viewer poses them once at load in world space:
//   aim(bone, child, dir)      turn a bone (shortest rotation) so the child joint lies along `dir`
//   twoBoneIK(a, b, c, target, pole)  shoulder/elbow/wrist (or hip/knee/ankle) reach `target`, bending toward `pole`
//   setWorldQuat(bone, q)       give a bone a world rotation (children follow)
//   skinnedPoints(root, test)   posed (skinned) vertex positions in world space — for fitting things onto the body
// Research/educational build.
import * as THREE from 'three';

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion();

export const wpos = (o, out = new THREE.Vector3()) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(out); };
export const wquat = (o, out = new THREE.Quaternion()) => { o.updateWorldMatrix(true, false); return o.getWorldQuaternion(out); };

/** world rotation `q` for `bone` (its local = parentWorld⁻¹ · q) */
export function setWorldQuat(bone, q) {
  bone.parent.updateWorldMatrix(true, false); bone.parent.getWorldQuaternion(_p);
  bone.quaternion.copy(_p.invert().multiply(q)); bone.updateWorldMatrix(false, true);
}

/** rotate `bone` (shortest arc) so `child` lies along world direction `dir` from it */
export function aim(bone, child, dir) {
  const a = wpos(bone, new THREE.Vector3()), b = wpos(child, new THREE.Vector3());
  _q.setFromUnitVectors(b.sub(a).normalize(), _w.copy(dir).normalize());
  setWorldQuat(bone, _q.multiply(wquat(bone)));
}

/** two-bone IK: a (root joint) → b (middle) → c (end) so c reaches `target`; the middle joint bends toward `pole` (a point).
 *  Returns the reach (1 = reached, < 1 = stretched straight toward the target). */
export function twoBoneIK(a, b, c, target, pole) {
  const A = wpos(a, new THREE.Vector3()), B = wpos(b, new THREE.Vector3()), C = wpos(c, new THREE.Vector3());
  const l1 = A.distanceTo(B), l2 = B.distanceTo(C), T = target.clone().sub(A), d = Math.min(T.length(), (l1 + l2) * 0.999);
  const t = T.normalize();
  // middle joint: along t by x, off the line toward the pole by h
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const side = pole.clone().sub(A); side.addScaledVector(t, -side.dot(t)).normalize();
  const M = A.clone().addScaledVector(t, x).addScaledVector(side, h);
  aim(a, b, M.clone().sub(A));
  aim(b, c, A.clone().addScaledVector(t, d).sub(wpos(b, new THREE.Vector3())));
  return d / target.distanceTo(A);
}

/** basis rotation that maps (f0, l0) onto (f1, l1): both pairs = forward + lateral, orthonormalised */
export function frameRotation(f0, l0, f1, l1) {
  const m = (f, l) => { const F = f.clone().normalize(), U = new THREE.Vector3().crossVectors(F, l).normalize(), L = new THREE.Vector3().crossVectors(U, F);
    return new THREE.Matrix4().makeBasis(F, L, U); };
  const M0 = m(f0, l0), M1 = m(f1, l1);
  return new THREE.Quaternion().setFromRotationMatrix(M1.multiply(M0.transpose()));
}

/** posed vertex positions in world space for skinned meshes under `root` whose material/mesh name passes `test` */
export function skinnedPoints(root, test = () => true, step = 1) {
  const pts = []; root.updateMatrixWorld(true);
  root.traverse(o => { if (!o.isMesh || !test(o)) return; const pa = o.geometry.attributes.position;
    for (let i = 0; i < pa.count; i += step) { const p = new THREE.Vector3(); o.isSkinnedMesh ? o.getVertexPosition(i, p) : p.fromBufferAttribute(pa, i); pts.push(p.applyMatrix4(o.matrixWorld)); } });
  return pts;
}

/** find bones by name pattern (first match per key) */
export function bonesOf(root, map) {
  const out = {}, all = []; root.traverse(o => { if (o.isBone) all.push(o); });
  for (const [k, re] of Object.entries(map)) out[k] = all.find(b => re.test(b.name)) || null;
  return out;
}

/** v1.4.0 an arm solved every frame: a (shoulder) → b (elbow) → c (wrist/end); `hand` keeps its rest world rotation (× extra);
 *  `slot` (player hands rig) = a bone that must sit on the end joint because the hand hangs off the rig root. */
export class LiveArm {
  constructor({ a, b, c, hand = c, slot = null, poleOff, name = 'arm' }) {
    Object.assign(this, { a, b, c, hand, slot, poleOff: poleOff.clone(), name });
    this.qa = a.quaternion.clone(); this.qb = b.quaternion.clone();
    this.rest = wpos(c, new THREE.Vector3()); this.target = this.rest.clone();
    this.handQ = wquat(hand, new THREE.Quaternion()); this.extra = new THREE.Quaternion();
    this.len = wpos(a, new THREE.Vector3()).distanceTo(wpos(b, new THREE.Vector3())) + wpos(b, new THREE.Vector3()).distanceTo(this.rest);
    this.reach = 1;
  }
  solve() {
    this.a.quaternion.copy(this.qa); this.b.quaternion.copy(this.qb); this.a.updateWorldMatrix(true, true);
    const sh = wpos(this.a, _v);
    this.reach = twoBoneIK(this.a, this.b, this.c, this.target, sh.clone().add(this.poleOff));
    if (this.slot) { const w = wpos(this.c, _w); this.slot.position.copy(this.slot.parent.worldToLocal(w.clone())); this.slot.updateWorldMatrix(false, true); }
    setWorldQuat(this.hand, _q.copy(this.extra).multiply(this.handQ));
  }
  /** shoulder → target distance over the arm length (> 1 = out of reach) */
  need(target = this.target) { return wpos(this.a, _v).distanceTo(target) / this.len; }
}

// ───────────────────────── v1.5.0 fingers + hand orientation ─────────────────────────
export const FINGER_NAMES = ['thumb', 'index', 'middle', 'ring', 'pinky'];
const DEG = Math.PI / 180;
/** Finger poses for one hand. Built while the hand lies palm down (`up` = back of the hand, world).
 *  A pose = per finger [c0, c1, c2, side] in degrees ADDED to the rest pose:
 *    c0..c2 = curl of the three joints toward the palm (fist ≈ 80/95/60);
 *    side   = fingers: spread toward the middle finger (+ = together); thumb: swing across the palm toward the fingers.
 *  Each joint turns about its own rest axis (stored in bone space), so the numbers mean the same thing on both hands and
 *  both rigs, whatever the bones' local axes are. */
export class FingerPoser {
  constructor(chains, { up = new THREE.Vector3(0, 1, 0), name = 'hand', thumbRoot = -1 } = {}) {
    this.name = name; this.joints = [];
    const base = (f) => wpos(chains[f][0], new THREE.Vector3());
    const mid = chains.middle ? base('middle') : null;
    const Y = new THREE.Vector3(0, 1, 0);
    for (const f of FINGER_NAMES) {
      const ch = chains[f]; if (!ch) continue;
      ch.forEach((bone, j) => {
        const wq = wquat(bone, new THREE.Quaternion()), dir = Y.clone().applyQuaternion(wq).normalize();
        const curlW = new THREE.Vector3().crossVectors(dir, up.clone().negate()); if (curlW.lengthSq() < 1e-6) curlW.set(1, 0, 0); curlW.normalize();
        if (f === 'thumb' && j === 0 && thumbRoot < 0) curlW.negate();   // measured per rig (player hands: −1): + = the thumb root folds over the index
        let sideW = null;
        if (j === 0 && mid) {   // + = toward the middle finger's base (fingers close up; thumb swings across the palm)
          const toward = mid.clone().sub(wpos(bone, new THREE.Vector3())); toward.addScaledVector(up, -toward.dot(up));
          const ax = up.clone(); if (new THREE.Vector3().crossVectors(ax, dir).dot(toward) < 0) ax.negate();
          if (f === 'middle') ax.set(0, 0, 0);
          sideW = ax;
        }
        const inv = wq.clone().invert();
        this.joints.push({ f, j, bone, q0: bone.quaternion.clone(), curl: curlW.applyQuaternion(inv).normalize(),
          side: sideW && sideW.lengthSq() ? sideW.applyQuaternion(inv).normalize() : null });
      });
    }
    this.cur = Object.fromEntries(FINGER_NAMES.map(f => [f, [0, 0, 0, 0]]));
    this.from = null; this.to = null; this.t = 0; this.dur = 0;
  }
  /** blend to `pose` (object of finger → [c0,c1,c2,side]) over `dur` seconds (0 = now) */
  set(pose, dur = 0.2) {
    const to = Object.fromEntries(FINGER_NAMES.map(f => [f, (pose[f] || [0, 0, 0, 0]).slice(0, 4).concat([0, 0, 0, 0]).slice(0, 4)]));
    if (dur <= 0) { this.cur = to; this.to = null; this.apply(); return; }
    this.from = JSON.parse(JSON.stringify(this.cur)); this.to = to; this.t = 0; this.dur = dur;
  }
  get busy() { return !!this.to; }
  update(dt) {
    if (this.to) { this.t += dt; const k = Math.min(1, this.t / this.dur), e = k * k * (3 - 2 * k);
      for (const f of FINGER_NAMES) for (let i = 0; i < 4; i++) this.cur[f][i] = this.from[f][i] + (this.to[f][i] - this.from[f][i]) * e;
      if (k >= 1) this.to = null; }
    this.apply();
  }
  apply() {
    for (const J of this.joints) { const v = this.cur[J.f];
      J.bone.quaternion.copy(J.q0).multiply(_q.setFromAxisAngle(J.curl, v[J.j] * DEG));
      if (J.side && v[3]) J.bone.quaternion.multiply(_q.setFromAxisAngle(J.side, v[3] * DEG)); }
  }
}

/** Hand orientation on top of the rest (palm down) world rotation: roll = thumb up (palm turns inward, + up to 90 = palm
 *  facing the other hand, 180 = palm up), pitch = fingers up, yaw = fingers toward the other hand. Degrees.
 *  F = finger direction, T = thumb side, U = back of the hand, all world, measured once at rest. */
export class HandFrame {
  constructor(F, T, U = new THREE.Vector3(0, 1, 0)) {
    this.F = F.clone().normalize(); this.U = U.clone().normalize(); this.T = T.clone().addScaledVector(this.U, -T.dot(this.U)).normalize();
    this.ax = { roll: new THREE.Vector3().crossVectors(this.T, this.U).normalize(), pitch: new THREE.Vector3().crossVectors(this.F, this.U).normalize(),
      yaw: new THREE.Vector3().crossVectors(this.F, this.T).normalize() };
  }
  /** world rotation to multiply in front of the rest hand rotation */
  quat(o = {}, out = new THREE.Quaternion()) {
    const r = new THREE.Quaternion().setFromAxisAngle(this.ax.roll, (o.roll || 0) * DEG), p = new THREE.Quaternion().setFromAxisAngle(this.ax.pitch, (o.pitch || 0) * DEG),
      y = new THREE.Quaternion().setFromAxisAngle(this.ax.yaw, (o.yaw || 0) * DEG);
    return out.copy(y).multiply(p).multiply(r);
  }
}
