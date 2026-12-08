// VERSION: v1.20.0 — 2026-12-08 — (user "…전광판 최대한 크게해" / "결과 확인 칸도 카드에 맞춰서 줄이고 전광판과의 여백도 최대한
//   줄여서"): the slot is ±compact.slot_half_w wide (0.60, was ±0.418 = the cards), the front apron is cut in the slot (the cards lie at
//   the table edge) with a filler under the floor; result cell = card + compact.result_margin (1.2 cm, was 3.5 cm); the LED board's
//   lean/height are solved here (led: foot at the cards' far edge, rim top compact.led_gap_m before the result cell under the seat's
//   sight line) and the slot's inner wall goes where the board's back leaves the felt
// v1.19.0 — 2026-12-08 — (user "결과카드는 테이블 안쪽에서 올라오지 말고 예전처럼 그냥 테이블 결과카드 칸에 놓는걸로 하자 /
//   전기 충격 조절기는 현재 위치에서 왼쪽으로 살짝 빼서 생명 전광판면이랑 닿아있게 하자 / 파여 있는 부분도 적절한 텍스처 이미지 적용해
//   구분되도록"): the result pit is a shallow CELL (compact.result_depth 1.4 cm, was 27 cm computed from the opponent's eye — only the
//   face-down played card lies there now, nothing to hide) without its under-lip lamp; every carved part is lined with images: floors =
//   old oxblood leather (compact.liner_floor), walls = rusted iron (compact.liner_wall), tiled every compact.liner_tile_m — the card
//   slot gets wall liners too (it showed the wood layer's cut); the shock control leaves the life board's top: it stands on the felt
//   just left of the board, its right side against the board housing's inner side (same height, same scale)
// v1.18.0 — 2026-12-07 — (user "카드랑 전광판 위치 변경하고 전광판을 각도를 세우고 크기는 줄이자 결과 카드 놓을 공간
//   마련해야하니까 / 결과 카드 공간은 전광판, 카드 크기 조절해서 적절하게 마련해 / 상대, 나 경계 나무선 끊어져 있으니 다시 잇고 /
//   전기충격 조절기 세로로하지말고 가로로해"): cards × compact.card_scale (0.85) — the edge slot is sized for them again (the cards
//   go back there); the RESULT PIT holds ONE card now (card + 3.5 cm, at |z| compact.result_z = 0.19, was 3 cards wide at 0.32) and
//   layout.result_slots follow it (dice cups, the played card); the centre divider is bridged where the old dial stood (one
//   continuous wood line); the shock control lies along x again (as it was at the centre: ⚡ face left, knob right) on the life
//   board's middle, scaled to the board's width + 5 cm each side
// v1.17.0 — 2026-12-07 — the shock control (dial + ⚡ face + housing) moved onto the middle of the life board
//   (moveDialToLife), no felt hole for it at the table centre any more
// v1.16.0 — 2026-12-07 — (user "결과 카드 부분도 파서 거기에 카드를 놓자") a carved RESULT PIT per seat at the result spot:
//   3 cards wide (the choice lies there now; the card slot at the edge becomes the LED board), its floor computed like the card
//   slot's (v1.10): from the opponent's eye no card in my pit shows over the near lip; a dark wood liner (floor + 4 walls) because
//   the hole goes below the wood layer; a felt lid per pit for the dice game (cups stand on it); the old painted result outlines
//   are hidden · returns resultPits
// v1.14.0 — 2026-12-07 — returns the slot box { xa, xb, zIn } too (play.js puts the turn LED on the slot's inner wall)
// v1.10.0 — 2026-12-06 — the card slot floor is computed from the opponent's eye (user "카드 놓는곳 더 깊게 파 상대가 카드
//   하나도 안보일 각도로"): the line from compact.hide_eye over the slot's inner lip must pass above the top of the farthest card
//   stack (+ margin) → floor ≈ 0.62 m (was 0.80, 5 cm deep → now ~23 cm); when that is below the GLB slab, the slab is hidden and the
//   notched wood layer (floor → felt) is the table body; parts reaching below the floor (front apron) are not split (they make the
//   slot's low front lip)
// v1.8.0 — 2026-12-06 — card pits → one rectangular slot per seat cut in from the table edge (sketch), rail split by clipping
// v1.7.0 — 2026-12-06 — groove lines take strip image 72 (line_groove) when present, UVs along each bar (lines.js)
// v1.6.1 — 2026-12-06 — groove line colour #3e2f21 (was #604c36, still bright under the lamp)
// v1.6.0 — 2026-12-06 — shorter table + card pits (user 2026-12-06 "테이블 세로 크기를 좀 줄여 아이템 물건, 상대 테이블 경계선 간
//   여백을 최소한으로 줄여" · "카드를 세우지말고 그 자리를 파서(모서리도 같이 파서 손 바로 넣을 수 있도록) 카드를 눕혀놓자").
// Runs once after scene.js dressWorld (items already moved by arrange.js, whose slot rows were pulled in by the same config):
//  1. every STRUCTURAL table mesh (slab, felt, rails, legs, apron, corner plates, side displays, iron bands …) is squashed along z by
//     compact.table_scale_z (its geometry is baked to world space, z × S). Items, cards, result spots, the dial and the board are not
//     scaled (their names start with player_/opponent_/stake_ or they are code-built later).
//  2. the GLB felt is replaced by a code felt WITH HOLES and the slab top by a wood layer with the same holes: one pit per card type
//     and side (card + 1 cm, 5 cm deep down to the slab), each with a round finger notch cut into the owner's edge.
// Returns { pits, floorY, S } for play.js (cards lie in the pits).
import * as THREE from 'three';
import { stripUV } from './lines.js';

const KEEP = /^(player|opponent)_|^stake_|^dice|_result/;

// v1.19.0 carved-part liners: one shared image material per kind, UVs scaled per plane to a fixed tile size in metres
const TL = new THREE.TextureLoader(), linerMats = {};
function linerMat(kind, file, tint, rough, log) {
  if (linerMats[kind]) return linerMats[kind];
  const t = TL.load('assets/textures/' + file, () => log('TEXTURE', { step: 'carved_liner', kind, file, loaded: true }), undefined,
    () => log('TEXTURE', { step: 'carved_liner', kind, file, loaded: false, next: 'check assets/textures — the plane keeps its tint colour' }, 'WARNING'));
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return (linerMats[kind] = new THREE.MeshStandardMaterial({ map: t, color: tint, roughness: rough, metalness: kind === 'wall' ? 0.35 : 0, side: kind === 'wall' ? THREE.DoubleSide : THREE.FrontSide, name: 'carved_' + kind }));
}
function tiled(geo, w, h, T) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / T, uv.getY(i) * h / T); uv.needsUpdate = true; return geo; }

/** world-space z squash of one mesh (geometry baked; the mesh then has a world-identity transform) */
function bakeSquash(o, M, S, ySquash) {
  const g = o.geometry.clone(); g.applyMatrix4(M);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { p.setZ(i, p.getZ(i) * S); if (ySquash) p.setY(i, ySquash(p.getY(i))); }
  p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
  o.geometry = g;
  o.parent.updateMatrixWorld(true);
  o.matrix.copy(o.parent.matrixWorld).invert(); o.matrix.decompose(o.position, o.quaternion, o.scale);
  o.updateMatrixWorld(true);
}

/** a rounded rectangle hole with a semicircle notch on one long edge (shape coords: x, y = −world z) */
function pitPath(cx, cz, w, d, notchR, notchSide) {
  const P = new THREE.Path(), r = 0.012, x0 = cx - w / 2, x1 = cx + w / 2, y0 = -cz - d / 2, y1 = -cz + d / 2;
  // notchSide +1 = the notch is on the world +z edge (shape y0), −1 = on the −z edge (shape y1)
  P.moveTo(x0 + r, y0);
  if (notchSide > 0) { P.lineTo(cx - notchR, y0); P.absarc(cx, y0, notchR, Math.PI, 2 * Math.PI, false); }
  P.lineTo(x1 - r, y0); P.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  P.lineTo(x1, y1 - r); P.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  if (notchSide < 0) { P.lineTo(cx + notchR, y1); P.absarc(cx, y1, notchR, 0, Math.PI, false); }
  P.lineTo(x0 + r, y1); P.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  P.lineTo(x0, y0 + r); P.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return P;
}

function holedSlab(name, rect, holes, yBottom, depth, mat) {
  const [x0, z0, x1, z1] = rect, s = new THREE.Shape();
  s.moveTo(x0, -z1); s.lineTo(x1, -z1); s.lineTo(x1, -z0); s.lineTo(x0, -z0); s.closePath();
  s.holes.push(...holes);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 14 });
  g.rotateX(-Math.PI / 2); g.translate(0, yBottom, 0);
  const m = new THREE.Mesh(g, mat); m.name = name; m.castShadow = false; m.receiveShadow = true;
  return m;
}

/** a slab whose outline has a rectangular notch per slot, open at the rect's z edge on that slot's side (shape y = −world z) */
function notchedSlab(name, rect, slots, holes, yBottom, depth, mat) {
  const [x0, z0, x1, z1] = rect, P = [];
  P.push([x0, z0]);
  const opp = slots.find(s => s.side < 0); if (opp) P.push([opp.xa, z0], [opp.xa, -opp.zIn], [opp.xb, -opp.zIn], [opp.xb, z0]);
  P.push([x1, z0], [x1, z1]);
  const me = slots.find(s => s.side > 0); if (me) P.push([me.xb, z1], [me.xb, me.zIn], [me.xa, me.zIn], [me.xa, z1]);
  P.push([x0, z1]);
  const s = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)));
  s.holes.push(...holes);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 14 });
  g.rotateX(-Math.PI / 2); g.translate(0, yBottom, 0);
  const m = new THREE.Mesh(g, mat); m.name = name; m.castShadow = false; m.receiveShadow = true;
  return m;
}

export function compactTable({ table, layout, arr, log, lineKit = null }) {
  const C = arr.compact || {}, S = C.table_scale_z ?? 1;
  const top = layout.table.top_y;
  table.updateMatrixWorld(true);
  const list = [];
  table.traverse(o => { if (o.isMesh && !KEEP.test(o.name) && !KEEP.test(o.parent?.name || '')) list.push([o, o.matrixWorld.clone()]); });
  let felt = null, slab = null;
  // v1.10.0 hide-from-opponent depth: eye E, inner lip L (z = zIn, y = top), farthest card top P (z = cards_z + length/2)
  const CK = C.card_scale ?? 1, cs0 = [layout.table.card_size[0] * CK, layout.table.card_size[1] * CK, layout.table.card_size[2]], zIn0 = (C.cards_z ?? 0.77) - (cs0[1] + 0.02) / 2 - (C.slot_margin ?? 0.035);
  const E = C.hide_eye || [0, 1.62, -0.95], zFar = (C.cards_z ?? 0.77) + cs0[1] / 2, stackH = 3 * cs0[2] + 0.002;
  const slope = (E[1] - top) / (zIn0 - E[2]), lineAtFar = top - slope * (zFar - zIn0);
  const needFloor = lineAtFar - stackH - (C.hide_margin ?? 0.012);
  const floorY = Math.min(C.pit_floor_y ?? 0.80, needFloor);
  log('BUILD', { step: 'card_slot_depth', eye: E.join(','), lip_z: +zIn0.toFixed(3), far_card_z: +zFar.toFixed(3), sight_y_at_far: +lineAtFar.toFixed(3),
    stack_h: +stackH.toFixed(3), floor_y: +floorY.toFixed(3), depth_m: +(top - floorY).toFixed(3), was_m: +(top - (C.pit_floor_y ?? 0.80)).toFixed(3) });
  for (const [o, M] of list) {
    if (o.name === 'felt') felt = o;
    if (o.name === 'table_slab') slab = o;
    // the slab top drops to the pit floor (the wood layer below fills it back up around the pits)
    const yS = o.name === 'table_slab' ? (y) => y > floorY ? floorY : y : null;
    bakeSquash(o, M, S, yS);
  }
  // layout numbers follow (the overview fit and the room use them)
  layout.table.size = [layout.table.size[0], layout.table.size[1], +(layout.table.size[2] * S).toFixed(4)];
  layout.table.felt_size = [layout.table.felt_size[0], layout.table.felt_size[1], +(layout.table.felt_size[2] * S).toFixed(4)];
  for (const mon of layout.monitors) mon.size = [mon.size[0], mon.size[1], +(mon.size[2] * S).toFixed(4)];

  // card pits: one per card type and side, at x of layout.cards, z = ±compact.cards_z
  const cs = cs0, pw = cs[0] + 0.02, pd = cs[1] + 0.02, notch = C.notch_r ?? 0.045;
  const pits = layout.cards.map(c => ({ id: c.id, owner: c.owner, choice: c.choice, x: c.position[0] * (C.cards_x_scale ?? 1), z: Math.sign(c.position[2]) * (C.cards_z ?? Math.abs(c.position[2])) }));
  // v1.8.0 (user 2026-12-06 "카드 모양대로 파지 말고 테이블을 내가 첨부한 그림처럼 파라고" — sketch: one rectangle cut into the table
  //   from the owner's edge): per seat ONE rectangular slot, open to that seat's table edge (felt, wood layer and the raised end rail
  //   are all cut), floor at floorY; the 3 card stacks lie side by side in it. The rail is split with clipping planes + end caps.
  const m = C.slot_margin ?? 0.035;
  const xa = Math.min(Math.min(...pits.map(p => p.x)) - pw / 2 - m, -(C.slot_half_w ?? 0)), xb = Math.max(Math.max(...pits.map(p => p.x)) + pw / 2 + m, C.slot_half_w ?? 0);
  const zInCards = (C.cards_z ?? 0.77) - pd / 2 - m;   // inner edge (towards the table centre), mirrored for the opponent
  // v1.20.0 result cell fitted to the (smaller) card: card + compact.result_margin (was card + 3.5 cm)
  // v1.18.0 one card wide (the 3 stacks are back in the edge slot; only the chosen card comes here), at |z| = compact.result_z
  const RZ = C.result_z ?? 0.32, RM = C.result_margin ?? 0.035, rpW = cs[0] + RM, rpD = cs[1] + RM;
  // v1.19.0 a shallow cell: the played card is laid in it (no lift from 27 cm down) — the card is face down, nothing to hide
  const rpFloor = +(top - (C.result_depth ?? 0.014)).toFixed(4);
  // v1.20.0 (user "전광판 각도를 적절하게 기울여서 전체 테이블 시점으로 해도 잘 보이게" · "결과 확인 칸도 카드에 맞춰서 줄이고 전광판과의
  //   여백도 최대한 줄여서"): the LED board's geometry is solved here (the slot's inner wall depends on it). Foot = the screen's
  //   bottom edge at my cards' far edge on the slot floor; top = its rim's top edge, compact.led_gap_m in front of the result cell
  //   (horizontally) and just under my seat's sight line to the result card's near edge — so the whole played card shows right
  //   over the board. The lean follows from the foot and the top (the smaller the gap, the flatter the board).
  const led = (() => {
    const E = C.seat_eye || [0, 2.18, 2.17], RIM = 0.015, T = 0.013, gap = C.led_gap_m ?? 0.03;
    const zFoot = (C.cards_z ?? 0.77) - cs[1] / 2 - 0.003, yLo = floorY + 0.004;
    const zN = RZ + rpD / 2, zQ = RZ + cs[1] / 2 + 0.005, yQ = rpFloor + cs[2] + 0.001, k = (E[1] - yQ) / (E[2] - zQ);
    const zT = zN + gap, yT = yQ + k * (zT - zQ) - 0.003;
    const lean = Math.atan2(zFoot - zT, yT - yLo), hRim = Math.hypot(zFoot - zT, yT - yLo), h = hRim - RIM, cL = Math.cos(lean), sL = Math.sin(lean);
    // the board's back (T behind the screen face) leaves the slot where it passes the felt top — the slot's inner wall goes there
    const yBackTop = yLo + hRim * cL - T * sL;
    const zCross = yBackTop > top ? zFoot - ((top - yLo + T * sL) / cL) * sL - T * cL : zT - T * cL;
    const zIn = Math.max(zN + 0.008, zCross - 0.006);
    return { lean, h, hRim, zFoot, yLo, zT, yT, gap, zIn, zN, felt_between_m: +(zIn - zN).toFixed(3) };
  })();
  const zIn = Math.min(zInCards, led.zIn);
  log('BUILD', { step: 'led_geometry', lean_from_vertical_deg: +(led.lean * 180 / Math.PI).toFixed(1), screen_h_m: +led.h.toFixed(3), foot_z: +led.zFoot.toFixed(3), top_z: +led.zT.toFixed(3),
    top_y: +led.yT.toFixed(3), result_cell_near_edge_z: +led.zN.toFixed(3), gap_to_result_cell_m: led.gap, slot_inner_wall_z: +zIn.toFixed(3), slot_inner_wall_was: +zInCards.toFixed(3),
    felt_between_wall_and_cell_m: led.felt_between_m, result_cell_m: `${rpW.toFixed(3)}x${rpD.toFixed(3)}`, result_cell_was: `${(cs[0] + 0.035).toFixed(3)}x${(cs[1] + 0.035).toFixed(3)}` });
  const slots = [{ owner: 'player', side: 1 }, { owner: 'opponent', side: -1 }].map(o => ({ ...o, xa, xb, zIn }));
  const holes = [];
  // the shock-dial housing is flush with the felt (both tops at 0.85 → z-fighting patches): the felt gets a hole for it too
  // v1.17.0 the shock dial moved onto the life board (moveDialToLife) — no hole for it in the felt any more
  const sc = layout.stake_control; void sc;
  // v1.16.0 result pits; floor hidden from the opponent's eye like the slot
  // v1.18.0 one card wide (the 3 stacks are back in the edge slot; only the chosen card comes here), at |z| = compact.result_z
  for (const r of layout.result_slots || []) { r.position = [0, r.position[1], Math.sign(r.position[2]) * RZ]; r.size = [+rpW.toFixed(4), r.size[1], +rpD.toFixed(4)]; }
  const resultPits = (layout.result_slots || []).map(r => ({ owner: r.id.startsWith('player') ? 'player' : 'opponent', x: r.position[0], z: r.position[2], w: rpW, d: rpD, floorY: rpFloor }));
  for (const rp of resultPits) holes.push(pitPath(rp.x, rp.z, rp.w, rp.d, 0, 0));
  let feltNew = null, wood = null, railCut = [];
  if (felt && slab) {
    felt.geometry.computeBoundingBox(); slab.geometry.computeBoundingBox();
    const fb = felt.geometry.boundingBox, sb = slab.geometry.boundingBox;
    feltNew = notchedSlab('felt_pitted', [fb.min.x, fb.min.z, fb.max.x, fb.max.z], slots, holes, fb.min.y, fb.max.y - fb.min.y, felt.material);
    { const sbb = new THREE.Box3().setFromObject(slab); if (floorY < sbb.min.y + 0.01) { slab.visible = false; log('BUILD', { step: 'table_slab_hidden', why: 'slot floor below the GLB slab bottom', slab_bottom: +sbb.min.y.toFixed(3), floor_y: +floorY.toFixed(3), body: 'notched wood layer' }); } }
    wood = notchedSlab('table_top_pitted', [sb.min.x, sb.min.z, sb.max.x, sb.max.z], slots, holes, floorY, fb.min.y + 0.006 - floorY, slab.material);
    felt.visible = false; felt.name = 'felt_glb_hidden';
    table.add(feltNew, wood);
    // slot floor: darker worn wood under the cards, so the cut reads as carved
    const slotLiner = [];   // filled below once the liner materials exist
    // v1.16.0 result pit liners + dice lids + hide the old painted outlines
    // v1.19.0 liners with images (were flat #2a1d12 / #2e2015 / #1a120c): leather floor, rusted iron walls
    const T = C.liner_tile_m ?? 0.3, linerF = linerMat('floor', C.liner_floor || 'prop_dice_cup_leather.jpg', '#c9b2a6', 0.85, log), linerW = linerMat('wall', C.liner_wall || 'iron_rust.jpg', '#a8978a', 0.8, log);
    const feltTop = fb.max.y;
    for (const rp of resultPits) {
      const g = new THREE.Group(); g.name = `result_pit_${rp.owner}`; table.add(g);
      const fl = new THREE.Mesh(tiled(new THREE.PlaneGeometry(rp.w, rp.d), rp.w, rp.d, T), linerF); fl.rotation.x = -Math.PI / 2; fl.position.set(rp.x, rp.floorY, rp.z); fl.name = `result_pit_floor_${rp.owner}`; fl.receiveShadow = true; g.add(fl);
      const h = feltTop - rp.floorY;
      for (const [w, px, pz, ry] of [[rp.w, rp.x, rp.z - rp.d / 2, 0], [rp.w, rp.x, rp.z + rp.d / 2, Math.PI], [rp.d, rp.x - rp.w / 2, rp.z, Math.PI / 2], [rp.d, rp.x + rp.w / 2, rp.z, -Math.PI / 2]]) {
        const wl = new THREE.Mesh(tiled(new THREE.PlaneGeometry(w, h), w, h, T), linerW); wl.position.set(px, rp.floorY + h / 2, pz); wl.rotation.y = ry; wl.name = `result_pit_wall_${rp.owner}`; wl.receiveShadow = true; g.add(wl); }
      const lid = new THREE.Mesh(new THREE.BoxGeometry(rp.w + 0.004, 0.008, rp.d + 0.004), felt.material); lid.position.set(rp.x, feltTop - 0.004, rp.z); lid.name = `result_pit_lid_${rp.owner}`; lid.visible = false; lid.receiveShadow = true; table.add(lid);
      // a small warm lamp hidden under the lip lights the cards on the dark floor (the room lamp cannot reach 29 cm down)
      // v1.19.0 no lamp under the lip any more (the cell is 1.4 cm deep, the room lamp lights it)
      rp.group = g; rp.lid = lid; rp.lamp = null;
    }
    // v1.19.0 the card slot: leather floor + rusted iron on its 3 cut walls (inner wall at zIn, the two sides) — slightly inside the cut
    for (const sl of slots) {
      const zOut = sb.max.z, d = zOut - sl.zIn, wS = sl.xb - sl.xa, hS = feltTop - floorY, e = 0.0015;
      const f = new THREE.Mesh(tiled(new THREE.PlaneGeometry(wS, d), wS, d, T), linerF);
      f.rotation.x = -Math.PI / 2; f.position.set((sl.xa + sl.xb) / 2, floorY + 0.0006, sl.side * (sl.zIn + d / 2)); f.name = `card_slot_floor_${sl.owner}`; f.receiveShadow = true; table.add(f);
      const inner = new THREE.Mesh(tiled(new THREE.PlaneGeometry(wS, hS), wS, hS, T), linerW); inner.position.set((sl.xa + sl.xb) / 2, floorY + hS / 2, sl.side * (sl.zIn + e)); inner.rotation.y = sl.side > 0 ? 0 : Math.PI;
      inner.name = `card_slot_wall_${sl.owner}`; inner.receiveShadow = true; table.add(inner); slotLiner.push(inner);
      for (const [x, ry] of [[sl.xa + e, Math.PI / 2], [sl.xb - e, -Math.PI / 2]]) {
        const sw = new THREE.Mesh(tiled(new THREE.PlaneGeometry(d, hS), d, hS, T), linerW); sw.position.set(x, floorY + hS / 2, sl.side * (sl.zIn + d / 2)); sw.rotation.y = ry;
        sw.name = `card_slot_wall_${sl.owner}`; sw.receiveShadow = true; table.add(sw); slotLiner.push(sw); }
    }
    log('TEXTURE', { step: 'carved_liners', floor: C.liner_floor || 'prop_dice_cup_leather.jpg', walls: C.liner_wall || 'iron_rust.jpg', tile_m: T,
      planes: `slot floor 2 + slot walls ${slotLiner.length} + result floor ${resultPits.length} + result walls ${resultPits.length * 4}`, was: 'flat dark colours #1a120c / #2a1d12 / #2e2015' });
    let paintHidden = 0; table.traverse(o => { if (o.isMesh && /_result_paint/.test(o.name)) { o.visible = false; paintHidden++; } });
    log('BUILD', { step: 'result_pits', pits: resultPits.length, size_m: `${rpW.toFixed(2)}x${rpD.toFixed(2)}`, floor_y: rpFloor, depth_m: +(top - rpFloor).toFixed(3),
      kind: 'shallow cell, the card is laid in it', was: 'v1.18 27 cm pit (floor 0.577) + lift', lamp: 'none', old_outlines_hidden: paintHidden });
    // everything else standing above the slot floor inside the slot (the end rails + their trim): split in two by clipping
    const inSlot = [];
    table.traverse(o => { if (!o.isMesh || !o.visible || o === feltNew || o === wood || KEEP.test(o.name) || /felt|table_slab|card_slot/.test(o.name)) return;
      o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      for (const sl of slots) if (b.max.y > floorY + 0.004 && (b.min.y > floorY - 0.02 || /apron/.test(o.name)) && b.min.x < sl.xb && b.max.x > sl.xa && (sl.side > 0 ? b.max.z > sl.zIn + 0.02 && b.min.z > sl.zIn : b.min.z < -sl.zIn - 0.02 && b.max.z < -sl.zIn)) { inSlot.push([o, b]); break; } });
    for (const [o, b] of inSlot) {
      const keepL = new THREE.Plane(new THREE.Vector3(-1, 0, 0), xa), keepR = new THREE.Plane(new THREE.Vector3(1, 0, 0), -xb);
      const mats = (Array.isArray(o.material) ? o.material : [o.material]);
      const clip = (pl) => { const ms = mats.map(mt => { const c = mt.clone(); c.clippingPlanes = [pl]; c.clipShadows = true; return c; }); return Array.isArray(o.material) ? ms : ms[0]; };
      const r = o.clone(); r.material = clip(keepR); r.name = o.name + '_slotR'; o.parent.add(r);
      o.material = clip(keepL); o.name += '_slotL';
      // end caps on the two cut faces, same material (unclipped)
      for (const x of [xa, xb]) {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.003, b.max.y - b.min.y, b.max.z - b.min.z), mats[0]);
        cap.position.set(x, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2); cap.name = `card_slot_cap_${o.name}`; cap.castShadow = cap.receiveShadow = true; table.add(cap);
      }
      // v1.20.0 the front apron is cut in the slot too (its top stood over the cards moved to the edge); below the slot floor a
      //   filler of the same wood closes the front
      if (/apron/.test(o.name) && b.min.y < floorY - 0.005) {
        const fill = new THREE.Mesh(new THREE.BoxGeometry(xb - xa, floorY - b.min.y, Math.max(0.004, b.max.z - b.min.z)), mats[0]);
        fill.position.set((xa + xb) / 2, (floorY + b.min.y) / 2, (b.min.z + b.max.z) / 2); fill.name = `card_slot_apron_fill_${o.name}`; fill.receiveShadow = true; table.add(fill);
      }
      railCut.push(o.name);
    }
  } else log('BUILD', { step: 'card_pits', result: 'felt or slab not found', felt: !!felt, slab: !!slab, next: 'cards lie on the felt' }, 'WARNING');
  // v1.6.0 (user "흰색 선 … 선 표시가 방 분위기랑 전혀 맞지 않으니까 어울리도록 수정해"): the bright chalk-white cell / result lines
  // become dull scratched grooves — dirty bone brown, no glow — so they read as worn into the wood and felt
  // v1.7.0: the groove strip image 72 (line_groove) along each bar when it is there
  const groove = lineKit ? lineKit.mat('lineGroove', C.line_color || '#3e2f21', { emissive: '#140d07' }) : new THREE.MeshStandardMaterial({ color: C.line_color || '#3e2f21', roughness: 1, metalness: 0, emissive: '#140d07' });
  groove.name = 'scratched_groove';
  let lines = 0;
  table.traverse(o => { if (o.isMesh && o.material?.name === 'chalk_white') { o.material = groove; o.geometry = o.geometry.clone(); stripUV(o.geometry); lines++; } });
  log('TEXTURE', { step: 'line_restyle', meshes: lines, look: lineKit?.has('lineGroove') ? 'image line_groove' : `flat #${groove.color.getHexString()}`, was: 'chalk white (emissive)' });
  log('BUILD', { step: 'table_compact', scale_z: S, squashed_meshes: list.length, table_depth_m: layout.table.size[2], felt_depth_m: layout.table.felt_size[2],
    card_slot_m: `x ${xa.toFixed(3)}..${xb.toFixed(3)} z ${zIn.toFixed(3)}..edge`, slot_depth_m: +(top - floorY).toFixed(3), rail_split: railCut.join('/') || 'none', cards_z: C.cards_z, felt: feltNew ? 'code (notched)' : 'glb' });
  const dialOnLife = moveDialToLife(table, layout, log);   // v1.17.0
  bridgeDivider(table, log);   // v1.18.0
  return { cardScale: CK, dialOnLife, pits, floorY: felt && slab ? floorY : top, S, dz: +(1.35 * (1 - S)).toFixed(4), slot: felt && slab ? { xa, xb, zIn } : null, led: felt && slab ? led : null, resultPits: felt && slab ? resultPits : [] };   // v1.16.0 result pits   // v1.14.0 slot box (play.js turn LED on its inner wall)
}

// v1.17.0 (user "전기충격 조절기는 생명 전광판 중간에 놓자"): the whole shock control (housing, ⚡ number face, bezel, ticks, the dial
//   pivot with knob/grips/pointer) is gathered into one group and set on the MIDDLE of the right-hand life board (between the
//   opponent's red half and my green half): turned 90° so its long side runs along the board (knob toward me), scaled to the
//   board's width, standing on the board's surface. The ⚡ face is turned back −90° on its own centre so the number still reads
//   upright from my seat. Returns the share of the board's length it covers (screens.js keeps that band free).
function moveDialToLife(table, layout, log) {
  const scr = []; table.traverse(o => { if (o.isMesh && o.name === 'life_screen') scr.push(o); });
  const parts = table.children.filter(o => /^stake_/.test(o.name));
  const top = layout.table.top_y;   // v1.19.0 felt top (the dial stands on the felt now)
  if (!scr.length || !parts.length) { log('BUILD', { step: 'dial_on_life_board', result: 'skipped', life_screen: scr.length, stake_parts: parts.length, next: 'dial stays at the table centre' }, 'WARNING'); return null; }
  table.updateMatrixWorld(true);
  const sb = new THREE.Box3(); for (const o of scr) sb.expandByObject(o);
  const sc = layout.stake_control, g = new THREE.Group(); g.name = 'stake_control_group';
  g.position.set(sc.position[0], sc.position[1], sc.position[2]); table.add(g); g.updateMatrixWorld(true);
  for (const o of parts) g.attach(o);
  const face = parts.find(o => o.name === 'stake_control_face');
  if (face) {   // counter-turn the number face about its own centre (and a little smaller so it stays inside the turned housing)
    const fc = new THREE.Box3().setFromObject(face).getCenter(new THREE.Vector3());
    const fg = new THREE.Group(); fg.name = 'stake_face_turn'; g.add(fg); fg.position.copy(g.worldToLocal(fc.clone())); fg.updateMatrixWorld(true);
    fg.attach(face); fg.rotation.y = 0; fg.scale.setScalar(1);   // v1.18.0 lying along x as built: no counter-turn
  }
  // v1.18.0 (user "전기충격 조절기 세로로하지말고 가로로해"): no −90° turn — the long side runs left-right (⚡ face left, knob right),
  //   scaled so it spans the board's width + 5 cm on each side (was turned along the board, 0.23 × 0.52 m)
  const width = sb.max.x - sb.min.x;
  const K = Math.min(1, (width + 0.1) / sc.size[0]);
  // v1.19.0 (user "전기 충격 조절기는 현재 위치에서 왼쪽으로 살짝 빼서 생명 전광판면이랑 닿아있게 하자"): off the board's top, onto the
  //   felt just left of it — its right side against the board housing's inner (left) side, bottom on the felt, same scale as v1.18
  const hb = new THREE.Box3(); table.traverse(o => { if (o.isMesh && o.name === 'life_housing') hb.expandByObject(o); });
  const sideX = hb.isEmpty() ? sb.min.x : hb.min.x;
  g.rotation.y = 0; g.scale.setScalar(K); g.position.set(0, sc.position[1], (sb.min.z + sb.max.z) / 2); g.updateMatrixWorld(true);
  const gb = new THREE.Box3().setFromObject(g);
  g.position.x += sideX - gb.max.x; g.position.y += top + 0.0015 - gb.min.y; g.updateMatrixWorld(true);
  const fb = new THREE.Box3().setFromObject(g), len = sb.max.z - sb.min.z;
  const gapFrac = 0;   // v1.19.0 the board's middle band is free again (the dial is beside it)
  log('BUILD', { step: 'dial_on_life_board', parts: parts.length, at: `${g.position.x.toFixed(3)},${fb.min.y.toFixed(3)},${g.position.z.toFixed(3)}`,
    size_m: `${(fb.max.x - fb.min.x).toFixed(3)}x${(fb.max.z - fb.min.z).toFixed(3)}x${(fb.max.y - fb.min.y).toFixed(3)}`, scale: +K.toFixed(3), turn_deg: 0, lies: 'along x (가로)',
    place: 'on the felt left of the life board, right side touching its housing', dial_x: `${fb.min.x.toFixed(3)}..${fb.max.x.toFixed(3)}`, board_side_x: +sideX.toFixed(3), gap_to_board_m: +(sideX - fb.max.x).toFixed(4),
    life_board_len_m: +len.toFixed(3), free_band: gapFrac, was: 'v1.18 on the board top (x 1.665..2.095)' });
  return { gapFrac };
}

// v1.18.0 (user "상대, 나 경계 나무선 끊어져 있으니 다시 잇고"): the GLB centre divider is two bars (x ±0.975, 1.43 m each) with a
//   0.52 m gap where the shock control used to stand; the dial is on the life board now, so a bar of the same wood fills the gap
function bridgeDivider(table, log) {
  const bars = []; table.traverse(o => { if (o.isMesh && /^divider/.test(o.name) && !/bridge/.test(o.name)) bars.push(o); });
  if (bars.length < 2) { log('BUILD', { step: 'divider_bridge', result: 'skipped', bars: bars.length, next: 'divider stays as in the model' }, 'WARNING'); return null; }
  table.updateMatrixWorld(true);
  const bb = bars.map(o => new THREE.Box3().setFromObject(o)).sort((a, b) => a.min.x - b.min.x);
  const L = bb[0], Rb = bb[bb.length - 1], x0 = L.max.x, x1 = Rb.min.x;
  if (x1 - x0 < 0.002) { log('BUILD', { step: 'divider_bridge', result: 'no gap', gap_m: +(x1 - x0).toFixed(3) }); return null; }
  const mat = Array.isArray(bars[0].material) ? bars[0].material[0] : bars[0].material;
  const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 0.004, L.max.y - L.min.y, L.max.z - L.min.z), mat);
  b.position.copy(table.worldToLocal(new THREE.Vector3((x0 + x1) / 2, (L.min.y + L.max.y) / 2, (L.min.z + L.max.z) / 2)));
  b.name = 'divider_bridge'; b.castShadow = b.receiveShadow = true; table.add(b);
  log('BUILD', { step: 'divider_bridge', gap_x: `${x0.toFixed(3)}..${x1.toFixed(3)}`, gap_m: +(x1 - x0).toFixed(3), bar_m: `${(L.max.y - L.min.y).toFixed(3)}x${(L.max.z - L.min.z).toFixed(3)}`, result: 'one continuous line' });
  return { gap: x1 - x0 };
}
