// VERSION: v0.6.0 — 2026-12-05 — recognisable surveillance cameras aimed at the table
// User (2026-12-05): "감시카메라도 없는데 추가하도록". room_blockout.glb has a `cctv` (data/room_props.json, right wall
// 3.1, 2.8, -2.0) but it is a plain 0.22 × 0.18 × 0.40 box in rusty iron, its lens is a flat disc lying sideways, and it
// faces the player side — it does not read as a camera. Those GLB parts are hidden and two cameras are built here:
//   A: same wall mount as the GLB prop (right wall), B: opponent-side left corner under the ceiling;
// both aim at the table centre. Parts: wall plate, arm, swivel, housing, sun hood, lens barrel, glass, red REC LED,
// cable looping down to the wall. Housing image = cctv_housing_metal (ChatGPT, pending → borrowed image + STAND_IN).
import * as THREE from 'three';

export const CCTV = [
  { id: 'A', wall: [3.7, 2.62, -2.0], cam: [3.1, 2.6, -2.0] },       // GLB `cctv` wall, lowered under the cable runs
  { id: 'B', wall: [-3.7, 2.72, -3.0], cam: [-3.12, 2.7, -2.9] },     // above relay_cabinet (top 2.13 m), clear of the cage
];
const TARGET = new THREE.Vector3(0, 0.9, 0);
const SCALE = 1.7;   // first try (1.0) was lost among the ceiling cables in the close-up check

export function buildCCTV({ root, byName, mats, log }) {
  const hidden = [];
  for (const n of ['cctv', 'cctv_lens', 'cctv_indicator', 'cctv_wall_arm']) for (const o of byName(n)) { o.visible = false; hidden.push(n); }
  const group = new THREE.Group(); group.name = 'CCTV';
  root.add(group);
  const leds = [];
  const add = (parent, name, geo, mat, pos, rot) => {
    const m = new THREE.Mesh(geo, mat); m.name = name; m.position.set(...pos); if (rot) m.rotation.set(...rot);
    m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  };
  for (const c of CCTV) {
    const id = `cctv_${c.id}`;
    const wall = new THREE.Vector3(...c.wall), cam = new THREE.Vector3(...c.cam);
    // wall plate (faces into the room) + arm to the swivel
    const nx = Math.sign(-wall.x);
    add(group, `${id}_wall_plate`, new THREE.BoxGeometry(0.02, 0.22, 0.16), mats.bracket, [wall.x + nx * 0.01, wall.y, wall.z]);
    const armVec = cam.clone().sub(wall), armLen = armVec.length();
    const arm = add(group, `${id}_arm`, new THREE.CylinderGeometry(0.02, 0.02, armLen, 10), mats.bracket, wall.clone().add(armVec.clone().multiplyScalar(0.5)).toArray());
    arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), armVec.clone().normalize());
    add(group, `${id}_swivel`, new THREE.SphereGeometry(0.04, 12, 8), mats.bracket, cam.toArray());
    // camera body on a pivot looking at the table (+Z of the pivot = viewing direction)
    const pivot = new THREE.Group(); pivot.name = `${id}_pivot`; pivot.position.copy(cam).add(new THREE.Vector3(0, -0.06, 0));
    group.add(pivot); pivot.lookAt(TARGET); pivot.scale.setScalar(SCALE);
    add(pivot, `${id}_housing`, new THREE.BoxGeometry(0.12, 0.105, 0.30), mats.housing, [0, 0, 0.02]);
    add(pivot, `${id}_hood`, new THREE.BoxGeometry(0.145, 0.008, 0.36), mats.housing, [0, 0.058, 0.05]);
    for (const s of [-1, 1]) add(pivot, `${id}_hood_side`, new THREE.BoxGeometry(0.006, 0.03, 0.30), mats.housing, [s * 0.069, 0.045, 0.06]);
    add(pivot, `${id}_lens_barrel`, new THREE.CylinderGeometry(0.038, 0.042, 0.05, 20).rotateX(Math.PI / 2), mats.barrel, [0, -0.004, 0.19]);
    add(pivot, `${id}_lens`, new THREE.CircleGeometry(0.031, 24), mats.glass, [0, -0.004, 0.2155]);
    add(pivot, `${id}_rear_cap`, new THREE.BoxGeometry(0.1, 0.085, 0.01), mats.barrel, [0, 0, -0.135]);
    const led = add(pivot, `${id}_led`, new THREE.SphereGeometry(0.0065, 10, 8), mats.led, [0.042, 0.032, 0.172]);
    led.castShadow = false; leds.push(led);
    // cable from the rear cap sagging back to the wall
    pivot.updateMatrixWorld(true);
    const rear = pivot.localToWorld(new THREE.Vector3(0, -0.02, -0.14));
    const mid = rear.clone().lerp(wall, 0.5).add(new THREE.Vector3(0, -0.22, 0));
    const end = wall.clone().add(new THREE.Vector3(nx * 0.02, -0.12, 0.05));
    add(group, `${id}_cable`, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([rear, mid, end]), 24, 0.006, 6, false), mats.cable, [0, 0, 0]);
  }
  log('CCTV', { cameras: CCTV.length, aim: TARGET.toArray().join(','), glb_parts_hidden: hidden.length,
    housing: mats.housingSource, positions: CCTV.map(c => `${c.id}:${c.cam.join(',')}`).join(' ') });
  return { group, leds };
}
