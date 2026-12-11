// VERSION: v1.29.0 — 2026-12-11 — 합선기 question on the LED board after both picks ([사용]/[사용 안 함] → card buttons or the
//   dice) · the swap seat kept for the lights-out + a notice · per-turn item limit: used-up items sink, rise next round · the
//   opponent's dial: close-up + slow turn · shock: helmet → sparks 0.5 s (scream + looping shock) → slight flash → black
// v1.28.0 — 2026-12-11 — LED text wrapped at word boundaries (balanced lines, capped font) · an invisible hover pad per
//   item (the tooltip no longer misses between an item's parts) · the pointer info shows over the peeked card too · shock: the
//   sparks, a bright flash and the cut to black start together, the scream is cut short · taser / magnifier texts (rules v1.28.0)
// v1.24.0 — 2026-12-11 — 탐지기·거짓말탐지기 refusal in my 후공 turn (judge_first_only)
// v1.22.0 — 2026-12-08 — ⚠ remote: the cheat object can be chosen, only the chosen objects sink and come back, the red X marks stay ·
//   opponent detector = the same scene as mine · a stickered object shows its sticker to the detector user, then it goes back ·
//   the standing magnifier gets the in-use yellow outline on a lens + handle silhouette (was its own blinking plane) · ⚠ dial again
//   3 turns after a use · the alarm view = a head turn from my seat · ⚠ 딴짓 3 per turn (rules.js).
// v1.21.0 — 2026-12-08 — ⚠ magnifier → the watched seat can't 딴짓 for 2 turns (its picture's BORDER blinks); ⚠ remote = pick 1–3 of my
//   objects (steady yellow outline) → the point lands on one of them; pass / peek / action results / every choice (menu, fake 6·6/1·1,
//   remote apply, cancel) live on the LED board (clickable buttons); LED shows WIN / LOSE / DRAW at the reveal; HP ≤50 % blur pulse,
//   ≤25 % red pulse at the view edge; the alarm rings the ONE wall bell and the view turns to it; helmet look-up tracks the helmet;
//   win ending (opponent falls → line → TV → line → my result cell sinks and returns with an old star piece → click = take it →
//   TV → line → slow fade to black). Users 2026-12-08 v1.21 requests.
// v1.20.0 — 2026-12-08 — (user "전광판 각도를 적절하게 기울여서 전체 테이블 시점으로 해도 잘 보이게" / "카드 크기를 조금 줄이고
//   카드 여백을 최대한 줄이고 … 전광판 최대한 크게해" / "결과 확인 칸도 카드에 맞춰서 줄이고 전광판과의 여백도 최대한 줄여서 적용해 전광판이
//   설명 표시할 때는 전광판 전체 쓰도록 해 탐지 차단 스티커 사용 시 돋보기처럼 영역에 작게 표시하고 전기조절기는 2까지 딱 한번만
//   하도록 해 그리고 테두리 색깔 섞이지 않도록 해 이미 뜨고있는 색깔이 있으면 그걸로 계속 띄우면 돼"): the LED board takes its lean and
//   height from tablefit (PIT.led — almost lying, rim 3 cm before the result cell), 1.18 m wide; the opponent board's screen is off
//   (it faces up into my view now); pointer info fills the whole board (largest body font that fits); my sticker cell shows a small
//   sticker icon (like the magnifier lens; the 「!」 is gone); one outline colour per mesh (keeps the one already shown); dial UI
//   up to RULES.DIAL[1] = 2 (once per match — rules.js)
// v1.19.0 — 2026-12-08 — (user "결과카드는 테이블 안쪽에서 올라오지 말고 예전처럼 그냥 테이블 결과카드 칸에 놓는걸로 하자 /
//   전광판은 카드와 맞닿고 내쪽에서 정면으로 보이는면을 세워서 위로 확장해서 크기 늘려 / 빨간 테두리 깜박이는건 파란 테두리 서서히
//   깜박이는 거랑 동일하게 해 색을 더 잘보이는 빨간색으로 하고 / 탐지기 결과 탐지막대기안에 맞춰서 쓰라고 막대기 빛나는거 없애고
//   그결과가 턴넘어가기 전까지 남아있어야 해 / 리모컨 사용해서 안으로 들어갈 때 … 물건 다 내려가면 검은색공간이 보여야지 / 속임수
//   문양은 1회용처럼 빨간 테두리 표시로 변경 1회용은 점선 테두리로 변경해"): the played card flies over the board and is LAID in the
//   shallow result cell (card_to_result_cell / card_laid — no drop + lift), the reveal flips it there (p.baseY); the turn LED board
//   stands upright in the card slot touching the cards' far edge, from the slot floor up to the height where my seat still sees the
//   whole result card (0.82 × 0.41 m, was 0.50 × 0.12 at 65°), riveted iron case, taller layout; marked objects' red outline breathes
//   with the blue (outline redPulse, no 0.4/0.3 s blink); my cheat point cell = red border band, 1회용 = dashed band (redCell look);
//   detector word = a panel inside the paddle face along its length (largest font that fits), no rod glow, kept until the turn ends
//   (rodWords: refit when the detector is back in place, cleared in sinkUsed / new match); 리모컨 = a black opening (board_hole)
//   over the board's footprint while it is down
// v1.18.0 — 2026-12-07 — (user "카드랑 전광판 위치 변경하고 전광판을 각도를 세우고 크기는 줄이자 … 느낌표는 띄우지말고
//   빨간 테두리 깜박이는걸로 변경해 그리고 내가 딴짓, 속임수할 때는 표시안돼 수정해 / 탐지기 결과 텍스트를 탐지 막대기(손잡이 위에
//   있는)에 표시하라고 물건이 아니라 / 돋보기는 사용하면 시점 전환하지마"): cards (× 0.85) back in the edge slot; the LED board stands
//   on the felt between the one-card result pit and the slot (65°, 0.50 × 0.12 m, two columns); a played card goes up out of the
//   slot, over the board, down into the result pit, then rises; a mark = the object's red outline blinking 0.4/0.3 s (no 「!」
//   sprite — mine was hidden from my seat); the detector word is a panel on the paddle face; the magnifier scene keeps the view
// v1.17.0 — 2026-12-07 — (user "탐지 차단 스티커 선택하면 먼저 들고 선택하도록 하고 나무판 통과되는데 그러지 않도록 해 /
//   돋보기 … 그림 물체 돋보기랑 크기 같도록 … 시점 이동되지 말고 바로 물건 앞에 돋보기 세운 후 … 딱 선택한 물건 앞에 / 테이저건은
//   일반 시점에서 … 불꺼지면 그냥 다 안보이게 검은화면으로 해 / 상대 테이블 시점은 너무 높게 … / 느낌표는 물건 앞 중앙에")
//   sticker lifted at the click (stickerHold), put back on Esc · out-of-reach things hop over boards/objects (clearHop/hopTo) instead
//   of sliding through them · magnifier picture drawn on the magnifier's own footprint, no camera move while choosing, stands
//   centred against the chosen object's front · taser fired from the normal view (both seats) · lights out = black layer ·
//   OPP_VIEW lower (eye 1.66 m, from the front) · 「!」 at the object's front centre · detector word size by distance
// v1.16.0 — 2026-12-07 — (user "탐지기는 결과를 색깔 입힌 영어 텍스트로 … 거짓말탐지기 결과색 … 더 진하게 … 속임수 문양 …
//   빨간색 텍스처 이미지를 적용해 … 가위바위보 카드 놓는곳을 차례, 아이템 등 설명하는 전광판으로 하고 결과 카드 부분도 파서 거기에 카드를
//   놓자 … 선택안된 카드는 아래로 사라지고 하나만 가운데 뒤집어진 채로 결과 카드 공간에 놓여지고 테이블 위로 올라와지는거야")
//   detector result = coloured English word (CHEAT DETECTED red / CLEAN green) above the checked object, in view · polygraph
//   lamp deep untoned red/green + glow light · point / 1회용 marks = the mark_blood_paint.jpg texture image (no code strokes) ·
//   ⚠ the cards lie in the carved RESULT PITS (tablefit.js); the edge card slot is an LED board (turn, item info on hover) ·
//   a pick: the others sink, the chosen card slides face down to the pit centre and rises to the table top · newMatch opts.coin
// v1.15.0 — 2026-12-07 — (user "술잔은 술이 차있는 상태로 … 게임 흐름 시점 버튼 … 쓰러지는 연출 … 효과음") glass = solid amber column ·
//   peek without lifting the card · ⚠ both racks sink (down = all under, up = all out) · alarm switch: no floating text, tooltip
//   「경보기 끄기」, ⚠ no 「!」 under the alarm (mark_unseen) · point cell filled red, 1회용 spot red outline · game-flow camera (setFlow:
//   opp → seat → table → seat → result → table → seat(shock) → table) · collapse at HP 0 (opponent sags/drops; me blur → fall → eyes
//   close → black) · sounds through sfx.play (card, dial, result, shock, screams, pour, wood, lighter, pickup, remote, alarm, short,
//   detector, taser) · demos die_me / die_op
// v1.14.0 — 2026-12-07 — (user 2026-12-07 "파인 공간에서 카드와 맞닿아있고 내 시점에서 보이는 세로면 면에 전광판으로 턴 표시 …") turn LED on my card slot wall (my turn green / opponent red / chosen amber) ·
//   my cards sink under the table outside my pick · detector rod above the grip red (cheat) / green (clean) · reset board sinks to the
//   tallest object + 2 cm · sticker marked in use · glass filled · magnifier picture in its place while it stands at the watched object ·
//   no alarm-off scene · cigarette taken out → mouth → into the body · opponent-turn view (turnView)
// v1.13.0 — 2026-12-07 — (user 2026-12-07 "아래 내용 버튼으로 쉽게 확인할 수 있도록 해봐 … 탐지기 사용해서 물건 선택할 때 물건
//   파란색으로 테두리 깜박이게 … 선택하는 기능 있으면 그런식으로 모두") 연출 보기: demo(id) / demos() — 46 scenes on buttons (items both
//   seats, board objects both seats, shock me / opponent, card / dice results, cheats and 「!」) played through the real presenter on a
//   sandbox match (newMatch opts { first, ai: false, mode }); while a target is chosen (돋보기 · 스티커 · 탐지기 · 합선기 · object
//   menu) ONLY the targets breathe blue, everything else is off and refuses a click ('choosing'); 탐지기 on a point not used this
//   round says the result stands (rules.js v1.13.0); test hooks debugAct / debugIntent / selMode / outlineTags
// v1.12.0 — 2026-12-07 — (user 2026-12-07) board object scenes for both seats without hands: 술잔 to the mouth + tipped
//   (my view tilts up / the opponent lifts its chin) · 술병 pours an amber stream into its board's glass · 라이터 to the face, flame,
//   smoke · 담뱃갑 a cigarette slides out and back · 수첩 opened, 3 pages turned · 시계 (new 6th cell) lifted and looked at ·
//   marbled notebook cover image · my sticker object shows 「!」 · result zoom on the played cards / dice, then back · the
//   opponent's face looks at the item it uses · opponent face health (≤50 % panting, ≤25 % pain + panting)
// v1.11.0 — 2026-12-07 — (user 2026-12-07) what can be chosen = a slowly breathing BLUE outline on the thing itself
//   (items, board objects, my cards, cup, dial — the line frames are hidden) · in use = a breathing YELLOW outline + "USE" label
//   (was a yellow line + ACTIVE) · 합선기 chosen card = RED outline · hover = the thing rises 2.2 cm in place (no glow) · 테이저건:
//   no light is added at the shot any more (the shader recompile froze the flight), slower bigger round with a trail · 돋보기 and
//   합선기 stay in their places (no stand, no motion) · 경보 스위치 two-step: lifted + pressed → the face turns round until my next
//   move (cheat = no mark), click again = "경보기 끄기" · taser limit text: 2 turns, 속임수·딴짓·아이템 2 in total
// v1.10.0 — 2026-12-06 — 테이저건: raised upright like a pistol, aimed, one small electric round flies (no wires / white
//   lines) and bursts on the target; same for the opponent's shot at me · card_hide_check: rays from the opponent's eyes to my cards
// v1.9.0 — 2026-12-06 — shock staging (zap): the face dreads before the helmet drops, a pain grimace on the hit, the
//   view cuts to black and back (opponent) / goes black and returns slowly from the centre, blurred (me), the helmet thuds,
//   trembles, smokes · a standing magnifier never takes a click (it stood in front of the cells) · magnifier view higher
// v1.8.0 — 2026-12-06 — items reworked (user 2026-12-06 list): 탐지기 reusable on any object (no ACTIVE) · 테이저건 fires
//   two wired probes, the hit face shivers (no lightning) · 전파차단기 lamps red → green (no wave) · 돋보기 stands in front of the
//   opponent's board, the view follows, choosable places breathe white, stays for the round · 합선기 ACTIVE at once (my view only),
//   my card stacks breathe blue while choosing, the chosen one red · 거짓말탐지기 lamp green/red + view to it and back · sticker
//   stays in its place, its spot not shown · frames fade in/out (0.35 s) and breathe · camera `focus` API for main.js
// v1.7.0 — 2026-12-06 — in-use frame = one solid yellow line blinking on/off + ACTIVE sprite floating below the item;
//   cheat sign = carved diamond + dot (not confusable with the X / ring marks); all lines & marks take strip images 72–78 (lines.js)
// v1.6.1 — 2026-12-06 — usable (clickable-now) frames dark brass #6a4e2c at 0.75, grooves #3e2f21 (v1.6.0 #e2c88e still read as white)
// v1.6.0 — 2026-12-06 — cards lie in pits as stacks (3 per type, PER_TYPE), yellow ACTIVE frame for items in use, simpler dried-blood
//   engraving, warm-bone usable frames, spots by prop (arrangement.spots), the loser's shock helmet drops in zap(), seat offsets (DZ)
// v1.5.0 — 2026-12-06 — hands really hold things: grab = open hand turns to the prop's grip orientation, comes down on its
//   grab point, the fingers close (data/hand_grips.json) and the prop becomes a child of the hand bone (it turns with the wrist);
//   put back = same spot + orientation, fingers open. Uses: wrist turns (taser aim, glass tip, bottle shake, notebook turn-over),
//   thumb presses (remote, lighter), index presses the alarm button, open palm pushes the polygraph. The opponent grabs its own
//   items/objects the same way. Targets past 88 % of the arm come nearer (elbow stays bent) — my body leans, the thing slides the rest.
//   User 2026-12-06 "1번으로 하자 기본 작업부터 해" (basic work before the pose editor).
// v1.4.0 — 2026-12-06 — item scenes played with my hands (and the prisoner's), used items stay out with a running dashed
//   frame and sink into the table when the turn ends, board-object menu (딴짓하기 / 1회용 속임수), engraving only under MY cheat point,
//   frames plain on/off (no flashing), shock dial framed + glowing like the items, yellow '!' sign, red notebook cover, auto view hint
// v1.4.0 (user 2026-12-06 "속임수 포인트 물건 바닥에만 빨간 문양 … 내 화면에서만 보이게 / 사용할 수 있는 아이템, 물건은 흰색 선 깜빡이지 말고
//   그냥 나타났다 사라지게 / 느낌표 노란색 배경 / 전기충격 다이얼도 아이템이나 물건처럼 적용 / 속임수 아닌 물건 클릭하면 [딴짓하기]
//   [1회용 속임수] / 사용중인 아이템은 흰색 선이 동적으로 / 수첩 나무판이랑 구분되도록 / 아이템 아래 내용대로 연출하고 턴이 끝나면
//   사용한건 테이블 안으로 없어져야해"). Arm reach: my arms cannot reach the opponent's half (nor my own far cells at full
//   stretch), so a far object slides over the felt to under my hand before it is lifted — logged as step=pick_slide.
// v1.3.0 — 2026-12-06 — inspection X marks (white = nothing, red = cheat point → the object leaves), flashing white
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
//   peeker sees (약하게 1 / 강하게 6); just before the result the lights go out and the real dice are back under the cup.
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
// '!' = a mark from 속임수/딴짓 this turn (red on a yellow sign, over the object). My own point = the red engraving under it (only I see it).
// Research/educational build — no money, no cash-out.
import * as THREE from 'three';
import { stripUV } from './lines.js';
import { log } from './log.js';
import { GambleMatch, AiBrain, Phase, RULES, CARD_NAMES, CARD_KEYS, WHY_TEXT, DICE, MODE_NAMES } from './rules.js';
import { CUP, DIE_SIZE } from './dice.js';
import { TV } from './tv.js';
import { ITEM_INFO } from './item-text.js';
import { describeMatchEvent } from './match-log.js';

const SPOT_KO = { glass: '술잔', bottle: '술병', cigarette_pack: '담뱃갑', lighter: '라이터', notebook: '수첩', clock: '시계' };   // v1.12.0 + 시계
const MEMO = ['none', 'suspect', 'clear', 'point'];
const MEMO_KO = { none: '표시 없음', suspect: '의심 (?)', clear: '아님 (✗)', point: '속임수 (붉은 원)' };
const PER_TYPE = 3;   // v1.6.0 cards per type at the start (user "가위바위보 3종류 카드는 각각 3개씩"; was 6)

const DIE_PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];

export function makeGame({ sfx = null, cardIcons = {}, W, layout, arrangement, screens, stake, canvas, cam, hud, setDark, diceKit, lineKit = null, mode: gameMode = 'dice', aiLevel = 'mid', highlight = () => {}, outline = () => {}, actors = {}, onMode = null, onDiceView = null, history = null, log: _log = log }) {
  const table = W.table, top = layout.table.top_y;
  lineKitRef = lineKit;   // v1.7.0 module-level marks (chalk / blood / engrave strokes, ACTIVE plate) read the strip images through it
  // ---------- mesh maps ----------
  const meshesOf = (prefix) => { const out = []; W.root.traverse(o => { if (o.isMesh && o.name.startsWith(prefix)) out.push(o); }); return out; };
  // v1.3.0 flashing frame (off until the thing is usable now): 4 thin bars round the slot, unlit white
  const frames = [];
  const makeFrame = (s, y, w, d) => {
    const g = new THREE.Group(); g.name = s.id + '_flash_frame'; g.visible = false;
    // v1.6.1 dark brass (v1.6.0 #e2c88e still read as white) · v1.7.0 strip image 73 (line_usable_brass) when present
    const mat = lineKit ? lineKit.mat('lineUsable', '#6a4e2c', { basic: true, opacity: 0 }) : new THREE.MeshBasicMaterial({ color: '#6a4e2c', transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const lw = 0.011;
    for (const [px, pz, sx, sz] of [[-w / 2, 0, lw, d + lw], [w / 2, 0, lw, d + lw], [0, -d / 2, w, lw], [0, d / 2, w, lw]]) {
      const geo = new THREE.BoxGeometry(sx, 0.002, sz); stripUV(geo);
      const b = new THREE.Mesh(geo, mat); b.position.set(px, 0, pz); b.renderOrder = 3; g.add(b); }
    g.position.set(s.position[0], y + 0.0035, s.position[2]); table.add(g);
    const f = { g, mat, on: false, map0: mat.map, white: false, _w: false }; frames.push(f); return f;
  };
  // v1.4.0 "사용중인 아이템은 흰색 선이 동적으로": an item in use gets a frame round its slot until it sinks
  // v1.7.0 (user 2026-12-06 "사용중 표시는 점선으로 하지말고 그냥 선으로 해 그리고 문구는 물건 아래에 띄우게 하고 · 텍스처 이미지 선으로
  //   나왔다가 사라졌다가로 표시하면돼"): one solid yellow line (strip image 74 line_active_yellow when present) that blinks on/off
  //   (BLINK s on, BLINK s off), and the ACTIVE plate floats just below the object (toward my seat, facing the camera), steady.
  // (the list keeps its old name `dashes` — the e2e test and __gm read it)
  const dashes = [], BLINK = 0.8, FADE = 0.35;   // v1.8.0 in-use line breathes (1.6 s cycle) instead of blinking hard
  const makeDash = (s, y, w, d) => {
    const g = new THREE.Group(); g.name = s.id + '_in_use_frame'; g.visible = false;
    const mat = lineKit ? lineKit.mat('lineActive', '#ffc61a', { basic: true, opacity: 0.95 }) : new THREE.MeshBasicMaterial({ color: '#ffc61a', transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false });
    const line = new THREE.Group(); line.name = s.id + '_in_use_line'; g.add(line);
    const lw = 0.012;
    for (const [px, pz, sx, sz] of [[-w / 2, 0, lw, d + lw], [w / 2, 0, lw, d + lw], [0, -d / 2, w, lw], [0, d / 2, w, lw]]) {
      const geo = new THREE.BoxGeometry(sx, 0.002, sz); stripUV(geo);
      const b = new THREE.Mesh(geo, mat); b.position.set(px, 0, pz); b.renderOrder = 3; line.add(b); }
    const lab = activeLabel(Math.min(w * 0.7, 0.16)); lab.position.set(0, 0.035, d / 2 - 0.025); g.add(lab);   // below the object as seen from my seat
    g.position.set(s.position[0], y + 0.004, s.position[2]); table.add(g);
    const D = { g, on: false, line, label: lab, get lit() { return line.visible; },
      // v1.11.0 the yellow line is gone (the item itself gets a breathing yellow outline — post.js); only the USE label shows
      update(t) { line.visible = false; g.visible = D.on; } };
    dashes.push(D); return D;
  };
  // v1.14.0 (user "돋보기는 사용중 자리에 돋보기 그림만 넣고 이전에 했던 연출(사용 물건 앞에 돋보기 놓는거) 그대로 해"): while the magnifier
  //   stands in front of the watched object (the v1.8.0 scene), its own place shows a flat picture of a magnifier (bone-coloured, like
  //   the board engravings) and the yellow in-use outline goes on that picture
  // v1.17.0 (user "돋보기 사용 시 돋보기 그림 물체 돋보기랑 크기 같도록 하고"): the picture is drawn over the real magnifier's own
  //   footprint — rim circle where the rim lies (same radius), handle where the handle lies (same length / width) — was a fixed
  //   square of 0.82 × the slot with a bigger ring (measured: picture 0.296 m vs magnifier 0.112 × 0.219 m)
  function magnifierPicture(s, ms) {
    const bx = (re) => { const b = new THREE.Box3(); for (const o of ms) if (re.test(o.name)) b.expandByObject(o); return b.isEmpty() ? null : b; };
    const rim = bx(/_magnifier_rim$/), hd = bx(/_magnifier_handle$/);
    if (!rim || !hd) { log('BUILD', { step: 'magnifier_picture', slot: s.id, result: 'no rim/handle meshes', next: 'no picture' }, 'WARNING'); return null; }
    const all = rim.clone().union(hd), w = all.max.x - all.min.x, d = all.max.z - all.min.z, PX = 2400;   // px per metre
    const cv = document.createElement('canvas'); cv.width = Math.ceil(w * PX); cv.height = Math.ceil(d * PX); const x = cv.getContext('2d');
    const u = (X) => (X - all.min.x) * PX, v = (Z) => (Z - all.min.z) * PX;
    const rc = rim.getCenter(new THREE.Vector3()), r = (rim.max.x - rim.min.x) / 2 * PX, ring = r * 0.2;
    const hx0 = u(hd.min.x), hx1 = u(hd.max.x), hz0 = v(hd.min.z), hz1 = v(hd.max.z);
    x.fillStyle = 'rgba(10,8,6,0.55)'; x.beginPath(); x.arc(u(rc.x), v(rc.z), r, 0, Math.PI * 2); x.fill();   // shadow of the lens
    x.strokeStyle = '#d9c79c'; x.lineWidth = ring; x.beginPath(); x.arc(u(rc.x), v(rc.z), r - ring / 2, 0, Math.PI * 2); x.stroke();   // rim
    x.fillStyle = '#d9c79c'; x.fillRect(hx0, hz0, hx1 - hx0, hz1 - hz0);   // handle
    x.strokeStyle = 'rgba(255,248,225,0.55)'; x.lineWidth = ring * 0.4; x.beginPath(); x.arc(u(rc.x), v(rc.z), r * 0.62, Math.PI * 1.1, Math.PI * 1.55); x.stroke();   // glint
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, color: '#bdb29a', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, name: 'magnifier_picture' });
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); pic.rotation.x = -Math.PI / 2;   // canvas top = −z (world), left = −x
    const c = all.getCenter(new THREE.Vector3()); table.add(pic); pic.position.copy(table.worldToLocal(new THREE.Vector3(c.x, all.min.y + 0.002, c.z)));   // (SC is not defined yet at build time)
    pic.name = s.id + '_magnifier_picture'; pic.visible = false; pic.renderOrder = 3;
    // v1.21.0 (user "돋보기 그림의 테두리를 깜박이게 하라고"): the picture's own BORDER — a yellow line round the lens ring and the
    //   handle, in the magnifier's shape (the post outline drew the plane's rectangle) — blinks while the magnifier is in use
    //   (updateFrames: on ≈0.45 s / off ≈0.45 s, soft edges). A second canvas the same size, drawn as a child plane just above.
    // v1.22.0 (user "돋보기 그림 테두리가 아닌 사각형 테두리가 깜박이는거 수정하고 깜박이는거 사용중이랑 똑같은 방식으로 해"): no own
    //   blinking plane any more — two flat SILHOUETTE meshes (lens disc + handle) in the magnifier's shape, hidden from the normal
    //   render (no layer 0), go into the post.js yellow group while in use → the same breathing yellow outline as any in-use item,
    //   following the magnifier's outline (the picture plane itself is a rectangle, so it is never outlined)
    { const sm = new THREE.MeshBasicMaterial({ color: '#ffffff', name: 'magnifier_silhouette' }), sil = [];
      const lens = new THREE.Mesh(new THREE.CircleGeometry(r / PX * 1.04, 48), sm); lens.position.set(rc.x - c.x, -(rc.z - c.z), 0.001);
      const hw = hd.max.x - hd.min.x, hdp = hd.max.z - hd.min.z, hc = hd.getCenter(new THREE.Vector3());
      const hand = new THREE.Mesh(new THREE.PlaneGeometry(hw * 1.08, hdp * 1.02), sm); hand.position.set(hc.x - c.x, -(hc.z - c.z), 0.001);
      for (const o of [lens, hand]) { o.layers.disableAll(); o.name = s.id + '_magnifier_silhouette'; pic.add(o); sil.push(o); }
      pic.userData.sil = sil; }
    log('BUILD', { step: 'magnifier_picture', slot: s.id, edge: 'in-use yellow outline on a lens + handle silhouette (v1.22)', size_m: `${w.toFixed(3)}x${d.toFixed(3)}`, rim_r_m: +(r / PX).toFixed(3), handle_m: `${(hd.max.x - hd.min.x).toFixed(3)}x${(hd.max.z - hd.min.z).toFixed(3)}`, was_m: '0.296x0.296 square' });
    return pic;
  }
  let itemOutlinesHidden = 0, notebookTinted = 0;
  let nbArt = null;   // v1.12.0 one shared material for both board notebooks' marbled cover
  function notebookArt() {
    if (nbArt) return nbArt;
    const t = new THREE.TextureLoader().load('assets/textures/prop_notebook_cover_marble.jpg', () => log('TEXTURE', { step: 'notebook_cover', file: 'prop_notebook_cover_marble.jpg', loaded: true }),
      undefined, () => log('TEXTURE', { step: 'notebook_cover', file: 'prop_notebook_cover_marble.jpg', loaded: false, next: 'check assets/textures' }, 'WARNING'));
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return (nbArt = new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, metalness: 0, name: 'notebook_cover_marble' }));
  }
  // v1.6.0 spots by prop (arrangement.spots): the two boards hold different cells now, the cheat place index is the object's
  const spotProps = arrangement.spots || Object.values(arrangement.board.cells).filter(Boolean);
  const spotNames = spotProps.map(p => SPOT_KO[p] || p);
  const seatOf = (owner) => owner === 'player' ? 0 : 1;
  const items = [];      // { slot, seat, prop, skill, meshes, gone }
  const cells = [];      // { slot, seat, spot (-1 = empty cell), meshes, hit, mark, bang, memo, know }
  const hitList = [], hitInfo = new Map();
  let itemPads = 0;   // v1.28.0 hover pads (logged with the map)
  for (const s of W.slots) {
    const seat = seatOf(s.owner);
    const ms = meshesOf(s.id + '_').filter(m => !/_paint_\d/.test(m.name));
    if (s.cell) {
      const key = s.id.replace(/^(opponent|player)_board_/, '');
      const c = { slot: s, seat, spot: s.prop ? spotProps.indexOf(s.prop) : -1, key, meshes: ms, memo: 'none', know: 'none' };
      // invisible click area over the whole white-line cell
      const [w, , d] = s.size;
      // v1.3.0: as tall as its own object + 2 cm (was 22 cm for all — a low front cell's box hid the tall object behind it)
      const ob = new THREE.Box3(); for (const m of ms) ob.expandByObject(m);
      // v1.6.0 a low pad only (3 cm): with the tall glass/bottle/lighter now on the row nearer to me, their tall boxes hid the low back
      //   cells from my seat; the objects' own meshes stay clickable
      const hh = 0.03;
      c.hit = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), new THREE.MeshBasicMaterial({ visible: false }));
      c.hit.position.set(s.position[0], s.base_y + hh / 2, s.position[2]); c.hit.name = s.id + '_hit'; table.add(c.hit);
      // flat chalk mark layer (canvas) on the cell
      const cv = document.createElement('canvas'); cv.width = 576; cv.height = 320;   // drawn at 288×160 logical (×2 for the engraving)
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const mm = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.012, d - 0.012), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      mm.rotation.x = -Math.PI / 2;   // drawn upright for the player (opponent cells hold the player's own notes)
      mm.position.set(s.position[0], s.base_y + 0.0022, s.position[2]); mm.name = s.id + '_mark'; mm.renderOrder = 2; table.add(mm);
      c.canvas = cv; c.tex = tex; c.markMesh = mm; c.frame = makeFrame(s, s.base_y, w, d); c.found = null; c.gone = false;
      // v1.12.0 (user "수첩 다른 텍스처 이미지로 변경(나무판이랑 구분안됨)"): the v1.4.0 oxblood-red leather still read as the dark wood
      //   under the room light → a black-and-white marbled composition-book cover (assets/textures/prop_notebook_cover_marble.jpg:
      //   black spine strip, cream label) on top of a near-black cover board, cream paper edges
      for (const o of ms) if (/_notebook_cover$/.test(o.name)) {
          o.material = new THREE.MeshStandardMaterial({ color: '#1a1a1c', roughness: 0.8, metalness: 0, name: 'notebook_cover_board' });
          o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, art = new THREE.Mesh(new THREE.PlaneGeometry(b.max.x - b.min.x - 0.002, b.max.z - b.min.z - 0.002), notebookArt());
          art.rotation.x = -Math.PI / 2; art.position.set((b.min.x + b.max.x) / 2, b.max.y + 0.0005, (b.min.z + b.max.z) / 2); art.name = o.name + '_art'; art.receiveShadow = true; o.add(art); notebookTinted++; }
        else if (/_notebook_paper$/.test(o.name)) { o.material = o.material.clone(); o.material.color.set('#fff4dc'); o.material.emissive?.set('#2a2418'); }
      // v1.15.0 (user "술잔은 술이 차있는 상태로 하라니까 왜 안했어"): v1.14.0 only stretched the GLB liquid, which stayed invisible
      //   behind the 90 %-opaque grimy shell (close-up: the glass read empty). Now: the GLB liquid is hidden and a solid amber column
      //   (tapered like the shell, 85 % of its height, opaque, with a lighter top surface) is built as a child of the shell — so it
      //   moves with the glass in the scenes — and the shell is made thinner (opacity 0.9 → 0.38) so the drink shows through
      if (s.prop === 'glass') { const sh = ms.find(o => /_glass_shell$/.test(o.name)), lq = ms.find(o => /_liquid$/.test(o.name));
        if (sh) { const g = sh.geometry; g.computeBoundingBox(); const bb = g.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
          const pos = g.attributes.position, H = bb.max.y - bb.min.y; let rBot = 0, rTop = 0;
          for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), r = Math.hypot(pos.getX(i) - cx, pos.getZ(i) - cz);
            if (y < bb.min.y + H * 0.12) rBot = Math.max(rBot, r); if (y > bb.max.y - H * 0.12) rTop = Math.max(rTop, r); }
          const wall = Math.max(0.003, rTop * 0.08), y0 = bb.min.y + H * 0.08, y1 = bb.min.y + H * 0.85, k = (y1 - bb.min.y) / H;
          const r0 = Math.max(0.005, rBot - wall), r1 = Math.max(0.005, rBot + (rTop - rBot) * k - wall);
          const fill = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, y1 - y0, 28), new THREE.MeshStandardMaterial({ color: '#a4561a', emissive: '#3a1804', roughness: 0.25, metalness: 0, name: 'liquid_amber_full' }));
          fill.position.set(cx, (y0 + y1) / 2, cz); fill.name = sh.name.replace(/_glass_shell$/, '_drink'); sh.add(fill);
          const top = new THREE.Mesh(new THREE.CircleGeometry(r1 * 0.995, 28), new THREE.MeshStandardMaterial({ color: '#b8722c', emissive: '#3c1c06', roughness: 0.08, name: 'liquid_surface' }));
          top.rotation.x = -Math.PI / 2; top.position.set(cx, y1 + 0.0004, cz); top.name = sh.name.replace(/_glass_shell$/, '_drink_top'); sh.add(top);
          if (lq) lq.visible = false;
          sh.material = sh.material.clone(); sh.material.opacity = 0.38; sh.material.depthWrite = false; sh.renderOrder = 3;
          log('BUILD', { step: 'glass_filled', cell: s.id, fill: '85%', liquid: 'solid amber column (child of the shell)', r_bottom_m: +r0.toFixed(3), r_top_m: +r1.toFixed(3), height_m: +(y1 - y0).toFixed(3), shell_opacity: '0.9 → 0.38', glb_liquid: lq ? 'hidden' : 'none' }); } }
      // '!' sprite over the object
      c.bang = makeBang(); const bb = new THREE.Box3(); for (const m of ms) bb.expandByObject(m);
      // v1.17.0 (user "느낌표는 물건 앞 중앙에 표시하도록 해"): at the FRONT CENTRE of the object (the side facing my seat, +z, 1.5 cm
      //   in front of it, centred on its height and width) — was floating 7.5 cm above its top
      if (ms.length) { const cx = (bb.min.x + bb.max.x) / 2, yB = Math.max(bb.min.y + 0.008, (bb.min.y + bb.max.y) / 2 - 0.0425);
        c.bang.position.copy(table.worldToLocal(new THREE.Vector3(cx, yB, bb.max.z + 0.015))); }
      else c.bang.position.set(s.position[0], s.base_y + 0.01, s.position[2] + 0.05); c.bang.userData.y0 = c.bang.position.y; c.bang.visible = false; table.add(c.bang);
      // v1.18.0 (user "느낌표는 띄우지말고 빨간 테두리 깜박이는걸로 변경해 그리고 내가 딴짓, 속임수할 때는 표시안돼 수정해"): the sprite
      //   is never drawn any more (c.bang.visible only keeps the "marked this turn" state); the object itself gets a RED outline that
      //   blinks on/off (outlines() → post.js red group) — the same outline whoever made the mark, so my own 딴짓 / 속임수 shows too
      //   (my sprite sat low in front of my own objects and was hidden from my seat)
      c.bang.material.visible = false;
      cells.push(c);
      for (const m of [c.hit, ...ms]) { hitList.push(m); hitInfo.set(m, { kind: 'cell', cell: c }); }
    } else if (s.prop) {
      const it = { slot: s, seat, prop: s.prop, skill: RULES.ITEM_SKILL[s.prop], meshes: ms, gone: false };
      // v1.3.0 "물건을 제외한 다른 아이템은 흰색 영역선을 없애고": the slot's GLB white outline goes; the frame flashes when usable
      for (const o of meshesOf(s.id + '_').filter(m => /_paint_\d/.test(m.name))) { o.visible = false; itemOutlinesHidden++; }
      it.frame = makeFrame(s, s.base_y ?? top, s.size[0] * 0.92, s.size[2] * 0.92);
      it.dash = makeDash(s, s.base_y ?? top, s.size[0] * 0.92, s.size[2] * 0.92); it.used = false;
      if (it.skill === 'magnify') it.ghost = magnifierPicture(s, ms);   // v1.14.0 shown in its place while it stands at the watched object
      if (seat === 1 && it.skill === 'oneshot') for (const mesh of ms) mesh.visible = false;
      items.push(it);
      for (const m of ms) { hitList.push(m); hitInfo.set(m, { kind: 'item', item: it }); }
      // v1.28.0 (user "아이템 호버 시 설명 안뜨는 부분 있는거 같은데 수정해"): only the item's own meshes took the pointer, so the gaps
      //   between its parts (합선기 leads and clips, the taser's grip, the flat remote / sticker edges) showed no description. An
      //   invisible pad over the slot footprint, as tall as the item (+1 cm), takes the hover too; under() skips it while the item is
      //   gone or hidden (the opponent's 1회용 장치)
      if (ms.length) { const ob = new THREE.Box3(); for (const m of ms) ob.expandByObject(m); const base = s.base_y ?? top;
        const ph = THREE.MathUtils.clamp(ob.max.y - base + 0.01, 0.02, 0.12), pw = s.size[0] * 0.92, pd = s.size[2] * 0.92;
        it.pad = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), new THREE.MeshBasicMaterial({ visible: false }));
        it.pad.position.set(s.position[0], base + ph / 2, s.position[2]); it.pad.name = s.id + '_hover_pad'; table.add(it.pad);
        hitList.push(it.pad); hitInfo.set(it.pad, { kind: 'item', item: it, pad: true }); itemPads++; }
    }
  }
  const chalkCounts = Array.from({ length: RULES.MAX_EXPOSE + 1 }, (_, n) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.font = 'italic 700 78px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e9e2d0';
    ctx.fillText(n, 48, 49);
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 840; i++) {
      const x = (Math.imul(i, 113) ^ Math.imul(i, 197)) % 97, y = (Math.imul(i, 179) ^ Math.imul(i, 317)) % 97;
      ctx.fillStyle = i % 3 ? '#0005' : '#0008';
      ctx.fillRect(x, y, i % 4 === 0 ? 2 : 1, 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
  for (const it of items) {
    if (!it.meshes.length || (RULES.ITEM_USES[it.skill] ?? 1) < 2) continue;
    const counter = new THREE.Mesh(new THREE.PlaneGeometry(0.076, 0.076), new THREE.MeshBasicMaterial({
      map: chalkCounts[0], transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
    }));
    counter.name = it.slot.id + '_chalk_count';
    const [x, , z] = it.slot.position;
    counter.position.set(x + 0.104, it.slot.base_y + 0.011, z - 0.105);
    counter.rotation.set(-Math.PI / 2, 0, 0.10);
    table.add(counter);
    it.counter = counter;
  }
  function updateItemCounts() {
    for (const it of items) {
      if (!it.counter) continue;
      const remaining = m?.left[it.skill]?.[it.seat] ?? 0;
      it.counter.visible = remaining > 0 && !it.gone && !it.spent && it.meshes.some(mesh => mesh.visible);
      if (it.counter.visible) it.counter.material.map = chalkCounts[remaining];
    }
  }
  const cellAt = (seat, spot) => cells.find(c => c.seat === seat && c.spot === spot);
  const itemOf = (seat, skill) => items.find(i => i.seat === seat && i.skill === skill);
  // v1.8.0 item parts the new scenes switch: 전파차단기 indicator lamps (red → green when used), 거짓말탐지기 signal lamp (items.js)
  const GREEN = '#36ff6a';
  for (const it of items) {
    if (it.prop === 'signal_blocker') { it.leds = it.meshes.filter(o => /_indicator(\.\d+)?$/.test(o.name));
      for (const o of it.leds) { o.material = o.material.clone(); o.userData.red = { c: o.material.color.clone(), e: o.material.emissive.clone(), map: o.material.map, em: o.material.emissiveMap, ei: o.material.emissiveIntensity }; } }
    if (it.prop === 'polygraph') it.lamp = it.meshes.find(o => /_polygraph_lamp$/.test(o.name)) || null;
  }
  function setBlocker(it, on) {
    if (!it || !!it.green === on) return; it.green = on;
    for (const o of it?.leds || []) { const r = o.userData.red, M = o.material;
      if (on) { M.map = null; M.emissiveMap = null; M.color.set(GREEN); M.emissive.set(GREEN); M.emissiveIntensity = 3; }
      else { M.map = r.map; M.emissiveMap = r.em; M.color.copy(r.c); M.emissive.copy(r.e); M.emissiveIntensity = r.ei; }
      M.needsUpdate = true; }
    if (it?.leds?.length) log('GAME', { step: 'blocker_leds', seat: it.seat === 0 ? 'me' : 'opponent', leds: it.leds.length, colour: on ? 'green' : 'red' });
  }
  // v1.16.0 (user "거짓말탐지기 결과색이 너무 연한데 더 진하게 해"): the lamp was emissive × 4 through tone mapping → washed out to near
  //   white; now an untoned deep colour (no tone mapping, emissive × 1.1 over a dark body) + a small coloured glow light round it
  function setLamp(it, v) {   // v: 'red' (cheated) · 'green' (clean) · null (off)
    const L = it?.lamp; if (!L) return; const col = v === 'red' ? '#ff0f00' : v === 'green' ? '#00ff3c' : null;
    if (!L.userData.deep) { L.material = L.material.clone(); L.userData.deep = true; }
    const M = L.material; M.toneMapped = !col; M.color.set(col ? new THREE.Color(col).multiplyScalar(0.45) : '#4a4a40'); M.emissive.set(col || '#000000'); M.emissiveIntensity = col ? 1.1 : 0; M.needsUpdate = true;
    if (!L.userData.glow) { const gl = new THREE.PointLight('#ffffff', 0, 0.45, 2); gl.position.set(0, 0.03, 0); L.add(gl); L.userData.glow = gl; }
    L.userData.glow.color.set(col || '#000000'); L.userData.glow.intensity = col ? 0.9 : 0;
    if (v) log('GAME', { step: 'polygraph_lamp', seat: it.seat === 0 ? 'me' : 'opponent', lamp: v, look: 'deep untoned colour + glow' });
  }
  // v1.16.0 (user "탐지기는 결과를 색깔 입힌 영어 텍스트로 해"): a big coloured English word above the detector while its rod glows —
  //   red "CHEAT DETECTED" / green "CLEAN" (dark outline, drawn over everything so the hand does not hide it)
  let resultWordObj = null;
  const resultWord = { show: (...a) => (resultWordObj ||= makeResultWord()).show(...a), fade: (k) => resultWordObj?.fade(k) };
  function makeResultWord() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, toneMapped: false, depthTest: false, transparent: true, opacity: 0 })); sp.renderOrder = 30; sp.visible = false; sp.center.set(0.5, 0); SC.add(sp);
    return {
      show(text, col, at, h = 0.075) {
        x.clearRect(0, 0, 1024, 256); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 150px Impact, "Arial Black", sans-serif';
        x.lineJoin = 'round'; x.lineWidth = 26; x.strokeStyle = 'rgba(0,0,0,0.9)'; x.strokeText(text, 512, 132, 980);
        x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 28; x.fillText(text, 512, 132, 980); x.shadowBlur = 0;
        tex.needsUpdate = true; const w = h * 4; sp.scale.set(w, h, 1); sp.position.copy(at); sp.visible = true; sp.material.opacity = 1;
      },
      fade(k) { sp.material.opacity = 1 - k; if (k >= 1) sp.visible = false; },
      get sprite() { return sp; },
    };
  }
  // v1.14.0 (user "탐지기는 속임수 없으면 초록, 있으면 빨강색으로 손잡이 위에 봉 부분에 색깔로 표시되도록 해"): the detector's paddle (the
  //   rod above the grip) lights up — green = no cheat at that place, red = cheat found — instead of a 「탐지!」/「없음」 label
  // v1.16.0 anchor = above the checked object (where the view is) — the paddle in my hand sits below the seat view's bottom edge
  //   (measured: word at y 1.27 z 0.67, camera looking at the opponent table → off screen). If the point is still outside the
  //   view when it shows, the word floats 0.9 m in front of the camera instead (log place=camera_front).
  // v1.18.0 a dark readout panel with the coloured word on the detector's paddle face (the rod above the grip). The panel lies on the
  //   face's broad side that looks at the camera, its long edge along the paddle, text left → right on screen; height = the face's
  //   width, but at least 3.5 % of the camera distance so it stays readable (it may then reach past the paddle's edges)
  // v1.19.0 (user "탐지기 결과 탐지막대기안에 맞춰서 쓰라고 막대기 빛나는거 없애고 그결과가 턴넘어가기 전까지 남아있어야 해"): the
  //   panel = the paddle face's own broad side (94 % × 90 %, never past its edges), the font is the largest that fits (one or two
  //   lines, whichever is bigger); no rod glow; the panel stays until the turn ends (rodWords, cleared in sinkUsed / a new match)
  function rodWord(ms, text, col, quiet = false) {
    const face = ms.find(o => /paddle_face/.test(o.name)) || ms[0]; if (!face?.geometry) return null;
    face.geometry.computeBoundingBox(); const gb = face.geometry.boundingBox, sz = gb.getSize(V3(0, 0, 0)), ctr = gb.getCenter(V3(0, 0, 0));
    const [thin, a1, a2] = ['x', 'y', 'z'].sort((a, b) => sz[a] - sz[b]), U = (a) => V3(+(a === 'x'), +(a === 'y'), +(a === 'z'));
    face.updateMatrixWorld(true);
    const pr = (v) => face.localToWorld(v.clone()).project(cam), c0 = pr(ctr);
    const scr = (a) => { const q = pr(ctr.clone().addScaledVector(U(a), sz[a] / 2)); return { dx: q.x - c0.x, dy: q.y - c0.y }; };
    // v1.19.0 the text runs along the paddle's LENGTH (inside the rod like a label on a stick); on screen it reads left → right, or
    //   bottom → top when the rod stands upright in the hand (v1.18 took the screen-horizontal axis = the 7 cm width → tiny letters)
    const hAx = a2, vAx = a1, sX = scr(hAx);
    let X = U(hAx), Y = U(vAx), Z = X.clone().cross(Y);
    if (face.worldToLocal(cam.position.clone()).sub(ctr).dot(Z) < 0) { Y.negate(); Z.negate(); }   // the side facing the camera
    if (Math.abs(sX.dx) >= Math.abs(sX.dy) ? sX.dx < 0 : sX.dy < 0) { X.negate(); Y.negate(); }   // reads left → right / bottom → top (Z kept)
    const ws = face.getWorldScale(V3(0, 0, 0)).x || 1, dist = face.localToWorld(ctr.clone()).distanceTo(cam.position);
    const wL = sz[hAx] * 0.94, hL = sz[vAx] * 0.9;   // local units of the face — inside its edges
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = Math.max(64, Math.round(1024 * hL / wL));
    const pad = c.height * 0.1, fit = (ls) => { x.font = '900 100px Impact, "Arial Black", sans-serif'; const tw = Math.max(...ls.map(l => x.measureText(l).width)) / 100;
      return Math.min((c.width - 2 * pad) / tw, (c.height - 2 * pad) / (ls.length * 1.04)); };
    const one = [text], two = text.includes(' ') ? text.split(' ') : null;
    const lines = two && fit(two) > fit(one) ? two : one, F = Math.floor(fit(lines)), LH = F * 1.04;
    x.fillStyle = 'rgba(6,6,6,0.94)'; x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = 'rgba(70,70,70,0.9)'; x.lineWidth = Math.max(3, c.height * 0.03); x.strokeRect(x.lineWidth / 2, x.lineWidth / 2, c.width - x.lineWidth, c.height - x.lineWidth);
    x.font = `900 ${F}px Impact, "Arial Black", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.shadowColor = col; x.shadowBlur = F * 0.18;
    lines.forEach((l, i) => x.fillText(l, c.width / 2, c.height / 2 + LH * (i - (lines.length - 1) / 2)));
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, side: THREE.DoubleSide });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); pl.name = 'detector_rod_word'; pl.renderOrder = 6;
    pl.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); pl.scale.set(wL, hL, 1);
    pl.position.copy(ctr).addScaledVector(Z, sz[thin] / 2 + 0.0015 / ws); face.add(pl);
    if (!quiet) log('GAME', { step: 'detector_word', text, colour: col, place: 'inside the rod (paddle face)', font_px: F, canvas: `${c.width}x${c.height}`, panel_m: `${(wL * ws).toFixed(3)}x${(hL * ws).toFixed(3)}`, paddle_face_m: `${(sz[a2] * ws).toFixed(3)}x${(sz[a1] * ws).toFixed(3)}`,
      text_axis: 'paddle length', reads: Math.abs(sX.dx) >= Math.abs(sX.dy) ? 'left→right' : 'bottom→top', lines: lines.length, cam_dist_m: +dist.toFixed(2), at: face.localToWorld(ctr.clone()).toArray().map(v => +v.toFixed(2)).join(','), fits_inside: true, was: 'v1.18 panel ≥ 3 % of the camera distance, could reach past the paddle' });
    return { fade(k) { mat.opacity = Math.max(0, Math.min(1, 1 - k)); }, remove() { face.remove(pl); tex.dispose(); mat.dispose(); pl.geometry.dispose(); } };
  }
  async function detectorGlow(it, hit, sec = 1.6, anchor = null) {
    const ms = (it?.meshes || []).filter(o => /_paddle/.test(o.name)); if (!ms.length) return sleep(sec);
    // v1.19.0 the rod no longer lights up (glow material swap removed) — only the word panel inside the paddle face
    log('GAME', { step: 'detector_rod', seat: it.seat === 0 ? 'me' : 'opponent', result: hit ? 'cheat' : 'clean', glow: 'none (v1.19)', meshes: ms.map(o => o.name.replace(/^.*device_detector_/, '')).join('/') });
    const word = hit ? 'CHEAT DETECTED' : 'CLEAN', wcol = hit ? '#ff2414' : '#2cff5c';
    void anchor;   // v1.18.0 no word over the object any more
    // v1.18.0 (user "탐지기 결과 텍스트를 탐지 막대기(손잡이 위에 있는)에 표시하라고 물건이 아니라"): the word is a panel ON the paddle
    //   face (child of it — it moves with the rod), turned to the camera side of the paddle and to read left → right
    rodWords.get(it)?.lab?.remove();
    const lab = rodWord(ms, word, wcol); rodWords.set(it, { lab, ms, word, wcol });
    S('device');
    await tween(0.25, k => { lab?.fade(1 - k); });
    await sleep(sec);   // v1.19.0 stays (no fade-out) until the turn ends
  }
  // v1.19.0 kept result panels: it → { lab, ms, word, wcol }. refit = rebuild on the camera side once the detector is back in its
  //   place (the panel was turned to the camera while it was held); clear = the turn is over / a new match
  const rodWords = new Map();
  function rodWordsRefit(why) {
    for (const r of rodWords.values()) { r.lab?.remove(); r.lab = rodWord(r.ms, r.word, r.wcol, true); r.lab?.fade(0); }   // fade(0) = fully shown
    if (rodWords.size) log('GAME', { step: 'detector_word_kept', why, panels: rodWords.size, until: 'the turn ends' });
  }
  function rodWordsClear(why) {
    if (!rodWords.size) return; const n = rodWords.size;
    for (const r of rodWords.values()) r.lab?.remove(); rodWords.clear();
    log('GAME', { step: 'detector_word_cleared', why, panels: n });
  }
  const boardMeshes = ['player', 'opponent'].map(owner => W.root.getObjectByName(owner + '_board_wood')
    || W.root.getObjectByName(owner + '_board'));
  const boardBox = seat => new THREE.Box3().setFromObject(boardMeshes[seat]);
  // ---------- cards (v1.6.0): lying in carved pits (tablefit.js), a stack of up to 3 per type ----------
  // user 2026-12-06 "가위바위보 3종류 카드는 각각 3개씩으로 하고 … 카드를 세우지말고 그 자리를 파서 … 카드를 눕혀놓자 이러면 상대한테 안보이잖아":
  // the GLB rack is hidden; each type's card meshes are laid flat (my cards face up, the opponent's face down) in their pit, with
  // 2 copies under them — the stack shows how many of that type are left (top card = the click target).
  const PIT = W.compact || { pits: [], floorY: top };
  const CARD_K = PIT.cardScale ?? 1, CARD_T = layout.table.card_size[2], LAY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  const racks = [0, 1].map(seat => {
    const owner = seat === 0 ? 'player' : 'opponent';
    const g = new THREE.Group(); g.name = `${owner}_card_pits`; table.add(g);
    const rack = meshesOf(`${owner}_card_rack`); for (const m of rack) m.visible = false;
    const cards = CARD_KEYS.map(k => meshesOf(`${owner}_${k}_`));
    const stacks = cards.map((ms, i) => {
      const bb = new THREE.Box3(); for (const o of ms) bb.expandByObject(o);
      const pit = PIT.pits.find(p => p.owner === owner && p.choice === CARD_KEYS[i]);
      const top0 = new THREE.Group(); top0.name = `${owner}_${CARD_KEYS[i]}_stack_top`; g.add(top0); top0.position.copy(table.worldToLocal(bb.getCenter(new THREE.Vector3()))); top0.updateMatrixWorld(true);
      for (const o of ms) top0.attach(o);
      top0.quaternion.premultiply(LAY);   // standing → lying (world X turn: the player's face goes up, the opponent's back goes up)
      top0.scale.setScalar(CARD_K);   // v1.18.0 cards × compact.card_scale (room for the result pit and the LED board)
      // v1.16.0 the stacks lay in the result pit · v1.18.0 (user "카드랑 전광판 위치 변경"): back in the edge slot (tablefit.js pits),
      //   the LED board moved to the old result place and the result pit holds only the chosen card
      const at = pit ? new THREE.Vector3(pit.x, PIT.floorY, pit.z) : top0.position.clone();
      const layers = [top0];
      for (let k = 1; k < 3; k++) { const c = top0.clone(true); c.name = `${owner}_${CARD_KEYS[i]}_stack_${k}`; c.rotation.y += (k % 2 ? 1 : -1) * 0.03 * k; g.add(c); layers.push(c); }
      return { at, layers };
    });
    for (const [i, ms] of cards.entries()) for (const m of ms) { hitList.push(m); hitInfo.set(m, { kind: 'card', seat, card: i }); }
    return { seat, g, rack, cards, stacks, up: 1, centre: new THREE.Vector3(), pit: (PIT.resultPits || []).find(q => q.owner === owner) || null };
  });
  log('BUILD', { step: 'cards_in_slot', card_scale: CARD_K, card_m: `${(layout.table.card_size[0] * CARD_K).toFixed(3)}x${(layout.table.card_size[1] * CARD_K).toFixed(3)}`, slot_floor_y: +PIT.floorY.toFixed(3), result_pit: racks[0].pit ? `${racks[0].pit.w.toFixed(3)}x${racks[0].pit.d.toFixed(3)} at z ±${Math.abs(racks[0].pit.z).toFixed(2)}` : '-', was: 'v1.16 3 stacks in the result pit', stacks_x: racks[0].stacks.map(st => +st.at.x.toFixed(3)).join('/'), z: racks.map(r => +(r.stacks[0]?.at.z ?? 0).toFixed(2)).join('/') });
  const lifts = new Map();   // v1.11.0 hover lifts: thing → { meshes, cur, want, card, cup } (see liftStep)
  let pendingCard = [-1, -1];   // a played card leaves its stack until the round settles (a draw puts it back)
  function syncCards() {
    for (const r of racks) {
      r.g.visible = gameMode !== 'dice';
      for (const [i, st] of r.stacks.entries()) {
        const n = m ? Math.max(0, Math.min(3, m.hands[r.seat][i] - (pendingCard[r.seat] === i ? 1 : 0))) : 3;
        // bottom layer first: the top card (click target) is always the highest one shown
        const dn = (r.sink || 0) * SINK_DEPTH, gone = (r.sink || 0) > 0.995;   // v1.14.0 sunk under the slot floor
        st.layers.forEach((L, k) => { const lvl = n - 1 - k; L.visible = lvl >= 0 && !gone; L.position.set(st.at.x, st.at.y + CARD_T * (0.5 + Math.max(0, lvl)) + 0.0008 + (k === 0 ? lifts.get(st)?.cur || 0 : 0) - dn, st.at.z); });   // v1.11.0 + hover lift on the top card
      }
    }
  }
  // v1.8.0 합선기 card borders (user "카드 테두리 파란색으로 나왔다 안나왔다로 표시하고 선택한 카드 테두리 빨간색으로 표시해"):
  //   while choosing the real card my 3 stacks get a breathing blue border; the chosen one keeps a steady red border until the round ends
  const cardFrames = racks[0].stacks.map((st, i) => {
    const cs = layout.table.card_size, w = cs[0] * CARD_K + 0.016, d = cs[1] * CARD_K + 0.016, lw = 0.008;
    const mat = new THREE.MeshBasicMaterial({ color: '#3aa0ff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const g = new THREE.Group(); g.name = `player_${CARD_KEYS[i]}_swap_frame`; g.visible = false;
    for (const [px, pz, sx, sz] of [[-w / 2, 0, lw, d + lw], [w / 2, 0, lw, d + lw], [0, -d / 2, w, lw], [0, d / 2, w, lw]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.002, sz), mat); b.position.set(px, 0, pz); b.renderOrder = 4; g.add(b); }
    g.position.set(st.at.x, st.at.y + CARD_T * 3.5 + 0.003, st.at.z); table.add(g);
    return { g, mat, a: 0, state: '' };
  });
  log('GAME', { step: 'card_pits', per_type_shown: 3, pits: PIT.pits.length, floor_y: PIT.floorY, cards: racks.map(r => r.stacks.length).join('/') });
  // v1.14.0 (user "내 턴이 아닐 때, 선택 완료 후 카드는 테이블 안으로 사라지게 해"): my cards rise from under the slot floor only while it
  //   is my pick; otherwise (the opponent's pick, after I picked, results) they sink below the floor and are hidden. rackTo() sets it.
  // v1.15.0 (user "카드 사라질 때 아래로 모두 들어가고 나타날 때는 위로 모두 나오도록 해야지"): both seats' racks now work the same —
  //   a rack is up only while its own seat picks; every stack of that rack slides down together, fully under the floor (deeper: the
  //   whole 3-card stack + 4.5 cm, was + 1.4 cm), a little slower so the motion reads (≈ 0.55 s, was 0.4 s), and rises together
  const SINK_DEPTH = CARD_T * 3.5 + 0.045, SINK_RATE = 1.8;   // m below the floor · 1/s
  racks[0].sink = 1; racks[0].sinkWant = 1; racks[1].sink = 1; racks[1].sinkWant = 1;
  // v1.16.0 (user "들어갈 때 카드는 안보이도록 해"): before the first match (the opening walk-in) every card layer is hidden
  for (const r of racks) for (const st of r.stacks) for (const L of st.layers) L.visible = false;
  function sinkStep(dt) {
    for (const r of racks) { if (r.sink === r.sinkWant) continue;
      r.sink = r.sink < r.sinkWant ? Math.min(r.sinkWant, r.sink + SINK_RATE * dt) : Math.max(r.sinkWant, r.sink - SINK_RATE * dt); syncCards();
      if (r.sink === r.sinkWant) log('GAME', { step: 'cards_sink', seat: r.seat === 0 ? 'me' : 'opponent', state: r.sink ? 'under the table' : 'up in the slot', depth_m: +(r.sink * SINK_DEPTH).toFixed(3) }); }
  }
  // v1.14.0 (user "파인 공간에서 카드와 맞닿아있고 내 시점에서 보이는 세로면 면에 전광판으로 턴 표시"): an LED dot-matrix board on the inner
  //   wall of my card slot (the vertical face the cards touch, facing me). Two lines: big = whose turn, small = what to do.
  // v1.16.0 (user "가위바위보 카드 놓는곳을 차례, 아이템 등 설명하는 전광판으로 하고"): the whole card slot at my table edge is now an LED
  //   board — a dot-matrix panel sloping down from the slot's inner lip towards me (≈ 25°, faces my eyes). Top: whose turn (big) and
  //   what to do; below a rule: what the pointer is on (item / object name + its description from the tooltip), wrapped on 2 lines.
  //   The opponent's slot gets the same board mirrored (it faces the opponent). Turn colours as before.
  let turnLedTop = top + 0.13;   // v1.19.0 the board's top (the played card flies over it)
  const turnLed = (() => {
    const sl = PIT.slot; if (!sl) { log('BUILD', { step: 'led_board', result: 'no card slot', next: 'turn shown in the HUD only' }, 'WARNING'); return null; }
    // v1.18.0 (user "카드랑 전광판 위치 변경하고 전광판을 각도를 세우고 크기는 줄이자 결과 카드 놓을 공간 마련해야하니까"): the board
    //   leaves the card slot (the cards are back there) and stands on the felt between the one-card result pit and the slot lip,
    //   leaning back 65° from the table (was 25°, lying in the slot) and smaller (0.50 × 0.12 m, was 0.83 × 0.44): its foot 2 cm in
    //   front of the slot lip, a back strut holds it; two columns — left: whose turn / what to do, right: what the pointer is on
    // v1.19.0 (user "전광판은 카드와 맞닿고 내쪽에서 정면으로 보이는면을 세워서 위로 확장해서 크기 늘려"): the board stands UPRIGHT in
    //   the card slot right behind my cards (its face touches their far edge), from the slot floor up; as wide as the slot and as tall
    //   as it can be while my seat still sees the WHOLE played card in the result cell over its top (bezel included). No strut.
    const rp0 = PIT.resultPits?.find(q => q.owner === 'player') || null, cardD = layout.table.card_size[1] * CARD_K;
    const rpZ = rp0 ? Math.abs(rp0.z) + rp0.d / 2 : 0.35;
    const cardFar = Math.min(...racks[0].stacks.map(st => Math.abs(st.at.z))) - cardD / 2;   // far edge (toward the centre) of my cards
    const Ey = actors.seatEye || [0, 2.18, 2.17], zQ = (rp0 ? Math.abs(rp0.z) + cardD / 2 : 0.33) + 0.005, yQ = (rp0 ? rp0.floorY : top) + CARD_T + 0.001;
    // v1.20.0 (user "전광판 각도를 적절하게 기울여서 전체 테이블 시점으로 해도 잘 보이게"): the board leans back LEAN from vertical
    //   (compact.led_lean_deg, was 0 = upright): its screen's bottom edge stays at the cards' far edge on the slot floor; the screen
    //   height h is the most that keeps the line from my eye to the result card's near edge above the board's top rim:
    //   rim top = foot + (h + RIM)·(−sin, cos)  ≤  sight line  →  h + RIM ≤ (yQ + k·(zFoot − zQ) − yLo) / (cos + k·sin)
    // v1.20.0 the lean and height come from tablefit (PIT.led — solved with the slot's inner wall and the result cell gap); the
    //   fallback (no carved table) is the upright board of v1.19
    const LD = PIT.led, LEAN = LD ? LD.lean : 0, cL = Math.cos(LEAN), sL = Math.sin(LEAN), RIM = 0.015;
    const zFoot = LD ? LD.zFoot : cardFar - 0.003, yLo = LD ? LD.yLo : PIT.floorY + 0.004, kS = (Ey[1] - yQ) / (Ey[2] - zQ);
    const h = LD ? LD.h : Math.max(0.2, (yQ + kS * (zFoot - zQ) - yLo) / (cL + kS * sL) - RIM - 0.003);
    const yHi = yLo + (h + RIM) * cL, zTop = zFoot - (h + RIM) * sL;   // the rim's top edge
    const TILT = Math.PI / 2 - LEAN, w = (sl.xb - sl.xa) - 0.02;
    const COLS = 300, ROWS = Math.round(COLS * h / w), PX = 6;
    const cv = document.createElement('canvas'); cv.width = COLS * PX; cv.height = ROWS * PX; const cx = cv.getContext('2d');
    const lo = document.createElement('canvas'); lo.width = COLS; lo.height = ROWS; const lx = lo.getContext('2d', { willReadFrequently: true });
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    // v1.19.0 the tall board's case (its back faces the other seat): riveted rusty iron plate image, darkened (was flat #0b0a09)
    const bezTex = new THREE.TextureLoader().load('assets/textures/iron_plate_rivets.jpg', () => log('TEXTURE', { step: 'led_board_case', file: 'iron_plate_rivets.jpg', loaded: true }), undefined,
      () => log('TEXTURE', { step: 'led_board_case', file: 'iron_plate_rivets.jpg', loaded: false, next: 'check assets/textures' }, 'WARNING'));
    bezTex.colorSpace = THREE.SRGBColorSpace; bezTex.anisotropy = 8;
    const bezelMat = new THREE.MeshStandardMaterial({ map: bezTex, color: '#7a6c60', roughness: 0.7, metalness: 0.4, name: 'led_board_case' });
    const offMat = (() => { const oc = document.createElement('canvas'), OP = 4; oc.width = COLS * OP; oc.height = ROWS * OP; const o = oc.getContext('2d');
      o.fillStyle = '#050404'; o.fillRect(0, 0, oc.width, oc.height); o.fillStyle = '#1a0f07';
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { o.beginPath(); o.arc(c * OP + OP / 2, r * OP + OP / 2, OP * 0.33, 0, Math.PI * 2); o.fill(); }
      const t = new THREE.CanvasTexture(oc); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t, toneMapped: false, name: 'led_board_off' }); })();
    const boards = [1, -1].map(side => {
      const g = new THREE.Group(); g.name = side > 0 ? 'led_board_player' : 'led_board_opponent';
      const bez = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.012), bezelMat);
      bez.position.z = -0.007; bez.name = g.name + '_bezel';
      // v1.20.0 the boards lie almost flat now, so the opponent's screen faces up into my view: it stays OFF (unlit dots) — it
      //   showed my turn text upside down (and would show whatever the pointer is on)
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), side > 0 ? mat : offMat); scr.name = g.name + '_screen'; scr.renderOrder = 2;
      bez.castShadow = true; g.add(bez, scr); table.add(g);
      g.position.set((sl.xa + sl.xb) / 2, yLo + h / 2 * cL, side * (zFoot - h / 2 * sL));   // v1.20.0 leaning back, the screen's foot at the cards' far edge
      const n = new THREE.Vector3(0, sL, side * cL);   // faces that seat, tipped up toward the whole-table camera
      table.updateMatrixWorld(true); const wc = table.localToWorld(g.position.clone()); g.lookAt(wc.add(n));
      return g;
    });
    const glow = new THREE.PointLight('#ffffff', 0, 0.7, 2); glow.position.set(0, 0, 0.12); boards[0].add(glow);
    const COLOR = { mine: '#46ff6e', opp: '#ff3a26', done: '#ffb21e', result: '#ffb21e', idle: '#c8901a', win: '#46ff6e', lose: '#ff3a26', draw: '#ffb21e' };
    let cur = { state: '', a: '', b: '' }, info = null, infoFit = null;
    // v1.21.0 (user "넘어가기, 엿본 카드, 행동 결과, 선택 인터페이스 모든거 전광판에 표시되도록 해"): the lower part of the board is the game
    //   UI — the choice being made (prompt) with its BUTTONS (넘어가기 · 취소 · 적용 · 딴짓하기 / 1회용 속임수 · 가짜 약하게 / 강하게),
    //   the peeked card and the latest action result (notice). Buttons are clicked on the board itself (hit(uv) → id); the HTML
    //   panels for these are hidden (index.html .led-ui). ui = { prompt, peek, note: { text, tone }, sub, buttons: [{ id, label, on }] }
    let ui = { prompt: '', peek: '', note: null, sub: '', buttons: [], hideAction: false }, btnRects = [], hoverBtn = '';
    const peekIcons = CARD_KEYS.map(key => {
      const source = cardIcons[key];
      if (!source) return null;
      const badge = document.createElement('canvas'); badge.width = badge.height = 48;
      const paint = badge.getContext('2d');
      paint.drawImage(source, 0, 0, 48, 48);
      paint.globalCompositeOperation = 'source-in';
      paint.fillStyle = '#ff5751'; paint.fillRect(0, 0, 48, 48);
      return badge;
    });
    const peekDice = DIE_PIPS.map(pips => {
      const badge = document.createElement('canvas'); badge.width = badge.height = 48;
      const paint = badge.getContext('2d');
      paint.fillStyle = '#ff5751';
      paint.beginPath(); paint.roundRect(1, 1, 46, 46, 8); paint.fill();
      paint.fillStyle = '#230c0b';
      for (const pip of pips) {
        paint.beginPath(); paint.arc(12 + pip % 3 * 12, 12 + Math.floor(pip / 3) * 12, 3.8, 0, Math.PI * 2); paint.fill();
      }
      return badge;
    });
    const TONE = { good: '#a9f4af', bad: '#ff8b83', warn: '#ffca70', info: '#ded7be' };
    // v1.28.0 (user "전광판 설명 문장을 어색하지 않게 적당히 줄바꿈하고 글씨 크기 조절해"): lines break between words (a word is cut
    //   only when it alone is wider than the board), each paragraph's lines are balanced (the narrowest width that keeps the same
    //   line count — no one-word last line), and the description may start each sentence on its own line when that still fits.
    //   Was: a break after any character (words split in the middle). Returns the lines; .overflow = the text did not all fit.
    const wrapPara = (para, maxW) => {
      const out = []; let line = '';
      const pieces = (wd) => { if (lx.measureText(wd).width <= maxW) return [wd]; const parts = []; let c = '';
        for (const ch of [...wd]) { if (c && lx.measureText(c + ch).width > maxW) { parts.push(c); c = ch; } else c += ch; } if (c) parts.push(c); return parts; };
      for (const w0 of para.split(/ +/).filter(Boolean)) for (const wd of pieces(w0)) {
        const t = line ? line + ' ' + wd : wd;
        if (line && lx.measureText(t).width > maxW) { out.push(line); line = wd; } else line = t;
      }
      out.push(line); return out;
    };
    const balanced = (para, maxW) => { const base = wrapPara(para, maxW); if (base.length < 2) return base;
      let lo = maxW * 0.45, hi = maxW; for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; if (wrapPara(para, mid).length <= base.length) hi = mid; else lo = mid; }
      return wrapPara(para, hi); };
    const wrap = (text, font, maxW, lines, opt = {}) => { lx.font = font;
      let paras = String(text || '').split('\n').map(q => q.trim());
      if (opt.sentences) paras = paras.flatMap(q => q.split(/(?<=[.!?])\s+/));
      const all = paras.flatMap(q => balanced(q, maxW)), res = all.slice(0, lines);
      res.overflow = all.length > lines;
      if (res.overflow) { let l = res[lines - 1]; while (l && lx.measureText(l + '…').width > maxW) l = l.slice(0, -1); res[lines - 1] = l + '…'; }
      return res; };
    // v1.21.0 the lower part: text rows (prompt · reasons · peek · latest result) over a row of buttons
    function drawUi(M, RW, y0) {
      const U = Math.min(ROWS, COLS * 0.5), yEnd = ROWS - 2;
      const bH = ui.buttons.length ? Math.round(ROWS * 0.2) : 0, bY = yEnd - bH, tEnd = bH ? bY - 3 : yEnd;
      const rows = [];
      const peekRow = ui.peek ? { t: ui.peek, c: '#ff5751', w: 900, max: 1, large: true } : null;
      if (peekRow && ui.peekEye > 0) rows.push(peekRow);
      if (ui.prompt) rows.push({ t: ui.prompt, c: '#fff2bf', w: 900, max: 2 });
      if (ui.sub) rows.push({ t: ui.sub, c: '#c9a46a', w: 600, max: 2 });
      if (peekRow && ui.peekEye <= 0) rows.push(peekRow);
      if (ui.note) rows.push({ t: ui.note.text, c: TONE[ui.note.tone] || TONE.info, w: 700, max: 2 });
      let pick = null;
      for (let f = 0.15; f >= 0.07; f -= 0.0025) {
        const fp = Math.round(U * f), out = [];
        let height = 0;
        for (const r of rows) {
          const size = r.large ? Math.round(fp * 1.55) : fp;
          const lineHeight = size * 1.23;
          for (const line of wrap(r.t, `${r.w} ${size}px sans-serif`, RW, r.max)) {
            out.push({ line, r, size, lineHeight });
            height += lineHeight;
          }
        }
        pick = { fp, out, height };
        if (height <= tEnd - y0) break;
      }
      lx.textAlign = 'center';
      let rowTop = y0 + Math.max(0, (tEnd - y0 - pick.height) / 2);
      for (const { line, r, size, lineHeight } of pick.out) {
        lx.fillStyle = r.c;
        lx.font = `${r.w} ${size}px sans-serif`;
        const y = rowTop + lineHeight / 2;
        rowTop += lineHeight;
        const die = r.large ? peekDice[ui.peekEye] : null;
        const icon = die || (r.large ? peekIcons[ui.peekCard] : null);
        if (!icon) { lx.fillText(line, COLS / 2, y, RW); continue; }
        const title = die ? '상대 주사위:' : '상대 카드:', iconSize = size, gap = 8;
        const textWidth = Math.min(RW - iconSize - gap, lx.measureText(title).width);
        const left = (COLS - textWidth - gap - iconSize) / 2;
        lx.fillText(title, left + textWidth / 2, y, textWidth);
        lx.drawImage(icon, left + textWidth + gap, y - iconSize / 2, iconSize, iconSize);
      }
      btnRects = [];
      if (bH) { const n = ui.buttons.length, gap = 6, bw = (RW - gap * (n - 1)) / n;
        ui.buttons.forEach((b, i) => { const x = M + i * (bw + gap), hov = b.id === hoverBtn && b.on;
          lx.fillStyle = b.on ? (hov ? '#665629' : '#37311c') : '#211f19'; lx.fillRect(Math.round(x), bY, Math.round(bw), bH);   // dim-lit body
          lx.strokeStyle = b.on ? (hov ? '#fff1b0' : '#ffb21e') : '#5a4a30'; lx.lineWidth = 2; lx.strokeRect(Math.round(x) + 1, bY + 1, Math.round(bw) - 2, bH - 2);
          lx.fillStyle = b.on ? (hov ? '#fff6d0' : '#ffd27a') : '#6a5a40'; lx.font = `900 ${Math.round(Math.min(bH * 0.55, U * 0.12))}px sans-serif`; lx.fillText(b.label, x + bw / 2, bY + bH / 2 + 1, bw - 6);
          btnRects.push({ id: b.id, on: b.on, x0: x, x1: x + bw, y0: bY, y1: bY + bH }); }); }
      uiFit = { font_px: pick.fp, rows: pick.out.length, buttons: ui.buttons.map(b => b.label + (b.on ? '' : '(off)')).join('/') || '-' };
    }
    let uiFit = null;
    // v1.21.0 choice buttons on the board win over the pointer explanation (the mouse is often still on the item just clicked)
    // v1.28.0 the peeked card no longer hides the pointer info (it comes back as soon as the pointer leaves the thing)
    const showInfo = () => !!info && !ui.buttons.length && !ui.hideAction && !/^(win|lose|draw|result)$/.test(cur.state);
    function draw() {   // v1.19.0 tall board: turn + what to do on top, a rule, then what the pointer is on (title + up to 4 lines)
      // v1.20.0 (user "전광판이 설명 표시할 때는 전광판 전체 쓰도록 해"): while the pointer is on something the WHOLE board is the
      //   explanation (title + rule + body, the body font the largest that fits all of it); otherwise the turn display as before
      const col = new THREE.Color(COLOR[cur.state] || '#ffb21e'), infoCol = '#ffd27a', M = 8, RW = COLS - 2 * M, U = Math.min(ROWS, COLS * 0.5);
      lx.clearRect(0, 0, COLS, ROWS);
      lx.fillStyle = '#191911'; lx.fillRect(0, 0, COLS, ROWS);
      lx.fillStyle = '#' + col.getHexString(); lx.fillRect(0, 0, 3, ROWS);
      lx.textAlign = 'center'; lx.textBaseline = 'middle';
      if (showInfo()) {
        const hasDescription = !!info.body;
        lx.fillStyle = infoCol;
        lx.font = `900 ${Math.round(U * (hasDescription ? 0.16 : 0.2))}px sans-serif`; lx.fillText(info.title, COLS / 2, ROWS * (hasDescription ? 0.13 : 0.5), RW);   // v1.28.0 title 0.20 → 0.16 U over a body
        if (hasDescription) lx.fillRect(M, Math.round(ROWS * 0.255), COLS - 2 * M, 1);
        const y0 = ROWS * 0.29, avail = ROWS - y0 - 3, text = String(info.body || '');
        let pick = null;
        // v1.28.0 the body font is capped at 0.14 U (was 0.20 U — a short text filled the board in huge letters while a long one
        //   was small): the largest size up to the cap that takes ALL the text, a sentence per line first, then run-on
        for (let f = 0.14; f >= 0.07; f -= 0.0025) {
          const fp = Math.round(U * f), lh = fp * 1.3, n = Math.max(1, Math.floor(avail / lh)), font = `600 ${fp}px sans-serif`;
          let body = wrap(text, font, RW, n, { sentences: true });
          if (body.overflow) body = wrap(text, font, RW, n);
          pick = { fp, lh, body }; if (!body.overflow) break;   // all of it fits
        }
        lx.textAlign = 'left'; lx.font = `600 ${pick.fp}px sans-serif`;
        const yc = y0 + Math.max(0, (avail - pick.lh * pick.body.length) / 2);   // the block centred in the space under the title
        pick.body.forEach((ln, k) => lx.fillText(ln, M, yc + pick.lh * (k + 0.5), RW));
        infoFit = { font_px: pick.fp, lines: pick.body.length, wrap: 'words, balanced', fits: !pick.body.overflow };
      } else {
        const result = /^(win|lose|draw)$/.test(cur.state);   // v1.21.0 WIN / LOSE / DRAW after both cards are face up
        const k = ui.buttons.length > 0 ? 0.72 : 1;   // a choice on the board: the turn lines shrink to give it room
        lx.fillStyle = '#' + col.getHexString();
        lx.font = `900 ${Math.round(U * (result ? 0.25 : 0.235) * k)}px sans-serif`; lx.fillText(cur.a, COLS / 2, ROWS * 0.17 * k, RW);
        const divider = ui.hideAction || !cur.b ? 0.32 : 0.44;
        if (!ui.hideAction) {
          lx.font = `700 ${Math.round(U * 0.125 * k)}px sans-serif`;
          lx.fillText(cur.b, COLS / 2, ROWS * 0.355 * k, RW);
        }
        lx.fillRect(M, Math.round(ROWS * divider * k), COLS - 2 * M, 1);
        drawUi(M, RW, Math.round(ROWS * (divider * k + 0.025)));
      }
      const px = lx.getImageData(0, 0, COLS, ROWS).data;
      cx.fillStyle = '#050404'; cx.fillRect(0, 0, cv.width, cv.height);
      const off = '#' + col.clone().multiplyScalar(0.09).getHexString();
      let lit = 0;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const q = (r * COLS + c) * 4, v = px[q + 3] > 110; lit += v;
        cx.fillStyle = v ? `rgb(${px[q]},${px[q + 1]},${px[q + 2]})` : off; cx.beginPath(); cx.arc(c * PX + PX / 2, r * PX + PX / 2, PX * (v ? 0.43 : 0.33), 0, Math.PI * 2); cx.fill();
      }
      tex.needsUpdate = true; glow.color.copy(col); glow.intensity = 0.18;
      return lit;
    }
    { const k = (yHi - yQ) / (Ey[1] - yQ), zt = (zTop - k * Ey[2]) / (1 - k);   // my result card hidden behind my board's rim from my seat: |z| > zt
      // how square each camera sees the screen: cos(angle between the screen normal and the line to the eye) — 1 = head-on
      const mid = [zFoot - h / 2 * sL, yLo + h / 2 * cL], OE = arrangement.compact?.over_eye || [0, 3.2, 1.4];
      const facing = (e) => { const vz = e[2] - mid[0], vy = e[1] - mid[1], L = Math.hypot(vz, vy); return { cos: (cL * vz + sL * vy) / L, size: h * (cL * vz + sL * vy) / L / L }; };
      const fS = facing(Ey), fO = facing(OE), f0 = ((e) => { const vz = e[2] - zFoot, vy = e[1] - (yLo + 0.2025), L = Math.hypot(vz, vy); return { cos: vz / L, size: 0.405 * vz / L / L }; })(OE);   // the v1.19 upright 0.405 m screen
      // the leaning board's back must pass the slot's inner wall (felt cut) where it goes through the felt top
      const backCut = zFoot - (top - yLo) * Math.tan(LEAN) - 0.013 / cL, room = backCut - sl.zIn;
      log('BUILD', { step: 'led_board', where: 'leaning back in the card slot, the screen foot touching the far edge of the cards (both seats), facing each seat', size_m: `${w.toFixed(3)}x${h.toFixed(3)}`,
        lean_from_vertical_deg: +THREE.MathUtils.radToDeg(LEAN).toFixed(1), tilt_from_table_deg: +THREE.MathUtils.radToDeg(TILT).toFixed(1),
        bottom_y: +yLo.toFixed(3), top_y: +yHi.toFixed(3), above_felt_m: +(yHi - top).toFixed(3), foot_z: +zFoot.toFixed(3), top_z: +zTop.toFixed(3), cards_far_edge_z: +cardFar.toFixed(3),
        result_cell_outer_z: +rpZ.toFixed(3), my_card_hidden_beyond_z: +zt.toFixed(3), seat_facing_cos: +fS.cos.toFixed(2), overview_facing_cos: +fO.cos.toFixed(2),
        overview_apparent_size: +fO.size.toFixed(3), overview_apparent_size_upright_v1_19: +f0.size.toFixed(3), seat_apparent_size: +fS.size.toFixed(3),
        slot_inner_wall_z: +sl.zIn.toFixed(3), board_back_through_felt_z: +backCut.toFixed(3), fits_slot: room >= 0, opponent_screen: 'off',
        dots: `${COLS}x${ROWS}`, layout: 'turn / what to do — rule — pointer info', was: 'v1.19 0.817×0.405 m upright (90°)' }, room >= 0 ? 'INFO' : 'WARNING'); }
    turnLedTop = yHi;
    return {
      g: boards[0], mat,
      set(state, a, b) { if (cur.state === state && cur.a === a && cur.b === b) return; cur = { state, a, b }; const lit = draw();
        log('GAME', { step: 'turn_led', state, text: `${a} / ${b}`, lit_dots: lit }); },
      /** v1.21.0 the game UI part (see drawUi) — redrawn only when it changes */
      ui(u) { const nx = { prompt: u.prompt || '', peek: u.peek || '', peekCard: u.peekCard ?? -1, peekEye: u.peekEye ?? -1, note: u.note ? { text: u.note.text, tone: u.note.tone } : null, sub: u.sub || '', buttons: u.buttons || [], hideAction: !!u.hideAction };
        if (JSON.stringify(nx) === JSON.stringify(ui)) return; ui = nx; draw();
        log('GAME', { step: 'led_ui', prompt: ui.prompt || '-', peek: ui.peek || '-', note: ui.note?.text || '-', ...(uiFit || {}) }, 'DEBUG'); },
      /** v1.21.0 the button under a board uv (PlaneGeometry: 0,0 = bottom-left) — null outside one or while the pointer info covers the board */
      hit(uv) { if (showInfo() || !uv) return null; const c = uv.x * COLS, r = (1 - uv.y) * ROWS; const b = btnRects.find(q => c >= q.x0 && c <= q.x1 && r >= q.y0 && r <= q.y1); return b ? { id: b.id, on: b.on } : null; },
      hover(id) { id = id || ''; if (id === hoverBtn) return; hoverBtn = id; draw(); },
      /** v1.21.0 test hook: the board-local centre (metres, screen plane) of a button */
      btnLocal(id) { const b = btnRects.find(q => q.id === id); return b ? { x: ((b.x0 + b.x1) / 2 / COLS - 0.5) * w, y: (0.5 - (b.y0 + b.y1) / 2 / ROWS) * h, on: b.on } : null; },
      get screen() { return boards[0].children.find(o => /_screen$/.test(o.name)); }, get uiText() { return { ...ui, fit: uiFit }; },
      info(t) { const nx = t ? { title: t.title || '', body: t.body || '' } : null; if (JSON.stringify(nx) === JSON.stringify(info)) return; info = nx; draw();
        if (nx) log('GAME', { step: 'led_info', title: nx.title, layout: 'whole board (v1.20)', ...infoFit }, 'DEBUG'); },
      get text() { return { ...cur, info: info?.title || '' }; }, get fit() { return showInfo() ? infoFit : null; },
      update(t) { const k = cur.state === 'mine' ? 0.8 + 0.2 * Math.sin(t * 4.2) : 1; mat.color.setScalar(k); glow.intensity = 0.18 * k; },
    };
  })();
  // v1.14.0 (user "상대턴일 때 상대쪽 테이블만 보이도록 시점 전환"): while the opponent picks, the automatic view (main.js, 자동 시점 on)
  //   looks down at the opponent's half of the table only; an item scene's focus still wins. Set with the LED (ledTurn / reveal / new match).
  // v1.17.0 (user "상대 테이블 시점은 너무 높게 잡았어 조금 낮게 잡아서 상대 얼굴, 물건 정면에서 다 보이게 해"): from just above my
  //   side of the table at about standing eye height (1.66 m, was 2.85 m looking down 62°), aimed level-ish over the opponent's half —
  //   its face, board objects and items are seen from the front
  const OPP_VIEW = { pos: [0, top + 0.81, 1.15], target: [0, top + 0.21, -0.75], fov: 58, why: 'opponent turn: its face and half of the table, from the front' };
  let turnView = null;
  // v1.15.0 (user "시점은 상대 턴(상대 테이블 시점)->상대 선택 완료(일반 시점)->내턴(테이블 전체 시점)->나 선택 완료(일반시점)->결과확인
  //   (결과 확인 시점)->속임수 확인턴(테이블 전체 시점)->전기충격(일반 시점)->내턴(테이블 전체 시점) … 게임 흐름 시점 버튼"): the game-flow
  //   view main.js follows while [게임 흐름 시점] is on — 'opp' (opponent half) · 'seat' (normal) · 'table' (whole table) · 'result'
  //   (the result zoom = a focus; normal underneath). setFlow() is called at each step of the round below.
  let flow = 'seat';
  const setFlow = (v, why) => { if (v === flow) return; const was = flow; flow = v; turnView = v === 'opp' ? 'opp' : null; log('CAMERA', { step: 'flow_view', from: was, to: v, why }); };
  const ledTurn = (seat) => {
    setFlow(seat === 1 ? 'opp' : 'table', seat === 1 ? 'opponent turn' : 'my turn');
    if (!turnLed) return;
    if (seat === 0) turnLed.set('mine', '내 차례', gameMode === 'dice' ? '주사위 통을 굴리세요' : '카드를 고르세요');
    else if (seat === 1) turnLed.set('opp', '상대 차례', gameMode === 'dice' ? '주사위 굴리는 중' : '카드 고르는 중');
  };
  const led = (state, a, b) => turnLed?.set(state, a, b);
  // v1.21.0 (user "둘 다 카드를 뒤집으면 승리, 패, 비김을 영어로 전광판에 표시해"): WIN / LOSE / DRAW (my side), until the next turn
  const ledResult = (r) => { const st = r > 0 ? 'win' : r < 0 ? 'lose' : 'draw', word = st.toUpperCase(); led(st, word, ''); S(st); log('GAME', { step: 'led_result', word, colour: st }); };
  // One covered die per seat.
  const cups = [0, 1].map(seat => {
    const rs = layout.result_slots.find(x => x.id === (seat === 0 ? 'player_result' : 'opponent_result'));
    const holder = new THREE.Group(); holder.name = `${seat === 0 ? 'player' : 'opponent'}_dice`; holder.position.set(rs.position[0], top, rs.position[2]); table.add(holder);
    const cup = diceKit.newCup(`${holder.name}_cup`); holder.add(cup);
    const die = diceKit.newDie(`${holder.name}_die_1`); holder.add(die);
    const dice = [die];
    const c = { seat, holder, cup, dice, side: seat === 0 ? 1 : -1, p: { y: 0, up: 0, x: 0, tilt: 0, sx: 0, sz: 0 } };
    cup.traverse(o => { if (o.isMesh) { hitList.push(o); hitInfo.set(o, { kind: 'cup', seat }); } });
    layDice(c, [1]); holder.visible = false;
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
    const [die] = c.dice;
    diceKit.setTop(die, vals[0], Math.random() * Math.PI * 2);
    die.position.set(j(), DIE_SIZE / 2, j());
    applyCup(c);
  }
  const cupTo = (c, to, dur = 0.4) => { const from = { ...c.p }; return tween(dur, k => { for (const key of Object.keys(to)) c.p[key] = from[key] + (to[key] - from[key]) * k; applyCup(c); }); };
  const CUP_DOWN = { y: 0, up: 0, x: 0, tilt: 0, sx: 0, sz: 0 };
  // roll: lift, turn mouth up, shake, turn back over and slam down on the (new) dice
  async function rollCup(seat, vals) {
    const c = cups[seat];
    for (const d of c.dice) d.visible = false;   // the dice are "in the cup"
    await cupTo(c, { y: 0.16 }, 0.22);
    await cupTo(c, { y: 0.3, up: 1 }, 0.25);
    S('dice_roll');
    const t0 = now; await tween(0.75, k => { const a = now - t0; c.p.sx = Math.sin(a * 46) * 0.03 * (1 - k * 0.3); c.p.sz = Math.cos(a * 39) * 0.022; applyCup(c); });
    c.p.sx = c.p.sz = 0;
    await cupTo(c, { y: 0.16, up: 0 }, 0.22);
    layDice(c, vals);
    await tween(0.09, k => { c.p.y = 0.16 * (1 - k * k); applyCup(c); }, (k) => k);
    for (const d of c.dice) d.visible = true;
    shakeHit(seat);
  }
  const shakeHit = (seat) => { shake = Math.max(shake, seat === 0 ? 0.12 : 0.06); };
  const liftCups = () => Promise.all(cups.map(c => cupTo(c, { y: 0.1, x: 0.2, tilt: 0.35 }, 0.55)));
  const dropCups = () => Promise.all(cups.map(c => cupTo(c, CUP_DOWN, 0.35)));

  const dieCardSlot = racks[0].stacks[1].at;
  const choiceDice = new THREE.Group();
  choiceDice.name = 'player_dice_choices';
  choiceDice.position.copy(dieCardSlot);
  choiceDice.visible = false;
  table.add(choiceDice);
  const choiceMeshes = Array.from({ length: 6 }, (_, i) => {
    const eye = i + 1;
    const die = diceKit.newDie(`choice_die_${eye}`);
    diceKit.setTop(die, eye, 0);
    die.position.x = (i - 2.5) * DIE_SIZE * 1.45;
    choiceDice.add(die);
    const mesh = die.userData.body;
    hitList.push(mesh);
    hitInfo.set(mesh, { kind: 'die_choice', eye });
    return mesh;
  });
  const dieProjection = new THREE.Vector3();
  function updateDieChoices() {
    const swap = mode === 'swap_dice';
    const visible = !!(gameMode === 'dice' && !busy && (swap || (waitingDie() && !choosingTarget())));
    if (visible && !choiceDice.visible) {
      cam.updateMatrixWorld();
      choiceDice.getWorldPosition(dieProjection).project(cam);
      if (Math.abs(dieProjection.x) > 0.77 || Math.abs(dieProjection.y) > 0.76) onDiceView?.();
    }
    choiceDice.visible = visible;
  }
  function setMode(md) {
    gameMode = md === 'rps' ? 'rps' : 'dice';
    for (const c of cups) { c.holder.visible = gameMode === 'dice'; Object.assign(c.p, CUP_DOWN); applyCup(c); }
    for (const rp of PIT.resultPits || []) if (rp.lid) rp.lid.visible = gameMode === 'dice';   // v1.16.0 the cups stand on a felt lid over the pit
    screens.setState({ mode: gameMode, dice: null }); disp = 'blank';
    log('GAME', { step: 'mode', mode: gameMode, name: MODE_NAMES[gameMode] });
  }
  // dial + displays (hover text only; dial clicks go through the rules)
  for (const m of W.dialHit) { hitList.push(m); hitInfo.set(m, { kind: 'dial' }); }
  // v1.4.0 "전기충격 다이얼도 아이템이나 물건처럼": a white frame while turning it is possible + the blue hover glow
  const dialMeshes = W.dialHit.filter(o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; });
  const dialFrame = (() => { const bb = new THREE.Box3(); for (const o of dialMeshes) bb.expandByObject(o); const c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
    const lc = table.worldToLocal(c.clone()); return makeFrame({ id: 'stake_dial', position: [lc.x, 0, lc.z] }, table.worldToLocal(new THREE.Vector3(0, bb.min.y, 0)).y + 0.002, sz.x + 0.05, sz.z + 0.05); })();
  for (const n of ['stock_screen', 'life_screen']) for (const m of meshesOf(n)) { hitList.push(m); hitInfo.set(m, { kind: n }); }
  log('GAME', { step: 'map', bang_at: 'object front centre (v1.17.0)', notebook_cover: notebookTinted ? 'marbled (' + notebookTinted + ')' : 'not found', dial_meshes: dialMeshes.length, item_outline_meshes_hidden: itemOutlinesHidden, flash_frames: frames.length, item_hover_pads: itemPads, engraving: 'my point only', items: items.length, cells: cells.length, spots: spotNames.join('/'), card_meshes: racks.map(r => r.cards.flat().length).join('/'), hit_meshes: hitList.length });

  // ---------- small timeline (the engine waits while anything here runs) ----------
  let now = 0; const tweens = [], timers = [];
  const sleep = (s) => new Promise(r => timers.push({ at: now + (s > 0 ? s : 0), r }));   // v1.12.0 NaN / negative = next frame (never a wait for ever)
  const tween = (dur, fn, ease = (k) => k * k * (3 - 2 * k)) => new Promise(r => { const t0 = now;
    if (!(dur > 0)) log('GAME', { step: 'tween_bad_duration', dur: String(dur), at: (new Error().stack || '').split('\n')[2]?.trim() }, 'WARNING');
    tweens.push({ t0, dur, fn, ease, r }); try { fn(0); } catch (e) { log('GAME', { step: 'tween_error', error: e.message, when: 'start' }, 'ERROR'); } });
  // presentation queue: one step at a time; a new match bumps `gen` so steps of the old match are dropped
  let busy = 0, gen = 0, queue = Promise.resolve();
  const enqueue = (f) => { const g0 = gen; busy++; queue = queue.then(async () => { try { if (g0 === gen) await f(); } catch (e) { log('GAME', { step: 'present', error: e.message, stack: (e.stack || '').split('\n')[1] }, 'ERROR'); } finally { if (g0 === gen) busy--; } }); };


  // ---------- v1.4.0 item scenes with the hands (user 2026-12-06 "아이템 아래 내용대로 연출하고 턴이 끝나면 사용한건 테이블 안으로 없어져야해") ----------
  // A "carrier" group takes an item's meshes (world transform kept) and is moved instead of the meshes; release() puts every
  // mesh back on its own parent with its own transform. My hands (actors.hands) follow wrist targets; a carried thing can be
  // glued to a wrist (it then follows the solved hand exactly). Far things (my arm cannot reach the opponent's half, nor my
  // own board near the centre at full stretch) slide over the felt to under my hand first.
  const HA = actors.hands || null, OP = actors.opp || null, SC = actors.scene || W.root;
  const FACE = actors.face || null;   // v1.9.0 floating face (expressions: dread / pain)
  const S = (name, o) => sfx?.play(name, o);
  const useAlternatePain = [false, false];
  function playShock(seat, sound = 'shock') {
    const me = seat === 0;
    const voice = useAlternatePain[seat] ? 'pain_alt' : me ? 'scream_me' : 'scream_op';
    useAlternatePain[seat] = !useAlternatePain[seat];
    const h = S(sound, sound === 'shock' ? { loop: true } : {});   // v1.29.0 the helmet shock loops until the black ends (caller stops it)
    S(voice, { delay: me ? 0.05 : 0.06, pan: me ? 0 : 0.08, dur: SCREAM_S });
    return sound === 'shock' ? h : null;   // v1.28.0 the scream is cut short (shock sound as before)
  }
  const SCREAM_S = 0.32;   // v1.28.0 (user "비명은 짧게"): scream_me 1.10 s · scream_op 0.47 s · pain_alt 0.33 s → at most 0.32 s with a fade
  let alarmSnd = null;
  function ringAlarm(seat, active) {
    alarmSnd?.stop();
    alarmSnd = active ? S('alarm', { delay: 0.1, pan: -0.35 }) : null;
    BELLS?.ring(seat, active);
  }
  const black = (v, core = 1, blur = 0) => hud.black ? hud.black(v, core, blur) : null;   // v1.9.0 shock blackout layer
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const DZ = W.compact?.dz || 0;   // v1.6.0 the table is shorter: my seat moved DZ toward the centre, the opponent's too
  const SHOW = { R: V3(0.2, 1.17, 1.28 - DZ), L: V3(-0.2, 1.17, 1.28 - DZ) };   // held up in front of me (inside the seat view)
  const MOUTH = V3(0.12, 1.36, 1.3 - DZ);                  // a sip: raised in front of me, tipped toward me (nearer the camera the arm fills the view)
  const OPP_CHEST = V3(0, 1.55, -1.55 + DZ), MY_CHEST = V3(0, 1.75, 1.75 - DZ);
  const UP = V3(0, 1, 0);
  const cars = new Set();
  const sideOf = (seat, x) => seat === 0 ? (x < 0 ? 'L' : 'R') : (x < 0 ? 'R' : 'L');   // the opponent faces me: its right = −x
  // v1.5.0 grips (data/hand_grips.json): the pose that closes on a prop, the hand orientation while holding it, the grab point
  const DEFAULT_GRIP = { pose: 'grip', orient: { roll: 0, pitch: 0, yaw: 0 }, at: [0.5, 0.6, 0.5] };
  const gripOf = (prop) => ({ ...DEFAULT_GRIP, ...((HA || OP)?.ctl?.grips?.[prop] || {}) });
  function carry(meshes, prop = '') {
    liftDrop(e => !!e.meshes && e.meshes.some(o => meshes.includes(o)));   // v1.11.0 a hovered (lifted) thing is put down before it is carried
    const bb = new THREE.Box3(); for (const o of meshes) if (o.visible) bb.expandByObject(o);
    if (bb.isEmpty()) for (const o of meshes) bb.expandByObject(o);
    const g = new THREE.Group(); g.name = 'carrier'; const base = V3((bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2);
    SC.add(g); g.position.copy(base); g.updateMatrixWorld(true);
    const back = meshes.map(o => ({ o, parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }));
    for (const o of meshes) g.attach(o);
    const spec = gripOf(prop), size = bb.getSize(V3(0, 0, 0));
    const car = { g, base, prop, spec, h: size.y, glue: null, held: null, q0: new THREE.Quaternion(),
      gripLocal: V3(bb.min.x + size.x * spec.at[0], bb.min.y + size.y * spec.at[1], bb.min.z + size.z * spec.at[2]).sub(base),
      top() { return g.getWorldPosition(V3(0, 0, 0)).add(V3(0, car.h, 0)); },
      gripPoint() { return car.gripLocal.clone().applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion())).add(g.getWorldPosition(V3(0, 0, 0))); },
      release() { if (!cars.has(car)) return; for (const r of back) { r.parent.add(r.o); r.o.position.copy(r.p); r.o.quaternion.copy(r.q); r.o.scale.copy(r.s); } g.parent?.remove(g); cars.delete(car); } };
    cars.add(car); return car;
  }
  const wristOf = (A, side) => A.arms[side].c.getWorldPosition(new THREE.Vector3());
  const wrist = (side) => wristOf(HA, side);
  // per frame: glued carriers (things pushed along, not held) sit under their wrist; held ones are children of the hand bone
  function updateCars() { for (const c of cars) if (c.glue) c.g.position.copy(wrist(c.glue.side)).sub(c.glue.lift).add(c.glue.off); }
  /** keep the elbow bent: a target past 88 % of the arm comes nearer over the felt (same height) — the thing then slides the rest */
  const REACH = 0.88;
  function inReach(A, side, p) { const a = A.arms[side], sh = a.a.getWorldPosition(new THREE.Vector3()), L = a.len * REACH;
    if (A.lean) sh.sub(A.lean);   // my body can lean up to leanMax toward the target (hands.js) — measure from the upright shoulder
    const v = p.clone().sub(sh), dy = v.y, flat = V3(v.x, 0, v.z), n = flat.length() || 1, h = Math.sqrt(Math.max(0, L * L - dy * dy)) + (A.leanMax || 0) * 0.9;
    if (n <= h) return p; return sh.clone().add(flat.multiplyScalar(h / n)).add(V3(0, dy, 0)); }
  const actorTo = (A, side, p, dur = 0.4) => { if (!A) return Promise.resolve(); const a = A.arms[side], from = a.target.clone(), to = inReach(A, side, p); return tween(dur, k => a.target.lerpVectors(from, to, k)); };
  const handTo = (side, p, dur = 0.4) => actorTo(HA, side, p, dur);
  const handHome = (side, dur = 0.45) => HA ? Promise.all([handTo(side, HA.rest[side], dur), HA.setHand(side, { pose: 'open', orient: {} }, dur)]) : Promise.resolve();
  const oppHandTo = (side, p, dur = 0.5) => actorTo(OP, side, p, dur);
  const oppHome = (side, dur = 0.5) => OP ? Promise.all([oppHandTo(side, OP.rest[side], dur), OP.setHand(side, { pose: 'open', orient: {} }, dur)]) : Promise.resolve();
  /** hand pose/orientation on the game clock (the actors blend on their own clock; this waits the same time here) */
  const setHand = (A, side, o, dur = 0.25) => { if (!A) return Promise.resolve(); A.setHand(side, o, dur); return sleep(dur); };   // the actors run on the game clock (main.js)
  /** move the hand so that its grip centre (with orientation `orient`) is at world point p */
  const gripTo = (A, side, p, orient, dur = 0.4, pose = null) => Promise.all([actorTo(A, side, p.clone().sub(A.gripOffset(side, { roll: 0, pitch: 0, yaw: 0, ...orient })), dur), setHand(A, side, { orient, ...(pose ? { pose } : {}) }, dur)]);
  const carTo = (car, p, dur = 0.4, q = null) => { const from = car.g.position.clone(), q0 = car.g.quaternion.clone();
    return tween(dur, k => { car.g.position.lerpVectors(from, p, k); if (q) car.g.quaternion.slerpQuaternions(q0, q, k); }); };
  // v1.17.0 (user "탐지 차단 스티커 … 나무판 통과되는데 그러지 않도록 해"): a thing out of arm reach used to slide over the felt to the
  //   hand — straight through the wooden board and its objects. Now it rises, crosses above everything on its way (boards, board
  //   objects, other items) and comes down at the hand: hop = tallest top under the path − start height + 4 cm.
  function clearHop(car, from, to) {
    const own = new Set(); car.g.traverse(o => own.add(o));
    const groups = [...cells.map(c => c.meshes), ...items.map(it => it.meshes), ...boardMeshes.map(mesh => [mesh])];
    let topY = -Infinity; const P = V3(0, 0, 0);
    for (const ms of groups) { const list = ms.filter(o => o && !own.has(o) && o.visible !== false); if (!list.length) continue;
      const b = new THREE.Box3(); for (const o of list) b.expandByObject(o); if (b.isEmpty()) continue; b.expandByScalar(0.03);
      for (let k = 0; k <= 24; k++) { P.lerpVectors(from, to, k / 24); if (P.x > b.min.x && P.x < b.max.x && P.z > b.min.z && P.z < b.max.z) { topY = Math.max(topY, b.max.y); break; } } }
    return topY === -Infinity ? 0.02 : Math.max(0.02, topY - from.y + 0.04);
  }
  // up first, across at that height, then down (no diagonal cut through an edge)
  const hopTo = (car, p, dur, hop) => { const from = car.g.position.clone();
    return tween(dur, k => { const u = Math.min(1, Math.max(0, (k - 0.22) / 0.56)), e = u * u * (3 - 2 * u);
      car.g.position.lerpVectors(from, p, e); car.g.position.y = from.y + (p.y - from.y) * e + hop * Math.min(1, k / 0.22, (1 - k) / 0.22); }); };
  /** v1.5.0 grab: open hand turns to the grip orientation above the grab point, comes down, (a far thing slides over the felt to
   *  the hand — arm reach), the fingers close (the prop's pose) and the thing becomes a child of the hand bone (turns with it) */
  async function grab(A, side, car, who = 'me') {
    if (!A) return;
    const sp = car.spec, gp = car.gripPoint();
    await Promise.all([gripTo(A, side, gp.clone().add(V3(0, 0.05, 0)), sp.orient, 0.36), setHand(A, side, { pose: 'open' }, 0.2)]);
    await gripTo(A, side, gp, sp.orient, 0.14);
    const reached = wristOf(A, side).add(A.gripOffset(side)), d = reached.clone().sub(gp);
    const slide = Math.hypot(d.x, d.z);
    car.pick = car.g.position.clone();
    if (slide > 0.03) { car.pick.add(V3(d.x, 0, d.z)); const hop = clearHop(car, car.g.position, car.pick); log('GAME', { step: 'pick_slide', who, side, prop: car.prop, metres: +slide.toFixed(2), hop_m: +hop.toFixed(3), why: 'out of arm reach — comes to the hand over what is between (v1.17.0, was a slide through it)' }, hop > 0.03 ? 'INFO' : 'DEBUG'); await hopTo(car, car.pick, Math.min(0.75, 0.3 + slide * 0.5), hop); }
    await setHand(A, side, { pose: sp.pose }, 0.14);
    car.pickWrist = A.arms[side].target.clone(); car.pickOrient = { roll: 0, pitch: 0, yaw: 0, ...sp.orient };
    A.arms[side].hand.attach(car.g); car.held = { A, side };
    log('HANDS', { step: 'grab', who, side, prop: car.prop, pose: sp.pose, orient: `${car.pickOrient.roll}/${car.pickOrient.pitch}/${car.pickOrient.yaw}`, slid_m: +slide.toFixed(2), miss_cm: +(Math.abs(d.y) * 100).toFixed(1) });
  }
  /** put back: hand returns to the grab spot + orientation, fingers open, the thing is let go (exact spot), slides home if it slid */
  async function release(A, side, car, keepHidden = false) {
    if (!A || !car.held) { car.release(); return; }
    await Promise.all([actorTo(A, side, car.pickWrist, 0.4), setHand(A, side, { orient: car.pickOrient }, 0.4)]);
    await setHand(A, side, { pose: 'open' }, 0.12);
    SC.attach(car.g); car.held = null; car.g.position.copy(car.pick); car.g.quaternion.copy(car.q0);
    await Promise.all([car.pick.distanceTo(car.base) > 0.005 ? hopTo(car, car.base, 0.55, clearHop(car, car.pick, car.base)) : null   /* v1.17.0 back over the board too */, A === HA ? handHome(side, 0.4) : oppHome(side, 0.4)]);
    car.release(); S('wood'); if (keepHidden) for (const o of car.g.children) o.visible = false;
  }
  const pickUp = (side, car) => grab(HA, side, car, 'me');
  const putBack = (side, car, keepHidden) => release(HA, side, car, keepHidden);
  /** a short "use": the thumb presses (press pose) or the hand dips */
  async function press(side, n = 1, A = HA) {
    if (!A) { await sleep(0.2 * n); return; }
    const pose = A.ctl?.poseOf?.(side), base = A.ctl?.poses?.[pose];
    for (let i = 0; i < n; i++) {
      if (pose === 'press' && base) { const down = JSON.parse(JSON.stringify(base)); down.thumb = [base.thumb[0] + 10, base.thumb[1] + 25, base.thumb[2] + 25, base.thumb[3]];
        await setHand(A, side, { pose: down }, 0.09); await setHand(A, side, { pose: base }, 0.11); A.ctl.setHand(side, { pose: 'press' }, 0); }
      else { const t = A.arms[side].target.clone(); await actorTo(A, side, t.clone().add(V3(0, -0.018, 0)), 0.09); await actorTo(A, side, t, 0.11); }
    }
  }
  /** turn what the hand holds (in its hand-local frame) so a local axis points along a world direction (yaw only) */
  async function aimHeld(car, localAxis, worldDir, dur = 0.3) {
    const wq = car.g.getWorldQuaternion(new THREE.Quaternion()), now = localAxis.clone().applyQuaternion(wq).setY(0).normalize(), want = worldDir.clone().setY(0).normalize();
    const turn = new THREE.Quaternion().setFromUnitVectors(now, want), parentQ = car.g.parent.getWorldQuaternion(new THREE.Quaternion());
    const q0 = car.g.quaternion.clone(), q1 = parentQ.clone().invert().multiply(turn.multiply(wq));
    await tween(dur, k => car.g.quaternion.slerpQuaternions(q0, q1, k));
  }
  // effects
  function label(text, bg, fg = '#fff') {
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d');
    x.fillStyle = bg; x.beginPath(); x.roundRect(6, 6, 244, 84, 14); x.fill(); x.lineWidth = 5; x.strokeStyle = 'rgba(0,0,0,0.7)'; x.stroke();
    x.fillStyle = fg; x.font = '700 50px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 52);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, toneMapped: false, depthTest: false, transparent: true })); s.renderOrder = 20; s.scale.set(0.3, 0.1125, 1); s.center.set(0.5, 0); return s;
  }
  async function popLabel(at, text, bg, sec = 1.3) { const s = label(text, bg); s.position.copy(at); SC.add(s); await tween(0.15, k => s.material.opacity = k); await sleep(sec); await tween(0.2, k => s.material.opacity = 1 - k); SC.remove(s); }
  function glow(colour, size = 0.08) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, colour); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, toneMapped: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(size); return s;
  }
  async function blink(at, colour, n = 2, size = 0.09) { const s = glow(colour, size); s.position.copy(at); SC.add(s); for (let i = 0; i < n; i++) { s.visible = true; await sleep(0.14); s.visible = false; await sleep(0.1); } SC.remove(s); }
  async function sparks(at, sec = 0.6) {   // 합선기: sparks + the lamp stutters
    const list = []; for (let i = 0; i < 7; i++) { const s = glow(i % 2 ? '#ffd86a' : '#bfe4ff', 0.035); SC.add(s); list.push(s); }
    const t0 = now; const fl = tween(sec, k => setDark(1 - (Math.sin((now - t0) * 60) > 0.4 ? 0.35 : 0) * (1 - k)), k => k);
    await tween(sec, () => { for (const s of list) { s.position.copy(at).add(V3((Math.random() - 0.5) * 0.09, Math.random() * 0.08, (Math.random() - 0.5) * 0.09)); s.visible = Math.random() > 0.3; } }, k => k);
    await fl; setDark(1); for (const s of list) SC.remove(s);
  }
  // v1.8.0 camera focus for item scenes (main.js blends to it and back): 돋보기 choice view, 거짓말탐지기 result view
  let focus = null, focusSettled = false;
  const focusOn = (pos, target, fov, why) => { focusSettled = false; focus = { pos: pos.toArray(), target: target.toArray(), fov, why }; };
  const focusOff = () => { focus = null; };
  // v1.21.0 (user "경보 스위치 사용하면 상대 또는 내 경보기쪽으로 시점이 이동해 물건쪽이 안보이도록 해"): the wall bell of the seat that pressed
  //   the switch rings (alarm.js) and the game camera turns to it — the table and its objects out of sight — for `hold` s
  const BELLS = actors.alarms || null;
  const alarmFocus = 'opponent alarm bell';
  async function watchOpponentBell() {
    if (!BELLS) return;
    const target = BELLS.bells[0].g.getWorldPosition(V3(0, 0, 0));
    focusOn(cam.getWorldPosition(V3(0, 0, 0)), target, 58, alarmFocus);
    while (focus?.why === alarmFocus && !focusSettled) await sleep(0);
  }
  // v1.12.0 (user "결과 확인 시 결과 카드 쪽으로 시점 확대후 테이블 시점으로"): at the reveal the view closes in on the result (both played
  //   cards / both dice), from my side and above, then goes back to the table view
  function resultZoom(pts, what) {
    if (!pts.length) return false;
    const M = pts.reduce((a, p) => a.add(p), V3(0, 0, 0)).multiplyScalar(1 / pts.length), span = pts.length > 1 ? pts[0].distanceTo(pts[pts.length - 1]) : 0.2;
    const back = Math.max(0.5, span * 1.15);   // (checked: ×0.9 cut my card off at the bottom edge)
    focusOn(M.clone().add(V3(0, back * 1.05, back * 0.85)), M.clone().add(V3(0, 0, 0.05)), 50, 'result: ' + what);
    log('GAME', { step: 'result_zoom', what, at: M.toArray().map(v => +v.toFixed(2)).join(','), span_m: +span.toFixed(2) });
    return true;
  }
  // v1.10.0 테이저건 (user "테이저건 세워서 상대 조준해서 쏘고 하얀줄기 같은거 삭제하고 작은 물체(전기충격)가 발사되도록 하라니까"):
  //   the gun is raised upright like a pistol (grip down, barrel level) in front of the shooter, aims at the target, recoils, and
  //   ONE small electric round flies out — a dark slug with a crackling blue tip, no wires — and bursts on the target
  //   (the opponent shivers + pain face; me: flash + shake). Group frame of the model (items.js): barrel +x, gun top −z.
  // v1.11.0 (user "테이저건 사용 시 물체 발사되는게 안보이고 왜 멈춰?"): v1.10.0 added two PointLights at the shot and removed them
  //   after — a change in the light count recompiles every lit material in the room, a long stall exactly while the round flew.
  //   Everything the shot uses is built once here and only moved / dimmed: the round (bigger, with a glowing trail), its light
  //   and the hit light (always in the scene, intensity 0 when idle), the muzzle spark and the burst sprites.
  const TFX = (() => {
    const round = new THREE.Group(); round.name = 'taser_round'; round.visible = false;
    const slug = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.034, 12).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1c1a18' }));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 12, 10), new THREE.MeshBasicMaterial({ color: '#d8f0ff', toneMapped: false })); tip.position.z = 0.02;
    const halo = glow('#6fb8ff', 0.1); halo.position.z = 0.02; round.add(slug, tip, halo);
    const trail = Array.from({ length: 7 }, (_, i) => { const g = glow(i % 2 ? '#9fd2ff' : '#5aa8ff', 0.05); g.visible = false; SC.add(g); return g; });
    const roundL = new THREE.PointLight('#8fcaff', 0, 0.9, 2), hitL = new THREE.PointLight('#9fd2ff', 0, 0.5, 2);
    roundL.name = 'taser_round_light'; hitL.name = 'taser_hit_light'; SC.add(round, roundL, hitL);
    const muzzle = glow('#bfe4ff', 0.12); muzzle.visible = false; SC.add(muzzle);
    const burst = Array.from({ length: 6 }, (_, i) => { const g = glow(i % 2 ? '#bfe4ff' : '#6fb8ff', 0.06); g.visible = false; SC.add(g); return g; });
    log('BUILD', { step: 'taser_fx', round: 'slug r=9mm + tip + halo', trail: trail.length, lights: 'round + hit, always in scene (intensity 0 idle — no shader recompile at the shot)' });
    return { round, halo, trail, roundL, hitL, muzzle, burst };
  })();
  async function taserShot(it, seat) {
    if (!it || it.gone) { await sleep(0.3); return; }
    const grp = it.meshes[0].parent, Qg0 = grp.getWorldQuaternion(new THREE.Quaternion()), S = grp.getWorldScale(V3(1, 1, 1)).x;
    const ctr0 = new THREE.Box3(); for (const o of it.meshes) ctr0.expandByObject(o);
    const car = carry(it.meshes, it.prop); it.busy = true;
    let eye = null;   // my eye (aim view) — outside try so finally can drop the focus
    try {
      const cLocal = ctr0.getCenter(V3(0, 0, 0)).sub(car.g.position);
      const target = seat === 0 ? (FACE ? FACE.group.getWorldPosition(V3(0, 0, 0)).add(V3(0, -0.04, 0.08)) : V3(0, 1.5, -0.95)) : V3(...(actors.seatEye || [0, 1.62, 1.7])).add(V3(0, -0.1, 0));   // v1.17.0 my seat eye (the camera may still be on its way back to the seat view)
      // me: the view turns to the opponent's face (aim view) and the gun is held in the lower right of it, like a pistol in a
      //   first-person shooter, so its side and muzzle read; opponent: held up in front of the face, aimed at my eye
      let hold;
      // v1.17.0 (user "테이저건은 일반 시점에서 쏘는걸로 해 상대가 테이저건 써도 일반 시점에서 하고"): no aim view — the camera stays in
      //   the normal seat view (itemScene counts the opponent's taser as a seat-view scene too); the gun is held in the lower right
      //   of that view, pointing at the face
      if (seat === 0) { const e0 = V3(...(actors.seatEye || [0, 1.62, 1.7])), f0 = V3(...(actors.seatTarget || [0, top, e0.z - 1.2])).sub(e0).normalize(), r0 = f0.clone().cross(V3(0, 1, 0)).normalize(), u0 = r0.clone().cross(f0);
        hold = e0.addScaledVector(f0, 0.62).addScaledVector(r0, 0.2).addScaledVector(u0, -0.12); }
      else hold = FACE ? FACE.group.getWorldPosition(V3(0, 0, 0)).add(V3(-0.22, -0.13, 0.55)) : V3(-0.22, 1.43, -0.5);   // beside the face, toward me
      const f = target.clone().sub(hold).normalize(), up = V3(0, 1, 0).sub(f.clone().multiplyScalar(f.y)).normalize();
      const Z = up.clone().negate(), Y = Z.clone().cross(f);
      const Qd = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f, Y, Z));
      const Qc = Qd.clone().multiply(Qg0.clone().invert());
      const at = hold.clone().sub(cLocal.clone().applyQuaternion(Qc));
      log('GAME', { step: 'taser_raise', seat: seat === 0 ? 'me' : 'opponent', hold: hold.toArray().map(v => +v.toFixed(2)).join(','), aim: target.toArray().map(v => +v.toFixed(2)).join(',') });
      await carTo(car, at.clone().add(V3(0, -0.12, 0.05)), 0.45, Qc); await carTo(car, at, 0.3);   // up, then settles on the aim
      await sleep(0.3);
      // fire: recoil kick + the round
      const muzzle = hold.clone().addScaledVector(f, 0.115 * S), kick = at.clone().addScaledVector(f, -0.03).add(V3(0, 0.012, 0));
      flash = Math.max(flash, seat === 0 ? 0.15 : 0.3);
      const { round, halo, trail, roundL, hitL, burst } = TFX;
      round.position.copy(muzzle); round.lookAt(target); round.visible = true;
      sfx?.play('taser_fire');
      TFX.muzzle.position.copy(muzzle); TFX.muzzle.visible = true; sleep(0.09).then(() => { TFX.muzzle.visible = false; });   // muzzle spark
      const dist = muzzle.distanceTo(target), dur = Math.max(0.45, dist * 0.2);   // v1.11.0 slower (≈0.6 s over the table) so the round reads
      log('GAME', { step: 'taser_shot', seat: seat === 0 ? 'me' : 'opponent', from: muzzle.toArray().map(v => +v.toFixed(2)).join(','), to: target.toArray().map(v => +v.toFixed(2)).join(','), round: 'electric slug', wires: 0, flight_s: +dur.toFixed(2), lights_added: 0 });
      const hist = [];
      await Promise.all([
        carTo(car, kick, 0.06).then(() => carTo(car, at, 0.18)),
        tween(dur, k => { round.position.lerpVectors(muzzle, target, k); round.position.y += Math.sin(k * Math.PI) * 0.02;
          halo.scale.setScalar(0.07 + Math.random() * 0.05); roundL.position.copy(round.position); roundL.intensity = 2 + Math.random() * 2;
          hist.unshift(round.position.clone()); hist.length = Math.min(hist.length, trail.length * 2);
          trail.forEach((g, i) => { const p = hist[i * 2]; g.visible = !!p; if (p) { g.position.copy(p); g.scale.setScalar(0.05 * (1 - i / trail.length)); } }); }, k => k),
      ]);
      round.visible = false; roundL.intensity = 0; for (const g of trail) g.visible = false;
      log('GAME', { step: 'taser_round_flown', seconds: +dur.toFixed(2), frames: hist.length });
      // hit: a crackling burst where it struck
      playShock(1 - seat, 'taser_hit');
      for (const g of burst) { g.position.copy(target); g.visible = true; }
      hitL.position.copy(target).addScaledVector(f, -0.15); hitL.intensity = 3;   // short range, in front of the target: lights the face, not the chair back
      if (seat === 0) { OP?.jolt?.(2.2); FACE?.setExpr({ pain: 0.85 }, 10); } else { flash = 0.7; shake = Math.max(shake, 0.9); }
      log('GAME', { step: 'taser_hit', target: seat === 0 ? 'opponent' : 'me', shiver_s: seat === 0 ? 2.2 : 1.6 });
      await tween(seat === 0 ? 1.2 : 0.9, k => { burst.forEach(g => { g.visible = Math.random() > 0.4 * (1 + k); g.position.copy(target).add(V3((Math.random() - 0.5) * 0.08, (Math.random() - 0.5) * 0.08, (Math.random() - 0.5) * 0.05)); g.scale.setScalar((0.05 + Math.random() * 0.09) * (1 - k * 0.8)); });   // v1.11.0 bigger crackle on the hit
        hitL.intensity = (1 - k) * (2 + Math.random() * 4); if (seat === 1) shake = Math.max(shake, 0.6 * (1 - k)); }, k => k);
      for (const g of burst) g.visible = false; hitL.intensity = 0;
      if (seat === 0) { await sleep(0.6); FACE?.setExpr({ pain: 0 }, 2); }
      if (eye) focusOff();
      await carTo(car, car.base, 0.6, new THREE.Quaternion());
    } finally { if (eye) focusOff(); car.release(); it.busy = false; }
  }
  // v1.8.0 돋보기 stand (user "돋보기는 사용하면 상대 물건 나무판 앞으로 돋보기를 세우고 시점도 같이 이동해서 선택 가능한거 하얀선
  //   나왔다 안나왔다로 표시해"): the magnifier stands on its handle on the felt in front of the watched board, lens facing the board
  function standTarget(car, at, faceDir, floorY = top) {   // v1.17.0 floorY (stands on the board surface too) + returns its size
    const rim = car.g.children.find(o => /_magnifier_rim$/.test(o.name)), hd = car.g.children.find(o => /_magnifier_handle$/.test(o.name));
    const c = (o) => new THREE.Box3().setFromObject(o).getCenter(V3(0, 0, 0));
    const q0 = car.g.quaternion.clone(), p0 = car.g.position.clone();
    let q = new THREE.Quaternion();
    if (rim && hd) { car.g.quaternion.identity(); car.g.updateMatrixWorld(true);
      const h = c(hd).sub(c(rim)); h.y = 0; h.normalize();
      const tilt = new THREE.Quaternion().setFromUnitVectors(h, V3(0, -1, 0)), n = V3(0, 1, 0).applyQuaternion(tilt); n.y = 0; n.normalize();
      q = new THREE.Quaternion().setFromUnitVectors(n, faceDir.clone().normalize()).multiply(tilt); }
    car.g.quaternion.copy(q); car.g.position.copy(at); car.g.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(car.g), ctr = bb.getCenter(V3(0, 0, 0));
    const p = at.clone().add(V3(at.x - ctr.x, floorY + 0.001 - bb.min.y, at.z - ctr.z)), size = bb.getSize(V3(0, 0, 0));
    car.g.quaternion.copy(q0); car.g.position.copy(p0); car.g.updateMatrixWorld(true);
    return [p, q, size];
  }
  // v1.11.0 (user "돋보기는 사용 시 그자리에도 있어야 해"): the magnifier stays in its own place (yellow in-use outline); only the
  //   view goes over the opponent's board while choosing, the places that can be chosen get the blue outline
  async function magnifyStart() {
    const it = itemOf(0, 'magnify'); if (!it) return;
    // v1.17.0 (user "물건 선택할 때 시점 이동되지 말고"): the view stays where it is while I choose (was a move to the opponent board)
    log('GAME', { step: 'magnifier_view', seat: 'me', item_moves: false, view: 'unchanged (no camera move)' });
  }
  async function magnifyCancel() { focusOff(); }
  // v1.14.0 the magnifier (of either seat) stands on the felt in front of the watched object on `board` (the other seat's board),
  //   lens toward it, until its in-use time ends (sinkUsed sinks the stand; release puts the meshes back for the next match)
  async function magnifierStand(it, board, spot) {
    if (!it || it.gone) return;
    const c = cellAt(board, spot), car = it.stand || carry(it.meshes, it.prop); it.stand = car; it.busy = true;
    // v1.17.0 (user "딱 선택한 물건 앞에 돋보기 있어야해"): centred on the chosen OBJECT (its box), right against its front (the side
    //   facing the watcher), standing on the board's surface — was the cell centre x at the board's outer edge
    const bb = boardBox(board), toward = board === 1 ? 1 : -1, faceDir = V3(0, 0, -toward);
    const ob = c && c.meshes.length ? boxOf(c.meshes) : null;
    const x = ob ? (ob.min.x + ob.max.x) / 2 : c ? c.hit.getWorldPosition(V3(0, 0, 0)).x : (bb.min.x + bb.max.x) / 2;
    const front = ob ? (toward > 0 ? ob.max.z : ob.min.z) : (toward > 0 ? bb.max.z : bb.min.z);
    const onBoard = front + toward * 0.03 > bb.min.z && front + toward * 0.03 < bb.max.z, floorY = onBoard ? bb.max.y : top;
    let [p, q, sz] = standTarget(car, V3(x, top, front), faceDir, floorY);
    const z = front + toward * (sz.z / 2 + 0.012); [p, q] = standTarget(car, V3(x, top, z), faceDir, floorY);
    if (it.ghost) it.ghost.visible = true;
    await carTo(car, car.g.position.clone().add(V3(0, 0.12, 0)), 0.25, q); await hopTo(car, p, 0.6, clearHop(car, car.g.position, p)); it.busy = false;   // up, over to the object, set down
    log('GAME', { step: 'magnifier_watch', seat: it.seat === 0 ? 'me' : 'opponent', spot: SN(spot), stand_x: +x.toFixed(3), stand_z: +z.toFixed(3), object_front_z: +front.toFixed(3), object_x: ob ? `${ob.min.x.toFixed(3)}..${ob.max.x.toFixed(3)}` : '-', floor_y: +floorY.toFixed(3), place: 'picture shown', view: 'unchanged' });
  }
  // Only the remotely selected objects travel through the board. Each opening stays in its own cell.
  let remoteMove = [];
  function finishRemoteMove() {
    for (const { mesh, rest, shown } of remoteMove) {
      mesh.position.y = rest;
      mesh.visible = shown;
    }
    remoteMove = [];
    for (const c of cells) if (c.remoteHole) c.remoteHole.visible = false;
  }
  async function lowerSelectedObjects(seat, spots = [], onDown) {
    const selected = cells.filter(c => c.seat === seat && !c.gone && spots.includes(c.spot));
    if (!selected.length) return;
    liftDrop(entry => selected.includes(entry.th));
    remoteMove = selected.flatMap(c => {
      if (!c.remoteHole) {
        const [width, , depth] = c.slot.size;
        c.remoteHole = new THREE.Mesh(
          new THREE.PlaneGeometry(width - 0.023, depth - 0.023),
          new THREE.MeshBasicMaterial({ color: '#120d09', toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1 }),
        );
        c.remoteHole.name = c.slot.id + '_remote_opening';
        c.remoteHole.position.copy(c.markMesh.position);
        c.remoteHole.position.y -= 0.001;
        c.remoteHole.rotation.x = -Math.PI / 2;
        table.add(c.remoteHole);
      }
      c.remoteHole.visible = true;
      const props = c.meshes.map(mesh => ({
        mesh, cell: c, rest: mesh.position.y,
        shown: mesh.visible,
      }));
      return [...props, { mesh: c.markMesh, cell: c, rest: c.markMesh.position.y, shown: c.markMesh.visible }];

    });
    const bounds = new THREE.Box3();
    let distance = 0.12;
    for (const { mesh, rest } of remoteMove) {
      bounds.setFromObject(mesh);
      if (!bounds.isEmpty()) distance = Math.max(distance, bounds.max.y + rest - mesh.position.y - top + 0.035);
    }
    const place = fraction => {
      for (const { mesh, rest } of remoteMove) mesh.position.y = rest - distance * fraction;
    };
    log('진행', { 대상: seat === 0 ? '나' : '상대', 상태: '리모컨 물건 하강', 물건: selected.map(c => SN(c.spot)).join(', ') });
    try {
      await tween(0.6, place);
      onDown?.();
      await sleep(0.45);
      await tween(0.6, k => place(1 - k));
    } finally {
      finishRemoteMove();
    }
    log('진행', { 대상: seat === 0 ? '나' : '상대', 상태: '리모컨 물건 복귀', 물건: selected.map(c => SN(c.spot)).join(', ') });
  }
  // the opponent's own item use (v1.5.0): its nearer hand really grabs the thing (grip data), lifts and turns it, then puts it back.
  // Things out of its reach slide to its hand like mine.
  async function oppTool(it) {
    if (!it) return;
    const car = carry(it.meshes, it.prop), side = sideOf(1, car.base.x);
    if (!OP) { await carTo(car, car.base.clone().add(V3(0, 0.1, 0.06)), 0.45); return { car, side, async done() { await carTo(car, car.base, 0.4); car.release(); } }; }
    await grab(OP, side, car, 'opp');
    const o = car.pickOrient, lift = OP.arms[side].target.clone().add(V3(0, 0.16, 0.12));
    await Promise.all([oppHandTo(side, lift, 0.4), setHand(OP, side, { orient: { ...o, pitch: o.pitch + 20 } }, 0.4)]);
    return { car, side, async done() { await release(OP, side, car, it.stuck); } };
  }
  // ---- my item scenes ----
  async function myItem(it, run) {
    if (!it || it.gone || !HA) { await sleep(0.3); return; }   // no hands model → the effect only (callers finish onDown/onStick)
    const car = carry(it.meshes, it.prop), side = sideOf(0, car.base.x);
    it.busy = true;
    try {
      await pickUp(side, car);
      await run(car, side);
      await putBack(side, car, it.stuck);
    } finally { it.busy = false; }
  }
  /** hold up in front of me: hand to SHOW (+ offset) with an orientation change on top of the grip one */
  const showHeld = (car, side, add = {}, off = V3(0, 0, 0), dur = 0.5) => { const o = car.pickOrient;
    return Promise.all([handTo(side, SHOW[side].clone().add(off), dur), setHand(HA, side, { orient: { roll: o.roll + (add.roll || 0), pitch: o.pitch + (add.pitch || 0), yaw: o.yaw + (add.yaw || 0) } }, dur)]); };
  // v1.17.0 the sticker is lifted the moment it is clicked and stays up in front of me while I choose the cell
  let stickerHeld = null, stickerShown = false;
  function stickerHold() {
    const it = itemOf(0, 'sticker'); if (!it || it.gone || !HA || stickerHeld) return;
    stickerHeld = (async () => { const car = carry(it.meshes, it.prop), side = sideOf(0, car.base.x); it.busy = true;
      await pickUp(side, car); await showHeld(car, side, { pitch: 20 });
      log('GAME', { step: 'sticker_hold', side, state: 'held up in front of me', next: 'choose a cell on my board' }); return { car, side }; })();
  }
  async function stickerDrop(why) {
    const p = stickerHeld; stickerHeld = null; if (!p) return; const h = await p, it = itemOf(0, 'sticker');
    try { if (h?.car.held) await putBack(h.side, h.car, false); else h?.car.release(); } finally { if (it) it.busy = false; }
    log('GAME', { step: 'sticker_put_back', why });
  }
  let stickerBacking = null;
  function clearStickerBacking() {
    if (!stickerBacking) return;
    stickerBacking.removeFromParent();
    stickerBacking.geometry.dispose();
    stickerBacking.material.dispose();
    stickerBacking = null;
  }
  async function peelSticker(car, side) {
    const width = 0.073, radius = 0.023;
    const geometry = new THREE.PlaneGeometry(width, 0.055, 24, 1);
    geometry.rotateX(-Math.PI / 2);
    const sheet = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
      color: '#f1e7cc', roughness: 0.8, side: THREE.DoubleSide, transparent: true,
    }));
    sheet.name = 'sticker_backing';
    sheet.position.y = car.h + 0.002;
    car.g.add(sheet);
    stickerBacking = sheet;
    const target = car.top();
    const from = cam.getWorldPosition(V3(0, 0, 0)).sub(target);
    from.y = 0;
    from.normalize().multiplyScalar(0.34);
    focusOn(target.clone().add(from).add(V3(0, 0.30, 0)), target, 38, 'sticker peel');
    try {
      await sleep(0.35);
      S('sticker');
      const pos = geometry.attributes.position, flat = pos.clone();
      await Promise.all([press(side, 1), tween(0.75, k => {
        const edge = width * (0.48 - 0.98 * k);
        for (let i = 0; i < pos.count; i++) {
          const x = flat.getX(i), curl = Math.max(0, x - edge) / radius;
          pos.setXY(i, x <= edge ? x : edge + Math.sin(curl) * radius, (1 - Math.cos(curl)) * radius);
        }
        pos.needsUpdate = true;
        geometry.computeVertexNormals();
      })]);
      await tween(0.3, k => {
        sheet.position.x = -0.07 * k;
        sheet.position.y = car.h + 0.002 + 0.10 * k;
        sheet.material.opacity = 1 - k;
      });
    } finally {
      clearStickerBacking();
      focusOff();
    }
  }
  async function takeOneShot(device) {
    if (!device || device.taken) return;
    let side;
    if (HA) {
      const car = carry(device.meshes, device.prop);
      side = sideOf(0, car.base.x);
      await pickUp(side, car);
      const pocket = HA.rest[side].clone().add(V3(side === 'L' ? -0.13 : 0.13, -0.08, 0.13));
      await handTo(side, pocket, 0.45);
      car.release();
    }
    if (mode === 'oneshot' || device.spent) {
      device.taken = true;
      for (const mesh of device.meshes) mesh.visible = false;
    }
    if (side) await handHome(side, 0.25);
  }
  function returnOneShot() {
    const device = itemOf(0, 'oneshot');
    if (!device || device.spent) return;
    device.taken = false;
    for (const mesh of device.meshes) mesh.visible = true;
  }
  let ownAlarmPresentation = false;
  // v1.14.0 my own scenes always play in my normal view (the opponent-turn view steps aside while one runs)
  let myScene = 0;
  // v1.18.0 (user "돋보기는 사용하면 시점 전환하지마"): the magnifier scene no longer forces the seat view — the view stays where it is
  //   (whole table on my turn, the opponent half on its turn) while the magnifier walks to its place
  async function itemScene(skill, seat, ev) { const sv = (seat === 0 && skill !== 'magnify' && skill !== 'attention') || skill === 'bluff_limit'; if (skill === 'magnify') log('CAMERA', { step: 'magnifier_view', seat: seat === 0 ? 'me' : 'opponent', view: 'kept (' + (flow || '-') + ')', why: 'no view switch for the magnifier' }); if (sv) myScene++; try { return await itemSceneRun(skill, seat, ev); } finally { if (sv) myScene--; } }   // v1.17.0 the opponent's taser too (normal view)
  async function objectScene(seat, spot, keepView = false) {
    const ownView = seat === 0 && !keepView;
    if (ownView) myScene++;
    try { return await objectSceneRun(seat, spot, keepView); }
    finally { if (ownView) myScene--; }
  }
  async function itemSceneRun(skill, seat, ev) {
    const it = itemOf(seat, skill === 'attention_item' ? 'attention' : skill);
    if (seat === 1) return skill === 'sticker' ? undefined : oppScene(skill, it, ev);
    log('GAME', { step: 'item_scene', seat: 'me', item: it?.prop || skill, hands: !!HA });
    switch (skill) {
      case 'block': return myItem(it, async (car, side) => {   // v1.8.0 전파차단기: the button is pressed, its red lamps turn green (no wave)
        await showHeld(car, side, { pitch: 15 }); await press(side); S('device'); setBlocker(it, true); await sleep(0.55); });
      case 'bluff_limit': return taserShot(it, 0);   // v1.10.0 raised like a pistol, one electric round, no wires
      case 'swap': log('GAME', { step: 'short_circuiter', seat: 'me', motion: 'none (stays in its place)' }); await sleep(0.15); return;   // v1.11.0 user "합선기는 그자리에 그냥 있으면 돼 동작하는 연출하지말고"
      case 'magnify': {   // v1.14.0 the v1.8.0 stand again: the magnifier moves to stand in front of the chosen object; its place shows a picture
        focusOff(); if (!it) return;
        await magnifierStand(it, 1, ev.spot); return;
      }
      case 'reset': {
        if (!it || it.gone || !HA) return lowerSelectedObjects(0, ev.chosen, ev.onDown);
        return myItem(it, async (car, side) => {
          await showHeld(car, side, { roll: 20, pitch: 35 }, V3(0, 0.05, -0.05));
          await press(side, 2); S('device'); blink(car.top(), '#ff4a3a', 2, 0.05);
          await lowerSelectedObjects(0, ev.chosen, ev.onDown);
        });
      }
      case 'sticker': {
        const held = stickerHeld && await stickerHeld;
        stickerHeld = null;
        if (held?.car.held) {
          try {
            await peelSticker(held.car, held.side);
            await putBack(held.side, held.car, false);
          } finally { it.busy = false; }
          return;
        }
        return myItem(it, async (car, side) => {
          await showHeld(car, side, { pitch: 20 });
          await peelSticker(car, side);
        });
      }
      case 'attention':   // v1.11.0 경보 스위치 (user "사용하면 들어서 버튼 누르고"): lifted, the thumb presses the button twice, red blinks, put back
        return myItem(it, async (car, side) => { await showHeld(car, side, { pitch: 20 }); await press(side, 2); ev.onPress?.(); await blink(car.top(), '#ff3020', 4, 0.1); });
      case 'detector': {   // 거짓말탐지기: my open hand pushes it across to the opponent, its hand rests on the plate, the result shows
        if (!it) return;
        const car = carry(it.meshes, it.prop), side = sideOf(0, car.base.x), oside = 'R';
        const r0 = car.g.quaternion.clone(), turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0)).multiply(r0);
        const dst = OP ? OP.rest[oside].clone().add(V3(0.05, 0, 0.3)) : V3(-0.3, 0, -0.9); dst.y = car.base.y;
        if (HA) {   // palm behind it (my side), then a push as far as my arm goes
          const back = car.g.position.clone().add(V3(0, car.h * 0.6, car.h * 0.5 + 0.06));
          await Promise.all([gripTo(HA, side, back, { pitch: 25 }, 0.45), setHand(HA, side, { pose: 'open' }, 0.3)]);
          const push = car.g.position.clone().lerp(dst, 0.25); const d = push.clone().sub(car.g.position);
          await Promise.all([carTo(car, push, 0.35), handTo(side, HA.arms[side].target.clone().add(d), 0.35)]);
          handHome(side, 0.5);
        }
        await carTo(car, dst, 0.8, turn);
        if (OP) { const plate = car.top(); await Promise.all([gripTo(OP, oside, plate.clone().add(V3(0, 0.02, 0)), {}, 0.55), setHand(OP, oside, { pose: 'open' }, 0.3)]); }
        // v1.8.0 (user "불들어 오는 부분 … 초록색이면 속임수 사용안함, 빨간색이면 사용함 … 시점 거짓말 탐지기로 이동해서 결과 확인 후 제자리로"):
        //   the lamp lights, the view goes to the polygraph, holds, comes back
        S('detector_scan');
        await sleep(0.4); setLamp(it, ev.cheated ? 'red' : 'green'); S('device');
        { const L = (it.lamp || car.g).getWorldPosition(V3(0, 0, 0)); focusOn(L.clone().add(V3(0.12, 0.32, 0.5)), L, 40, 'polygraph result'); }
        await sleep(2.2); focusOff();
        if (OP) await oppHome(oside, 0.5);
        await carTo(car, car.base, 0.9, r0); car.release(); return;
      }
      case 'expose': {   // 탐지기: one hand holds the detector, the other lifts the chosen object in the middle; result on the detector
        const c = cellAt(1, ev.spot); if (!it) return;
        const anchor = c && c.meshes.length ? (() => { const bb = boxOf(c.meshes); return bb.getCenter(V3(0, 0, 0)).setY(bb.max.y + 0.08); })() : null;   // v1.16.0 word above the checked object
        const obj = c && c.meshes.length ? carry(c.meshes, c.slot.prop) : null;
        await myItem(it, async (car, side) => {
          const other = side === 'L' ? 'R' : 'L', mid = V3(-0.02, 1.1, 0.74);
          if (obj && HA) {
            await grab(HA, other, obj, 'me');
            await Promise.all([handTo(other, mid.clone().add(V3(other === 'R' ? 0.12 : -0.12, 0, 0.05)), 0.55), handTo(side, mid.clone().add(V3(side === 'R' ? 0.16 : -0.16, 0.08, 0.12)), 0.55)]);
          } else await handTo(side, mid.clone().add(V3(-0.12, 0, 0.05)), 0.55);
          S('detector_scan');
          const t = HA.arms[side].target.clone(); await tween(0.7, k => { HA.arms[side].target.copy(t).add(V3(Math.sin(k * Math.PI * 3) * 0.04, 0, -Math.sin(k * Math.PI) * 0.03)); });
          if (ev.stuck) await sleep(1.4); else await detectorGlow(it, ev.hit, 1.4, anchor);   // v1.14.0 the rod shows the result (was a 「탐지!」/「없음」 label)
          if (obj && obj.held) await release(HA, other, obj);
        });
        rodWordsRefit('my detector back in place'); return;
      }
    }
  }
  // v1.12.0 (user "상대는 아이템 사용시 그쪽 방향 쳐다보기"): the face turns toward the item first, back to me after the scene
  //   (not for 합선기 — its use stays hidden from me; the taser turns back to me before it aims)
  async function oppScene(skill, it, ev) {
    const look = FACE && it && !it.gone && skill !== 'swap';
    if (look) { const p = boxOf(it.meshes).getCenter(V3(0, 0, 0)); FACE.lookAt(p); log('GAME', { step: 'opp_look_item', item: it.prop, at: p.toArray().map(v => +v.toFixed(2)).join(',') }); await sleep(0.45); if (skill === 'bluff_limit') FACE.lookFront(); }
    try { return await oppSceneRun(skill, it, ev); } finally { if (look) FACE.lookFront(); }
  }
  async function oppSceneRun(skill, it, ev) {
    log('GAME', { step: 'item_scene', seat: 'opponent', item: it?.prop || skill });
    if (skill === 'detector') {   // the opponent's polygraph comes to MY hand; my open hand rests on its plate
      if (!it) return; const car = carry(it.meshes, it.prop), side = 'R', r0 = car.g.quaternion.clone();
      const dst = HA ? HA.rest[side].clone().add(V3(-0.02, 0, -0.26)) : V3(0.25, 0, 0.9); dst.y = car.base.y;
      await carTo(car, dst, 1.0, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0)).multiply(r0));
      if (HA) await Promise.all([gripTo(HA, side, car.top().add(V3(0, 0.02, 0)), {}, 0.5), setHand(HA, side, { pose: 'open' }, 0.3)]);
      S('detector_scan');
      await sleep(0.4); setLamp(it, ev.cheated ? 'red' : 'green'); S('device'); await sleep(1.3);
      if (HA) await handHome(side, 0.45);
      await carTo(car, car.base, 0.9, r0); car.release(); return;
    }
    if (skill === 'magnify' && it) { await magnifierStand(it, 0, ev.spot); return; }   // v1.14.0 stands in front of my watched object
    if (skill === 'bluff_limit') return taserShot(it, 1);   // v1.10.0 the opponent raises its taser and fires one round at me
    if (skill === 'swap') { await sleep(0.2); return; }   // v1.8.0 합선기: the opponent's activation is not shown to me (no scene, no ACTIVE)
    const t = await oppTool(it);
    if (skill === 'block' && t) { await press(t.side, 1, OP); S('device'); setBlocker(it, true); await sleep(0.4); }
    else if (skill === 'swap' && t) { await press(t.side, 1, OP); await sparks(t.car.top(), 0.45); }
    else if (skill === 'attention' && t) { await press(t.side, 2, OP); ev.onPress?.(); await blink(t.car.top(), '#ff3020', 4, 0.12); }
    else if (skill === 'reset') { if (t) { await press(t.side, 2, OP); S('device'); } await lowerSelectedObjects(1, ev.chosen, ev.onDown); }
    else if (skill === 'expose' && t) {   // v1.22.0 (user "상대 탐지기 사용하는 거 내가 하는거랑 똑같이 하도록 해"): like mine — one hand holds
      //   the detector, the other picks the checked object up to the middle, the detector sweeps over it, the result word above it
      const c = cellAt(0, ev.spot), obj = c && c.meshes.length ? carry(c.meshes, c.slot.prop) : null;
      const anchor = c && c.meshes.length ? (() => { const bb = boxOf(c.meshes); return bb.getCenter(V3(0, 0, 0)).setY(bb.max.y + 0.08); })() : null;
      const other = t.side === 'L' ? 'R' : 'L', mid = V3(0.02, 1.1, -0.74), off = (sd) => (OP && OP.arms[sd].target.x < 0 ? -1 : 1);
      if (obj && OP) {
        await grab(OP, other, obj, 'opp');
        await Promise.all([oppHandTo(other, mid.clone().add(V3(0.12 * off(other), 0, -0.05)), 0.55), oppHandTo(t.side, mid.clone().add(V3(0.16 * off(t.side), 0.08, -0.12)), 0.55)]);
        S('detector_scan');
        const t0 = OP.arms[t.side].target.clone(); await tween(0.7, k => { OP.arms[t.side].target.copy(t0).add(V3(Math.sin(k * Math.PI * 3) * 0.04, 0, Math.sin(k * Math.PI) * 0.03)); });
      } else {
        if (obj) await carTo(obj, obj.base.clone().add(V3(0, 0.14, -0.12)), 0.5);
        S('detector_scan');
        await sleep(0.4);
      }
      log('GAME', { step: 'opp_expose_scene', look: 'same as mine (v1.22): object lifted to the middle, detector sweeps, word above it', spot: SN(ev.spot) });
      if (ev.stuck) await sleep(1.4); else await detectorGlow(it, ev.hit, 1.4, anchor);
      if (obj && OP && obj.held) await release(OP, other, obj); else if (obj) { await carTo(obj, obj.base, 0.4, new THREE.Quaternion()); obj.release(); } }
    else await sleep(0.3);
    if (t) await t.done();
    if (skill === 'expose') rodWordsRefit('opponent detector back in place');   // v1.19.0
  }
  // ---- board objects: 딴짓 / 속임수 (same motion; the peek follows for a real cheat) ----
  // v1.12.0 (user 2026-12-07 "술잔: 얼굴 살짝 들어올리며 마시는 느낌으로 / 술병: 술잔에 따르는 행동 / 라이터: 얼굴쪽으로 가져가서 불피우고
  //   연기나는 연출 / 담배갑: 담배갑에서 담배 꺼내는 연출 / 수첩: 수첩 넘겨서 보기 / 시계: 들어서 그냥 보기"): the hands are not drawn
  //   (v1.7.0), so the thing itself moves along a path made for whoever uses it — me: in front of my eye (the view tilts up a little
  //   for the sip), the opponent: in front of its face (it looks at the thing, lifts its chin to drink). Same scene for both seats,
  //   the thing always ends on its exact spot (carrier release). Effects are built once (no light is added — no shader recompile).
  const MY_EYE = actors.seatEye ? V3(...actors.seatEye) : V3(0, 2.18, 1.97);
  const OBJ_MOTION = { glass: 'to the mouth, tipped, chin up', bottle: 'pours into the glass', lighter: 'to the face, flame, smoke',
    cigarette_pack: 'a cigarette slides out', notebook: 'opened, pages turned', clock: 'lifted and looked at' };
  function viewerOf(seat) {
    if (seat === 0) { const E = MY_EYE.clone(); return { E, toward: V3(0, 0, 1), mouth: E.clone().add(V3(0.02, -0.24, -0.36)), front: E.clone().add(V3(0, -0.42, -0.62)), sip: E.clone().add(V3(0.06, -0.36, -0.36)) }; }   // sip: the glass rises along the bottom edge of my view
    const F = FACE ? FACE.group.getWorldPosition(V3(0, 0, 0)) : V3(0, 1.56, -1.05);   // the face is ~0.74 m tall: mouth ≈ 0.17 below its centre
    const mouth = F.clone().add(V3(0, -0.17, 0.4));
    return { E: F, toward: V3(0, 0, -1), mouth, front: F.clone().add(V3(0, -0.33, 0.55)), sip: mouth.clone().add(V3(0, -0.1, 0.07)) };
  }
  /** rotation that tips a thing's up axis toward `dir` (horizontal) by `deg` */
  const tiltQ = (dir, deg) => new THREE.Quaternion().setFromAxisAngle(UP.clone().cross(dir).normalize(), THREE.MathUtils.degToRad(deg));
  const boxOf = (ms) => { const b = new THREE.Box3(); for (const o of ms) if (o.visible) b.expandByObject(o); return b; };
  const PFX = (() => {
    const flame = glow('#ff9a2a', 0.06), core = glow('#fff3c8', 0.024); flame.visible = core.visible = false; SC.add(flame, core);
    const sc = document.createElement('canvas'); sc.width = sc.height = 64; const x = sc.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, 'rgba(225,221,214,0.95)'); gr.addColorStop(0.5, 'rgba(190,186,180,0.45)'); gr.addColorStop(1, 'rgba(160,156,150,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const st = new THREE.CanvasTexture(sc);
    const smoke = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.renderOrder = 5; SC.add(s); return s; });
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.0034, 0.0046, 1, 10, 1, true), new THREE.MeshStandardMaterial({ color: '#e8a050', emissive: '#6a3208', roughness: 0.1, transparent: true, opacity: 0.85, depthWrite: false, name: 'pour_stream' }));
    stream.name = 'pour_stream'; stream.visible = false; SC.add(stream);
    const cig = new THREE.Group(); cig.name = 'cigarette';
    const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.058, 12).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.8, name: 'cigarette_paper' }));
    const cf = new THREE.Mesh(new THREE.CylinderGeometry(0.0043, 0.0043, 0.022, 12).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#d0843a', roughness: 0.75, name: 'cigarette_filter' }));
    cp.position.z = 0.011; cf.position.z = -0.029; cig.add(cp, cf); cig.visible = false; SC.add(cig);   // filter end = local −z
    const pc = document.createElement('canvas'); pc.width = 128; pc.height = 192; const px = pc.getContext('2d');
    px.fillStyle = '#f6efdc'; px.fillRect(0, 0, 128, 192); px.strokeStyle = 'rgba(70,90,140,0.55)'; px.lineWidth = 1.5;
    for (let y = 26; y < 192; y += 12) { px.beginPath(); px.moveTo(8, y); px.lineTo(120, y); px.stroke(); }
    px.strokeStyle = 'rgba(30,30,40,0.7)'; px.lineWidth = 1.2; for (let y = 38; y < 150; y += 24) { px.beginPath(); px.moveTo(14, y); px.bezierCurveTo(40, y - 6, 70, y + 5, 30 + (y % 50) * 1.6, y - 2); px.stroke(); }   // scribbles
    const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace;
    const pageMat = new THREE.MeshStandardMaterial({ map: pt, roughness: 0.9, side: THREE.DoubleSide, name: 'notebook_page' });
    log('BUILD', { step: 'object_fx', flame: 'glow sprites', smoke: smoke.length, stream: 'amber tube', cigarette: 'paper + filter', pages: 'ruled canvas', lights_added: 0 });
    return { flame, core, smoke, stream, cig, pageMat };
  })();
  async function smokePuff(at, sec = 1.9, n = 9, o = {}) {   // o: { size (×), drift (world x per unit rise), tint }
    const list = PFX.smoke.slice(0, n), t0 = now, sz = o.size || 1, dr = o.drift || 0;
    for (const s of list) s.material.color.set(o.tint || '#ffffff');
    list.forEach((s, i) => { s.userData.d = i * 0.12; s.userData.dx = (Math.random() - 0.5) * 0.07; s.userData.dz = (Math.random() - 0.5) * 0.07; });
    await tween(sec, () => { const t = now - t0; for (const s of list) { const a = (t - s.userData.d) / (sec - 0.9); if (a < 0 || a > 1) { s.visible = false; continue; }
      s.visible = true; s.position.copy(at).add(V3(s.userData.dx * a * 2 + dr * a * 0.26, a * 0.26 * sz, s.userData.dz * a * 2)); s.scale.setScalar((0.035 + a * 0.16) * sz); s.material.opacity = 0.6 * Math.sin(a * Math.PI); } }, k => k);
    for (const s of list) s.visible = false;
  }
  async function objectSceneRun(seat, spot, keepView) {
    const c = cellAt(seat, spot); if (!c || !c.meshes.length || c.gone) return;
    const prop = c.slot.prop, opp = seat === 1, V = viewerOf(seat), car = carry(c.meshes, prop), base = car.base.clone(), q0 = new THREE.Quaternion();
    const up = (h) => base.clone().add(V3(0, h, 0)), extra = [];
    log('GAME', { step: 'object_scene', seat: opp ? 'opponent' : 'me', object: prop, spot: SN(spot), motion: OBJ_MOTION[prop] || 'lifted' });
    if (opp) FACE?.lookAt(car.top());
    try {
      await carTo(car, up(0.05), 0.2);
      switch (prop) {
        case 'glass': {   // to the mouth, the rim tips toward the drinker; I look up a little, the opponent lifts its chin
          const p = V.sip.clone();
          if (opp) FACE?.lookAt(p);
          await carTo(car, p, 0.55);
          if (opp) FACE?.look(0, -0.32); else if (!keepView) focusOn(MY_EYE, MY_EYE.clone().add(V3(0, -0.55, -2.4)), 76, 'a sip: the view tilts up a little');
          await carTo(car, p.clone().add(V3(0, 0.05, 0)).addScaledVector(V.toward, 0.03), 0.45, tiltQ(V.toward, opp ? 62 : 72));
          S('drink');
          await sleep(0.6);
          await carTo(car, p, 0.4, q0);
          if (opp) FACE?.lookFront(); else if (!keepView) focusOff();
          log('GAME', { step: 'object_glass', seat: opp ? 'opponent' : 'me', tip_deg: 62, view: opp ? 'chin up 0.32 rad' : 'my view tilts up' });
          break;
        }
        case 'bottle': {   // to the side of its own board's glass, the cork comes off, tipped over the rim, an amber stream into the glass
          const gc = cellAt(seat, spotProps.indexOf('glass'));
          const gb = gc && !gc.gone && gc.meshes.length ? boxOf(gc.meshes) : null;
          if (!gb || gb.isEmpty()) { await carTo(car, V.front, 0.5); for (let i = 0; i < 3; i++) await carTo(car, V.front.clone().add(V3(0.015 * (i % 2 ? 1 : -1), 0, 0)), 0.1); log('GAME', { step: 'object_bottle', pour: 'no glass on the board — shaken' }); break; }
          const g0 = gb.getCenter(V3(0, 0, 0)), rim = V3(g0.x, gb.max.y, g0.z), d = rim.clone().sub(base).setY(0).normalize();
          const q = tiltQ(d, 112), neck = rim.clone().add(V3(0, 0.06, 0)).addScaledVector(d, -0.012);
          const pivot = neck.clone().sub(V3(0, car.h, 0).applyQuaternion(q));
          const cap = car.g.children.find(o => /_bottle_cap$/.test(o.name));
          if (opp) FACE?.lookAt(rim);
          await carTo(car, rim.clone().addScaledVector(d, -0.14).setY(gb.max.y + 0.03), 0.5);
          if (cap) { cap.userData.vis = cap.visible; cap.visible = false; }
          await carTo(car, pivot, 0.6, q);
          const st = PFX.stream, lvl = V3(rim.x, gb.min.y + 0.03, rim.z), t0 = now;
          st.visible = true; const pour = S('pour');
          await tween(1.0, () => { const tip = pivot.clone().add(V3(0, car.h, 0).applyQuaternion(car.g.quaternion)), L = Math.max(0.02, tip.y - lvl.y);
            st.position.set((tip.x + lvl.x) / 2, (tip.y + lvl.y) / 2, (tip.z + lvl.z) / 2); st.scale.set(1 + Math.sin((now - t0) * 40) * 0.15, L, 1); }, k => k);
          st.visible = false; pour?.stop();
          await carTo(car, rim.clone().addScaledVector(d, -0.14).setY(gb.max.y + 0.03), 0.5, q0);
          if (cap) cap.visible = cap.userData.vis !== false;
          log('GAME', { step: 'object_bottle', seat: opp ? 'opponent' : 'me', pour: 'into the glass', tip_deg: 112, stream_s: 1.0 });
          break;
        }
        case 'lighter': {   // to the face, the wheel is struck (a hop), a flame, then smoke drifts up from the mouth
          const p = opp ? V.mouth.clone().addScaledVector(V.toward, -0.09).add(V3(-0.03, -car.h * 0.85, 0)) : MY_EYE.clone().add(V3(0.08, -0.2 - car.h, -0.3));   // me: just under my view, the flame at the bottom of it
          if (opp) FACE?.lookAt(V.mouth.clone().add(V3(0, -0.05, 0)));
          await carTo(car, p, 0.6);
          await carTo(car, p.clone().add(V3(0, -0.012, 0)), 0.07); await carTo(car, p, 0.07);
          const fl = PFX.flame, co = PFX.core; fl.visible = co.visible = true; const t0 = now;
          await tween(1.0, () => { const top = car.top().add(V3(0, 0.02, 0)), w = 1 + Math.sin((now - t0) * 31) * 0.12 + Math.sin((now - t0) * 17) * 0.08;
            fl.position.copy(top).add(V3(0, 0.012, 0)); fl.scale.set(0.045 * w, 0.075 * w, 1); co.position.copy(top); co.scale.setScalar(0.022 * w); }, k => k);
          fl.visible = co.visible = false;
          const puff = opp ? smokePuff(V.mouth.clone().addScaledVector(V.toward, -0.06), 2.2, 9, { size: 1.9, drift: 0.9, tint: '#8f8a84' })   // grey on the white face would vanish: bigger, darker, drifting to the side
            : smokePuff(MY_EYE.clone().add(V3(0.03, -0.24, -0.3)));
          await carTo(car, up(0.05), 0.6); await puff;
          log('GAME', { step: 'object_lighter', seat: opp ? 'opponent' : 'me', flame_s: 1.0, smoke_puffs: 9 });
          break;
        }
        case 'cigarette_pack': {   // v1.14.0 (user "담뱃값은 담배를 꺼내서 몸에 넣는걸로 해"): a cigarette slides out of the top, is taken out,
          //   goes to the mouth and into the body (it shrinks away into the mouth) — the pack goes back with one less in it
          const cig = PFX.cig, away = V.toward.clone().negate(), mid = V3(0, car.h / 2, 0);
          car.g.add(cig); cig.position.copy(mid); cig.quaternion.setFromUnitVectors(V3(0, 0, -1), away); cig.scale.setScalar(1); cig.visible = true; extra.push(cig);
          const p = V.front.clone().add(V3(opp ? 0.04 : -0.05, 0, 0));
          if (opp) FACE?.lookAt(p);
          await carTo(car, p, 0.55, tiltQ(V.toward, 78));
          await tween(0.45, k => cig.position.copy(mid).addScaledVector(away, 0.06 * k));
          await tween(0.35, k => cig.position.copy(mid).addScaledVector(away, 0.06 + 0.06 * k));   // pulled clear of the pack
          SC.attach(cig);   // taken out: now it moves on its own
          const c0 = cig.position.clone(), q0c = cig.quaternion.clone(), mouth = V.mouth.clone().addScaledVector(V.toward, -0.04);
          const qm = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, -1), V.toward.clone().negate());   // filter end toward the mouth
          if (opp) FACE?.lookAt(mouth);
          await tween(0.55, k => { cig.position.lerpVectors(c0, mouth, k); cig.position.y += Math.sin(k * Math.PI) * 0.04; cig.quaternion.slerpQuaternions(q0c, qm, k); });
          const into = opp ? V.E.clone().add(V3(0, -0.15, 0.06)) : mouth.clone().addScaledVector(V.toward, 0.08);   // the opponent's mouth is on its face plane
          await tween(0.5, k => { cig.position.lerpVectors(mouth, into, k); cig.scale.setScalar(1 - k * k); });   // into the mouth
          cig.visible = false; cig.scale.setScalar(1);
          if (opp) FACE?.lookAt(p);
          await sleep(0.25);
          log('GAME', { step: 'object_cigarette_pack', seat: opp ? 'opponent' : 'me', cigarette: 'taken out, to the mouth, gone into the body' });
          break;
        }
        case 'notebook': {   // held up toward the reader, the cover opens over the spine (reader's left), three pages turn, closed again
          const cover = car.g.children.find(o => /_notebook_cover$/.test(o.name)), paper = car.g.children.find(o => /_notebook_paper$/.test(o.name));
          if (!cover || !paper) { await carTo(car, V.front, 0.5); await sleep(0.8); break; }
          const cb = boxOf([cover]).translate(base.clone().negate().sub(V3(0, 0.05, 0))), pb = boxOf([paper]).translate(base.clone().negate().sub(V3(0, 0.05, 0)));
          const sgn = opp ? -1 : 1, spineX = opp ? cb.max.x : cb.min.x, w = cb.max.x - cb.min.x, d = cb.max.z - cb.min.z, cz = (cb.min.z + cb.max.z) / 2;
          const piv = new THREE.Group(); piv.position.set(spineX, cb.min.y, cz); car.g.add(piv); piv.attach(cover); extra.push(piv);
          const pages = [0, 1, 2].map(i => { const pv = new THREE.Group(); pv.position.set(spineX, pb.max.y + 0.0004 * (i + 1), cz); car.g.add(pv);
            const pg = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.008, d - 0.008), PFX.pageMat); pg.rotation.x = -Math.PI / 2; pg.position.x = sgn * (w / 2 - 0.002); pv.add(pg); extra.push(pv); return pv; });
          const p = V.front.clone().add(V3(0, 0.02, 0));
          if (opp) FACE?.lookAt(p);
          await carTo(car, p, 0.55, tiltQ(V.toward, 58));
          await tween(0.5, k => { piv.rotation.z = sgn * k * 3.02; });
          for (const [i, pv] of pages.entries()) { S('page'); await tween(0.32, k => { pv.rotation.z = sgn * k * (2.9 - i * 0.06); }); await sleep(0.12); }
          await sleep(0.35);
          await tween(0.45, k => { piv.rotation.z = sgn * (1 - k) * 3.02; for (const [i, pv] of pages.entries()) pv.rotation.z = sgn * (1 - k) * (2.9 - i * 0.06); });
          car.g.attach(cover);
          log('GAME', { step: 'object_notebook', seat: opp ? 'opponent' : 'me', cover: 'opened', pages_turned: pages.length, spine: opp ? '+x' : '−x' });
          break;
        }
        case 'clock': {   // lifted and simply looked at: the dial tilts up toward the reader
          const p = V.front.clone();
          if (opp) FACE?.lookAt(p);
          await carTo(car, p, 0.55, tiltQ(V.toward.clone().negate(), 28));
          await sleep(1.1);
          log('GAME', { step: 'object_clock', seat: opp ? 'opponent' : 'me', look_s: 1.1 });
          break;
        }
        default: await carTo(car, V.front, 0.5); await sleep(0.5);
      }
      if (opp) FACE?.lookAt(base);
      await carTo(car, up(0.05), 0.5, q0); await carTo(car, base, 0.15); S('wood');
    } finally {
      for (const e of extra) { if (e === PFX.cig) { SC.add(e); e.visible = false; } else { e.parent?.remove(e); } }
      car.release(); if (opp) FACE?.lookFront();
    }
  }
  // used items stay out (moving dashed frame) until the turn ends, then sink into the table
  function markUsed(it, hidden = false) { if (!it || it.used) return; it.used = true; it.hiddenUse = hidden; log('GAME', { step: 'item_in_use', seat: it.seat === 0 ? 'me' : 'opponent', item: it.prop, frame: hidden ? 'hidden from the other seat' : 'solid blinking line + ACTIVE below' }); }
  async function sinkUsed(why) {
    rodWordsClear(why);   // v1.19.0 the detector result stays until here
    for (const item of items) {
      if (!item.used || !m.left[item.skill]?.[item.seat]) continue;
      item.stand?.release();
      item.stand = null;
      if (item.ghost) item.ghost.visible = false;
      item.used = false;
      item.busy = false;
    }
    const list = items.filter(i => i.used && !i.gone); if (!list.length) return;
    for (const it of list) { it.gone = true; if (!it.stand) for (const o of it.meshes) o.userData.y0 ??= o.position.y; }
    const st = list.filter(i => i.stand).map(i => ({ it: i, y: i.stand.g.position.y }));   // a standing magnifier sinks as one piece
    log('GAME', { step: 'sink_used', why, items: list.map(i => (i.seat ? 'opp:' : 'me:') + i.prop).join('/'), stands: st.length });
    await tween(0.8, k => { for (const it of list) if (!it.stand) for (const o of it.meshes) o.position.y = o.userData.y0 - k * 0.16;
      for (const s of st) s.it.stand.g.position.y = s.y - k * 0.3; });
    for (const it of list) { for (const o of it.meshes) o.visible = false; if (it.ghost) it.ghost.visible = false; }   // v1.14.0 + the magnifier picture
    for (const s of st) { s.it.stand.release(); s.it.stand = null; s.it.busy = false; }
  }
  // v1.29.0 (user "턴 당 아이템 사용 횟수 제한 … 사용횟수 다쓰면 아래로 사라지는 걸로 하고(사용 다 하면 없어지는 것처럼) … 거짓말
  //   탐지기, 합선기는 아이템 횟수 제한에 걸리지 않아 사용할 수 있으면 남아 있는거고 … 탐지기는 … 예외"): when a seat has used its
  //   items for this turn (rules 'items_full') its other counted items (RULES.TURN_LIMITED) sink into the table like a used-up
  //   item; 합선기 · 거짓말탐지기 · 탐지기 stay while they have uses left. They come back up when the next round starts.
  async function quotaSink(seat, ev = {}) {
    const shown = (it) => it.meshes.some(o => o.visible);
    const list = items.filter(i => i.seat === seat && !i.gone && !i.used && !i.busy && !i.stand && !i.quotaDown && RULES.TURN_LIMITED.includes(i.skill) && shown(i));
    const stay = items.filter(i => i.seat === seat && !i.gone && !RULES.TURN_LIMITED.includes(i.skill) && shown(i)).map(i => i.prop);
    log('GAME', { step: 'item_quota_sink', seat: seat ? 'opponent' : 'me', used: `${ev.used ?? '-'}/${ev.limit ?? '-'}`, sink: list.map(i => i.prop).join('/') || '-', stay: stay.join('/') || '-' });
    if (!list.length) return;
    for (const it of list) { it.quotaDown = true; for (const o of it.meshes) o.userData.y0 ??= o.position.y; }
    if (seat === 0) N('이번 턴 아이템 사용 횟수를 모두 썼다', 'info');
    await tween(0.6, k => { for (const it of list) for (const o of it.meshes) o.position.y = o.userData.y0 - k * 0.16; });
    for (const it of list) for (const o of it.meshes) o.visible = false;
  }
  async function quotaRise(why) {
    const list = items.filter(i => i.quotaDown); if (!list.length) return;
    for (const it of list) { it.quotaDown = false; if (it.gone) continue; for (const o of it.meshes) o.visible = !(it.seat === 1 && it.skill === 'oneshot'); }
    const up = list.filter(i => !i.gone);
    log('GAME', { step: 'item_quota_rise', why, items: up.map(i => (i.seat ? 'opp:' : 'me:') + i.prop).join('/') || '-' });
    await tween(0.6, k => { for (const it of up) for (const o of it.meshes) o.position.y = o.userData.y0 - (1 - k) * 0.16; });
  }
  function resetActors() {
    for (const c of [...cars]) c.release();
    if (HA) for (const s of ['R', 'L']) HA.arms[s].target.copy(HA.rest[s]);
    if (OP) { for (const s of ['R', 'L']) OP.arms[s].target.copy(OP.rest[s]); OP.setPain(0); }
    finishRemoteMove();
  }

  // ---------- match ----------
  let swapSeat = -1, shockBuzz = null;   // v1.29.0 (shockBuzz: the looping shock sound — a new match stops it)
  let itemLimit = RULES.CONFIG.items_per_turn;   // v1.29.0 settings: items per turn (0 = no limit)
  let m = null, mode = null, swapReal = -1, peek = -1, played = [null, null], shake = 0, flash = 0, disp = 'blank';
  let chosenDie = -1;
  const waitingDie = () => !!peek?.dice && !!m?.dice && myPickTurn() && m.cheated;
  const lostAt = [0, 0];
  // v1.10.0 check: rays from the opponent's eyes to the corners + centre of every card I hold — any ray that reaches a card unblocked
  //   means the opponent could see it (user "상대가 카드 하나도 안보일 각도로")
  let hideChecked = false;
  function cardHideCheck() { if (!FACE || hideChecked) return; hideChecked = true; try {
    const sk = racks[0].sink; racks[0].sink = 0; syncCards();   // v1.14.0 measured with my cards up (they start sunk)
    SC.updateMatrixWorld(true);
    const eye = FACE.group.localToWorld(new THREE.Vector3(0, 0.06, 0.1)), rc = new THREE.Raycaster(), cardSet = new Set(racks[0].stacks.flatMap(st => st.layers.flatMap(L => { const a = []; L.traverse(o => o.isMesh && a.push(o)); return a; })));
    const solid = []; SC.traverse(o => { let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; if (o.isMesh && v && !o.isSprite && !/opponent_face|helmet/.test(o.name) && !cardSet.has(o) && !/flash_frame|swap_frame|_dash|card_slot_floor/.test(o.name + (o.parent?.name || ''))) solid.push(o); });
    let seen = 0, n = 0;
    for (const st of racks[0].stacks) for (const L of st.layers) { if (!L.visible) continue; const b = new THREE.Box3().setFromObject(L);
      for (const [x, z] of [[b.min.x, b.min.z], [b.max.x, b.min.z], [b.min.x, b.max.z], [b.max.x, b.max.z], [(b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2]]) {
        const P = new THREE.Vector3(x, b.max.y, z), d = P.clone().sub(eye), len = d.length(); rc.set(eye, d.normalize()); rc.far = len - 0.004;
        n++; if (!rc.intersectObjects(solid, false).length) seen++; } }
    log('GAME', { step: 'card_hide_check', eye: eye.toArray().map(v => +v.toFixed(2)).join(','), points: n, visible_to_opponent: seen }, seen ? 'WARNING' : 'INFO');
    racks[0].sink = sk; syncCards();
  } catch (e) { log('GAME', { step: 'card_hide_check', error: e.message }, 'WARNING'); } }
  // v1.13.0 opts (연출 보기 sandbox): { first: 0|1 who starts, ai: false = the opponent waits for scripted moves, mode: 'rps'|'dice' }
  function newMatch(seed = (Date.now() & 0x7fffffff), opts = {}) {
    gen++; busy = 0; queue = Promise.resolve(); tweens.length = 0; timers.length = 0;   // old steps are dropped, never resumed
    shockBuzz?.stop(); shockBuzz = null;   // v1.29.0
    if (opts.mode && opts.mode !== gameMode) { setMode(opts.mode); onMode?.(gameMode); }
    sandboxBrain = null;
    pendingCard = [-1, -1];
    for (const h of actors.helmets || []) if (h) { h.set(0); h.crackle(false); }
    ringAlarm(0, false); BELLS?.ring(1, false);
    if (star) star.visible = false; starWaiting = null;   // v1.21.0 the win ending's star
    for (const rp of PIT.resultPits || []) if (rp.group) rp.group.position.y = 0;   // a sunk result cell comes back
    FACE?.setExpr({ dread: 0, pain: 0 }, 99); black(0); setDark(1);
    setDark(1); hud.peek(-1);
    m = new GambleMatch();
    m.setup(seed, null, new AiBrain(aiLevel), { spot_names: spotNames, per_type: PER_TYPE, hp: 5, mode: gameMode, ai_level: aiLevel, items_per_turn: itemLimit });
    log('GAME', { step: 'item_turn_limit', limit: itemLimit || 'none', free: 'short_circuiter/polygraph/device_detector', source: 'settings' });   // v1.29.0
    log('진행', { 상태: '새 경기', 게임: MODE_NAMES[gameMode], 'AI 난이도': RULES.LEVELS[aiLevel], '초기 속임수 위치(나/상대)': m.point.map(SN).join('/') });   // v1.6.0 3 of each card (was 6)
    setMode(gameMode);
    if (stickerHeld) { const sp = stickerHeld; stickerHeld = null; sp.then(h => h?.car.release()); }   // v1.17.0 a lifted sticker is let go
    clearStickerBacking();
    ownAlarmPresentation = false; myScene = 0; resetActors(); closeMenu(); focusOff(); FACE?.revive?.(); hud.lids?.(0); black(0); FACE?.lookAway?.(false); FACE?.lookFront();   // v1.15.0 undo a collapse · v1.16.0 fix: this reset had been swallowed by the comment
    for (const it of items) { it.stand = null; it.busy = false; it.spent = false; it.hiddenUse = false; setBlocker(it, false); setLamp(it, null); if (it.ghost) it.ghost.visible = false; }
    liftDrop(() => true);   // v1.11.0 every lifted thing is put down before the places are reset
    rodWordsClear('new match');   // v1.19.0
    for (const it of items) { it.gone = false; it.used = false; it.stuck = false; it.quotaDown = false; it.taken = false; it.dash.on = false; for (const o of it.meshes) { o.visible = !(it.seat === 1 && it.skill === 'oneshot'); o.position.y = o.userData.y0 ?? (o.userData.y0 = o.position.y); } }
    for (const c of cells) { c.memo = 'none'; c.know = 'none'; c.found = null; c.tempFound = false; c.revealedCheat = null; restoreCell(c); }
    for (const p of played) if (p) table.remove(p.g);
    played = [null, null]; mode = null; swapReal = -1; peek = -1; stickerShown = false; resetPick = []; lastNote = null;
    chosenDie = -1;
    hud.over(null);
    for (const r of racks) r.sink = r.sinkWant = 1; led('idle', '대기', ''); turnView = null; flow = 'seat';   // v1.14.0 my cards start under the table
    if (opts.first === 0 || opts.first === 1) m.start_first = opts.first;
    if (opts.ai === false) { sandboxBrain = m.brains[1]; m.brains[1] = null; }
    if (opts.coin) log('GAME', { step: 'first_from_coin', first: opts.first === 0 ? 'me' : 'opponent', guess: opts.coin.guess, face: opts.coin.face, chooser: opts.coin.chooser });
    if (opts.ai === false) log('DEMO', { step: 'sandbox_match', seed, first: m.start_first, opponent_ai: opts.ai === false ? 'off (scripted)' : 'on', mode: gameMode });
    history?.reset(m.start_first, opts.coin);
    m.start();
    syncScreens(); drawCells();
    cardHideCheck();   // v1.10.0 once, with the cards in their slot
  }
  const syncScreens = () => {
    screens.setState({ stock: [m.hands[1], m.hands[0]], life: [m.hp[1], m.hp[0]], max: m.cfg.hp, lostAt: [lostAt[1], lostAt[0]] });
    FACE?.setHealth?.(m.hp[1] / m.cfg.hp);   // v1.12.0 ≤50 % panting · ≤25 % pain + hard panting
    stake.set(m.dial); W.setDial(m.dial);
    syncCards();
  };

  // ---------- cell marks ----------
  function drawCells() {
    for (const c of cells) {
      const x = c.canvas.getContext('2d'), w = 288, h = 160;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.canvas.width, c.canvas.height); x.setTransform(2, 0, 0, 2, 0, 0);
      if (c.spot < 0) { c.tex.needsUpdate = true; continue; }
      // v1.4.0 "속임수 포인트 물건 바닥에만 빨간 문양 굵고 명확하게 … 내 화면에서만 보이게": only under MY current point (moves with 리모컨)
      // v1.15.0 (user "속임수 문양은 네모영역칸 빨간색, 1회용 속임수 문양은 네모영역 테두리칸만 빨간색으로해"): my point = the whole
      //   square cell filled red (was the carved diamond) · my 1회용 temporary point this turn = only the cell's square border in red
      // v1.19.0 (user "속임수 문양은 1회용처럼 빨간 테두리 표시로 변경 1회용은 점선 테두리로 변경해"): my point = the red border band
      //   (what 1회용 had), my 1회용 point = the same band cut into dashes
      if (c.seat === 0 && m && m.point[0] === c.spot && !c.revealedCheat) redCell(x, w, h, 'frame');
      if (c.seat === 0 && m && m.oneshot_spot === c.spot && m.second === 0 && m.point[0] !== c.spot) redCell(x, w, h, 'dash');
      if (c.revealedCheat) redCell(x, w, h, c.revealedCheat);
      if (c.found) bigX(x, w, h, c.found === 'hit');   // v1.3.0 inspected: white X nothing · red X cheat point
      const st = c.found ? 'none' : c.seat === 1 ? c.memo : c.know;   // opponent cells: my notes · my cells: what the opponent found
      if (st === 'suspect') chalkQ(x, w * 0.86, h * 0.28, c.seat === 1);
      if (st === 'clear') chalkX(x, w * 0.86, h * 0.3, c.seat === 1);
      if (st === 'point') bloodRing(x, w / 2, h / 2, w * 0.4, h * 0.4, c.seat === 1);
      // v1.8.0 (user "어디에 붙였는지 티내지 않도록 해"): no sticker sign on any cell
      // v1.20.0 (user "탐지 차단 스티커 사용 시 돋보기처럼 영역에 작게 표시"): MY sticker's cell gets a small sticker icon in its corner
      //   (like the magnifier's lens) — on my screen only; the opponent's sticker place stays hidden
      if (stickerShown && m?.sticker?.seat === 0 && c.seat === 0 && m.sticker.spot === c.spot) stickerIcon(x, w * 0.15, h * 0.27);
      if (m && m.magnify && m.magnify.spot === c.spot && m.magnify.by !== c.seat) lens(x, w * 0.15, h * 0.74, m.magnify.saw);
      c.tex.needsUpdate = true;
    }
  }
  const bangsOff = () => { for (const c of cells) c.bang.visible = false; };

  // ---------- card animation ----------
  // v1.14.0 rackTo(seat, up): my cards rise for my pick and sink after it / on the opponent's pick; the turn LED follows (waits ≤ 0.5 s)
  const rackTo = (seat, up) => {
    racks[seat].sinkWant = up ? 0 : 1; if (up) racks[1 - seat].sinkWant = 1;   // v1.15.0 both racks: up only for their own pick
    if (!up) setFlow('seat', (seat === 0 ? 'my' : 'opponent') + ' pick done');
    if (up) ledTurn(seat); else if (seat === 0) led('done', '선택 완료', m && m.first === 0 && m.picked[1] === -1 ? '상대 차례 대기' : '결과 공개 대기');
    syncCards(); return seat === 0 ? sleep(up ? 0.42 : 0.9) : Promise.resolve();   // v1.15.0 after my pick: hold the normal view 0.9 s
  };
  // a played card: copies of the rack card meshes, flying to the result spot, face down
  function playCard(seat, card) {
    S('card_lift');
    const r = racks[seat];
    const src = r.cards[card];
    const ctr = new THREE.Box3(); for (const o of src) ctr.expandByObject(o);
    const g = new THREE.Group(); g.name = `played_${seat}`;
    const c0 = ctr.getCenter(new THREE.Vector3());
    table.add(g); g.position.copy(table.worldToLocal(c0.clone()));
    const stand = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, seat === 1 ? Math.PI : 0, 0));
    // v1.6.0 the card lies in its pit: angle a0 (mine face up −90°, the opponent's face down +90°); 90° = face down on the spot
    const a0 = seat === 0 ? -Math.PI / 2 : Math.PI / 2;
    g.quaternion.copy(stand).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), a0)); g.updateMatrixWorld(true);
    // clone in stand pose: attach keeps world transform
    for (const o of src) { const cl = o.clone(); cl.visible = true; noOutline(cl); o.parent.add(cl); cl.updateMatrixWorld(true); g.attach(cl); o.parent.remove(cl); }
    pendingCard[seat] = card; syncCards();   // leaves its stack
    const rs = layout.result_slots.find(x => x.id === (seat === 0 ? 'player_result' : 'opponent_result'));   // v1.18.0 follows the one-card pit (tablefit.js)
    const to = new THREE.Vector3(rs.position[0], rs.position[1] + 0.006, rs.position[2]);
    const p0 = g.position.clone();
    const p = { seat, card, g, stand, angle: a0, a0 };
    p.setAngle = (a) => { p.angle = a; g.quaternion.copy(stand).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), a)); };
    played[seat] = p;
    // v1.16.0 (user "선택하면 선택안된 카드는 아래로 사라지고 하나만 가운데 뒤집어진 채로 결과 카드 공간에 놓여지고 테이블 위로 올라와지는
    //   거야"): the other stacks sink at once; the chosen card slides to the pit centre turning face down (a small hop so it can turn),
    //   lands on the pit floor, then rises like a lift to the table top at the result spot
    r.sinkWant = 1;
    if (!r.pit) return tween(0.5, k => { g.position.lerpVectors(p0, to, k); g.position.y += Math.sin(k * Math.PI) * 0.12; p.setAngle(a0 + (Math.PI / 2 - a0) * k); }).then(() => { S('card'); return p; });
    // v1.18.0 the card starts in the edge slot: straight up out of the slot, over the LED board, turning face down
    // v1.19.0 (user "결과카드는 테이블 안쪽에서 올라오지 말고 예전처럼 그냥 테이블 결과카드 칸에 놓는걸로 하자"): then it is simply laid
    //   in the shallow result cell and stays there (no drop to a deep floor, no lift); it flies 5 cm over the taller upright board
    const low = new THREE.Vector3(r.pit.x, r.pit.floorY + CARD_T * 0.5 + 0.001, r.pit.z), HI = Math.max(top + 0.18, turnLedTop + 0.05);
    const up = p0.clone().setY(HI), over = low.clone().setY(low.y + 0.06);
    p.baseY = low.y;
    log('GAME', { step: 'card_to_result_cell', seat: seat === 0 ? 'me' : 'opponent', card: CARD_NAMES[card], from: 'edge slot', path: `up to y ${HI.toFixed(2)} (over the LED board) → laid in the result cell z ${low.z.toFixed(2)} y ${low.y.toFixed(3)}`, others: 'sink', then: 'stays (no lift)', was: 'v1.18 dropped into a 27 cm pit then rose' });
    return tween(0.24, k => { g.position.lerpVectors(p0, up, k * (2 - k)); })
      .then(() => tween(0.5, k => { g.position.lerpVectors(up, over, k); g.position.y += Math.sin(k * Math.PI) * 0.03; p.setAngle(a0 + (Math.PI / 2 - a0) * k); }))
      .then(() => tween(0.22, k => { g.position.lerpVectors(over, low, k * k); }))
      .then(() => { S('card'); log('GAME', { step: 'card_laid', seat: seat === 0 ? 'me' : 'opponent', y: +g.position.y.toFixed(3), face: 'down', where: 'result cell' }); return p; });
  }
  // rebuild the played card as another card (swap in the dark): the clones are re-made from the rack meshes in stand pose
  function rebuildPlayed(p, card) {
    const r = racks[p.seat], keepPos = p.g.position.clone(), keepQ = p.g.quaternion.clone();
    for (const ch of [...p.g.children]) p.g.remove(ch);
    // clones keep their rack transform; put the group at that card's centre in stand pose, attach, then restore the pose
    const ctr = new THREE.Box3(); for (const o of r.cards[card]) { const v = o.visible; o.visible = true; ctr.expandByObject(o); o.visible = v; }
    p.g.position.copy(table.worldToLocal(ctr.getCenter(new THREE.Vector3()))); p.g.quaternion.copy(p.stand).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), p.a0)); p.g.updateMatrixWorld(true);
    for (const o of r.cards[card]) { const v = o.visible; o.visible = true; const cl = o.clone(); noOutline(cl); o.parent.add(cl); cl.updateMatrixWorld(true); p.g.attach(cl); o.parent.remove(cl); o.visible = v; }
    p.g.position.copy(keepPos); p.g.quaternion.copy(keepQ); p.card = card;
  }
  // v1.16.0 the played cards go back down the lift and under the pit floor
  const clearPlayed = () => { pendingCard = [-1, -1]; syncCards(); return Promise.all(played.map((p, s) => { if (!p) return null; const y0 = p.g.position.y, y1 = (racks[s].pit?.floorY ?? top) - 0.05;
    return tween(0.45, k => { p.g.position.y = y0 + (y1 - y0) * k; }).then(() => { table.remove(p.g); played[s] = null; }); })); };

  // v1.3.0 a found cheat object drops through the board and is gone; restored on reset / new match
  const vanishCell = (c) => { if (!c || c.gone || !c.meshes.length) return Promise.resolve(); c.gone = true;
    for (const o of c.meshes) { o.userData.y0 ??= o.position.y; o.userData.cellVisible ??= o.visible; }
    return tween(0.8, k => { for (const o of c.meshes) o.position.y = o.userData.y0 + Math.sin(k * Math.PI) * 0.025 - k * 0.2; }).then(() => { for (const o of c.meshes) o.visible = false; }); };
  function restoreCell(c) { liftDrop(e => e.th === c); c.gone = false; for (const o of c.meshes) { o.visible = o.userData.cellVisible ?? o.visible; if (o.userData.y0 !== undefined) o.position.y = o.userData.y0; } }
  // v1.3.0 inspection result on a place (탐지기 / 돋보기, either player)
  async function inspected(c, hit, by, temp = false, remove = true) {
    c.found = hit ? 'hit' : 'clear'; c.tempFound = !!(hit && temp);
    if (hit) c.revealedCheat = temp ? 'dash' : 'frame';
    drawCells();
    // v1.4.0 a hit on a 1회용 속임수 spot: red X for this round only, the object stays (it is not the real point)
    log('GAME', { step: 'inspect_mark', by: by === 0 ? 'me' : 'opponent', board: c.seat === 0 ? 'mine' : 'opponent', spot: SN(c.spot), mark: hit ? 'red_X' : 'white_X', object: hit && !temp && remove ? 'removed' : 'stays', oneshot: !!temp });
    if (hit && !temp && remove) await vanishCell(c);
  }

  // ---------- event presentation ----------
  let lastNote = null, noteSeq = 0;   // v1.21.0 the latest notice also goes to the LED board (shown 9 s)
  const N = (t, tone) => { lastNote = { text: t, tone: tone || 'info', t: now, id: ++noteSeq }; hud.note(t, tone); };
  const SN = (i) => spotNames[i];
  // Korean particle after a name: final consonant → a (을/은), else b (를/는)
  const J = (w, a, b) => { if (!w) return ''; const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c <= 11171 && c % 28 ? a : b); };
  function present(ev) {
    switch (ev.type) {
      case 'round_start': enqueue(async () => {
        if (gameMode === 'dice') { screens.setState({ dice: null }); disp = 'blank'; await dropCups(); }   // the left display is blank between results
        await sinkUsed('turn_end');
        await quotaRise('new turn');   // v1.29.0
        for (const c of cells) if (c.tempFound) { c.found = null; c.tempFound = false; c.revealedCheat = null; }
        await clearPlayed(); bangsOff(); peek = -1; stickerShown = false; mode = null; swapReal = -1; resetPick = []; hud.peek(-1); syncScreens(); drawCells();
        chosenDie = -1;
        lastNote = null;
      }); break;
      case 'phase': enqueue(async () => {
        if (ev.phase === Phase.SWAP) {   // v1.29.0 the 합선기 question — no cards rise
          if (ev.actor === 0) led('mine', '합선기', '사용 여부를 고르세요'); else led('opp', '상대 차례', '합선기 사용 여부 결정 중');
          log('GAME', { step: 'swap_ask', seat: ev.actor === 0 ? 'me' : 'opponent', board: ev.actor === 0 ? 'buttons 사용 / 사용 안 함' : 'waiting' });
          return;
        }
        if (ev.round > 0 || ev.phase === Phase.SECOND_PICK) S('turn_change');
        await rackTo(ev.actor, 1);
      }); break;
      case 'swap_pass': if (ev.seat === 0) enqueue(async () => { N('합선기 사용 안 함', 'info'); }); break;
      case 'items_full': enqueue(() => quotaSink(ev.seat, ev)); break;   // v1.29.0
      case 'pick': enqueue(async () => {
        if (gameMode === 'dice') {
          await rollCup(ev.seat, ev.shown); if (ev.seat === 0) await rackTo(0, 0); else { setFlow('seat', 'opponent pick done'); await sleep(1.0); }   // v1.14.0 LED: 선택 완료
          return;
        }
        await playCard(ev.seat, ev.card); await rackTo(ev.seat, 0);
        if (ev.seat === 1) await sleep(1.0);   // v1.15.0 hold the normal view a moment (상대 선택 완료) before the next turn's view
      }); break;
      case 'dial': enqueue(async () => {
        if (ev.seat !== 1) { stake.set(ev.value); W.setDial(ev.value); S('dial'); return; }
        // v1.29.0 (user "상대가 다이얼 돌릴 때 시점 집중해서 다이얼 돌아가는걸로 해서 연출 추가해"): the view closes in on the shock dial,
        //   holds a beat, then the dial turns slowly (rate 2.6, was a 14/s snap) with its click, the number changes, the view goes back
        const c = W.dialCentre;
        if (c) { focusOn(c.clone().add(V3(0, 0.5, 0.52)), c, 40, 'opponent turns the dial'); await sleep(0.75); }
        S('dial'); W.setDial(ev.value, 2.6); FACE?.setExpr?.({ dread: 0 }, 0.5);
        await sleep(0.55); stake.set(ev.value); N(`상대가 전기충격 다이얼을 ${ev.value}(으)로 올렸다`, 'warn');
        await sleep(0.9);
        W.setDial(ev.value); if (c) focusOff();
        log('GAME', { step: 'opponent_dial', value: ev.value, before: ev.before, view: c ? 'dial close-up 2.2 s' : 'no dial centre', turn_rate: 2.6, was: 'snap, no view' });
      }); break;
      case 'block': case 'bluff_limit': case 'reset': case 'magnify': case 'swap_set': {
        const skill = ev.type === 'swap_set' ? 'swap' : ev.type;
        const it = itemOf(ev.seat, skill);
        enqueue(async () => {
          const me = ev.seat === 0;
          const txt = {
            block: me ? '이번 턴 상대의 속임수 사용 차단' : '이번 턴 내 속임수 사용 차단',
            bluff_limit: me ? '상대의 다음 턴: 아이템 금지, 의심 행동 2번까지' : '이번 턴: 아이템 금지, 의심 행동 2번까지',   // v1.28.0
            magnify: me ? `상대 ${SN(ev.spot)} 감시` : `내 ${SN(ev.spot)} 감시 중`,
            swap: me ? '합선기: 결과 공개 때 바꿔치기' : null,   // v1.29.0 the opponent's shows at the lights-out
          }[skill];
          if (txt) N(txt, me ? 'good' : 'warn');
          const wipe = () => {
            for (const c of cells) {
              if (c.seat !== ev.seat || c.gone || !ev.chosen.includes(c.spot)) continue;
              c.know = 'none';
              c.memo = 'none';
              c.found = null;
              c.tempFound = false;
              c.revealedCheat = null;

            }
            drawCells();
          };
          await itemScene(skill, ev.seat, skill === 'reset' ? { ...ev, onDown: wipe } : ev);
          if (skill === 'block') setBlocker(it, true);
          markUsed(it, skill === 'swap' && !me);
          drawCells();
        });
        break;
      }
      case 'sticker': {
        const it = itemOf(ev.seat, 'sticker');
        if (it) it.spent = true;
        if (ev.seat === 0) enqueue(async () => {
          await itemScene('sticker', 0, ev);
          stickerShown = true;
          drawCells();
        });
        break;
      }
      case 'alarm': enqueue(async () => {
        const sw = itemOf(ev.seat, 'attention');
        if (!ev.on) {
          ringAlarm(ev.seat, false);
          if (ev.seat === 0) { ownAlarmPresentation = false; FACE?.lookFront(); }
          else if (focus?.why === alarmFocus) focusOff();
          if (sw && m.left.attention[ev.seat] === 0) markUsed(sw);
          if (ev.why === 'action') N('경보 자동 종료', 'info');
          return;
        }
        let started = false;
        const onPress = () => {
          if (started) return;
          started = true;
          ringAlarm(ev.seat, true);
          if (ev.seat === 0) {
            ownAlarmPresentation = true;
            const target = BELLS?.bells[0]?.g.getWorldPosition(V3(0, 0, 0));
            if (target) FACE?.watch(target);

          }
        };
        await itemScene('attention', ev.seat, { ...ev, onPress });
        onPress();
        if (ev.seat === 1) await watchOpponentBell();
        N(ev.seat === 0 ? '경보 작동 중' : '상대 경보 작동', 'info');
      }); break;
      case 'oneshot_use': {
        const device = itemOf(ev.seat, 'oneshot');
        if (device) device.spent = true;
        if (ev.seat === 0) enqueue(() => takeOneShot(device));
        break;
      }
      case 'mark_unseen': enqueue(() => objectScene(ev.seat, ev.spot, true)); break;
      case 'mark': enqueue(async () => { const c = cellAt(ev.seat, ev.spot); await objectScene(ev.seat, ev.spot); c.bang.visible = true; c.bang.userData.t0 = now; await sleep(0.25); }); break;
      case 'cheat': enqueue(async () => {
        if (ev.way === 'oneshot' && ev.seat === 0) drawCells();
        if (ev.seat === 0 && gameMode === 'dice') {
          peek = ev.card;
          hud.peek(ev.card);
          chosenDie = -1;
        }
        else if (ev.seat === 0) { peek = ev.card; hud.peek(ev.card); log('GAME', { step: 'peek', seat: 'me', card_lift: 'none (v1.15.0 — the card stays face down, the peek shows in the HUD only)' }); await sleep(0.6); }   // v1.15.0 (user "엿볼때 카드 들추는 연출 넣지마 그냥 냅둬")
      }); break;
      case 'magnify_hit': enqueue(async () => {
        const watched = cellAt(1 - ev.by, ev.spot);
        if (ev.by === 0) watched.memo = ev.real ? 'point' : 'clear';
        if (!ev.temp) N(`돋보기 감시 결과: ${ev.by === 0 ? '상대' : '내'} ${SN(ev.spot)} ${ev.real ? '속임수 적발' : '의심 행동 확인'}`, (ev.by === 0) === ev.real ? 'good' : 'info');
        await inspected(watched, ev.real, ev.by, ev.temp, false);
        if (ev.temp) N('1회용 속임수 탐지', ev.by === 0 ? 'good' : 'bad');
      }); break;
      case 'swap': swapSeat = ev.seat; break;   // staged inside 'reveal' (v1.29.0 the seat is kept — m.first may move on)
      case 'reveal': enqueue(async () => { for (const r of racks) r.sinkWant = 1; setFlow('result', 'result check'); led('result', '결과 확인', gameMode === 'dice' ? '주사위 통 공개' : '카드 공개'); });   // v1.14.0
        if (gameMode === 'dice') { enqueue(async () => {
        await sleep(0.4);
        if (ev.swapped) { const sw = swapSeat >= 0 ? swapSeat : m.first; N(sw === 0 ? '합선기: 정전 중에 주사위를 바꿔치기' : '정전! 상대가 합선기로 주사위를 바꿔치기했다', sw === 0 ? 'good' : 'warn'); await lightsOutDice(sw, ev.dice[sw]); swapSeat = -1; }
        const zoom = resultZoom(cups.map(c => c.holder.getWorldPosition(V3(0, 0, 0))), 'dice'); if (zoom) await sleep(0.45);
        await liftCups();
        screens.setState({ dice: [ev.dice[1], ev.dice[0]] }); disp = 'dice';   // [opponent, me] — shown until the next round starts
        const r = ev.result;
        ledResult(r);
        log('GAME', { step: 'dice_reveal', me: ev.dice[0].join('·'), opp: ev.dice[1].join('·'), result: r, swapped: ev.swapped, display: 'on' });
        if (zoom) { await sleep(1.3); focusOff(); log('GAME', { step: 'result_zoom', what: 'dice', view: 'back to the table view' }); }
        await sleep(0.5);
      }); break; }
      enqueue(async () => {
        await sleep(0.4);
        if (ev.swapped) { const sw = swapSeat >= 0 ? swapSeat : m.first; N(sw === 0 ? '합선기: 정전 중에 카드를 바꿔치기' : '정전! 상대가 합선기로 카드를 바꿔치기했다', sw === 0 ? 'good' : 'warn'); await lightsOutSwap(sw, ev.cards[sw]); swapSeat = -1; }
        const zoom = resultZoom(played.filter(Boolean).map(p => p.g.getWorldPosition(V3(0, 0, 0))), 'cards'); if (zoom) await sleep(0.55);
        if (played.some(Boolean)) S('card_flip');
        await Promise.all(played.map(p => p && tween(0.55, k => { p.setAngle(Math.PI / 2 - k * Math.PI); p.g.position.y = (p.baseY ?? top + 0.006) + Math.sin(k * Math.PI) * 0.1; })));   // v1.19.0 flips in its cell
        const r = ev.result;
        ledResult(r);
        if (zoom) { await sleep(1.3); focusOff(); log('GAME', { step: 'result_zoom', what: 'cards', view: 'back to the table view' }); await sleep(0.5); }
        await sleep(0.3);
      }); break;
      case 'judge_ask': if (ev.seat !== 0) break; enqueue(async () => {
        setFlow('table', 'cheat check turn');   // v1.15.0
        if (ev.seat === 0 && m.judgeOpen[0]) mode = 'judge';
      }); break;
      case 'detector': enqueue(async () => {
        await itemScene('detector', ev.by, ev); markUsed(itemOf(ev.by, 'detector'));
        N(`거짓말탐지기: ${ev.by === 0 ? '상대' : '나'} 속임수 ${ev.cheated ? '사용' : '미사용'}`, ev.by === 0 ? (ev.cheated ? 'good' : 'info') : 'warn');
      }); break;
      case 'expose': enqueue(async () => {
        await itemScene('expose', ev.by, ev);
        markUsed(itemOf(ev.by, 'expose'));
        if (ev.stuck) {
          N(ev.by === 0 ? '탐지 결과 이상없음' : '상대 탐지 결과 이상없음', ev.by === 0 ? 'bad' : 'good');
          return;
        }
        const c = cellAt(1 - ev.by, ev.spot);
        if (!ev.temp) { if (ev.by === 0) c.memo = ev.hit ? 'point' : 'clear'; else c.know = ev.hit ? 'point' : 'clear'; }
        await inspected(c, ev.hit, ev.by, ev.temp);
        const keepsResult = ev.hit && !ev.void;
        const spot = SN(ev.spot);
        const notice = ev.hit
          ? `${ev.by === 0 ? '상대' : '내'} ${spot}의 속임수 적발${keepsResult ? '. 이번 판 결과 유지' : ''}`
          : ev.by === 0 ? '탐지 결과 이상없음' : '상대 탐지 결과 이상없음';
        N(ev.temp ? `1회용 속임수 탐지${keepsResult ? '. 이번 판 결과 유지' : ''}` : notice, (ev.by === 0) === ev.hit ? 'good' : 'bad');
        log('GAME', { step: 'expose_result', by: ev.by, spot: SN(ev.spot), hit: ev.hit, temp: !!ev.temp, void: ev.void !== false && ev.hit, result: keepsResult ? 'point found, result stands' : ev.hit ? 'round void' : 'miss' });
      }); break;
      case 'round_void': enqueue(async () => { await sinkUsed('round_void'); N(ev.temp ? '1회용 속임수 탐지' : '속임수 적발. 이번 판 다시 시작', 'warn'); await sleep(1.6); m.next(); }); break;
      case 'judge_pass': if (ev.by === 0) mode = null; break;
      case 'round_end': enqueue(async () => {
        mode = null; await sinkUsed('turn_end');
        if (ev.loser >= 0) { setFlow('seat', 'shock'); lostAt[ev.loser] = now + 1.2; await zap(ev.loser, ev.dmg); }   // v1.15.0 shock = normal view
        syncScreens();
        await sleep(1.4);
        if (!m.is_over()) m.next();
      }); break;
      case 'refill': enqueue(async () => { syncScreens(); }); break;
      case 'bluff_limit_end': enqueue(async () => { N(ev.seat === 0 ? '내 테이저건 제한 해제' : '상대 테이저건 제한 해제'); }); break;
      case 'match_end': enqueue(async () => { setFlow('seat', 'match end'); await collapse(ev.hp);   /* v1.15.0 HP 0 → the loser falls */
        if (ev.winner === 0 && ev.hp[1] <= 0) { led('win', 'WIN', '상대 쓰러짐'); await winEnding(ev); return; }   /* v1.21.0 HP 0 win → the ending, it ends with hud.over */
        led('idle', '경기 끝', ev.winner === 0 ? '승리' : ev.winner === 1 ? '패배' : '무승부'); await sleep(0.6); hud.over(ev.winner === 0 ? '승리' : ev.winner === 1 ? '패배' : '무승부', `내 목숨은 ${ev.hp[0]}, 상대 목숨은 ${ev.hp[1]}입니다`); }); break;
      default: break;
    }
  }
  // dice peek: the first player's cup tips up on the side facing me, then back down
  // v1.17.0 (user "불꺼지면 그냥 다 안보이게 검은화면으로 해"): lights out = the whole screen black (the black layer over everything —
  //   the LED boards, outlines and other self-lit things stayed visible with the exposure at 3 %); back on = a flicker out of black
  async function lightsOff() {
    S('blackout');
    await sleep(1.05);
    await tween(0.18, k => { setDark(1 - k * 0.97); black(k); });
    black(1);
    log('GAME', { step: 'lights_out', screen: 'black (everything hidden)' });
  }
  async function lightsOn() {
    await tween(0.12, k => { setDark(0.03 + k * 0.5); black(1 - k * 0.55); }); await tween(0.08, k => { setDark(0.53 - k * 0.4); black(0.45 + k * 0.45); });
    await tween(0.4, k => { setDark(0.13 + k * 0.87); black(0.9 * (1 - k)); }); black(0); log('GAME', { step: 'lights_on' });
  }
  // dice 바꿔치기: lights out → the fake dice under the first player's cup become the real ones → lights back
  async function lightsOutDice(seat, real) {
    log('GAME', { step: 'swap_staging', mode: 'dice', seat, shown: cups[seat].dice.map(d => d.userData.top).join('·'), real: real.join('·') });
    await lightsOff();
    await sleep(0.35); layDice(cups[seat], real); await sleep(0.55);
    await lightsOn();
  }
  // 바꿔치기: lights out → the first player's card becomes the real one → lights back
  async function lightsOutSwap(seat, real) {
    log('GAME', { step: 'swap_staging', seat, shown: CARD_NAMES[played[seat]?.card], real: CARD_NAMES[real] });
    await lightsOff();
    await sleep(0.35);
    if (played[seat]) rebuildPlayed(played[seat], real);
    await sleep(0.55);
    await lightsOn();

  }
  // v1.6.0 the loser's shock helmet drops from the ceiling onto the head, crackles for the hits, winds back up (helmet.js)
  // v1.9.0 shock staging (user 2026-12-06 "전기충격 시 모자 내려오기 전 가면 표정이 안좋아지고 충격받으면 고통스러워하는 표정 잠깐
  //   나오고 … 화면 안보였다가 다시보이는 연출, 연기가 나는 연출 … 나도 모자가 내 시점에서 모자가 씌워지고 떨리는 연출, 안보였다가
  //   서서히 다시 보이는 연출"):
  //   opponent: dread face → helmet drops (thud) → a beat → crackle + pain face + jolt, the view cuts to black on the hit and
  //             comes straight back, arcs keep flickering for the rest of the hits → smoke → the face eases → helmet winds up
  //   me:       the helmet comes down over my view (thud, small shake) → crackle, the view trembles, blue flashes → black →
  //             sight comes back slowly from the centre, blurred at first → smoke → helmet winds up
  async function zap(loser, dmg) {
    const H = (actors.helmets || [])[loser], hits = 2 + dmg, me = loser === 0;
    setFlow('seat', 'shock');   // v1.15.0 the shock is seen from the seat (also from 연출 보기)
    log('GAME', { step: 'shock_stage', seat: me ? 'me' : 'opponent', dmg, hits, helmet: !!H, face: !!FACE });
    if (!me && FACE) { FACE.setExpr({ dread: 1 }, 2.2); await sleep(0.7); }
    if (H && me) {   // I look up at it coming down from the ceiling, then it drops over my head and my view comes back down
      const eye = MY_EYE.clone(); log('GAME', { step: 'helmet', seat: loser, action: 'lower', hits, view: 'look up' });   // v1.21.0 the seat eye (was cam.position — wrong right after a bell / zoom view)
      // v1.21.0 fix (user "내가 올려다 볼때 전기모자가 가끔 보이지 않는 버그"): the look-up aimed at a fixed point 48.6° up while the
      //   hanging helmet is ≈87° up, straight over my eye — outside the 70° view (top edge 83.6°) until it had come part way down
      //   (and never with the eye leaning forward). Now the view tracks the helmet itself every frame, aimed 8° short of vertical
      //   (lookAt stays stable) — the helmet sits inside the view from the first frame
      const aimAt = () => { const hp = H.hat.getWorldPosition(V3(0, 0, 0)), dy = Math.max(0.05, hp.y - eye.y), maxZ = eye.z - dy * Math.tan(THREE.MathUtils.degToRad(8));
        return V3(hp.x, hp.y, Math.min(hp.z, maxZ)); };
      const inView = () => { const hp = H.hat.getWorldPosition(V3(0, 0, 0)), a = aimAt(); return +THREE.MathUtils.radToDeg(a.clone().sub(eye).angleTo(hp.clone().sub(eye))).toFixed(1); };
      // v1.21.0 the helmet hangs a little BEHIND the eye (over 90° up) — the aim can't reach it, so the view also widens just enough
      //   to hold it (70° → up to 95°) and narrows back to 70° as it comes down; checked on the real camera every step (in_view_steps)
      const fovFor = () => THREE.MathUtils.clamp(2 * (inView() + 6), 70, 95);
      const off0 = inView(), fov0 = fovFor(); focusOn(eye, aimAt(), fov0, 'my helmet coming down');
      await sleep(0.7);   // v1.21.0 the view gets there first (blend ≈0.63 s), THEN the helmet comes down — was both at once (first frames missed it)
      let seen = 0, steps = 0, first = '-'; const ndc = V3(0, 0, 0);
      await tween(1.5, k => { H.set(k * 0.72); if (focus) { focus.target = aimAt().toArray(); focus.fov = fovFor(); }
        if (k > 0.1) { steps++; H.hat.getWorldPosition(ndc).project(cam); if (Math.abs(ndc.x) < 1 && Math.abs(ndc.y) < 1 && ndc.z < 1) seen++; if (steps === 1) first = `${ndc.x.toFixed(2)},${ndc.y.toFixed(2)},${ndc.z.toFixed(3)}`; } }, k => k);
      log('GAME', { step: 'helmet_lookup', aim: 'tracks the helmet', helmet_off_centre_deg: off0, fov_start: +fov0.toFixed(1), fov_end: +fovFor().toFixed(1), in_view_steps: `${seen}/${steps}`, first_ndc: first, cam_fov: +cam.fov.toFixed(1), visible: steps > 0 && seen === steps, was: 'fixed aim 48.6° up, fov 70 (helmet over 87° up = out of view)' });
      focusOff();
      await tween(0.45, k => H.set(0.72 + k * 0.28), k => k * k); H.thud?.(); shake = Math.max(shake, 0.45);
    } else if (H) { log('GAME', { step: 'helmet', seat: loser, action: 'lower', hits }); await tween(0.8, k => H.set(k), k => k * k); H.thud?.(); }
    if (me) shake = Math.max(shake, 0.25);
    await sleep(me ? 0.45 : 0.5);
    // v1.29.0 (user "나,상대 전기충격 연출을 전기모자 씌워짐-> 전기이펙트 0.5초 보여주고(동시에 짧은 비명 및 전기충격 소리) 번쩍(화면 전체
    //   번쩍이 아님 살짝만 해야됨) 후 검은화면(전기충격 소리는 검은화면 끝날때까지 나와야함) 수정해"): helmet on → sparks for
    //   SHOCK_EFFECT_S with the short scream and the shock sound (looping) → a slight flash (room light ×1.45 + a faint overlay 0.18,
    //   0.1 s — was a full-screen flash 1.0 and ×2.4) → black (me: held, then sight returns from the centre; opponent: held, then cut
    //   back) → the shock sound stops when the black ends. The v1.9 flicker hits after the black are gone (they were full flashes).
    const SHOCK_EFFECT_S = 0.5, FLASH_S = 0.1, BLACK_S = (me ? 0.9 : 0.7) + 0.25 * dmg, t0 = now;
    if (H) H.crackle(true);
    const buzz = shockBuzz = playShock(loser);
    if (!me) { FACE?.setExpr({ pain: 1, dread: 0.4 }, 9); OP?.jolt?.(1.2 + dmg * 0.35); }
    else shake = Math.max(shake, 0.6 + dmg * 0.1);
    await sleep(SHOCK_EFFECT_S);
    flash = 0.18; setDark(1.45); await sleep(FLASH_S); setDark(1);
    black(1); flash = 0;
    if (H) H.crackle(false);
    log('GAME', { step: 'shock_blackout', seat: me ? 'me' : 'opponent', effect_s: SHOCK_EFFECT_S, flash: 'slight (light x1.45, overlay 0.18)', black_at_s: +(now - t0).toFixed(2), black_s: BLACK_S, was: 'v1.28 flash 1.0 at the sparks, 0.14 s' });
    await sleep(BLACK_S);
    if (!me) { FACE?.setExpr({ pain: 0, dread: 0.6 }, 1.6); black(0); }
    else {   // sight comes back slowly from the centre, blurred
      await tween(2.2, k => { const e = k * k * (3 - 2 * k); black(1 - e * 0.98, 1 - e, 8 * (1 - e)); shake = Math.max(shake, 0.15 * (1 - k)); });
      black(0);
      log('GAME', { step: 'shock_recover', seat: 'me', fade_s: 2.2 });
    }
    buzz?.stop(); shockBuzz = null;   // the shock sound lasts until the black ends
    log('GAME', { step: 'shock_sound', stop_at_s: +(now - t0).toFixed(2), loop: true });
    setDark(1);
    if (H) H.smoke?.(me ? 12 : 22);
    await sleep(0.4);
    if (H) { await tween(0.8, k => H.set(1 - k)); log('GAME', { step: 'helmet', seat: loser, action: 'raised' }); }
    if (!me) FACE?.setExpr({ dread: 0 }, 1);
  }

  // v1.15.0 (user "상대,나 생명력 다되면 쓰러지는 연출(나는 시선이 흐려지고 쓰러진 후 눈이 감기며 검은화면) 추가해"):
  //   opponent at 0 → its face sags, tips forward and drops below the table (face.js collapse) · me at 0 → my sight dims and blurs,
  //   the view falls sideways onto the table edge (focus with roll), the eyes close in two tries (hud.lids) → black. newMatch undoes it.
  // ---------- v1.21.0 the win ending (user "승리해서 상대가 쓰러지면 대사가 하나 나오고 시점을 왼쪽 벽면 티비로 돌려 그 후 대사 하나 더나오고
  //   내쪽 결과 카드 영역이 테이블안으로 내려가고 다시 올라오면 낡은 작은 별모양 조각이 나오게해 / 별모양 조각을 클릭하면 들어서 내가 가져가게하고
  //   티비 시점으로 돌려서 대사 하나 나오고 서서히 검은 화면되도록 해"). The lines are placeholders (ENDING_LINES — edit freely).
  const ENDING_LINES = { fall: ['…크윽… 네가… 이겼군.'], tv1: ['축하한다. 살아남은 건 너 하나다.'], tv2: ['그 조각을 잊지 마라. 다음 방에서 쓰게 될 테니까.'] };
  const say = (lines, who) => (actors.say ? actors.say(lines, who) : (N(lines.join(' '), 'info'), sleep(2.5)));
  let star = null, starWaiting = null;
  function makeStar() {   // an old small five-point star: worn brass, chipped edges, dark grime in the low parts (canvas texture)
    const sh = new THREE.Shape(), R = 0.034, r = 0.015;
    for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R * (0.92 + 0.08 * Math.sin(i * 7.3)); const x = Math.cos(a) * q, y = Math.sin(a) * q; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0016, bevelSegments: 2 }); geo.rotateX(-Math.PI / 2); geo.center();
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
    x.fillStyle = '#8a6a32'; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 900; i++) { const v = Math.random(); x.fillStyle = v < 0.5 ? `rgba(40,26,10,${0.15 + Math.random() * 0.3})` : `rgba(210,170,90,${0.08 + Math.random() * 0.15})`; x.fillRect(Math.random() * 128, Math.random() * 128, 1 + Math.random() * 3, 1 + Math.random() * 3); }
    for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(70,90,60,0.35)'; x.beginPath(); x.arc(Math.random() * 128, Math.random() * 128, 3 + Math.random() * 8, 0, Math.PI * 2); x.fill(); }   // verdigris
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, metalness: 0.6, roughness: 0.62, color: '#b8a080', name: 'old_star_piece' }));
    mesh.name = 'old_star_piece'; mesh.castShadow = true; mesh.visible = false; table.add(mesh);
    hitList.push(mesh); hitInfo.set(mesh, { kind: 'star' });
    log('BUILD', { step: 'star_piece', size_m: (R * 2).toFixed(3), look: 'worn brass, grime + verdigris (canvas)' });
    return mesh;
  }
  async function winEnding(ev) {
    log('GAME', { step: 'win_ending', stage: 'start', hp: ev.hp.join('/') });
    await say(ENDING_LINES.fall, '상대');
    const tvView = () => focusOn(V3(...TV.view.pos), V3(...TV.view.target), TV.view.fov, 'win ending: wall TV');
    tvView(); log('CAMERA', { step: 'win_ending_view', to: 'wall TV' }); await sleep(1.6);
    await say(ENDING_LINES.tv1, 'TV');
    if (gameMode === 'dice') for (const cup of cups) cup.holder.visible = false;
    // my result cell sinks into the table and comes back up with the star piece on it
    const rp = (PIT.resultPits || []).find(q => q.owner === 'player'), lp = rp ? V3(rp.x, rp.floorY, rp.z) : V3(0, top, 0.19);
    const wp = table.localToWorld(lp.clone()); focusOn(wp.clone().add(V3(0, 0.62, 0.42)), wp, 46, 'win ending: my result cell');
    await sleep(1.2);
    const parts = [rp?.group, played[0]?.g, gameMode === 'dice' ? rp?.lid : null].filter(Boolean);
    const y0 = parts.map(o => o.position.y), D = 0.16;
    await tween(1.1, k => parts.forEach((o, i) => { o.position.y = y0[i] - D * k; }), k => k * k);
    if (played[0]) played[0].g.visible = false;
    if (gameMode === 'dice' && rp?.lid) rp.lid.visible = false;
    star = star || makeStar(); star.position.set(lp.x, lp.y + 0.006 - D, lp.z); star.rotation.y = 0.3; star.visible = true; parts.push(star); y0.push(lp.y + 0.006);
    await sleep(0.5);
    await tween(1.2, k => parts.forEach((o, i) => { o.position.y = (i === parts.length - 1 ? y0[i] : y0[i]) - D * (1 - k); }), k => 1 - (1 - k) * (1 - k));
    log('GAME', { step: 'win_ending', stage: 'star_piece_up', cell: 'my result cell', sink_m: D });
    N('별 조각을 클릭하세요', 'good');
    await new Promise(res => { starWaiting = res; });   // starTake() (a click) resolves it
    tvView(); await sleep(1.4);
    await say(ENDING_LINES.tv2, 'TV');
    log('GAME', { step: 'win_ending', stage: 'fade_to_black', seconds: 3.5 });
    await tween(3.5, k => black(k), k => k);
    hud.over('승리', `내 목숨은 ${ev.hp[0]}, 상대 목숨은 ${ev.hp[1]}입니다. 별 조각을 손에 넣었습니다`);
    log('GAME', { step: 'win_ending', stage: 'done' });
  }
  async function starTake() {
    if (!starWaiting || !star) return; const done = starWaiting; starWaiting = null;
    log('INPUT', { action: 'star_take' });
    const from = star.position.clone(), r0 = star.rotation.clone();
    await tween(0.5, k => { star.position.set(from.x, from.y + 0.12 * k, from.z); star.rotation.set(r0.x + k * 1.1, r0.y + k * 2, 0); }, k => k * (2 - k));   // lifted, turned to me
    const w0 = table.localToWorld(star.position.clone()), eye = cam.position.clone();
    await tween(0.7, k => { const p = w0.clone().lerp(eye.clone().add(V3(0, -0.25, 0)), k); star.position.copy(table.worldToLocal(p)); star.scale.setScalar(1 - 0.4 * k); }, k => k * k);
    star.visible = false; star.scale.setScalar(1);
    log('GAME', { step: 'win_ending', stage: 'star_taken', by: 'me' }); N('별 조각 획득', 'good'); done();
  }
  async function collapse(hp) {
    if (hp[0] <= 0 || hp[1] <= 0) { setFlow('seat', 'collapse'); await sleep(0.6); }
    if (hp[1] <= 0 && FACE?.collapse) { S('collapse'); FACE.collapse(); log('GAME', { step: 'collapse', seat: 'opponent', motion: 'face sags → tips forward → drops, light out' }); await sleep(2.6); }
    if (hp[0] > 0) return;
    const e0 = V3(...(actors.seatEye || [0, 1.62, 1.7])), t0 = V3(0, top, e0.z - 1.2);
    log('GAME', { step: 'collapse', seat: 'me', stages: 'blur 1.2 s → fall 1.3 s → eyes close 1.6 s → black' });
    await tween(1.2, k => { black(0.3 * k, 0.1, 4 * k); shake = Math.max(shake, 0.08); focusOn(e0.clone().add(V3(Math.sin(k * 5) * 0.03 * k, -0.04 * k, 0)), t0, 50, 'my collapse: sight blurs'); });
    S('collapse');
    await tween(1.3, k => { const f = k * k; focusOn(e0.clone().add(V3(0.3 * f, -0.62 * f, -0.38 * f)), t0.clone().add(V3(0.5 * f, -0.2 * f, 0.5 * f)), 50 + 10 * f, 'my collapse: falling');
      if (focus) focus.roll = -1.15 * f; black(0.3 + 0.1 * f, 0.1, 4 + 2 * f); });
    shake = Math.max(shake, 0.7); log('GAME', { step: 'collapse_hit', seat: 'me', view: 'cheek on the table edge, tipped' });
    await sleep(0.5);
    const L = hud.lids || (() => {});
    await tween(0.5, k => L(0.75 * k)); await tween(0.35, k => L(0.75 - 0.3 * k)); await tween(0.75, k => L(0.45 + 0.55 * k * k));
    black(1); await sleep(0.6); log('GAME', { step: 'collapse_black', seat: 'me' });
  }

  // ---------- input ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function under(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const vis = hitList.filter(o => { const hi = hitInfo.get(o); if (hi?.item?.stand) return false;
      if (hi?.pad && (hi.item.gone || !hi.item.meshes.some(q => { for (let p = q; p; p = p.parent) if (!p.visible) return false; return true; }))) return false;   // v1.28.0 a pad only while its item shows
      for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; });   // v1.9.0 a standing magnifier never takes the click (it stands in front of the cells)
    const scr = turnLed?.screen; if (scr) vis.push(scr);   // v1.21.0 the LED board's buttons are clicked on the board itself
    const hit = ray.intersectObjects(vis, false)[0];
    if (hit && hit.object === scr) return { kind: 'led', uv: hit.uv };
    return hit ? hitInfo.get(hit.object) : null;
  }
  const why = (w) => w === 'choosing' ? '선택 중. 파란 테두리에서 고르세요' : WHY_TEXT[w] || w;
  // v1.13.0 (user "선택하는 기능 있으면 그런식으로 모두 수정하라니까"): while a target is being chosen (돋보기 · 스티커 · 탐지기 ·
  //   합선기 card · the object menu) only the targets breathe blue; every other item / the dial / cards are off and refuse a click
  const choosingTarget = () => !!menu || (!!mode && mode !== 'judge');
  const myPickTurn = () => m && m.actor() === 0 && m.picked[0] === -1 && !busy;
  // what clicking `h` would do now ('' = allowed) — used by both the tooltip and the click
  function intent(h) {
    if (!m || !h) return null;
    if (h.kind === 'item') {
      const it = h.item; if (it.seat !== 0 || it.gone) return { act: null };
      const sk = it.skill;
      if ((sk === 'expose' || sk === 'detector') && m.second === 0) return { act: sk, w: 'judge_first_only' };   /* v1.24.0 my 후공 turn: no judging */
      if (it.used || it.busy || it.spent) return { act: sk, w: 'no_uses' };
      if (choosingTarget()) return { act: sk, w: 'choosing' };
      if (sk === 'expose') return { act: 'expose', w: busy ? 'not_your_turn' : m.judgeItemIssue(0, 'expose') };   // v1.8.0 any object, reusable
      if (sk === 'detector') return { act: 'detector', w: busy ? 'not_your_turn' : m.why_not(0, 'judge', 'detector') };
      if (sk === 'attention') return { act: 'attention', w: busy ? 'not_your_turn' : m.why_not(0, 'attention') };   // v1.11.0 two-step
      if (sk === 'swap') return { act: 'swap_ask', w: busy ? 'not_your_turn' : m.why_not(0, 'swap') };   // v1.29.0 asked after both picks (the LED board)
      return { act: sk, w: busy ? 'not_your_turn' : m.why_not(0, sk) };
    }
    if (h.kind === 'die_choice') return choiceDice.visible ? { act: 'choose_die', w: busy ? 'not_your_turn' : '' } : null;
    if (h.kind === 'card') {
      if (h.seat !== 0) return { act: null };
      if (choosingTarget()) return { act: 'pick', w: 'choosing' };
      return { act: 'pick', w: busy ? 'not_your_turn' : m.why_not(0, 'pick', h.card) };
    }
    if (h.kind === 'cell') {
      const c = h.cell; if (c.spot < 0) return { act: null };
      if (c.seat === 1) {
        if (mode === 'magnify') return { act: 'magnify_at', w: m.why_not(0, 'magnify', c.spot) };
        if (mode === 'expose') return { act: 'expose_at', w: c.gone ? 'bad_spot' : m.why_not(0, 'judge', 'spot:' + c.spot) };
        return { act: 'memo', w: '' };
      }
      if (mode === 'sticker') return { act: 'sticker_at', w: c.gone ? 'bad_spot' : m.why_not(0, 'sticker', c.spot) };
      if (mode === 'alarm_bluff' || mode === 'alarm_oneshot') {
        const action = mode === 'alarm_bluff' ? 'bluff' : 'oneshot';
        return { act: 'alarm_at', action, w: busy ? 'not_your_turn' : c.gone ? 'removed_object' : m.alarmIssue(0, action, c.spot) };
      }
      if (mode === 'oneshot') return { act: 'oneshot_at', w: busy ? 'not_your_turn' : c.gone ? 'bad_spot' : m.why_not(0, 'oneshot', c.spot) };
      if (mode === 'reset') { const on = resetPick.includes(c.spot);   // v1.21.0 리모컨: choose up to RESET_MAX new-point candidates
        return { act: 'reset_toggle', w: c.gone ? 'removed_object' : !on && resetPick.length >= RULES.RESET_MAX ? 'reset_count' : m.resetIssue(0, c.spot), on }; }
      if (choosingTarget()) return { act: 'cheat', w: 'choosing' };
      if (c.spot === m.point[0]) return { act: 'cheat', w: busy ? 'not_your_turn' : m.why_not(0, 'cheat') };
      // v1.4.0 not my point → a menu: [딴짓하기] [1회용 속임수] (allowed when either is)
      const wb = busy ? 'not_your_turn' : c.gone ? 'bad_spot' : m.why_not(0, 'bluff', c.spot);
      return { act: 'object_menu', w: wb, wb };
    }
    if (h.kind === 'star') return { act: starWaiting ? 'star_take' : null, w: '' };   // v1.21.0 the win ending's star piece
    if (h.kind === 'cup') {
      if (h.seat !== 0 || !m.dice) return { act: null };
      if (busy) return { act: 'roll', w: 'not_your_turn' };
      if (choosingTarget()) return { act: 'roll', w: 'choosing' };
      const choice = waitingDie() ? chosenDie : 'roll';
      return { act: 'roll', choice, w: m.why_not(0, 'pick', choice) };
    }
    if (h.kind === 'dial') return { act: 'dial', w: busy ? 'not_your_turn' : choosingTarget() ? 'choosing' : m.why_not(0, 'dial', Math.min(RULES.DIAL[1], m.dial + 1)) };   // v1.20.0 max RULES.DIAL[1] (2)
    return { act: null };
  }
  function tipFor(h) {
    if (!h) return null;
    if (h.kind === 'item') {
      const it = intent(h);
      const key = m.dice && h.item.prop === 'short_circuiter' ? 'short_circuiter_dice' : h.item.prop;
      const [name, desc] = ITEM_INFO[key] || [h.item.prop, ''];
      const body = key === 'block_sticker' && m.dice ? desc.replace('내기 전에', '굴리기 전에') : desc;
      return { title: (h.item.seat === 1 ? '상대 ' : '') + name, body, foot: h.item.seat === 0 && it?.w ? why(it.w) : '' };
    }
    if (h.kind === 'cell' && h.cell.spot >= 0) {
      const c = h.cell, name = SN(c.spot);
      if (c.seat === 1) return { title: `상대의 ${name}`, body: `메모: ${MEMO_KO[c.memo]}` };
      const w = intent(h)?.w;   // v1.28.0 why a click would be refused now (e.g. the magnifier watches my cheat object)
      return { title: `내 ${name}`, body: m.point[0] === c.spot ? '클릭하면 상대 결과를 엿본다.' : '클릭하면 의심 행동을 선택한다.', foot: w && w !== 'not_your_turn' ? why(w) : '' };
    }
    if (h.kind === 'cup') return { title: h.seat === 0 ? '내 주사위 통' : '상대의 주사위 통', body: '주사위 하나를 굴린다. 눈이 높은 쪽이 이긴다.' };
    if (h.kind === 'dial') {
      const [title, body] = ITEM_INFO.dial;
      return { title, body, foot: why(intent(h)?.w || '') };
    }
    if (h.kind === 'life_screen') return { title: '목숨', body: `내 목숨 ${m.hp[0]}개 / 상대 목숨 ${m.hp[1]}개` };
    return null;
  }
  let hover = null, lastPt = null, dragging = false, reHover = 0, hlKey = '';
  // v1.3.0 blue glow round the thing under the cursor (item, board object, card, cup)
  // v1.13.0 a copied card must not keep the outline layers (5 red · 6 yellow · 7 blue) of the card it was copied from while that card
  //   was outlined — the played card in the middle kept breathing blue while nothing could be done with it
  const noOutline = (o) => o.traverse(q => { for (const L of [5, 6, 7]) q.layers.disable(L); });
  const meshesIn = (o) => { const out = []; o.traverse(q => { if (q.isMesh) out.push(q); }); return out; };
  function setHover(h) {
    const key = !h ? '' : h.kind === 'item' ? 'i' + h.item.slot.id : h.kind === 'cell' ? 'c' + h.cell.slot.id + (h.cell.gone ? 'g' : '') : h.kind === 'card' ? `k${h.seat}${h.card}` : h.kind === 'cup' ? 'u' + h.seat : h.kind === 'dial' ? 'dial' : '';
    if (key === hlKey) return; hlKey = key;
    const list = !key ? null : h.kind === 'item' ? (h.item.gone ? null : h.item.meshes) : h.kind === 'cell' ? (h.cell.gone || !h.cell.meshes.length ? null : h.cell.meshes)
      : h.kind === 'card' ? racks[h.seat].cards[h.card] : h.kind === 'cup' ? meshesIn(cups[h.seat].cup) : h.kind === 'dial' ? dialMeshes : null;
    void list;   // v1.11.0 no hover glow any more — the thing rises a little instead
    for (const e of lifts.values()) e.want = 0;
    const e = liftable(h) ? liftEntry(h) : null; if (e) e.want = LIFT;
    log('INPUT', { action: 'hover_lift', target: key || 'none', lift_m: e ? LIFT : 0 }, 'DEBUG');
  }
  // which frames are on: my usable items/cells/dial now (same test as the click: intent().w === '')
  // v1.4.0 "흰색 선 깜빡이지 말고 그냥 나타났다 사라지게": plain on/off (v1.3.0 pulsed 9×/s); items in use: a solid line blinking on/off (v1.7.0)
  let flashT = 0, flashCount = -1;
  // v1.11.0 outline groups (post.js): blue = can be chosen now · yellow = in use · red = the chosen real card (합선기)
  let olKey = null, olLogKey = null, olMarked = '';
  const visMeshes = (list) => list.filter(o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; });
  const topCard = (i) => meshesIn(racks[0].stacks[i].layers[0]);
  const OL_ORDER = ['red', 'yellow', 'blue']; let olColour = new Map(), olKeptLog = '';   // v1.20.0 one outline colour per mesh
  function outlines() {
    const blue = [], yellow = [], red = [], gold = [], tag = [];
    for (const c of cells) if (mode === 'reset' && c.seat === 0 && resetPick.includes(c.spot) && c.meshes.length) { gold.push(...c.meshes); tag.push('g:' + SN(c.spot)); }   // v1.21.0 리모컨 picks: steady yellow
    for (const it of items) { if (it.frame.on) { blue.push(...it.meshes); tag.push('b:' + it.prop); } if (it.dash.on && !(it.stand && it.ghost)) { yellow.push(...it.meshes); tag.push('y:' + (it.seat ? 'opp_' : '') + it.prop); }
      else if (it.dash.on && it.stand && it.ghost?.visible && it.ghost.userData.sil) { yellow.push(...it.ghost.userData.sil); tag.push('y:' + (it.seat ? 'opp_' : '') + 'magnifier@shape'); } }   // v1.22.0   // v1.21.0 a standing magnifier: its picture's own blinking border instead
    for (const c of cells) if (c.frame.on && !c.gone && c.meshes.length && !(mode === 'reset' && c.seat === 0 && resetPick.includes(c.spot))) { blue.push(...c.meshes); tag.push('b:' + (c.seat ? 'opp_' : '') + SN(c.spot)); }
    if (dialFrame.on) { blue.push(...dialMeshes); tag.push('b:dial'); }
    if (starWaiting && star?.visible) { blue.push(star); tag.push('b:star'); }   // v1.21.0
    // v1.18.0 marked objects (「!」 before): red outline
    // v1.19.0 (user "빨간 테두리 깜박이는건 파란 테두리 서서히 깜박이는 거랑 동일하게 해"): no on/off blink — the red group breathes
    //   on the blue's 1.6 s cycle (post.js redPulse) as long as a marked object is outlined
    const marked = [];
    for (const c of cells) if (c.bang.visible && !c.gone && c.meshes.length) { const nm = (c.seat ? 'opp_' : 'me_') + SN(c.spot); marked.push(nm); red.push(...c.meshes); tag.push('r:!' + nm); }
    if (m && gameMode !== 'dice' && racks[0].g.visible) for (let i = 0; i < CARD_KEYS.length; i++) {
      const st = cardFrames[i].state; if (st === 'red') { red.push(...topCard(i)); tag.push('r:' + CARD_NAMES[i]); continue; }
      const t = st === 'blue' ? { w: '' } : intent({ kind: 'card', seat: 0, card: i }); if (st === 'blue' || (t && t.act === 'pick' && t.w === '')) { blue.push(...topCard(i)); tag.push('b:' + CARD_NAMES[i]); } }
    if (choiceDice.visible) {
      if (chosenDie > 0) { yellow.push(choiceMeshes[chosenDie - 1]); tag.push('y:die_' + chosenDie); }
      const eye = hover?.kind === 'die_choice' ? hover.eye : -1;
      if (eye > 0 && eye !== chosenDie) { blue.push(choiceMeshes[eye - 1]); tag.push('b:die_' + eye); }
    }
    if (m && gameMode === 'dice') { const t = intent({ kind: 'cup', seat: 0 }); if (t && t.act === 'roll' && t.w === '') { blue.push(...meshesIn(cups[0].cup)); tag.push('b:cup'); } }
    const key = tag.join(' '); if (key === olKey) return; olKey = key;
    // v1.20.0 (user "테두리 색깔 섞이지 않도록 해 이미 뜨고있는 색깔이 있으면 그걸로 계속 띄우면 돼"): one colour per mesh — a mesh
    //   asked for by two groups keeps the colour it already shows (olColour, from the last change); a new one takes red > yellow > blue.
    //   Before, post.js got it in two masks and drew the mixed colour (blue + red = purple, yellow + red = orange, …)
    const want = { red, yellow, blue }, sets = {}, res = { red: [], yellow: [], blue: [] }, kept = [];
    for (const k of OL_ORDER) sets[k] = new Set(want[k]);
    for (const o of new Set([...red, ...yellow, ...blue])) {
      const inG = OL_ORDER.filter(k => sets[k].has(o)); let c = inG[0];
      if (inG.length > 1) { const prev = olColour.get(o); if (prev && inG.includes(prev)) c = prev; kept.push(`${o.name || 'mesh'}:${inG.join('+')}→${c}`); }
      res[c].push(o);
    }
    olColour = new Map(); for (const k of OL_ORDER) for (const o of res[k]) olColour.set(o, k);
    if (kept.length && kept.join() !== olKeptLog) { olKeptLog = kept.join(); log('GAME', { step: 'outline_one_colour', meshes_in_two_groups: kept.length, sample: kept.slice(0, 3).join(' '), rule: 'keep the colour already shown, else red > yellow > blue', was: 'mixed in post.js' }); }
    outline({ blue: visMeshes(res.blue), yellow: visMeshes(res.yellow), red: visMeshes(res.red), gold: visMeshes(gold), redPulse: marked.length > 0 });
    const logKey = tag.filter(x => !x.startsWith('r:!')).join(' ') + '|' + marked.join('/'); if (logKey === olLogKey) return; olLogKey = logKey;
    if (marked.join('/') !== olMarked) { olMarked = marked.join('/'); log('GAME', { step: 'mark_outline', objects: olMarked || '-', look: 'red outline breathing like the blue (1.6 s, 0.3 → 1), vivid red', was: 'v1.18 blink 0.4 s on / 0.3 s off' }); }
    log('GAME', { step: 'outlines', style: 'breathing outline', blue: tag.filter(x => x[0] === 'b').map(x => x.slice(2)).join('/') || '-', yellow: tag.filter(x => x[0] === 'y').map(x => x.slice(2)).join('/') || '-', steady_yellow: tag.filter(x => x[0] === 'g').map(x => x.slice(2)).join('/') || '-', red: tag.filter(x => x[0] === 'r' && x[2] !== '!').map(x => x.slice(2)).join('/') || '-', marked: marked.join('/') || '-' });
  }
  // v1.11.0 hover = the thing rises a little in place (user "커서 올려놓을 때는 아이템 그자리에서 살짝 드는 걸로"): items, board
  //   objects, my top cards, my cup. Each lift moves the meshes straight up in world space (cur → want at LIFT_RATE); scenes that
  //   pick something up drop its lift first (carry), a new match / a restored cell starts at 0.
  const LIFT = 0.022, LIFT_RATE = 0.16;   // metres, metres per second
  function liftEntry(h) {
    const th = h.kind === 'item' ? h.item : h.kind === 'cell' ? h.cell : h.kind === 'card' && h.seat === 0 ? racks[0].stacks[h.card] : h.kind === 'cup' && h.seat === 0 ? cups[0] : null;
    if (!th) return null;
    if (!lifts.has(th)) lifts.set(th, { th, meshes: h.kind === 'item' ? h.item.meshes : h.kind === 'cell' ? h.cell.meshes : null, card: h.kind === 'card' ? th : null, cup: h.kind === 'cup' ? th : null, cur: 0, want: 0, name: h.kind === 'item' ? h.item.prop : h.kind === 'cell' ? 'cell:' + SN(h.cell.spot) : h.kind === 'card' ? 'card:' + CARD_NAMES[h.card] : 'cup' });
    return lifts.get(th);
  }
  const liftable = (h) => !!h && !busy && !mode?.startsWith?.('swap') && (h.kind === 'item' ? h.item.seat === 0 && !h.item.gone && !h.item.busy && !h.item.used && !h.item.spent && !h.item.stand
    : h.kind === 'cell' ? !h.cell.gone && h.cell.meshes.length > 0 : h.kind === 'card' ? h.seat === 0 && gameMode !== 'dice' : h.kind === 'cup' ? h.seat === 0 && !!m?.dice : false);
  function liftMove(e, d) {
    if (!d) return;
    if (e.card) { e.card.layers[0].position.y += d; return; }
    if (e.cup) { e.cup.holder.position.y += d; return; }
    for (const o of e.meshes) { if (!o.parent) continue; const w = o.getWorldPosition(V3(0, 0, 0)); w.y += d; o.position.copy(o.parent.worldToLocal(w)); }
  }
  function liftStep(dt) {
    for (const e of lifts.values()) { const want = busy ? 0 : e.want; if (e.cur === want) continue;
      const nx = e.cur < want ? Math.min(want, e.cur + LIFT_RATE * dt) : Math.max(want, e.cur - LIFT_RATE * dt); liftMove(e, nx - e.cur); e.cur = nx; }
  }
  /** put a lifted thing down at once (before a scene carries it, or the match resets its place) */
  function liftDrop(match, reset = false) { for (const e of lifts.values()) if (match(e)) { if (!reset) liftMove(e, -e.cur); e.cur = 0; e.want = 0; } }
  function updateFrames(dt) {
    if ((flashT += dt) > 0.12) { flashT = 0; let n = 0;
      for (const it of items) { const ok = !!m && !it.gone && !it.used && !it.spent && it.seat === 0 && (() => { const t = intent({ kind: 'item', item: it }); return t && t.act && t.w === ''; })(); it.frame.on = ok; n += ok; it.dash.on = it.used && !it.gone && !it.hiddenUse; }
      for (const c of cells) { const t = m && c.spot >= 0 && !menu ? intent({ kind: 'cell', cell: c }) : null; c.frame.on = !!(t && t.act && t.act !== 'memo' && t.w === '') || (menu && menu.c === c); c.frame.white = mode === 'magnify' && c.seat === 1; n += c.frame.on; }
      { const t = m ? intent({ kind: 'dial' }) : null; dialFrame.on = !!(t && t.w === ''); n += dialFrame.on; }
      if (n !== flashCount) { log('GAME', { step: 'usable_frames', on: n, style: 'breathe', items: items.filter(i => i.frame.on).map(i => i.prop).join('/') || '-', cells: cells.filter(c => c.frame.on).map(c => (c.seat ? 'opp:' : 'me:') + SN(c.spot)).join('/') || '-', dial: dialFrame.on, in_use: items.filter(i => i.dash.on).map(i => i.prop).join('/') || '-' }); flashCount = n; } }
    // v1.8.0 (user "선 나타났다가 나오는것 좀 서서히 하도록 해"): frames fade in/out (FADE s) and, while on, breathe in/out
    //   on the same 1.6 s cycle as the in-use line ("나왔다 안나왔다")
    // v1.11.0 (user "하얀선 표시로 하지말고 테두리 파란색 … 서서히 깜박이는 느낌으로 … 앞으로 선택 가능 표현으로 그렇게 다"): the line frames
    //   stay hidden — what can be chosen gets a breathing blue outline on its own meshes (outlines() below → post.js)
    for (const f of frames) { f.a = THREE.MathUtils.clamp((f.a || 0) + (f.on ? 1 : -1) * dt / FADE, 0, 1); f.g.visible = false; }
    for (const d of dashes) d.update(now);
    // v1.8.0 돋보기 choice: the opponent's selectable places breathe WHITE (user "선택 가능한거 하얀선 나왔다 안나왔다로 표시해")
    // v1.8.0 합선기 card borders: blue breathing = can be the real card now · red steady = chosen (my view only)
    for (const [i, cf] of cardFrames.entries()) {
      const st = gameMode !== 'dice' && swapReal === i ? 'red' : mode === 'swap' && m && m.why_not(0, 'swap', i) === '' ? 'blue' : '';
      if (st && st !== cf.state) { cf.mat.color.set(st === 'red' ? '#ff2a1a' : '#3aa0ff'); log('GAME', { step: 'swap_card_frame', card: CARD_NAMES[i], colour: st }); }
      if (st) cf.state = st;
      cf.g.visible = false; cf.state = st;   // v1.11.0 the card itself is outlined (blue = can be the real card, red = chosen)
    }
    // v1.22.0 the standing magnifier's picture: the in-use outline goes on its silhouette (outlines()) — log the switch only
    for (const it of items) { if (!it.ghost?.userData.sil) continue; const on = !!(it.ghost.visible && it.stand && it.dash.on);
      if (on !== !!it.silOn) { it.silOn = on; log('GAME', { step: 'magnifier_outline', seat: it.seat ? 'opponent' : 'me', on, look: 'breathing yellow like in-use, magnifier shape', was: 'v1.21 own blinking plane (read as a rectangle)' }); } }
    outlines(); liftStep(dt);
  }
  // ---------- v1.4.0 board-object menu: [딴짓하기] [1회용 속임수] next to the clicked object ----------
  const menuEl = typeof document !== 'undefined' ? document.getElementById('obj-menu') : null;
  let menu = null, resetPick = [];   // v1.21.0 리모컨 candidates (spots)
  function openMenu(c, t) {
    if (!menuEl) return;
    menu = { c, wb: t.wb };   // v1.21.0 the reasons go to the LED board too
    menuEl.querySelector('em').textContent = '내 ' + SN(c.spot);
    const set = (id, w, ok) => { const b = menuEl.querySelector(id); b.disabled = !!w; b.querySelector('small').textContent = w ? why(w) : ok; };
    set('#m-bluff', t.wb, `가짜 흔적을 남긴다. 남은 의심 행동 ${m.bluffs_room(0)}회`);
    const p = c.bang.getWorldPosition(new THREE.Vector3()).project(cam), r = canvas.getBoundingClientRect();
    const x = r.left + (p.x + 1) / 2 * r.width, y = r.top + (1 - p.y) / 2 * r.height;
    menuEl.hidden = false;
    const mw = menuEl.offsetWidth || 180, mh = menuEl.offsetHeight || 110;
    menuEl.style.left = Math.max(8, Math.min(innerWidth - mw - 8, x + 24)) + 'px'; menuEl.style.top = Math.max(8, Math.min(innerHeight - mh - 8, y - mh / 2)) + 'px';
    log('INPUT', { action: 'object_menu', spot: SN(c.spot), bluff: t.wb || 'ok', at: `${Math.round(x)},${Math.round(y)}` });
  }
  function closeMenu() { if (menuEl) menuEl.hidden = true; menu = null; }
  function menuPick(kind) {
    if (!menu || !m) return; const c = menu.c; closeMenu();
    const w = busy ? 'not_your_turn' : m.why_not(0, kind, c.spot);
    if (w) { N('사용 불가. ' + why(w), 'info'); log('INPUT', { action: kind, refused: w }); return; }
    log('INPUT', { action: kind, target: '0:' + SN(c.spot), via: 'menu' });
    m.act_by(0, kind, c.spot); pump();
  }
  if (menuEl) menuEl.querySelector('#m-bluff').onclick = () => menuPick('bluff');
  // what the automatic view (main.js) needs: am I choosing something now? (frames on, a target being picked, the judge question, the menu)
  function choosingWhy() {
    if (!m || busy || m.is_over()) return '';
    if (menu) return 'menu'; if (mode) return 'mode:' + mode; if (flashCount > 0) return 'usable:' + flashCount; return '';
  }
  function onMove(e) {
    lastPt = { clientX: e.clientX, clientY: e.clientY };
    hover = under(e);
    const tip = tipFor(hover);
    hud.tip(tip, e.clientX, e.clientY);
    turnLed?.info(tip);   // v1.16.0 the LED board explains what the pointer is on
    setHover(hover);
    const it = intent(hover), lb = hover?.kind === 'led' ? turnLed.hit(hover.uv) : null;
    turnLed?.hover(lb?.on ? lb.id : '');   // v1.21.0 a board button lights up under the pointer
    canvas.style.cursor = lb?.on || (it && it.act && (it.act === 'memo' || it.w === '')) ? 'pointer' : '';
  }
  // returns true when the click was a game action
  function onClick(e) {
    const h = under(e);
    if (h?.kind === 'led') { const b = turnLed.hit(h.uv); if (b) { ledPress(b.id, 'board'); return true; } }   // v1.21.0 before the menu closes
    if (menu) { closeMenu(); return true; }   // a click outside the menu closes it
    return act(h);
  }
  // v1.21.0 the LED board's game UI: what to show (ledUi, every frame — redrawn only on a change) and its buttons (ledPress)
  function ledUi() {
    const u = { prompt: '', sub: '', peek: '', note: null, buttons: [] };
    if (!m) return u;
    if (peek !== -1 && peek !== null && peek !== undefined && m.phase !== Phase.REVEALED && !m.is_over()) {
      u.peek = typeof peek === 'object' ? `상대 주사위: ${DICE.label(peek)}` : `상대 카드: ${CARD_NAMES[peek]}`;
      if (m.dice) u.peekEye = peek.dice[0];
      else u.peekCard = peek;
    }
    if (lastNote && now - lastNote.t < 5) u.note = lastNote;
    if (busy || m.is_over()) return u;
    if (menu) {
      u.prompt = `내 ${SN(menu.c.spot)}`;
      u.sub = menu.wb ? why(menu.wb) : `가짜 흔적을 남긴다. 남은 의심 행동 ${m.bluffs_room(0)}회`;
      u.buttons = [{ id: 'bluff', label: '의심 행동', on: !menu.wb }, { id: 'cancel', label: '취소', on: true }];
    } else if (mode === 'alarm_pick') {
      u.prompt = '경보로 가릴 행동을 고르세요';
      u.buttons = [
        { id: 'alarm_cheat', label: '속임수', on: !m.alarmIssue(0, 'cheat') },
        { id: 'alarm_bluff', label: '의심 행동', on: cells.some(c => c.seat === 0 && !c.gone && !m.alarmIssue(0, 'bluff', c.spot)) },
        { id: 'alarm_oneshot', label: '1회용 속임수', on: !m.alarmIssue(0, 'oneshot') },
        { id: 'cancel', label: '취소', on: true },
      ];
    } else if (mode === 'reset') {
      u.prompt = '초기화할 내 물건을 2개 고르세요';
      u.sub = resetPick.length ? resetPick.map(SN).join(', ') : '선택 대상 0개';
      u.buttons = [{ id: 'reset_apply', label: `적용 (${resetPick.length}/2)`, on: resetPick.length === RULES.RESET_MAX }, { id: 'cancel', label: '취소', on: true }];
    } else if (m.phase === Phase.SWAP && m.first === 0 && (mode === null || mode === 'swap_pick')) {
      // v1.29.0 (user "합선기는 결과 확인 전에 사용 가능한 걸로 하고 사용여부 물어보도록 해"): both cards are down, the result is next
      if (mode === 'swap_pick') {
        u.prompt = `바꿔칠 카드를 고르세요 (낸 카드: ${CARD_NAMES[m.picked[0]]})`;
        u.buttons = [...m.swap_targets(0).map(c => ({ id: 'swap_to_' + c, label: CARD_NAMES[c], on: true })), { id: 'cancel', label: '취소', on: true }];
      } else {
        u.prompt = '합선기를 사용할까요?';
        u.sub = `결과 공개 직전 정전 중에 ${m.dice ? '내 주사위 눈을' : '낸 카드를'} 바꿔치기한다 (경기당 1번)`;
        u.buttons = [{ id: 'swap_use', label: '사용', on: true }, { id: 'swap_no', label: '사용 안 함', on: true }];
      }
    } else if (mode === 'swap_dice') {
      u.prompt = '바꿔치기할 주사위 눈을 고르세요';
      u.buttons = [{ id: 'cancel', label: '취소', on: true }];
      u.hideAction = true;
      u.note = null;
    } else if (mode && mode !== 'judge') {
      u.prompt = statusLine().prompt; u.buttons = [{ id: 'cancel', label: '취소', on: true }];
    } else if (m.judgeOpen[0]) {
      u.prompt = m.used_items[0].has('expose') ? '이번 턴 탐지기 사용 완료' : `남은 탐지 횟수 ${m.left.expose[0]}회`;
      u.buttons = [{ id: 'pass', label: '넘어가기', on: true }];
    } else if (m.actor() === 0 && m.second === 0 && m.picked[0] === -1) {
      u.prompt = `남은 의심 행동 ${m.bluffs_room(0)}회`;
      const subs = [];
      if (m.no_bluff[0]) subs.push(`돋보기 감시: 내 ${SN(m.no_bluff[0].spot)} (속임수·의심 행동 불가)`);   // v1.28.0 속임수 too
      if (m.bluff_limit[0]) subs.push('테이저건: 아이템 사용 금지');   // v1.28.0
      if (subs.length) u.sub = subs.join('\n');
    }
    return u;
  }
  function startAlarmAction(action, spot) {
    const result = m.alarm_by(0, action, spot);
    if (!result.ok) { N('사용 불가. ' + why(result.why), 'info'); return; }
    mode = null;
    ownAlarmPresentation = true;
    pump();
  }
  function ledPress(id, via = 'board') {
    log('INPUT', { action: 'led_button', button: id, via });
    switch (id) {
      case 'pass': pass(); break;
      case 'cancel': cancel(); break;
      case 'bluff': menuPick(id); break;
      case 'reset_apply': resetApply(); break;
      case 'swap_use': swapUse('board'); break;
      case 'swap_no': if (m?.phase === Phase.SWAP && !busy) { log('INPUT', { action: 'swap', answer: 'no' }); mode = null; m.swap_by(0, 'pass'); pump(); } break;
      case 'alarm_cheat': if (mode === 'alarm_pick' && !busy) startAlarmAction('cheat'); break;
      case 'alarm_bluff': case 'alarm_oneshot':
        if (mode === 'alarm_pick' && !busy) mode = id;
        break;
      default:
        if (id.startsWith('swap_to_') && mode === 'swap_pick' && !busy) { const c = Number(id.slice(8)); const r = m.swap_by(0, c); log('INPUT', { action: 'swap', to: CARD_NAMES[c], ok: r.ok, why: r.why || '-' }); if (r.ok) { mode = null; pump(); } else N(why(r.why)); break; }
        log('INPUT', { action: 'led_button', button: id, result: 'unknown' }, 'WARNING');
    }
  }
  // v1.29.0 [사용] on the 합선기 question (or a click on the item): RPS → the card buttons, dice → the 6 dice under the board
  function swapUse(via) {
    if (!m || busy || m.phase !== Phase.SWAP || m.first !== 0) return;
    const it = itemOf(0, 'swap'); if (it) markUsed(it);
    mode = m.dice ? 'swap_dice' : 'swap_pick';
    log('INPUT', { action: 'swap', answer: 'use', via, next: mode });
  }
  function resetApply() {
    if (mode !== 'reset' || !m) return;
    const w = busy ? 'not_your_turn' : m.why_not(0, 'reset', resetPick);
    if (w) { N('사용 불가. ' + why(w), 'info'); log('INPUT', { action: 'reset_apply', refused: w, chosen: resetPick.map(SN).join('/') }); return; }
    const pick = resetPick.slice(); mode = null; resetPick = [];
    log('INPUT', { action: 'reset_apply', chosen: pick.map(SN).join('/'), n: pick.length }); m.act_by(0, 'reset', pick); pump();
  }
  /** v1.13.0 one click on a thing (the mouse path and the test hook debugAct share it) */
  function act(h) {
    const it = intent(h);
    if (!it || !it.act) return false;
    if (it.act !== 'memo' && it.w) {
      N('사용 불가. ' + why(it.w), 'info');
      log('진행', { 대상: '나', 상태: '사용 불가', 동작: ITEM_INFO[h.item?.prop]?.[0] ?? it.act, 이유: why(it.w) });
      return true;
    }
    log('INPUT', { action: it.act, target: h.kind === 'cell' ? `${h.cell.seat}:${SN(h.cell.spot)}` : h.kind === 'card' ? CARD_NAMES[h.card] : h.item?.prop || h.kind });
    switch (it.act) {
      case 'pick':
        m.pick_by(0, h.card); mode = null; break;
      case 'choose_die':
        if (mode !== 'swap_dice') chosenDie = h.eye;
        else {
          const outcome = m.swap_by(0, h.eye);
          if (!outcome.ok) { N(why(outcome.why)); return true; }
          log('INPUT', { action: 'swap', to_eye: h.eye, via: 'die' });
          mode = null;
        }
        break;
      case 'swap_ask': swapUse('item'); break;   // v1.29.0 the 합선기 item = the same as [사용] on the board
      case 'roll': {
        m.pick_by(0, it.choice);
        chosenDie = -1;
        mode = null;
        break;
      }
      case 'attention': mode = 'alarm_pick'; break;
      case 'alarm_at': startAlarmAction(it.action, h.cell.spot); return true;
      case 'magnify': mode = 'magnify'; magnifyStart(); break;
      case 'oneshot': mode = 'oneshot'; enqueue(() => takeOneShot(h.item)); break;
      case 'oneshot_at': m.act_by(0, 'oneshot', h.cell.spot); mode = null; break;
      case 'sticker': mode = 'sticker'; stickerHold(); break;   // v1.17.0 lifted first
      case 'expose': mode = 'expose'; break;
      case 'reset': mode = 'reset'; resetPick = []; log('GAME', { step: 'remote_choose', max: RULES.RESET_MAX }); break;   // v1.21.0
      case 'reset_toggle': { const sp = h.cell.spot, i = resetPick.indexOf(sp); if (i >= 0) resetPick.splice(i, 1); else resetPick.push(sp);
        log('GAME', { step: 'remote_pick', spot: SN(sp), on: i < 0, chosen: resetPick.map(SN).join('/') || '-', of: RULES.RESET_MAX, outline: 'steady yellow' }); break; }
      case 'magnify_at': m.act_by(0, 'magnify', h.cell.spot); mode = null; break;
      case 'sticker_at': m.act_by(0, 'sticker', h.cell.spot); mode = null; break;
      case 'expose_at': mode = null; m.judge_by(0, 'spot:' + h.cell.spot, 'click'); break;
      case 'detector': m.judge_by(0, 'detector', 'click'); break;
      case 'star_take': starTake(); return true;   // v1.21.0
      case 'memo': {
        const c = h.cell;
        c.memo = MEMO[(MEMO.indexOf(c.memo) + 1) % MEMO.length];
        drawCells();
        break;
      }
      case 'cheat': m.act_by(0, 'cheat'); break;
      case 'bluff': m.act_by(0, 'bluff', h.cell.spot); break;
      case 'object_menu': openMenu(h.cell, it); return true;
      case 'dial': dialStep(+1); break;
      default: m.act_by(0, it.act); break;
    }
    pump(); return true;
  }
  function hitOf(q) {
    if (!q) return null;
    if (q.kind === 'item') { const it = items.find(i => i.seat === (q.seat || 0) && i.prop === q.prop); return it ? { kind: 'item', item: it } : null; }
    if (q.kind === 'cell') { const c = cellAt(q.seat, q.spot); return c ? { kind: 'cell', cell: c } : null; }
    if (q.kind === 'card') return { kind: 'card', seat: q.seat || 0, card: q.card };
    if (q.kind === 'die_choice') return { kind: 'die_choice', eye: q.eye };
    if (q.kind === 'cup') return { kind: 'cup', seat: q.seat || 0 };
    if (q.kind === 'star') return { kind: 'star' };   // v1.21.0
    return q.kind === 'dial' ? { kind: 'dial' } : null;
  }
  function dialStep(d) {
    if (choosingTarget()) { N(why('choosing'), 'info'); return; }
    if (!myPickTurn()) { N('다이얼은 선택 전에만 사용 가능', 'info'); return; }
    let v = m.dial + d; if (v > RULES.DIAL[1]) v = RULES.DIAL[1];   // v1.20.0 up to 2 only (once per match — the rules refuse the rest)
    const w = m.why_not(0, 'dial', v);
    if (w) { N(why(w), 'info'); return; }
    m.act_by(0, 'dial', v); pump();
  }
  function onWheel(e) { const h = under(e); if (h?.kind !== 'dial') return false; dialStep(e.deltaY < 0 ? 1 : -1); return true; }
  function cancel() { if (menu) { closeMenu(); N('선택 취소'); return true; } if (mode && mode !== 'judge') { if (mode === 'swap' || mode === 'swap_dice' || mode === 'swap_pick') { swapReal = -1; const it = itemOf(0, 'swap'); if (it) it.used = false; } if (mode === 'magnify') magnifyCancel(); if (mode === 'sticker') stickerDrop('cancel'); if (mode === 'oneshot') returnOneShot(); if (mode === 'reset') resetPick = []; mode = m?.judgeOpen[0] ? 'judge' : null; N('선택 취소'); return true; } return false; }
  function pass() { if (!busy && m?.judgeOpen[0]) { m.judge_by(0, 'pass', 'button'); mode = null; pump(); } }
  const pump = () => {
    for (const ev of m.pop_events()) {
      const record = history && describeMatchEvent(m, ev);
      present(ev);
      if (record) enqueue(() => history.record(record));
    }
  };

  // ---------- per frame ----------
  function update(t, dt) {
    now = t;
    // v1.12.0 a tween can never hold the presenter: a bad duration (NaN / ≤0) ends it at once, an update that throws is logged and
    //   ends it (v1.11.0 e2e: the presenter queue stalled for good in an opponent item scene, busy=4 with 2 tweens left)
    for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i], k = w.dur > 0 ? Math.min(1, (now - w.t0) / w.dur) : 1;
      let done = !(k < 1);
      try { w.fn(w.ease(done ? 1 : k)); } catch (e) { done = true; log('GAME', { step: 'tween_error', error: e.message, at: (e.stack || '').split('\n')[1]?.trim() }, 'ERROR'); }
      if (done) { tweens.splice(i, 1); w.r(); } }
    for (let i = timers.length - 1; i >= 0; i--) if (now >= timers[i].at) { timers[i].r(); timers.splice(i, 1); }
    if (m && !busy) { m.tick(dt); pump(); }
    if (!busy && idleWaiters.length) idleWaiters.splice(0).forEach(r => r());   // v1.13.0 연출 보기: the scripted step waits for the presenter
    for (const c of cells) if (c.bang.visible) { const a = now - (c.bang.userData.t0 || 0); c.bang.position.y = c.bang.userData.y0 + Math.sin(now * 3 + c.spot) * 0.008; c.bang.scale.setScalar(Math.min(1, a * 5) * 0.085); }
    // the scene changes under a still cursor (items vanish, racks move) → refresh the tooltip 4× a second
    if (lastPt && !dragging && (reHover += dt) > 0.25) { reHover = 0; onMove(lastPt); }
    updateCars(); updateFrames(dt); sinkStep(dt); turnLed?.update(now);   // v1.14.0 cards sink / rise · LED pulse on my turn
    if (menu && (busy || !myPickTurn())) closeMenu();
    if (OP) OP.setPain(m && m.bluff_limit[1] ? 1 : 0);   // 테이저건: the prisoner hurts for the whole effect (v1.11.0: 2 turns)
    shake = Math.max(0, shake - dt * 1.4); flash = Math.max(0, flash - dt * 2.2);
    hud.flash(flash);
    hud.status(statusLine());
    updateDieChoices();
    updateItemCounts();
    if (waitingDie()) turnLed?.set('mine', '내 차례', chosenDie < 0 ? '전광판 아래 주사위를 고르세요' : `선택한 눈 ${chosenDie}`);
    turnLed?.ui(ledUi());   // v1.21.0
    { const f = m ? m.hp[0] / m.cfg.hp : 1, lv = !m || m.hp[0] <= 0 ? 0 : f <= 0.25 ? 2 : f <= 0.5 ? 1 : 0;   // v1.21.0 low-HP sight (HP 0: the collapse owns the view)
      if (lv !== hurtLv) { log('GAME', { step: 'hurt_view', hp: m ? `${m.hp[0]}/${m.cfg.hp}` : '-', level: lv, look: ['clear', 'edge blur pulsing (≤50%)', 'edge blur + red pulsing (≤25%)'][lv] }); hurtLv = lv; hud.hurt?.(lv); } }
  }
  let hurtLv = 0;
  // ---------- v1.13.0 연출 보기 (user 2026-12-07 "아래 내용 버튼으로 쉽게 확인할 수 있도록 해봐 -각 아이템, 물건 사용 시 연출
  //   -전기충격(상대, 나 따로), 결과 확인 등 모든 게임 상호작용 연출") ----------
  // Each button plays one scene through the real path: a sandbox match (the opponent AI off, who starts fixed) and scripted rules
  // calls for both seats, so the presenter (present → itemScene / objectScene / reveal / zap …) runs exactly as in a game. Board
  // objects and the shock alone use the scene hooks directly. When a sandbox demo ends the AI is put back and the match goes on.
  let sandboxBrain = null, demoRunning = '';
  const idleWaiters = [];
  const idle = () => new Promise(r => { pump(); idleWaiters.push(r); });
  const other = (sp, avoid = []) => { for (let i = 1; i <= spotNames.length; i++) { const k = (sp + i) % spotNames.length; if (!avoid.includes(k)) return k; } return sp; };
  // seat 0 card vs seat 1 card for a wanted result for seat 0 (rps): lose = 바위 vs 보 · win = 보 vs 바위 · draw = 바위 vs 바위
  const CARDS_FOR = { lose: [0, 1], win: [1, 0], draw: [0, 0] };
  const DEMO_ITEMS = [['bluff_limit', '테이저건'], ['block', '전파차단기'], ['magnify', '돋보기'], ['swap', '합선기 (소등 바꿔치기)'], ['detector', '거짓말탐지기'],
    ['expose', '탐지기 — 적중'], ['expose_miss', '탐지기 — 빗나감'], ['attention', '경보 스위치'], ['reset', '리모컨'], ['sticker', '탐지 차단 스티커']];
  function demoList() {
    const L = [];
    for (const [k, nm] of DEMO_ITEMS) { L.push({ id: 'me_' + k, group: '아이템 — 내가 사용', label: nm }); L.push({ id: 'op_' + k, group: '아이템 — 상대가 사용', label: nm }); }
    for (let sp = 0; sp < spotNames.length; sp++) { L.push({ id: 'obj_me_' + sp, group: '물건 — 내가 손댐', label: spotNames[sp] }); L.push({ id: 'obj_op_' + sp, group: '물건 — 상대가 손댐', label: spotNames[sp] }); }
    L.push({ id: 'zap_me', group: '전기충격', label: '나 (−2)' }, { id: 'zap_op', group: '전기충격', label: '상대 (−2)' }, { id: 'die_me', group: '전기충격', label: '나 — 생명력 0 (쓰러짐)' }, { id: 'die_op', group: '전기충격', label: '상대 — 생명력 0 (쓰러짐)' }, { id: 'win_end', group: '전기충격', label: '승리 엔딩 (별 조각 클릭)' }, { id: 'dial_zap', group: '전기충격', label: '다이얼 2 → 내가 짐' });
    L.push({ id: 'res_win', group: '결과 확인', label: '카드 — 내가 이김' }, { id: 'res_lose', group: '결과 확인', label: '카드 — 내가 짐 (넘어가기)' }, { id: 'res_draw', group: '결과 확인', label: '카드 — 비김' },
      { id: 'res_dice', group: '결과 확인', label: '주사위 공개' });
    L.push({ id: 'cheat_me', group: '속임수와 의심 행동', label: '내 속임수 (엿보기)' }, { id: 'cheat_op', group: '속임수와 의심 행동', label: '상대 속임수 빨간 테두리' },
      { id: 'bluff_me', group: '속임수와 의심 행동', label: '내 의심 행동에 빨간 테두리' }, { id: 'bluff_op', group: '속임수와 의심 행동', label: '상대 의심 행동에 빨간 테두리' },
      { id: 'oneshot_me', group: '속임수와 의심 행동', label: '1회용 속임수 (나)' }, { id: 'magnify_hit', group: '속임수와 의심 행동', label: '감시하는 칸에서 상대 속임수' });
    return L;
  }
  async function demo(id) {
    if (demoRunning) { N(`연출 보기 — 「${demoRunning}」 이 끝난 뒤에 누르세요`, 'info'); log('DEMO', { step: 'refused', id, why: 'busy', running: demoRunning }, 'WARNING'); return false; }
    const d = demoList().find(x => x.id === id); if (!d) { log('DEMO', { step: 'refused', id, why: 'unknown id' }, 'WARNING'); return false; }
    demoRunning = d.group + ': ' + d.label; const t0 = performance.now();
    log('DEMO', { step: 'start', id, scene: demoRunning });
    try { await demoRun(id); }
    catch (e) { log('DEMO', { step: 'error', id, error: e.message, at: (e.stack || '').split('\n')[1]?.trim(), next: 'press 새 경기 and try again' }, 'ERROR'); N('연출 보기 실패 — 새 경기를 누르고 다시 해 보세요', 'bad'); }
    finally {
      if (sandboxBrain && m && !m.brains[1]) {   // the opponent plays again from here (its plan for the phase it is in, or its judge)
        m.brains[1] = sandboxBrain; sandboxBrain = null;
        if ((m.phase === Phase.FIRST_PICK || m.phase === Phase.SECOND_PICK) && m.actor() === 1) m.plan[1] = m._make_plan(1, m.phase);
        if (m.phase === Phase.REVEALED && m.judgeOpen[1]) m._ai_judge(1);
        pump(); log('DEMO', { step: 'ai_back', phase: m.phase, actor: m.actor(), note: 'the sandbox match goes on as a normal game' });
      }
      log('DEMO', { step: 'end', id, scene: demoRunning, ms: Math.round(performance.now() - t0) }); demoRunning = '';
    }
    return true;
  }
  async function demoRun(id) {
    const go = async (f) => { const r = f(); if (r && r.ok === false) log('DEMO', { step: 'rules_refused', why: r.why }, 'WARNING'); await idle(); return r; };
    const pk = async (seat, c) => { await go(() => m.pick_by(seat, m.dice ? (seat === m.second && m.cheated ? DICE.winningChoice(m.info) : 'roll') : c));
      if (m.phase === Phase.SWAP) await go(() => m.swap_by(m.first, 'pass')); };   // v1.29.0 demos answer the 합선기 question with 'no'
    const finishJudging = async () => {
      for (const seat of [0, 1]) if (m.judgeOpen[seat]) await go(() => m.judge_by(seat, 'pass', 'demo'));
    };
    const sb = async (first, mode) => { newMatch(4242 + first, { first, ai: false, mode: mode || gameMode }); await idle(); };
    const startReview = async (reviewer, useCheat = false) => {   /* v1.24.0 the reviewer is the 선공; the 후공 may cheat */
      const second = 1 - reviewer;
      await sb(reviewer, 'rps');
      await pk(reviewer, 0);
      if (useCheat) await go(() => m.act_by(second, 'cheat'));
      await pk(second, 2);
    };
    if (id.startsWith('obj_')) { const seat = id[4] === 'm' ? 0 : 1, sp = +id.split('_')[2];
      await new Promise(r => enqueue(async () => { await objectScene(seat, sp); r(); })); await idle(); return; }
    if (id === 'die_me' || id === 'die_op') { const l = id === 'die_me' ? 0 : 1; await sb(0);   // v1.15.0 collapse at HP 0, then back to a fresh table
      await new Promise(r => enqueue(async () => { await zap(l, 2); await collapse(l === 0 ? [0, 5] : [5, 0]); await sleep(1.2); r(); })); await idle(); await sb(0); return; }
    if (id === 'win_end') { await sb(0);   // v1.21.0 the win ending (the star piece waits for a click)
      await new Promise(r => enqueue(async () => { await zap(1, 2); await collapse([5, 0]); led('win', 'WIN', '상대 쓰러짐'); await winEnding({ hp: [5, 0] }); await sleep(1.5); r(); })); await idle(); black(0); hud.over(null); await sb(0); return; }
    if (id === 'zap_me' || id === 'zap_op') { const l = id === 'zap_me' ? 0 : 1; await new Promise(r => enqueue(async () => { await zap(l, 2); r(); })); await idle(); return; }
    const me = id.startsWith('me_'), seat = me ? 0 : 1, k = id.replace(/^(me|op)_/, '');
    switch (me || id.startsWith('op_') ? k : id) {
      case 'bluff_limit': case 'block': await sb(seat); await go(() => m.act_by(seat, k)); return;
      case 'magnify': await sb(seat); await go(() => m.act_by(seat, 'magnify', other(m.point[1 - seat]))); return;
      case 'swap': await sb(seat, 'rps'); await pk(seat, 0); await go(() => m.pick_by(1 - seat, 1)); await go(() => m.swap_by(seat, 2)); await finishJudging(); return;   // v1.29.0 asked after both picks: 바위 → 가위 beats 보
      case 'detector': await startReview(seat, k === 'detector'); await go(() => m.judge_by(seat, 'detector', 'demo')); await finishJudging(); return;
      case 'expose': await startReview(seat, k === 'detector'); await go(() => m.judge_by(seat, 'spot:' + m.point[1 - seat], 'demo')); await finishJudging(); return;
      case 'expose_miss': await startReview(seat); await go(() => m.judge_by(seat, 'spot:' + other(m.point[1 - seat], [m.point[1 - seat]]), 'demo')); await finishJudging(); return;
      case 'attention': await sb(1 - seat); await pk(1 - seat, 0);
        await go(() => m.alarm_by(seat, 'bluff', other(m.point[seat])));
        return;
      case 'reset': await sb(1 - seat); await pk(1 - seat, 0); await go(() => m.act_by(seat, 'reset')); return;
      case 'sticker': await sb(1 - seat); await pk(1 - seat, 0); await go(() => m.act_by(seat, 'sticker', seat === 0 ? other(m.point[0]) : m.point[1])); return;
      case 'dial_zap': await sb(0, 'rps'); await go(() => m.act_by(0, 'dial', 2)); await pk(0, 0); await pk(1, 1); await finishJudging(); return;
      case 'res_win': case 'res_lose': case 'res_draw': { const [a, b] = CARDS_FOR[id.slice(4)]; await sb(0, 'rps'); await pk(0, a); await pk(1, b); await finishJudging(); return; }
      case 'res_dice': await sb(0, 'dice'); await pk(0); await pk(1); await finishJudging(); return;
      case 'cheat_me': await sb(1); await pk(1, 0); await go(() => m.act_by(0, 'cheat')); return;
      case 'cheat_op': await sb(0); await pk(0, 0); await go(() => m.act_by(1, 'cheat')); return;
      case 'bluff_me': await sb(1); await pk(1, 0); await go(() => m.act_by(0, 'bluff', other(m.point[0]))); return;
      case 'bluff_op': await sb(0); await pk(0, 0); await go(() => m.act_by(1, 'bluff', other(m.point[1]))); return;
      case 'oneshot_me': await sb(1); await pk(1, 0); await go(() => m.act_by(0, 'oneshot', other(m.point[0]))); return;
      case 'magnify_hit': { await sb(0); const sp = other(m.point[1]); await go(() => m.act_by(0, 'magnify', sp)); await pk(0, 0); await go(() => m.act_by(1, 'oneshot', sp)); return; }   // v1.21.0 a 딴짓 is refused under the magnifier now → 1회용 on the watched object
      default: throw new Error('no script for ' + id);
    }
  }
  function statusLine() {
    if (!m) return { banner: '', prompt: '' };
    const role = m.first === 0 ? '내가 먼저' : '상대가 먼저';
    const banner = m.is_over() ? '경기 끝' : `${MODE_NAMES[m.mode]} ${m.round_index + 1}판에서 ${role} 냅니다. 내 목숨은 ${m.hp[0]}, 상대 목숨은 ${m.hp[1]}입니다. 다이얼은 ${m.dial}입니다`;
    let prompt = '';
    if (!busy) {
      if (mode === 'swap') prompt = '바꿔치기할 카드를 고르세요';
      else if (mode === 'swap_dice') prompt = '바꿔치기할 주사위 눈을 고르세요';
      else if (mode === 'magnify') prompt = '돋보기로 감시할 상대 물건을 고르세요';
      else if (mode === 'alarm_bluff') prompt = '의심 행동을 할 내 물건을 고르세요';
      else if (mode === 'alarm_oneshot') prompt = '1회용 속임수에 쓸 내 물건을 고르세요';
      else if (mode === 'oneshot') prompt = '1회용 속임수 장치를 사용할 내 물건을 고르세요';
      else if (mode === 'sticker') prompt = '스티커를 붙일 내 물건을 고르세요';
      else if (mode === 'reset') prompt = '옮길 위치를 최대 두 개 고르세요';
      else if (mode === 'expose') prompt = '탐지기로 검사할 상대 물건을 고르세요';
      else if (m.judgeOpen[0]) prompt = '탐지 대기';
      else if (m.actor() === 0 && !waitingDie()) prompt = m.dice ? '주사위 통을 굴리세요' : '카드를 고르세요';
      else if (m.actor() === 1) prompt = '상대가 고르는 중입니다';
    }
    return { banner, prompt, judge: !!(m.judgeOpen[0] && !busy), cancel: !!(mode && mode !== 'judge') };
  }
  return {
    newMatch, update, onMove, onClick, onWheel, cancel, pass, setMode, get mode() { return gameMode; }, cups,
    setAiLevel(level) { aiLevel = Object.hasOwn(RULES.LEVELS, level) ? level : 'mid'; },
    /** v1.29.0 items per turn from the settings (0 = no limit) — from the next match, like the AI level */
    setItemLimit(n) { const was = itemLimit; itemLimit = Math.max(0, Number(n) | 0); log('GAME', { step: 'item_turn_limit_set', limit: itemLimit || 'none', was: was || 'none', applies: 'next match' }); },
    get itemLimit() { return itemLimit; },
    get choosing() { return choosingWhy() !== ''; }, get choosingWhy() { return choosingWhy(); }, get menuOpen() { return !!menu; }, menuPick, dashes, get lifted() { return [...lifts.values()].filter(e => e.cur > 0.005).map(e => e.name); },
    setDrag(on) { dragging = on; if (on) { lastPt = null; setHover(null); } }, frames,
    /** test hook: show an inspection result on a place without playing to it */
    /** v1.13.0 test hook: the click on a thing, without the mouse — { kind:'item', prop } · { kind:'cell', seat, spot } · { kind:'card', card } · { kind:'cup' } · { kind:'dial' } */
    demos: () => demoList(), demo, get demoRunning() { return demoRunning; },   // v1.13.0 연출 보기
    debugAct(q) { return act(hitOf(q)); }, debugIntent(q) { return intent(hitOf(q)); }, get selMode() { return mode; }, get outlineTags() { return olKey || ''; },
    debugInspect(seat, spot, hit) { return inspected(cellAt(seat, spot), hit, 1 - seat); },
    /** test hook: play an item scene (skill as rules.js names it) or a board-object scene without the rules */
    debugScene(skill, seat, ev = {}) { return new Promise(r => enqueue(async () => { if (skill === 'object') await objectScene(seat, ev.spot); else await itemScene(skill, seat, ev); r(); })); },
    get match() { return m; }, get busy() { return busy; },
    get focus() { return focus; },
    setFocusSettled(settled) { focusSettled = settled; },
    /** v1.14.0 the opponent-turn view (main.js uses it when 자동 시점 is on and no scene focus is set) */
    get holdAlarmView() { return ownAlarmPresentation || mode?.startsWith('alarm_'); },
    get turnView() { return turnView === 'opp' && !myScene ? OPP_VIEW : null; },
    /** v1.15.0 the game-flow view: 'opp' | 'seat' | 'table' | 'result' (main.js [게임 흐름 시점]); my own item scene keeps the seat */
    get flowView() { return myScene && flow !== 'result' ? 'seat' : flow; },
    debugMarks: () => cells.filter(c => c.bang.visible).map(c => (c.seat ? 'opp_' : 'me_') + SN(c.spot)),   // v1.18.0 test hook: which objects carry the red mark now
    debugBangs: (on = true) => cells.filter(c => c.spot >= 0).map(c => { c.bang.visible = on; c.bang.userData.t0 = now; const w = c.bang.getWorldPosition(new THREE.Vector3()), bb = new THREE.Box3(); for (const m of c.meshes || []) bb.expandByObject(m);
      return { seat: c.seat, spot: SN(c.spot), bang: w.toArray().map(v => +v.toFixed(3)), obj_x: [+bb.min.x.toFixed(3), +bb.max.x.toFixed(3)], obj_front_z: +bb.max.z.toFixed(3) }; }),   // v1.17.0 test hook: every 「!」 at once + where it sits vs its object
    /** v1.21.0 test hooks: the LED UI now, and a board button's client position (for a real mouse click) */
    get ledUi() { return turnLed?.uiText ?? null; }, ledPress, get starPending() { return !!starWaiting; }, get star() { return star; },
    ledButton(id) { const b = turnLed?.btnLocal(id), scr = turnLed?.screen; if (!b || !scr) return null; const p = scr.localToWorld(new THREE.Vector3(b.x, b.y, 0)).project(cam), r = canvas.getBoundingClientRect();
      return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height, on: b.on, inView: Math.abs(p.x) < 1 && Math.abs(p.y) < 1 }; },
    debugInfo: (t) => { turnLed?.info(t); return turnLed?.fit ?? null; },   // v1.20.0 test hook: pointer info on the LED board → { font_px, lines }
    debugStickerHold: () => { stickerHold(); return !!stickerHeld; }, debugStickerDrop: () => stickerDrop('debug'),   // v1.17.0 test/screenshot hook: the lifted sticker alone
    debugZap: (loser, dmg = 1) => enqueue(() => zap(loser, dmg)),   // v1.9.0 test/screenshot hook: the shock staging alone   // v1.8.0 camera focus for item scenes (main.js)
    get debug() { return { disp, busy, gen, now: +now.toFixed(2), tweens: tweens.length, timers: timers.length, mode, racks: racks.map(r => +r.up.toFixed(2)).join('/') }; }, get shake() { return shake; }, cells, items, racks, redrawMarks: () => drawCells(),
  };
}

// '!' sign (v1.4.0 "노란색 배경 넣어서 확실히 보이게"): a yellow warning disc with a dark rim, the red painted '!' on it
function makeBang() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.shadowColor = 'rgba(0,0,0,0.8)'; x.shadowBlur = 8;
  x.fillStyle = '#f5c518'; x.beginPath(); x.arc(64, 64, 56, 0, Math.PI * 2); x.fill();
  x.shadowBlur = 0; x.lineWidth = 7; x.strokeStyle = '#2a1904'; x.stroke();
  x.fillStyle = '#c41a10';
  x.beginPath(); x.moveTo(50, 22); x.lineTo(78, 22); x.lineTo(70, 82); x.lineTo(58, 82); x.closePath(); x.fill();
  x.beginPath(); x.arc(64, 99, 10, 0, Math.PI * 2); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, toneMapped: false, depthTest: true, transparent: true }));
  s.center.set(0.5, 0); s.scale.set(0.075, 0.075, 1); s.name = 'cell_bang'; return s;
}
// chalk helpers (rough, broken strokes on the wood)
// v1.7.0 strokes take the strip images 76 (mark_chalk_white) / 77 (mark_blood_paint) / 78 (mark_engrave_cut) as a pattern when present
const pat = (x, k, px, ang = 0) => lineKitRef?.stroke(x, k, px, ang) || null;
function chalk(x, pts, width = 7, alpha = 0.85, bold = false) {
  x.save(); x.strokeStyle = bold ? '#fff3cf' : pat(x, 'markChalk', width * 3) || `rgba(232,226,210,${alpha})`; x.lineCap = 'round'; x.lineJoin = 'round';
  for (let pass = 0; pass < 3; pass++) {
    x.lineWidth = width * (bold ? 1.45 : 1) * (1 - pass * 0.28); x.globalAlpha = bold ? 1 : 0.55 + pass * 0.2;
    x.beginPath(); pts.forEach(([px, py], i) => { const jx = (Math.random() - 0.5) * 2.2, jy = (Math.random() - 0.5) * 2.2; i ? x.lineTo(px + jx, py + jy) : x.moveTo(px + jx, py + jy); }); x.stroke();
  }
  x.restore();
}
function chalkX(x, cx, cy, bold) { const r = 24; chalk(x, [[cx - r, cy - r], [cx + r, cy + r]], 7, 0.85, bold); chalk(x, [[cx + r, cy - r], [cx - r * 0.9, cy + r * 1.05]], 7, 0.85, bold); }
function chalkQ(x, cx, cy, bold) { const pts = []; for (let a = -2.6; a <= 0.9; a += 0.25) pts.push([cx + Math.cos(a) * 15, cy - 10 + Math.sin(a) * 15]); pts.push([cx + 2, cy + 8], [cx + 1, cy + 16]); chalk(x, pts, 6, 0.85, bold); chalk(x, [[cx + 1, cy + 27], [cx + 2, cy + 29]], 8, 0.85, bold); }
function bloodRing(x, cx, cy, rx, ry, bold) {
  x.save(); x.strokeStyle = bold ? '#fc5650' : pat(x, 'markBlood', 30) || 'rgba(120,18,10,0.9)'; x.lineCap = 'round';
  for (let p = 0; p < 3; p++) { x.lineWidth = (bold ? 13 : 9) - p * 2.5; x.beginPath(); for (let a = 0.3; a < Math.PI * 2 + 0.2; a += 0.12) { const k = 1 + (Math.random() - 0.5) * 0.06; const px = cx + Math.cos(a) * rx * k, py = cy + Math.sin(a) * ry * k; a < 0.35 ? x.moveTo(px, py) : x.lineTo(px, py); } x.stroke(); }
  x.fillStyle = bold ? '#fc5650' : 'rgba(110,14,8,0.85)'; x.fillRect(cx + rx * 0.62, cy + ry * 0.62, 5, 16); x.beginPath(); x.arc(cx + rx * 0.62 + 2.5, cy + ry * 0.62 + 18, 4, 0, Math.PI * 2); x.fill();
  x.restore();
}
function hazard(x, cx, cy) {
  x.save(); x.translate(cx, cy); x.rotate(-0.2); x.fillStyle = '#c9a21c'; x.fillRect(-26, -16, 52, 32);
  x.fillStyle = '#141210'; for (let i = -3; i < 4; i++) { x.beginPath(); x.moveTo(i * 12 - 4, -16); x.lineTo(i * 12 + 4, -16); x.lineTo(i * 12 - 8, 16); x.lineTo(i * 12 - 16, 16); x.closePath(); x.fill(); }
  x.restore();
}
// v1.20.0 a small blocking sticker: a bone-coloured square tag with a peeled corner and a red no-entry stroke (≈ the lens's size)
function stickerIcon(x, cx, cy) {
  const r = 17; x.save(); x.translate(cx, cy); x.rotate(-0.12);
  x.fillStyle = 'rgba(232,226,210,0.9)'; x.beginPath(); x.moveTo(-r, -r); x.lineTo(r, -r); x.lineTo(r, r - 9); x.lineTo(r - 9, r); x.lineTo(-r, r); x.closePath(); x.fill();
  x.fillStyle = 'rgba(150,140,120,0.95)'; x.beginPath(); x.moveTo(r, r - 9); x.lineTo(r - 9, r - 9); x.lineTo(r - 9, r); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(178,22,12,0.95)'; x.lineWidth = 4.5; x.beginPath(); x.arc(0, 0, 9, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(-6.5, 6.5); x.lineTo(6.5, -6.5); x.stroke();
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
    x.strokeStyle = (pass === 1 && pat(x, 'markBlood', 40, Math.atan2(q[1] - p[1], q[0] - p[0]))) || ['rgba(90,8,4,0.95)', 'rgba(178,22,12,0.95)', 'rgba(230,60,40,0.7)'][pass]; x.lineWidth = [17, 12, 4][pass];
    x.beginPath(); x.moveTo(p[0] + (Math.random() - 0.5) * 3, p[1]); x.lineTo((p[0] + q[0]) / 2 + (Math.random() - 0.5) * 4, (p[1] + q[1]) / 2); x.lineTo(q[0], q[1] + (Math.random() - 0.5) * 3); x.stroke(); }
  x.fillStyle = 'rgba(140,14,8,0.9)'; for (const [dx, len] of [[0.3, 14], [0.62, 20], [0.8, 10]]) { const px = w * dx, py = h * 0.5 + (dx - 0.5) * 30; x.fillRect(px, py, 4, len); x.beginPath(); x.arc(px + 2, py + len + 2, 3.5, 0, Math.PI * 2); x.fill(); }
  x.restore();
}
// v1.4.0 red engraved sigil under MY cheat object — thick carved grooves (dark cut, red fill, lit lower lip) + a faint red glow so it
// reads at a glance from the seat (v1.3.0 lines were 1.4–2.2 px: "굵고 명확하게")
// v1.6.0 "ACTIVE" plate for an item in use: stencil-style yellow letters on a dark strip, lying flat, readable from my seat
let activeTex = null, lineKitRef = null;
// v1.7.0 floating ACTIVE label: a camera-facing sprite on the plate image 75 (label_active_plate) or a dark plate, stencil letters
function activeLabel(width) {
  if (!activeTex) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 144; const x = c.getContext('2d');
    const plate = lineKitRef?.img('activePlate');
    if (plate) x.drawImage(plate, 0, 0, 512, 144);
    else { x.fillStyle = 'rgba(14,11,6,0.9)'; x.fillRect(0, 0, 512, 144); x.strokeStyle = '#8a6a1c'; x.lineWidth = 5; x.strokeRect(6, 6, 500, 132); }
    x.fillStyle = '#ffc61a'; x.font = 'bold 82px "Arial Black", Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowColor = 'rgba(0,0,0,0.85)'; x.shadowBlur = 6; x.fillText('USE', 256, 76);   // v1.11.0 user "문구는 use 로 수정해" (was ACTIVE)
    activeTex = new THREE.CanvasTexture(c); activeTex.colorSpace = THREE.SRGBColorSpace; activeTex.anisotropy = 8;
  }
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: activeTex, transparent: true, depthWrite: false, toneMapped: false }));
  m.scale.set(width, width * 144 / 512, 1); m.center.set(0.5, 0); m.renderOrder = 4; m.name = 'active_label'; return m;
}
// v1.15.0 my cheat point (filled square) / 1회용 temporary point (square border only), drawn on the cell's own mark canvas
// v1.16.0 (user "속임수 문양 좀 제발 코드로 만들지말고 빨간색 텍스처 이미지를 적용해"): the mark IS the photo texture
//   assets mark_blood_paint.jpg (strip image 77, 'markBlood') — drawn as an image (cover-cropped, no code strokes / no flat fill);
//   my point = the whole cell in the texture, 1회용 = only a frame band of the same texture. Flat red + WARNING only if the image is missing.
let redCellLogged = new Set();
function redCell(x, w, h, look) {   // v1.19.0 look = 'frame' (cheat point) | 'dash' (1회용) | 'fill' (unused since v1.19)
  const fill = look === 'fill';
  const im = lineKitRef?.img('markBlood');
  if (!redCellLogged.has(look)) { redCellLogged.add(look); (im ? console.info : console.warn)(`[GAME] [${new Date().toISOString()}] step=cell_mark kind=${look === 'dash' ? '1회용 (dashed border)' : look === 'frame' ? 'cheat point (red border)' : 'fill'} look=${im ? 'texture mark_blood_paint.jpg ' + im.naturalWidth + 'x' + im.naturalHeight : 'FALLBACK flat red (markBlood image missing)'}`); }
  const m = 5, bw = 16; x.save();
  if (look === 'dash') {   // v1.19.0 the frame band cut into dashes (≈ 26 px on / 14 px off along each side, corners solid)
    x.beginPath(); const D = 26, G = 14, L = m + bw;
    for (const [x0, y0, len, horiz] of [[m, m, w - 2 * m, true], [m, h - L, w - 2 * m, true], [m, m, h - 2 * m, false], [w - L, m, h - 2 * m, false]]) {
      const n = Math.max(1, Math.round((len - D) / (D + G))), step = (len - D) / n;
      for (let i = 0; i <= n; i++) { const a = i * step; if (horiz) x.rect(x0 + a, y0, D, bw); else x.rect(x0, y0 + a, bw, D); } }
    x.clip();
  } else if (!fill) {   // clip to the frame ring only
    x.beginPath(); x.rect(m, m, w - 2 * m, h - 2 * m); x.rect(m + bw, m + bw, w - 2 * (m + bw), h - 2 * (m + bw)); x.clip('evenodd');
  } else { x.beginPath(); x.rect(m, m, w - 2 * m, h - 2 * m); x.clip(); }
  if (im) {
    // cover crop: a square piece of the 1024² photo stretched over the cell (offset varies per cell width so neighbours differ)
    const side = Math.min(im.naturalWidth, im.naturalHeight), sw = side * 0.55, sh = sw * h / w;
    const sx = (side - sw) * ((w * 7) % 13) / 13, sy = (side - sh) * 0.3;
    x.drawImage(im, sx, sy, sw, sh, m, m, w - 2 * m, h - 2 * m);
    // brighten the dried-blood photo toward a readable red while keeping its grain (colour blend keeps the texture's luminance)
    x.globalCompositeOperation = 'overlay'; x.fillStyle = 'rgba(230,30,20,0.55)'; x.fillRect(m, m, w - 2 * m, h - 2 * m);
    x.globalCompositeOperation = 'source-over';
  } else { x.fillStyle = 'rgba(170,20,12,0.9)'; x.fillRect(m, m, w - 2 * m, h - 2 * m); }
  x.restore();
}
function engrave(x, w, h, seed) {
  // v1.6.0 (user "빨간색 문양(복잡하게 하지마) … 방 분위기랑 어울리도록"): one scratched ring + a slash
  // v1.7.0 (user 2026-12-06 "문양도 변경해야돼 엑스표시랑 헷갈리지 않게"): the ring + slash read like the red X / the red memo ring →
  //   a carved upright DIAMOND with a round dot in the middle (no crossing lines, no circle outline), dried-blood fill / strip image 78
  const cx = w / 2, cy = h / 2, R = h * 0.4, Rx = R * 0.62, tilt = 0.04 * ((seed % 3) - 1);
  const pts = [[0, -R], [Rx, 0], [0, R], [-Rx, 0]].map(([px, py]) => [cx + px * Math.cos(tilt) - py * Math.sin(tilt), cy + px * Math.sin(tilt) + py * Math.cos(tilt)]);
  const diamond = (o) => { x.beginPath(); pts.forEach(([px, py], i) => i ? x.lineTo(px + o, py + o) : x.moveTo(px + o, py + o)); x.closePath(); };
  x.save(); x.lineJoin = 'miter';
  x.strokeStyle = 'rgba(20,4,2,0.92)'; x.lineWidth = 8; diamond(0); x.stroke();                               // dark cut
  x.strokeStyle = pat(x, 'markEngrave', 22) || 'rgba(122,24,16,0.95)'; x.lineWidth = 5; diamond(0); x.stroke();   // dried-blood fill
  x.strokeStyle = 'rgba(170,60,40,0.4)'; x.lineWidth = 1.5; diamond(1); x.stroke();                           // lit lower lip
  const r = R * 0.17;
  x.fillStyle = 'rgba(20,4,2,0.92)'; x.beginPath(); x.arc(cx, cy, r + 2, 0, Math.PI * 2); x.fill();
  x.fillStyle = pat(x, 'markEngrave', 22) || 'rgba(122,24,16,0.95)'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  x.restore();
}
