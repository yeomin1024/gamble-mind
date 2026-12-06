// VERSION: v1.6.0 — 2026-12-06 — the shock helmet (user 2026-12-06 "상대, 내쪽 천장에 전기충격 모자를 달아서 생명력 줄 때 모자가 내려와
//   머리에 씌어져서 전기충격 받도록 할건데" → images 67–71, then "전기충격 모자 만들고").
// One helmet over each seat, hung from a ceiling pulley by a thick rubber cable. play.js zap(): the loser's helmet drops onto the
// head (the opponent's floating face / my eye), crackles (blue sparks + a flickering light) for the hits, then winds back up.
// Parts: riveted iron dome (helmet_shell_metal, UV-tiled), round terminal plate on top (helmet_top_plate), wet sponge inside
// (helmet_sponge_lining), leather rim band + 2 chin straps (helmet_strap_leather), copper electrode bolts round the rim,
// rubber cable (helmet_cable_rubber) up to an iron pulley block on the ceiling. A missing image → plain dark colour (logged).
// Research/educational build — nothing here models a real device.
import * as THREE from 'three';

export const HELMET_IMAGES = { shell: 'helmet_shell_metal', plate: 'helmet_top_plate', sponge: 'helmet_sponge_lining', strap: 'helmet_strap_leather', cable: 'helmet_cable_rubber' };

function texMat(img, makeTex, rep, opts, fallback) {
  if (!img) return new THREE.MeshStandardMaterial({ color: fallback, roughness: opts.roughness ?? 0.8, metalness: opts.metalness ?? 0, side: opts.side ?? THREE.FrontSide });
  const t = makeTex(img, { repeat: true }); t.repeat.set(...rep);
  return new THREE.MeshStandardMaterial({ map: t, ...opts });
}

/** at: { rest: [x,y,z] (rim centre when lowered), up: rest height + lift, ceiling: y }, r: dome radius */
export function makeHelmet(name, imgs, makeTex, { rest, lift, ceiling, r = 0.2, spark = 1 }, log) {
  const M = {
    shell: texMat(imgs.shell, makeTex, [4, 2], { roughness: 0.55, metalness: 0.6 }, '#3b322a'),
    plate: imgs.plate ? new THREE.MeshStandardMaterial({ map: makeTex(imgs.plate, { repeat: false }), roughness: 0.5, metalness: 0.6 }) : new THREE.MeshStandardMaterial({ color: '#45403a', metalness: 0.6, roughness: 0.5 }),
    sponge: texMat(imgs.sponge, makeTex, [3, 2], { roughness: 1, side: THREE.BackSide }, '#5a4a2a'),
    strap: texMat(imgs.strap, makeTex, [8, 1], { roughness: 0.75 }, '#3a2416'),
    strapV: texMat(imgs.strap, makeTex, [1, 3], { roughness: 0.75 }, '#3a2416'),
    cable: texMat(imgs.cable, makeTex, [1, 12], { roughness: 0.7 }, '#141414'),
    copper: new THREE.MeshStandardMaterial({ color: '#b06a3a', roughness: 0.4, metalness: 0.85 }),
    iron: texMat(imgs.shell, makeTex, [1, 1], { roughness: 0.6, metalness: 0.6, color: '#8a8078' }, '#2e2a26'),
  };
  const root = new THREE.Group(); root.name = `${name}_helmet_rig`;
  const hat = new THREE.Group(); hat.name = `${name}_helmet`; root.add(hat);
  const add = (geo, mat, pos, parent = hat, n = 'part') => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.name = `${name}_helmet_${n}`; m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  // dome (open at the bottom), sponge inside, rim band, terminal plate, bolts, chin straps
  add(new THREE.SphereGeometry(r, 40, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), M.shell, [0, 0, 0], hat, 'shell');
  add(new THREE.SphereGeometry(r * 0.94, 32, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), M.sponge, [0, 0, 0], hat, 'sponge');
  add(new THREE.CylinderGeometry(r * 1.035, r * 1.05, 0.05, 40, 1, true), M.strap, [0, -0.005, 0], hat, 'rim');
  const pl = add(new THREE.CylinderGeometry(0.065, 0.075, 0.025, 32), [M.iron, M.plate, M.iron], [0, r + 0.004, 0], hat, 'top_plate');
  pl.geometry.rotateY(Math.PI / 2);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; add(new THREE.CylinderGeometry(0.011, 0.013, 0.02, 10).rotateZ(Math.PI / 2).rotateY(-a), M.copper, [Math.cos(a) * r * 1.06, 0.005, Math.sin(a) * r * 1.06], hat, 'electrode'); }
  for (const s of [-1, 1]) {   // chin straps hanging from the sides, a buckle on one
    const st = add(new THREE.BoxGeometry(0.008, 0.2, 0.035), M.strapV, [s * r * 1.04, -0.11, 0.02], hat, 'chin_strap'); st.rotation.z = s * 0.12;
    if (s > 0) add(new THREE.BoxGeometry(0.012, 0.03, 0.045), M.copper, [s * r * 1.06, -0.17, 0.02], hat, 'buckle');
  }
  // pulley block on the ceiling + cable down to the top plate (stretched every frame)
  const pulley = new THREE.Group(); pulley.position.set(rest[0], ceiling, rest[2]); root.add(pulley);
  add(new THREE.BoxGeometry(0.16, 0.06, 0.12), M.iron, [0, -0.03, 0], pulley, 'pulley_mount');
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 24).rotateX(Math.PI / 2), M.iron, [0, -0.11, 0], pulley, 'pulley_wheel');
  add(new THREE.BoxGeometry(0.012, 0.08, 0.05), M.iron, [-0.04, -0.09, 0], pulley, 'pulley_cheek'); add(new THREE.BoxGeometry(0.012, 0.08, 0.05), M.iron, [0.04, -0.09, 0], pulley, 'pulley_cheek');
  const cable = add(new THREE.CylinderGeometry(0.012, 0.012, 1, 10, 1, true), M.cable, [0, 0, 0], root, 'cable');
  // a slack loop of the same cable from the pulley to a ceiling hook (decor; never moves)
  const slack = new THREE.CatmullRomCurve3([[0, -0.11, 0], [0.3, -0.45, 0.05], [0.65, -0.12, 0.1]].map(p => new THREE.Vector3(...p)));
  add(new THREE.TubeGeometry(slack, 24, 0.011, 8), M.cable, [0, 0, 0], pulley, 'cable_slack');
  // sparks: additive blue streaks + a light, only while crackling
  const sparks = new THREE.Group(); sparks.visible = false; hat.add(sparks);
  const sMat = new THREE.MeshBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const bolts = Array.from({ length: 10 }, () => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.004 * spark, 0.06 * spark, 0.004 * spark), sMat); sparks.add(b); return b; });
  const zl = new THREE.PointLight('#8fcaff', 0, 2.2, 2); zl.position.set(0, -0.05, 0); hat.add(zl);
  const st = { k: 0, crackle: false };
  const restV = new THREE.Vector3(...rest), upV = restV.clone().add(new THREE.Vector3(0, lift, 0));
  const api = {
    root, hat, name,
    /** 0 = hanging up, 1 = on the head */
    set(k) { st.k = THREE.MathUtils.clamp(k, 0, 1); },
    get k() { return st.k; },
    crackle(on) { st.crackle = on; sparks.visible = on; if (!on) zl.intensity = 0; },
    update(t) {
      const e = st.k * st.k * (3 - 2 * st.k);
      hat.position.lerpVectors(upV, restV, e);
      hat.rotation.z = Math.sin(t * 0.7 + rest[2]) * 0.03 * (1 - e); hat.rotation.x = Math.sin(t * 0.5) * 0.02 * (1 - e);
      if (st.crackle) {
        hat.position.x += (Math.random() - 0.5) * 0.008; hat.position.y += (Math.random() - 0.5) * 0.006;
        zl.intensity = 1.5 + Math.random() * 4;
        for (const b of bolts) { const a = Math.random() * Math.PI * 2; b.position.set(Math.cos(a) * r * (0.9 + Math.random() * 0.25), -0.02 - Math.random() * 0.1, Math.sin(a) * r * (0.9 + Math.random() * 0.25)); b.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); b.scale.y = 0.4 + Math.random() * 1.6; b.visible = Math.random() > 0.35; }
      }
      // cable from the plate top to the pulley wheel
      const a = hat.position.clone().add(new THREE.Vector3(0, r + 0.02, 0)), b = new THREE.Vector3(rest[0], ceiling - 0.11, rest[2]);
      cable.position.copy(a).add(b).multiplyScalar(0.5); cable.scale.set(1, Math.max(0.01, b.y - a.y), 1);
    },
  };
  api.update(0);
  log('BUILD', { step: 'shock_helmet', seat: name, radius: r, rest: rest.map(v => +v.toFixed(2)).join(','), lift, ceiling, images: Object.entries(imgs).filter(([, v]) => v).map(([k]) => k).join('/') || 'none' });
  return api;
}
