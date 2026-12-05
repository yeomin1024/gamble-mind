// VERSION: v0.3.0 — 2026-12-05 — material set for the GLB-based scene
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
  felt: 'felt_green', wood: 'wood_planks_dark', iron: 'iron_rust', plate: 'iron_plate_rivets',
  wall: 'wall_peeling', floor: 'floor_concrete', ceiling: 'ceiling_concrete', door: 'door_steel_front',
  relay: 'relay_cabinet_front', apron: 'apron_suits', band: 'iron_band_rivets', vent: 'vent_grille',
  fan: 'wall_fan_housing', crt: 'crt_monitor_front', cashbox: 'cashbox_front', tin: 'tin_canister_side',
  jbox: 'junction_box_front', leather: 'leather_worn',
};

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
  const missing = keys.filter(k => !out[k]);
  log('TEXTURE', { images_found: keys.length - missing.length, images_expected: keys.length, missing: missing.join(',') || 'none' },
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
      L[key] = triplanar(makeTex(seamFixed(imgs[key], key), { aniso }), { ...opts, name: key });
      L[key].userData.source = 'image';
    } else {
      L[key] = new THREE.MeshStandardMaterial({ color: fallback, roughness: opts.rough ?? 0.9, metalness: opts.metal ?? 0 });
      L[key].userData.source = 'missing';
    }
  };
  surf('wood', { scale: [1.0, 1.0, 1.0], rough: 0.82 }, '#3a2e22');
  surf('felt', { scale: [0.9, 0.9, 0.9], rough: 0.98, color: '#9aa290' }, '#2c3a22');
  surf('iron', { scale: [0.6, 0.6, 0.6], rough: 0.8, metal: 0.35 }, '#302b25');
  surf('wall', { scale: [2.2, 3.3, 2.2], rough: 0.92 }, '#38362e');
  surf('floor', { scale: [1.8, 1.8, 1.8], rough: 0.9 }, '#38362e');
  surf('ceiling', { scale: [2.2, 2.2, 2.2], rough: 0.95, color: '#a09a90' }, '#2a2824');
  surf('band', { scale: [0.075, 0.05, 0.075], rough: 0.8, metal: 0.35 }, '#302b25');
  surf('tin', { scale: [0.7, 0.22, 0.7], rough: 0.6, metal: 0.4 }, '#6a5a3a');
  surf('leather', { scale: [0.5, 0.5, 0.5], rough: 0.7 }, '#2a1e18');

  // one-piece face images
  const face = (key, opts = {}) => {
    if (!imgs[key]) { L[key] = null; return; }
    L[key] = new THREE.MeshStandardMaterial({ map: makeTex(imgs[key], { repeat: false, aniso }), roughness: opts.rough ?? 0.8, metalness: opts.metal ?? 0.2, color: opts.color ?? '#ffffff' });
    L[key].userData.source = 'image';
    if (opts.redGlow) addRedGlow(L[key], imgs[key], aniso);
  };
  face('door'); face('relay', { redGlow: true }); face('crt', { rough: 0.6, metal: 0 }); face('fan');
  face('cashbox'); face('apron', { rough: 0.85, metal: 0 }); face('plate'); face('vent'); face('jbox', { color: '#8a8a8a' });

  L.chalk = new THREE.MeshStandardMaterial({ color: '#ddd8c4', roughness: 1, emissive: '#2a2822', emissiveIntensity: 0.4 });
  L.black = new THREE.MeshBasicMaterial({ color: '#000000' });
  L.bulb = new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffb45a', emissiveIntensity: 6, roughness: 0.3 });
  L.redLed = new THREE.MeshStandardMaterial({ color: '#3a0603', emissive: '#ff2414', emissiveIntensity: 3, roughness: 0.4 });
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
