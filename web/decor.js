// VERSION: v0.5.0 — 2026-12-05 — cartons / drums / bucket use their own images once they arrive (audit stand-ins)
// v0.4.0 — set dressing around the walls + re-routed cables + chain link fix
// User (2026-12-05): "전선, 쇠사슬 수갑이 어색한 부분이 있는데 수정하고 오브젝트들 좀 더 적절하게 많이 사용해서
// 배경이 허전하지 않게 해봐".
// * Every surface here reuses an image already embedded in the repo GLBs (wood, rusted iron, aged paper,
//   blackened steel, cable jacket…) or a repo JPG (junction box, vent, ribbed sheet) — nothing new is invented.
// * Small props on shelves are clones of the real table items (bottle, glass, cigarette pack, lighter, notebook),
//   so they carry the same textures and need no extra download.
// * Placement is a data table (DECOR) kept clear of the room_props.json footprints, the door swing and the cable
//   runs; check() logs any overlap with those footprints.
import * as THREE from 'three';

// Room: x ±3.7, z ±3.4 (back wall z −3.4 is the dark opponent wall), floor 0, ceiling 3.3.
const DECOR = [
  // back corners (in front of the dark wall — they read as silhouettes with a warm rim)
  { kind: 'crate', pos: [-2.15, 0, -3.02], size: [0.62, 0.62, 0.62], ry: 0.08 },
  { kind: 'crate', pos: [-2.12, 0.62, -3.05], size: [0.5, 0.48, 0.5], ry: -0.22 },
  { kind: 'carton', pos: [-2.62, 0, -3.1], size: [0.42, 0.34, 0.36], ry: 0.3 },
  { kind: 'barrel', pos: [-1.35, 0, -3.02], r: 0.27, h: 0.88 },
  { kind: 'crate', pos: [2.2, 0, -3.0], size: [0.66, 0.6, 0.6], ry: -0.06 },
  { kind: 'carton', pos: [2.18, 0.6, -3.02], size: [0.46, 0.3, 0.38], ry: 0.18 },
  { kind: 'carton', pos: [2.22, 0.9, -3.0], size: [0.36, 0.26, 0.3], ry: -0.25 },
  { kind: 'barrel', pos: [1.05, 0, -3.12], r: 0.24, h: 0.82 },
  // player (door) wall — the door swing |x| < 1.0 stays clear
  { kind: 'shelf', pos: [-2.05, 1.55, 3.27], size: [1.2, 0.04, 0.26] },                    // wall shelf over the bench
  { kind: 'item', from: 'opponent_right_r1c1', pos: [-2.5, 1.57, 3.27], ry: 0 },           // glass on the shelf
  { kind: 'item', from: 'opponent_right_r1c3', pos: [-2.2, 1.57, 3.25], ry: 0.3 },         // cigarette pack on the shelf
  { kind: 'carton', pos: [-1.72, 1.57, 3.25], size: [0.34, 0.24, 0.22], ry: -0.08 },
  { kind: 'bench', pos: [-2.05, 0, 3.12], size: [1.4, 0.42, 0.4] },
  { kind: 'item', from: 'opponent_right_r1c2', pos: [-2.45, 0.42, 3.1], ry: 0.4 },        // bottle on the bench
  { kind: 'item', from: 'opponent_left_r2c2', pos: [-1.75, 0.42, 3.08], ry: -0.3 },        // notebook on the bench
  { kind: 'bucket', pos: [1.3, 0, 3.08], r: 0.16, h: 0.3 },
  { kind: 'carton', pos: [2.3, 0, 3.05], size: [0.5, 0.4, 0.42], ry: 0.12 },
  { kind: 'carton', pos: [2.28, 0.4, 3.06], size: [0.4, 0.32, 0.34], ry: -0.2 },
  // shelves and cabinet tops on the side walls: clones of the real table items
  { kind: 'item', from: 'opponent_right_r1c3', pos: [-2.98, 1.08, -0.47], ry: 0.6 },       // cigarette pack, phone shelf
  { kind: 'item', from: 'opponent_right_r1c1', pos: [-3.32, 1.08, 0.0], ry: 0 },           // glass, phone shelf
  { kind: 'item', from: 'opponent_right_r2c1', pos: [-3.25, 1.04, 0.38], ry: 1.1 },        // lighter, drawers
  { kind: 'item', from: 'opponent_right_r1c3', pos: [-3.45, 1.04, 0.66], ry: -0.4 },       // cigarette pack, drawers
  { kind: 'item', from: 'opponent_right_r1c2', pos: [3.12, 1.24, 0.46], ry: 0 },           // bottle, cash shelf
  { kind: 'item', from: 'opponent_left_r2c2', pos: [3.42, 1.24, -0.16], ry: 1.4 },         // notebook, cash shelf
  { kind: 'item', from: 'opponent_right_r1c1', pos: [-3.3, 0.8, 2.86], ry: 0 },            // glass on the intake boxes
  // wall vents and the junction box the right-wall cables run into
  { kind: 'vent', pos: [-3.695, 2.45, 0.35], size: [0.5, 0.3], face: [1, 0, 0] },
  { kind: 'vent', pos: [3.695, 2.5, 1.2], size: [0.5, 0.3], face: [-1, 0, 0] },
  { kind: 'jbox', pos: [3.62, 1.12, -0.72], size: [0.14, 0.4, 0.3], face: [-1, 0, 0] },
];

export function buildDecor(ctx) {
  const { root, table, byName, tri, L, log } = ctx;
  const group = new THREE.Group(); group.name = 'Decor';
  root.add(group);
  const mesh = (geo, mat, pos, ry = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.y = ry;
    m.castShadow = m.receiveShadow = true; group.add(m); return m;
  };
  const markStandIn = (m, want) => { if (m) m.userData.standIn = want; return m; };   // audit.js: STAND_IN
  const M = {
    wood: tri('wood_planks_dark', [0.55, 0.55, 0.55], 0.85, 0) || tri('wood', [0.55, 0.55, 0.55], 0.85, 0),
    iron: tri('iron', [0.5, 0.5, 0.5], 0.75, 0.35),
    paper: L.cardboard || markStandIn(tri('prop_aged_paper', [0.5, 0.5, 0.5], 0.95, 0, '#c9b48e'), 'decor_cardboard_box'),
    steel: tri('prop_blackened_steel', [0.45, 0.45, 0.45], 0.7, 0.4),
    cable: tri('room_cable_jacket', [0.22, 0.22, 0.22], 0.55, 0),
  };
  // drum side wraps once around the cylinder (Three's cylinder UVs: u = around, v = height); bucket = galvanised
  M.drum = L.uvTex?.drum ? new THREE.MeshStandardMaterial({ map: Object.assign(L.uvTex.drum.clone(), { flipY: true, needsUpdate: true }), roughness: 0.7, metalness: 0.4, name: 'decor_oil_drum_side' })
    : markStandIn(tri('iron', [0.5, 0.5, 0.5], 0.75, 0.35, '#fffffe'), 'decor_oil_drum_side');
  M.bucket = L.galv || markStandIn(tri('prop_blackened_steel', [0.45, 0.45, 0.45], 0.7, 0.4, '#fffffe'), 'decor_galvanized_metal');
  M.bucket.side = THREE.DoubleSide;
  M.tape = tri('prop_aged_paper', [0.3, 0.3, 0.3], 0.6, 0, '#d8c08a');   // yellowed packing tape (paper grain reads as tape)
  const counts = {};
  const placed = [];

  // ---------- containers, furniture, panels ----------
  for (const d of DECOR) {
    counts[d.kind] = (counts[d.kind] || 0) + 1;
    if (d.kind === 'crate' || d.kind === 'carton') {
      const [w, h, dep] = d.size;
      const box = mesh(new THREE.BoxGeometry(w, h, dep), d.kind === 'crate' ? M.wood : M.paper, [d.pos[0], d.pos[1] + h / 2, d.pos[2]], d.ry);
      if (d.kind === 'crate') {   // corner battens + a cross plank so it reads as a crate, not a block
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, h + 0.004, 0.05), M.wood);
          b.position.set(sx * (w / 2 - 0.022), 0, sz * (dep / 2 - 0.022)); b.castShadow = true; box.add(b);
        }
        for (const sz of [-1, 1]) {
          const p = new THREE.Mesh(new THREE.BoxGeometry(w * 1.2, 0.07, 0.02), M.wood);
          p.position.set(0, 0, sz * (dep / 2 + 0.008)); p.rotation.z = Math.atan2(h, w) * sz; p.scale.x = Math.hypot(w, h) / (w * 1.2) * 0.92; box.add(p);
        }
      } else {                    // tape strip across the carton lid
        const t = new THREE.Mesh(new THREE.BoxGeometry(w * 0.16, 0.004, dep + 0.004), M.tape);
        t.position.y = h / 2; box.add(t);
      }
      placed.push(box);
    } else if (d.kind === 'barrel' || d.kind === 'bucket') {
      const b = mesh(new THREE.CylinderGeometry(d.r, d.r * (d.kind === 'bucket' ? 0.82 : 0.95), d.h, 28, 1, d.kind === 'bucket'), d.kind === 'barrel' ? M.drum : M.bucket, [d.pos[0], d.h / 2, d.pos[2]]);
      if (d.kind === 'barrel') {
        for (const y of [-0.32, 0, 0.32]) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(d.r * 1.005, 0.012, 6, 32).rotateX(Math.PI / 2), M.steel);
          ring.position.y = y * d.h; b.add(ring);
        }
        const lid = new THREE.Mesh(new THREE.CircleGeometry(d.r * 0.96, 28).rotateX(-Math.PI / 2), M.steel); lid.position.y = d.h / 2 + 0.002; b.add(lid);
      } else {
        const handle = new THREE.Mesh(new THREE.TorusGeometry(d.r * 0.98, 0.006, 6, 24, Math.PI), M.iron); handle.position.y = d.h / 2; handle.rotation.y = 0.5; b.add(handle);
      }
      placed.push(b);
    } else if (d.kind === 'bench') {
      const [w, h, dep] = d.size;
      const top = mesh(new THREE.BoxGeometry(w, 0.05, dep), M.wood, [d.pos[0], h - 0.025, d.pos[2]]);
      for (const sx of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, h - 0.05, dep * 0.85), M.wood);
        leg.position.set(sx * (w / 2 - 0.1), -(h - 0.05) / 2 - 0.025, 0); leg.castShadow = true; top.add(leg);
      }
      placed.push(top);
    } else if (d.kind === 'shelf') {
      const [w, h, dep] = d.size;
      const top = mesh(new THREE.BoxGeometry(w, h, dep), M.wood, [d.pos[0], d.pos[1] - h / 2, d.pos[2]]);
      for (const sx of [-1, 1]) {   // L brackets into the wall behind (+Z)
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, dep * 0.9), M.iron);
        b.position.set(sx * (w / 2 - 0.12), -0.1, 0); b.castShadow = true; top.add(b);
      }
      placed.push(top);
    } else if (d.kind === 'vent' || d.kind === 'jbox') {
      const n = new THREE.Vector3(...d.face);
      if (d.kind === 'jbox') {
        const [dx, h, w] = d.size;
        const body = mesh(new THREE.BoxGeometry(dx, h, w), M.steel, d.pos);
        if (L.jbox) {
          const f = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.96, h * 0.96), L.jbox);
          f.position.copy(n).multiplyScalar(dx / 2 + 0.002); f.lookAt(f.position.clone().add(n)); body.add(f);
        }
        placed.push(body);
      } else {
        const p = mesh(new THREE.PlaneGeometry(...d.size), L.vent || M.iron, d.pos);
        p.lookAt(p.position.clone().add(n)); p.castShadow = false;
      }
    } else if (d.kind === 'item') {
      const g = cloneItem(table, d.from);
      if (!g) { log('DECOR', { kind: 'item', from: d.from, result: 'source item not found' }, 'WARNING'); continue; }
      g.position.set(...d.pos); g.rotation.y = d.ry || 0; group.add(g);
    }
  }

  // ---------- cables: re-route the ones that floated in the air ----------
  // GLB `wall_cable` ends hung loose in mid-air and `right_wall_droop` ran ~0.6 m off the wall. Both are hidden and
  // rebuilt here as tubes tied to the ceiling-pipe brackets and the wall, ending inside equipment.
  const hidden = [];
  for (const n of ['wall_cable', 'right_wall_droop']) for (const o of byName(n)) { o.visible = false; hidden.push(o.name); }
  const tube = (pts, r) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal');
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(24, pts.length * 14), r, 8, false), M.cable);
    m.castShadow = true; m.receiveShadow = true; group.add(m); return m;
  };
  const brackets = [-2.7, -1.0, 0.8, 2.3];         // tools/build_models.py pipe_bracket z positions
  let cables = 0;
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const x = side * (3.24 + k * 0.06), y = 2.96 - k * 0.012, sag = 0.16 + k * 0.07;
      const pts = [[side * 3.69, 2.93 - k * 0.04, -3.25], [x, y, -3.0]];
      for (let i = 0; i < brackets.length; i++) {
        pts.push([x, y, brackets[i]]);
        if (i < brackets.length - 1) pts.push([x + side * 0.02, y - sag, (brackets[i] + brackets[i + 1]) / 2]);
      }
      // last bracket → down into the equipment under it (left: intake lockers, right: breaker column)
      if (side < 0) pts.push([x, 2.6, 2.42], [-3.36 + k * 0.05, 2.06, 2.36]);
      else pts.push([x, 2.75, 2.5], [3.4 - k * 0.05, 2.46, 2.62]);
      tube(pts, 0.016); cables++;
    }
  }
  for (let i = 0; i < 3; i++) {                    // right wall: pipe → down the wall face → junction box → cabinet leads
    const dz = i * 0.07;
    tube([[3.3, 2.95, 0.84 + dz], [3.52, 2.82, 0.55 + dz], [3.655, 2.45, 0.05 + dz], [3.66, 1.9, -0.58 + dz], [3.66, 1.33, -0.66 + dz]], 0.019); cables++;
    tube([[3.66, 0.92, -0.66 + dz], [3.66, 0.35, -0.8 + dz], [3.62, 0.06, -1.0 - dz], [3.1, 0.05, -1.22 - dz], [2.98, 0.2, -1.48 - dz * 3], [3.0, 0.38, -1.62 - i * 0.2]], 0.019); cables++;
  }

  // ---------- chains: the hoist chain alternated vertical / FLAT rings, which read as "oIoIoI" ----------
  // Real chain links alternate between two vertical planes: turn every flat ring 90° up into the YZ plane.
  let links = 0;
  const qz = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
  const box = new THREE.Box3(), c = new THREE.Vector3(), sz = new THREE.Vector3();
  for (const o of byName('hoist_chain')) {
    box.setFromObject(o); box.getSize(sz); box.getCenter(c);
    if (sz.y > Math.max(sz.x, sz.z) * 0.5) continue;           // already vertical
    // flat ring (XZ plane) → stand it up in the YZ plane: rotate 90° about world Z around its centre
    o.updateMatrixWorld(); const parentInv = new THREE.Matrix4().copy(o.parent.matrixWorld).invert();
    const world = o.matrixWorld.clone();
    const rot = new THREE.Matrix4().makeTranslation(c.x, c.y, c.z).multiply(new THREE.Matrix4().makeRotationFromQuaternion(qz)).multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z));
    parentInv.multiply(rot).multiply(world).decompose(o.position, o.quaternion, o.scale);
    links++;
  }

  // ---------- ceiling cuffs: rebuilt so they actually hang from the chain ----------
  // GLB: the two connector rings of the 2-cuff bundle floated side by side below the last link and every cuff was a
  // plain ring. Now: last link → shackle → short oval-link chain(s) → cuff (flat band + hinge + lock housing).
  const cuffParts = [];
  for (const n of ['ceiling_cuff_connector', 'ceiling_empty_cuff', 'ceiling_cuff_lock']) for (const o of byName(n)) { o.visible = false; cuffParts.push(o); }
  let cuffsBuilt = 0;
  const ovalLink = (a, b, flip) => {             // one small oval link spanning a→b
    const dir = new THREE.Vector3().subVectors(b, a), len = dir.length();
    const geo = new THREE.TorusGeometry(0.016, 0.0045, 6, 16); geo.scale(1, Math.max(1, len / 0.032), 1);
    const l = new THREE.Mesh(geo, M.steel);
    l.position.copy(a).add(b).multiplyScalar(0.5);
    l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    if (flip) l.rotateY(Math.PI / 2);
    l.castShadow = true; group.add(l); return l;
  };
  const cuff = (top, yaw, tilt) => {            // `top` = hinge point the chain attaches to
    const g = new THREE.Group(); g.position.copy(top); g.rotation.set(0, yaw, tilt); group.add(g);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 8, 32).scale(1, 1.08, 1.9), M.steel);
    band.position.y = -0.064; band.castShadow = true; g.add(band);
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.022, 0.032), M.iron); hinge.position.y = -0.012; g.add(hinge);
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.058, 0.034), M.iron); lock.position.set(0.05, -0.07, 0); g.add(lock);
    const key = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.004, 10).rotateZ(Math.PI / 2), M.steel); key.position.set(0.067, -0.065, 0); g.add(key);
    cuffsBuilt++;
  };
  for (const b of ctx.cuffs || []) {
    const [x, y, z] = b.position;
    const endX = x + (b.links - 1) * 0.004, endY = y - 0.027 - (b.links - 1) * 0.071;   // tools/build_models.py
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 18), M.iron);
    shackle.position.set(endX, endY - 0.062, z); shackle.rotation.y = Math.PI / 2; shackle.castShadow = true; group.add(shackle);
    const sBottom = new THREE.Vector3(endX, endY - 0.082, z);
    if (b.cuffs === 1) {
      const top = sBottom.clone().add(new THREE.Vector3(0, -0.04, 0));
      ovalLink(sBottom, top, false); cuff(top, 0.35 * Math.sign(x || 1), 0.05);
    } else {
      for (let i = 0; i < b.cuffs; i++) {
        const side = i - (b.cuffs - 1) / 2;       // −0.5, +0.5
        const mid = sBottom.clone().add(new THREE.Vector3(side * 0.05, -0.035, 0));
        const top = sBottom.clone().add(new THREE.Vector3(side * 0.11, -0.075, 0));
        ovalLink(sBottom, mid, false); ovalLink(mid, top, true);
        cuff(top, 0.25 + i * 0.5, side * 0.35);
      }
    }
  }

  // ---------- overlap check against room_props footprints ----------
  const hits = [];
  const pb = new THREE.Box3(), db = new THREE.Box3();
  for (const p of ctx.props) {
    const s = p.size; pb.setFromCenterAndSize(new THREE.Vector3(...p.position), new THREE.Vector3(...s).multiplyScalar(0.98));
    for (const m of placed) { db.setFromObject(m); if (db.intersectsBox(pb)) hits.push(`${m.geometry.type}@${m.position.toArray().map(v => v.toFixed(2)).join(',')}~${p.id}`); }
  }
  log('DECOR', { objects: DECOR.length, kinds: Object.entries(counts).map(([k, v]) => `${k}:${v}`).join(','), cables_rebuilt: cables, cables_hidden: hidden.length, cuffs_rebuilt: cuffsBuilt, cuff_parts_hidden: cuffParts.length, hoist_links_turned: links, overlaps: hits.join(';') || 'none' }, hits.length ? 'WARNING' : 'INFO');
  return { group, counts, overlaps: hits };
}

// Copy one table item (all its meshes except slot paint, tag and badge) into a group whose origin is the item's
// bottom centre, so it can be set down on any surface.
function cloneItem(table, slotId) {
  const parts = [];
  table.traverse(o => {
    if (o.isMesh && o.name.startsWith(slotId + '_') && !/_(paint_\d|tag|badge|badge_plate)(\.\d+)?$/.test(o.name)) parts.push(o);
  });
  if (!parts.length) return null;
  const bb = new THREE.Box3(); for (const p of parts) bb.expandByObject(p);
  const base = new THREE.Vector3((bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2);
  const g = new THREE.Group(); g.name = 'decor_' + slotId;
  for (const p of parts) {
    const m = p.clone(); p.matrixWorld.decompose(m.position, m.quaternion, m.scale); m.position.sub(base); m.name = 'decor_' + p.name;
    m.castShadow = true; g.add(m);
  }
  return g;
}
