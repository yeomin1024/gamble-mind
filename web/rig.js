// VERSION: v1.2.0 — 2026-12-06 — pose helpers for rigged models (opponent prisoner, player hands)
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
