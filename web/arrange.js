// VERSION: v1.20.0 — 2026-12-08 — item columns packed toward the sides (user "아이템, 물건간 좌우 여백도 최대한 줄여서"): legacy |x|
//   compact.legacy_col_x → compact.col_x (0.64/1.04/1.44 → 0.78/1.12/1.46), slot outlines × compact.col_w_scale (0.889) in x, board
//   cells and wood follow (board 1.02 m, cells 0.32 m in the JSON)
// v1.6.0 — 2026-12-06 — compact rows (arr.compact: item rows pulled toward the centre for the shorter table), cells per
//   owner (board.cells_by_owner — my glass/bottle/lighter on the row near me), my board back on the row near me
// v1.4.0 — 2026-12-06 — my board moves to the row near the table centre and my 3 right-hand items to the row near me
//   (board.player_board_near_centre — user "내 물건도 큰 물건을 뒤쪽에": from my seat the low items are in front, the tall board
//   objects behind them; the opponent side is unchanged: its board on its far row, its items near the centre)
// v1.3.0 — 2026-12-06 — board rows seen from the player (tall objects at the back on both boards, rows_seen_from_player)
// v0.8.0 — 2026-12-05 — opponent side mirrored (symmetric with the player across the table centre line);
//   paper tags + status badge plates removed everywhere (user: "아이템별 종이태그, 상태 표시 나무판 없애기 … 아이템 위치는 상대,나 대칭으로")
// v0.7.0 — 2026-12-05 — table re-arrangement + wooden board (data/table_arrangement.json)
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

// Mirror (v0.8.0): the opponent's rows are swapped so that every item faces the same item across the centre line
// (player row 1 = near the centre ↔ opponent row 2 = near the centre). The board therefore sits on the opponent's
// far row (right_r1) and its cell rows are flipped too. Ids stay in the player's row terms for both owners
// (opponent_board_r1c1 = the cell facing player_board_r1c1).
const flipRow = (key) => key.replace(/r(\d)/, (_, r) => `r${3 - Number(r)}`);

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
  // v1.6.0 compact table (data/table_arrangement.json compact): slot rows at |z| row_z instead of legacy_row_z (linear between them)
  const C = arr.compact, zmap = (z) => { if (!C) return z; const [a0, a1] = C.legacy_row_z, [b0, b1] = C.row_z, az = Math.abs(z); return Math.sign(z) * (b0 + (az - a0) * (b1 - b0) / (a1 - a0)); };
  // v1.20.0 columns packed toward the sides (compact.col_x replaces the legacy |x| columns legacy_col_x)
  const LX = C?.legacy_col_x || [0.64, 1.04, 1.44], NX = C?.col_x || LX;
  const xmap = (x) => { const ax = Math.abs(x); let i = LX.findIndex(v => Math.abs(v - ax) < 1e-3); if (i < 0) return x; return Math.sign(x) * NX[i]; };
  const KX = C?.col_w_scale ?? 1;
  const P = (p) => [+xmap(p[0]).toFixed(4), p[1], +zmap(p[2]).toFixed(4)];
  for (const owner of ['opponent', 'player']) {
    // plain slots keep their legacy position and markers
    const mir = owner === 'opponent' && arr.mirror_opponent !== false;
    // v1.4.0: the player's right-hand rows swap (board ↔ items) when board.player_board_near_centre
    const near = owner === 'player' && arr.board.player_board_near_centre;
    const legacyKey = (k) => mir || (near && k.startsWith('right_')) ? flipRow(k) : k;
    for (const [key, prop] of Object.entries(arr.slots)) {
      const s = byId[`${owner}_${legacyKey(key)}`];
      slots.push({ ...s, id: `${owner}_${key}`, position: P(s.position), prop, base_y: top, legacy_id: s.id, legacy_position: s.position });
    }
    const sticker = slots.find(slot => slot.id === `${owner}_right_r1c3`);
    if (sticker?.prop === 'block_sticker') {
      const [x, y, z] = sticker.position;
      const row = slots.filter(slot => slot.owner === owner && slot.id.startsWith(`${owner}_right_r1c`));
      const start = row[0].position[0], spacing = (x + 0.16 - start) / row.length;
      row.forEach((slot, i) => { slot.position[0] = start + i * spacing; });
      slots.push({ id: `${owner}_oneshot_device`, owner, prop: 'oneshot_device',
        position: [start + row.length * spacing - 0.065, y, z], base_y: top, size: [0.068, 0.002, 0.06] });
    }
    // board cells: x of the replaced slots, two rows around the replaced row's centre
    const rep = board.replaces.map(k => byId[`${owner}_${legacyKey(k)}`]);
    const cz = zmap(rep[0].position[2]), cx = rep.reduce((a, s) => a + xmap(s.position[0]), 0) / rep.length;
    const cellsOf = board.cells_by_owner?.[owner] || board.cells;   // v1.6.0 the two boards can hold different cells
    for (const [key, prop] of Object.entries(cellsOf)) {
      const [, r, c] = key.match(/r(\d)c(\d)/).map(Number);
      slots.push({ id: `${owner}_board_${key}`, owner, group: `${owner}_board`, row: r, column: c,
        // v1.3.0 rows_seen_from_player: row 1 = farther from the player's eye on BOTH boards (tall objects there never hide the low ones)
        position: [xmap(rep[c - 1].position[0]), top + bh, cz + board.cell_rows_offset_z[r - 1] * (mir && !board.rows_seen_from_player ? -1 : 1)], size: board.cell_size, prop, base_y: top + bh, cell: true });
    }
    // wooden board + white cell lines (v0.8.0: no badge per cell — the cell's game state is drawn by play.js marks)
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
    }
    // markers of the replaced slots go away (their area is the board now)
    for (const s of rep) for (const m of parts[s.id]?.markers || []) { if (m.parent) { m.parent.remove(m); removed.push(m.name); } }
  }
  // v0.8.0: paper tags + badge plates go everywhere; the white outlines of plain slots stay and take the new id
  const TAGLIKE = /_(tag|badge|badge_plate)(\.\d+)?$/;
  for (const p of Object.values(parts)) for (const m of p.markers) if (TAGLIKE.test(m.name) && m.parent) { m.parent.remove(m); removed.push(m.name); }
  for (const s of slots.filter(x => !x.cell)) for (const m of parts[s.legacy_id]?.markers || []) if (m.parent) {
    if (s.legacy_id !== s.id) m.name = s.id + m.name.slice(s.legacy_id.length);
    m.position.z += s.position[2] - s.legacy_position[2];   // v1.6.0 the outline moves with its (pulled-in) slot
    m.position.x = s.position[0] + (m.position.x - s.legacy_position[0]) * KX; m.scale.x *= KX;   // v1.20.0 narrower, packed outline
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
    const turn = !s.cell && s.owner === 'opponent';
    const up = new THREE.Vector3(0, 1, 0);
    for (const m of list) {
      if (turn) {
        m.position.x = 2 * src.position[0] - m.position.x;
        m.position.z = 2 * src.position[2] - m.position.z;
        m.rotateOnWorldAxis(up, Math.PI);
      }
      m.position.x += dx; m.position.y += dy; m.position.z += dz;
      m.name = s.id + m.name.slice(src.id.length);
    }
    moved.push(`${s.prop}:${src.id.replace(/^(opponent|player)_/, '')}→${s.id.replace(/^(opponent|player)_/, '')}`);
  }
  log('ARRANGE', { version: arr.version, slots: slots.length, item_slots: slots.filter(s => s.prop).length, empty: slots.filter(s => !s.prop).map(s => s.id).join(','),
    board_cells: slots.filter(s => s.cell).length, moved: moved.length, removed_meshes: removed.length, opponent: arr.mirror_opponent !== false ? 'mirrored' : 'same rows', tags_badges: 'removed', board_rows: board.rows_seen_from_player ? 'seen_from_player (tall at back)' : 'mirrored', my_board: board.player_board_near_centre ? 'near the centre (items in front of it)' : 'near me',
    compact: C ? `rows |z| ${C.row_z.join('/')} (was ${C.legacy_row_z.join('/')})` : 'off', my_back_row: Object.entries(board.cells).filter(([k, p]) => k.startsWith('r1') && p).map(([, p]) => p).join('/') });
  log('ARRANGE', { moved: [...new Set(moved)].join(' ') }, 'DEBUG');
  return { slots };
}
