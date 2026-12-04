// VERSION: v0.1.0 — 2026-12-04 — room + table geometry (no objects on the table)
// Coordinates: Godot/three metres, +Y up, +Z player, -Z opponent, origin = floor under table centre.
// Positions come from data/layout.json (table) and data/room_props.json (room props); extra
// dimensions mirror tools/build_models.py. Deliberately NOT built: glasses, lighters, bracelets,
// tags, inspection badges, cards (user request 2026-12-04 "테이블 위에 물건은 아직 만들지말고").
import * as THREE from './vendor/three.module.min.js';

const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);

// Box with UVs in metres (scale su × sv per texture tile), so tiled images keep their size.
function worldBox(w, h, d, su = 1, sv = su, ou = 0, ov = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
    let u, v;
    if (nx > 0.5) { u = p.getZ(i) * Math.sign(n.getX(i)); v = p.getY(i); }
    else if (ny > 0.5) { u = p.getX(i); v = -p.getZ(i) * Math.sign(n.getY(i)); }
    else { u = p.getX(i) * Math.sign(n.getZ(i)); v = p.getY(i); }
    uv.setXY(i, u / su + ou, v / sv + ov);
  }
  return g;
}

export function buildWorld(M, layout, props, opts = {}) {
  const root = new THREE.Group(); root.name = 'World';
  const room = new THREE.Group(); room.name = 'Room';
  const table = new THREE.Group(); table.name = 'Table';
  root.add(room, table);
  const anim = []; // per-frame callbacks (fan, pendant sway, smoke ...)
  const lights = {};
  let meshes = 0;

  const add = (parent, geo, mat, pos, rot, name, shadow = true) => {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    if (name) m.name = name;
    m.castShadow = shadow; m.receiveShadow = true;
    parent.add(m); meshes++;
    return m;
  };
  const box = (parent, s, mat, pos, rot, name, su = 1) => add(parent, worldBox(s[0], s[1], s[2], su), mat, pos, rot, name);
  // box whose +Z face (after rotation) shows a one-piece image; other faces use `side`
  const faceBox = (parent, s, face, side, pos, rot, name) => {
    const g = new THREE.BoxGeometry(s[0], s[1], s[2]);
    return add(parent, g, [side, side, side, side, face, side], pos, rot, name);
  };
  const cyl = (parent, r1, r2, h, mat, pos, rot, name, seg = 20) => add(parent, new THREE.CylinderGeometry(r1, r2, h, seg), mat, pos, rot, name);
  const ring = (parent, r, t, mat, pos, rot, name) => add(parent, new THREE.TorusGeometry(r, t, 8, 24), mat, pos, rot, name);
  const chain = (parent, top, links, step, r, t, mat, name) => {
    for (let j = 0; j < links; j++) {
      ring(parent, r, t, mat, [top[0], top[1] - j * step, top[2]], j % 2 ? [0, Math.PI / 2, 0] : [0, 0, 0], name);
    }
  };
  // band strip: band image tiles along X, spans the strip height in V
  const bandStrip = (parent, len, h, pos, rotY = 0, name = 'iron_band') => {
    const g = worldBox(len, h, 0.012, h * 1.5, h, 0, 0.5);
    return add(parent, g, M.band, pos, [0, rotY, 0], name);
  };
  const tube = (parent, pts, r, mat, name) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(V));
    return add(parent, new THREE.TubeGeometry(curve, Math.max(12, pts.length * 10), r, 6, false), mat, null, null, name);
  };

  // ================= ROOM =================
  const R = layout.room; // interior 7.4 × 3.3 × 6.8
  const [RX, RH, RZ] = R.interior_size, hx = RX / 2, hz = RZ / 2;
  const plane = (w, h, mat, pos, rot, tileW, tileH, name) => {
    const g = new THREE.PlaneGeometry(w, h);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tileW, uv.getY(i) * h / tileH);
    return add(room, g, mat, pos, rot, name, false);
  };
  plane(RX, RZ, M.floor, [0, 0, 0], [-Math.PI / 2, 0, 0], 1.8, 1.8, 'floor');
  plane(RX, RZ, M.ceiling, [0, RH, 0], [Math.PI / 2, 0, 0], 2.2, 2.2, 'ceiling');
  const wallTile = 2.2; // wall images are 1024×1536 = full 3.3 m height over 2.2 m width
  plane(RZ, RH, M.wall, [-hx, RH / 2, 0], [0, Math.PI / 2, 0], wallTile, RH, 'side_wall_left');
  plane(RZ, RH, M.wall, [hx, RH / 2, 0], [0, -Math.PI / 2, 0], wallTile, RH, 'side_wall_right');
  plane(RX, RH, M.ribbed, [0, RH / 2, -hz], [0, 0, 0], wallTile, RH, 'end_wall_back');
  plane(RX, RH, M.wall, [0, RH / 2, hz], [0, Math.PI, 0], wallTile, RH, 'end_wall_front');

  // structure: pilasters, ceiling beams, side pipes
  for (const x of [-2.45, 2.45, -hx + 0.14, hx - 0.14]) box(room, [0.28, RH, 0.22], M.iron, [x, RH / 2, -hz + 0.11], null, 'pilaster', 0.8);
  for (const z of [-2.55, 0, 2.55]) box(room, [RX, 0.22, 0.16], M.iron, [0, RH - 0.11, z], null, 'ceiling_beam', 0.8);
  for (const x of [-3.3, 3.3]) {
    cyl(room, 0.07, 0.07, 6.2, M.iron, [x, 3.02, -0.2], [Math.PI / 2, 0, 0], 'ceiling_pipe', 14);
    for (const z of [-2.7, -1, 0.8, 2.3]) box(room, [0.22, 0.1, 0.07], M.iron, [x, 3.09, z], null, 'pipe_bracket');
  }
  // vertical conduit pipes in corners
  for (const [x, z] of [[-hx + 0.12, -hz + 0.45], [hx - 0.12, -hz + 0.5], [-hx + 0.1, hz - 0.6]]) {
    cyl(room, 0.04, 0.04, RH, M.iron, [x, RH / 2, z], null, 'conduit', 10);
  }

  const P = Object.fromEntries(props.map(p => [p.id, p]));
  const built = [];
  const has = (id) => { if (P[id]) { built.push(id); return P[id]; } return null; };

  // --- steel door (back wall) ---
  let p = has('steel_door');
  if (p) {
    const [x, y, z] = p.position, [w, h] = p.size;
    faceBox(room, [w - 0.1, h - 0.06, 0.08], M.door, M.iron, [x, y - 0.03, z], null, 'steel_door');
    bandStrip(room, h, 0.08, [x - w / 2 + 0.03, y, z + 0.05], 0).rotation.z = Math.PI / 2;
    bandStrip(room, h, 0.08, [x + w / 2 - 0.03, y, z + 0.05], 0).rotation.z = Math.PI / 2;
    bandStrip(room, w, 0.08, [x, y + h / 2 - 0.02, z + 0.05]);
    cyl(room, 0.018, 0.018, 0.22, M.iron, [x + w / 2 - 0.17, y - 0.05, z + 0.08], null, 'door_handle', 10);
    if (M.door.userData.source !== 'image') {
      box(room, [0.55, 0.3, 0.02], M.black, [x, 1.98, z + 0.045], null, 'door_window');
      for (const dx of [-0.19, 0, 0.19]) cyl(room, 0.012, 0.012, 0.3, M.iron, [x + dx, 1.98, z + 0.06], null, 'door_bar', 8);
      const br = box(room, [1.35, 0.09, 0.03], M.iron, [x, 0.75, z + 0.06], [0, 0, 0.55], 'door_brace');
      br.scale.x = 0.95;
    }
  }

  // --- red alarm lamp ---
  p = has('alarm');
  if (p) {
    const [x, y, z] = p.position;
    box(room, [0.16, 0.08, 0.1], M.iron, [x, y - 0.12, z], null, 'alarm_base');
    add(room, new THREE.SphereGeometry(0.055, 16, 12), M.redLamp, [x, y, z + 0.02], null, 'alarm_lens', false);
    for (let j = 0; j < 4; j++) cyl(room, 0.004, 0.004, 0.16, M.iron, [x + Math.cos(j * 1.57) * 0.065, y, z + 0.02 + Math.sin(j * 1.57) * 0.065], null, 'alarm_cage', 6);
    const l = new THREE.PointLight('#ff2a14', 0.5, 2.2, 2);
    l.position.set(x, y, z + 0.15); room.add(l); lights.alarm = l;
  }

  // --- relay cabinet ---
  p = has('relay_cabinet');
  if (p) {
    const [x, y, z] = p.position, [w, h, d] = p.size;
    faceBox(room, [w, h, d], M.relay, M.iron, [x, y, z], null, 'relay_cabinet');
    if (M.relay.userData.source !== 'image') {
      for (const dx of [-0.2, 0.2]) {
        add(room, new THREE.PlaneGeometry(0.22, 0.19), M.dial, [x + dx, y + 0.38, z + d / 2 + 0.002], null, 'dial_face', false);
      }
      for (const dx of [-0.25, 0, 0.25]) {
        box(room, [0.08, 0.2, 0.05], M.black, [x + dx, y - 0.15, z + d / 2 + 0.02], null, 'relay_switch');
        add(room, new THREE.SphereGeometry(0.014, 10, 8), M.redLamp, [x + dx, y + 0.1, z + d / 2 + 0.01], null, 'relay_led', false);
      }
    }
    // cables from cabinet down to the floor
    for (const [dx, sag] of [[-0.25, 0.25], [0, 0.4], [0.22, 0.3]]) {
      tube(room, [[x + dx, y - h / 2, z], [x + dx + 0.05, y - h / 2 - sag, z + 0.12], [x + dx * 1.5, 0.05, z + 0.35], [x + dx * 2, 0.02, z + 0.7]], 0.012, M.bakelite, 'cable');
    }
  }

  // --- storage cage with coin tins (left wall) ---
  p = has('storage_cage');
  if (p) {
    const cx = -2.94, z0 = -2.4, z1 = -0.9;
    for (const z of [z0, z1]) box(room, [0.05, 2.5, 0.05], M.iron, [cx, 1.25, z], null, 'cage_post');
    for (const y of [0.05, 2.48]) box(room, [0.05, 0.04, z1 - z0], M.iron, [cx, y, (z0 + z1) / 2], null, 'cage_rail');
    for (let i = 1; i < 10; i++) cyl(room, 0.012, 0.012, 2.45, M.iron, [cx, 1.25, z0 + i * (z1 - z0) / 10], null, 'cage_bar', 8);
    for (const y of [0.35, 1.05, 1.85, 2.5]) box(room, [0.6, 0.035, 1.5], M.iron, [-3.25, y, -1.65], null, 'cage_shelf');
    const tinTop = M.iron;
    for (const y of [0.35, 1.05, 1.85]) {
      for (const z of [-2.15, -1.75, -1.35]) {
        add(room, new THREE.CylinderGeometry(0.11, 0.11, 0.22, 22), [M.tin, tinTop, tinTop], [-3.2, y + 0.128, z], null, 'coin_tin');
        add(room, new THREE.CylinderGeometry(0.1, 0.1, 0.16, 22), [M.tin, tinTop, tinTop], [-3.45, y + 0.098, z + 0.12], null, 'coin_tin');
      }
    }
    // padlock on the cage door
    box(room, [0.03, 0.12, 0.1], M.brass, [cx + 0.03, 1.15, -1.05], null, 'padlock');
    ring(room, 0.035, 0.008, M.iron, [cx + 0.03, 1.23, -1.05], [0, Math.PI / 2, 0], 'padlock_shackle');
  }

  // --- telephone shelf + rotary phone (left wall) ---
  p = has('telephone_shelf');
  if (p) {
    const [x, y, z] = p.position;
    box(room, p.size, M.wood, [x, y, z], null, 'telephone_shelf');
    for (const dz of [-0.22, 0.22]) box(room, [0.04, 0.25, 0.04], M.iron, [x - 0.3, y - 0.15, z + dz], [0, 0, -0.6], 'shelf_bracket');
    const by = y + 0.04;
    box(room, [0.26, 0.07, 0.22], M.bakelite, [x + 0.02, by + 0.035, z], null, 'phone_base');
    add(room, new THREE.CylinderGeometry(0.1, 0.13, 0.06, 20), M.bakelite, [x + 0.04, by + 0.095, z], [0, 0, 0.3], 'phone_body');
    add(room, new THREE.CylinderGeometry(0.06, 0.06, 0.012, 24), M.paper, [x + 0.09, by + 0.13, z], [0, 0, 0.3], 'phone_dial');
    const hs = new THREE.Group(); hs.position.set(x - 0.02, by + 0.16, z); room.add(hs);
    add(hs, new THREE.CylinderGeometry(0.018, 0.018, 0.2, 10), M.bakelite, [0, 0, 0], [Math.PI / 2, 0, 0], 'phone_handset');
    for (const dz of [-0.11, 0.11]) add(hs, new THREE.CylinderGeometry(0.035, 0.03, 0.05, 14), M.bakelite, [0, -0.02, dz], null, 'phone_cup');
    // coiled cord hanging below the shelf
    const path = new THREE.CatmullRomCurve3([V([x + 0.05, by + 0.03, z + 0.11]), V([x + 0.2, y - 0.25, z + 0.16]), V([x + 0.24, y - 0.6, z + 0.05]), V([x + 0.18, y - 0.3, z - 0.1]), V([x + 0.0, by + 0.1, z - 0.13])]);
    const coil = [];
    const N = 420;
    for (let i = 0; i <= N; i++) {
      const t = i / N, c = path.getPointAt(t), tg = path.getTangentAt(t);
      const a = new THREE.Vector3(0, 0, 1).cross(tg).normalize(), b = tg.clone().cross(a).normalize();
      const ang = t * 110;
      coil.push(c.add(a.multiplyScalar(Math.cos(ang) * 0.012)).add(b.multiplyScalar(Math.sin(ang) * 0.012)));
    }
    add(room, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), N, 0.0035, 5, false), M.bakelite, null, null, 'phone_cord');
  }

  // --- wall security CRT (left wall, high) ---
  p = has('crt_security');
  if (p) {
    const [x, y, z] = p.position, [w, h, d] = p.size;
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = Math.PI / 2 - 0.25; g.rotation.x = 0.18; room.add(g);
    faceBox(g, [d, h, w * 0.8], M.crt, M.cctv, [0, 0, 0], null, 'crt_security');
    box(g, [d * 0.8, h * 0.8, 0.25], M.cctv, [0, 0, -w * 0.4 - 0.1], null, 'crt_back');
    const st = opts.staticScreen;
    if (st) {
      const scr = add(g, new THREE.PlaneGeometry(d * 0.74, h * 0.62), new THREE.MeshBasicMaterial({ map: st.texture, toneMapped: false, color: '#9aa6a0' }), [-0.01, h * 0.1, w * 0.4 + 0.004], null, 'crt_static', false);
      scr.receiveShadow = false;
    }
    box(room, [0.5, 0.05, 0.05], M.iron, [x - 0.2, y - 0.26, z], null, 'crt_bracket');
    const gl = new THREE.PointLight('#a9c4d0', 0.35, 1.6, 2); gl.position.set(x + 0.5, y, z); room.add(gl); lights.crtGlow = gl;
  }

  // --- wall fan (right wall) ---
  p = has('wall_fan');
  if (p) {
    const [x, y, z] = p.position, s = p.size[1];
    faceBox(room, [s, s, 0.15], M.fan, M.iron, [x, y, z], [0, -Math.PI / 2, 0], 'wall_fan');
    const blades = new THREE.Group(); blades.position.set(x - 0.085, y, z); room.add(blades);
    for (let j = 0; j < 4; j++) {
      const b = add(blades, new THREE.BoxGeometry(0.01, 0.23, 0.09), M.iron, [0, 0, 0], null, 'fan_blade');
      b.geometry.translate(0, 0.13, 0); b.rotation.x = j * Math.PI / 2; b.rotation.y = 0.35;
    }
    cyl(blades, 0.04, 0.04, 0.04, M.iron, [0, 0, 0], [0, 0, Math.PI / 2], 'fan_hub', 12);
    for (const r of [0.08, 0.16, 0.25]) ring(room, r, 0.004, M.iron, [x - 0.1, y, z], [0, Math.PI / 2, 0], 'fan_grille');
    anim.push((t, dt) => { blades.rotation.x += dt * 2.4; });
  }

  // --- chain hoist + hanging shackles (right side) ---
  p = has('chain_hoist');
  if (p) {
    const [x, y, z] = p.position;
    cyl(room, 0.01, 0.01, 0.6, M.iron, [x, 3.0, z], null, 'hoist_rod', 8);
    box(room, [0.1, 0.22, 0.12], M.iron, [x, y, z], null, 'hoist_block');
    cyl(room, 0.09, 0.09, 0.04, M.iron, [x, y - 0.02, z], [Math.PI / 2, 0, 0], 'hoist_sheave', 20);
    chain(room, [x - 0.06, y - 0.15, z], 13, 0.08, 0.04, 0.008, M.iron, 'hoist_chain');
    add(room, new THREE.TorusGeometry(0.06, 0.012, 8, 20, Math.PI * 1.4), M.iron, [x - 0.06, y - 1.2, z], [0, 0, Math.PI * 0.8], 'hoist_hook');
    chain(room, [x + 0.25, y + 0.2, z + 0.35], 16, 0.07, 0.034, 0.007, M.iron, 'shackle_chain');
    ring(room, 0.065, 0.013, M.iron, [x + 0.25, y + 0.2 - 16 * 0.07 - 0.05, z + 0.35], [0, Math.PI / 2, 0], 'wall_shackle');
    chain(room, [x + 0.4, y + 0.2, z + 0.15], 12, 0.07, 0.034, 0.007, M.iron, 'shackle_chain');
    ring(room, 0.065, 0.013, M.iron, [x + 0.4, y + 0.2 - 12 * 0.07 - 0.05, z + 0.15], [0, 0.3, 0], 'wall_shackle');
  }

  // --- cash box shelf + ashtray with smoke (right wall) ---
  p = has('cashbox_shelf');
  if (p) {
    const [x, y, z] = p.position;
    box(room, p.size, M.wood, [x, y, z], null, 'cashbox_shelf');
    for (const dz of [-0.3, 0.3]) box(room, [0.04, 0.25, 0.04], M.iron, [x + 0.3, y - 0.15, z + dz], [0, 0, 0.6], 'shelf_bracket');
    faceBox(room, [0.35, 0.22, 0.3], M.cashbox, M.iron, [x - 0.02, y + 0.15, z - 0.12], [0, -Math.PI / 2, 0], 'cash_box');
    box(room, [0.025, 0.02, 0.14], M.iron, [x - 0.02, y + 0.27, z - 0.12], null, 'cash_box_handle');
    const ax = x - 0.12, az = z + 0.22, ay = y + 0.05;
    add(room, new THREE.CylinderGeometry(0.075, 0.065, 0.03, 20), M.ash, [ax, ay, az], null, 'ashtray');
    for (let j = 0; j < 4; j++) cyl(room, 0.006, 0.006, 0.05, M.butt, [ax + Math.cos(j * 1.9) * 0.03, ay + 0.02, az + Math.sin(j * 1.9) * 0.03], [0, j, 1.35], 'cigarette_butt', 6);
    if (opts.smoke) {
      const sm = opts.smoke([ax, ay + 0.03, az]);
      room.add(sm.object); anim.push(sm.update);
    }
  }

  // --- restraint chair (faces the table centre) ---
  p = has('restraint_chair');
  if (p) {
    const [x, , z] = p.position;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); room.add(g);
    box(g, [0.62, 0.1, 0.6], M.leather, [0, 0.5, 0], null, 'chair_seat');
    box(g, [0.62, 1.0, 0.1], M.leather, [0, 1.02, -0.27], [-0.06, 0, 0], 'chair_back');
    for (const lx of [-0.28, 0.28]) for (const lz of [-0.26, 0.26]) box(g, [0.05, 0.5, 0.05], M.iron, [lx, 0.25, lz], null, 'chair_leg');
    for (const lx of [-0.34, 0.34]) {
      box(g, [0.08, 0.06, 0.62], M.wood, [lx, 0.76, 0], null, 'chair_arm');
      box(g, [0.04, 0.26, 0.04], M.iron, [lx, 0.63, 0.25], null, 'chair_arm_post');
      box(g, [0.1, 0.075, 0.05], M.leather, [lx, 0.77, 0.08], null, 'arm_strap');
      box(g, [0.03, 0.03, 0.012], M.brass, [lx + Math.sign(lx) * 0.05, 0.77, 0.08], null, 'buckle');
    }
    box(g, [0.66, 0.07, 0.02], M.leather, [0, 1.1, -0.21], [-0.06, 0, 0], 'chest_strap');
    box(g, [0.04, 0.04, 0.012], M.brass, [0.2, 1.1, -0.2], null, 'buckle');
    for (const lx of [-0.2, 0.2]) box(g, [0.12, 0.06, 0.12], M.leather, [lx, 0.12, 0.3], null, 'ankle_strap');
  }

  // --- CCTV (right wall, near ceiling) ---
  p = has('cctv');
  if (p) {
    const [x, y, z] = p.position;
    box(room, [0.3, 0.04, 0.04], M.iron, [x + 0.25, y + 0.1, z], null, 'cctv_arm');
    const g = new THREE.Group(); g.position.set(x, y, z); room.add(g);
    g.lookAt(0, 0.9, 0); // aimed at the table
    box(g, [0.18, 0.15, 0.36], M.cctv, [0, 0, 0], null, 'cctv_body');
    box(g, [0.22, 0.02, 0.4], M.cctv, [0, 0.09, 0.02], null, 'cctv_hood');
    cyl(g, 0.05, 0.05, 0.05, M.black, [0, 0, 0.2], [Math.PI / 2, 0, 0], 'cctv_lens', 16);
    const led = add(g, new THREE.SphereGeometry(0.012, 8, 6), M.redLamp.clone(), [0.06, -0.04, 0.19], null, 'cctv_led', false);
    anim.push((t) => { led.material.emissiveIntensity = (t % 2) < 1.4 ? 3 : 0.2; });
  }

  // --- junction boxes + cables (not in room_props: wall clutter from the reference image) ---
  for (const [x, y, z, ry] of [[-hx + 0.07, 2.05, 0.75, Math.PI / 2], [hx - 0.07, 2.0, -0.95, -Math.PI / 2], [-1.0, 2.25, -hz + 0.07, 0]]) {
    faceBox(room, [0.32, 0.32, 0.12], M.jbox, M.iron, [x, y, z], [0, ry, 0], 'junction_box');
    const top = ry === 0 ? [x, y + 0.16, z] : [x, y + 0.16, z];
    cyl(room, 0.02, 0.02, RH - y - 0.16, M.iron, [top[0], (RH + y + 0.16) / 2, top[2]], null, 'conduit', 8);
  }
  for (const x of [-hx + 0.05, hx - 0.05]) {
    tube(room, [[x, 2.7, -3.2], [x, 2.45, -2.2], [x, 2.75, -1.0], [x, 2.5, 0.2], [x, 2.78, 1.4], [x, 2.55, 2.6]], 0.012, M.bakelite, 'wall_cable');
  }

  // --- pendant lamp (main light) ---
  p = has('pendant');
  const pendant = new THREE.Group(); pendant.name = 'pendant'; room.add(pendant);
  {
    const [x, y, z] = p ? p.position : [0, 2.8, 0];
    pendant.position.set(x, RH - 0.15, z);
    const ly = y - (RH - 0.15); // local y of shade centre
    chain(pendant, [0, -0.0, 0], 3, 0.07, 0.03, 0.006, M.iron, 'pendant_chain');
    const prof = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; prof.push(new THREE.Vector2(0.03 + 0.25 * Math.sin(t * Math.PI / 2) ** 1.3, 0.1 - t * 0.17)); }
    const shade = add(pendant, new THREE.LatheGeometry(prof, 28), M.iron, [0, ly, 0], null, 'pendant_shade');
    shade.material = M.iron.clone(); shade.material.side = THREE.DoubleSide;
    add(pendant, new THREE.SphereGeometry(0.045, 16, 12), M.bulb, [0, ly - 0.09, 0], null, 'pendant_bulb', false);
    for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4; cyl(pendant, 0.005, 0.005, 0.22, M.iron, [Math.cos(a) * 0.17, ly - 0.17, Math.sin(a) * 0.17], null, 'lamp_cage', 6); }
    ring(pendant, 0.17, 0.007, M.iron, [0, ly - 0.28, 0], [Math.PI / 2, 0, 0], 'lamp_cage_ring');
    const spot = new THREE.SpotLight('#ffb36a', 22, 7, Math.PI / 3.1, 0.65, 2);
    spot.position.set(0, ly - 0.1, 0);
    spot.target.position.set(0, -RH, 0.05);
    spot.castShadow = true;
    spot.shadow.mapSize.set(opts.shadowSize || 2048, opts.shadowSize || 2048);
    spot.shadow.bias = -0.0004; spot.shadow.normalBias = 0.02;
    spot.shadow.camera.near = 0.2; spot.shadow.camera.far = 6;
    pendant.add(spot, spot.target);
    const glow = new THREE.PointLight('#ffb060', 0.9, 1.6, 2); glow.position.set(0, ly + 0.02, 0); pendant.add(glow);
    lights.spot = spot; lights.bulbGlow = glow;
  }

  // ================= TABLE =================
  const T = layout.table;
  const topY = T.top_y; // 0.85 felt surface
  box(table, T.size, M.wood, [0, 0.744, 0], null, 'table_slab');
  const [fw, , fd] = T.felt_size;
  add(table, new THREE.BoxGeometry(fw, 0.012, fd), M.feltSide, [0, 0.844, 0], null, 'felt_body', false);
  const felt = add(table, new THREE.PlaneGeometry(fw, fd), M.feltTop, [0, topY + 0.0005, 0], [-Math.PI / 2, 0, 0], 'felt_top', false);
  felt.userData.outlines = M.feltTop.userData.outlines;
  for (const x of [-1.99, 1.99]) box(table, [0.22, 0.13, 2.7], M.wood, [x, 0.88, 0], null, 'side_rail');
  for (const z of [-1.29, 1.29]) box(table, [4.2, 0.13, 0.12], M.wood, [0, 0.88, z], null, 'end_rail');
  // riveted iron bands on the rail faces
  for (const z of [-1.352, 1.352]) bandStrip(table, 4.2, 0.05, [0, 0.9, z], 0, 'rail_band');
  for (const x of [-2.102, 2.102]) bandStrip(table, 2.7, 0.05, [x, 0.9, 0], Math.PI / 2, 'rail_band');
  // legs: square block + turned shaft + round foot
  for (const x of [-1.81, 1.81]) for (const z of [-1.06, 1.06]) {
    box(table, [0.2, 0.14, 0.2], M.wood, [x, 0.6, z], null, 'leg_block');
    add(table, new THREE.CylinderGeometry(0.075, 0.09, 0.42, 16), M.wood, [x, 0.32, z], null, 'leg');
    add(table, new THREE.CylinderGeometry(0.12, 0.14, 0.12, 18), M.wood, [x, 0.06, z], null, 'leg_foot');
    faceBox(table, [0.3, 0.3, 0.025], M.plate, M.iron, [x, 0.958, z], [-Math.PI / 2, 0, 0], 'corner_plate');
  }
  // front apron with carved suits panel, vents and knobs
  box(table, [4.05, 0.25, 0.13], M.wood, [0, 0.58, 1.25], null, 'front_apron');
  const apronUV = new THREE.PlaneGeometry(0.95, 0.24);
  if (M.apron.userData.source === 'image') {
    const uv = apronUV.attributes.uv; // use only the carved band (middle 30%) of the image
    for (let i = 0; i < uv.count; i++) uv.setY(i, 0.35 + uv.getY(i) * 0.3);
  }
  add(table, apronUV, M.apron, [0, 0.58, 1.3155], null, 'carved_suits', false);
  for (const x of [-1.62, 1.62]) {
    faceBox(table, [0.3, 0.17, 0.01], M.vent, M.iron, [x, 0.58, 1.318], null, 'vent_grille');
    cyl(table, 0.03, 0.03, 0.03, M.brass, [x + Math.sign(x) * -0.27, 0.58, 1.33], [Math.PI / 2, 0, 0], 'knob', 16);
  }
  box(table, T.divider_size, M.iron, T.divider_position, null, 'divider');
  // empty card racks (fixtures; the cards themselves are not built yet)
  for (const z of [-1.02, 1.02]) {
    box(table, [0.79, 0.06, 0.12], M.wood, [0, 0.88, z], null, 'card_rack');
    box(table, [0.75, 0.008, 0.012], M.black, [0, 0.911, z], null, 'card_rack_slot');
  }
  // chained shackles hanging from the front
  for (const x of [-1.05, 1.05]) {
    box(table, [0.08, 0.06, 0.012], M.iron, [x, 0.62, 1.318], null, 'shackle_plate');
    cyl(table, 0.008, 0.008, 0.07, M.iron, [x, 0.6, 1.355], [Math.PI / 2, 0, 0], 'eye_bolt', 6);
    chain(table, [x, 0.57, 1.39], 5, 0.055, 0.035, 0.008, M.iron, 'shackle_chain');
    ring(table, 0.1, 0.018, M.iron, [x, 0.23, 1.39], null, 'front_shackle');
  }
  // CRT consoles (left = stock, right = life), screen faces up and toward the player
  for (const mon of layout.monitors) {
    const [x, y, z] = mon.position, [w, h, d] = mon.size;
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.x = THREE.MathUtils.degToRad(mon.rotation_x_degrees);
    g.name = 'crt_' + mon.id; table.add(g);
    box(g, [w, h, d], M.iron, [0, 0, 0], null, mon.id + '_housing', 0.6);
    // riveted bezel
    bandStrip(g, h, 0.035, [-w / 2 + 0.0175, 0, d / 2 + 0.006], 0).rotation.z = Math.PI / 2;
    bandStrip(g, h, 0.035, [w / 2 - 0.0175, 0, d / 2 + 0.006], 0).rotation.z = Math.PI / 2;
    bandStrip(g, w, 0.07, [0, h / 2 - 0.035, d / 2 + 0.006]);
    bandStrip(g, w, 0.07, [0, -h / 2 + 0.035, d / 2 + 0.006]);
    const tex = mon.id === 'stock' ? opts.screens?.stockTexture : opts.screens?.lifeTexture;
    add(g, new THREE.PlaneGeometry(0.33, 1.72), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), [0, 0, d / 2 + 0.004], null, mon.id + '_screen', false);
    add(g, new THREE.PlaneGeometry(0.33, 1.72), M.glass, [0, 0, d / 2 + 0.008], null, mon.id + '_glass', false);
    // wedge support from the rail up to the raised far end
    const sh = new THREE.Shape([new THREE.Vector2(-0.9, 0.945), new THREE.Vector2(0.92, 0.945), new THREE.Vector2(0.92, 1.33)]);
    const wedge = add(table, new THREE.ExtrudeGeometry(sh, { depth: 0.38, bevelEnabled: false }), M.iron, [x - 0.19, 0, 0], [0, Math.PI / 2, 0], mon.id + '_support');
    wedge.position.x = x - 0.19;
    const col = mon.id === 'stock' ? '#9fd88a' : '#9fd88a';
    const l = new THREE.PointLight(col, 0.25, 1.1, 2); l.position.set(x, y + 0.35, z + 0.1); table.add(l);
    lights['crt_' + mon.id] = l;
  }

  // ---------- self-check (logged by main.js) ----------
  const names = [];
  root.traverse(o => { if (o.isMesh) names.push(o.name); });
  // item / card meshes must not exist yet (names as in tools/build_models.py)
  const forbidden = names.filter(n => /(glass_rim|glass_facet|glass_foot|liquid|lighter|_lid$|_wheel$|_cuff|clasp|_tag$|badge)/.test(n)
    || /^(opponent|player)_(rock|paper|scissors)/.test(n));
  const missingProps = props.map(q => q.id).filter(id => !built.includes(id));
  return {
    root, room, table, pendant, lights, anim,
    check: { meshes, outlines: felt.userData.outlines, monitors: layout.monitors.length, forbidden, builtProps: built.length, missingProps },
  };
}
