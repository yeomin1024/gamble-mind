// VERSION: v1.14.0 — 2026-12-07 — opponent face pictures opp_face_pant (HP ≤ 50 %) / opp_face_pain (HP ≤ 25 %, shock)
// v1.8.0 — 2026-12-06 — version bump only (line images 72–78 now in assets/textures)
// v1.7.0 — 2026-12-06 — line/mark strip images 72–78 (pending ChatGPT)
// v1.6.0 — 2026-12-06 — opponent face image + alpha (opp_face*), shock helmet images 67–71 (helmet*)
// v1.1.0 — 2026-12-06 — mask images 62-66 (opponent mask; pending until delivered) · v0.9.0 — 2026-12-06 — dice images 57-61 (diceFaces/diceBone/cupLeather/cupInside/cupRim; pending until delivered) · v0.7.0 — new item images 51-56 (taser, remote, block sticker, hand-rest polygraph; pending) · v0.6.3 — tumbler grime mask + bottle label images (49/50, pending) · v0.6.1 — detector v2 crops widened to the delivered border · v0.6.0 — mood v2 swaps (MOOD_V2), cctv housing image (pending) · v0.5.1 — 2nd audit images 27-36 · v0.5.0 — 합선기 + audit images (pending from ChatGPT, fall back until they arrive); tin can image applied
// v0.4.0 — only the face/band images the GLBs do not carry are loaded here; all other
//   surfaces keep the GLB's embedded images (docs/all-surface-texture-audit.md)
// v0.3.0 — material set for the GLB-based scene
// Source of truth for geometry is now assets/models/{room,table}_blockout.glb (docs/2026-12-05-final-implementation.md).
// This module only decides SURFACES:
//   * tileable photos (assets/textures/*.jpg, or the GLB's own embedded albedo) → world-space triplanar
//     mapping, because the blockout UVs are per-face cube unwraps that stretch tiled images;
//   * one-piece face images (door, relay cabinet, CRT bezel, fan, cash box, apron, corner plate) →
//     mapped once on a separate face plane (see scene.js);
//   * colour maps sRGB, everything else linear; face/display textures clamp, surfaces repeat.
// A missing image is logged (TEXTURE source=missing) and that surface falls back to a flat colour.
import * as THREE from 'three';
import { log } from './log.js';

export const IMAGE_FILES = {
  iron: 'iron_rust', plate: 'iron_plate_rivets', door: 'door_steel_front', relay: 'relay_cabinet_front',
  apron: 'apron_suits', band: 'iron_band_rivets', vent: 'vent_grille', fan: 'wall_fan_housing',
  crt: 'crt_monitor_front', cashbox: 'cashbox_front', jbox: 'junction_box_front',
  // 합선기 (v0.5.0) — requested from ChatGPT (assets/textures/textures_chatgpt_v2.md); missing = pending, falls back
  shortPanel: 'prop_short_circuit_panel', copper: 'prop_copper_terminal', redWire: 'prop_jumper_insulation_red',
  // surface audit (audit.js, v0.5.0) — replace near-flat images and a stand-in
  darkGlass: 'prop_dark_glass', bakelite: 'prop_black_bakelite', blackout: 'room_blackout_concrete', cardboard: 'decor_cardboard_box',
  // already in the repo but never applied before v0.5.0 (docs/2026-12-05-final-implementation.md: coin tins)
  tin: 'tin_canister_side',
  // 2nd full pass (user 2026-12-05 "술잔, 술병, 돋보기, 카드, 전광판 … 눈에 보이는 모든 부분"): code-drawn screens get an
  // image underneath, and parts that borrowed an unrelated shared image get their own
  chrome: 'prop_worn_chrome', cork: 'prop_bottle_cork', pack: 'prop_cigarette_pack', foil: 'prop_pack_foil', elastic: 'prop_elastic_band',
  brownGlass: 'prop_bottle_glass_brown', ledPanel: 'screen_led_panel', crtGlass: 'crt_screen_glass',
  drum: 'decor_oil_drum_side', galv: 'decor_galvanized_metal',
  // v0.6.0 — surveillance camera housing (web/cctv.js)
  cctvHousing: 'cctv_housing_metal',
  // v0.6.3 (user 2026-12-05 "술잔, 술병은 그대로인데?"): the tumbler kept the GLB's clean prop_glass_surface at 30 % opacity
  // (never requested) and the bottle had no label → grime mask for the tumbler glass (grey = alpha), blank old bottle label
  glassGrime: 'prop_glass_grime', bottleLabel: 'prop_bottle_label',
  // v0.7.0 (user 2026-12-05 "테이저건, 리모컨, 탐지 차단 스티커 아이템 추가 … 거짓말 탐지기는 손을 얹어서 하는 간단한 형태로")
  taserCasing: 'prop_taser_casing', taserFront: 'prop_taser_front', remoteFace: 'prop_remote_face',
  blockSticker: 'prop_block_sticker', handPlate: 'prop_polygraph_hand_plate', gauge: 'prop_polygraph_gauge',
  // v0.9.0 (user 2026-12-06 "57~61 확인하고 주사위에 입혀줘") — blind-dice set (web/dice.js)
  diceFaces: 'prop_dice_faces', diceBone: 'prop_dice_bone', cupLeather: 'prop_dice_cup_leather', cupInside: 'prop_dice_cup_inside', cupRim: 'prop_dice_cup_rim',
  // v1.1.0 (user 2026-12-06 "가면 만들어서 내가 올린 사람 모델링 얼굴에 가면 씌워서") — opponent mask (web/opponent.js)
  maskFront: 'mask_front', maskHeight: 'mask_height', maskInside: 'mask_inside', maskTwine: 'mask_twine', maskSurface: 'mask_surface',
  // v1.6.0 (user 2026-12-06 "내가 첨부한 이미지로 상대 얼굴 모델링") — the floating opponent face (web/face.js), made from the user's image
  oppFace: 'opp_face', oppFaceAlpha: 'opp_face_alpha',
  oppFacePant: 'opp_face_pant', oppFacePain: 'opp_face_pain',   // v1.14.0 expression pictures (tools/build_opp_expr.py)
  // v1.6.0 shock helmets (web/helmet.js) — images 67–71
  helmetShell: 'helmet_shell_metal', helmetPlate: 'helmet_top_plate', helmetSponge: 'helmet_sponge_lining', helmetStrap: 'helmet_strap_leather', helmetCable: 'helmet_cable_rubber',
  // v1.7.0 (user 2026-12-06 "모든 선 표시 텍스처 이미지도 방 분위기에 맞춰") — line / mark strips 72–78 (web/lines.js)
  lineGroove: 'line_groove', lineUsable: 'line_usable_brass', lineActive: 'line_active_yellow', activePlate: 'label_active_plate',
  markChalk: 'mark_chalk_white', markBlood: 'mark_blood_paint', markEngrave: 'mark_engrave_cut',
};
// v0.6.0 mood pass (user 2026-12-05 "공포스럽고 섬뜩한 분위기랑 어울리지 않는 텍스처 모두 찾아서"): images that are too clean /
// bright for the room. When `<name>_v2.jpg` exists the viewer swaps it in for the GLB's embedded image of that name
// (scene.js) or for the face image (crt). crop = part of the v2 image that matches the original aspect (u0,v0,u1,v1).
export const MOOD_V2 = {
  card_rock: { crop: [0.015, 0, 0.985, 1] }, card_paper: { crop: [0.015, 0, 0.985, 1] }, card_scissors: { crop: [0.015, 0, 0.985, 1] },
  card_back: { crop: [0.015, 0, 0.985, 1] }, felt_green: {}, table_chalk_marking: {},
  // 43/44 as delivered draw the yellow border a little outside the requested band (paddle 19-80 %, panel 5-95 % of the
  // width, measured) → crop a bit wider so the border stays whole; horizontal squeeze ~12 % / ~9 %
  detector_paddle: { crop: [0.18, 0, 0.82, 1] }, detector_panel: { crop: [0.035, 0, 0.965, 1] },
  polygraph_trace: { crop: [0, 0.21875, 1, 0.78125] }, unchecked: {}, crt_monitor_front: {},
};
export const PENDING_IMAGES = ['shortPanel', 'copper', 'redWire', 'darkGlass', 'bakelite', 'blackout', 'cardboard',
  'chrome', 'cork', 'pack', 'foil', 'elastic', 'brownGlass', 'ledPanel', 'crtGlass', 'drum', 'galv', 'cctvHousing',
  'glassGrime', 'bottleLabel', 'taserCasing', 'taserFront', 'remoteFace', 'blockSticker', 'handPlate', 'gauge',
  'diceFaces', 'diceBone', 'cupLeather', 'cupInside', 'cupRim', 'maskFront', 'maskHeight', 'maskInside', 'maskTwine', 'maskSurface',
  'lineGroove', 'lineUsable', 'lineActive', 'activePlate', 'markChalk', 'markBlood', 'markEngrave'];

function loadImage(src) {
  return new Promise(res => {
    const im = new Image();
    im.onload = () => res(im.naturalWidth > 0 ? im : null);
    im.onerror = () => res(null);
    im.src = src;
  });
}

export async function loadImages(onProgress) {
  const keys = Object.keys(IMAGE_FILES);
  const out = {};
  let done = 0;
  await Promise.all(keys.map(async k => {
    out[k] = await loadImage(`assets/textures/${IMAGE_FILES[k]}.jpg`);
    onProgress?.(++done, keys.length);
  }));
  out.moodV2 = {};
  await Promise.all(Object.keys(MOOD_V2).map(async n => { out.moodV2[n] = await loadImage(`assets/textures/${n}_v2.jpg`); }));
  const moodGot = Object.keys(MOOD_V2).filter(n => out.moodV2[n]);
  log('TEXTURE', { step: 'mood_v2', found: moodGot.length, expected: Object.keys(MOOD_V2).length,
    pending_chatgpt: Object.keys(MOOD_V2).filter(n => !out.moodV2[n]).map(n => n + '_v2').join(',') || 'none' });
  if (out.moodV2.crt_monitor_front) out.crt = out.moodV2.crt_monitor_front;   // face image, swapped at the source
  const missing = keys.filter(k => !out[k] && !PENDING_IMAGES.includes(k));
  const pending = PENDING_IMAGES.filter(k => !out[k]);
  log('TEXTURE', { images_found: keys.length - missing.length - pending.length, images_expected: keys.length, missing: missing.join(',') || 'none', pending_chatgpt: pending.map(k => IMAGE_FILES[k]).join(',') || 'none' },
    missing.length ? 'WARNING' : 'INFO');
  return out;
}

// Seam check + offset-and-blend fix for tiling photos (only when the wrap edge is clearly visible).
function seamFixed(img, key) {
  const c = document.createElement('canvas');
  const w = c.width = img.naturalWidth || img.width, h = c.height = img.naturalHeight || img.height;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  const src = x.getImageData(0, 0, w, h), d = src.data;
  const px = (i, j) => (j * w + i) * 4;
  const ratio = (axis) => {
    let e = 0, n = 0;
    const N = axis === 'x' ? h : w;
    for (let i = 0; i < N; i += 2) {
      const [a, b, c2, d2] = axis === 'x' ? [px(w - 1, i), px(0, i), px(w >> 1, i), px((w >> 1) + 1, i)]
        : [px(i, h - 1), px(i, 0), px(i, h >> 1), px(i, (h >> 1) + 1)];
      for (let k = 0; k < 3; k++) { e += Math.abs(d[a + k] - d[b + k]); n += Math.abs(d[c2 + k] - d[d2 + k]); }
    }
    return e / Math.max(n, 1);
  };
  const rx = ratio('x'), ry = ratio('y');
  const sx = rx > 1.6 ? w >> 1 : 0, sy = ry > 1.6 ? h >> 1 : 0;
  log('SEAM', { key, ratio_x: rx, ratio_y: ry, fixed: [sx && 'x', sy && 'y'].filter(Boolean).join('+') || 'none' }, sx || sy ? 'INFO' : 'DEBUG');
  if (!sx && !sy) return c;
  const out = x.createImageData(w, h), o = out.data, band = 0.16;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const ex = sx ? Math.min(i, w - 1 - i) / w : 1, ey = sy ? Math.min(j, h - 1 - j) / h : 1;
    let m = Math.min(ex, ey) / band; m = m >= 1 ? 1 : m * m * (3 - 2 * m);
    const p = px(i, j), q = px((i + sx) % w, (j + sy) % h);
    for (let k = 0; k < 3; k++) o[p + k] = d[p + k] * m + d[q + k] * (1 - m);
    o[p + 3] = 255;
  }
  x.putImageData(out, 0, 0);
  return c;
}

export function makeTex(src, { srgb = true, repeat = true, aniso = 8 } = {}) {
  const t = src.isTexture ? src : new THREE.CanvasTexture(src);
  if (!src.isTexture && src instanceof HTMLImageElement) t.image = src;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.anisotropy = aniso;
  if (!t.name && src.dataset?.key) t.name = src.dataset.key;
  t.needsUpdate = true;
  return t;
}

// World-space triplanar albedo. scale = metres per image tile along world X, Y, Z.
export function triplanar(map, { scale = [1, 1, 1], rough = 0.85, metal = 0, color = '#ffffff', name = 'tri' } = {}) {
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: metal, color });
  m.name = name;
  m.userData.triScale = new THREE.Vector3(...scale);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTri = { value: m.userData.triScale };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTriP;\nvarying vec3 vTriN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTriP = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvTriN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTriP;\nvarying vec3 vTriN;\nuniform vec3 uTri;')
      .replace('#include <map_fragment>', `
        vec3 bw = pow(abs(normalize(vTriN)), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
        vec4 tx = texture2D(map, vec2(vTriP.z / uTri.z, vTriP.y / uTri.y));
        vec4 ty = texture2D(map, vec2(vTriP.x / uTri.x, vTriP.z / uTri.z));
        vec4 tz = texture2D(map, vec2(vTriP.x / uTri.x, vTriP.y / uTri.y));
        diffuseColor *= tx * bw.x + ty * bw.y + tz * bw.z;`);
  };
  m.customProgramCacheKey = () => 'triplanar-v1';
  return m;
}

// Build the shared material library from the loaded JPGs.
export function buildLibrary(imgs, aniso) {
  const L = {};
  const surf = (key, opts, fallback) => {
    if (imgs[key]) {
      const tx = makeTex(seamFixed(imgs[key], key), { aniso }); tx.name = IMAGE_FILES[key];
      L[key] = triplanar(tx, { ...opts, name: key });
      L[key].userData.source = 'image';
    } else {
      L[key] = new THREE.MeshStandardMaterial({ color: fallback, roughness: opts.rough ?? 0.9, metalness: opts.metal ?? 0 });
      L[key].userData.source = 'missing';
    }
  };
  surf('iron', { scale: [0.6, 0.6, 0.6], rough: 0.8, metal: 0.35 }, '#302b25');
  surf('band', { scale: [0.075, 0.05, 0.075], rough: 0.8, metal: 0.35 }, '#302b25');

  // one-piece face images
  const face = (key, opts = {}) => {
    if (!imgs[key]) { L[key] = null; return; }
    const tx = makeTex(imgs[key], { repeat: false, aniso }); tx.name = IMAGE_FILES[key];
    L[key] = new THREE.MeshStandardMaterial({ map: tx, roughness: opts.rough ?? 0.8, metalness: opts.metal ?? 0.2, color: opts.color ?? '#ffffff' });
    L[key].userData.source = 'image';
    if (opts.redGlow) addRedGlow(L[key], imgs[key], aniso);
  };
  face('door'); face('relay', { redGlow: true }); face('crt', { rough: 0.6, metal: 0 }); face('fan');
  face('cashbox'); face('apron', { rough: 0.85, metal: 0 }); face('plate'); face('vent'); face('jbox', { color: '#8a8a8a' });

  for (const [key, opt] of [['copper', { scale: [0.04, 0.04, 0.04], rough: 0.45, metal: 0.7 }], ['redWire', { scale: [0.05, 0.05, 0.05], rough: 0.6 }]]) {
    if (imgs[key]) surf(key, opt, '#000'); else L[key] = null;
  }
  if (imgs.shortPanel) face('shortPanel', { rough: 0.7, metal: 0.3 }); else L.shortPanel = null;
  // v0.7.0 item faces (one-piece, on code-built planes) + taser casing (tileable, triplanar); null = pending
  face('taserFront', { rough: 0.6, metal: 0.1 }); face('remoteFace', { rough: 0.55, metal: 0 });
  face('blockSticker', { rough: 0.45, metal: 0.4 }); face('handPlate', { rough: 0.65, metal: 0.35 }); face('gauge', { rough: 0.35, metal: 0 });
  if (imgs.taserCasing) surf('taserCasing', { scale: [0.07, 0.07, 0.07], rough: 0.6 }, '#000'); else L.taserCasing = null;
  if (imgs.cardboard) surf('cardboard', { scale: [0.6, 0.6, 0.6], rough: 0.95 }, '#000'); else L.cardboard = null;
  for (const [key, opt] of [['chrome', { scale: [0.05, 0.05, 0.05], rough: 0.4, metal: 0.8 }], ['pack', { scale: [0.09, 0.09, 0.09], rough: 0.8 }], ['cork', { scale: [0.04, 0.04, 0.04], rough: 0.9 }],
    ['foil', { scale: [0.04, 0.04, 0.04], rough: 0.35, metal: 0.6 }], ['elastic', { scale: [0.05, 0.05, 0.05], rough: 0.85 }],
    ['galv', { scale: [0.35, 0.35, 0.35], rough: 0.6, metal: 0.6 }]]) {
    if (imgs[key]) surf(key, opt, '#000'); else L[key] = null;
  }
  // images laid on the GLB's own UVs (glTF convention: no vertical flip)
  L.uvTex = {};
  for (const key of ['tin', 'darkGlass', 'bakelite', 'blackout', 'brownGlass', 'drum']) {
    if (!imgs[key]) continue;
    const t = makeTex(imgs[key], { aniso }); t.flipY = false; t.name = IMAGE_FILES[key]; L.uvTex[key] = t;
  }
  // tumbler grime = alpha mask on the GLB glass UVs (linear data, no flip); label = own CylinderGeometry UVs (flip, sRGB)
  if (imgs.glassGrime) { const t = makeTex(imgs.glassGrime, { aniso, srgb: false }); t.flipY = false; t.name = IMAGE_FILES.glassGrime; L.uvTex.glassGrime = t; }
  if (imgs.bottleLabel) { const t = makeTex(imgs.bottleLabel, { aniso }); t.wrapT = THREE.ClampToEdgeWrapping; t.name = IMAGE_FILES.bottleLabel; L.uvTex.bottleLabel = t; }
  if (imgs.cctvHousing) surf('cctvHousing', { scale: [0.12, 0.12, 0.12], rough: 0.65, metal: 0.4 }, '#000'); else L.cctvHousing = null;
  // mood v2 textures for GLB embedded images (glTF UVs: no flip); crop → repeat/offset
  L.moodTex = {};
  for (const [n, cfg] of Object.entries(MOOD_V2)) {
    const im = imgs.moodV2?.[n];
    if (!im || n === 'crt_monitor_front') continue;
    const t = makeTex(im, { aniso, repeat: !cfg.crop }); t.flipY = false; t.name = n + '_v2';
    if (cfg.crop) { const [u0, v0, u1, v1] = cfg.crop; t.repeat.set(u1 - u0, v1 - v0); t.offset.set(u0, v0); }
    L.moodTex[n] = t;
  }
  L.moodPending = new Set(Object.keys(MOOD_V2).filter(n => !imgs.moodV2?.[n]));
  L.screenImgs = { ledPanel: imgs.ledPanel || null, crtGlass: imgs.crtGlass || null };   // drawn under the live canvases (screens.js)
  L.bulb = new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffb45a', emissiveIntensity: 6, roughness: 0.3 });
  return L;
}

// Indicator lamps painted in the relay image glow: emissive mask = clearly red pixels.
function addRedGlow(mat, img, aniso) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const id = x.getImageData(0, 0, c.width, c.height);
  let n = 0;
  for (let i = 0; i < id.data.length; i += 4) {
    const r = id.data[i], g = id.data[i + 1], b = id.data[i + 2];
    const on = r > 70 && r > g * 1.8 && r > b * 1.8;
    id.data[i] = on ? 255 : 0; id.data[i + 1] = on ? 40 : 0; id.data[i + 2] = on ? 30 : 0;
    if (on) n++;
  }
  x.putImageData(id, 0, 0);
  if (n > 50) {
    mat.emissive = new THREE.Color('#ff2a18');
    mat.emissiveMap = makeTex(c, { repeat: false, aniso });
    mat.emissiveIntensity = 2.2;
  }
  log('TEXTURE', { key: 'relay', emissive_red_pixels: n });
}
