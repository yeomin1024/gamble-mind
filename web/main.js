// VERSION: v0.2.0 — 2026-12-04 — ChatGPT material images applied (19/19); first-person (player seat) view of the gambling room
// Pipeline: LOAD data json → TEXTURE images/fallback → BUILD room+table → LIGHT → RENDER loop.
// Look around: drag / arrow keys · zoom: wheel / pinch · R or double-click: face the table ·
// L: work light (neutral, for checking shapes) · F: lamp flicker on/off.
import * as THREE from './vendor/three.module.min.js';
import { log, timed, onLog, lines } from './log.js';
import { loadImages, buildMaterials } from './materials.js';
import { buildWorld } from './scene.js';
import { makeScreens, makeStatic } from './screens.js';

export const VERSION = 'v0.2.0';
const $ = (id) => document.getElementById(id);
const status = (t, frac) => {
  $('load-text').textContent = t;
  if (frac != null) $('load-bar').style.width = Math.round(frac * 100) + '%';
};

// Player seat: behind the +Z edge, eye above the felt, facing the opponent (-Z).
// Height is a raised seat so both side CRTs and the far banks stay in frame.
const SEAT = { eye: [0, 2.0, 2.78], target: [0, 0.78, -0.2], hfov: 86 };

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

// Soft round sprite for dust and smoke.
function softDot(size = 64) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSmoke(dot) {
  return (pos) => {
    const group = new THREE.Group();
    const puffs = [];
    for (let i = 0; i < 14; i++) {
      const m = new THREE.SpriteMaterial({ map: dot, color: '#9a948a', transparent: true, opacity: 0, depthWrite: false });
      const s = new THREE.Sprite(m); group.add(s);
      puffs.push({ s, age: i / 14 * 6, seed: Math.random() * 10 });
    }
    return {
      object: group,
      update(t, dt) {
        for (const p of puffs) {
          p.age = (p.age + dt) % 6;
          const k = p.age / 6;
          p.s.position.set(pos[0] + Math.sin(p.age * 1.3 + p.seed) * 0.03 * k * 3, pos[1] + k * 0.9, pos[2] + Math.cos(p.age + p.seed) * 0.03 * k * 3);
          const sc = 0.03 + k * 0.22; p.s.scale.set(sc, sc, sc);
          p.s.material.opacity = Math.sin(k * Math.PI) * 0.16;
        }
      },
    };
  };
}

// Additive cone of light under the pendant (fake volumetric) + floating dust.
function makeShaft(dot, from, toY, radius) {
  const h = from[1] - toY;
  const g = new THREE.CylinderGeometry(0.12, radius, h, 40, 1, true);
  g.translate(0, -h / 2, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color('#ffb36a') }, uStrength: { value: 0.07 }, uH: { value: h } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV;
      void main(){ vY = position.y; vec4 wp = modelViewMatrix*vec4(position,1.0);
        vN = normalize(normalMatrix*normal); vV = normalize(-wp.xyz); gl_Position = projectionMatrix*wp; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uStrength; uniform float uH; varying float vY; varying vec3 vN; varying vec3 vV;
      void main(){ float along = clamp(1.0 + vY/uH, 0.0, 1.0);
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
        gl_FragColor = vec4(uColor * uStrength * edge * along * along, 1.0); }`,
  });
  const cone = new THREE.Mesh(g, mat); cone.position.set(from[0], from[1], from[2]); cone.name = 'light_shaft';
  const N = 500, pos = new Float32Array(N * 3), seeds = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt(Math.random()) * radius * 0.9, a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = toY + Math.random() * h; pos[i * 3 + 2] = Math.sin(a) * r; seeds[i] = Math.random() * 100;
  }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: dot, size: 0.012, color: '#ffcf9a', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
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

async function main() {
  const t0 = performance.now();
  log('LOAD', { stage: 'start', version: VERSION, ua: navigator.userAgent.split(') ')[0] + ')' });
  status('좌표 데이터 읽는 중…', 0.03);
  const [layout, props, contract] = await Promise.all([
    getJSON('data/layout.json'), getJSON('data/room_props.json'), getJSON('data/game_contract.json'),
  ]);
  log('LOAD', { stage: 'data', layout_version: layout.version, slots: layout.slots.length, result_slots: layout.result_slots.length, monitors: layout.monitors.length, room_props: props.length });

  status('재질 이미지 확인 중…', 0.08);
  const imgs = await loadImages((d, n) => status(`재질 이미지 확인 중… ${d}/${n}`, 0.08 + 0.3 * d / n));
  const icons = {};
  await Promise.all(['rock', 'paper', 'scissors', 'heart'].map(async k => { icons[k] = await loadIcon(`assets/ui/${k}.png`); }));
  log('LOAD', { stage: 'ui_icons', loaded: Object.values(icons).filter(Boolean).length, expected: 4 });

  const lowQ = (() => { try { return localStorage.getItem('gm_quality') === 'low'; } catch (_) { return false; } })();
  const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: !lowQ, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowQ ? 1 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const aniso = renderer.capabilities.getMaxAnisotropy();

  status('표면 질감 만드는 중…', 0.42);
  await new Promise(r => setTimeout(r, 30)); // let the status paint before the heavy step
  const M = timed('TEXTURE', 'build_materials', () => buildMaterials(imgs, layout, Math.min(aniso, 8)));
  const sources = Object.entries(M).filter(([, m]) => m?.userData?.source).map(([k, m]) => `${k}:${m.userData.source}`);
  log('TEXTURE', { materials: sources.join(',') }, 'DEBUG');

  status('방과 테이블 세우는 중…', 0.75);
  await new Promise(r => setTimeout(r, 30));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#020101');
  scene.fog = new THREE.FogExp2('#070504', 0.04);
  const screens = makeScreens(icons, contract);
  const stat = makeStatic();
  const dot = softDot();
  const W = timed('BUILD', 'world', () => buildWorld(M, layout, props, { screens, staticScreen: stat, smoke: makeSmoke(dot), shadowSize: lowQ ? 1024 : 2048 }));
  scene.add(W.root);
  const c = W.check;
  log('BUILD', { meshes: c.meshes, white_outlines: c.outlines, expected_outlines: layout.slots.length + layout.result_slots.length, monitors: c.monitors, room_props_built: c.builtProps, room_props_missing: c.missingProps.join(',') || 'none', table_items: c.forbidden.length });
  if (c.outlines !== layout.slots.length + layout.result_slots.length) log('BUILD', { check: 'outlines', result: 'MISMATCH' }, 'WARNING');
  if (c.forbidden.length) log('BUILD', { check: 'no_table_items', result: 'FAIL', names: c.forbidden.join(',') }, 'WARNING');

  // light shaft + dust under the pendant
  const shaft = makeShaft(dot, [0, 2.66, 0], 0.86, 1.25);
  scene.add(shaft.cone, shaft.dust);

  const hemi = new THREE.HemisphereLight('#4a3e30', '#0b0806', 0.6);
  scene.add(hemi);
  // very weak bounce from the felt so the underside of the shade and the near wall read as shapes
  const bounce = new THREE.PointLight('#6a7a40', 0.6, 4, 2); bounce.position.set(0, 1.0, 0); scene.add(bounce);
  // dim spill on the player's side so the carved front, vents and shackles read when looking down
  const near = new THREE.PointLight('#8a6440', 7, 2.8, 2); near.position.set(0, 0.85, 2.15); scene.add(near);
  // weak warm spill toward the side/back walls so props read as silhouettes (not a room-wide fill)
  for (const [x, y, z, i] of [[-2.7, 2.1, -1.3, 6], [2.7, 2.1, -0.9, 6], [0.2, 2.3, -2.6, 4.5], [-2.6, 1.6, 1.6, 3], [2.6, 1.6, 1.6, 3]]) {
    const l = new THREE.PointLight('#8a6440', i, 3.4, 2); l.position.set(x, y, z); scene.add(l);
  }
  log('LIGHT', { key: 'pendant_spot', color: '#ffb36a', intensity: W.lights.spot.intensity, angle_deg: THREE.MathUtils.radToDeg(W.lights.spot.angle), shadow_map: W.lights.spot.shadow.mapSize.x, exposure: renderer.toneMappingExposure, fog_density: scene.fog.density });

  // ---------- camera + look controls ----------
  const cam = new THREE.PerspectiveCamera(60, 1, 0.03, 30);
  cam.rotation.order = 'YXZ';
  const eye = new THREE.Vector3(...SEAT.eye);
  const dir = new THREE.Vector3(...SEAT.target).sub(eye);
  const base = { yaw: Math.atan2(-dir.x, -dir.z), pitch: Math.atan2(dir.y, Math.hypot(dir.x, dir.z)) };
  const look = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, hfov: SEAT.hfov, tHfov: SEAT.hfov };
  const LIM = { yaw: 1.95, up: 0.75, down: -0.95 };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let flicker = !reduce, work = false;

  const clampLook = () => {
    look.tYaw = THREE.MathUtils.clamp(look.tYaw, -LIM.yaw, LIM.yaw);
    look.tPitch = THREE.MathUtils.clamp(look.tPitch, LIM.down, LIM.up);
    look.tHfov = THREE.MathUtils.clamp(look.tHfov, 35, 100);
  };
  const resetView = () => { look.tYaw = 0; look.tPitch = 0; look.tHfov = SEAT.hfov; log('INPUT', { action: 'reset_view' }); };

  const canvas = renderer.domElement;
  const pts = new Map();
  let pinch0 = 0, hfov0 = 0;
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); hfov0 = look.tHfov; }
    $('hint').classList.add('dim');
  });
  canvas.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return;
    if (pts.size === 1) {
      const k = 0.0042 * (look.hfov / 84);
      look.tYaw += (e.clientX - p.x) * k; look.tPitch += (e.clientY - p.y) * k;
    }
    p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) look.tHfov = hfov0 * pinch0 / d; }
    clampLook();
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); look.tHfov *= Math.exp(e.deltaY * 0.001); clampLook(); }, { passive: false });
  canvas.addEventListener('dblclick', resetView);

  const setWork = (on) => {
    work = on;
    hemi.intensity = on ? 2.2 : 0.6;
    hemi.color.set(on ? '#ffffff' : '#4a3e30');
    W.lights.spot.color.set(on ? '#ffffff' : '#ffb36a');
    scene.fog.density = on ? 0.01 : 0.04;
    shaft.cone.visible = shaft.dust.visible = !on;
    $('b-work').setAttribute('aria-pressed', on);
    log('LIGHT', { action: 'work_light', on, hemi: hemi.intensity, fog: scene.fog.density });
  };
  const setFlicker = (on) => { flicker = on; $('b-flicker').setAttribute('aria-pressed', on); log('LIGHT', { action: 'flicker', on }); };
  const setQuality = () => {
    try { localStorage.setItem('gm_quality', lowQ ? 'high' : 'low'); } catch (_) { /* ignore */ }
    log('INPUT', { action: 'quality', next: lowQ ? 'high' : 'low' });
    location.reload();
  };
  $('b-reset').onclick = resetView;
  $('b-work').onclick = () => setWork(!work);
  $('b-flicker').onclick = () => setFlicker(!flicker);
  $('b-quality').onclick = setQuality;
  $('b-quality').textContent = lowQ ? '화질: 낮음' : '화질: 높음';
  $('b-flicker').setAttribute('aria-pressed', flicker);
  const keys = new Set();
  addEventListener('keydown', e => {
    if (e.target.closest?.('button, details')) return;
    const k = e.key.toLowerCase();
    if (k === 'r') resetView();
    else if (k === 'l') setWork(!work);
    else if (k === 'f') setFlicker(!flicker);
    else if (k.startsWith('arrow')) { keys.add(k); e.preventDefault(); }
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));

  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
  };
  addEventListener('resize', resize); resize();

  // ---------- render loop ----------
  const clock = new THREE.Clock();
  let frames = 0, fpsT = 0, nextFlick = 2, flickT = 0;
  const spotBase = W.lights.spot.intensity;
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    if (keys.has('arrowleft')) look.tYaw += dt * 1.2;
    if (keys.has('arrowright')) look.tYaw -= dt * 1.2;
    if (keys.has('arrowup')) look.tPitch += dt * 0.9;
    if (keys.has('arrowdown')) look.tPitch -= dt * 0.9;
    if (keys.size) clampLook();
    const k = 1 - Math.exp(-dt * 10);
    look.yaw += (look.tYaw - look.yaw) * k; look.pitch += (look.tPitch - look.pitch) * k; look.hfov += (look.tHfov - look.hfov) * k;
    const breathe = reduce ? 0 : 1;
    cam.position.set(eye.x + Math.sin(t * 0.37) * 0.006 * breathe, eye.y + Math.sin(t * 0.8) * 0.004 * breathe, eye.z);
    cam.rotation.set(base.pitch + look.pitch + Math.sin(t * 0.5) * 0.002 * breathe, base.yaw + look.yaw, 0);
    const v = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(look.hfov) / 2) / cam.aspect);
    cam.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(v), 30, 100);
    cam.updateProjectionMatrix();

    // pendant sway + flicker (tungsten dips, never full blackouts)
    W.pendant.rotation.z = Math.sin(t * 0.6) * 0.018 * breathe;
    W.pendant.rotation.x = Math.sin(t * 0.43 + 1) * 0.012 * breathe;
    let glow = 1;
    if (flicker && !work) {
      if (t > nextFlick) { flickT = 0.08 + Math.random() * 0.25; nextFlick = t + 3 + Math.random() * 7; }
      if (flickT > 0) { flickT -= dt; glow = 0.55 + Math.random() * 0.4; }
      glow *= 0.97 + Math.sin(t * 13) * 0.015 + Math.sin(t * 31) * 0.01;
    }
    W.lights.spot.intensity = spotBase * glow * (work ? 1.4 : 1);
    W.lights.bulbGlow.intensity = 0.9 * glow;
    M.bulb.emissiveIntensity = 6 * glow;
    shaft.mat.uniforms.uStrength.value = 0.07 * glow;
    if (W.lights.alarm) W.lights.alarm.intensity = 0.45 + Math.sin(t * 2.2) * 0.15;
    for (const f of W.anim) f(t, dt);
    shaft.update(t, dt);
    screens.update(t, glow);
    stat.update(t);
    renderer.render(scene, cam);
    frames++; fpsT += dt;
    if (fpsT >= 10) { log('RENDER', { fps: frames / fpsT, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, yaw_deg: THREE.MathUtils.radToDeg(look.yaw), hfov: look.hfov }); frames = 0; fpsT = 0; }
    requestAnimationFrame(frame);
  }
  status('완료', 1);
  log('LOAD', { stage: 'ready', total_ms: performance.now() - t0 });
  $('loader').classList.add('done');
  window.__gm = { scene, cam, look, W, renderer, M, setWork, ready: true };
  frame();
}

// diagnostics panel mirrors the structured log
onLog((level, line) => {
  const el = $('log-lines'); if (!el) return;
  const d = document.createElement('div'); d.className = 'lv-' + level; d.textContent = line; el.appendChild(d);
  while (el.childNodes.length > 200) el.firstChild.remove();
});
for (const { level, line } of lines) { const el = $('log-lines'); if (el) { const d = document.createElement('div'); d.className = 'lv-' + level; d.textContent = line; el.appendChild(d); } }

main().catch(e => {
  log('LOAD', { stage: 'fatal', error: e.message, next: 'open 진단 for the failing file' }, 'ERROR');
  status('불러오기 실패: ' + e.message, null);
  $('loader').classList.add('error');
});
