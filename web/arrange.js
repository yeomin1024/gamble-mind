// VERSION: v0.7.0 — 2026-12-05 — table re-arrangement + wooden board (data/table_arrangement.json)
// User (2026-12-05): "왼쪽 6칸에는 거짓말탐지기, 합선기, 돋보기, 전파 차단기, 테이저건, 탐지기 놓고 오른쪽 아래 3칸 영역은
// 나무판으로 대체해서 나무판을 하얀색 테두리 6칸으로 다시 나눠서 물건 6개 올려놓고 오른쪽 위에 3칸 영역은 경보 스위치,
// 리모컨, 탐지 차단 스티커를 놓는걸로".
// table_blockout.glb still has the old arrangement (data/layout.json). This module, run after decor.js has cloned its
// shelf props, (1) moves the GLB item parts of every prop to its new slot and renames them `<new slot>_<part>`,
// (2) removes the GLB trace-paper polygraph (replaced by the code-built hand-rest form) and the markers of the
// three replaced slots, (3) lays a wooden board with 6 white-line cells and an unchecked badge per cell.
// Returns the new slot list (same shape as layout.slots) for the hand-off check; items that are not in the GLB are
// left to the code builders (scene.js → items.js).
import * as THREE from 'three';

const MARKER = /_(paint_\d|tag|badge|badge_plate)(\.\d+)?$/;
export const ARR_SLOT_RE = /^(opponent|player)_(left|right|board)_r\dc\d_/;

export function applyArrangement({ table, layout, arr, mats, log }) {
  const legacy = layout.slots;
  const top = layout.table.top_y;
  const byId = Object.fromEntries(legacy.map(s => [s.id, s]));
  // GLB item parts per legacy slot (collected before anything moves: old and new ids overlap)
  const parts = {};
  table.traverse(o => {
    if (!o.isMesh) return;
    const s = legacy.find(x => o.name.startsWith(x.id + '_'));
    if (s) (parts[s.id] ||= { items: [], markers: [] })[MARKER.test(o.name) ? 'markers' : 'items'].push(o);
  });
  const slots = [], moved = [], removed = [];
  const board = arr.board, bh = board.size[1];
  for (const owner of ['opponent', 'player']) {
    // plain slots keep their legacy position and markers
    for (const [key, prop] of Object.entries(arr.slots)) {
      const s = byId[`${owner}_${key}`];
      slots.push({ ...s, prop, base_y: top });
    }
    // board cells: x of the replaced slots, two rows around the replaced row's centre
    const rep = board.replaces.map(k => byId[`${owner}_${k}`]);
    const cz = rep[0].position[2], cx = rep.reduce((a, s) => a + s.position[0], 0) / rep.length;
    for (const [key, prop] of Object.entries(board.cells)) {
      const [, r, c] = key.match(/r(\d)c(\d)/).map(Number);
      slots.push({ id: `${owner}_board_${key}`, owner, group: `${owner}_board`, row: r, column: c,
        position: [rep[c - 1].position[0], top + bh, cz + board.cell_rows_offset_z[r - 1]], size: board.cell_size, prop, base_y: top + bh, cell: true });
    }
    // wooden board + white cell lines + a small unchecked badge per cell (cloned from the replaced slot's badge)
    const g = new THREE.Group(); g.name = `${owner}_board`; table.add(g);
    const wood = new THREE.Mesh(new THREE.BoxGeometry(...board.size), mats.wood);
    wood.name = `${owner}_board_wood`; wood.position.set(cx, top + bh / 2, cz); wood.castShadow = wood.receiveShadow = true; g.add(wood);
    const lw = 0.008;
    for (const s of slots.filter(x => x.cell && x.owner === owner)) {
      const [w, , d] = s.size, [x, y, z] = s.position;
      for (const [i, [px, pz, sx, sz]] of [[x - w / 2, z, lw, d], [x + w / 2, z, lw, d], [x, z - d / 2, w, lw], [x, z + d / 2, w, lw]].entries()) {
        const l = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.0015, sz), mats.chalk); l.name = `${s.id}_paint_${i}`;
        l.position.set(px, y + 0.0008, pz); l.receiveShadow = true; g.add(l);
      }
      // badge: the replaced slot's unchecked badge, half size, laid flat in the cell's far-left corner (a standing
      // badge per shallow cell hid the items in the close-up check)
      // (the replaced c3 slot was the empty spare and has no badge → borrow the nearest replaced slot's)
      const src = [rep[s.column - 1], ...rep].map(r => parts[r.id]?.markers).find(m => m?.some(o => o.name.endsWith('_badge_plate'))) || [];
      const plate = src.find(o => o.name.endsWith('_badge_plate')), badge = src.find(o => o.name.endsWith('_badge'));
      if (plate) {
        const holder = new THREE.Group(); holder.name = `${s.id}_badge_holder`;
        holder.position.set(x - w / 2 + 0.045, y + 0.004, z - d / 2 + 0.03); holder.rotation.x = -Math.PI / 2; holder.scale.setScalar(0.5);
        for (const m of [plate, badge]) {
          if (!m) continue;
          const b = m.clone(); b.name = `${s.id}_${m === plate ? 'badge_plate' : 'badge'}`;
          b.quaternion.copy(m.quaternion); b.position.set(0, 0, m === plate ? 0 : m.position.z - plate.position.z); holder.add(b);
        }
        g.add(holder);
      }
    }
    // markers of the replaced slots go away (their area is the board now)
    for (const s of rep) for (const m of parts[s.id]?.markers || []) { m.parent.remove(m); removed.push(m.name); }
  }
  // move GLB items to their new slot (polygraph: GLB form dropped, the hand-rest one is code-built)
  for (const s of slots) {
    if (!s.prop) continue;
    const src = legacy.find(x => x.owner === s.owner && x.prop === s.prop);
    const list = src && parts[src.id]?.items;
    if (!list?.length) continue;
    if (s.prop === 'polygraph') { for (const m of list) { m.parent.remove(m); removed.push(m.name); } continue; }
    let dx = s.position[0] - src.position[0], dz = s.position[2] - src.position[2];
    if (s.cell) {   // centre the item in the smaller cell by its own footprint
      const bb = new THREE.Box3(); for (const m of list) bb.expandByObject(m);
      dx = s.position[0] - (bb.min.x + bb.max.x) / 2; dz = s.position[2] - (bb.min.z + bb.max.z) / 2;
    }
    const dy = s.base_y - top;
    for (const m of list) { m.position.x += dx; m.position.y += dy; m.position.z += dz; m.name = s.id + m.name.slice(src.id.length); }
    moved.push(`${s.prop}:${src.id.replace(/^(opponent|player)_/, '')}→${s.id.replace(/^(opponent|player)_/, '')}`);
  }
  log('ARRANGE', { version: arr.version, slots: slots.length, item_slots: slots.filter(s => s.prop).length, empty: slots.filter(s => !s.prop).map(s => s.id).join(','),
    board_cells: slots.filter(s => s.cell).length, moved: moved.length, removed_meshes: removed.length });
  log('ARRANGE', { moved: [...new Set(moved)].join(' ') }, 'DEBUG');
  return { slots };
}
