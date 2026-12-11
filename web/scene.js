// VERSION: v1.29.0 — 2026-12-11 — setDial(v, rate) slower turn for the opponent dial staging · dialCentre
// v1.16.0 — 2026-12-07 — the pendant lamp hangs 0.37 m higher (it covered the opponent-table view), spot × 1.46
// v1.12.0 — 2026-12-07 — BUILD.clock (시계, the 6th board cell)
// v1.6.0 — 2026-12-06 — shock dial knob scaled 0.76 about the dial centre (it covered its bezel and ticks)
// v0.8.0 — 2026-12-05 — no tag/badge cloning (removed), stake face z-fight fix (flicker), returns slots + table for play.js
// v0.7.0 — 2026-12-05 — table re-arrangement + board (arrange.js), new code-built items, wall fan rebuilt
// v0.6.3 — bottle glass reads as brown glass (opacity), bottle label, tumbler grime mask
// v0.6.0 — surveillance cameras (cctv.js), mood v2 image swaps
// v0.5.1 — 2nd audit: own images for borrowed parts (pending), translucent liquid, stand-in marks on meshes
// v0.5.0 — 합선기 (short_circuiter) built in code for slots without GLB meshes (items.js); data-driven checks
// v0.4.0 — keep GLB embedded images everywhere, unlit back wall only, decor + cable/chain fixes (decor.js)
// v0.3.1 — model loading without data:/blob: fetches (claude.ai artifact CSP)
// v0.3.0 — GLB-based room + table (latest main) with textured surfaces
// Geometry = assets/models/room_blockout.glb + table_blockout.glb exactly as committed (they already
// contain the 2026-12-05 layout: centred door on +Z, black opponent wall, 4-sided cage, wall fixtures,
// two chairs, ceiling cuffs, flush side displays, shared stake dial, 6 cards, 10 items per side).
// This file only re-surfaces meshes by material/mesh name, adds face-image planes, dynamic screens,
// fan blades and the stake-dial pivot, and runs the hand-off checks from
// docs/2026-12-05-final-implementation.md (web step 2–3).
import * as THREE from 'three';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { buildDecor } from './decor.js';
import { buildShortCircuiter, buildTaser, buildRemote, buildBlockSticker, buildOneshotDevice, buildHandPolygraph, buildClock } from './items.js';
import { applyArrangement, ARR_SLOT_RE } from './arrange.js';
import { buildCCTV } from './cctv.js';
import { log } from './log.js';

// Loading never fetch()es a data: or blob: URL — the claude.ai artifact page blocks both (connect-src),
// which broke v0.3.0 there ("Failed to load buffer data:application/octet-stream…"):
//  * bytes come from the page's own file with fetch() (with progress);
//  * a .gltf.json copy (embedded base64 buffer) is decoded in-page and rebuilt into a GLB in memory;
//  * embedded images are decoded through an <img> element (img-src allows blob:), not ImageBitmapLoader/fetch.
const FILTERS = { 9728: THREE.NearestFilter, 9729: THREE.LinearFilter, 9984: THREE.NearestMipmapNearestFilter, 9985: THREE.LinearMipmapNearestFilter, 9986: THREE.NearestMipmapLinearFilter, 9987: THREE.LinearMipmapLinearFilter };
const WRAPS = { 33071: THREE.ClampToEdgeWrapping, 33648: THREE.MirroredRepeatWrapping, 10497: THREE.RepeatWrapping };
class ImgElementTextures {
  constructor(parser) { this.parser = parser; this.name = 'GM_img_element_textures'; }
  loadTexture(index) {
    const json = this.parser.json, td = json.textures[index], img = json.images?.[td.source];
    if (!img || img.bufferView === undefined) return null;          // external URI → default path
    return this.parser.getDependency('bufferView', img.bufferView).then(buf => new Promise((res, rej) => {
      const url = URL.createObjectURL(new Blob([buf], { type: img.mimeType || 'image/png' }));
      const el = new Image();
      el.onload = () => {
        URL.revokeObjectURL(url);
        const t = new THREE.Texture(el), sm = json.samplers?.[td.sampler] || {};
        t.flipY = false; t.name = td.name || img.name || '';
        t.magFilter = FILTERS[sm.magFilter] ?? THREE.LinearFilter; t.minFilter = FILTERS[sm.minFilter] ?? THREE.LinearMipmapLinearFilter;
        t.wrapS = WRAPS[sm.wrapS] ?? THREE.RepeatWrapping; t.wrapT = WRAPS[sm.wrapT] ?? THREE.RepeatWrapping;
        t.needsUpdate = true; res(t);
      };
      el.onerror = () => { URL.revokeObjectURL(url); rej(new Error(`image ${img.name || td.source} could not be decoded`)); };
      el.src = url;
    }));
  }
}
const loader = new GLTFLoader();
loader.register(p => new ImgElementTextures(p));

async function fetchBytes(url, onProgress) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} HTTP ${r.status}`);
  const total = +r.headers.get('content-length') || 0;
  if (!r.body) { const b = new Uint8Array(await r.arrayBuffer()); onProgress?.(b.length, b.length); return b; }
  const rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onProgress?.(n, total || n * 1.5); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
// glTF JSON with one embedded base64 buffer → GLB bytes (JSON chunk + BIN chunk)
function gltfJsonToGlb(bytes) {
  const j = JSON.parse(new TextDecoder().decode(bytes));
  const uri = j.buffers?.[0]?.uri || '';
  const comma = uri.indexOf(',');
  if (!uri.startsWith('data:') || comma < 0) throw new Error('expected one embedded base64 buffer');
  const b64 = atob(uri.slice(comma + 1)), bin = new Uint8Array(b64.length);
  for (let i = 0; i < b64.length; i++) bin[i] = b64.charCodeAt(i);
  delete j.buffers[0].uri; j.buffers[0].byteLength = bin.length;
  let js = new TextEncoder().encode(JSON.stringify(j));
  const jp = (4 - js.length % 4) % 4, bp = (4 - bin.length % 4) % 4;
  const total = 12 + 8 + js.length + jp + 8 + bin.length + bp;
  const out = new Uint8Array(total), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
  dv.setUint32(12, js.length + jp, true); dv.setUint32(16, 0x4E4F534A, true); out.set(js, 20); out.fill(0x20, 20 + js.length, 20 + js.length + jp);
  let o = 20 + js.length + jp;
  dv.setUint32(o, bin.length + bp, true); dv.setUint32(o + 4, 0x004E4942, true); out.set(bin, o + 8);
  return out.buffer;
}
export async function loadGLB(url, onProgress) {
  const bytes = await fetchBytes(url, onProgress);
  const isGlb = bytes.length > 4 && bytes[0] === 0x67 && bytes[1] === 0x6C && bytes[2] === 0x54 && bytes[3] === 0x46;
  const buf = isGlb ? bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) : gltfJsonToGlb(bytes);
  return new Promise((res, rej) => loader.parse(buf, '', g => res(g.scene), e => rej(e instanceof Error ? e : new Error(String(e?.message || e)))));
}

const SLOT_RE = /^(opponent|player)_(left|right)_r\dc\d_/;

// cylindrical unwrap for an upright cylinder (u = angle around Y, v = height); caps get the top/bottom rows
function cylUV(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.computeBoundingBox();
  const p = g.attributes.position, bb = g.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, h = bb.max.y - bb.min.y || 1;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = Math.atan2(p.getX(i) - cx, p.getZ(i) - cz) / (2 * Math.PI) + 0.5; uv[i * 2 + 1] = (p.getY(i) - bb.min.y) / h; }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let t = 0; t < p.count; t += 3) {   // caps (normal ≈ ±Y): planar patch from the image's middle third
    a.fromBufferAttribute(p, t); b.fromBufferAttribute(p, t + 1); c.fromBufferAttribute(p, t + 2);
    const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    if (Math.abs(n.y) < 0.9) continue;
    const r = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) || 1;
    for (let k = 0; k < 3; k++) { uv[(t + k) * 2] = 0.4 + (p.getX(t + k) - cx) / r * 0.3; uv[(t + k) * 2 + 1] = 0.5 + (p.getZ(t + k) - cz) / r * 0.45; uv[(t + k) * 2 + 1] += 9; }
  }
  for (let t = 0; t < p.count; t += 3) {   // triangles across the seam: lift the small-u corners by one turn
    if (uv[t * 2 + 1] > 5) { for (let k = 0; k < 3; k++) uv[(t + k) * 2 + 1] -= 9; continue; }   // cap (already mapped)
    const us = [uv[t * 2], uv[t * 2 + 2], uv[t * 2 + 4]];
    if (Math.max(...us) - Math.min(...us) > 0.5) for (let k = 0; k < 3; k++) if (us[k] < 0.5) uv[(t + k) * 2] += 1;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

export function dressWorld({ room, table }, L, layout, props, dyn) {
  const root = new THREE.Group(); root.name = 'World';
  root.add(room, table);
  root.updateMatrixWorld(true);
  const meshes = {};
  const byName = (n) => meshes[n] || [];
  root.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    // GLTFLoader strips '.' from node names (cage_post.001 → cage_post001); the original is in userData.name
    const orig = o.userData.name || o.name;
    o.name = orig;
    const base = orig.replace(/\.\d+$/, ''), base2 = base.replace(/_\d+$/, '');
    for (const k of new Set([orig, base, base2])) (meshes[k] ||= []).push(o);
  });
  const anim = [];
  const meshesFor = (slotId) => Object.keys(meshes).some(k => k.startsWith(slotId + '_') && !/^_(paint(_\d)?|tag|badge|badge_plate)$/.test(k.slice(slotId.length)));
  const lights = {};
  const stats = { retextured: 0, faces: 0 };

  // ---------- surfaces: keep every GLB material and its embedded image (docs/all-surface-texture-audit.md) ----------
  // Only three kinds of change, none of which drops the embedded `map`:
  //  1. big room/table surfaces whose blockout UVs are per-face unwraps → same embedded image, world-space triplanar;
  //  2. opponent back wall → unlit (MeshBasic) with its blackout image at 0.30 grey, like the Godot viewer;
  //  3. bulb / red LEDs / chalk → emissive driven by their own image.
  // mood v2 (v0.6.0): swap too-clean embedded images for their eerie `_v2` version when it exists (materials.js MOOD_V2)
  const moodSwapped = new Set();
  root.traverse(o => {
    if (!o.isMesh) return;
    for (const k of ['map', 'emissiveMap']) {
      const t = o.material[k], n = t?.name;
      if (n && L.moodTex?.[n]) {
        o.material[k] = L.moodTex[n];   // wrap: repeat for tiling images, clamp for cropped one-piece images (makeTex)
        o.material.needsUpdate = true; moodSwapped.add(n);
      }
    }
  });
  log('TEXTURE', { step: 'mood_v2_swap', swapped: [...moodSwapped].join(',') || 'none', still_original: [...(L.moodPending || [])].join(',') || 'none' });
  const glbMat = {};
  root.traverse(o => { if (o.isMesh && !(o.material.name in glbMat)) glbMat[o.material.name] = o.material; });
  const embedTri = new Map();
  const triFromEmbedded = (mat, scale, rough, metal, color = '#ffffff') => {
    if (!mat?.map) return null;
    const key = mat.uuid + scale.join(',') + color;
    if (!embedTri.has(key)) {
      mat.map.colorSpace = THREE.SRGBColorSpace;
      const m = dyn.triplanar(mat.map, { scale, rough, metal, color, name: mat.name + '_tri' });
      m.userData.source = 'glb_embedded';
      embedTri.set(key, m);
    }
    return embedTri.get(key);
  };
  const TRI = {   // GLB material name → triplanar tile size (m), roughness, metalness, tint
    floor_concrete: [[1.8, 1.8, 1.8], 0.9, 0], ceiling_concrete: [[2.2, 2.2, 2.2], 0.95, 0],
    concrete: [[2.2, 3.3, 2.2], 0.92, 0], wall_peeling: [[2.2, 3.3, 2.2], 0.92, 0],
    wood: [[1.0, 1.0, 1.0], 0.82, 0], felt: [[0.9, 0.9, 0.9], 0.98, 0, '#b4bca8'],
  };
  const emissiveFromMap = (mat, color, intensity) => {
    const m = mat.clone();
    m.emissive = new THREE.Color(color); m.emissiveMap = m.map; m.emissiveIntensity = intensity;
    return m;
  };
  const chalk = new Map(), leds = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    const mat = o.material, mn = mat.name, n = o.name;
    let next = null;
    if (n.startsWith('opponent_wall')) {
      next = new THREE.MeshBasicMaterial({ map: mat.map, color: new THREE.Color(0.30, 0.30, 0.30), name: 'room_blackout_unlit' });
      o.castShadow = o.receiveShadow = false;
    } else if (TRI[mn] && !SLOT_RE.test(n)) {
      next = triFromEmbedded(mat, ...TRI[mn]);
    } else if (mn === 'room_frosted_bulb' || n.startsWith('pendant_bulb')) {
      next = L.bulbFrom ||= emissiveFromMap(mat, '#ffb45a', 6);
      o.castShadow = false;
    } else if (mn === 'red') {
      next = emissiveFromMap(mat, '#ff2414', 3); leds.push(o);
    } else if (mn === 'chalk_white') {
      if (!chalk.has(mat)) chalk.set(mat, emissiveFromMap(mat, '#2a2822', 1));
      next = chalk.get(mat);
    }
    if (next) { o.material = next; stats.retextured++; }
  });
  L.bulb = L.bulbFrom || L.bulb;

  // ---------- audit fixes (audit.js, v0.5.0) ----------
  // a) coin tins: their own image (tin_canister_side.jpg, wrapped around X as the docs say) was never applied.
  //    The blockout cylinder UVs are per-face, so lay a cylindrical unwrap: u = angle, v = height.
  const audit = { tins: 0, darkGlass: 0, bakelite: 0, stretchFixed: 0, wall: 'glb image' };
  if (L.uvTex.tin) {
    const tinMat = new THREE.MeshStandardMaterial({ map: L.uvTex.tin, roughness: 0.55, metalness: 0.45, name: 'tin_canister_side' });
    for (const o of byName('coin_tin')) { o.geometry = cylUV(o.geometry); o.material = tinMat; audit.tins++; }
  }
  // b) near-black 'dark_screen' image (prop_dark_lens.jpg reads as flat black): glass parts vs. plastic parts
  root.traverse(o => {
    if (!o.isMesh || o.material.name !== 'dark_screen') return;
    const glass = /display|lens|screen/.test(o.name);
    const t = glass ? L.uvTex.darkGlass : L.uvTex.bakelite;
    if (!t) { o.material.userData.standIn = glass ? 'prop_dark_glass' : 'prop_dark_glass / prop_black_bakelite'; return; }
    const key = glass ? 'darkGlass' : 'bakelite';
    L['_' + key] ||= Object.assign(o.material.clone(), { map: t, name: t.name, roughness: glass ? 0.15 : 0.55, metalness: 0 });
    o.material = L['_' + key]; audit[key]++;
  });
  // c) opponent back wall: textured near-black concrete instead of a flat black image (stays unlit, stays dark)
  if (L.uvTex.blackout) {
    L.uvTex.blackout.repeat.set(2, 1);   // left/right seamless image twice across → ~88 px/m (once = 62, audit limit 70)
    for (const o of byName('opponent_wall')) { o.material.map = L.uvTex.blackout; o.material.needsUpdate = true; audit.wall = L.uvTex.blackout.name; }
  }
  // d) thin parts whose blockout UVs stretch the image > 4× (cage bars, leads, chair arms/straps, bands, grip ribs):
  //    same embedded image, world-space triplanar at a small tile so the grain runs evenly
  const STRETCH = [[/^cage_|^ceiling_pipe|^divider|^lamp_cage|_chair_leg|^cctv_wall_arm|^pendant_stem|^wall_rib|^wall_runner/, 0.35], [/_decorative_lead|^sagging_overhead_bundle/, 0.2],
    [/_chair_(arm|strap)/, 0.4], [/^tool_rack_body$/, 0.6], [/_notebook_band$/, 0.08], [/_grip_rib$/, 0.06], [/^phone_handset/, 0.08]];
  root.traverse(o => {
    if (!o.isMesh || o.material.userData?.triScale) return;
    const hit = STRETCH.find(([re]) => re.test(o.name));
    if (!hit || !o.material.map) return;
    const m = o.material, k = hit[1];
    o.material = triFromEmbedded(m, [k, k, k], m.roughness, m.metalness); audit.stretchFixed++;
  });
  log('TEXTURE', { step: 'audit_fixes', coin_tins: audit.tins, dark_glass: audit.darkGlass, bakelite: audit.bakelite, back_wall: audit.wall, stretch_triplanar: audit.stretchFixed,
    pending: ['darkGlass', 'bakelite', 'blackout'].filter(k => !L.uvTex[k]).join(',') || 'none' });

  // set dressing, cable re-routing and chain fix (decor.js)
  const decor = buildDecor({ root, table, byName, L, props, log, cuffs: dyn.cuffs, tri: (name, ...a) => triFromEmbedded(glbMat[name], ...a) });

  // ---------- v0.7.0 table arrangement (arrange.js, data/table_arrangement.json): move GLB items, wooden board ----------
  const chalkMat = (() => { let m = null; table.traverse(o => { if (!m && o.isMesh && /_paint_0$/.test(o.name)) m = o.material; }); return m; })();
  const arrangement = applyArrangement({ table, layout, arr: dyn.arrangement, log,
    mats: { wood: triFromEmbedded(glbMat.wood, [0.7, 0.7, 0.7], 0.82, 0, '#c8b8a8'), chalk: chalkMat } });
  const slots = arrangement.slots;

  // ---------- code-built items: props that are not in table_blockout.glb (items.js) ----------
  // 합선기 (v0.5.0), and v0.7.0 테이저건 · 리모컨 · 탐지 차단 스티커 · 손 얹는 거짓말 탐지기. Materials: the ChatGPT images when
  // present (materials.js PENDING_IMAGES), otherwise an existing image with a tint unique to that stand-in (the
  // triplanar cache is keyed by image+scale+tint, so marking it STAND_IN never marks an unrelated part).
  const tiny = [0.08, 0.08, 0.08];
  const standIn = (m, want) => { if (m) { m.userData.standIn = want; } return m; };   // audit.js flags STAND_IN
  const steel = triFromEmbedded(glbMat.iron, [0.05, 0.05, 0.05], 0.5, 0.8);
  const bake = L.uvTex.bakelite ? (L._bakeTri ||= Object.assign(dyn.triplanar(L.uvTex.bakelite, { scale: [0.06, 0.06, 0.06], rough: 0.55, metal: 0, name: 'prop_black_bakelite_tri' }), {}))
    : triFromEmbedded(glbMat.prop_molded_polymer, tiny, 0.6, 0, '#3a3a3a');
  const cable = triFromEmbedded(glbMat.room_cable_jacket, [0.05, 0.05, 0.05], 0.6, 0);
  const BUILD = {
    short_circuiter: [buildShortCircuiter, () => ({
      case: triFromEmbedded(glbMat.prop_blackened_steel, [0.12, 0.12, 0.12], 0.75, 0.45),
      panel: L.shortPanel || standIn(triFromEmbedded(glbMat.prop_blackened_steel, tiny, 0.7, 0.4, '#9a958c'), 'prop_short_circuit_panel'),
      copper: L.copper || standIn(triFromEmbedded(glbMat.iron_rust, [0.05, 0.05, 0.05], 0.45, 0.7, '#e0915a'), 'prop_copper_terminal'),
      steel, redGuard: triFromEmbedded(glbMat.red, tiny, 0.55, 0.1),
      redWire: L.redWire || standIn(triFromEmbedded(glbMat.room_cable_jacket, [0.05, 0.05, 0.05], 0.6, 0, '#d03020'), 'prop_jumper_insulation_red'),
      blackWire: cable }), ['shortPanel', 'copper', 'redWire']],
    taser: [buildTaser, () => ({
      casing: L.taserCasing || standIn(triFromEmbedded(glbMat.prop_molded_polymer, [0.07, 0.07, 0.07], 0.6, 0, '#e0b84a'), 'prop_taser_casing'),
      front: L.taserFront || standIn(triFromEmbedded(glbMat.prop_molded_polymer, tiny, 0.6, 0, '#4a4644'), 'prop_taser_front'),
      grip: triFromEmbedded(glbMat.prop_grip_rubber, [0.05, 0.05, 0.05], 0.85, 0), steel, dark: bake }), ['taserCasing', 'taserFront']],
    remote: [buildRemote, () => ({
      body: bake, dark: bake,
      face: L.remoteFace || standIn(triFromEmbedded(glbMat.prop_molded_polymer, tiny, 0.6, 0, '#58544f'), 'prop_remote_face') }), ['remoteFace']],
    oneshot_device: [buildOneshotDevice, () => ({ body: bake, plate: steel }), []],
    block_sticker: [buildBlockSticker, () => ({
      backing: triFromEmbedded(glbMat.paper, [0.1, 0.1, 0.1], 0.9, 0),
      sticker: L.blockSticker || standIn(triFromEmbedded(glbMat.iron, tiny, 0.4, 0.6, '#c8c8c4'), 'prop_block_sticker') }), ['blockSticker']],
    // v1.12.0 시계 on the 6th board cell: red enamel (the table's red paint image, its own tint) + the iron image as chrome
    clock: [buildClock, () => ({ body: triFromEmbedded(glbMat.red, tiny, 0.45, 0.15, '#c8321f'), chrome: triFromEmbedded(glbMat.iron, tiny, 0.2, 0.95, '#d8d8d4') }), []],
    polygraph: [buildHandPolygraph, () => ({
      case: triFromEmbedded(glbMat.prop_blackened_steel, [0.12, 0.12, 0.12], 0.75, 0.45), rim: steel, dark: cable,
      plate: L.handPlate || standIn(triFromEmbedded(glbMat.prop_blackened_steel, tiny, 0.7, 0.4, '#8a8580'), 'prop_polygraph_hand_plate'),
      gauge: L.gauge || standIn(triFromEmbedded(glbMat.paper, tiny, 0.8, 0, '#d8d0c0'), 'prop_polygraph_gauge') }), ['handPlate', 'gauge']],
  };
  const tableNames = () => { const n = new Set(); table.traverse(o => { if (o.isMesh) n.add(o.name); }); return n; };
  let names0 = tableNames();
  const hasItem = (id) => [...names0].some(n => n.startsWith(id + '_') && !/_(paint_\d|tag|badge|badge_plate)$/.test(n));
  const built = [];
  for (const slot of slots) {
    if (!slot.prop || hasItem(slot.id)) continue;
    const b = BUILD[slot.prop];
    if (!b) { log('ITEM', { slot: slot.id, prop: slot.prop, built: 'no builder' }, 'WARNING'); continue; }
    const g = b[0](slot, dyn.itemDims?.[slot.prop], b[1](), slot.base_y + 0.003);
    table.add(g); built.push(slot.id);
    log('ITEM', { slot: slot.id, prop: slot.prop, source: 'code (items.js)', parts: g.children.length,
      images: b[2].map(k => `${k}:${L[k] ? 'image' : 'stand-in'}`).join(',') });
  }
  // v0.8.0: no paper tags / status badge plates (user: "아이템별 종이태그, 상태 표시 나무판 없애기") — arrange.js removes
  // the GLB ones; nothing is cloned for the code-built items any more
  const leftTags = []; root.traverse(o => { if (o.isMesh && /_(tag|badge|badge_plate)(\.\d+)?$/.test(o.name)) leftTags.push(o); });
  for (const o of leftTags) o.parent.remove(o);
  log('ITEM', { step: 'markers', tags_badges_removed_late: leftTags.length });

  // glass / liquid: keep the GLB's transparent material + image, just make it read as glass
  table.traverse(o => {
    if (!o.isMesh) return;
    const mn = o.material.name;
    if (mn === 'item_translucent_glass') { o.material.roughness = 0.08; o.material.depthWrite = false; o.castShadow = false; }
    // liquid: its own image (prop_amber_liquid) drawn opaque read as sand in the close-up check → translucent
    // amber with the same image as a faint glow, so it reads as whisky through the glass
    if (mn === 'liquid_amber' && !o.material.userData.liquidDone) {
      Object.assign(o.material, { roughness: 0.08, transparent: true, opacity: 0.78, depthWrite: false, emissive: new THREE.Color('#5a2a08'), emissiveMap: o.material.map, emissiveIntensity: 0.6 });
      o.material.color.set('#e8a050'); o.material.userData.liquidDone = true; o.material.needsUpdate = true;
    }
  });

  // e) 2nd pass — parts that borrowed an unrelated shared image (rust on a lighter, paper on a cigarette pack …).
  //    Runs after decor (its clones of table items get the same treatment) and after the glass tweak.
  //    Until an image arrives the mesh keeps its borrowed image and is marked (mesh.userData.standIn → audit STAND_IN);
  //    materials are never cloned here (a clone drops the triplanar shader hook).
  const OWN = [
    [/_lighter$|_lid$|_wheel$|_magnifier_rim$/, 'chrome', 'prop_worn_chrome'],
    [/_bottle_cap$/, 'cork', 'prop_bottle_cork'],   // the bottle's 'cap' is a cork stopper (close-up check)
    [/_cigarette_pack_(paper|cover)$/, 'pack', 'prop_cigarette_pack'],
    [/_cigarette_pack_band$/, 'foil', 'prop_pack_foil'],
    [/_notebook_band$/, 'elastic', 'prop_elastic_band'],
    [/^intake_boxes_(body|panel)/, 'cardboard', 'decor_cardboard_box'],
  ];
  const own = {};
  let brownGlass = null, grimeGlass = null, labelMat = null;
  const labels = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    if (o.name.endsWith('bottle_glass_shell')) {
      // brown bottle glass. v0.6.3: the GLB glass is 30 % opaque, so the brown image hardly showed and the liquid inside
      // read as a red bottle (user: "술병은 그대로인데?") → old dark bottle glass is nearly opaque in a dim room: 0.88
      if (L.uvTex.brownGlass) {
        brownGlass ||= Object.assign(o.material.clone(), { map: L.uvTex.brownGlass, name: 'prop_bottle_glass_brown', opacity: 0.88, roughness: 0.22, depthWrite: true });
        brownGlass.color.set('#9a7a62');   // the image is mid-brown under warm light → darker so it reads as old bottle glass, not orange
        o.material = brownGlass; own.brownGlass = (own.brownGlass || 0) + 1;
      } else o.userData.standIn = 'prop_bottle_glass_brown';
      labels.push(o);
      return;
    }
    if (o.name.endsWith('_glass_shell') && o.material.name === 'item_translucent_glass') {
      // tumbler: GLB clean prop_glass_surface at 30 % → grime mask as alpha (clean glass faint, smudges/rings opaque)
      if (L.uvTex.glassGrime) {
        grimeGlass ||= Object.assign(o.material.clone(), { map: null, alphaMap: L.uvTex.glassGrime, opacity: 0.9, roughness: 0.12, name: 'prop_glass_grime' });
        grimeGlass.color.set('#c9cfc8'); o.material = grimeGlass; own.glassGrime = (own.glassGrime || 0) + 1;
      } else o.userData.standIn = 'prop_glass_grime';
      return;
    }
    const hit = OWN.find(([re]) => re.test(o.name));
    if (!hit) return;
    const [, key, want] = hit;
    if (L[key]) { o.material = L[key]; own[key] = (own[key] || 0) + 1; } else o.userData.standIn = want;
  });
  // bottle label (v0.6.3): open band around the body (image 1536×1024 wraps ~1.7× wider — no round shapes requested), from the shell's own geometry box (local axes, +Y up),
  // 22-58 % of the shell height (below the shoulder), 2 % outside the glass. Until image 50 arrives: aged paper + STAND_IN.
  for (const shell of labels) {
    shell.geometry.computeBoundingBox();
    const b = shell.geometry.boundingBox, h = b.max.y - b.min.y;
    const r = Math.min(b.max.x - b.min.x, b.max.z - b.min.z) / 2 * 1.02;
    labelMat ||= L.uvTex.bottleLabel
      ? new THREE.MeshStandardMaterial({ map: L.uvTex.bottleLabel, roughness: 0.9, name: 'prop_bottle_label', side: THREE.DoubleSide })
      : Object.assign(glbMat.paper.clone(), { side: THREE.DoubleSide });
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h * 0.36, 40, 1, true), labelMat);
    lab.name = shell.name.replace('bottle_glass_shell', 'bottle_label');
    lab.position.set((b.max.x + b.min.x) / 2, b.min.y + h * 0.40, (b.max.z + b.min.z) / 2);
    lab.castShadow = true; lab.receiveShadow = true;
    if (!L.uvTex.bottleLabel) lab.userData.standIn = 'prop_bottle_label';
    shell.add(lab);
  }
  if (labels.length) own.bottleLabel = `${labels.length}${L.uvTex.bottleLabel ? '' : '(stand-in)'}`;
  log('TEXTURE', { step: 'own_images', applied: Object.entries(own).map(([k, v]) => `${k}:${v}`).join(',') || 'none (pending chatgpt)' });

  // surveillance cameras (cctv.js) — the GLB box did not read as a camera
  const camStand = (m) => { if (m && !L.cctvHousing) m.userData.standIn = 'cctv_housing_metal'; return m; };
  const cctv = buildCCTV({ root, byName, log, mats: {
    bracket: triFromEmbedded(glbMat.iron, [0.3, 0.3, 0.3], 0.7, 0.4),
    housing: L.cctvHousing || camStand(triFromEmbedded(glbMat.monitor_housing_steel, [0.12, 0.12, 0.12], 0.65, 0.4, '#fffffd')),
    housingSource: L.cctvHousing ? 'cctv_housing_metal' : 'borrowed monitor_housing_steel (pending)',
    barrel: triFromEmbedded(L._bakelite || glbMat.dark_screen, [0.06, 0.06, 0.06], 0.55, 0), glass: L._darkGlass || glbMat.dark_screen,
    led: emissiveFromMap(glbMat.red, '#ff2414', 3),
    cable: triFromEmbedded(glbMat.room_cable_jacket, [0.2, 0.2, 0.2], 0.55, 0),
  } });
  leds.push(...cctv.leds);
  cctv.group.traverse(o => {   // until 23/24 arrive the barrel/glass borrow prop_dark_lens
    if (o.isMesh && /_(lens_barrel|rear_cap)$/.test(o.name) && !L._bakelite) o.userData.standIn = 'prop_black_bakelite';
    if (o.isMesh && /_lens$/.test(o.name) && !L._darkGlass) o.userData.standIn = 'prop_dark_glass';
  });

  // ---------- face images (mapped once, on the face that looks into the room) ----------
  const box3 = new THREE.Box3();
  const facePlane = (mesh, mat, { inset = 0, uv = null, normal = null } = {}) => {
    if (!mesh || !mat) return null;
    box3.setFromObject(mesh);
    const c = box3.getCenter(new THREE.Vector3()), s = box3.getSize(new THREE.Vector3());
    let n = normal;
    if (!n) {   // wall-mounted: face away from the nearest wall
      const [hx, hz] = [layout.room.interior_size[0] / 2, layout.room.interior_size[2] / 2];
      n = Math.abs(c.x) / hx > Math.abs(c.z) / hz ? new THREE.Vector3(-Math.sign(c.x), 0, 0) : new THREE.Vector3(0, 0, -Math.sign(c.z));
    }
    let w, h;
    if (Math.abs(n.x) > 0.5) { w = s.z; h = s.y; } else if (Math.abs(n.z) > 0.5) { w = s.x; h = s.y; } else { w = s.x; h = s.z; }
    const g = new THREE.PlaneGeometry(w - inset * 2, h - inset * 2);
    if (uv) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, uv[0] + a.getX(i) * (uv[2] - uv[0]), uv[1] + a.getY(i) * (uv[3] - uv[1])); }
    const p = new THREE.Mesh(g, mat);
    p.position.copy(c).addScaledVector(n, (Math.abs(n.x) > 0.5 ? s.x : Math.abs(n.z) > 0.5 ? s.z : s.y) / 2 + 0.002);
    p.lookAt(p.position.clone().add(n));
    p.receiveShadow = true;
    p.name = mesh.name + '_face';
    mesh.parent.add(p);
    stats.faces++;
    return p;
  };
  const one = (n) => byName(n)[0];
  facePlane(one('steel_door'), L.door);
  facePlane(one('relay_cabinet'), L.relay);
  facePlane(one('cash_box'), L.cashbox);
  const crtFace = facePlane(one('crt_security'), L.crt);
  const fanFace = facePlane(one('wall_fan'), L.fan);
  // the image already shows window bars / dials: hide the duplicated extruded parts
  for (const n of ['door_window', 'door_bar', 'dial_bezel', 'dial_face', 'relay_switch', 'relay_led']) for (const o of byName(n)) o.visible = false;

  // CRT static inside the bezel's screen opening (opening ≈ x 7–93 %, y 7–76 % of the image)
  if (crtFace && dyn.staticScreen) {
    const { width: w, height: h } = crtFace.geometry.parameters;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.84, h * 0.67), new THREE.MeshBasicMaterial({ map: dyn.staticScreen.texture, toneMapped: false, color: '#9aa6a0', name: 'runtime_crt_static', userData: { runtime: true, standIn: dyn.scrImg?.crt_static ? null : 'crt_screen_glass' } }));
    scr.position.set(0, h * 0.085, 0.002); crtFace.add(scr);
    const gl = new THREE.PointLight('#a9c4d0', 0.35, 1.6, 2); gl.position.set(0, 0, 0.4); crtFace.add(gl);
  }
  // fan blades turning behind a guard (v0.7.0, user: "오른쪽 벽면 환풍기 날개 이상하니까 수정"): the old 4 flat boxes
  // (9 × 23 cm paddles, tilted 0.35 rad about the vertical) stuck out through the 3 rings and read as a cross of
  // planks. Now: 5 thin tapered blades, each pitched about its own radial axis, inside the image's opening
  // (radius ≈ 0.27 m) and behind a 5-ring guard with 8 spokes and a centre cap.
  if (fanFace) {
    const bladeMat = triFromEmbedded(glbMat.prop_blackened_steel, [0.15, 0.15, 0.15], 0.6, 0.5) || L.iron;
    bladeMat.side = THREE.DoubleSide;
    const shape = new THREE.Shape();
    shape.moveTo(-0.014, 0.04); shape.quadraticCurveTo(-0.05, 0.15, -0.042, 0.215);
    shape.quadraticCurveTo(0, 0.262, 0.046, 0.21); shape.quadraticCurveTo(0.05, 0.12, 0.014, 0.04); shape.closePath();
    const bladeGeo = new THREE.ShapeGeometry(shape, 12);
    const blades = new THREE.Group(); blades.position.z = 0.022; fanFace.add(blades);
    for (let j = 0; j < 5; j++) {
      const arm = new THREE.Group(); arm.rotation.z = j * Math.PI * 2 / 5; blades.add(arm);
      const b = new THREE.Mesh(bladeGeo, bladeMat); b.name = 'wall_fan_blade'; b.rotation.y = 0.5; b.castShadow = true; arm.add(b);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.035, 20).rotateX(Math.PI / 2), bladeMat); hub.name = 'wall_fan_hub'; blades.add(hub);
    const guard = new THREE.Group(); guard.position.z = 0.055; fanFace.add(guard);
    for (const r of [0.06, 0.115, 0.17, 0.225, 0.272]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0035, 6, 48), L.iron); t.name = 'wall_fan_guard_ring'; guard.add(t); }
    for (let k = 0; k < 8; k++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.232, 0.006), L.iron); sp.name = 'wall_fan_guard_spoke';
      sp.geometry.translate(0, 0.156, 0); sp.rotation.z = k * Math.PI / 4; guard.add(sp);
    }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.008, 20).rotateX(Math.PI / 2), L.iron); cap.name = 'wall_fan_guard_cap'; guard.add(cap);
    anim.push((t, dt) => { blades.rotation.z -= dt * 2.4; });
    log('BUILD', { step: 'wall_fan', blades: 5, pitch_rad: 0.5, guard_rings: 5, guard_spokes: 8, blade_radius_m: 0.26 });
  }

  // table front apron (carved suits image replaces the extruded text glyphs)
  const apron = one('front_apron');
  if (apron && L.apron) {
    facePlane(apron, L.apron, { normal: new THREE.Vector3(0, 0, 1), uv: [0, 0.3, 1, 0.7] }).scale.set(0.24, 1, 1);
    for (let i = 0; i < 4; i++) for (const o of byName('carved_suit_' + i)) o.visible = false;
    // vents on both front corners
    for (const x of [-1.62, 1.62]) {
      const v = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.17), L.vent || L.iron);
      v.position.set(x, 0.58, 1.3165); table.add(v);
    }
  }
  for (const o of byName('corner_plate')) facePlane(o, L.plate, { normal: new THREE.Vector3(0, 1, 0) });
  // riveted iron bands along the outer rail faces
  const band = (len, pos, ry) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.012), L.band);
    m.position.set(...pos); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; table.add(m);
  };
  band(4.2, [0, 0.9, 1.352], 0); band(4.2, [0, 0.9, -1.352], 0);
  band(2.7, [2.102, 0.9, 0], Math.PI / 2); band(2.7, [-2.102, 0.9, 0], Math.PI / 2);

  // ---------- dynamic displays ----------
  // v0.8.0: the stake face sat 0.5 mm over the housing top and z-fought with it at the seat's grazing angle
  // (user: "깜박거리는 현상 고치지") → polygon offset + 1.5 mm lift for that face
  const swapScreen = (n, tex) => { for (const o of byName(n)) {
    const flat = n === 'stake_control_face';
    o.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, name: 'runtime_' + n, polygonOffset: flat, polygonOffsetFactor: flat ? -4 : 0, polygonOffsetUnits: flat ? -4 : 0, userData: { runtime: true, standIn: dyn.scrImg?.[flat ? 'stake_display' : 'side_displays'] ? null : 'screen_led_panel' } });
    if (flat) { o.position.y += 0.0015; o.castShadow = false; o.receiveShadow = false; }
  } };
  if (dyn.screens) { swapScreen('stock_screen', dyn.screens.stockTexture); swapScreen('life_screen', dyn.screens.lifeTexture); }
  if (dyn.stake) swapScreen('stake_control_face', dyn.stake.texture);
  for (const m of layout.monitors) {   // faint glow from each flush display
    const l = new THREE.PointLight('#9fd88a', 0.18, 0.9, 2); l.position.set(m.position[0], 0.95, 0); table.add(l);
  }

  // ---------- stake dial pivot (pointer + knob + grips rotate around the dial centre) ----------
  const sc = layout.stake_control;
  const pivot = new THREE.Group(); pivot.name = 'stake_dial_pivot';
  pivot.position.set(sc.dial_center[0], 0, sc.dial_center[2]); table.add(pivot);
  const dialParts = [...byName('stake_dial_pointer'), ...byName('stake_dial_knob'), ...byName('stake_dial_grip')];
  for (const o of dialParts) pivot.attach(o);
  // v1.6.0 (user "전기충격 조절기 뭔가 크기가 안맞는거 같은데 확인하고"): the GLB knob (r 0.113) was bigger than its bezel (r 0.098) and sat
  // over the 5 value ticks (r ≈ 0.10) → knob, grips and pointer scaled about the dial centre so the bezel ring and ticks show round it
  const KNOB = 0.76;
  for (const o of dialParts) { o.position.x *= KNOB; o.position.z *= KNOB; o.scale.x *= KNOB; o.scale.z *= KNOB; }
  pivot.updateMatrixWorld(true);
  { const kb = new THREE.Box3(); for (const o of byName('stake_dial_knob')) kb.expandByObject(o); const bb = new THREE.Box3(); for (const o of byName('stake_dial_bezel')) bb.expandByObject(o);
    log('BUILD', { step: 'stake_dial_fit', knob_scale: KNOB, knob_r: +((kb.max.x - kb.min.x) / 2).toFixed(3), bezel_r: +((bb.max.x - bb.min.x) / 2).toFixed(3), tick_r: 0.1, was_knob_r: 0.113 }); }
  const dialHit = [...dialParts, ...byName('stake_dial_bezel')];
  // value v → angle of tick v (ticks at −120°…+120° around +Z, build_models.py)
  const angleFor = (v) => THREE.MathUtils.degToRad(-120 + (v - 1) * 60);
  let dialTarget = angleFor(dyn.stake?.value ?? 1);
  pivot.rotation.y = dialTarget;
  let dialRate = 14;   // v1.29.0 setDial(v, rate): a slower turn for the opponent's dial staging
  anim.push((t, dt) => { pivot.rotation.y += (dialTarget - pivot.rotation.y) * (1 - Math.exp(-dt * dialRate)); });

  // ---------- lights that belong to fixtures ----------
  const shade = one('pendant_shade');
  const pc = shade ? new THREE.Box3().setFromObject(shade).getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 2.8, 0);
  const spot = new THREE.SpotLight('#ffb36a', 16, 7, Math.PI / 3.0, 0.65, 2);   // v0.7.0: 24 → 16 (no hot pool, user: 희미하게)
  spot.position.set(pc.x, pc.y - 0.12, pc.z);
  spot.target.position.set(pc.x, 0, pc.z + 0.05);
  spot.castShadow = true;
  spot.shadow.mapSize.set(dyn.shadowSize, dyn.shadowSize);
  spot.shadow.bias = -0.0004; spot.shadow.normalBias = 0.02;
  spot.shadow.camera.near = 0.2; spot.shadow.camera.far = 6;
  const bulbGlow = new THREE.PointLight('#ffb060', 0.9, 1.6, 2); bulbGlow.position.copy(pc);
  // pendant parts swing together around the ceiling mount (spot + glow ride along; target stays on the felt)
  const ceilY = layout.room.interior_size[1];
  const pendant = new THREE.Group(); pendant.name = 'pendant_pivot';
  pendant.position.set(pc.x, ceilY, pc.z); root.add(pendant);
  for (const n of ['pendant_stem', 'pendant_shade', 'pendant_bulb', 'lamp_cage', 'lamp_cage_ring']) for (const o of byName(n)) pendant.attach(o);
  pendant.attach(spot); pendant.attach(bulbGlow); root.add(spot.target);
  // v1.16.0 (user "상대 테이블 시점으로 하면 전등이 가리는데 천장을 높이던가 전등을 높이던가 해서 문제 해결해"): the whole pendant hangs
  //   0.37 m higher, its shade just under the ceiling (cage bottom 2.54 → 2.91 m, above the opponent-table camera at 2.85 m, which
  //   looks down 62° so nothing above it is in the frame); the spot is 0.37 m farther from the felt → intensity × 1.46 (16 → 23.4)
  const LIFT = 0.37; pendant.position.y += LIFT; spot.intensity *= 1.46; bulbGlow.distance += LIFT;
  pendant.updateMatrixWorld(true); { const bb = new THREE.Box3(); for (const n of ['pendant_shade', 'lamp_cage_ring']) for (const o of byName(n)) bb.expandByObject(o);
    log('BUILD', { step: 'pendant_raised', by_m: LIFT, lamp_bottom_y: +bb.min.y.toFixed(3), lamp_top_y: +bb.max.y.toFixed(3), ceiling_y: ceilY, spot_intensity: +spot.intensity.toFixed(1) }); }
  lights.spot = spot; lights.bulbGlow = bulbGlow; lights.pendantCenter = pc;
  // red pilots / LEDs blink softly (each keeps its own image; only the emissive strength moves)
  anim.push((t) => { leds.forEach((o, i) => { o.material.emissiveIntensity = ((t + i * 0.7) % 2.2) < 1.5 ? 3 : 0.4; }); });

  // ---------- hand-off checks (docs/2026-12-05-final-implementation.md, web step 2–3) ----------
  const names = [];
  root.traverse(o => { if (o.isMesh) names.push(o.name); });
  const cardsFront = names.filter(n => /^(opponent|player)_(rock|paper|scissors)_front/.test(n)).length;
  const itemSlots = new Set(names.filter(n => ARR_SLOT_RE.test(n) && !/_(paint_\d|tag|badge|badge_plate)(\.\d+)?$/.test(n)).map(n => n.match(ARR_SLOT_RE)[0]));
  const propSlots = slots.filter(s => s.prop);
  const outlines = names.filter(n => /_paint_\d/.test(n)).length / 4;
  const prefix = { storage_cage: 'cage_', chain_hoist: 'hoist_', wall_cables: 'wall_cable', pendant: 'pendant_', telephone_shelf: 'telephone_shelf' };
  const missingProps = props.map(p => p.id).filter(id => !names.some(n => n.startsWith(prefix[id] || id)));
  const check = {
    meshes: names.length, retextured: stats.retextured, face_images: stats.faces, decor: decor.group.children.length, decor_overlaps: decor.overlaps.length,
    cards: cardsFront, item_slots_filled: itemSlots.size, item_slots_expected: propSlots.length,
    empty_slots: slots.length - propSlots.length, slots_total: slots.length, code_built: built, outlines, missingProps,
    opponentFaceVisible: false,
  };
  return {
    root, lights, anim, check, dialHit, pendant, slots, table,
    setDial(v, rate = 14) { dialTarget = angleFor(v); dialRate = rate; },
    get dialCentre() { const b = new THREE.Box3(); for (const o of dialHit) b.expandByObject(o); return b.isEmpty() ? null : b.getCenter(new THREE.Vector3()); },   // v1.29.0 the opponent's dial view (the knob's box — the pivot sits at the table origin height)
  };
}
