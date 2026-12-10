// VERSION: v1.12.0 — 2026-12-07 — 시계 (buildClock): twin-bell alarm clock for the 6th board cell (canvas dial, chrome bells, red body)
// v1.8.0 — 2026-12-06 — polygraph signal lamp (lamp / lamp_base / lamp_cage)
// v1.6.0 — 2026-12-06 — taser rebuilt (extruded pistol profile, UV-mapped casing image, cartridge face image, details)
// v0.7.0 — 2026-12-05 — taser, remote, detection-block sticker, hand-rest polygraph (code-built); base height arg
// v0.5.0 — 합선기 (short_circuiter) table item, built in code for the web viewer
// User (2026-12-05): "합선기 아이템 추가하고". data/layout.json puts it in each side's spare left-group slot
// (`*_left_r2c3`, next to the other electrical items: detector, polygraph, signal blocker). The repo GLBs do not
// contain it yet (tools/build_models.py has no `short_circuiter` branch — Blender is not available in this
// environment, so the Godot/GLB side is still to do), so for any slot whose prop has no GLB meshes the viewer
// builds it here with part names in the GLB style (`<slot>_short_circuiter_<part>`).
//
// Look: a hand-built hot-wiring box — blackened-steel case, stamped top plate (lightning mark, two scorched
// sockets), two copper terminal posts, a red flip guard over the arming toggle, and a red + a black jumper lead
// coiled out onto the felt ending in copper alligator clips. Size from data/table_items.json.
// Research/educational build — no gameplay effect is implemented.
import * as THREE from 'three';

// image key (materials.js IMAGE_FILES) → part; until ChatGPT delivers an image the part falls back to an existing
// GLB image (TEXTURE log: pending_chatgpt; audit: STAND_IN). Panel image layout (top = back edge of the box):
// sockets at 20 % / 80 % width, 83 % height; toggle plate at 50 % width, 28 % height.
export const SHORT_CIRCUITER_IMAGES = {
  panel: 'prop_short_circuit_panel', copper: 'prop_copper_terminal', redWire: 'prop_jumper_insulation_red',
};

export function buildShortCircuiter(slot, dims, mats, baseY = 0.853) {
  const [W, H, D] = dims;                    // overall footprint incl. leads: 0.20 × 0.07 × 0.26
  const id = `${slot.id}_short_circuiter`;
  const g = new THREE.Group(); g.name = id;
  g.position.set(slot.position[0], baseY, slot.position[2]);
  const add = adder(g, id);
  const cw = 0.15, ch = 0.05, cd = 0.11, cz = -0.05;            // case, set back so the leads lie in front
  add('case', new THREE.BoxGeometry(cw, ch, cd), mats.case, [0, ch / 2, cz]);
  const plate = add('panel', new THREE.PlaneGeometry(cw - 0.012, cd - 0.012), mats.panel, [0, ch + 0.0008, cz], [-Math.PI / 2, 0, 0]);
  plate.castShadow = false;
  // terminal posts + nuts (front edge of the plate)
  for (const x of [-0.042, 0.042]) {
    add('terminal', new THREE.CylinderGeometry(0.0075, 0.0085, 0.02, 16), mats.copper, [x, ch + 0.01, cz + 0.032]);
    add('terminal_nut', new THREE.CylinderGeometry(0.012, 0.012, 0.005, 6), mats.copper, [x, ch + 0.003, cz + 0.032]);
  }
  // arming toggle under a red flip guard, guard tipped open 55°
  add('toggle', new THREE.CylinderGeometry(0.003, 0.004, 0.022, 10), mats.steel, [0, ch + 0.011, cz - 0.022], [0.35, 0, 0]);
  const guard = new THREE.Group(); guard.position.set(0, ch + 0.002, cz - 0.045); guard.rotation.x = -0.95; g.add(guard);
  const gm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.046), mats.redGuard); gm.name = `${id}_guard`;
  gm.position.set(0, 0.006, 0.023); gm.castShadow = true; guard.add(gm);
  // jumper leads: post → over the case edge → loop on the felt → alligator clip
  const lead = (name, x0, side, mat) => {
    const pts = [[x0, ch + 0.02, cz + 0.032], [x0 + side * 0.01, ch + 0.035, cz + 0.06], [x0 + side * 0.03, 0.012, cz + 0.09],
      [x0 + side * 0.05, 0.005, cz + 0.15], [side * 0.012, 0.005, D / 2 - 0.035], [side * 0.03, 0.006, D / 2 - 0.02]].map(p => new THREE.Vector3(...p));
    add(name, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 48, 0.0042, 8, false), mat, [0, 0, 0]);
    const end = pts[pts.length - 1], dir = end.clone().sub(pts[pts.length - 2]).normalize();
    const clip = new THREE.Group(); clip.position.copy(end); clip.rotation.y = Math.atan2(dir.x, dir.z); g.add(clip);
    for (const [k, tilt] of [[0, 0.12], [1, -0.12]]) {          // two jaws, slightly open
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.004, 0.036), mats.copper); jaw.name = `${id}_clip`;
      jaw.position.set(0, 0.004 + k * 0.006, 0.02); jaw.rotation.x = tilt; jaw.castShadow = true; clip.add(jaw);
    }
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.0075, 0.02, 10).rotateX(Math.PI / 2), mat); boot.name = `${id}_clip_boot`;
    boot.position.set(0, 0.006, 0.002); clip.add(boot);
  };
  lead('lead_red', -0.042, -1, mats.redWire);
  lead('lead_black', 0.042, 1, mats.blackWire);
  return g;
}

// ---------- v0.7.0 items (user 2026-12-05 "테이저건, 리모컨, 탐지 차단 스티커 아이템 추가" · "거짓말 탐지기는 손을 얹어서
// 하는 간단한 형태로 다시"). Not in table_blockout.glb → built here, part names `<slot>_<prop>_<part>`.
// Image keys (materials.js): taserCasing, taserFront, remoteFace, blockSticker, handPlate, gauge — until ChatGPT
// delivers one, the caller passes an existing image marked STAND_IN (audit).
function adder(g, id) {
  return (name, geo, mat, pos, rot, parent = g) => {
    const m = new THREE.Mesh(geo, mat); m.name = `${id}_${name}`;
    m.position.set(...pos); if (rot) m.rotation.set(...rot);
    m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
}
const facesOwner = (slot) => (slot.owner === 'opponent' ? Math.PI : 0);   // front edge toward the owner's chair

// 테이저건 (v1.6.0 rebuilt — user 2026-12-06 "테이저건 모양도 디테일하지 않고 텍스처 이미지 적용 안된거 같은데 수정해"): a pistol-shaped
// stun gun lying on its side (profile up), grip toward the owner. The v0.7.0 box used the casing image as a 7 cm triplanar tile on a
// flat box, so it read as plain orange; now the casing is an extruded, bevelled profile with the image UV-mapped at 12 cm per tile
// (scratches and grime visible), the front cartridge carries prop_taser_front on its face, plus rubber grip panels, trigger + guard,
// electrodes, a safety switch, a red LED, a laser window and screws. Length ≈ 0.20 m × 1.15.
const shapeOf = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) s.lineTo(...p); s.closePath(); return s; };
function uvMat(base, tile) {   // a UV-mapped copy of an image material (ExtrudeGeometry UVs are in metres)
  if (!base?.map && !base?.uniforms) return base;
  const src = base.map || base.userData?.tex; if (!src) return base;
  const t = src.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / tile, 1 / tile); t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: t, roughness: base.roughness ?? 0.6, metalness: base.metalness ?? 0, name: (base.name || 'mat') + '_uv' });
}
export function buildTaser(slot, dims, mats, baseY = 0.853) {
  const id = `${slot.id}_taser`;
  const g = new THREE.Group(); g.name = id;
  g.position.set(slot.position[0], baseY, slot.position[2]); g.rotation.y = facesOwner(slot) + 0.25; g.scale.setScalar(1.15);
  const add = adder(g, id), T = 0.032, bev = 0.0035;
  // profile in (x forward, y up); laid flat: x → x, y → −z (profile top = away from the owner), extrusion → up
  const lay = (geo, y0 = 0) => { geo.rotateX(-Math.PI / 2); geo.translate(0, y0 + bev, 0); return geo; };
  const ext = (pts, depth, b = bev) => new THREE.ExtrudeGeometry(shapeOf(pts), { depth, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 8 });
  const casing = uvMat(mats.casing, 0.12) || mats.casing;
  const body = [[-0.078, 0.044], [0.07, 0.044], [0.078, 0.038], [0.078, 0.004], [0.07, -0.002], [-0.012, -0.002], [-0.03, -0.072], [-0.038, -0.082], [-0.07, -0.082],
    [-0.084, -0.07], [-0.07, -0.006], [-0.084, 0.03]];
  // origin moved into the barrel (click/hover tests aim at the first mesh's origin, which must be on the gun)
  add('body', lay(ext(body, T)).translate(0, 0, 0.021), casing, [0, 0, -0.021]);
  // rubber grip panels (both faces: only the top one is seen lying down, the bottom one keeps the silhouette when lifted)
  const grip = [[-0.066, -0.012], [-0.03, -0.012], [-0.04, -0.074], [-0.068, -0.074], [-0.078, -0.066]];
  add('grip_top', lay(ext(grip, 0.004, 0.0015), T), mats.grip, [0, 0, 0]);
  add('grip_bottom', lay(ext(grip, 0.004, 0.0015), -0.004 - 2 * bev), mats.grip, [0, 0, 0]);
  // front cartridge: dark block, its front face = the electrode plate image
  const cw = 0.03, ch = 0.05, cd = T + 2 * bev + 0.004;
  const cart = new THREE.BoxGeometry(cw, cd, ch);
  const faceMats = [mats.front, mats.dark, mats.dark, mats.dark, mats.dark, mats.dark];   // +x = front
  const c = add('cartridge', cart, faceMats, [0.078 + cw / 2 - 0.004, cd / 2, -0.021]);
  c.castShadow = true;
  for (const z of [-0.034, -0.008]) add('electrode', new THREE.CylinderGeometry(0.0032, 0.0032, 0.009, 12).rotateZ(Math.PI / 2), mats.steel, [0.078 + cw - 0.004 + 0.004, cd / 2, z]);
  add('cartridge_band', new THREE.BoxGeometry(0.004, cd + 0.001, ch + 0.001), mats.steel, [0.078 + 0.003, cd / 2, -0.021]);
  // trigger + guard (under the barrel, in front of the grip)
  add('trigger', lay(ext([[-0.004, -0.002], [0.004, -0.002], [0.0, -0.022], [-0.008, -0.02]], 0.008, 0.001), T / 2 - 0.004), mats.dark, [0, 0, 0]);
  add('guard', new THREE.TorusGeometry(0.019, 0.003, 6, 18, Math.PI * 0.9).rotateX(-Math.PI / 2), mats.dark, [0.004, T / 2 + bev, 0.006]);
  // details on the up face: safety switch, LED, laser window, screws, warning stripe
  const up = T + 2 * bev;
  add('safety', new THREE.BoxGeometry(0.014, 0.004, 0.007), mats.dark, [-0.05, up + 0.002, -0.032]);
  add('safety_dot', new THREE.CylinderGeometry(0.0022, 0.0022, 0.001, 10), new THREE.MeshStandardMaterial({ color: '#b3160c', roughness: 0.5 }), [-0.043, up + 0.0045, -0.032]);
  add('led', new THREE.SphereGeometry(0.0028, 10, 8), new THREE.MeshStandardMaterial({ color: '#ff3a24', emissive: '#ff1a0a', emissiveIntensity: 1.6, roughness: 0.3 }), [-0.062, up + 0.0005, -0.018]).castShadow = false;
  add('laser', new THREE.CylinderGeometry(0.0045, 0.0045, 0.012, 14).rotateZ(Math.PI / 2), mats.dark, [0.06, cd / 2, 0.006]);
  for (const [x, z] of [[-0.06, -0.036], [0.05, -0.036], [-0.055, -0.06]]) add('screw', new THREE.CylinderGeometry(0.0022, 0.0022, 0.0012, 8), mats.steel, [x, up + 0.0004, z]);
  add('stripe', new THREE.BoxGeometry(0.05, 0.0006, 0.006), new THREE.MeshStandardMaterial({ color: '#16120c', roughness: 0.9 }), [0.02, up + 0.0003, -0.039]);
  return g;
}

// 리모컨: old TV remote, face image on top (power button = far end), dark plastic body, laid slightly askew.
export function buildRemote(slot, dims, mats, baseY = 0.853) {
  const id = `${slot.id}_remote`;
  const g = new THREE.Group(); g.name = id;
  g.position.set(slot.position[0], baseY, slot.position[2]); g.rotation.y = facesOwner(slot) - 0.22;
  const add = adder(g, id), [w, h, d] = [0.052, 0.02, 0.172];
  add('body', new THREE.BoxGeometry(w, h, d), mats.body, [0, h / 2, 0]);
  add('face', new THREE.PlaneGeometry(w - 0.004, d - 0.006), mats.face, [0, h + 0.0006, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
  add('ir_window', new THREE.BoxGeometry(w * 0.6, h * 0.5, 0.003), mats.dark, [0, h * 0.55, -d / 2 - 0.001]);
  return g;
}

// 탐지 차단 스티커: a backing card with two foil stickers (one a little crooked).
export function buildBlockSticker(slot, dims, mats, baseY = 0.853) {
  const id = `${slot.id}_block_sticker`;
  const g = new THREE.Group(); g.name = id;
  g.position.set(slot.position[0], baseY, slot.position[2]); g.rotation.y = facesOwner(slot) + 0.12;
  const add = adder(g, id);
  add('backing', new THREE.BoxGeometry(0.11, 0.002, 0.15), mats.backing, [0, 0.001, 0]);
  add('sticker', new THREE.PlaneGeometry(0.072, 0.072), mats.sticker, [0, 0.0025, -0.036], [-Math.PI / 2, 0, 0]);
  add('sticker', new THREE.PlaneGeometry(0.072, 0.072), mats.sticker, [0.004, 0.0025, 0.038], [-Math.PI / 2, 0, 0.08]);
  return g;
}

export function buildOneshotDevice(slot, dims, mats, baseY) {
  const id = `${slot.id}_case`;
  const group = new THREE.Group();
  group.name = id;
  group.position.set(slot.position[0], baseY, slot.position[2]);
  group.scale.setScalar(0.54);
  group.rotation.y = facesOwner(slot) + 0.08;
  const add = adder(group, id);
  add('body', new THREE.BoxGeometry(0.073, 0.023, 0.092), mats.body, [0, 0.012, 0]);
  add('plate', new THREE.BoxGeometry(0.063, 0.002, 0.076), mats.plate, [0, 0.024, 0]);
  add('switch', new THREE.BoxGeometry(0.022, 0.008, 0.024), mats.body, [0, 0.028, 0.016]);
  const glass = new THREE.MeshStandardMaterial({ color: '#582521', roughness: 0.36, metalness: 0.2 });
  add('glass', new THREE.CylinderGeometry(0.007, 0.007, 0.004, 14), glass, [0, 0.026, -0.022]);
  for (const x of [-0.025, 0.025]) for (const z of [-0.029, 0.029]) {
    add('rivet', new THREE.SphereGeometry(0.0022, 8, 5), mats.plate, [x, 0.025, z]);
  }
  return group;
}

// 거짓말 탐지기 (hand-rest form): low steel box, hand-plate image on top (fingers away from the owner),
// round needle gauge sitting in the plate's hole at 80 % width / 50 % height.
export function buildHandPolygraph(slot, dims, mats, baseY = 0.853) {
  const id = `${slot.id}_polygraph`;
  const g = new THREE.Group(); g.name = id;
  g.position.set(slot.position[0], baseY, slot.position[2]); g.rotation.y = facesOwner(slot);
  const add = adder(g, id), [w, h, d] = [0.27, 0.05, 0.18];
  add('case', new THREE.BoxGeometry(w, h, d), mats.case, [0, h / 2, 0]);
  add('hand_plate', new THREE.PlaneGeometry(w - 0.008, d - 0.008), mats.plate, [0, h + 0.0006, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
  const gx = -(w - 0.008) / 2 + (w - 0.008) * 0.8;
  add('gauge_rim', new THREE.CylinderGeometry(0.028, 0.03, 0.012, 28), mats.rim, [gx, h + 0.006, 0]);
  add('gauge_face', new THREE.CircleGeometry(0.0245, 32), mats.gauge, [gx, h + 0.0122, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
  add('cable', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.1, 0.02, -d / 2], [-0.12, 0.01, -d / 2 - 0.04], [-0.06, 0.004, -d / 2 - 0.07]].map(p => new THREE.Vector3(...p))), 16, 0.004, 6), mats.dark, [0, 0, 0]);
  // v1.8.0 (user "거짓말 탐지기에 불들어 오는 부분 추가해서 초록색이면 속임수 사용안함, 빨간색이면 사용함"): a caged signal lamp on the
  //   far-left corner of the case, off (dark glass) until play.js lights it green / red with the result
  const lx = -w / 2 + 0.035, lz = -d / 2 + 0.035;
  add('lamp_base', new THREE.CylinderGeometry(0.019, 0.021, 0.01, 20), mats.rim, [lx, h + 0.005, lz]);
  const lamp = add('lamp', new THREE.SphereGeometry(0.016, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.6),
    new THREE.MeshStandardMaterial({ color: '#4a4a40', roughness: 0.25, metalness: 0.1, emissive: '#000000', emissiveIntensity: 0, transparent: true, opacity: 0.92 }), [lx, h + 0.008, lz]);
  lamp.castShadow = false;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4;   // wire cage
    add('lamp_cage', new THREE.TorusGeometry(0.0175, 0.0012, 4, 16, Math.PI), mats.rim, [lx, h + 0.008, lz], [0, a, 0]); }
  return g;
}

// 시계 (v1.12.0 — user 2026-12-07 "남은 물건에 자리에 시계 물건 추가"): a twin-bell wind-up alarm clock standing on two legs, dial toward the
// owner's chair. Red enamel body, chrome bezel / bells / hammer / handle, cream dial drawn here on a canvas (numerals 1–12, minute ticks,
// black hands at 10:10, red alarm hand) — no new image file. Height ≈ 0.12 m, so it does not hide the low objects behind it.
function clockDialTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), C = 256;
  x.fillStyle = '#efe6cf'; x.beginPath(); x.arc(C, C, 250, 0, Math.PI * 2); x.fill();
  const rg = x.createRadialGradient(C, C, 120, C, C, 256); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(60,40,10,0.35)'); x.fillStyle = rg; x.fill();   // aged edge
  x.strokeStyle = '#1b1712'; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 222 : 206; x.lineWidth = i % 5 ? 3 : 7;
    x.beginPath(); x.moveTo(C + Math.sin(a) * r0, C - Math.cos(a) * r0); x.lineTo(C + Math.sin(a) * 238, C - Math.cos(a) * 238); x.stroke(); }
  x.fillStyle = '#1b1712'; x.font = '700 52px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let h = 1; h <= 12; h++) { const a = h / 12 * Math.PI * 2; x.fillText(String(h), C + Math.sin(a) * 170, C - Math.cos(a) * 170 + 2); }
  const hand = (a, len, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(C - Math.sin(a) * 24, C + Math.cos(a) * 24); x.lineTo(C + Math.sin(a) * len, C - Math.cos(a) * len); x.stroke(); };
  hand((7 / 12) * Math.PI * 2, 120, 6, '#c0281c');                 // alarm hand (7 o'clock)
  hand((10 + 10 / 60) / 12 * Math.PI * 2, 120, 14, '#111');       // hour 10:10
  hand((10 / 60) * Math.PI * 2, 185, 9, '#111');                   // minute
  x.fillStyle = '#111'; x.beginPath(); x.arc(C, C, 16, 0, Math.PI * 2); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function buildClock(slot, dims, mats, baseY = 0.853) {
  const id = `${slot.id}_clock`;
  const g = new THREE.Group(); g.name = id;
  g.position.set(slot.position[0], baseY, slot.position[2]); g.rotation.y = facesOwner(slot) + 0.18;
  const add = adder(g, id), R = 0.042, D = 0.032, legH = 0.014, cy = legH + R;
  add('body', new THREE.CylinderGeometry(R, R, D, 40).rotateX(Math.PI / 2), mats.body, [0, cy, 0]);
  add('back', new THREE.CylinderGeometry(R * 0.86, R * 0.92, 0.008, 32).rotateX(Math.PI / 2), mats.chrome, [0, cy, -D / 2 - 0.003]);
  add('bezel', new THREE.TorusGeometry(R - 0.002, 0.0042, 10, 40), mats.chrome, [0, cy, D / 2]);
  const dialMat = new THREE.MeshStandardMaterial({ map: clockDialTex(), roughness: 0.55, metalness: 0, name: 'clock_dial' });
  add('dial', new THREE.CircleGeometry(R - 0.005, 40), dialMat, [0, cy, D / 2 + 0.0008]).castShadow = false;
  const glassMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.12, depthWrite: false, name: 'clock_glass' });
  add('glass', new THREE.SphereGeometry(R - 0.004, 32, 12, 0, Math.PI * 2, 0, 0.42).rotateX(Math.PI / 2), glassMat, [0, cy, D / 2 - 0.014]).castShadow = false;
  for (const sx of [-1, 1]) {   // bells (open side down), legs
    const a = sx * 0.62, bx = Math.sin(a) * (R + 0.006), by = cy + Math.cos(a) * (R + 0.006);
    add('bell', new THREE.SphereGeometry(0.021, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats.chrome, [bx, by, 0], [0, 0, -a]);
    add('bell_post', new THREE.CylinderGeometry(0.0025, 0.0025, 0.012, 8), mats.chrome, [Math.sin(a) * (R - 0.002), cy + Math.cos(a) * (R - 0.002), 0], [0, 0, -a]);
    add('leg', new THREE.CylinderGeometry(0.0035, 0.005, 0.022, 10), mats.chrome, [sx * R * 0.55, legH * 0.55, 0], [0, 0, sx * 0.45]);
    add('foot', new THREE.SphereGeometry(0.0055, 10, 8), mats.chrome, [sx * R * 0.62, 0.005, 0]);
  }
  add('hammer', new THREE.CylinderGeometry(0.0022, 0.0022, 0.03, 8), mats.chrome, [0, cy + R + 0.012, 0]);
  add('hammer_head', new THREE.SphereGeometry(0.0045, 10, 8), mats.chrome, [0, cy + R + 0.027, 0]);
  add('handle', new THREE.TorusGeometry(0.016, 0.0025, 8, 20, Math.PI), mats.chrome, [0, cy + R + 0.004, -0.004]);
  add('key', new THREE.BoxGeometry(0.022, 0.012, 0.003), mats.chrome, [0, cy, -D / 2 - 0.012]);
  return g;
}
