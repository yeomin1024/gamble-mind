// VERSION: v1.7.0 — 2026-12-06 — groove lines take strip image 72 (line_groove) when present, UVs along each bar (lines.js)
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

export function compactTable({ table, layout, arr, log, lineKit = null }) {
  const C = arr.compact || {}, S = C.table_scale_z ?? 1;
  const top = layout.table.top_y;
  table.updateMatrixWorld(true);
  const list = [];
  table.traverse(o => { if (o.isMesh && !KEEP.test(o.name) && !KEEP.test(o.parent?.name || '')) list.push([o, o.matrixWorld.clone()]); });
  let felt = null, slab = null;
  const floorY = C.pit_floor_y ?? 0.80;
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
  const cs = layout.table.card_size, pw = cs[0] + 0.02, pd = cs[1] + 0.02, notch = C.notch_r ?? 0.045;
  const pits = layout.cards.map(c => ({ id: c.id, owner: c.owner, choice: c.choice, x: c.position[0] * (C.cards_x_scale ?? 1), z: Math.sign(c.position[2]) * (C.cards_z ?? Math.abs(c.position[2])) }));
  const holes = pits.map(p => pitPath(p.x, p.z, pw, pd, notch, p.owner === 'player' ? +1 : -1));
  // the shock-dial housing is flush with the felt (both tops at 0.85 → z-fighting patches): the felt gets a hole for it too
  const sc = layout.stake_control; if (sc) holes.push(pitPath(sc.position[0], sc.position[2], sc.size[0] + 0.004, sc.size[2] + 0.004, 0, 0));
  let feltNew = null, wood = null;
  if (felt && slab) {
    felt.geometry.computeBoundingBox(); slab.geometry.computeBoundingBox();
    const fb = felt.geometry.boundingBox, sb = slab.geometry.boundingBox;
    feltNew = holedSlab('felt_pitted', [fb.min.x, fb.min.z, fb.max.x, fb.max.z], holes, fb.min.y, fb.max.y - fb.min.y, felt.material);
    wood = holedSlab('table_top_pitted', [sb.min.x, sb.min.z, sb.max.x, sb.max.z], holes, floorY, fb.min.y + 0.006 - floorY, slab.material);
    felt.visible = false; felt.name = 'felt_glb_hidden';
    table.add(feltNew, wood);
    // pit floor: darker wood under the cards, so the pit reads as carved
    for (const p of pits) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd), new THREE.MeshStandardMaterial({ color: '#1a120c', roughness: 0.95 }));
      f.rotation.x = -Math.PI / 2; f.position.set(p.x, floorY + 0.0006, p.z); f.name = `pit_floor_${p.owner}_${p.choice}`; f.receiveShadow = true; table.add(f);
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
    pits: pits.length, pit_size_m: `${pw.toFixed(3)}x${pd.toFixed(3)}`, pit_depth_m: +(top - floorY).toFixed(3), notch_r: notch, cards_z: C.cards_z, felt: feltNew ? 'code (holes)' : 'glb' });
  return { pits, floorY: felt && slab ? floorY : top, S, dz: +(1.35 * (1 - S)).toFixed(4) };
}
