// VERSION: v0.3.1 — 2026-12-05 — fix artifact load error (CSP blocked data: buffer fetch) via scene.js loadGLB
// v0.3.0 — latest repo (GLB room + table with 6 cards / 20 items / shared stake dial) + look-down full-table view
// Pipeline: LOAD data json → TEXTURE images → MODEL glb → BUILD dress + checks → LIGHT → RENDER loop.
// Look: drag / arrow keys · zoom: wheel / pinch · R or double-click: face the table ·
// look down (drag down, ↓, T or the button) → camera rises over the player's edge until the whole table is on screen.
// Stake dial: click it (or wheel over it) to change the PREVIEW number 1–5; no betting rules are implied.
// Research/educational build — not a gameplay implementation.
import * as THREE from 'three';
import { log, timed, onLog, lines } from './log.js';
import { loadImages, buildLibrary, triplanar } from './materials.js';
import { loadGLB, dressWorld } from './scene.js';
import { makeScreens, makeStatic, makeStakeDisplay } from './screens.js';

export const VERSION = 'v0.3.1';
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
const OVER = { eye: [0, 2.95, 2.75], eyeNarrow: [0, 3.12, 3.2], maxVfov: 120, margin: 1.05 };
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
function softDot(size = 64) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Additive cone of light under the pendant (fake volumetric) + floating dust.
function makeShaft(dot, from, toY, radius) {
  const h = from[1] - toY;
  const g = new THREE.CylinderGeometry(0.12, radius, h, 40, 1, true);
  g.translate(0, -h / 2, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color('#ffb36a') }, uStrength: { value: 0.06 }, uH: { value: h } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV;
      void main(){ vY = position.y; vec4 wp = modelViewMatrix*vec4(position,1.0);
        vN = normalize(normalMatrix*normal); vV = normalize(-wp.xyz); gl_Position = projectionMatrix*wp; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uStrength; uniform float uH; varying float vY; varying vec3 vN; varying vec3 vV;
      void main(){ float along = clamp(1.0 + vY/uH, 0.0, 1.0);
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
        gl_FragColor = vec4(uColor * uStrength * edge * along * along, 1.0); }`,
  });
  const cone = new THREE.Mesh(g, mat); cone.position.set(...from); cone.name = 'light_shaft';
  const N = 400, pos = new Float32Array(N * 3), seeds = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt(Math.random()) * radius * 0.9, a = Math.random() * Math.PI * 2;
    pos[i * 3] = from[0] + Math.cos(a) * r; pos[i * 3 + 1] = toY + Math.random() * h; pos[i * 3 + 2] = from[2] + Math.sin(a) * r; seeds[i] = Math.random() * 100;
  }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: dot, size: 0.012, color: '#ffcf9a', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.name = 'dust';
  return {
    cone, dust, mat,
    update(t, dt) {
      const p = dg.attributes.position.array;
      for (let i = 0; i < N; i++) {
        p[i * 3 + 1] -= dt * 0.012;
        p[i * 3] += Math.sin(t * 0.3 + seeds[i]) * dt * 0.006;
        p[i * 3 + 2] += Math.cos(t * 0.25 + seeds[i]) * dt * 0.006;
        if (p[i * 3 + 1] < toY) p[i * 3 + 1] = from[1] - 0.1;
      }
      dg.attributes.position.needsUpdate = true;
    },
  };
}

// Points that must all be on screen in the full-table view: table footprint at rail height and under the
// rail, plus the tops of the standing cards.
function tablePoints(layout) {
  const [sx, , sz] = layout.table.size, top = layout.table.top_y;
  const hx = sx / 2, hz = sz / 2, pts = [];
  for (const x of [-hx, hx]) for (const z of [-hz, hz]) { pts.push(new THREE.Vector3(x, top + 0.07, z), new THREE.Vector3(x, top - 0.05, z)); }
  for (const c of layout.cards) pts.push(new THREE.Vector3(c.position[0], c.position[1] + layout.table.card_size[1] / 2, c.position[2]));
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
  const [layout, props, contract, items] = await Promise.all([
    getJSON('data/layout.json'), getJSON('data/room_props.json'), getJSON('data/game_contract.json'), getJSON('data/table_items.json'),
  ]);
  log('LOAD', { stage: 'data', layout_version: layout.version, slots: layout.slots.length, item_slots: layout.slots.filter(s => s.prop).length, cards: layout.cards.length, monitors: layout.monitors.length, room_props: props.length, item_types: Object.keys(items).length });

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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowQ ? 1 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const aniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

  status('표면 질감 입히는 중…', 0.76);
  await new Promise(r => setTimeout(r, 30));
  const L = timed('TEXTURE', 'build_library', () => buildLibrary(imgs, aniso));
  log('TEXTURE', { library: Object.entries(L).filter(([, m]) => m?.userData?.source).map(([k, m]) => `${k}:${m.userData.source}`).join(',') }, 'DEBUG');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#000000');
  scene.fog = new THREE.FogExp2('#050403', 0.035);
  const screens = makeScreens(icons, contract);
  const stat = makeStatic();
  const stake = makeStakeDisplay();
  // GLB UVs follow glTF (no vertical flip) → canvas textures put on GLB meshes must not flip either
  for (const t of [screens.stockTexture, screens.lifeTexture, stake.texture]) { t.flipY = false; t.needsUpdate = true; }
  stake.set(layout.stake_control.preview_default ?? 1);
  const dot = softDot();
  const W = timed('BUILD', 'dress_world', () => dressWorld({ room, table }, L, layout, props, {
    triplanar, screens, staticScreen: stat, stake, shadowSize: lowQ ? 1024 : 2048,
  }));
  scene.add(W.root);
  const c = W.check;
  log('BUILD', { meshes: c.meshes, retextured: c.retextured, face_images: c.face_images, cards: c.cards, item_slots: `${c.item_slots_filled}/${c.item_slots_expected}`, empty_slots: c.empty_slots, white_outlines: c.outlines, room_props_missing: c.missingProps.join(',') || 'none' });
  const ok = c.cards === 6 && c.item_slots_filled === 20 && c.item_slots_expected === 20 && c.empty_slots === 4 && !c.missingProps.length;
  log('BUILD', { check: 'handoff_2026-12-05 (6 cards / 20 items / 4 empty / all room props)', result: ok ? 'PASS' : 'FAIL' }, ok ? 'INFO' : 'WARNING');

  // light shaft + dust under the pendant
  const pc = W.lights.pendantCenter;
  const shaft = makeShaft(dot, [pc.x, pc.y - 0.1, pc.z], layout.table.top_y + 0.01, 1.3);
  scene.add(shaft.cone, shaft.dust);

  // Fill: the pendant is the key; the far (opponent) wall stays black — only weak spills on the side walls.
  const hemi = new THREE.HemisphereLight('#4a3e30', '#0b0806', 0.55);
  scene.add(hemi);
  const bounce = new THREE.PointLight('#6a7a40', 0.6, 4, 2); bounce.position.set(0, 1.0, 0); scene.add(bounce);
  const near = new THREE.PointLight('#8a6440', 5, 2.6, 2); near.position.set(0, 1.1, 2.0); scene.add(near);
  for (const [x, y, z, i] of [[-2.6, 2.1, -1.2, 6], [2.6, 2.1, -1.0, 6], [-2.6, 1.7, 1.6, 3.5], [2.6, 1.7, 1.6, 3.5]]) {
    const l = new THREE.PointLight('#8a6440', i, 3.2, 2); l.position.set(x, y, z); scene.add(l);
  }
  log('LIGHT', { key: 'pendant_spot', color: '#ffb36a', intensity: W.lights.spot.intensity, shadow_map: W.lights.spot.shadow.mapSize.x, exposure: renderer.toneMappingExposure, fog_density: scene.fog.density, back_wall: 'black (unlit)' });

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

  // ---------- input: look, zoom, stake dial ----------
  const canvas = renderer.domElement;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const dialUnder = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    return ray.intersectObjects(W.dialHit, false).length > 0;
  };
  const setStake = (v, via) => {
    const before = stake.value, after = stake.set(v);
    W.setDial(after);
    log('INPUT', { action: 'stake_preview', via, before, after, note: 'preview only — no bet/settlement rule' });
  };
  const pts = new Map();
  let pinch0 = 0, zoom0 = 1, downAt = null;
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    downAt = pts.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zoom0 = look.tZoom; }
    $('hint').classList.add('dim');
  });
  canvas.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId);
    if (!p) { canvas.style.cursor = dialUnder(e) ? 'pointer' : ''; return; }
    if (pts.size === 1) {
      const k = 0.0042 * look.zoom;
      look.tYaw += (e.clientX - p.x) * k; look.tPitch += (e.clientY - p.y) * k;
    }
    p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) look.tZoom = zoom0 * pinch0 / d; }
    clampLook();
  });
  const up = e => {
    if (downAt && pts.size === 1 && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 6 && performance.now() - downAt.t < 400 && dialUnder(e)) {
      setStake(stake.value % 5 + 1, 'click');
    }
    pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0; downAt = null;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => { pts.delete(e.pointerId); downAt = null; });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    if (dialUnder(e)) { setStake(stake.value + (e.deltaY < 0 ? 1 : -1), 'wheel'); return; }
    look.tZoom *= Math.exp(e.deltaY * 0.001); clampLook();
  }, { passive: false });
  canvas.addEventListener('dblclick', e => { if (!dialUnder(e)) resetView(); });

  const setWork = (on) => {
    work = on;
    hemi.intensity = on ? 2.2 : 0.55;
    hemi.color.set(on ? '#ffffff' : '#4a3e30');
    W.lights.spot.color.set(on ? '#ffffff' : '#ffb36a');
    scene.fog.density = on ? 0.01 : 0.035;
    shaft.cone.visible = shaft.dust.visible = !on;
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
    if (e.target.closest?.('button, details')) return;
    const k = e.key.toLowerCase();
    if (k === 'r') resetView();
    else if (k === 't') tableView();
    else if (k === 'l') setWork(!work);
    else if (k === 'f') setFlicker(!flicker);
    else if (k === '+' || k === '=') setStake(stake.value + 1, 'key');
    else if (k === '-') setStake(stake.value - 1, 'key');
    else if (k.startsWith('arrow')) { keys.add(k); e.preventDefault(); }
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));

  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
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
  let frames = 0, fpsT = 0, nextFlick = 2, flickT = 0, lastView = null;
  const spotBase = W.lights.spot.intensity;
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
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
    cam.quaternion.slerpQuaternions(qSeat, over.quat, b);
    cam.fov = THREE.MathUtils.lerp(seatVfov(cam.aspect) * look.zoom, over.vfov, b);
    cam.updateProjectionMatrix();
    const hideChair = b > 0.5;
    if (myChair[0] && myChair[0].visible === hideChair) for (const o of myChair) o.visible = !hideChair;
    const view = b > 0.995 ? 'whole_table' : b < 0.005 ? 'seat' : null;
    if (view && view !== lastView) { log('CAMERA', { view, fov: cam.fov, eye: cam.position.toArray().map(v => +v.toFixed(2)).join(',') }); lastView = view; }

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
    shaft.mat.uniforms.uStrength.value = 0.06 * glow;
    for (const f of W.anim) f(t, dt);
    shaft.update(t, dt);
    screens.update(t, glow);
    stat.update(t);
    renderer.render(scene, cam);
    frames++; fpsT += dt;
    if (fpsT >= 10) { log('RENDER', { fps: frames / fpsT, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, view_blend: look.blend, fov: cam.fov }); frames = 0; fpsT = 0; }
    requestAnimationFrame(frame);
  }
  status('완료', 1);
  log('LOAD', { stage: 'ready', total_ms: performance.now() - t0 });
  $('loader').classList.add('done');
  window.__gm = { scene, cam, look, W, renderer, L, setWork, setStake, tableView, ready: true };
  frame();
}

// diagnostics panel mirrors the structured log
const addLine = (level, line) => {
  const el = $('log-lines'); if (!el) return;
  const d = document.createElement('div'); d.className = 'lv-' + level; d.textContent = line; el.appendChild(d);
  while (el.childNodes.length > 200) el.firstChild.remove();
};
onLog(addLine);
for (const { level, line } of lines) addLine(level, line);

main().catch(e => {
  log('LOAD', { stage: 'fatal', error: e.message || String(e), next: 'open 진단 for the failing file' }, 'ERROR');
  status('불러오기 실패: ' + (e.message || e), null);
  $('loader').classList.add('error');
});
