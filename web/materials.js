// VERSION: v0.1.0 — 2026-12-04 — material set: ChatGPT images first, procedural fallback
// Images live in assets/textures/<name>.jpg (request file: assets/textures/textures_chatgpt.md).
// A missing image is not an error: that surface uses the code-painted texture from textures.js
// and the TEXTURE log line says source=procedural, so you can see which ones are still missing.
import * as THREE from './vendor/three.module.min.js';
import * as P from './textures.js';
import { log } from './log.js';

// key -> [file, kind]  kind: 'tile' (wraps both axes) | 'tileX' (wraps horizontally) | 'face' (one piece)
export const IMAGE_FILES = {
  felt: ['felt_green', 'tile'],
  wood: ['wood_planks_dark', 'tile'],
  iron: ['iron_rust', 'tile'],
  plate: ['iron_plate_rivets', 'face'],
  wall: ['wall_peeling', 'tileX'],
  ribbed: ['wall_ribbed_sheet', 'tileX'],
  floor: ['floor_concrete', 'tile'],
  leather: ['leather_worn', 'tile'],
  door: ['door_steel_front', 'face'],
  relay: ['relay_cabinet_front', 'face'],
  apron: ['apron_suits', 'face'],
  ceiling: ['ceiling_concrete', 'tile'],
  band: ['iron_band_rivets', 'tileX'],
  vent: ['vent_grille', 'face'],
  fan: ['wall_fan_housing', 'face'],
  jbox: ['junction_box_front', 'face'],
  tin: ['tin_canister_side', 'tileX'],
  crt: ['crt_monitor_front', 'face'],
  cashbox: ['cashbox_front', 'face'],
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
    const file = IMAGE_FILES[k][0] + '.jpg';
    out[k] = await loadImage('assets/textures/' + file);
    log('TEXTURE', { key: k, file, source: out[k] ? 'image' : 'procedural', w: out[k]?.naturalWidth ?? 0, h: out[k]?.naturalHeight ?? 0 },
      out[k] ? 'INFO' : 'DEBUG');
    onProgress?.(++done, keys.length);
  }));
  const have = keys.filter(k => out[k]).length;
  log('TEXTURE', { images_found: have, images_expected: keys.length, missing: keys.filter(k => !out[k]).join(',') || 'none' },
    have < keys.length ? 'WARNING' : 'INFO');
  return out;
}

function toCanvas(img) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
  c.getContext('2d').drawImage(img, 0, 0);
  return c;
}

// Mean absolute RGB step across the wrap edge vs. across ordinary neighbouring columns.
function seamRatio(data, w, h, axis) {
  let edge = 0, inner = 0;
  const px = (x, y) => (y * w + x) * 4;
  const n = axis === 'x' ? h : w;
  for (let i = 0; i < n; i += 2) {
    const [a, b, c, d] = axis === 'x'
      ? [px(w - 1, i), px(0, i), px(w >> 1, i), px((w >> 1) + 1, i)]
      : [px(i, h - 1), px(i, 0), px(i, h >> 1), px(i, (h >> 1) + 1)];
    for (let k = 0; k < 3; k++) {
      edge += Math.abs(data[a + k] - data[b + k]);
      inner += Math.abs(data[c + k] - data[d + k]);
    }
  }
  return edge / Math.max(inner, 1);
}

// Offset-and-blend: replaces only the borders with the half-shifted image, which is
// continuous across the wrap. Applied only when the measured seam is clearly visible.
function fixSeams(c, axes, key) {
  const w = c.width, h = c.height, x = c.getContext('2d');
  const src = x.getImageData(0, 0, w, h);
  const ratios = {};
  for (const a of axes) ratios[a] = seamRatio(src.data, w, h, a);
  const need = axes.filter(a => ratios[a] > 1.6);
  log('SEAM', { key, ratio_x: ratios.x ?? '-', ratio_y: ratios.y ?? '-', fixed: need.join('+') || 'none' }, need.length ? 'INFO' : 'DEBUG');
  if (!need.length) return c;
  const sx = need.includes('x') ? w >> 1 : 0, sy = need.includes('y') ? h >> 1 : 0;
  const out = x.createImageData(w, h), d = src.data, o = out.data;
  const band = 0.16;
  for (let y = 0; y < h; y++) {
    for (let i = 0; i < w; i++) {
      const ex = sx ? Math.min(i, w - 1 - i) / w : 1, ey = sy ? Math.min(y, h - 1 - y) / h : 1;
      let m = Math.min(ex, ey) / band; m = m >= 1 ? 1 : m * m * (3 - 2 * m);
      const p = (y * w + i) * 4, q = (((y + sy) % h) * w + ((i + sx) % w)) * 4;
      for (let k = 0; k < 3; k++) o[p + k] = d[p + k] * m + d[q + k] * (1 - m);
      o[p + 3] = 255;
    }
  }
  x.putImageData(out, 0, 0);
  return c;
}

// Emissive mask = clearly red pixels (unlit indicator lamps in the relay image glow).
function redMask(c) {
  const m = document.createElement('canvas');
  m.width = c.width; m.height = c.height;
  const id = c.getContext('2d').getImageData(0, 0, c.width, c.height), o = m.getContext('2d').createImageData(c.width, c.height);
  let n = 0;
  for (let i = 0; i < id.data.length; i += 4) {
    const r = id.data[i], g = id.data[i + 1], b = id.data[i + 2];
    const on = r > 70 && r > g * 1.8 && r > b * 1.8;
    o.data[i] = on ? 255 : 0; o.data[i + 1] = on ? 40 : 0; o.data[i + 2] = on ? 30 : 0; o.data[i + 3] = 255;
    if (on) n++;
  }
  m.getContext('2d').putImageData(o, 0, 0);
  return { canvas: m, pixels: n };
}

export function buildMaterials(imgs, layout, aniso) {
  const tex = (c, srgb, wrap = true) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = aniso;
    return t;
  };
  const M = {};
  const std = (o) => new THREE.MeshStandardMaterial(o);

  // tileable surface: image (seam-checked) or procedural recipe
  const surface = (key, recipe, rough, metal, bump) => {
    const img = imgs[key];
    if (img) {
      const kind = IMAGE_FILES[key][1];
      const c = fixSeams(toCanvas(img), kind === 'tile' ? ['x', 'y'] : ['x'], key);
      M[key] = std({ map: tex(c, true), bumpMap: tex(c, false), bumpScale: bump, roughness: rough, metalness: metal });
    } else {
      const s = P.toTextures(recipe(), aniso);
      M[key] = std({ ...s, bumpScale: bump, roughness: 1, metalness: metal });
    }
    M[key].userData.source = img ? 'image' : 'procedural';
  };
  surface('wood', P.darkWood, 0.85, 0, 2.0);
  surface('iron', P.rustIron, 0.82, 0.35, 2.5);
  surface('wall', P.wallPlaster, 0.92, 0, 2.0);
  surface('ribbed', P.ribbedSheet, 0.8, 0.25, 3.0);
  surface('floor', P.floorConcrete, 0.9, 0, 2.0);
  surface('ceiling', P.floorConcrete, 0.95, 0, 1.5);
  surface('leather', P.leather, 0.7, 0, 1.5);
  surface('band', P.rustIron, 0.8, 0.35, 3.0);
  surface('tin', P.rustIron, 0.6, 0.45, 1.5);

  // one-piece faces: image on the front face only; fallback reuses a tileable surface
  const face = (key, fallback, rough, metal) => {
    const img = imgs[key];
    if (img) {
      const c = toCanvas(img);
      M[key] = std({ map: tex(c, true, false), bumpMap: tex(c, false, false), bumpScale: 2.0, roughness: rough, metalness: metal });
      if (key === 'relay') {
        const r = redMask(c);
        if (r.pixels > 50) {
          M[key].emissive = new THREE.Color('#ff2a18');
          M[key].emissiveMap = tex(r.canvas, true, false);
          M[key].emissiveIntensity = 2.2;
        }
        log('TEXTURE', { key, emissive_red_pixels: r.pixels });
      }
    } else {
      M[key] = fallback;
    }
    M[key].userData.source = img ? 'image' : 'procedural';
  };
  face('plate', M.iron, 0.8, 0.35);
  face('door', M.iron, 0.8, 0.3);
  face('relay', M.iron, 0.8, 0.25);
  face('vent', M.iron, 0.8, 0.3);
  face('fan', M.iron, 0.8, 0.3);
  face('jbox', M.iron, 0.85, 0.2);
  if (imgs.jbox) M.jbox.color.set('#8a8a8a'); // image is much brighter (mean 126/255) than the rest of the set
  face('crt', std({ color: '#5a554a', roughness: 0.7 }), 0.7, 0);
  face('cashbox', M.iron, 0.75, 0.3);
  if (imgs.apron) face('apron', null, 0.85, 0);
  else {
    const c = P.suitCarving();
    M.apron = std({ map: tex(c, true, false), bumpMap: tex(c, false, false), bumpScale: 4, color: '#5a4636', roughness: 0.9 });
    M.apron.userData.source = 'procedural';
  }

  // felt top with the 26 white outlines (always code-drawn so coordinates are exact)
  const f = P.feltTop(layout, imgs.felt || null);
  M.feltTop = std({
    map: tex(f.map, true, false), bumpMap: tex(f.bump, false, false), bumpScale: 1.2,
    roughnessMap: tex(f.rough, false, false), roughness: 1, metalness: 0,
  });
  M.feltTop.userData = { source: imgs.felt ? 'image' : 'procedural', outlines: f.outlines };
  M.feltSide = std({ color: '#26301e', roughness: 1 });

  // plain colours (small parts, no image requested)
  M.bakelite = std({ color: '#0b0a09', roughness: 0.35, metalness: 0 });
  M.paper = std({ color: '#9c8f72', roughness: 0.95 });
  M.dial = std({ map: tex(P.dialFace(), true, false), roughness: 0.9 });
  M.black = std({ color: '#020202', roughness: 0.9 });
  M.brass = std({ color: '#5c4a2c', roughness: 0.55, metalness: 0.6 });
  M.ash = std({ color: '#2a2724', roughness: 0.95 });
  M.butt = std({ color: '#b8ab92', roughness: 0.9 });
  M.cctv = std({ color: '#3a3833', roughness: 0.6, metalness: 0.2 });
  M.redLamp = std({ color: '#3a0603', emissive: '#ff2414', emissiveIntensity: 3, roughness: 0.4 });
  M.bulb = std({ color: '#ffd9a0', emissive: '#ffb45a', emissiveIntensity: 6, roughness: 0.3 });
  M.glass = std({ color: '#0a0c0a', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.25 });
  return M;
}
