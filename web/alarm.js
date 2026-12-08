// VERSION: v1.21.0 — 2026-12-08 — wall alarm bells (user 2026-12-08 "경보기(화재 경보기 처럼 울리는게 동적으로 보여야함)는 왼쪽 티비 위
//   벽면에 추가하고 경보 스위치 사용하면 상대 또는 내 경보기쪽으로 시점이 이동해 물건쪽이 안보이도록 해").
// v1.21.0 (user "경보기는 하나로 해") ONE fire-alarm style bell on the left wall above the TV (tv.js TV.centre), rung by either seat.
// Each = a red steel back plate, a round red gong facing into the room, a clapper (striker) on a short arm in front of it and a
// red beacon on top. ring(seat, on): the clapper hammers the gong (≈16 Hz), the gong shivers, the beacon flashes and throws a red
// light on the wall, small shake lines flick round the gong. view() = a camera spot looking at the bell from the table side —
// play.js turns the game camera there (game.focus) so the table is out of sight while the bell rings.
// Research/educational build.
import * as THREE from 'three';
import { TV } from './tv.js';

export function buildAlarmBells({ scene, log }) {
  const [tx, ty, tz] = TV.centre, wallX = tx, y = ty + TV.size[1] / 2 + 0.34;
  const red = new THREE.MeshStandardMaterial({ color: '#b3170f', roughness: 0.38, metalness: 0.55, name: 'alarm_bell_red' });
  const plateM = new THREE.MeshStandardMaterial({ color: '#7a1410', roughness: 0.6, metalness: 0.4, name: 'alarm_plate' });
  const steel = new THREE.MeshStandardMaterial({ color: '#8d8a84', roughness: 0.35, metalness: 0.9, name: 'alarm_steel' });
  const bells = [0].map(seat => {
    const z = tz, g = new THREE.Group(); g.name = 'alarm_bell';
    g.position.set(wallX + 0.01, y, z); scene.add(g);
    const add = (n, geo, mat, pos, parent = g) => { const m = new THREE.Mesh(geo, mat); m.name = `${g.name}_${n}`; m.position.set(...pos); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
    add('plate', new THREE.BoxGeometry(0.03, 0.3, 0.26), plateM, [0.015, -0.02, 0]);
    const gong = new THREE.Group(); gong.position.set(0.06, 0, 0); g.add(gong);
    const dome = add('gong', new THREE.SphereGeometry(0.11, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), red, [0, 0, 0], gong); dome.rotation.z = -Math.PI / 2;   // the dome faces +x (into the room)
    add('gong_bolt', new THREE.CylinderGeometry(0.014, 0.014, 0.1, 12).rotateZ(Math.PI / 2), steel, [0.0, 0, 0], gong);
    const arm = new THREE.Group(); arm.position.set(0.05, -0.13, 0); g.add(arm);   // the clapper swings on a pivot under the gong
    add('striker_arm', new THREE.CylinderGeometry(0.006, 0.006, 0.12, 8), steel, [0, 0.06, 0], arm);
    add('striker', new THREE.SphereGeometry(0.018, 14, 10), steel, [0, 0.12, 0], arm);
    add('pivot_box', new THREE.BoxGeometry(0.05, 0.04, 0.06), plateM, [-0.025, -0.01, 0]).position.set(0.03, -0.14, 0);
    const lampMat = new THREE.MeshStandardMaterial({ color: '#4a0805', emissive: '#ff2010', emissiveIntensity: 0, roughness: 0.3, transparent: true, opacity: 0.92, name: 'alarm_beacon' });
    add('beacon_base', new THREE.CylinderGeometry(0.035, 0.035, 0.02, 16), plateM, [0.05, 0.155, 0]);
    add('beacon', new THREE.SphereGeometry(0.032, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), lampMat, [0.05, 0.165, 0]);
    const light = new THREE.PointLight('#ff2a14', 0, 2.2, 2); light.position.set(0.25, 0.1, 0); g.add(light);
    // shake lines: 3 short arcs either side of the gong, flicking while it rings
    const lineM = new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const lines = [];
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const r = 0.15 + i * 0.035, a0 = s > 0 ? -0.55 : Math.PI - 0.55;
      const m = add(`ring_line_${s > 0 ? 'r' : 'l'}${i}`, new THREE.RingGeometry(r, r + 0.007, 18, 1, a0, 1.1), lineM, [0.07, 0, 0]); m.rotation.y = Math.PI / 2; m.castShadow = false; lines.push(m); }
    return { seat, g, gong, arm, lampMat, light, lineM, on: false, t0: 0 };
  });
  log?.('BUILD', { step: 'alarm_bells', where: 'left wall above the TV', y: +y.toFixed(2), wall_x: +wallX.toFixed(2), z: +bells[0].g.position.z.toFixed(2), count: 1, parts: 'plate, gong, clapper, beacon, red light, shake lines' });
  let t = 0; const by = new Set();
  return {
    bells,
    /** the one bell rings while any seat's alarm is on */
    ring(seat, on) { const b = bells[0]; if (on) by.add(seat); else by.delete(seat); const now = by.size > 0; if (b.on === now) return; b.on = now; b.t0 = t;
      log?.('GAME', { step: 'alarm_bell', seat: seat === 0 ? 'me' : 'opponent', ringing: b.on, bells: 1, look: b.on ? 'clapper 16 Hz, gong shiver, beacon flash, red wall light' : 'still' }); },
    get ringing() { return bells[0].on; },
    /** a camera spot near the table looking at the bell (the table out of sight) */
    view() { const p = bells[0].g.position; return { pos: [p.x + 2.3, p.y - 0.55, p.z + 0.55], target: [p.x + 0.05, p.y - 0.1, p.z], fov: 46 }; },
    update(time) {
      t = time;
      for (const b of bells) {
        if (!b.on) { if (b.arm.rotation.z !== 0) { b.arm.rotation.z = 0; b.gong.rotation.x = 0; b.lampMat.emissiveIntensity = 0; b.light.intensity = 0; b.lineM.opacity = 0; } continue; }
        const k = time - b.t0, hit = Math.sin(k * Math.PI * 2 * 16);
        b.arm.rotation.z = 0.22 + 0.16 * hit;   // the clapper hammers the gong
        b.gong.rotation.x = Math.sin(k * 90) * 0.035;   // the gong shivers
        const flash = (Math.sin(k * Math.PI * 2 * 2.2) > 0 ? 1 : 0.15);
        b.lampMat.emissiveIntensity = 3.2 * flash; b.light.intensity = 2.4 * flash;
        b.lineM.opacity = 0.35 + 0.55 * Math.abs(hit);
      }
    },
  };
}
