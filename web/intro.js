// VERSION: v1.21.0 — 2026-12-08 — coinZoom(point): after the coin lands the view closes in on it (it lands in the winner's result
//   cell — user "시점을 확대해서 확인하도록 해"), 0.9 s, held until finish()
// v1.17.0 — 2026-12-07 — coin view: I lean in (eye 1.85 → 1.42 m) and look at the table centre where the coin lands
// v1.16.0 — 2026-12-07 — (user "문에 문고리 추가하고 건너뛰기는 없애고 … 상대 대사 2~3개 … 동전 던지기") a lever handle on both
//   faces of the steel door (rosette + lever, swings with the door); the click presses the lever down (0.55 s, cb.onDoor = the handle sound) before
//   the door swings (cb.onSwing) · after the face appears the opening holds: 'talk' (looking at the face — main.js shows the lines)
//   → coinView() ('coin': looking down at the table centre for the toss) → finish() hands over to the game · skip() kept for code
//   only (the [건너뛰기] button is gone)
// v1.15.0 — 2026-12-07 — new: the opening (user "맨처음 게임 시작하면 내시점에서 문을 클릭해서 문을 열고 방으로 들어가서 자리에
//   앉고(시점 실제 걸어서 앉듯이 실감나게) 상대가 서서히 나타나는 연출로해서 게임 시작하는걸로해")
// I stand in a short dark corridor outside the room's steel door (+Z wall, the room already has the door opening: player_wall /
// player_wall.001 / door_header). Click the door → it swings inward on its left hinge → I walk in (head bob, a little sway, the
// eye at a standing height), round the right side of my chair, turn to the table, sit down (a dip, then settle), look at the empty
// opponent seat while its face fades in, then the view eases up to the game's seat view and the match starts (main.js).
// The corridor (floor, ceiling, 3 walls, a dim flickering bulb) exists only for the opening and is hidden afterwards.
// Pure camera / object animation: no game rules here. Research/educational game, not gambling or financial advice.
import * as THREE from 'three';

const STAND = 1.65, SIT = 1.25;                 // eye heights (m) — the chair seat is 0.45–0.57 m (player_chair_seat)
const START = new THREE.Vector3(0, STAND, 5.6); // in the corridor, 2 m from the door
const DOOR_AT = new THREE.Vector3(0, 1.35, 3.3);
// walk path (eye x, z) after the door is open: through the opening, behind my chair, round its right side, to its side
const PATH = [[0, 5.6], [0, 4.4], [0.02, 3.45], [0.1, 2.75], [0.62, 2.35], [0.68, 1.8]];
const SEAT_LOOK = new THREE.Vector3(0, 1.15, -1.55);   // the opponent's seat (its face hangs above the chair)
const COIN_LOOK = new THREE.Vector3(0, 0.86, 0.02);     // v1.16.0 where the coin lands (coin.js COIN.land) · v1.17.0 the table centre
const COIN_EYE = new THREE.Vector3(0, 1.34, 1.42);     // v1.17.0 I lean in over the table for the toss

function noiseTex(base, seed) {   // a small concrete-like grain texture made in code (no image needed for 4 surfaces)
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 128, 128);
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 1800; i++) { const v = Math.floor(r() * 60); x.fillStyle = `rgba(${v},${v},${v},${0.08 + r() * 0.12})`; x.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 3); }
  for (let i = 0; i < 6; i++) { x.strokeStyle = `rgba(0,0,0,${0.15 + r() * 0.2})`; x.lineWidth = 0.6; x.beginPath(); let px = r() * 128, py = r() * 128; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 18; py += r() * 14; x.lineTo(px, py); } x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** scene, log → { group, door, start(cam), update(dt, cam) → true while it runs, click(ray) → bool, skip() } */
export function buildIntro(scene, log) {
  const g = new THREE.Group(); g.name = 'intro_corridor'; scene.add(g);
  const mat = (base, seed, rx, ry) => { const t = noiseTex(base, seed); t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, metalness: 0 }); };
  const W = 2.0, H = 2.9, Z0 = 3.6, Z1 = 8.2, L = Z1 - Z0, cz = (Z0 + Z1) / 2;
  const plane = (w, h, m, pos, rot) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(...pos); p.rotation.set(...rot); p.receiveShadow = true; g.add(p); return p; };
  plane(W, L, mat('#2b2824', 11, 2, 4), [0, 0.001, cz], [-Math.PI / 2, 0, 0]);                 // floor
  plane(W, L, mat('#1c1b19', 12, 2, 4), [0, H, cz], [Math.PI / 2, 0, 0]);                      // ceiling
  plane(L, H, mat('#34302b', 13, 4, 2), [-W / 2, H / 2, cz], [0, Math.PI / 2, 0]);             // left wall
  plane(L, H, mat('#34302b', 14, 4, 2), [W / 2, H / 2, cz], [0, -Math.PI / 2, 0]);             // right wall
  plane(W, H, mat('#2a2724', 15, 2, 2), [0, H / 2, Z1], [0, Math.PI, 0]);                      // end wall (behind me)
  // the room's outer wall face round the door is the wall boxes' own back side; a strip of dark trim frames the opening
  for (const [w, h, x, y] of [[0.08, 2.5, -0.71, 1.25], [0.08, 2.5, 0.71, 1.25], [1.5, 0.08, 0, 2.54]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), new THREE.MeshStandardMaterial({ color: '#191715', roughness: 0.7, metalness: 0.4 })); b.position.set(x, y, Z0 + 0.025); g.add(b); }
  const bulb = new THREE.PointLight('#ffcf8a', 7, 7, 1.6); bulb.position.set(0, H - 0.25, 4.9); g.add(bulb);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffe2b0' })); glass.position.copy(bulb.position); g.add(glass);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.2), new THREE.MeshBasicMaterial({ color: '#111' })); cord.position.set(0, H - 0.12, 4.9); g.add(cord);
  // the door: steel_door + its picture face + window bars, re-parented onto a hinge pivot at its left edge (world transforms kept)
  const parts = []; scene.traverse(o => { if (o.isMesh && /^(steel_door|door_window|door_bar)/.test(o.name)) parts.push(o); });
  const hinge = new THREE.Group(); hinge.name = 'door_hinge'; scene.add(hinge);
  let doorOk = false;
  if (parts.length) { const bb = new THREE.Box3(); for (const o of parts) bb.expandByObject(o);
    hinge.position.set(bb.min.x, 0, (bb.min.z + bb.max.z) / 2); hinge.updateMatrixWorld(true);
    for (const o of parts) hinge.attach(o); doorOk = true; }
  log('BUILD', { step: 'intro', corridor_m: `${W}x${H}x${L.toFixed(1)}`, door_parts: parts.map(o => o.name).join('/') || 'none', hinge_x: +hinge.position.x.toFixed(2), start_eye: START.toArray().join(','), path_points: PATH.length });
  // v1.16.0 the door handle: a worn-brass rosette and lever on each face, near the free edge, parented to the hinge
  const handles = [];
  if (doorOk) { const bb = new THREE.Box3(); for (const o of parts) bb.expandByObject(o);
    const hm = new THREE.MeshStandardMaterial({ color: '#7a6543', metalness: 0.85, roughness: 0.42 });
    for (const [z, dir] of [[bb.max.z, 1], [bb.min.z, -1]]) {
      const root = new THREE.Group(); root.name = dir > 0 ? 'door_handle_outside' : 'door_handle_inside';
      const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.038, 0.012, 24), hm); rose.rotation.x = Math.PI / 2; rose.position.z = dir * 0.006; root.add(rose);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.008), hm); plate.position.set(0, -0.06, dir * 0.004); root.add(plate);
      const key = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.01, 12), new THREE.MeshStandardMaterial({ color: '#0c0b0a' })); key.rotation.x = Math.PI / 2; key.position.set(0, -0.12, dir * 0.009); root.add(key);
      const lever = new THREE.Group(); lever.position.z = dir * 0.03; root.add(lever);   // pivot on the spindle
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.045, 12), hm); neck.rotation.x = Math.PI / 2; neck.position.z = -dir * 0.012; lever.add(neck);
      const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.11, 4, 10), hm); bar.rotation.z = Math.PI / 2; bar.position.x = -0.06; lever.add(bar);   // points toward the hinge
      root.position.set(bb.max.x - 0.13, 1.05, z); scene.add(root); hinge.attach(root); handles.push({ root, lever });
      for (const o of [rose, plate, neck, bar]) { o.castShadow = true; parts.push(o); }
    }
    log('BUILD', { step: 'door_handle', faces: handles.length, at: `x=${(bb.max.x - 0.13).toFixed(2)} y=1.05`, look: 'worn brass rosette + lever, presses down on the click' });
  }
  if (!doorOk) log('BUILD', { step: 'intro', result: 'steel_door not found', next: 'the door does not swing (walk still plays)' }, 'WARNING');

  const look = new THREE.PerspectiveCamera(), tmp = new THREE.Vector3();   // a camera: lookAt turns its −z to the target
  let state = 'off', t = 0, cb = {}, flick = 0, from = null, swung = false, closingAt = null, zoomTo = null;   // v1.21.0 zoomTo: the coin close-up
  const curve = new THREE.CatmullRomCurve3(PATH.map(([x, z]) => new THREE.Vector3(x, STAND, z)), false, 'catmullrom', 0.4), walkLen = curve.getLength();
  const ease = (k) => k * k * (3 - 2 * k);
  const setCam = (cam, pos, target, roll = 0, fov = 62) => { cam.position.copy(pos); look.position.copy(pos); look.lookAt(target); cam.quaternion.copy(look.quaternion); if (roll) cam.rotateZ(roll); cam.fov = fov; };
  const api = {
    group: g, hinge,
    get state() { return state; },
    /** begin: the camera stands in the corridor facing the closed door; cb = { onSeated(), onDone(), face } */
    start(c) { cb = c || {}; state = 'wait'; t = 0; swung = false; closingAt = null; g.visible = true; hinge.rotation.y = 0; log('INTRO', { step: 'start', hint: '문을 클릭하세요' }); },
    /** a click while waiting: true when it hit the door (or anywhere near it) */
    click(ray) {
      if (state !== 'wait') return false;
      const hit = ray.intersectObjects(parts, false)[0];
      const near = ray.ray.distanceToPoint(DOOR_AT) < 1.0;
      if (!hit && !near) { log('INTRO', { step: 'click', on: 'not the door' }); return false; }
      state = 'open'; t = 0; log('INTRO', { step: 'door_open', by: hit ? hit.object.name : 'near the door', handle: handles.length ? 'pressed' : 'none' }); cb.onDoor?.(); return true;
    },
    /** v1.16.0 after the lines: look down at the coin */
    coinView() { if (state !== 'talk') return; state = 'coin'; t = 0; log('INTRO', { step: 'coin_view', look: COIN_LOOK.toArray().join(',') }); },
    /** v1.16.0 the order is decided: hand over to the game view */
    /** v1.21.0 close in on the landed coin: from my side, 0.45 m above and 0.32 m toward me, fov 40 */
    coinZoom(pt) { if (state !== 'coin') return; zoomTo = { at: pt.clone(), eye: pt.clone().add(new THREE.Vector3(0, 0.45, 0.32)) }; state = 'coinzoom'; t = 0;
      log('INTRO', { step: 'coin_zoom', at: pt.toArray().map(v => +v.toFixed(3)).join(','), eye: zoomTo.eye.toArray().map(v => +v.toFixed(2)).join(','), fov: 40 }); },
    finish() { if (state !== 'talk' && state !== 'coin' && state !== 'coinzoom') return; state = 'done'; g.visible = false; log('INTRO', { step: 'done', next: 'game view + new match' }); cb.onDone?.(false); },
    skip() { if (state === 'off' || state === 'done') return; log('INTRO', { step: 'skip', at: state }); hinge.rotation.y = 0; state = 'done'; g.visible = false; cb.onSeated?.(true); cb.onDone?.(true); },
    /** per frame while it runs: drives the camera; returns false once done */
    update(dt, cam) {
      if (state === 'off' || state === 'done') return false;
      t += dt; flick -= dt; if (flick < 0) { flick = 0.05 + Math.random() * (Math.random() < 0.1 ? 0.1 : 1.4); bulb.intensity = Math.random() < 0.12 ? 1.5 : 7; }
      const breathe = Math.sin(t * 1.3) * 0.006;
      if (state === 'wait') { setCam(cam, START.clone().add(tmp.set(Math.sin(t * 0.4) * 0.01, breathe, 0)), DOOR_AT, 0, 62); return true; }
      if (state === 'open') {   // v1.16.0 the lever goes down (0.55 s), then the door swings in (1.6 s), I take half a step forward
        const hp = Math.min(1, t / 0.25) * (t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) / 0.3));
        for (const h of handles) h.lever.rotation.z = (h.root.name.endsWith('inside') ? -1 : 1) * 0.55 * hp;
        if (t < 0.55) { setCam(cam, START.clone().add(tmp.set(0, breathe, 0)), DOOR_AT, 0, 62); return true; }
        if (!swung && doorOk) { swung = true; cb.onSwing?.(); }
        const k = Math.min(1, (t - 0.55) / 1.6); if (doorOk) hinge.rotation.y = 1.75 * (1 - Math.pow(1 - k, 2.4));
        setCam(cam, START.clone().add(tmp.set(0, breathe, -0.15 * ease(k))), DOOR_AT, 0, 62);
        if (k >= 1) { state = 'walk'; t = 0; for (const h of handles) h.lever.rotation.z = 0; log('INTRO', { step: 'walk', path_m: +walkLen.toFixed(2), speed_mps: 0.95 }); cb.onWalk?.(); }
        return true;
      }
      if (state === 'walk') {   // 0.95 m/s; head bob 2 steps per s; I look a little ahead along the path, then at my seat
        const d = Math.min(walkLen, t * 0.95), u = d / walkLen, p = curve.getPointAt(u), ahead = curve.getPointAt(Math.min(1, u + 0.12));
        if (doorOk && p.z < DOOR_AT.z - 0.55 && closingAt === null) {
          closingAt = t; cb.onClose?.();
        }
        if (closingAt !== null) hinge.rotation.y = 1.75 * (1 - ease(Math.min(1, (t - closingAt) / 1.2)));
        const step = t * 2 * Math.PI * 0.95, bob = Math.abs(Math.sin(step)) * 0.035 - 0.017, sway = Math.sin(step / 2) * 0.012;
        const tgt = ahead.clone().setY(STAND - 0.3).lerp(tmp.set(0, 1.2, -1.3), 0.6)   // eyes on the room (the opponent's seat), not the walls
          .lerp(tmp.set(0, 1.0, 0.6), ease(Math.max(0, (u - 0.7) / 0.3)));
        setCam(cam, p.clone().add(new THREE.Vector3(sway, bob + breathe, 0)), tgt, sway * 0.6, 62);
        if (Math.floor(step / Math.PI) !== Math.floor((step - dt * 2 * Math.PI * 0.95) / Math.PI)) cb.onStep?.();
        if (u >= 1) { if (closingAt !== null) hinge.rotation.y = 0; state = 'sit'; t = 0; from = p.clone(); log('INTRO', { step: 'sit', eye_from: from.toArray().map(v => +v.toFixed(2)).join(','), eye_to: `0,${SIT},1.85` }); cb.onSit?.(); }
        return true;
      }
      if (state === 'sit') {   // slide into the seat and drop (a dip below SIT, then settle), turning to the opponent's seat (1.4 s)
        const k = Math.min(1, t / 1.4), e = ease(k), dip = Math.sin(Math.min(1, k * 1.3) * Math.PI) * 0.08;
        const pos = from.clone().lerp(tmp.set(0, SIT, 1.85), e); pos.y -= dip;
        setCam(cam, pos, new THREE.Vector3(0, 1.0, 0.6).lerp(SEAT_LOOK, e), 0, 62);
        if (k >= 1) { state = 'appear'; t = 0; cb.face?.appear?.(2.4); log('INTRO', { step: 'opponent_appears', seconds: 2.4 }); cb.onAppear?.(); }
        return true;
      }
      if (state === 'appear' || state === 'talk') {   // I look at the seat while the face fades in; then it speaks (main.js lines)
        setCam(cam, tmp.set(0, SIT + breathe, 1.85), SEAT_LOOK, 0, 62);
        if (state === 'appear' && t >= 3.0) { state = 'talk'; t = 0; g.visible = false; log('INTRO', { step: 'talk', next: 'opponent lines, then the coin toss' }); cb.onSeated?.(false); cb.onTalk?.(); }
        return true;
      }
      if (state === 'coinzoom') {   // v1.21.0 from the coin view down onto the coin (0.9 s), held
        const e = ease(Math.min(1, t / 0.9)); setCam(cam, COIN_EYE.clone().lerp(zoomTo.eye, e), COIN_LOOK.clone().lerp(zoomTo.at, e), 0, 62 + (40 - 62) * e);
        return true;
      }
      if (state === 'coin') {   // v1.16.0 eyes down to the table centre where the coin is tossed (0.9 s)
        const e = ease(Math.min(1, t / 0.9)); setCam(cam, tmp.set(0, SIT + breathe, 1.85).lerp(COIN_EYE, e), SEAT_LOOK.clone().lerp(COIN_LOOK, e), 0, 62);
        return true;
      }
      return false;
    },
  };
  g.visible = false;
  return api;
}
