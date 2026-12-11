// VERSION: v1.29.0 — 2026-12-11 — settings: 턴당 아이템 select (gm_item_limit) → game.setItemLimit
// v1.28.0 — 2026-12-11 — (no change of its own; game version follows rules.js / play.js v1.28.0 (v1.25–v1.27 = AI work, rules.js only))
// v1.24.0 — 2026-12-11 — (no change of its own; game version follows rules.js v1.23.0)
// v1.22.0 — 2026-12-08 — (no change of its own)
// v1.21.0 — 2026-12-08 — the wall alarm bell (alarm.js), say() for the win ending, TV static with its sound, HP edge overlay
//   (hud.hurt), the coin lands in the winner's result cell and the view zooms on it.
// v1.20.0 — 2026-12-08 — (no change of its own; the game version follows play.js / tablefit.js / arrange.js / rules.js v1.20.0)
// v1.19.0 — 2026-12-08 — (no change of its own; the game version follows play.js / tablefit.js / post.js v1.19.0)
// v1.18.0 — 2026-12-07 — (no change of its own; the game version follows play.js / tablefit.js v1.18.0)
// v1.17.0 — 2026-12-07 — screens.setLifeGap from the table fit (dial on the life board) · actors.seatTarget (taser hold)
// v1.16.0 — 2026-12-07 — opening: no [건너뛰기]; handle → door sounds; the mask's 3 lines (#intro-talk, typed, click =
//   next); coin toss (coin.js — 앞면/뒷면 call; right = I choose 먼저/나중에, wrong = the opponent chooses) → newMatch({ first, coin })
// v1.15.0 — 2026-12-07 — opening (intro.js: click the door, walk in, sit, the mask fades in; skip button; automated browsers
//   skip it, gm_intro=1 forces it) · sounds (sfx.js, 소리 button) · 게임 흐름 시점 button (gm_flowcam, default on) · camera roll for the
//   fall · eyelids layer (hud.lids) · no game input during the opening
// v1.14.0 — 2026-12-07 — opponent face pictures (pant / pain) to buildFloatingFace · camera to game.turnView on the opponent turn (자동 시점)
// v1.13.0 — 2026-12-07 — 연출 보기 panel (#demo, buttons from game.demos()) · 테두리 밝기 slider (gm_outline, 100 % = gain 0.6)
// v1.12.0 — 2026-12-07 — opponent helmet sits lower (rest y face+0.22h → +0.13h) · actors.seatEye for the object scenes
// v1.11.0 — 2026-12-07 — game gets outline({ blue, yellow, red }) from the post pass (breathing outlines instead of line frames)
// v1.10.0 — 2026-12-06 — __gm.stepDt test hook (fixed game step per frame) + __gm.face; taser aim view lives in play.js
// v1.9.0 — 2026-12-06 — shock staging: hud.black(v, core, blur) cut-to-black layer (#black) + canvas blur while my sight returns; the face goes to play.js (expressions)
// v1.8.0 — 2026-12-06 — clipping on (table slot), game camera focus blend (play.js focus), helmet sized from the bigger face
// v1.7.0 — 2026-12-06 — line kit (lines.js) passed to tablefit + play (textured line marks, images 72–78)
// v1.6.1 — 2026-12-06 — version bump (play.js usable-frame colour)
// v1.6.0 — 2026-12-06 — floating opponent face only + my arms hidden (face.js), shorter table + card pits (tablefit.js), shock
//   helmets (helmet.js), wall TV with the camera-B feed (tv.js); seats move in with the table
// v1.5.0 — 2026-12-06 — loads data/hand_grips.json (finger poses + grips) for both actors; the opponent's hands run on the
//   game clock; the seat camera leans with my body when I reach my far board
// v1.4.0 — 2026-12-06 — automatic table view while I choose an item/object, closer overview, live hands/opponent (actors for
//   item scenes), board-object menu (딴짓하기 / 1회용 속임수), description box bottom-left (play.js, hands.js, opponent.js, rules.js)
// v1.3.0 — 2026-12-06 — blue hover glow (post.js highlight), item description at the bottom centre, flashing usable frames / inspection X / engraved cheat cells (play.js), tall board objects at the back (arrange.js), mask chin + strap (opponent.js)
// v1.2.0 — 2026-12-06 — rigged prisoner seated (white mask, scars) + my hands with a bracelet (web/opponent.js, web/hands.js, web/rig.js)
// v1.1.0 — 2026-12-06 — the opponent: user's person model standing at the far side with the stitched mask (web/opponent.js, images 62–66)
// v1.0.0 — 2026-12-06 — 블라인드 다이스 game mode (게임 바꾸기 button; cups on the result spots, dice on the left display during the result)
// v0.9.0 — 2026-12-06 — blind-dice set (dice cup + 5 dice, web/dice.js) on the player's right corner plate, images 57–61
// v0.8.0 — playable: web game v0.26.1 rules (rules.js) staged in the room (play.js) — tooltips, board
//   marks, rising card racks, item use (items vanish), lights-out swap, shock dial; tags/badges gone; mirrored opponent side
// v0.7.0 — 2026-12-05 — new table arrangement + board, taser/remote/sticker/hand polygraph, fan, horror filter, dim lighting + brightness option
// v0.6.0 — surveillance cameras, mood (eerie) texture pass, MOOD audit flag
// v0.5.1 — screen panel images (pending), 2nd full audit
// v0.5.0 — 합선기 item (items.js), full surface audit (audit.js), data-driven hand-off check
// v0.4.0 — brighter room (only the back wall stays dark), no dust particles, decor
// v0.3.1 — fix artifact load error (CSP blocked data: buffer fetch) via scene.js loadGLB
// v0.3.0 — latest repo (GLB room + table with 6 cards / 20 items / shared stake dial) + look-down full-table view
// Pipeline: LOAD data json → TEXTURE images → MODEL glb → BUILD dress + checks → LIGHT → RENDER loop.
// Look: drag / arrow keys · zoom: wheel / pinch · R or double-click: face the table ·
// look down (drag down, ↓, T or the button) → camera rises over the player's edge until the whole table is on screen.
// Game (v0.8.0): click cards / items / board objects (play.js); the shock dial = lives the loser loses (1–5).
// Research/educational build — no money, no cash-out.
import * as THREE from 'three';
import { log, timed } from './log.js';
import { loadImages, buildLibrary, triplanar, makeTex } from './materials.js';
import { makeDiceKit } from './dice.js';
import { OPPONENT, poseOpponent, makeOppActor } from './opponent.js';
import { HANDS, placeHands, makeHandsActor } from './hands.js';
import { buildFloatingFace, FACE } from './face.js';
import { compactTable } from './tablefit.js';
import { makeLineKit } from './lines.js';
import { makeHelmet } from './helmet.js';
import { buildWallTV, TV } from './tv.js';
import { buildAlarmBells } from './alarm.js';
import { loadGLB, dressWorld } from './scene.js';
import { makeOutlinePass } from './post.js';
import { auditSurfaces } from './audit.js';
import { makeScreens, makeStatic, makeStakeDisplay } from './screens.js';
import { makeGame } from './play.js';
import { makeMatchLog } from './match-log.js';
import { buildIntro } from './intro.js';
import { makeSfx } from './sfx.js';
import { COIN_FACES, makeCoin } from './coin.js';
import { ITEM_INFO } from './item-text.js';
import { CARD_KEYS } from './rules.js';

export const VERSION = 'v1.29.0';
const $ = (id) => document.getElementById(id);
const status = (t, frac) => {
  $('load-text').textContent = t;
  if (frac != null) $('load-bar').style.width = Math.round(frac * 100) + '%';
};

// Player seat = the Godot handoff viewer's player camera (scripts/handoff_viewer.gd): eye (0, 2.18, 2.17),
// look_at (0, 1.19, -0.24), vertical fov 76 (Godot keeps height).
const SEAT = { eye: [0, 2.18, 2.17], target: [0, 1.19, -0.24], vfov: 76 };
// Look-down view: the head rises and leans back over the player's chair; the FOV is then fitted so every
// corner of the table (rails, side displays and the standing cards) is inside the frame for the current aspect.
// Narrow (phone portrait) screens need more distance across the 4.2 m table, so the eye moves up and back
// toward the ceiling corner above the door (still inside the room: ceiling 3.3, front wall 3.4).
const OVER = { eye: [0, 3.2, 1.6], eyeNarrow: [0, 3.22, 2.3], maxVfov: 120, margin: 1.02 };
// v1.4.0 (user 2026-12-06 "테이블 전체가 최대한 크게 보이도록 시점 조정해줘 상대는 잘려도 돼"): the eye goes higher and more over the table
// (was 2.95 / 2.75 behind my chair) and the fit uses the table top only (the opponent's standing cards no longer widen the frame).
const LIM = { yaw: 1.95, up: 0.75, down: -0.95 };
const BLEND = [-0.3, -0.85];   // pitch offset (rad) where seat → full-table view blends

async function getJSON(path) {
  try {
    const r = await fetch(path);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } catch (e) {
    log('LOAD', { stage: 'fetch', file: path, error: e.message, next: 'check that the file is published beside index.html' }, 'ERROR');
    throw e;
  }
}
function loadIcon(src) {
  return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}
// Additive cone of light under the pendant (fake volumetric). v0.4.0: the floating dust particles are gone
// (user: "조명 키면 눈 내리는 것 같은 게 있는데 없애").
function makeShaft(from, toY, radius) {
  const h = from[1] - toY;
  const g = new THREE.CylinderGeometry(0.12, radius, h, 40, 1, true);
  g.translate(0, -h / 2, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color('#ffb36a') }, uStrength: { value: 0.05 }, uH: { value: h } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV;
      void main(){ vY = position.y; vec4 wp = modelViewMatrix*vec4(position,1.0);
        vN = normalize(normalMatrix*normal); vV = normalize(-wp.xyz); gl_Position = projectionMatrix*wp; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uStrength; uniform float uH; varying float vY; varying vec3 vN; varying vec3 vV;
      void main(){ float along = clamp(1.0 + vY/uH, 0.0, 1.0);
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
        gl_FragColor = vec4(uColor * uStrength * edge * along * along, 1.0); }`,
  });
  const cone = new THREE.Mesh(g, mat); cone.position.set(...from); cone.name = 'light_shaft';
  return { cone, mat };
}

// Room fill (v0.4.0). The opponent back wall is unlit (scene.js), so these never reach it; they exist so the
// side walls, wall equipment, cables, ceiling chains and cuffs read clearly. [x, y, z, intensity, range, why]
const FILL = [
  [-2.75, 2.2, -2.2, 9, 3.6, 'left back: relay cabinet, cage, CRT'], [-2.75, 2.2, 0.0, 8, 3.4, 'left middle: phone shelf, drawers'],
  [-2.75, 2.0, 2.2, 8, 3.4, 'left front: lockers, boxes'], [2.75, 2.2, -2.2, 9, 3.6, 'right back: fan, shock cabinet, junction'],
  [2.75, 2.2, 0.0, 8, 3.4, 'right middle: cash shelf, cables'], [2.75, 2.0, 2.2, 8, 3.4, 'right front: tool rack, breakers'],
  [-1.5, 2.45, -1.1, 3, 2.4, 'ceiling left: chains, cuffs'], [1.6, 2.45, -1.0, 3, 2.4, 'ceiling right: chains, cuffs, hoist'],
  [0, 2.4, 3.0, 5, 3.0, 'door wall'], [0, 1.1, 2.0, 4, 2.6, 'table front apron'],
];

// Points that must all be on screen in the full-table view: table footprint at rail height and under the
// rail, plus the tops of the standing cards.
function tablePoints(layout) {
  const [sx, , sz] = layout.table.size, top = layout.table.top_y;
  const hx = sx / 2, hz = sz / 2, pts = [];
  for (const x of [-hx, hx]) for (const z of [-hz, hz]) pts.push(new THREE.Vector3(x, top + 0.02, z));
  return pts;
}

// Orientation + vertical fov that frames `pts` from `eye` for this aspect (aimed at the angular centre).
function fitView(eye, pts, aspect, margin, maxVfov) {
  const tmp = new THREE.PerspectiveCamera(50, aspect, 0.03, 30);
  tmp.position.copy(eye);
  const centre = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / pts.length);
  tmp.lookAt(centre);
  let x0, x1, y0, y1;
  for (let it = 0; it < 4; it++) {          // re-aim at the middle of the projected extent
    tmp.updateMatrixWorld(true);
    const inv = tmp.matrixWorldInverse;
    x0 = Infinity; x1 = -Infinity; y0 = Infinity; y1 = -Infinity;
    for (const p of pts) {
      const q = p.clone().applyMatrix4(inv); const d = -q.z;
      x0 = Math.min(x0, q.x / d); x1 = Math.max(x1, q.x / d); y0 = Math.min(y0, q.y / d); y1 = Math.max(y1, q.y / d);
    }
    if (it < 3) { tmp.rotateY(-Math.atan((x0 + x1) / 2)); tmp.rotateX(Math.atan((y0 + y1) / 2)); }
  }
  const tanV = Math.max((y1 - y0) / 2, (x1 - x0) / 2 / aspect) * margin;
  const vfov = THREE.MathUtils.radToDeg(2 * Math.atan(tanV));
  return { quat: tmp.quaternion.clone(), vfov: Math.min(vfov, maxVfov), needVfov: vfov, fits: vfov <= maxVfov };
}

async function main() {
  const t0 = performance.now();
  log('LOAD', { stage: 'start', version: VERSION, ua: navigator.userAgent.split(') ')[0] + ')' });
  status('좌표 데이터 읽는 중…', 0.03);
  const [layout, props, contract, items, cuffs, arrangement, grips] = await Promise.all([
    getJSON('data/layout.json'), getJSON('data/room_props.json'), getJSON('data/game_contract.json'), getJSON('data/table_items.json'),
    getJSON('data/ceiling_cuffs.json'), getJSON('data/table_arrangement.json'),
    getJSON('data/hand_grips.json').catch(e => { log('LOAD', { stage: 'hand_grips', error: e.message, next: 'hands keep the rest pose' }, 'WARNING'); return null; }),
  ]);
  log('LOAD', { stage: 'hand_grips', version: grips?.version || '-', poses: grips ? Object.keys(grips.poses).join('/') : '-', grips: grips ? Object.keys(grips.grips).length : 0 });
  log('LOAD', { stage: 'data', layout_version: layout.version, slots: layout.slots.length, item_slots: layout.slots.filter(s => s.prop).length, cards: layout.cards.length, monitors: layout.monitors.length, room_props: props.length, item_types: Object.keys(items).length, ceiling_cuff_bundles: cuffs.length });

  status('재질 이미지 확인 중…', 0.06);
  const imgs = await loadImages((d, n) => status(`재질 이미지 확인 중… ${d}/${n}`, 0.06 + 0.24 * d / n));
  const icons = {};
  await Promise.all(['rock', 'paper', 'scissors', 'heart'].map(async k => { icons[k] = await loadIcon(`assets/ui/${k}.png`); }));
  log('LOAD', { stage: 'ui_icons', loaded: Object.values(icons).filter(Boolean).length, expected: 4 });

  status('방·테이블 모델 받는 중…', 0.32);
  const prog = { room: 0, table: 0 };
  const showProg = () => status(`방·테이블 모델 받는 중… ${Math.round((prog.room + prog.table) * 50)}%`, 0.32 + 0.4 * (prog.room + prog.table) / 2);
  let room, table;
  try {
    // .glb first; hosts that do not serve .glb (claude.ai artifact) get the same model as embedded glTF JSON
    const model = async (name, key) => {
      const on = (l, t) => { prog[key] = t ? l / t : 0; showProg(); };
      try { return await loadGLB(`assets/models/${name}.glb`, on); } catch (e) {
        log('MODEL', { file: `${name}.glb`, result: 'not served', error: e.message, fallback: `${name}.gltf.json` });
        return loadGLB(`assets/models/${name}.gltf.json`, on);
      }
    };
    [room, table] = await Promise.all([model('room_blockout', 'room'), model('table_blockout', 'table')]);
  } catch (e) {
    log('MODEL', { stage: 'glb', error: e.message || String(e), next: 'check assets/models/*.glb are published' }, 'ERROR');
    throw e;
  }
  log('MODEL', { room_nodes: room.children.length, table_nodes: table.children.length, ms: performance.now() - t0 });

  const lowQ = (() => { try { return localStorage.getItem('gm_quality') === 'low'; } catch (_) { return false; } })();
  const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: !lowQ, powerPreference: 'high-performance' });
  renderer.localClippingEnabled = true;   // v1.8.0 the end rails are split round the card slot with clipping planes (tablefit.js)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowQ ? 1 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  // v0.7.0 (user: "조명은 모든 오브젝트들이 너무 잘보이거나 아예 안보이게 되지 않도록 희미하게 보이는 정도(형체는 다보여야함)
  // … 조명 정도 조절하는 옵션도"): base exposure 1.3 → 1.05; the brightness option multiplies it (0.5–1.8, saved).
  const EXPOSURE = 1.05;
  let lightLevel = (() => { try { return +localStorage.getItem('gm_light') || 1; } catch (_) { return 1; } })();
  renderer.toneMappingExposure = EXPOSURE * lightLevel;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const aniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

  status('표면 질감 입히는 중…', 0.76);
  await new Promise(r => setTimeout(r, 30));
  const L = timed('TEXTURE', 'build_library', () => buildLibrary(imgs, aniso));
  log('TEXTURE', { library: Object.entries(L).filter(([, m]) => m?.userData?.source).map(([k, m]) => `${k}:${m.userData.source}`).join(',') }, 'DEBUG');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#000000');
  scene.fog = new THREE.FogExp2('#050403', 0.012);
  const screens = makeScreens(icons, contract);
  const stat = makeStatic();
  const stake = makeStakeDisplay();
  // GLB UVs follow glTF (no vertical flip) → canvas textures put on GLB meshes must not flip either
  for (const t of [screens.stockTexture, screens.lifeTexture, stake.texture]) { t.flipY = false; t.needsUpdate = true; }
  stake.set(layout.stake_control.preview_default ?? 1);
  // panel images under the live screens (pending from ChatGPT: screen_led_panel, crt_screen_glass)
  const scrImg = { side_displays: screens.setBackground(L.screenImgs.ledPanel), stake_display: stake.setBackground(L.screenImgs.ledPanel), crt_static: stat.setBackground(L.screenImgs.crtGlass) };
  log('TEXTURE', { step: 'screen_images', ...Object.fromEntries(Object.entries(scrImg).map(([k, v]) => [k, v ? 'image' : 'code only'])) });
  const W = timed('BUILD', 'dress_world', () => dressWorld({ room, table }, L, layout, props, {
    triplanar, screens, staticScreen: stat, stake, cuffs, itemDims: items, scrImg, arrangement, shadowSize: lowQ ? 1024 : 2048,
  }));
  scene.add(W.root);
  // v1.6.0 shorter table + card pits (tablefit.js); both seats move in by the same amount (dz) so the eye/table distance stays
  // v1.7.0 line / mark strip images 72–78 (web/lines.js) — flat v1.6.1 colours until they arrive
  const lineKit = makeLineKit(imgs, (im, o) => makeTex(im, { aniso, ...o }), log);
  const fit = timed('BUILD', 'table_compact', () => compactTable({ table: W.table, layout, arr: arrangement, log, lineKit }));
  if (fit.dialOnLife) screens.setLifeGap(fit.dialOnLife.gapFrac);   // v1.17.0 the shock dial stands on the life board's middle
  W.compact = fit;
  if (fit.dz) {
    SEAT.eye[2] -= fit.dz; OVER.eye[2] -= fit.dz; OVER.eyeNarrow[2] -= fit.dz;
    OPPONENT.chairShift += fit.dz; OPPONENT.pelvisZ += fit.dz; OPPONENT.hands.L[2] += fit.dz; OPPONENT.hands.R[2] += fit.dz;
    HANDS.shoulders[2] -= fit.dz; HANDS.wrists.L[2] -= fit.dz; HANDS.wrists.R[2] -= fit.dz;
    let n = 0; room.traverse(o => { if (/^player_chair/.test(o.name) && !/^player_chair/.test(o.parent?.name || '')) { o.position.z -= fit.dz; n++; } });
    log('BUILD', { step: 'seats_in', dz: fit.dz, seat_eye_z: SEAT.eye[2], opponent_pelvis_z: OPPONENT.pelvisZ, my_chair_parts: n });
  }
  // v0.9.1 블라인드 다이스 kit (web/dice.js, images 57–61): play.js puts one cup + 2 dice on each result spot
  // v1.2.0 people (web/opponent.js, web/hands.js): the rigged prisoner seated in the opponent chair with the white mask on its
  // head bone, scars + grime painted in; the player's own hands on the table edge with an old bracelet. A missing model or
  // image only skips that part (logged) — the game still runs.
  const loadModel = async (file) => { try { return await loadGLB(`assets/models/${file}.glb`); } catch (e) {
    log('MODEL', { file: `${file}.glb`, result: 'not served', error: e.message, fallback: `${file}.gltf.json` });
    try { return await loadGLB(`assets/models/${file}.gltf.json`); } catch (e2) { log('MODEL', { file, result: 'missing', error: e2.message, next: 'not shown' }, 'WARNING'); return null; } } };
  const texOf = (im, o) => makeTex(im, { aniso, ...o });
  const [person, handsModel] = await Promise.all([loadModel(OPPONENT.file), loadModel(HANDS.file)]);
  let oppActor = null, handsActor = null, oppFace = null;
  const wposOf = (o) => o.getWorldPosition(new THREE.Vector3());
  const opp = timed('BUILD', 'opponent', () => poseOpponent(person, log));
  if (opp) {
    scene.add(opp.group);
    let moved = 0; room.traverse(o => { if (/^opponent_chair/.test(o.name) && !/^opponent_chair/.test(o.parent?.name || '')) { o.position.z += OPPONENT.chairShift; moved++; } });
    log('BUILD', { step: 'opponent_chair', shifted_z: OPPONENT.chairShift, parts: moved });
    // v1.6.0 (user "내 팔, 상대 모습 제거하고 … 얼굴 모델링 만들어서 그것만 상대 자리에"): the prisoner's body + mask are hidden — its
    // bones still run the actor (head sway, pain, the invisible hands that carry items); only the floating face (web/face.js) is shown
    let hidden = 0; person.traverse(o => { if (o.isMesh) { o.visible = false; hidden++; } });
    oppFace = buildFloatingFace({ face: imgs.oppFace, alpha: imgs.oppFaceAlpha, pant: imgs.oppFacePant, pain: imgs.oppFacePain }, texOf, log);
    if (oppFace.ok && opp.bones.head) {
      const b = opp.bones, eyes = b.eyeL && b.eyeR ? wposOf(b.eyeL).add(wposOf(b.eyeR)).multiplyScalar(0.5) : wposOf(b.head).add(new THREE.Vector3(0, 0.12, 0.1));
      oppFace.group.position.copy(eyes).add(new THREE.Vector3(0, -0.02, 0.02));
      scene.add(oppFace.group); oppFace.group.lookAt(new THREE.Vector3(...SEAT.eye)); oppFace.group.updateMatrixWorld(true);
      b.head.attach(oppFace.group);
    }
    log('BUILD', { step: 'opponent_body', meshes_hidden: hidden, face: oppFace.ok ? 'floating (head bone)' : 'missing', at: oppFace.ok ? oppFace.group.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(2)).join(',') : '-' });
    oppActor = makeOppActor(opp.bones, log, undefined, grips);
  }
  const hands = timed('BUILD', 'player_hands', () => placeHands(handsModel, log));
  // v1.6.0 (user "내 팔 … 제거"): my arm meshes are hidden; the rig stays as an invisible actor, so items still lift, turn and are used
  //   (they float in the air where the hands would hold them)
  if (hands) { scene.add(hands.group); handsActor = makeHandsActor(hands, log, undefined, grips); let n = 0; hands.group.traverse(o => { if (o.isMesh) { o.visible = false; n++; } }); log('BUILD', { step: 'player_arms', meshes_hidden: n, actor: 'invisible (items float)' }); }
  // v1.6.0 shock helmets over both seats (helmet.js): rest = the rim just over the forehead (opponent: the floating face; me: my eye)
  const helmets = [null, null];
  try {
    const himg = { shell: imgs.helmetShell, plate: imgs.helmetPlate, sponge: imgs.helmetSponge, strap: imgs.helmetStrap, cable: imgs.helmetCable };
    const ceil = layout.room.interior_size[1];
    helmets[0] = makeHelmet('player', himg, texOf, { rest: [SEAT.eye[0], SEAT.eye[1] - 0.005, SEAT.eye[2] - 0.04],   // v1.9.0 rim at eye level: rim band + straps frame the top of my view while it is on
      lift: 0.8, ceiling: ceil, r: 0.2, spark: 0.25, front: -1, faceDepth: 0.12, faceArcs: false }, log);   // sparks right at my eye: small
    const fp = oppFace?.ok ? oppFace.group.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0, 1.55, -1.1);
    helmets[1] = makeHelmet('opponent', himg, texOf, { rest: [fp.x, fp.y + FACE.height * 0.13, fp.z - 0.03], lift: 0.8, ceiling: ceil, r: FACE.width * 0.61, front: 1, faceDepth: FACE.depth + 0.04 }, log);   // v1.8.0 sized from the (bigger) face · v1.12.0 "전기 모자 위치 좀 더 내리기": rest 0.22 → 0.13 of the face height (−0.067 m)
    for (const h of helmets) scene.add(h.root);
  } catch (e) { log('BUILD', { step: 'shock_helmet', result: 'failed', error: e.message, next: 'zaps play without helmets' }, 'WARNING'); }
  // v1.6.0 big TV on the left wall showing camera B's feed (tv.js)
  // v1.21.0 fire-alarm bells on the wall above the TV (alarm.js) — rung by the 경보 스위치, the game camera turns to them
  let alarms = null; try { alarms = buildAlarmBells({ scene, log }); } catch (e) { log('BUILD', { step: 'alarm_bells', result: 'failed', error: e.message, next: 'the switch rings without a wall bell' }, 'WARNING'); }
  let tv = null; try { if (lowQ) TV.every = 20; tv = buildWallTV({ scene, renderer, imgs, makeTex: texOf, log }); } catch (e) { log('BUILD', { step: 'wall_tv', result: 'failed', error: e.message, next: 'no TV' }, 'WARNING'); }
  log('BUILD', { step: 'credits', opponent: person ? OPPONENT.credit : '-', hands: handsModel ? HANDS.credit : '-' });
  const diceKit = makeDiceKit({ faces: imgs.diceFaces, bone: imgs.diceBone, leather: imgs.cupLeather, inside: imgs.cupInside, rim: imgs.cupRim }, (im, o) => makeTex(im, { aniso, ...o }), log);
  const c = W.check;
  log('BUILD', { meshes: c.meshes, retextured: c.retextured, face_images: c.face_images, cards: c.cards, item_slots: `${c.item_slots_filled}/${c.item_slots_expected}`, empty_slots: c.empty_slots, white_outlines: c.outlines, room_props_missing: c.missingProps.join(',') || 'none' });
  // expected counts come from data/layout.json (v0.5.0: 22 item slots / 2 spare after the 합선기 was added)
  const ok = c.cards === 6 && c.item_slots_filled === c.item_slots_expected && c.empty_slots === c.slots_total - c.item_slots_expected && !c.missingProps.length;
  log('BUILD', { check: `handoff (6 cards / ${c.item_slots_expected} items / ${c.empty_slots} empty / all room props)`, code_built: c.code_built.join(',') || 'none', result: ok ? 'PASS' : 'FAIL' }, ok ? 'INFO' : 'WARNING');

  // full surface audit (audit.js): every visible mesh → which image covers it; flagged rows feed the ChatGPT request
  const audit = timed('AUDIT', 'surfaces', () => auditSurfaces(W.root, { moodPending: L.moodPending }));
  const byFlag = {};
  for (const r of audit.flagged) for (const f of r.flags) { const k = f.replace(/\(.*/, ''); byFlag[k] = (byFlag[k] || 0) + 1; }
  log('AUDIT', { meshes: audit.total, flagged: audit.flagged.length, ...byFlag }, audit.flagged.length ? 'WARNING' : 'INFO');
  for (const r of audit.flagged.slice(0, 40)) log('AUDIT', { mesh: r.name, material: r.material, image: r.image, density: r.density, flags: r.flags.join('|') }, 'DEBUG');

  // light shaft under the pendant (no dust)
  const pc = W.lights.pendantCenter;
  const shaft = makeShaft([pc.x, pc.y - 0.1, pc.z], layout.table.top_y + 0.01, 1.3);
  scene.add(shaft.cone);

  // Fill: the pendant stays the key light; the room around it is readable (user: "전체적으로 너무 어두워서 주위 물건들이 안 보여").
  // v0.7.0: a dim but even floor (hemi 1.25 → 2.1, greyer) instead of bright pools and black corners; the pendant key
  // light is lowered in scene.js (24 → 16). Measured before/after in the CHANGELOG (share of near-black pixels).
  const HEMI = { color: '#6e675c', ground: '#2a241d', intensity: 2.1 };
  const hemi = new THREE.HemisphereLight(HEMI.color, HEMI.ground, HEMI.intensity);
  scene.add(hemi);
  const bounce = new THREE.PointLight('#6a7a40', 0.6, 4, 2); bounce.position.set(0, 1.0, 0); scene.add(bounce);
  for (const [x, y, z, i, r] of FILL) { const l = new THREE.PointLight('#a07a52', i, r, 2); l.position.set(x, y, z); scene.add(l); }
  log('LIGHT', { key: 'pendant_spot', color: '#ffb36a', intensity: W.lights.spot.intensity, shadow_map: W.lights.spot.shadow.mapSize.x, exposure: renderer.toneMappingExposure, fog_density: scene.fog.density, back_wall: 'unlit 0.30 x blackout image', hemi: HEMI.intensity, fill_lights: FILL.length, fill_total: FILL.reduce((a, f) => a + f[3], 0) });

  // ---------- camera: seat pose ↔ full-table pose, blended by how far the head is tilted down ----------
  const cam = new THREE.PerspectiveCamera(SEAT.vfov, 1, 0.03, 30);
  cam.rotation.order = 'YXZ';
  const seatEye = new THREE.Vector3(...SEAT.eye);
  const dir = new THREE.Vector3(...SEAT.target).sub(seatEye);
  const base = { yaw: Math.atan2(-dir.x, -dir.z), pitch: Math.atan2(dir.y, Math.hypot(dir.x, dir.z)) };
  const look = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, zoom: 1, tZoom: 1, blend: 0 };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let flicker = !reduce, work = false;
  const overEye = new THREE.Vector3(...OVER.eye);
  // the player's own chair is under the camera in the full-table view; hide it there so it does not block the frame
  const myChair = []; W.root.traverse(o => { if (o.isMesh && o.name.startsWith('player_chair')) myChair.push(o); });
  // v1.4.0 my hands stay visible in the whole-table view (item scenes are played with them; the closer overview hides the cut shoulders)
  const tpts = tablePoints(layout);
  let over = null;   // recomputed on resize

  // seat vertical fov: Godot's 76° on landscape; on narrow screens keep the 16:10 horizontal reach (cap 100°)
  const seatVfov = (aspect) => {
    if (aspect >= 1.6) return SEAT.vfov;
    const h = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(SEAT.vfov) / 2) * 1.6);
    return Math.min(100, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(h / 2) / aspect)));
  };
  const clampLook = () => {
    look.tYaw = THREE.MathUtils.clamp(look.tYaw, -LIM.yaw, LIM.yaw);
    look.tPitch = THREE.MathUtils.clamp(look.tPitch, LIM.down, LIM.up);
    look.tZoom = THREE.MathUtils.clamp(look.tZoom, 0.45, 1.3);
  };
  const resetView = () => { look.tYaw = 0; look.tPitch = 0; look.tZoom = 1; log('INPUT', { action: 'reset_view' }); };
  const tableView = (on = look.tPitch > LIM.down + 0.05) => {
    look.tPitch = on ? LIM.down : 0; look.tYaw = 0; look.tZoom = 1;
    log('INPUT', { action: 'table_overview', on, fov: over?.vfov, fits_whole_table: over?.fits });
  };

  // ---------- game (play.js) + HUD ----------
  const canvas = renderer.domElement;
  let dark = 1;   // 0–1 multiplier on exposure (lights-out swap, shock flicker)
  const hud = makeHud(icons);
  // game mode (v1.0.0): 블라인드 다이스 (default — user 2026-12-06 "블라인드 다이스 게임 규칙도 적용해줘") or 가위바위보; remembered
  let gameMode = (() => { try { return localStorage.getItem('gm_mode') === 'rps' ? 'rps' : 'dice'; } catch (_) { return 'dice'; } })();
  const aiSelect = $('ai-level');
  try {
    const saved = localStorage.getItem('gm_ai_level');
    if (['low', 'mid', 'high'].includes(saved)) aiSelect.value = saved;
  } catch (_) { /* storage is optional */ }

  let hlFn = () => {}, olFn = () => {};   // set once the post pass exists (v1.3.0 blue hover glow · v1.11.0 outlines blue/yellow/red)
  const sfx = makeSfx(log);
  const historyPanel = $('room-log');
  const history = makeMatchLog(historyPanel);
  const game = makeGame({ sfx, history, onDiceView: () => tableView(true), cardIcons: icons, W, layout, arrangement, screens, stake, canvas, cam, hud, diceKit, lineKit, mode: gameMode, aiLevel: aiSelect.value, setDark: (k) => { dark = k; }, highlight: (l) => hlFn(l), outline: (g) => olFn(g),
    actors: { hands: handsActor, opp: oppActor, scene, helmets, alarms, say: (lines, who) => new Promise(r => sayLines(lines, r, { who })),   /* v1.21.0 the win ending's lines */ face: oppFace?.ok ? oppFace : null, seatEye: SEAT.eye.slice(), seatTarget: SEAT.target.slice() },
    onMode: (md) => { gameMode = md; try { localStorage.setItem('gm_mode', gameMode); } catch (_) {} showMode(); } });   // v1.13.0 a 연출 보기 scene may switch the game
  const showSound = () => { $('b-sound').textContent = '소리: ' + (sfx.on ? '켬' : '끔'); $('b-sound').setAttribute('aria-pressed', sfx.on); };
  $('b-sound').onclick = () => { sfx.set(!sfx.on); showSound(); log('INPUT', { action: 'sound', on: sfx.on }); }; showSound();
  const intro = buildIntro(scene, log);   // v1.15.0 the opening corridor + door hinge (built once, shown only while it plays)
  const coin = makeCoin(scene, layout.table.top_y, sfx);   // v1.16.0 the opening coin toss (hidden until then)
  let handoff = null;   // v1.15.0 the opening's last camera, blended into the seat view
  // v1.4.0 automatic view (user 2026-12-06 "아이템이나 물건 선택할 수 있을 때 자동으로 테이블 전체 시점으로 변경되도록 하고 그 외 나머지는
  //   원래 시점으로"): the whole-table view while game.choosing (a usable item/object/dial frame is on, a target is being picked, or
  //   the judge question), the seat view otherwise. Changes only on a state edge held 0.35 s, so a drag in between is kept.
  let autoCam = (() => { try { return localStorage.getItem('gm_autocam') !== '0'; } catch (_) { return true; } })(), choosing = false, chooseT = 0;
  const showAuto = () => { $('b-auto').textContent = '자동 시점: ' + (autoCam ? '켬' : '끔'); $('b-auto').setAttribute('aria-pressed', autoCam); };
  $('b-auto').onclick = () => { autoCam = !autoCam; try { localStorage.setItem('gm_autocam', autoCam ? '1' : '0'); } catch (_) {} showAuto(); log('INPUT', { action: 'auto_view', on: autoCam }); if (autoCam) choosing = !game.choosing; };
  showAuto();
  // v1.15.0 (user "게임 흐름 시점 버튼을 넣어서 실제 게임하듯이 시점을 자동설정하도록 해"): [게임 흐름 시점] (default on, gm_flowcam) —
  //   the view follows game.flowView: 'opp' = the opponent's half (focus) · 'table' = whole table · 'seat' / 'result' = normal seat
  //   view (the result zoom is play.js's own focus). While it is on it replaces 자동 시점 (choosing-based); off = 자동 시점 as before.
  let introOn = false;   // v1.15.0 the door walk-in plays (the game views wait)
  let flowCam = (() => { try { return localStorage.getItem('gm_flowcam') !== '0'; } catch (_) { return true; } })(), flowNow = null;
  const showFlow = () => { $('b-flow').textContent = '게임 흐름 시점: ' + (flowCam ? '켬' : '끔'); $('b-flow').setAttribute('aria-pressed', flowCam); };
  $('b-flow').onclick = () => { flowCam = !flowCam; flowNow = null; try { localStorage.setItem('gm_flowcam', flowCam ? '1' : '0'); } catch (_) {} showFlow(); log('INPUT', { action: 'flow_view', on: flowCam }); };
  showFlow();
  const flowView = () => {
    if (!flowCam || introOn) return;
    const v = game.flowView || 'seat'; if (v === flowNow) return; flowNow = v;
    look.tPitch = v === 'table' ? LIM.down : 0; look.tYaw = 0; look.tZoom = 1;
    log('CAMERA', { step: 'flow_view_applied', view: v === 'opp' ? 'opponent half' : v === 'table' ? 'whole table' : v === 'result' ? 'result zoom' : 'seat' });
  };
  const autoView = (dt) => {
    if (game.holdAlarmView) return;
    if (flowCam) { flowView(); return; }   // v1.15.0
    const c = game.choosing;
    if (c === choosing) { chooseT = 0; return; }
    if ((chooseT += dt) < 0.35) return;
    choosing = c; chooseT = 0;
    if (!autoCam) return;
    look.tPitch = c ? LIM.down : 0; look.tYaw = 0; look.tZoom = 1;
    log('CAMERA', { step: 'auto_view', view: c ? 'whole_table' : 'seat', reason: c ? game.choosingWhy : 'nothing to choose' });
  };
  const modeBtn = $('b-mode');
  const showMode = () => { modeBtn.textContent = '게임: ' + (gameMode === 'dice' ? '블라인드 다이스' : '가위바위보'); };
  showMode();
  modeBtn.onclick = () => {
    gameMode = gameMode === 'dice' ? 'rps' : 'dice'; try { localStorage.setItem('gm_mode', gameMode); } catch (_) {}
    log('INPUT', { action: 'game_mode', mode: gameMode }); showMode(); game.setMode(gameMode); game.newMatch();
  };
  $('b-new').onclick = () => { log('INPUT', { action: 'new_match' }); game.newMatch(); };
  // v1.29.0 (user "설정에 턴 당 아이템 사용 횟수 제한 설정 넣어봐 기본은 1회로"): remembered like the AI level, from the next match
  const limitSelect = $('item-limit');
  if (limitSelect) {
    try { const saved = localStorage.getItem('gm_item_limit'); if (['0', '1', '2', '3'].includes(saved)) limitSelect.value = saved; } catch (_) { /* storage is optional */ }
    game.setItemLimit(limitSelect.value);
    limitSelect.onchange = () => {
      game.setItemLimit(limitSelect.value);
      try { localStorage.setItem('gm_item_limit', limitSelect.value); } catch (_) { /* storage is optional */ }
      log('진행', { 상태: '다음 경기 턴당 아이템 횟수 변경', 횟수: limitSelect.selectedOptions[0].textContent });
    };
  }
  aiSelect.onchange = () => {
    game.setAiLevel(aiSelect.value);
    try { localStorage.setItem('gm_ai_level', aiSelect.value); } catch (_) { /* storage is optional */ }
    log('진행', { 상태: '다음 경기 AI 난이도 변경', 난이도: aiSelect.selectedOptions[0].textContent });
  };
  const panelButtons = ['b-settings', 'b-guide', 'b-log'].map($);
  for (const button of panelButtons) {
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      for (const control of panelButtons) {
        const active = control === button && open;
        control.setAttribute('aria-expanded', String(active));
        $(control.getAttribute('aria-controls')).hidden = !active;
      }
      if (open && button.id === 'b-log') history.render();
      if (!$('room-settings').hidden) return;
      $('demo').hidden = true;
      $('b-demo').setAttribute('aria-pressed', 'false');
    });
  }
  function closeHistory() {
    historyPanel.hidden = true;
    $('b-log').setAttribute('aria-expanded', 'false');
    $('b-log').focus();
  }
  $('history-close').onclick = closeHistory;
  historyPanel.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    closeHistory();
  });
  for (const [key, [name, description]] of Object.entries(ITEM_INFO)) {
    const term = document.createElement('dt'), detail = document.createElement('dd');
    term.textContent = key === 'short_circuiter' ? '합선기 · 카드' : key === 'short_circuiter_dice' ? '합선기 · 주사위' : name;
    detail.textContent = description;
    $('guide-items').append(term, detail);
  }

  // v1.13.0 연출 보기 (user 2026-12-07 "아래 내용 버튼으로 쉽게 확인할 수 있도록 해봐"): one button per scene, grouped; all are
  //   disabled while one plays
  {
    const box = $('demo'), list = $('demo-list'), now = $('demo-now'), btn = $('b-demo'), groups = new Map();
    for (const d of game.demos()) { if (!groups.has(d.group)) groups.set(d.group, []); groups.get(d.group).push(d); }
    for (const [g, ds] of groups) {
      const h = document.createElement('h3'); h.textContent = g; list.appendChild(h);
      const row = document.createElement('div'); row.className = 'row'; list.appendChild(row);
      for (const d of ds) { const b = document.createElement('button'); b.type = 'button'; b.textContent = d.label; b.dataset.demo = d.id; row.appendChild(b);
        b.onclick = async () => {
          log('INPUT', { action: 'demo', id: d.id, scene: g + ' · ' + d.label });
          const all = list.querySelectorAll('button'); all.forEach(x => { x.disabled = true; }); b.classList.add('run'); now.textContent = '재생 중: ' + g + ' · ' + d.label;
          try { await game.demo(d.id); } finally { all.forEach(x => { x.disabled = false; }); b.classList.remove('run'); now.textContent = '끝: ' + d.label; }
        }; }
    }
    btn.onclick = () => { box.hidden = !box.hidden; btn.setAttribute('aria-pressed', !box.hidden); log('INPUT', { action: 'demo_panel', open: !box.hidden, scenes: game.demos().length }); };
  }
  $('b-again').onclick = () => { log('INPUT', { action: 'new_match', via: 'result' }); game.newMatch(); };
  $('b-pass').onclick = () => { log('INPUT', { action: 'judge_pass' }); game.pass(); };
  $('b-cancel').onclick = () => game.cancel();
  // test/screenshot hook only: shows a number on the dial without touching the rules
  const setStake = (v, via) => { const after = stake.set(v); W.setDial(after); log('INPUT', { action: 'stake_display', via, after }); };
  const pts = new Map();
  let pinch0 = 0, zoom0 = 1, downAt = null;
  canvas.addEventListener('pointerdown', e => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* capture can be refused (synthetic / inactive pointer); dragging still works inside the canvas */ }
    downAt = pts.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zoom0 = look.tZoom; }
    $('hint').classList.add('dim');
  });
  canvas.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId);
    if (!p) { if (!introOn) game.onMove(e); return; }
    if (introOn) return;   // v1.15.0 no look-around while the opening plays
    if (Math.hypot(e.clientX - downAt?.x, e.clientY - downAt?.y) > 6) { hud.tip(null); game.setDrag(true); }
    if (pts.size === 1) {
      const k = 0.0042 * look.zoom;
      look.tYaw += (e.clientX - p.x) * k; look.tPitch += (e.clientY - p.y) * k;
    }
    p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) look.tZoom = zoom0 * pinch0 / d; }
    clampLook();
  });
  let lastGameClick = 0;
  const up = e => {
    // a click = press + release without dragging (no time limit: slow frames delayed the release past the old 400 ms window)
    if (downAt && pts.size === 1 && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 6) {
      if (introOn) { const r = canvas.getBoundingClientRect(); const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam); intro.click(rc); }   // v1.15.0
      else if (game.onClick(e)) lastGameClick = performance.now();
      if (!introOn) game.onMove(e);
    }
    pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0; downAt = null; game.setDrag(false);
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => { pts.delete(e.pointerId); downAt = null; });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    if (game.onWheel(e)) return;
    look.tZoom *= Math.exp(e.deltaY * 0.001); clampLook();
  }, { passive: false });
  canvas.addEventListener('dblclick', () => { if (performance.now() - lastGameClick > 600) resetView(); });
  canvas.addEventListener('pointerleave', () => { hud.tip(null); game.setDrag(true); game.setDrag(false); });

  const setWork = (on) => {
    work = on;
    hemi.intensity = on ? 2.4 : HEMI.intensity;
    hemi.color.set(on ? '#ffffff' : HEMI.color);
    W.lights.spot.color.set(on ? '#ffffff' : '#ffb36a');
    scene.fog.density = on ? 0.004 : 0.012;
    shaft.cone.visible = !on;
    $('b-work').setAttribute('aria-pressed', on);
    log('LIGHT', { action: 'work_light', on, hemi: hemi.intensity, fog: scene.fog.density });
  };
  const setFlicker = (on) => { flicker = on; $('b-flicker').setAttribute('aria-pressed', on); log('LIGHT', { action: 'flicker', on }); };
  $('b-reset').onclick = resetView;
  $('b-table').onclick = () => tableView();
  $('b-work').onclick = () => setWork(!work);
  $('b-flicker').onclick = () => setFlicker(!flicker);
  $('b-quality').onclick = () => {
    try { localStorage.setItem('gm_quality', lowQ ? 'high' : 'low'); } catch (_) { /* ignore */ }
    log('INPUT', { action: 'quality', next: lowQ ? 'high' : 'low' });
    location.reload();
  };
  $('b-quality').textContent = lowQ ? '화질: 낮음' : '화질: 높음';
  $('b-flicker').setAttribute('aria-pressed', flicker);
  const keys = new Set();
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !historyPanel.hidden) { closeHistory(); return; }
    if (e.target.closest?.('button, details, input, #room-log')) return;
    if (introOn) return;   // v1.15.0 no game keys during the opening
    const k = e.key.toLowerCase();
    if (k === 'escape') game.cancel();
    else if (k === 'enter') game.pass();
    else if (k === 'r') resetView();
    else if (k === 't') tableView();
    else if (k === 'l') setWork(!work);
    else if (k === 'f') setFlicker(!flicker);
    else if (k === '[') setLight(lightLevel - 0.1, 'key');
    else if (k === ']') setLight(lightLevel + 0.1, 'key');
    else if (k.startsWith('arrow')) { keys.add(k); e.preventDefault(); }
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));

  // Keep the selection outlines and the room lighting controls.
  const outlinePass = makeOutlinePass(renderer, { samples: lowQ ? 0 : 4, log });
  hlFn = (l) => outlinePass.highlight(l); olFn = (g) => outlinePass.outline(g);

  const setLight = (v, src) => {
    lightLevel = THREE.MathUtils.clamp(+v, 0.5, 1.8);
    renderer.toneMappingExposure = EXPOSURE * lightLevel * dark;
    $('r-light').value = lightLevel; $('r-light-val').textContent = Math.round(lightLevel * 100) + '%';
    try { localStorage.setItem('gm_light', String(lightLevel)); } catch (_) { /* ignore */ }
    if (src) log('LIGHT', { action: 'brightness', level: lightLevel, exposure: +renderer.toneMappingExposure.toFixed(3), source: src });
  };
  $('r-light').oninput = e => setLight(e.target.value, null);
  $('r-light').onchange = e => setLight(e.target.value, 'slider');
  setLight(lightLevel, null);
  // v1.13.0 outline brightness (user "까박이는건 너무 밝게하지마(밝기 조정도 넣어봐)"): 100% = gain 0.6 (dimmer than v1.12), 0–200%
  const setOl = (pct, src) => {
    const p = THREE.MathUtils.clamp(Math.round(+pct / 10) * 10, 0, 200); outlinePass.outlineGain(0.6 * p / 100);
    $('r-ol').value = p; $('r-ol-val').textContent = p + '%';
    try { localStorage.setItem('gm_outline', String(p)); } catch (_) { /* ignore */ }
    if (src) log('INPUT', { action: 'outline_brightness', percent: p, gain: +(0.6 * p / 100).toFixed(2), source: src });
  };
  $('r-ol').oninput = e => setOl(e.target.value, null);
  $('r-ol').onchange = e => setOl(e.target.value, 'slider');
  setOl((() => { try { const v = localStorage.getItem('gm_outline'); return v === null ? 100 : +v; } catch (_) { return 100; } })(), null);
  log('LIGHT', { action: 'brightness_init', level: lightLevel, exposure: +renderer.toneMappingExposure.toFixed(3) });

  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    outlinePass.resize();
    cam.aspect = w / h;
    const n = THREE.MathUtils.clamp((1.3 - cam.aspect) / (1.3 - 0.6), 0, 1);
    overEye.lerpVectors(new THREE.Vector3(...OVER.eye), new THREE.Vector3(...OVER.eyeNarrow), n);
    over = fitView(overEye, tpts, cam.aspect, OVER.margin, OVER.maxVfov);
    log('CAMERA', { aspect: cam.aspect, seat_vfov: seatVfov(cam.aspect), overview_eye: overEye.toArray().map(v => +v.toFixed(2)).join(','), overview_vfov: over.vfov, overview_needed_vfov: over.needVfov, fits_whole_table: over.fits }, over.fits ? 'INFO' : 'WARNING');
  };
  addEventListener('resize', resize); resize();

  // ---------- render loop ----------
  const clock = new THREE.Clock();
  const qSeat = new THREE.Quaternion(), eSeat = new THREE.Euler(0, 0, 0, 'YXZ');
  const smooth = (b) => b * b * (3 - 2 * b);
  let frames = 0, fpsT = 0, nextFlick = 2, flickT = 0, lastView = null, gameT = 0;
  const spotBase = W.lights.spot.intensity;
  let focusK = 0, focusLast = null, focusFull = false; const FOCUS_RATE = 1.6, fcam = new THREE.PerspectiveCamera();   // a camera: lookAt turns its −z to the target
  function frame() {
    const rawDt = clock.getDelta(), dt = Math.min(rawDt, 0.05), t = clock.elapsedTime;
    if (keys.has('arrowleft')) look.tYaw += dt * 1.2;
    if (keys.has('arrowright')) look.tYaw -= dt * 1.2;
    if (keys.has('arrowup')) look.tPitch += dt * 0.9;
    if (keys.has('arrowdown')) look.tPitch -= dt * 0.9;
    if (keys.size) clampLook();
    const k = 1 - Math.exp(-dt * 8);
    look.yaw += (look.tYaw - look.yaw) * k; look.pitch += (look.tPitch - look.pitch) * k; look.zoom += (look.tZoom - look.zoom) * k;

    // blend 0 = seat, 1 = whole table on screen
    const b = smooth(THREE.MathUtils.clamp((look.pitch - BLEND[0]) / (BLEND[1] - BLEND[0]), 0, 1));
    look.blend = b;
    const breathe = reduce ? 0 : 1 - b;
    eSeat.set(base.pitch + look.pitch + Math.sin(t * 0.5) * 0.002 * breathe, base.yaw + look.yaw, 0, 'YXZ');
    qSeat.setFromEuler(eSeat);
    cam.position.lerpVectors(seatEye, overEye, b);
    cam.position.x += Math.sin(t * 0.37) * 0.006 * breathe; cam.position.y += Math.sin(t * 0.8) * 0.004 * breathe;
    if (handsActor?.lean) cam.position.addScaledVector(handsActor.lean, 0.85 * (1 - b));   // v1.5.0 I lean over the table to reach my far board
    cam.quaternion.slerpQuaternions(qSeat, over.quat, b);
    cam.fov = THREE.MathUtils.lerp(seatVfov(cam.aspect) * look.zoom, over.vfov, b);
    // v1.8.0 game focus (돋보기 / 거짓말탐지기 scenes — user "시점도 같이 이동", "시점 거짓말 탐지기로 이동해서 결과 확인 후 제자리로"):
    //   play.js sets game.focus = { pos, target, fov } and clears it; the camera blends there and back (FOCUS_RATE per s)
    // v1.14.0 + the opponent-turn view (자동 시점 on): game.turnView while the opponent picks
    { const fc = game.focus || ((flowCam || autoCam) && !introOn ? game.turnView : null); if (fc) focusLast = fc; focusK = THREE.MathUtils.clamp(focusK + (fc ? 1 : -1) * Math.min(rawDt, 0.25) * FOCUS_RATE, 0, 1);   /* v1.21.0 the blend keeps up with the game clock (real time) — at a low frame rate a short view (the bell, 1.8–2.6 s) ended before the camera got there */
      if (focusK > 0 && focusLast) { const k = smooth(focusK); fcam.position.set(...focusLast.pos); fcam.lookAt(new THREE.Vector3(...focusLast.target));
        cam.position.lerp(fcam.position, k); cam.quaternion.slerp(fcam.quaternion, k); cam.fov = THREE.MathUtils.lerp(cam.fov, focusLast.fov || 45, k);
        if (focusLast.roll) cam.rotateZ(focusLast.roll * k);   // v1.15.0 a tipped view (my collapse)
        if ((focusK === 1) !== focusFull) { focusFull = focusK === 1; log('CAMERA', { step: 'game_focus', on: focusFull, why: focusLast.why || '-', eye: focusLast.pos.map(v => +v.toFixed(2)).join(',') }); } }
      game.setFocusSettled(fc === game.focus && focusK === 1);
    }
    if (introOn) { intro.update(dt * (window.__gm?.introSpeed || 1), cam); coin.update(dt * (window.__gm?.introSpeed || 1)); }   // v1.15.0 the opening owns the camera (__gm.introSpeed: test hook) · v1.16.0 coin
    else if (handoff) { handoff.k = Math.max(0, handoff.k - dt / 1.4); const e = handoff.k * handoff.k * (3 - 2 * handoff.k);
      cam.position.lerp(handoff.pos, e); cam.quaternion.slerp(handoff.quat, e); cam.fov = THREE.MathUtils.lerp(cam.fov, handoff.fov, e); if (!handoff.k) handoff = null; }
    if (window.__gm?.freeCam) {   // debug/screenshot hook: { pos:[x,y,z], target:[x,y,z], fov }
      const f = window.__gm.freeCam; cam.position.set(...f.pos); cam.lookAt(new THREE.Vector3(...f.target)); cam.fov = f.fov || 60;
    }
    cam.updateProjectionMatrix();
    const hideChair = b > 0.5;
    if (myChair[0] && myChair[0].visible === hideChair) for (const o of myChair) o.visible = !hideChair;
    const view = b > 0.995 ? 'whole_table' : b < 0.005 ? 'seat' : null;
    if (view && view !== lastView) { log('CAMERA', { view, fov: cam.fov, eye: cam.position.toArray().map(v => +v.toFixed(2)).join(',') }); lastView = view; }

    const gs = (d) => window.__gm?.stepDt ?? d * (window.__gm?.slow || 1);   // v1.10.0 __gm.stepDt: test hook — fixed game step per frame (frame-exact screenshots)
    if (oppActor) oppActor.update(t * (reduce ? 0 : 1), gs(dt));   // v1.5.0 game clock (hand blends match the scene timing)
    if (handsActor) handsActor.update(gs(dt));
    if (oppFace?.ok) oppFace.update(t * (reduce ? 0 : 1));
    for (const h of helmets) h?.update(t);
    autoView(dt);

    // pendant sway + flicker (tungsten dips, never full blackouts)
    W.pendant.rotation.z = Math.sin(t * 0.6) * 0.018 * (reduce ? 0 : 1);
    W.pendant.rotation.x = Math.sin(t * 0.43 + 1) * 0.012 * (reduce ? 0 : 1);
    let glow = 1;
    if (flicker && !work) {
      if (t > nextFlick) { flickT = 0.08 + Math.random() * 0.25; nextFlick = t + 3 + Math.random() * 7; }
      if (flickT > 0) { flickT -= dt; glow = 0.55 + Math.random() * 0.4; }
      glow *= 0.97 + Math.sin(t * 13) * 0.015 + Math.sin(t * 31) * 0.01;
    }
    W.lights.spot.intensity = spotBase * glow * (work ? 1.4 : 1);
    W.lights.bulbGlow.intensity = 0.9 * glow;
    L.bulb.emissiveIntensity = 6 * glow;
    shaft.mat.uniforms.uStrength.value = 0.05 * glow;
    gameT += gs(Math.min(rawDt, 0.5));   // __gm.slow: test hook (slow motion for screenshots); 1 in play
    game.update(gameT, gs(Math.min(rawDt, 0.5)));   // the match clock runs on real time (AI think time), not the 0.05 s look clamp
    renderer.toneMappingExposure = EXPOSURE * lightLevel * dark;
    if (game.shake > 0) { const a = game.shake * 0.03; cam.position.x += (Math.random() - 0.5) * a; cam.position.y += (Math.random() - 0.5) * a; }
    for (const f of W.anim) f(t, dt);
    screens.update(t, glow);
    stat.update(t);
    tv?.update(t); alarms?.update(t);
    outlinePass.render(scene, cam, t);
    frames++; fpsT += dt;
    if (fpsT >= 10) { log('RENDER', { fps: frames / fpsT, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, view_blend: look.blend, fov: cam.fov }); frames = 0; fpsT = 0; }
    requestAnimationFrame(frame);
  }
  status('완료', 1);
  log('LOAD', { stage: 'ready', total_ms: performance.now() - t0 });
  $('loader').classList.add('done');
  window.__gm = { scene, cam, look, W, renderer, L, setWork, setStake, tableView, setLight, outlines: outlinePass, game, ready: true, audit, hands: handsActor, opp: oppActor, helmets, alarms, face: oppFace, intro, sfx, coin };
  // v1.15.0 the opening (web/intro.js): on unless gm_intro = '0'; an automated browser (navigator.webdriver — the tests) skips it
  //   unless gm_intro = '1'.
  // v1.16.0 (user "문에 문고리 추가하고 건너뛰기는 없애고 … 상대 얼굴 보이면 상대 대사 2~3개 정도 넘기면서 표시해보자 / 그 후 동전
  //   던지기를 해서 앞면, 뒷면을 선택해 맞추면 먼저 순서를 정할 수 있게하고 게임으로 들어가는걸로 해"): no [건너뛰기]; the handle
  //   click sounds the lever, the swing the door · once seated the mask speaks 3 lines (typed out; click = finish/next, or on
  //   by itself) → the coin: I call 앞면/뒷면, the result is drawn (Math.random, logged) and the coin is tossed → right = I choose
  //   먼저/나중에, wrong = the opponent chooses (a line) → the match starts with that order (game.newMatch opts.first / opts.coin).
  const introPref = (() => { try { return localStorage.getItem('gm_intro'); } catch (_) { return null; } })();
  const introWanted = introPref === '1' || (introPref !== '0' && !navigator.webdriver);
  log('INTRO', { step: 'decide', play: introWanted, pref: introPref ?? '-', automated: !!navigator.webdriver });
  const OPP_LINES = ['…왔군. 앉아.', '규칙은 간단해. 속이든 말든 — 들키지만 않으면 돼.', '순서는 동전으로 정하지. 앞면, 뒷면 — 골라.'];
  const KO = { heads: '인물 문양', tails: '월계관 문양' };
  let matchOpts;   // { first, coin } once the toss is done
  function sayLines(lines, done, { auto = true, who = '상대' } = {}) {   // the opponent's subtitle box: typed out at 22 chars/s, click = complete / next
    const box = $('intro-talk'), tx = box.querySelector('p');
    box.dataset.speaker = who;
    box.querySelector('em').textContent = who;
    let i = -1, typed = 0, timer = 0, typing = 0;
    const show = () => { tx.textContent = lines[i].slice(0, typed); };
    const next = (how) => {
      clearTimeout(timer); clearInterval(typing);
      if (i >= 0 && typed < lines[i].length) { typed = lines[i].length; show(); log('INTRO', { step: 'line_complete', n: i + 1, by: how }); arm(); return; }
      i++; if (i >= lines.length) { box.hidden = true; box.onclick = null; log('INTRO', { step: 'lines_done', count: lines.length }); done?.(); return; }
      typed = 0; show();
      log('INTRO', { step: 'line', n: i + 1, of: lines.length, by: how, text: lines[i] });
      typing = setInterval(() => { typed++; show(); if (typed >= lines[i].length) { clearInterval(typing); arm(); } }, 45);
    };
    const arm = () => { if (auto) timer = setTimeout(() => next('auto'), 2200 + lines[i].length * 40); };
    box.hidden = false; box.onclick = () => next('click'); next('start');
  }
  function choice(title, opts, pick) {   // the coin box: a title and buttons (none = a status line)
    const box = $('intro-coin'); box.hidden = false; box.querySelector('b').textContent = title;
    const row = box.querySelector('div'); row.textContent = '';
    for (const [label, v] of opts) { const bt = document.createElement('button'); bt.type = 'button';
      if (COIN_FACES[v]) {
        bt.className = 'coin-side';
        bt.setAttribute('aria-label', label);
        bt.title = label;
        const image = document.createElement('img');
        image.src = COIN_FACES[v];
        image.alt = '';
        bt.appendChild(image);
      } else bt.textContent = label;
      bt.onclick = () => { log('INPUT', { action: 'intro_choice', title, choice: label }); row.textContent = ''; pick(v); }; row.appendChild(bt); }
  }
  function startWith(first, chooser, guess, face) {
    matchOpts = { first, coin: { guess, face, chooser } };
    log('INTRO', { step: 'order', first: first === 0 ? 'me' : 'opponent', chooser, guess, face });
    setTimeout(() => { $('intro-coin').hidden = true; coin.remove(); intro.finish(); }, 1400);
  }
  function coinToss() {
    intro.coinView(); log('INTRO', { step: 'coin_call', options: '인물 문양/월계관 문양' });
    choice('동전의 문양을 고르세요', [[KO.heads, 'heads'], [KO.tails, 'tails']], async (guess) => {
      const face = Math.random() < 0.5 ? 'heads' : 'tails', right = guess === face;
      log('COIN', { step: 'toss_result', guess, face, right, rng: 'Math.random (decided before the flight)' });
      choice(`${KO[guess]}을 골랐습니다 …`, [], null);
      // v1.21.0 the coin lands in the centre of the result cell of the side that called it right, then the view closes in on it
      const cell = (W.compact?.resultPits || []).find(q => q.owner === (right ? 'player' : 'opponent'));
      const at = cell ? new THREE.Vector3(cell.x, cell.floorY, cell.z) : null;
      if (at) { W.table.updateMatrixWorld(true); W.table.localToWorld(at); }
      log('COIN', { step: 'land_target', cell: cell ? (right ? 'my result cell' : 'opponent result cell') : 'table centre (no cell)', at: at ? at.toArray().map(v => +v.toFixed(3)).join(',') : '-' });
      await coin.toss(face, at);
      if (at) intro.coinZoom(at);
      if (right) choice(`${KO[face]} — 맞혔습니다! 순서를 정하세요`, [['먼저 하기', 0], ['나중에 하기', 1]], (first) => { choice(first === 0 ? '내가 먼저 합니다' : '상대가 먼저 합니다', [], null); startWith(first, 'me', guess, face); });
      else {
        const first = Math.random() < 0.5 ? 1 : 0;   // the opponent's choice (logged)
        choice(`${KO[face]} — 틀렸습니다. 상대가 순서를 정합니다`, [], null);
        setTimeout(() => sayLines([first === 1 ? '틀렸군. 내가 먼저 하지.' : '틀렸군. 먼저 해 — 지켜보지.'], () => startWith(first, 'opponent', guess, face), { auto: true }), 700);
      }
    });
  }
  if (introWanted) {
    introOn = true; document.body.classList.add('intro'); if (oppFace?.ok) oppFace.hide();
    intro.start({ face: oppFace?.ok ? oppFace : null,
      onDoor: () => { $('intro-hint').hidden = true; },
      onSwing: () => sfx.play('door_open'), onClose: () => sfx.play('door_close'),
      onStep: () => sfx.play('step'),
      onSeated: (skipped) => { if (skipped && oppFace?.ok) oppFace.appear(0.6); },
      onTalk: () => sayLines(OPP_LINES, coinToss),
      onDone: (skipped) => { introOn = false; document.body.classList.remove('intro'); $('intro-hint').hidden = true;
        handoff = skipped ? null : { pos: cam.position.clone(), quat: cam.quaternion.clone(), fov: cam.fov, k: 1 };
        log('INTRO', { step: 'handoff', to: 'seat view', blend_s: skipped ? 0 : 1.4 }); game.newMatch(undefined, matchOpts || {}); } });
    $('intro-hint').hidden = false;
  } else game.newMatch();
  frame();
}

// HUD (index.html #game-*): notices, phase banner/prompt, tooltip, peeked card, zap flash, result overlay
function makeHud(icons) {
  const notes = $('game-notes'), tipEl = $('tip'), peekEl = $('peek'), flashEl = $('flash'), blackEl = $('black');
  let lastStatus = '';
  return {
    note(text, tone = 'info') {
      const d = document.createElement('div'); d.className = 'note-' + tone; d.textContent = text; notes.prepend(d);
      while (notes.childNodes.length > 4) notes.lastChild.remove();
      setTimeout(() => d.classList.add('old'), 6000);
      log('HUD', { note: text, tone });
    },
    tip(t, x, y) {
      if (!t) { tipEl.hidden = true; notes.style.bottom = ''; return; }
      tipEl.hidden = false;
      tipEl.querySelector('b').textContent = t.title; tipEl.querySelector('p').textContent = t.body || '';
      const f = tipEl.querySelector('small'); f.textContent = t.foot || ''; f.hidden = !t.foot;
      // v1.4.0 "설명창이 물건 가리니까 화면 왼쪽 아래로 옮겨": fixed box at the bottom-left (index.html #tip); the notes go above it
      notes.style.bottom = (76 + tipEl.offsetHeight + 8) + 'px';
    },
    // card index (가위바위보) or { dice:[a,b], sum } (블라인드 다이스); -1/null hides
    peek(card) {
      if (card === null || card === undefined || card === -1) { peekEl.hidden = true; return; }
      peekEl.hidden = false; const img = peekEl.querySelector('img');
      if (typeof card === 'object') {
        peekEl.querySelector('em').textContent = '상대 주사위:'; img.hidden = true;
        peekEl.querySelector('span').textContent = String(card.dice[0]); return;
      }
      peekEl.querySelector('em').textContent = '상대 카드:'; img.hidden = false; const ic = icons[CARD_KEYS[card]];
      img.src = ic ? ic.src : ''; peekEl.querySelector('span').textContent = ['바위', '보', '가위'][card];
    },
    flash(v) { flashEl.style.opacity = v.toFixed(3); },
    /** v1.9.0 shock blackout: v = overall black, core = how dark the middle is (<1 → sight returns from the centre), blur in px */
    /** v1.15.0 eyelids 0 = open … 1 = shut (my collapse at HP 0) */
    /** v1.21.0 low-HP sight: 0 = clear · 1 = edge blur pulsing (HP ≤ 50 %) · 2 = + red edge pulsing (HP ≤ 25 %) */
    hurt(level) { const el = document.getElementById('hurt'); if (!el) return; el.classList.toggle('blur', level >= 1); el.classList.toggle('red', level >= 2); },
    lids(k) { document.getElementById('lids')?.style.setProperty('--k', Math.max(0, Math.min(1, k)).toFixed(3)); },
    black(v, core = 1, blur = 0) { blackEl.style.opacity = v.toFixed(3); blackEl.style.setProperty('--core', core.toFixed(3)); const cv = document.querySelector('canvas'); if (cv) cv.style.filter = blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : ''; },
    status(st) {
      const key = JSON.stringify(st); if (key === lastStatus) return; lastStatus = key;
      $('game-banner').textContent = st.banner || ''; $('game-prompt').textContent = st.prompt || '';
      $('b-pass').hidden = !st.judge; $('b-cancel').hidden = !st.cancel;
    },
    over(title, sub) {
      const el = $('match-over'); if (!title) { el.hidden = true; return; }
      el.hidden = false; el.querySelector('h2').textContent = title; el.querySelector('p').textContent = sub || '';
    },
  };
}

main().catch(e => {
  log('LOAD', { stage: 'fatal', error: e.message || String(e), next: 'see the browser console for the failing file' }, 'ERROR');
  status('불러오기 실패: ' + (e.message || e), null);
  $('loader').classList.add('error');
});
