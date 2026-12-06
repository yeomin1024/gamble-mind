// VERSION: v1.3.0 — 2026-12-06 — inspection X marks (white = nothing, red = cheat point → the object leaves), flashing white
//   frames on what I can use now, red engraved pattern under the 5 cheat objects, item outlines off, blue hover glow
// v1.3.0 (user 2026-12-06 "검사 시 속임수 없음은 영역 바닥에 흰색 X, 속임수 있음은 빨간색 X로 표시하고 속임수 물건은 없어지는 걸로 / 각 아이템,
//   물건은 선택(사용)할 수 있는 차례가 되면 흰색 영역선이 번쩍번쩍하게 해 / 속임수 물건 바닥 영역에 빨간 문양을 새겨놔서 구분되도록 해 /
//   물건을 제외한 다른 아이템은 흰색 영역선을 없애고 / 아이템 위에 커서 올리면 해당 아이템 테두리가 파랗게 빛나는 연출"):
//   * inspection = 탐지기 (밝혀내기) and 돋보기 (집중조사) on a place — either player: c.found = 'clear' (big white chalk X on the
//     cell floor) or 'hit' (big red X, the object drops through the board and is gone). Kept for the match; 리모컨 (reset) by
//     the board's owner wipes that board's X marks and brings its objects back (the point moved).
//   * items: the GLB white outline is hidden; every item and board cell has a code frame (4 thin bars) that is off, and
//     flashes white while clicking it would do something now (intent() = '' — the same test as the click).
//   * hover: the meshes under the cursor get a blue glowing outline (post.js highlight pass, via `highlight`).
// v1.0.0 — 2026-12-06 — 블라인드 다이스 mode: dice cups on the result spots, dice on the left display during the result
// v1.0.0 (user 2026-12-06 "블라인드 다이스 게임 규칙도 적용해줘 결과 카드 놓는 곳을 주사위통 놓는 곳으로 하고 왼쪽 전광판에는 결과 확인 동안에만
//   주사위 결과를 표시하면 돼"): in dice mode the card racks stay down; each player's cup stands upside down on their result
//   spot over 2 dice. My turn → click my cup: it lifts, turns over, shakes, slams down (nobody sees the dice, not even me).
//   Cheat → the opponent's cup tips toward me for a moment (peek panel shows the dice). 합선기 → pick the fake result the
//   peeker sees (약하게 1·2 / 강하게 6·6); just before the result the lights go out and the real dice are back under the cup.
//   Result → both cups lift aside together; the left display shows both dice + sums until the next round starts.
// v0.8.0 — 2026-12-05 — game logic in the 3D gambling room (rules.js = web game v0.26.1 engine)
// User (2026-12-05): "아래 내용 참고해서 게임 로직을 도박방에 적용시키자 / -아이템에 커서 올리면 물건명 및 짧은 설명 나타나도록 /
//   -나무판 위 물건 하얀 네모칸 영역에 검사 여부 3가지 표시, 딴짓하면 느낌표 띄우기 / … / -내차례 일때만 가위바위보 카드 테이블 안에서
//   올라오고 선택 완료 시 다시 테이블 안으로 들어가도록 연출 / -선택한 카드는 카드집에서 없어지도록 / -딴짓하기 최대 3번까지(속임수
//   포함하면 2번까지) / … 아이템을 썻으면 테이블에서 없어지게해 바꿔치기는 최종 확인될 카드를 선택(낼 카드는 그 카드와 다른 종류로
//   선택해야함)해서 결과 확인 직전에 불이꺼지면서 최종 확인될 카드로 바꿔치기되는 연출로 해"
// Seat 0 = the player (this camera), seat 1 = the opponent (AI, 중). The rule engine never sees the screen; this file
//   * maps meshes ↔ game things (items → skills, board objects → cheat places, rack cards → cards, the shock dial),
//   * plays the engine's events one by one (the engine waits while a step is on screen: cards rise/sink, flip,
//     lights-out swap, shock), and
//   * turns clicks into engine calls through why_not() only (refusals show the reason in the tooltip / notice).
// Board place marks (chalk on the wood, no green checks): ? 의심 · ✗ 아님(검사함) · red-brown circle 포인트(들킴).
// '!' = a mark from 속임수/딴짓 this turn (red, over the object). My own point = a faint dashed chalk ring (only I see it).
// Research/educational build — no money, no cash-out.
import * as THREE from 'three';
import { log } from './log.js';
import { GambleMatch, AiBrain, Phase, RULES, CARD_NAMES, CARD_KEYS, WHY_TEXT, DICE, MODE_NAMES } from './rules.js';
import { CUP, DIE_SIZE } from './dice.js';

const SPOT_KO = { glass: '술잔', bottle: '술병', cigarette_pack: '담뱃갑', lighter: '라이터', notebook: '수첩' };
const ITEM_INFO = {
  device_detector: ['탐지기', '밝혀내기 — 내가 먼저 내고 진 판에, 상대 나무판의 「!」 한 곳을 검사합니다. 진짜 속임수면 그 판은 무효(같은 판 다시)이고 상대는 그 뒤로 속임수를 못 씁니다.'],
  magnifier: ['돋보기', '집중조사 — 내가 먼저 낼 때(카드 고르기 전) 상대 나무판 한 칸을 지켜봅니다. 그 칸에 「!」가 뜨면 진짜 속임수인지 딴짓인지 바로 압니다.'],
  polygraph: ['거짓말탐지기', '손을 얹게 해 묻습니다 — 내가 먼저 내고 진 판에, 상대가 이번 판 속임수를 썼는지만 알려 줍니다.'],
  short_circuiter: ['합선기', '바꿔치기 — 내가 먼저 낼 때, 최종 확인될 카드를 먼저 고르고 다른 종류의 카드를 냅니다. 결과 직전 불이 꺼지며 바뀝니다.'],
  short_circuiter_dice: ['합선기', '바꿔치기 — 내가 먼저 굴릴 때(굴리기 전), 상대가 엿보면 보일 가짜 결과를 고릅니다: 약하게 1·2 / 강하게 6·6. 결과 직전 불이 꺼지며 진짜 주사위로 돌아옵니다.'],
  signal_blocker: ['전파차단기', '속임수 사용금지 — 내가 먼저 낼 때, 이번 판 상대의 속임수·시선 끌기를 막습니다 (딴짓은 됨).'],
  taser: ['테이저건', '딴짓하기 제한 — 상대가 나중에 내는 3턴 동안 딴짓을 합쳐 2번만 할 수 있습니다.'],
  alarm_switch: ['경보 스위치', '시선끌기 — 내가 나중에 낼 때, 「!」 표시 없이 속임수를 씁니다 (상대가 낸 카드를 봄).'],
  alarm_switch_dice: ['경보 스위치', '시선끌기 — 내가 나중에 굴릴 때, 「!」 표시 없이 속임수를 씁니다 (상대 주사위를 봄).'],
  magnifier_dice: ['돋보기', '집중조사 — 내가 먼저 굴릴 때(굴리기 전) 상대 나무판 한 칸을 지켜봅니다. 그 칸에 「!」가 뜨면 진짜 속임수인지 딴짓인지 바로 압니다.'],
  signal_blocker_dice: ['전파차단기', '속임수 사용금지 — 내가 먼저 굴릴 때, 이번 판 상대의 속임수·시선 끌기를 막습니다 (딴짓은 됨).'],
  block_sticker_dice: ['탐지 차단 스티커', '1곳 탐지 금지 — 내가 나중에 굴릴 때 내 나무판 한 칸에 붙입니다. 이번 판 그 칸은 밝혀내기를 못 합니다.'],
  remote_dice: ['리모컨', '속임수 포인트 위치 리셋 — 내가 나중에 굴릴 때(속임수 전) 내 포인트를 다른 칸으로 무작위로 옮깁니다. 들킨 포인트도 풀립니다.'],
  device_detector_dice: ['탐지기', '밝혀내기 — 내가 먼저 굴리고 진 판에, 상대 나무판의 「!」 한 곳을 검사합니다. 진짜 속임수면 그 판은 무효(같은 판 다시)이고 상대는 그 뒤로 속임수를 못 씁니다.'],
  polygraph_dice: ['거짓말탐지기', '손을 얹게 해 묻습니다 — 내가 먼저 굴리고 진 판에, 상대가 이번 판 속임수를 썼는지만 알려 줍니다.'],
  block_sticker: ['탐지 차단 스티커', '1곳 탐지 금지 — 내가 나중에 낼 때 내 나무판 한 칸에 붙입니다. 이번 판 그 칸은 밝혀내기를 못 합니다.'],
  remote: ['리모컨', '속임수 포인트 위치 리셋 — 내가 나중에 낼 때(속임수 전) 내 포인트를 다른 칸으로 무작위로 옮깁니다. 들킨 포인트도 풀립니다.'],
};
const MEMO = ['none', 'suspect', 'clear', 'point'];
const MEMO_KO = { none: '표시 없음', suspect: '의심 (?)', clear: '아님 (✗)', point: '포인트 (붉은 원)' };
const RISE = 0.44;   // card rack travel below the felt (m)

export function makeGame({ W, layout, arrangement, screens, stake, canvas, cam, hud, setDark, diceKit, mode: gameMode = 'dice', highlight = () => {}, log: _log = log }) {
  const table = W.table, top = layout.table.top_y;
  // ---------- mesh maps ----------
  const meshesOf = (prefix) => { const out = []; W.root.traverse(o => { if (o.isMesh && o.name.startsWith(prefix)) out.push(o); }); return out; };
  // v1.3.0 flashing frame (off until the thing is usable now): 4 thin bars round the slot, unlit white
  const frames = [];
  const makeFrame = (s, y, w, d) => {
    const g = new THREE.Group(); g.name = s.id + '_flash_frame'; g.visible = false;
    const mat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const lw = 0.011;
    for (const [px, pz, sx, sz] of [[-w / 2, 0, lw, d + lw], [w / 2, 0, lw, d + lw], [0, -d / 2, w, lw], [0, d / 2, w, lw]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.002, sz), mat); b.position.set(px, 0, pz); b.renderOrder = 3; g.add(b); }
    g.position.set(s.position[0], y + 0.0035, s.position[2]); table.add(g);
    const f = { g, mat, on: false }; frames.push(f); return f;
  };
  let itemOutlinesHidden = 0;
  const cellKeys = Object.entries(arrangement.board.cells).filter(([, p]) => p).map(([k]) => k);
  const spotNames = cellKeys.map(k => SPOT_KO[arrangement.board.cells[k]] || arrangement.board.cells[k]);
  const seatOf = (owner) => owner === 'player' ? 0 : 1;
  const items = [];      // { slot, seat, prop, skill, meshes, gone }
  const cells = [];      // { slot, seat, spot (-1 = empty cell), meshes, hit, mark, bang, memo, know }
  const hitList = [], hitInfo = new Map();
  for (const s of W.slots) {
    const seat = seatOf(s.owner);
    const ms = meshesOf(s.id + '_').filter(m => !/_paint_\d/.test(m.name));
    if (s.cell) {
      const key = s.id.replace(/^(opponent|player)_board_/, '');
      const c = { slot: s, seat, spot: cellKeys.indexOf(key), key, meshes: ms, memo: 'none', know: 'none' };
      // invisible click area over the whole white-line cell
      const [w, , d] = s.size;
      // v1.3.0: as tall as its own object + 2 cm (was 22 cm for all — a low front cell's box hid the tall object behind it)
      const ob = new THREE.Box3(); for (const m of ms) ob.expandByObject(m);
      const hh = ms.length ? Math.max(0.04, ob.max.y - s.base_y + 0.02) : 0.04;
      c.hit = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), new THREE.MeshBasicMaterial({ visible: false }));
      c.hit.position.set(s.position[0], s.base_y + hh / 2, s.position[2]); c.hit.name = s.id + '_hit'; table.add(c.hit);
      // flat chalk mark layer (canvas) on the cell
      const cv = document.createElement('canvas'); cv.width = 576; cv.height = 320;   // drawn at 288×160 logical (×2 for the engraving)
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const mm = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.012, d - 0.012), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      mm.rotation.x = -Math.PI / 2;   // drawn upright for the player (opponent cells hold the player's own notes)
      mm.position.set(s.position[0], s.base_y + 0.0022, s.position[2]); mm.name = s.id + '_mark'; mm.renderOrder = 2; table.add(mm);
      c.canvas = cv; c.tex = tex; c.markMesh = mm; c.frame = makeFrame(s, s.base_y, w, d); c.found = null; c.gone = false;
      // '!' sprite over the object
      c.bang = makeBang(); const bb = new THREE.Box3(); for (const m of ms) bb.expandByObject(m);
      const yTop = ms.length ? bb.max.y : s.base_y + 0.05;
      c.bang.position.set(s.position[0], yTop + 0.075, s.position[2]); c.bang.userData.y0 = c.bang.position.y; c.bang.visible = false; table.add(c.bang);
      cells.push(c);
      for (const m of [c.hit, ...ms]) { hitList.push(m); hitInfo.set(m, { kind: 'cell', cell: c }); }
    } else if (s.prop) {
      const it = { slot: s, seat, prop: s.prop, skill: RULES.ITEM_SKILL[s.prop], meshes: ms, gone: false };
      // v1.3.0 "물건을 제외한 다른 아이템은 흰색 영역선을 없애고": the slot's GLB white outline goes; the frame flashes when usable
      for (const o of meshesOf(s.id + '_').filter(m => /_paint_\d/.test(m.name))) { o.visible = false; itemOutlinesHidden++; }
      it.frame = makeFrame(s, s.base_y ?? top, s.size[0] * 0.92, s.size[2] * 0.92);
      items.push(it);
      for (const m of ms) { hitList.push(m); hitInfo.set(m, { kind: 'item', item: it }); }
    }
  }
  const cellAt = (seat, spot) => cells.find(c => c.seat === seat && c.spot === spot);
  const itemOf = (seat, skill) => items.find(i => i.seat === seat && i.skill === skill);
  // ---------- card racks: rise from a hatch in the table ----------
  const racks = [0, 1].map(seat => {
    const owner = seat === 0 ? 'player' : 'opponent';
    const g = new THREE.Group(); g.name = `${owner}_card_riser`; table.add(g);
    const rack = meshesOf(`${owner}_card_rack`);
    const cards = CARD_KEYS.map(k => meshesOf(`${owner}_${k}_`));
    for (const m of [...rack, ...cards.flat()]) g.attach(m);
    const bb = new THREE.Box3(); for (const m of rack) bb.expandByObject(m);
    // dark hatch slot in the felt where the rack goes down
    const hatch = new THREE.Mesh(new THREE.PlaneGeometry(bb.max.x - bb.min.x + 0.03, bb.max.z - bb.min.z + 0.03),
      new THREE.MeshStandardMaterial({ color: '#060504', roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    hatch.rotation.x = -Math.PI / 2; hatch.position.set((bb.min.x + bb.max.x) / 2, top + 0.0012, (bb.min.z + bb.max.z) / 2); hatch.name = `${owner}_card_hatch`; table.add(hatch);
    const lip = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(bb.max.x - bb.min.x + 0.03, 0.001, bb.max.z - bb.min.z + 0.03)), new THREE.LineBasicMaterial({ color: '#6b5a40' }));
    lip.position.copy(hatch.position); table.add(lip);
    for (const [i, ms] of cards.entries()) for (const m of ms) { hitList.push(m); hitInfo.set(m, { kind: 'card', seat, card: i }); }
    g.position.y = -RISE; g.visible = false;
    return { seat, g, rack, cards, up: 0, centre: bb.getCenter(new THREE.Vector3()) };
  });
  // ---------- 블라인드 다이스: one cup (upside down) + 2 dice per player on the result spot ----------
  const cups = [0, 1].map(seat => {
    const rs = layout.result_slots.find(x => x.id === (seat === 0 ? 'player_result' : 'opponent_result'));
    const holder = new THREE.Group(); holder.name = `${seat === 0 ? 'player' : 'opponent'}_dice`; holder.position.set(rs.position[0], top, rs.position[2]); table.add(holder);
    const cup = diceKit.newCup(`${holder.name}_cup`); holder.add(cup);
    const dice = [0, 1].map(i => { const d = diceKit.newDie(`${holder.name}_die_${i + 1}`); holder.add(d); return d; });
    const c = { seat, holder, cup, dice, side: seat === 0 ? 1 : -1, p: { y: 0, up: 0, x: 0, tilt: 0, sx: 0, sz: 0 } };
    cup.traverse(o => { if (o.isMesh) { hitList.push(o); hitInfo.set(o, { kind: 'cup', seat }); } });
    layDice(c, [1, 1]); holder.visible = false;
    return c;
  });
  // pose: up 0 = upside down over the dice (base on top) · 1 = mouth up; y = lift of the base; x = slide aside; tilt = lean
  function applyCup(c) {
    const { y, up, x, tilt, sx, sz } = c.p;
    c.cup.rotation.set(Math.PI * (1 - up), 0, tilt * c.side);
    c.cup.position.set(x * c.side + sx, y + CUP.H * (1 - up), sz);
  }
  // dice under the cup: values + a little random place/yaw (inside the cup mouth)
  function layDice(c, vals) {
    const j = () => (Math.random() - 0.5) * 0.012;
    vals.forEach((v, i) => { const d = c.dice[i]; diceKit.setTop(d, v, Math.random() * Math.PI * 2); d.position.set((i ? 1 : -1) * DIE_SIZE * 0.85 + j(), DIE_SIZE / 2, j()); });
    applyCup(c);
  }
  const cupTo = (c, to, dur = 0.4) => { const from = { ...c.p }; return tween(dur, k => { for (const key of Object.keys(to)) c.p[key] = from[key] + (to[key] - from[key]) * k; applyCup(c); }); };
  const CUP_DOWN = { y: 0, up: 0, x: 0, tilt: 0, sx: 0, sz: 0 };
  // roll: lift, turn mouth up, shake, turn back over and slam down on the (new) dice
  async function rollCup(seat, vals) {
    const c = cups[seat];
    await cupTo(c, { y: 0.16 }, 0.22);
    for (const d of c.dice) d.visible = false;   // the dice are "in the cup"
    await cupTo(c, { y: 0.3, up: 1 }, 0.25);
    const t0 = now; await tween(0.75, k => { const a = now - t0; c.p.sx = Math.sin(a * 46) * 0.03 * (1 - k * 0.3); c.p.sz = Math.cos(a * 39) * 0.022; applyCup(c); });
    c.p.sx = c.p.sz = 0;
    await cupTo(c, { y: 0.16, up: 0 }, 0.22);
    layDice(c, vals); for (const d of c.dice) d.visible = true;
    await tween(0.09, k => { c.p.y = 0.16 * (1 - k * k); applyCup(c); }, (k) => k);
    shakeHit(seat);
  }
  const shakeHit = (seat) => { shake = Math.max(shake, seat === 0 ? 0.12 : 0.06); };
  const liftCups = () => Promise.all(cups.map(c => cupTo(c, { y: 0.1, x: 0.2, tilt: 0.35 }, 0.55)));
  const dropCups = () => Promise.all(cups.map(c => cupTo(c, CUP_DOWN, 0.35)));
  function setMode(md) {
    gameMode = md === 'rps' ? 'rps' : 'dice';
    for (const c of cups) { c.holder.visible = gameMode === 'dice'; Object.assign(c.p, CUP_DOWN); applyCup(c); }
    screens.setState({ mode: gameMode, dice: null }); disp = 'blank';
    log('GAME', { step: 'mode', mode: gameMode, name: MODE_NAMES[gameMode] });
  }
  // dial + displays (hover text only; dial clicks go through the rules)
  for (const m of W.dialHit) { hitList.push(m); hitInfo.set(m, { kind: 'dial' }); }
  for (const n of ['stock_screen', 'life_screen']) for (const m of meshesOf(n)) { hitList.push(m); hitInfo.set(m, { kind: n }); }
  log('GAME', { step: 'map', item_outline_meshes_hidden: itemOutlinesHidden, flash_frames: frames.length, engraved_cells: cells.filter(c => c.spot >= 0).length, items: items.length, cells: cells.length, spots: spotNames.join('/'), card_meshes: racks.map(r => r.cards.flat().length).join('/'), hit_meshes: hitList.length });

  // ---------- small timeline (the engine waits while anything here runs) ----------
  let now = 0; const tweens = [], timers = [];
  const sleep = (s) => new Promise(r => timers.push({ at: now + s, r }));
  const tween = (dur, fn, ease = (k) => k * k * (3 - 2 * k)) => new Promise(r => { const t0 = now; tweens.push({ t0, dur, fn, ease, r }); fn(0); });
  // presentation queue: one step at a time; a new match bumps `gen` so steps of the old match are dropped
  let busy = 0, gen = 0, queue = Promise.resolve();
  const enqueue = (f) => { const g0 = gen; busy++; queue = queue.then(async () => { try { if (g0 === gen) await f(); } catch (e) { log('GAME', { step: 'present', error: e.message, stack: (e.stack || '').split('\n')[1] }, 'ERROR'); } finally { if (g0 === gen) busy--; } }); };

  // ---------- match ----------
  let m = null, mode = null, swapReal = -1, peek = -1, played = [null, null], shake = 0, flash = 0, fake = '', disp = 'blank';
  const lostAt = [0, 0];
  function newMatch(seed = (Date.now() & 0x7fffffff)) {
    gen++; busy = 0; queue = Promise.resolve(); tweens.length = 0; timers.length = 0;   // old steps are dropped, never resumed
    for (const r of racks) { r.up = 0; r.g.position.y = -RISE; r.g.visible = false; }
    setDark(1); hud.peek(-1);
    m = new GambleMatch();
    m.setup(seed, null, new AiBrain('mid'), { spot_names: spotNames, per_type: 6, hp: 5, mode: gameMode });
    setMode(gameMode);
    for (const it of items) { it.gone = false; for (const o of it.meshes) { o.visible = true; o.position.y = o.userData.y0 ?? (o.userData.y0 = o.position.y); } }
    for (const c of cells) { c.memo = 'none'; c.know = 'none'; c.found = null; restoreCell(c); }
    for (const p of played) if (p) table.remove(p.g);
    played = [null, null]; mode = null; swapReal = -1; peek = -1; fake = '';
    hud.over(null);
    m.start();
    syncScreens(); drawCells();
  }
  const syncScreens = () => {
    screens.setState({ stock: [m.hands[1], m.hands[0]], life: [m.hp[1], m.hp[0]], max: m.cfg.hp, lostAt: [lostAt[1], lostAt[0]] });
    stake.set(m.dial); W.setDial(m.dial);
  };

  // ---------- cell marks ----------
  function drawCells() {
    for (const c of cells) {
      const x = c.canvas.getContext('2d'), w = 288, h = 160;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.canvas.width, c.canvas.height); x.setTransform(2, 0, 0, 2, 0, 0);
      if (c.spot < 0) { c.tex.needsUpdate = true; continue; }
      engrave(x, w, h, c.spot);   // v1.3.0 red engraved pattern = a cheat place
      if (c.found) bigX(x, w, h, c.found === 'hit');   // v1.3.0 inspected: white X nothing · red X cheat point
      const st = c.found ? 'none' : c.seat === 1 ? c.memo : c.know;   // opponent cells: my notes · my cells: what the opponent found
      if (st === 'suspect') chalkQ(x, w * 0.86, h * 0.28);
      if (st === 'clear') chalkX(x, w * 0.86, h * 0.3);
      if (st === 'point') bloodRing(x, w / 2, h / 2, w * 0.4, h * 0.4);
      if (c.seat === 0 && m && m.point[0] === c.spot) dashedRing(x, w / 2, h / 2, w * 0.44, h * 0.42);
      if (m && m.sticker && m.sticker.seat === c.seat && m.sticker.spot === c.spot) hazard(x, w * 0.13, h * 0.25);
      if (m && m.magnify && m.magnify.spot === c.spot && m.magnify.by !== c.seat) lens(x, w * 0.15, h * 0.74, m.magnify.saw);
      c.tex.needsUpdate = true;
    }
  }
  const bangsOff = () => { for (const c of cells) c.bang.visible = false; };

  // ---------- card animation ----------
  const rackTo = (seat, upTarget) => {
    if (gameMode === 'dice') return Promise.resolve();   // dice: the cards stay under the table
    const r = racks[seat];
    if (upTarget > 0) {   // only cards still in the hand come up
      for (const [i, ms] of r.cards.entries()) for (const o of ms) o.visible = m.hands[seat][i] > 0;
      r.g.visible = true;
    }
    const from = r.up;
    return tween(0.55, k => { r.up = from + (upTarget - from) * k; r.g.position.y = -RISE * (1 - r.up); }).then(() => { if (upTarget === 0) r.g.visible = false; });
  };
  // a played card: copies of the rack card meshes, flying to the result spot, face down
  function playCard(seat, card) {
    const r = racks[seat];
    const src = r.cards[card];
    const ctr = new THREE.Box3(); for (const o of src) ctr.expandByObject(o);
    const g = new THREE.Group(); g.name = `played_${seat}`;
    const c0 = ctr.getCenter(new THREE.Vector3());
    table.add(g); g.position.copy(table.worldToLocal(c0.clone()));
    const stand = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, seat === 1 ? Math.PI : 0, 0));
    g.quaternion.copy(stand); g.updateMatrixWorld(true);
    // clone in stand pose: attach keeps world transform
    for (const o of src) { const cl = o.clone(); cl.visible = true; o.parent.add(cl); cl.updateMatrixWorld(true); g.attach(cl); o.parent.remove(cl); }
    for (const o of src) o.visible = false;   // leaves the rack
    const rs = layout.result_slots.find(x => x.id === (seat === 0 ? 'player_result' : 'opponent_result'));
    const to = new THREE.Vector3(rs.position[0], rs.position[1] + 0.006, rs.position[2]);
    const p0 = g.position.clone();
    const p = { seat, card, g, stand, angle: 0 };
    p.setAngle = (a) => { p.angle = a; g.quaternion.copy(stand).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), a)); };
    played[seat] = p;
    return tween(0.5, k => { g.position.lerpVectors(p0, to, k); g.position.y += Math.sin(k * Math.PI) * 0.12; p.setAngle(k * Math.PI / 2); }).then(() => p);
  }
  // rebuild the played card as another card (swap in the dark): the clones are re-made from the rack meshes in stand pose
  function rebuildPlayed(p, card) {
    const r = racks[p.seat], keepPos = p.g.position.clone(), keepQ = p.g.quaternion.clone();
    for (const ch of [...p.g.children]) p.g.remove(ch);
    // clones keep their rack transform; put the group at that card's centre in stand pose, attach, then restore the pose
    const ctr = new THREE.Box3(); for (const o of r.cards[card]) { const v = o.visible; o.visible = true; ctr.expandByObject(o); o.visible = v; }
    p.g.position.copy(table.worldToLocal(ctr.getCenter(new THREE.Vector3()))); p.g.quaternion.copy(p.stand); p.g.updateMatrixWorld(true);
    for (const o of r.cards[card]) { const v = o.visible; o.visible = true; const cl = o.clone(); o.parent.add(cl); cl.updateMatrixWorld(true); p.g.attach(cl); o.parent.remove(cl); o.visible = v; }
    p.g.position.copy(keepPos); p.g.quaternion.copy(keepQ); p.card = card;
  }
  const clearPlayed = () => Promise.all(played.map((p, s) => p && tween(0.35, k => { p.g.position.y = top + 0.006 - k * 0.05; }).then(() => { table.remove(p.g); played[s] = null; })));
  const vanish = (it) => { if (!it || it.gone) return Promise.resolve(); it.gone = true;
    for (const o of it.meshes) o.userData.y0 ??= o.position.y;
    return tween(0.7, k => { for (const o of it.meshes) o.position.y = o.userData.y0 + Math.sin(k * Math.PI) * 0.03 - k * 0.16; }).then(() => { for (const o of it.meshes) o.visible = false; }); };

  // v1.3.0 a found cheat object drops through the board and is gone; restored on reset / new match
  const vanishCell = (c) => { if (!c || c.gone || !c.meshes.length) return Promise.resolve(); c.gone = true;
    for (const o of c.meshes) o.userData.y0 ??= o.position.y;
    return tween(0.8, k => { for (const o of c.meshes) o.position.y = o.userData.y0 + Math.sin(k * Math.PI) * 0.025 - k * 0.2; }).then(() => { for (const o of c.meshes) o.visible = false; }); };
  function restoreCell(c) { c.gone = false; for (const o of c.meshes) { o.visible = true; if (o.userData.y0 !== undefined) o.position.y = o.userData.y0; } }
  // v1.3.0 inspection result on a place (탐지기 / 돋보기, either player)
  async function inspected(c, hit, by) {
    c.found = hit ? 'hit' : 'clear'; drawCells();
    log('GAME', { step: 'inspect_mark', by: by === 0 ? 'me' : 'opponent', board: c.seat === 0 ? 'mine' : 'opponent', spot: SN(c.spot), mark: hit ? 'red_X' : 'white_X', object: hit ? 'removed' : 'stays' });
    if (hit) await vanishCell(c);
  }

  // ---------- event presentation ----------
  const N = (t, tone) => hud.note(t, tone);
  const SN = (i) => spotNames[i];
  // Korean particle after a name: final consonant → a (을/은), else b (를/는)
  const J = (w, a, b) => { if (!w) return ''; const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c <= 11171 && c % 28 ? a : b); };
  function present(ev) {
    switch (ev.type) {
      case 'round_start': enqueue(async () => {
        if (gameMode === 'dice') { screens.setState({ dice: null }); disp = 'blank'; await dropCups(); }   // the left display is blank between results
        await clearPlayed(); bangsOff(); peek = -1; mode = null; swapReal = -1; fake = ''; hud.peek(-1); syncScreens(); drawCells();
        N(`${ev.round + 1}판${ev.replay ? ' (무효 — 다시)' : ''} · ${ev.first === 0 ? '내가 먼저 냅니다' : '상대가 먼저 냅니다 — 그다음 내 차례(속임수·딴짓 가능)'}`, ev.replay ? 'warn' : 'info');
      }); break;
      case 'phase': enqueue(async () => { await rackTo(ev.actor, 1); }); break;
      case 'pick': enqueue(async () => {
        if (gameMode === 'dice') {
          await rollCup(ev.seat, ev.shown);
          N(ev.seat === 0 ? '주사위를 굴려 통을 덮었습니다 — 나도 결과를 모릅니다' : m.first === 1 ? '상대가 주사위를 굴려 통을 덮었습니다' : '상대도 주사위를 굴렸습니다', ev.seat === 0 ? 'info' : undefined);
          return;
        }
        await playCard(ev.seat, ev.card); await rackTo(ev.seat, 0);
        if (ev.seat === 1) N(m.first === 1 ? '상대가 카드를 냈습니다 (뒷면)' : '상대도 카드를 냈습니다');
      }); break;
      case 'dial': enqueue(async () => { stake.set(ev.value); W.setDial(ev.value); if (ev.seat === 1) N(`상대가 전기충격 다이얼을 ${ev.value}(으)로 올렸습니다`, 'warn'); }); break;
      case 'block': case 'bluff_limit': case 'reset': case 'sticker': case 'magnify': case 'swap_set': {
        const skill = ev.type === 'swap_set' ? 'swap' : ev.type;
        const it = itemOf(ev.seat, skill);
        enqueue(async () => {
          const me = ev.seat === 0;
          const txt = {
            block: me ? '전파차단기 — 이번 판 상대 속임수 사용금지' : '상대가 전파차단기를 켰습니다 — 이번 판 속임수를 못 씁니다 (딴짓은 됨)',
            bluff_limit: me ? '테이저건 — 상대는 3턴 동안 딴짓 2번만' : '상대가 테이저건을 겨눴습니다 — 3턴 동안 딴짓 2번만',
            reset: me ? `리모컨 — 새 포인트: ${SN(m.point[0])}${ev.was_found ? ' · 들킴 풀림' : ''}` : '상대가 리모컨으로 포인트를 옮겼습니다 — 내 메모가 틀릴 수 있습니다',
            sticker: me ? `탐지 차단 스티커 — 이번 판 내 ${J(SN(ev.spot), '은', '는')} 밝혀내기 금지` : `상대가 자기 ${SN(ev.spot)}에 탐지 차단 스티커를 붙였습니다`,
            magnify: me ? `돋보기 — 상대 ${J(SN(ev.spot), '을', '를')} 지켜봅니다` : `상대가 돋보기로 내 ${J(SN(ev.spot), '을', '를')} 지켜봅니다`,
            swap: me ? (gameMode === 'dice' ? `합선기 — 상대가 엿보면 가짜 결과 ${DICE.FAKE_NAMES[ev.to] || ''}가 보입니다` : '합선기 — 바꿔치기 준비됨') : '상대가 합선기를 만졌습니다…',
          }[skill];
          N(txt, me ? 'good' : 'warn');
          if (skill === 'reset' && me) for (const c of cells) if (c.seat === 0) c.know = 'none';
          if (skill === 'reset') { let wiped = 0; for (const c of cells) if (c.seat === ev.seat && (c.found || c.gone)) { c.found = null; restoreCell(c); wiped++; }
            log('GAME', { step: 'reset_marks', board: me ? 'mine' : 'opponent', x_marks_wiped: wiped }); }
          drawCells(); await vanish(it);
        });
        break;
      }
      case 'mark': enqueue(async () => { const c = cellAt(ev.seat, ev.spot); c.bang.visible = true; c.bang.userData.t0 = now; await sleep(0.25); }); break;
      case 'cheat': enqueue(async () => {
        if (ev.way === 'attention') await vanish(itemOf(ev.seat, 'attention'));
        if (ev.seat === 0 && gameMode === 'dice') { peek = ev.card; hud.peek(ev.card); N(`엿봤습니다 — 상대 주사위: ${DICE.label(ev.card)}`, 'good'); await peekCup(1); }
        else if (ev.seat === 0) { peek = ev.card; hud.peek(ev.card); N(`엿봤습니다 — 상대 카드: ${CARD_NAMES[ev.card]}`, 'good'); await peekTilt(); }
        else if (ev.way === 'attention') N('경보가 울렸습니다 — 상대가 시선을 돌린 틈에 뭔가 했습니다', 'warn');
      }); break;
      case 'magnify_hit': enqueue(async () => {
        if (ev.by === 0) { cellAt(1, ev.spot).memo = ev.real ? 'point' : 'clear'; N(`돋보기: 상대 ${SN(ev.spot)}의 「!」 = ${ev.real ? '진짜 속임수!' : '딴짓'}`, ev.real ? 'good' : 'info'); }
        else N(`상대 돋보기가 내 ${J(SN(ev.spot), '을', '를')} 봤습니다 (${ev.real ? '진짜' : '딴짓'})`, ev.real ? 'bad' : 'info');
        await inspected(cellAt(1 - ev.by, ev.spot), ev.real, ev.by);
      }); break;
      case 'swap': break;   // staged inside 'reveal'
      case 'reveal': if (gameMode === 'dice') { enqueue(async () => {
        await sleep(0.4);
        if (ev.swapped) await lightsOutDice(m.first, ev.dice[m.first]);
        await liftCups();
        screens.setState({ dice: [ev.dice[1], ev.dice[0]] }); disp = 'dice';   // [opponent, me] — shown until the next round starts
        const r = ev.result, me = r > 0 ? '이겼습니다' : r < 0 ? '졌습니다' : '비겼습니다';
        N(`공개 — 나 ${ev.dice[0].join('·')} (합 ${ev.sums[0]}) : 상대 ${ev.dice[1].join('·')} (합 ${ev.sums[1]}) → ${me}`, r > 0 ? 'good' : r < 0 ? 'bad' : 'info');
        log('GAME', { step: 'dice_reveal', me: ev.dice[0].join('·'), opp: ev.dice[1].join('·'), result: r, swapped: ev.swapped, display: 'on' });
        await sleep(0.5);
      }); break; }
      enqueue(async () => {
        await sleep(0.4);
        if (ev.swapped) await lightsOutSwap(m.first, ev.cards[m.first]);
        await Promise.all(played.map(p => p && tween(0.55, k => { p.setAngle(Math.PI / 2 - k * Math.PI); p.g.position.y = top + 0.006 + Math.sin(k * Math.PI) * 0.1; })));
        const r = ev.result, me = r > 0 ? '이겼습니다' : r < 0 ? '졌습니다' : '비겼습니다';
        N(`공개 — 나 ${CARD_NAMES[ev.cards[0]]} : 상대 ${CARD_NAMES[ev.cards[1]]} → ${me}`, r > 0 ? 'good' : r < 0 ? 'bad' : 'info');
        await sleep(0.3);
      }); break;
      case 'judge_ask': enqueue(async () => {
        if (ev.first === 0) { mode = 'judge'; N('먼저 내고 졌습니다 — 탐지기(밝혀내기)·거짓말탐지기를 쓰거나 넘어가세요', 'warn'); }
        else N('상대가 결과를 따지는 중…');
      }); break;
      case 'detector': enqueue(async () => {
        await vanish(itemOf(ev.by, 'detector'));
        N(ev.by === 0 ? `거짓말탐지기: 상대는 이번 판 속임수를 ${ev.cheated ? '썼습니다!' : '쓰지 않았습니다'}` : `상대가 거짓말탐지기를 썼습니다 — 바늘이 ${ev.cheated ? '튀었습니다' : '잠잠합니다'}`, ev.by === 0 ? (ev.cheated ? 'good' : 'info') : 'warn');
      }); break;
      case 'expose': enqueue(async () => {
        await vanish(itemOf(ev.by, 'expose'));
        const c = cellAt(1 - ev.by, ev.spot);
        if (ev.by === 0) c.memo = ev.hit ? 'point' : 'clear'; else c.know = ev.hit ? 'point' : 'clear';
        await inspected(c, ev.hit, ev.by);
        N(ev.by === 0 ? `탐지기로 상대 ${SN(ev.spot)} 검사 — ${ev.hit ? '속임수 포인트 적중!' : '아무것도 없습니다'}` : `상대 탐지기가 내 ${J(SN(ev.spot), '을', '를')} 검사 — ${ev.hit ? '들켰습니다!' : '빗나갔습니다'}`, (ev.by === 0) === ev.hit ? 'good' : 'bad');
      }); break;
      case 'round_void': enqueue(async () => { N('밝혀냈습니다 — 이번 판은 무효, 같은 판을 다시 합니다', 'warn'); await sleep(1.6); m.next(); }); break;
      case 'judge_pass': mode = null; break;
      case 'round_end': enqueue(async () => {
        mode = null;
        if (ev.loser >= 0) { lostAt[ev.loser] = now + 1.2; await zap(ev.loser, ev.dmg); }
        syncScreens();
        N(ev.loser < 0 ? '비김 — 목숨 그대로' : `${ev.loser === 0 ? '내가' : '상대가'} 전기충격 ${ev.dmg} — 목숨 나 ${ev.hp[0]} · 상대 ${ev.hp[1]}`, ev.loser === 0 ? 'bad' : ev.loser === 1 ? 'good' : 'info');
        await sleep(1.4);
        if (!m.is_over()) m.next();
      }); break;
      case 'refill': enqueue(async () => { N(`${ev.seat === 0 ? '내' : '상대'} 카드가 다 떨어져 종류별 1장씩 다시 받았습니다`); syncScreens(); }); break;
      case 'bluff_limit_end': enqueue(async () => { N(ev.seat === 0 ? '테이저건 제한이 끝났습니다' : '상대의 딴짓 제한이 끝났습니다'); }); break;
      case 'match_end': enqueue(async () => { await sleep(0.6); hud.over(ev.winner === 0 ? '승리' : ev.winner === 1 ? '패배' : '무승부', `목숨 나 ${ev.hp[0]} · 상대 ${ev.hp[1]}`); }); break;
      default: break;
    }
  }
  // cheat peek: the opponent's face-down card lifts on its far edge toward me for a moment
  const peekTilt = async () => { const p = played[1]; if (!p) return; await tween(0.35, k => p.setAngle(Math.PI / 2 + k * 0.55)); await sleep(1.1); await tween(0.35, k => p.setAngle(Math.PI / 2 + 0.55 * (1 - k))); };
  // dice peek: the first player's cup tips up on the side facing me, then back down
  const peekCup = async (seat) => { const c = cups[seat]; await cupTo(c, { y: 0.03, tilt: -0.55 }, 0.3); await sleep(1.1); await cupTo(c, CUP_DOWN, 0.3); };
  // dice 바꿔치기: lights out → the fake dice under the first player's cup become the real ones → lights back
  async function lightsOutDice(seat, real) {
    log('GAME', { step: 'swap_staging', mode: 'dice', seat, shown: cups[seat].dice.map(d => d.userData.top).join('·'), real: real.join('·') });
    await tween(0.18, k => setDark(1 - k * 0.97));
    await sleep(0.35); layDice(cups[seat], real); await sleep(0.55);
    await tween(0.12, k => setDark(0.03 + k * 0.5)); await tween(0.08, k => setDark(0.53 - k * 0.4)); await tween(0.4, k => setDark(0.13 + k * 0.87));
    N(seat === 0 ? '합선 — 불이 꺼진 사이 가짜 주사위를 진짜로 돌려놓았습니다' : '합선! 불이 꺼졌다 켜졌습니다 — 엿본 주사위가 가짜였을 수 있습니다', seat === 0 ? 'good' : 'bad');
  }
  // 바꿔치기: lights out → the first player's card becomes the real one → lights back
  async function lightsOutSwap(seat, real) {
    log('GAME', { step: 'swap_staging', seat, shown: CARD_NAMES[played[seat]?.card], real: CARD_NAMES[real] });
    await tween(0.18, k => setDark(1 - k * 0.97));
    await sleep(0.35);
    if (played[seat]) rebuildPlayed(played[seat], real);
    await sleep(0.55);
    await tween(0.12, k => setDark(0.03 + k * 0.5)); await tween(0.08, k => setDark(0.53 - k * 0.4)); await tween(0.4, k => setDark(0.13 + k * 0.87));
    N(seat === 0 ? '합선 — 불이 꺼진 사이 카드를 바꿔치기했습니다' : '합선! 불이 꺼진 사이 상대 카드가 바뀌었습니다', seat === 0 ? 'good' : 'bad');
  }
  async function zap(loser, dmg) {
    if (loser === 0) { flash = 1; shake = 0.35 + dmg * 0.08; }
    for (let i = 0; i < 2 + dmg; i++) { await tween(0.05, k => setDark(1 - k * (loser === 0 ? 0.2 : 0.6))); await tween(0.07, k => setDark(0.4 + k * 0.6)); }
    setDark(1);
  }

  // ---------- input ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function under(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const vis = hitList.filter(o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; });
    const hit = ray.intersectObjects(vis, false)[0];
    return hit ? hitInfo.get(hit.object) : null;
  }
  const why = (w) => WHY_TEXT[w] || w;
  const myPickTurn = () => m && m.actor() === 0 && m.picked[0] === -1 && !busy;
  // what clicking `h` would do now ('' = allowed) — used by both the tooltip and the click
  function intent(h) {
    if (!m || !h) return null;
    if (h.kind === 'item') {
      const it = h.item; if (it.seat !== 0 || it.gone) return { act: null };
      const sk = it.skill;
      if (sk === 'expose') return { act: 'expose', w: m.left.expose[0] <= 0 ? 'no_uses' : mode !== 'judge' ? 'after_result' : !m.marks.length ? 'not_marked' : '' };
      if (sk === 'detector') return { act: 'detector', w: m.why_not(0, 'judge', 'detector') };
      if (sk === 'attention') return { act: 'attention', w: busy ? 'not_your_turn' : m.why_not(0, 'attention') };
      if (sk === 'swap' && m.dice) return { act: 'swap_dice', w: busy ? 'not_your_turn' : m.why_not(0, 'swap') };
      return { act: sk, w: busy ? 'not_your_turn' : m.why_not(0, sk) };
    }
    if (h.kind === 'card') {
      if (h.seat !== 0) return { act: null };
      if (mode === 'swap') return { act: 'swap_real', w: m.why_not(0, 'swap', h.card) };
      return { act: 'pick', w: busy ? 'not_your_turn' : m.why_not(0, 'pick', h.card) };
    }
    if (h.kind === 'cell') {
      const c = h.cell; if (c.spot < 0) return { act: null };
      if (c.seat === 1) {
        if (mode === 'magnify') return { act: 'magnify_at', w: m.why_not(0, 'magnify', c.spot) };
        if (mode === 'expose') return { act: 'expose_at', w: m.why_not(0, 'judge', 'spot:' + c.spot) };
        return { act: 'memo', w: '' };
      }
      if (mode === 'sticker') return { act: 'sticker_at', w: m.why_not(0, 'sticker', c.spot) };
      if (c.spot === m.point[0]) return { act: 'cheat', w: busy ? 'not_your_turn' : m.why_not(0, 'cheat') };
      return { act: 'bluff', w: busy ? 'not_your_turn' : m.why_not(0, 'bluff', c.spot) };
    }
    if (h.kind === 'cup') { if (h.seat !== 0 || !m.dice) return { act: null }; return { act: 'roll', w: busy ? 'not_your_turn' : m.why_not(0, 'pick', 'roll') }; }
    if (h.kind === 'dial') return { act: 'dial', w: busy ? 'not_your_turn' : m.why_not(0, 'dial', Math.min(5, m.dial + 1)) };
    return { act: null };
  }
  function tipFor(h) {
    if (!h) return null;
    const it = intent(h) || {};
    const can = it.act && it.act !== 'memo' ? (it.w === '' ? '지금 클릭해서 사용' : '지금은 못 함 — ' + why(it.w)) : '';
    if (h.kind === 'item') {
      const [name, desc] = ITEM_INFO[h.item.prop + (m.dice && ITEM_INFO[h.item.prop + '_dice'] ? '_dice' : '')] || [h.item.prop, ''];
      return { title: (h.item.seat === 1 ? '상대의 ' : '') + name, body: desc, foot: h.item.seat === 0 ? can : '상대가 쓸 수 있는 아이템 (쓰면 사라짐)' };
    }
    if (h.kind === 'card') {
      const n = m.hands[h.seat][h.card];
      return { title: (h.seat === 1 ? '상대의 ' : '') + CARD_NAMES[h.card] + ' 카드', body: `남은 ${n}장 · 바위 > 가위 > 보 > 바위`, foot: h.seat === 0 ? (mode === 'swap' ? '바꿔치기: 이 카드를 최종 확인될 카드로 — ' + (it.w ? why(it.w) : '클릭') : can) : '' };
    }
    if (h.kind === 'cell') {
      const c = h.cell;
      if (c.spot < 0) return { title: '빈 칸', body: '아무것도 없는 칸입니다.' };
      const nm = SN(c.spot), bang = c.bang.visible ? ' · 이번 차례 「!」' : '';
      if (c.seat === 1) return { title: `상대의 ${nm}`, body: `상대가 속임수를 숨길 수 있는 곳${bang}. 내 메모: ${MEMO_KO[c.memo]}`, foot: mode === 'magnify' || mode === 'expose' ? (it.w ? '못 함 — ' + why(it.w) : '클릭해서 검사') : '클릭 = 메모 (의심 → 아님 → 포인트 → 지움)' };
      const pt = m.point[0] === c.spot;
      return { title: `내 ${nm}${pt ? ' — 내 속임수 포인트' : ''}`, body: `${pt ? `여기에 손대면 속임수(상대 ${m.dice ? '주사위' : '카드'}를 봄)` : '손대면 딴짓(가짜 「!」)'}${bang}. 상대가 아는 것: ${MEMO_KO[c.know]}`, foot: mode === 'sticker' ? (it.w ? '못 함 — ' + why(it.w) : '클릭해서 스티커 붙이기') : can };
    }
    if (h.kind === 'cup') return { title: h.seat === 0 ? '내 주사위 통' : '상대의 주사위 통', body: '블라인드 다이스 — 주사위 2개를 가린 채 굴립니다. 둘 다 굴리면 함께 열어 합이 큰 쪽이 이기고, 같으면 비깁니다 (굴린 사람도 결과를 모름).', foot: h.seat === 0 ? (it.w === '' ? '지금 클릭해서 굴리기' : '지금은 못 함 — ' + why(it.w)) : '' };
    if (h.kind === 'dial') return { title: '전기충격 다이얼', body: `이번 판 진 쪽이 잃는 목숨 수 — 지금 ${m.dial}. 내 ${m.dice ? '주사위 굴리는' : '카드 고르는'} 차례에 클릭·휠로 올립니다 (상대가 올린 값 아래로는 못 내림).`, foot: can };
    if (h.kind === 'stock_screen' && m.dice) return { title: '주사위 결과', body: '결과를 확인하는 동안에만 두 사람의 주사위와 합이 뜹니다 (위 상대 · 아래 나).' };
    if (h.kind === 'stock_screen') return { title: '남은 카드', body: `위 상대 · 아래 나 — 바위·보·가위 장수. 나 ${m.hands[0].join('·')} / 상대 ${m.hands[1].join('·')}` };
    if (h.kind === 'life_screen') return { title: '목숨', body: `나 ${m.hp[0]} · 상대 ${m.hp[1]} (0이 되면 패배)` };
    return null;
  }
  let hover = null, lastPt = null, dragging = false, reHover = 0, hlKey = '';
  // v1.3.0 blue glow round the thing under the cursor (item, board object, card, cup)
  const meshesIn = (o) => { const out = []; o.traverse(q => { if (q.isMesh) out.push(q); }); return out; };
  function setHover(h) {
    const key = !h ? '' : h.kind === 'item' ? 'i' + h.item.slot.id : h.kind === 'cell' ? 'c' + h.cell.slot.id + (h.cell.gone ? 'g' : '') : h.kind === 'card' ? `k${h.seat}${h.card}` : h.kind === 'cup' ? 'u' + h.seat : '';
    if (key === hlKey) return; hlKey = key;
    const list = !key ? null : h.kind === 'item' ? (h.item.gone ? null : h.item.meshes) : h.kind === 'cell' ? (h.cell.gone || !h.cell.meshes.length ? null : h.cell.meshes)
      : h.kind === 'card' ? racks[h.seat].cards[h.card] : h.kind === 'cup' ? meshesIn(cups[h.seat].cup) : null;
    highlight(list && list.length ? list : null);
    log('INPUT', { action: 'hover_glow', target: key || 'none', meshes: list?.length || 0 }, 'DEBUG');
  }
  // v1.3.0 which frames flash: my usable items/cells now (same test as the click: intent().w === '')
  let flashT = 0, flashCount = -1;
  function updateFrames(dt) {
    if ((flashT += dt) > 0.12) { flashT = 0; let n = 0;
      for (const it of items) { const ok = !!m && !it.gone && it.seat === 0 && (() => { const t = intent({ kind: 'item', item: it }); return t && t.act && t.w === ''; })(); it.frame.on = ok; n += ok; }
      for (const c of cells) { const t = m && c.spot >= 0 ? intent({ kind: 'cell', cell: c }) : null; c.frame.on = !!(t && t.act && t.act !== 'memo' && t.w === ''); n += c.frame.on; }
      if (n !== flashCount) { log('GAME', { step: 'flash_frames', on: n, items: items.filter(i => i.frame.on).map(i => i.prop).join('/') || '-', cells: cells.filter(c => c.frame.on).map(c => (c.seat ? 'opp:' : 'me:') + SN(c.spot)).join('/') || '-' }); flashCount = n; } }
    const k = 0.5 + 0.5 * Math.sin(now * 9), a = 0.25 + 0.75 * k * k;   // 번쩍번쩍: fast, mostly-on pulse
    for (const f of frames) { f.g.visible = f.on; if (f.on) f.mat.opacity = a; }
  }
  function onMove(e) {
    lastPt = { clientX: e.clientX, clientY: e.clientY };
    hover = under(e);
    const tip = tipFor(hover);
    hud.tip(tip, e.clientX, e.clientY);
    setHover(hover);
    const it = intent(hover);
    canvas.style.cursor = it && it.act && (it.act === 'memo' || it.w === '') ? 'pointer' : '';
  }
  // returns true when the click was a game action
  function onClick(e) {
    const h = under(e); const it = intent(h);
    if (!it || !it.act) return false;
    if (it.act !== 'memo' && it.w) { N('못 함 — ' + why(it.w), 'info'); log('INPUT', { action: it.act, refused: it.w }); return true; }
    log('INPUT', { action: it.act, target: h.kind === 'cell' ? `${h.cell.seat}:${SN(h.cell.spot)}` : h.kind === 'card' ? CARD_NAMES[h.card] : h.item?.prop || h.kind });
    switch (it.act) {
      case 'pick':
        if (swapReal >= 0) { N(`바꿔치기: 보여 줄 카드 ${CARD_NAMES[h.card]} → 결과 직전 ${CARD_NAMES[swapReal]}로`, 'good'); }
        m.pick_by(0, h.card); mode = null; break;
      case 'swap_real': m.swap_by(0, h.card); swapReal = h.card; mode = null; N(`최종 확인될 카드 = ${CARD_NAMES[h.card]} — 이제 낼 카드(다른 종류)를 고르세요`, 'good'); break;
      case 'swap': mode = 'swap'; N('합선기 — 최종 확인될 카드를 먼저 고르세요 (Esc 취소)', 'info'); break;
      case 'swap_dice': mode = 'swap_dice'; N('합선기 — 상대가 엿보면 보일 가짜 결과를 고르세요: [약하게 1·2] / [강하게 6·6] (Esc 취소)', 'info'); break;
      case 'roll': m.pick_by(0, 'roll'); mode = null; break;
      case 'magnify': mode = 'magnify'; N('돋보기 — 지켜볼 상대 나무판 칸을 고르세요 (Esc 취소)', 'info'); break;
      case 'sticker': mode = 'sticker'; N('탐지 차단 스티커 — 붙일 내 나무판 칸을 고르세요 (Esc 취소)', 'info'); break;
      case 'expose': mode = 'expose'; N('탐지기 — 검사할 상대의 「!」 칸을 고르세요 (Esc 취소)', 'info'); break;
      case 'magnify_at': m.act_by(0, 'magnify', h.cell.spot); mode = null; break;
      case 'sticker_at': m.act_by(0, 'sticker', h.cell.spot); mode = null; break;
      case 'expose_at': mode = null; m.judge_by(0, 'spot:' + h.cell.spot, 'click'); break;
      case 'detector': m.judge_by(0, 'detector', 'click'); break;
      case 'memo': { const c = h.cell; c.memo = MEMO[(MEMO.indexOf(c.memo) + 1) % MEMO.length]; drawCells(); log('GAME', { step: 'memo', spot: SN(c.spot), memo: c.memo }); break; }
      case 'cheat': m.act_by(0, 'cheat'); break;
      case 'bluff': m.act_by(0, 'bluff', h.cell.spot); break;
      case 'dial': dialStep(+1); break;
      default: m.act_by(0, it.act); break;
    }
    pump(); return true;
  }
  function dialStep(d) {
    if (!myPickTurn()) { N('다이얼은 내 카드 고르는 차례에만 — ' + why(m ? m.why_not(0, 'dial', m.dial) : ''), 'info'); return; }
    let v = m.dial + d; if (v > RULES.DIAL[1]) v = m.dial_floor;   // click past 5 wraps back to the round's floor
    const w = m.why_not(0, 'dial', v);
    if (w) { N('다이얼: ' + why(w), 'info'); return; }
    m.act_by(0, 'dial', v); pump();
  }
  function onWheel(e) { const h = under(e); if (h?.kind !== 'dial') return false; dialStep(e.deltaY < 0 ? 1 : -1); return true; }
  // 합선기 in dice mode: the fake result the peeker will see
  function chooseFake(kind) {
    if (mode !== 'swap_dice' || !m) return;
    const w = m.why_not(0, 'swap', kind); if (w) { N('못 함 — ' + why(w), 'info'); return; }
    log('INPUT', { action: 'swap_fake', fake: kind }); m.swap_by(0, kind); fake = kind; mode = null; pump();
  }
  function cancel() { if (mode && mode !== 'judge') { if (mode === 'swap') swapReal = -1; mode = m?.ask && m.first === 0 ? 'judge' : null; N('취소했습니다'); return true; } return false; }
  function pass() { if (m?.ask && m.first === 0) { m.judge_by(0, 'pass', 'button'); mode = null; pump(); } }
  const pump = () => { for (const ev of m.pop_events()) present(ev); };

  // ---------- per frame ----------
  function update(t, dt) {
    now = t;
    for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i], k = Math.min(1, (now - w.t0) / w.dur); w.fn(w.ease(k)); if (k >= 1) { tweens.splice(i, 1); w.r(); } }
    for (let i = timers.length - 1; i >= 0; i--) if (now >= timers[i].at) { timers[i].r(); timers.splice(i, 1); }
    if (m && !busy) { m.tick(dt); pump(); }
    for (const c of cells) if (c.bang.visible) { const a = now - (c.bang.userData.t0 || 0); c.bang.position.y = c.bang.userData.y0 + Math.sin(now * 3 + c.spot) * 0.008; c.bang.scale.setScalar(Math.min(1, a * 5) * 0.075); }
    // the scene changes under a still cursor (items vanish, racks move) → refresh the tooltip 4× a second
    if (lastPt && !dragging && (reHover += dt) > 0.25) { reHover = 0; onMove(lastPt); }
    updateFrames(dt);
    shake = Math.max(0, shake - dt * 1.4); flash = Math.max(0, flash - dt * 2.2);
    hud.flash(flash);
    hud.status(statusLine());
  }
  function statusLine() {
    if (!m) return { banner: '', prompt: '' };
    const role = m.first === 0 ? '내가 먼저' : '상대가 먼저';
    const banner = m.is_over() ? '경기 끝' : `${MODE_NAMES[m.mode]} · ${m.round_index + 1}판 · ${role} · 목숨 나 ${m.hp[0]} / 상대 ${m.hp[1]} · 다이얼 ⚡${m.dial}`;
    let prompt = '';
    if (busy) prompt = '';
    else if (mode === 'swap') prompt = '합선기: 최종 확인될 카드를 고르세요';
    else if (mode === 'swap_dice') prompt = '합선기: 상대가 엿보면 보일 가짜 결과 — 약하게(1·2) 또는 강하게(6·6)';
    else if (mode === 'magnify') prompt = '돋보기: 상대 나무판 칸을 고르세요';
    else if (mode === 'sticker') prompt = '스티커: 내 나무판 칸을 고르세요';
    else if (mode === 'expose') prompt = '탐지기: 상대의 「!」 칸을 고르세요';
    else if (m.ask && m.first === 0) prompt = '졌습니다 — 탐지기·거짓말탐지기를 클릭하거나 [넘어가기]';
    else if (m.dice && m.actor() === 0 && m.picked[0] === -1) prompt = m.first === 0
      ? `내 주사위 통을 클릭해서 굴리세요${fake ? ` (합선기: 상대에겐 ${DICE.FAKE_NAMES[fake]})` : ''} · 먼저 쓸 수 있는 것: 전파차단기·테이저건·돋보기·합선기·다이얼`
      : `상대 주사위는 통 아래 — 내 나무판 물건에 손대기(포인트 = 속임수로 상대 주사위 엿보기, 다른 곳 = 딴짓, 이번 차례 ${m.bluffs_room(0)}번 더) · 경보 스위치·리모컨·스티커 · 다이얼 · 그다음 내 통 클릭${peek && peek.dice ? ` · 엿본 주사위: ${DICE.label(peek)}` : ''}`;
    else if (m.actor() === 0 && m.picked[0] === -1) prompt = m.first === 0
      ? `카드를 고르세요${swapReal >= 0 ? ` (바꿔치기: ${CARD_NAMES[swapReal]}와 다른 카드)` : ''} · 먼저 쓸 수 있는 것: 전파차단기·테이저건·돋보기·합선기·다이얼`
      : `상대 카드는 뒷면 — 내 나무판 물건에 손대기(포인트 = 속임수, 다른 곳 = 딴짓, 이번 차례 ${m.bluffs_room(0)}번 더) · 경보 스위치·리모컨·스티커 · 다이얼 · 그다음 카드${peek >= 0 ? ` · 엿본 카드: ${CARD_NAMES[peek]}` : ''}`;
    else if (m.actor() === 1) prompt = '상대가 고르는 중…';
    return { banner, prompt, judge: !!(m.ask && m.first === 0 && !busy), cancel: !!(mode && mode !== 'judge'), fake: mode === 'swap_dice' };
  }
  return {
    newMatch, update, onMove, onClick, onWheel, cancel, pass, chooseFake, setMode, get mode() { return gameMode; }, cups,
    setDrag(on) { dragging = on; if (on) { lastPt = null; setHover(null); } }, frames,
    /** test hook: show an inspection result on a place without playing to it */
    debugInspect(seat, spot, hit) { return inspected(cellAt(seat, spot), hit, 1 - seat); },
    get match() { return m; }, get busy() { return busy; },
    get debug() { return { disp, busy, gen, now: +now.toFixed(2), tweens: tweens.length, timers: timers.length, mode, racks: racks.map(r => +r.up.toFixed(2)).join('/') }; }, get shake() { return shake; }, cells, items, racks,
  };
}

// '!' sprite (painted red, slightly dripping)
function makeBang() {
  const c = document.createElement('canvas'); c.width = 96; c.height = 160; const x = c.getContext('2d');
  x.shadowColor = 'rgba(255,40,20,0.9)'; x.shadowBlur = 18; x.fillStyle = '#c41a10';
  x.beginPath(); x.moveTo(30, 12); x.lineTo(66, 12); x.lineTo(56, 104); x.lineTo(40, 104); x.closePath(); x.fill();
  x.beginPath(); x.arc(48, 132, 13, 0, Math.PI * 2); x.fill();
  x.shadowBlur = 0; x.fillStyle = '#8a0d08'; x.fillRect(44, 104, 4, 10);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, toneMapped: false, depthTest: true, transparent: true }));
  s.center.set(0.5, 0); s.scale.set(0.045, 0.075, 1); s.name = 'cell_bang'; return s;
}
// chalk helpers (rough, broken strokes on the wood)
function chalk(x, pts, width = 7, alpha = 0.85) {
  x.save(); x.strokeStyle = `rgba(232,226,210,${alpha})`; x.lineCap = 'round'; x.lineJoin = 'round';
  for (let pass = 0; pass < 3; pass++) {
    x.lineWidth = width * (1 - pass * 0.28); x.globalAlpha = 0.55 + pass * 0.2;
    x.beginPath(); pts.forEach(([px, py], i) => { const jx = (Math.random() - 0.5) * 2.2, jy = (Math.random() - 0.5) * 2.2; i ? x.lineTo(px + jx, py + jy) : x.moveTo(px + jx, py + jy); }); x.stroke();
  }
  x.restore();
}
function chalkX(x, cx, cy) { const r = 24; chalk(x, [[cx - r, cy - r], [cx + r, cy + r]]); chalk(x, [[cx + r, cy - r], [cx - r * 0.9, cy + r * 1.05]]); }
function chalkQ(x, cx, cy) { const pts = []; for (let a = -2.6; a <= 0.9; a += 0.25) pts.push([cx + Math.cos(a) * 15, cy - 10 + Math.sin(a) * 15]); pts.push([cx + 2, cy + 8], [cx + 1, cy + 16]); chalk(x, pts, 6); chalk(x, [[cx + 1, cy + 27], [cx + 2, cy + 29]], 8); }
function dashedRing(x, cx, cy, rx, ry) { x.save(); x.setLineDash([10, 12]); x.lineWidth = 3; x.strokeStyle = 'rgba(232,226,210,0.32)'; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.stroke(); x.restore(); }
function bloodRing(x, cx, cy, rx, ry) {
  x.save(); x.strokeStyle = 'rgba(120,18,10,0.9)'; x.lineCap = 'round';
  for (let p = 0; p < 3; p++) { x.lineWidth = 9 - p * 2.5; x.beginPath(); for (let a = 0.3; a < Math.PI * 2 + 0.2; a += 0.12) { const k = 1 + (Math.random() - 0.5) * 0.06; const px = cx + Math.cos(a) * rx * k, py = cy + Math.sin(a) * ry * k; a < 0.35 ? x.moveTo(px, py) : x.lineTo(px, py); } x.stroke(); }
  x.fillStyle = 'rgba(110,14,8,0.85)'; x.fillRect(cx + rx * 0.62, cy + ry * 0.62, 5, 16); x.beginPath(); x.arc(cx + rx * 0.62 + 2.5, cy + ry * 0.62 + 18, 4, 0, Math.PI * 2); x.fill();
  x.restore();
}
function hazard(x, cx, cy) {
  x.save(); x.translate(cx, cy); x.rotate(-0.2); x.fillStyle = '#c9a21c'; x.fillRect(-26, -16, 52, 32);
  x.fillStyle = '#141210'; for (let i = -3; i < 4; i++) { x.beginPath(); x.moveTo(i * 12 - 4, -16); x.lineTo(i * 12 + 4, -16); x.lineTo(i * 12 - 8, 16); x.lineTo(i * 12 - 16, 16); x.closePath(); x.fill(); }
  x.restore();
}
function lens(x, cx, cy, saw) {
  x.save(); x.strokeStyle = saw ? (saw === 'bluff' ? 'rgba(232,226,210,0.8)' : 'rgba(160,24,14,0.95)') : 'rgba(232,226,210,0.6)'; x.lineWidth = 5;
  x.beginPath(); x.arc(cx, cy, 16, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(cx + 11, cy + 11); x.lineTo(cx + 26, cy + 26); x.stroke(); x.restore();
}
// v1.3.0 inspection X across the cell floor: white chalk (nothing there) or red paint (the cheat point)
function bigX(x, w, h, red) {
  const m = 26, a = [[m, m * 0.7], [w - m, h - m * 0.7]], b = [[w - m, m * 0.7], [m, h - m * 0.7]];
  if (!red) { chalk(x, a, 13, 0.95); chalk(x, b, 13, 0.95); return; }
  x.save(); x.lineCap = 'round';
  for (const [p, q] of [a, b]) for (let pass = 0; pass < 3; pass++) {
    x.strokeStyle = ['rgba(90,8,4,0.95)', 'rgba(178,22,12,0.95)', 'rgba(230,60,40,0.7)'][pass]; x.lineWidth = [17, 12, 4][pass];
    x.beginPath(); x.moveTo(p[0] + (Math.random() - 0.5) * 3, p[1]); x.lineTo((p[0] + q[0]) / 2 + (Math.random() - 0.5) * 4, (p[1] + q[1]) / 2); x.lineTo(q[0], q[1] + (Math.random() - 0.5) * 3); x.stroke(); }
  x.fillStyle = 'rgba(140,14,8,0.9)'; for (const [dx, len] of [[0.3, 14], [0.62, 20], [0.8, 10]]) { const px = w * dx, py = h * 0.5 + (dx - 0.5) * 30; x.fillRect(px, py, 4, len); x.beginPath(); x.arc(px + 2, py + len + 2, 3.5, 0, Math.PI * 2); x.fill(); }
  x.restore();
}
// v1.3.0 red engraved sigil under a cheat object: a carved groove (dark red) with a lit lower edge, ring of runes + corner thorns
function engrave(x, w, h, seed) {
  const cx = w / 2, cy = h / 2, R = h * 0.4;
  const groove = (draw, width) => {
    x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
    x.strokeStyle = 'rgba(40,4,2,0.85)'; x.lineWidth = width + 2; x.beginPath(); draw(0, 0); x.stroke();
    x.strokeStyle = 'rgba(120,14,8,0.9)'; x.lineWidth = width; x.beginPath(); draw(0, 0); x.stroke();
    x.strokeStyle = 'rgba(205,52,34,0.55)'; x.lineWidth = Math.max(0.8, width * 0.35); x.beginPath(); draw(0.9, 0.9); x.stroke();
    x.restore(); };
  groove((o, p) => x.ellipse(cx + o, cy + p, R * 1.55, R, 0, 0, Math.PI * 2), 2.2);
  groove((o, p) => x.ellipse(cx + o, cy + p, R * 1.32, R * 0.82, 0, 0, Math.PI * 2), 1.4);
  // runes between the rings: short strokes with a cross bar, angle by seed
  groove((o, p) => { for (let i = 0; i < 14; i++) { const t = (i / 14) * Math.PI * 2 + seed * 0.37, r1 = 0.86, r2 = 0.97;
    const ax = cx + Math.cos(t) * R * 1.55 * r1 + o, ay = cy + Math.sin(t) * R * r1 + p, bx = cx + Math.cos(t) * R * 1.55 * r2 + o, by = cy + Math.sin(t) * R * r2 + p;
    x.moveTo(ax, ay); x.lineTo(bx, by); if ((i + seed) % 3 === 0) { const mx = (ax + bx) / 2, my = (ay + by) / 2; x.moveTo(mx - 3, my + 2); x.lineTo(mx + 3, my - 2); } } }, 1.6);
  // inverted triangle through the ring
  groove((o, p) => { for (let i = 0; i <= 3; i++) { const t = Math.PI / 2 + (i % 3) * Math.PI * 2 / 3; const px = cx + Math.cos(t) * R * 1.3 + o, py = cy + Math.sin(t) * R * 0.8 + p; i ? x.lineTo(px, py) : x.moveTo(px, py); } }, 1.4);
  // corner thorns
  groove((o, p) => { for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const qx = cx + sx * (w / 2 - 12) + o, qy = cy + sy * (h / 2 - 12) + p;
    x.moveTo(qx, qy - sy * 22); x.quadraticCurveTo(qx, qy, qx - sx * 22, qy); x.moveTo(qx - sx * 6, qy - sy * 6); x.lineTo(qx - sx * 13, qy - sy * 13); } }, 1.8);
}
