// VERSION: v1.9.0 — 2026-12-06 — electricity reworked (user "전기 나오는것도 어색하니까 보완하고"): the random blue boxes are gone;
//   jagged arcs now run from the copper electrodes down over the head and between neighbouring electrodes (bright core ribbon +
//   wide soft glow, two crossed planes so they read from any side), each lives 40–110 ms and re-strikes, with branches; the light
//   flickers with them · smoke puffs rise from the plate and rim after a shock (user "연기가 나는 연출") · electrodes glow orange
//   and cool down · a `thud` when it lands on the head · seatTremble for the wearer's shiver
// v1.6.0 — 2026-12-06 — the shock helmet (user 2026-12-06 "상대, 내쪽 천장에 전기충격 모자를 달아서 생명력 줄 때 모자가 내려와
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
export function makeHelmet(name, imgs, makeTex, { rest, lift, ceiling, r = 0.2, spark = 1, front = 1, faceDepth = 0.2, faceArcs = true }, log) {   // v1.9.0 front: ±z the wearer faces · faceDepth: how far the face sticks out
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
  // v1.9.0 arcs: ARCS × (core + glow) ribbons of SEG segments, rebuilt in place when they re-strike
  const sparks = new THREE.Group(); sparks.visible = false; hat.add(sparks);
  const ARCS = 7, SEG = 9;
  const coreMat = new THREE.MeshBasicMaterial({ color: '#eaf6ff', transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const glowMat = new THREE.MeshBasicMaterial({ color: '#4f9bff', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const ribbon = (mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 4 * 3), 3));
    const ix = []; for (let pl = 0; pl < 2; pl++) for (let i = 0; i < SEG; i++) { const a = pl * (SEG + 1) * 2 + i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix);
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; sparks.add(m); return m; };
  const arcs = Array.from({ length: ARCS }, () => ({ core: ribbon(coreMat), glow: ribbon(glowMat), life: 0 }));
  const elec = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * r * 1.07, 0.005, Math.sin(a) * r * 1.07); });
  const fill = (m, pts, w) => { const P = m.geometry.attributes.position;
    for (let pl = 0; pl < 2; pl++) for (let i = 0; i <= SEG; i++) { const q = pts[i], o = pl ? [w, 0, 0] : [0, 0, w], b = pl * (SEG + 1) * 2 + i * 2, taper = 1 - 0.6 * i / SEG;
      P.setXYZ(b, q.x - o[0] * taper, q.y, q.z - o[2] * taper); P.setXYZ(b + 1, q.x + o[0] * taper, q.y, q.z + o[2] * taper); }
    P.needsUpdate = true; };
  function strike(a) {   // a new jagged path: electrode → down over the head (70 %) or → the next electrode along the rim
    const SIDE = [0, 1, 3, 4, 5, 7], i = faceArcs ? Math.floor(Math.random() * 8) : SIDE[Math.floor(Math.random() * SIDE.length)], from = elec[i];   // own view: no arc down the middle
    // down the face (in front of it — the wearer's front side), down the cheeks, or along the rim to the next electrode
    const roll = Math.random(), ang = (Math.random() - 0.5) * 2.2, rr = r * (0.55 + Math.random() * 0.35);
    const to = roll < 0.55 && faceArcs ?   // the wearer's own view (faceArcs false): arcs stay round the rim and the sides
      new THREE.Vector3(Math.sin(ang) * rr, -0.05 - Math.random() * 0.22, front * (Math.cos(ang) * rr * 0.6 + faceDepth * (0.6 + Math.random() * 0.4)))
      : roll < 0.8 ? new THREE.Vector3(from.x * 0.85, (faceArcs ? -0.12 : -0.04) - Math.random() * (faceArcs ? 0.15 : 0.05), from.z * 0.85)
      : elec[(i + (Math.random() < 0.5 ? 1 : 7)) % 8].clone();
    const len = from.distanceTo(to), pts = [];
    for (let k = 0; k <= SEG; k++) { const q = from.clone().lerp(to, k / SEG); if (k && k < SEG) q.add(new THREE.Vector3((Math.random() - 0.5), (Math.random() - 0.5), (Math.random() - 0.5)).multiplyScalar(len * 0.22)); pts.push(q); }
    fill(a.core, pts, 0.0045 * spark); fill(a.glow, pts, 0.022 * spark); a.life = 0.04 + Math.random() * 0.07; a.core.visible = a.glow.visible = true;
  }
  const zl = new THREE.PointLight('#8fcaff', 0, 2.2, 2); zl.position.set(0, -0.05, 0); hat.add(zl);
  // v1.9.0 smoke: soft grey puffs in world space (root has no transform), rising, growing, fading
  const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, 'rgba(225,225,225,0.85)'); gr.addColorStop(0.45, 'rgba(180,180,180,0.4)'); gr.addColorStop(1, 'rgba(120,120,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const puffs = [];
  const electrodes = []; hat.traverse(o => { if (/_electrode$/.test(o.name)) electrodes.push(o); });
  const hotMat = M.copper.clone(); hotMat.emissive = new THREE.Color('#ff5a10'); hotMat.emissiveIntensity = 0; for (const o of electrodes) o.material = hotMat;
  let heat = 0, lastT = null, thud = 0;
  const st = { k: 0, crackle: false };
  const restV = new THREE.Vector3(...rest), upV = restV.clone().add(new THREE.Vector3(0, lift, 0));
  const api = {
    root, hat, name,
    /** 0 = hanging up, 1 = on the head */
    set(k) { st.k = THREE.MathUtils.clamp(k, 0, 1); },
    get k() { return st.k; },
    crackle(on) { st.crackle = on; sparks.visible = on; if (!on) zl.intensity = 0; else heat = 1; },
    /** v1.9.0 smoke puffs from the plate and the rim (world space) */
    smoke(n = 12) { hat.updateMatrixWorld(true);
      for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0, color: '#d4d0c8' }));
        const a = Math.random() * Math.PI * 2, top = Math.random() < 0.4, loc = top ? new THREE.Vector3((Math.random() - 0.5) * 0.06, r + 0.02, (Math.random() - 0.5) * 0.06) : new THREE.Vector3(Math.cos(a) * r, 0.01, Math.sin(a) * r);
        m.position.copy(hat.localToWorld(loc)); m.userData = { age: -i * 0.08, life: 2.2 + Math.random() * 1.4, v: new THREE.Vector3((Math.random() - 0.5) * 0.05, 0.1 + Math.random() * 0.08, (Math.random() - 0.5) * 0.05), s0: 0.07 + Math.random() * 0.05 };
        m.scale.setScalar(0.001); root.add(m); puffs.push(m); }
      log('BUILD', { step: 'helmet_smoke', seat: name, puffs: n }, 'DEBUG'); },
    /** v1.9.0 the dome lands: a short bounce */
    thud() { thud = 1; },
    update(t) {
      const e = st.k * st.k * (3 - 2 * st.k);
      hat.position.lerpVectors(upV, restV, e);
      hat.rotation.z = Math.sin(t * 0.7 + rest[2]) * 0.03 * (1 - e); hat.rotation.x = Math.sin(t * 0.5) * 0.02 * (1 - e);
      const dt = lastT === null ? 0 : Math.min(0.1, Math.max(0, t - lastT)); lastT = t;
      if (thud > 0) { thud = Math.max(0, thud - dt * 4); hat.position.y += Math.sin((1 - thud) * Math.PI * 3) * 0.012 * thud; }
      if (st.crackle) {
        hat.position.x += (Math.random() - 0.5) * 0.008; hat.position.y += (Math.random() - 0.5) * 0.006;
        let lit = 0;
        for (const a of arcs) { a.life -= dt; if (a.life <= 0) { if (Math.random() < 0.75) strike(a); else { a.core.visible = a.glow.visible = false; a.life = 0.03 + Math.random() * 0.05; } } lit += a.core.visible ? 1 : 0; }
        zl.intensity = (0.6 + lit * 0.7) * (0.6 + Math.random() * 0.8);
        coreMat.opacity = 0.75 + Math.random() * 0.25;
      }
      heat = Math.max(0, heat - (st.crackle ? 0 : dt * 0.25)); hotMat.emissiveIntensity = heat * heat * 2.2;
      for (let i = puffs.length - 1; i >= 0; i--) { const m = puffs[i], u = m.userData; u.age += dt; if (u.age < 0) continue;
        const k = u.age / u.life; if (k >= 1) { root.remove(m); m.material.dispose(); puffs.splice(i, 1); continue; }
        m.position.addScaledVector(u.v, dt); u.v.x += (Math.random() - 0.5) * dt * 0.05; m.scale.setScalar(u.s0 + k * 0.45); m.material.opacity = Math.sin(Math.min(1, k * 4) * Math.PI / 2) * (1 - k) * 0.95; m.material.rotation += dt * 0.3; }
      // cable from the plate top to the pulley wheel
      const a = hat.position.clone().add(new THREE.Vector3(0, r + 0.02, 0)), b = new THREE.Vector3(rest[0], ceiling - 0.11, rest[2]);
      cable.position.copy(a).add(b).multiplyScalar(0.5); cable.scale.set(1, Math.max(0.01, b.y - a.y), 1);
    },
  };
  api.update(0);
  log('BUILD', { step: 'shock_helmet', seat: name, radius: r, rest: rest.map(v => +v.toFixed(2)).join(','), lift, ceiling, images: Object.entries(imgs).filter(([, v]) => v).map(([k]) => k).join('/') || 'none' });
  return api;
}
