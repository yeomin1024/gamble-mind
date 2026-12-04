// VERSION: v0.1.0 — 2026-12-04 — procedural (code-generated) surface textures
// No image files are needed for surfaces: every map is painted on a canvas from
// seeded periodic value noise, so results are identical on every load (fixed seeds).
// Base colours start from data/materials.json and are lifted slightly where the
// dark tone mapping would otherwise crush them to black (noted per material).
import * as THREE from './vendor/three.module.min.js';

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Periodic value noise: fbm(u, v, fx, fy) tiles seamlessly on u,v ∈ [0,1).
export class Noise {
  constructor(seed) {
    const r = mulberry32(seed);
    this.t = new Float32Array(8192);
    for (let i = 0; i < this.t.length; i++) this.t[i] = r();
  }
  h(x, y, o) {
    let k = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(o, 1274126177);
    k = Math.imul(k ^ (k >>> 13), 1274126177);
    return this.t[(k ^ (k >>> 16)) & 8191];
  }
  v(x, y, px, py, o) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px;
    const y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
    const a = this.h(x0, y0, o), b = this.h(x1, y0, o), c = this.h(x0, y1, o), d = this.h(x1, y1, o);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  fbm(u, v, fx, fy, oct = 5, gain = 0.5) {
    let s = 0, amp = 0.5, norm = 0;
    for (let o = 0; o < oct; o++) {
      s += amp * this.v(u * fx, v * fy, fx, fy, o);
      norm += amp; amp *= gain; fx *= 2; fy *= 2;
    }
    return s / norm;
  }
}

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// fn(u, v, out) fills out = [r, g, b, roughness0..1, bump0..1]; u right, v down (canvas rows).
export function paint(w, h, fn) {
  const cm = canvas(w, h), cr = canvas(w, h), cb = canvas(w, h);
  const xm = cm.getContext('2d'), xr = cr.getContext('2d'), xb = cb.getContext('2d');
  const im = xm.createImageData(w, h), ir = xr.createImageData(w, h), ib = xb.createImageData(w, h);
  const o = [0, 0, 0, 0, 0];
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      fn(x / w, v, o);
      const i = (y * w + x) * 4;
      im.data[i] = o[0]; im.data[i + 1] = o[1]; im.data[i + 2] = o[2]; im.data[i + 3] = 255;
      const r = clamp(o[3]) * 255, b = clamp(o[4]) * 255;
      ir.data[i] = ir.data[i + 1] = ir.data[i + 2] = r; ir.data[i + 3] = 255;
      ib.data[i] = ib.data[i + 1] = ib.data[i + 2] = b; ib.data[i + 3] = 255;
    }
  }
  xm.putImageData(im, 0, 0); xr.putImageData(ir, 0, 0); xb.putImageData(ib, 0, 0);
  return { map: cm, rough: cr, bump: cb };
}

export function toTextures(set, aniso, repeat = true) {
  const mk = (c, srgb) => {
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = aniso;
    return t;
  };
  return { map: mk(set.map, true), roughnessMap: mk(set.rough, false), bumpMap: mk(set.bump, false) };
}

// ---------- surface recipes ----------

export function rustIron(seed = 11) {
  const n = new Noise(seed);
  return paint(512, 512, (u, v, o) => {
    const base = n.fbm(u, v, 4, 4, 5);
    const rust = sstep(0.5, 0.66, n.fbm(u + 0.31, v + 0.77, 3, 3, 6));
    const fine = n.fbm(u, v, 64, 64, 2);
    const streak = sstep(0.55, 0.8, n.fbm(u, v, 40, 2, 3)) * 0.6;
    const k = 0.7 + 0.6 * base;
    const r = mix(52, 84, rust) * k - streak * 14, g = mix(46, 52, rust) * k - streak * 12, b = mix(40, 34, rust) * k - streak * 10;
    const pit = fine > 0.72 ? 0.7 : 1;
    o[0] = r * pit; o[1] = g * pit; o[2] = b * pit;
    o[3] = 0.5 + rust * 0.42 + fine * 0.08;
    o[4] = 0.45 * base + 0.35 * rust + 0.2 * fine;
  });
}

// 2.0 m wide × 3.3 m tall: tiles horizontally only, so damp/dirt stays at the floor line.
export function wallPlaster(seed = 21) {
  const n = new Noise(seed);
  return paint(512, 848, (u, v, o) => {
    const base = n.fbm(u, v, 6, 10, 6);
    const paintMask = sstep(0.46, 0.5, n.fbm(u + 0.2, v, 3, 5, 6));
    const chipEdge = 1 - Math.abs(paintMask - 0.5) * 2;
    const streak = sstep(0.5, 0.85, n.fbm(u, v * 0.25, 48, 2, 4)) * sstep(0.0, 0.5, 1 - v);
    const damp = sstep(0.72, 1.0, v) * (0.6 + 0.4 * n.fbm(u, v, 8, 4, 3));
    const fine = n.fbm(u, v, 96, 160, 2);
    let r = mix(60, 50, paintMask), g = mix(55, 62, paintMask), b = mix(46, 47, paintMask);
    const k = 0.72 + 0.5 * base;
    r = r * k - chipEdge * 10 + streak * 26 - damp * 22;
    g = g * k - chipEdge * 10 + streak * 9 - damp * 18;
    b = b * k - chipEdge * 8 - damp * 16;
    o[0] = r; o[1] = g; o[2] = b;
    o[3] = 0.82 + fine * 0.15 - paintMask * 0.08;
    o[4] = base * 0.5 + paintMask * 0.3 + fine * 0.2;
  });
}

// Corrugated / ribbed sheet for the back wall (vertical ribs every 1/8 tile).
export function ribbedSheet(seed = 23) {
  const n = new Noise(seed);
  return paint(512, 848, (u, v, o) => {
    const rib = 0.5 + 0.5 * Math.cos(u * Math.PI * 2 * 8);
    const base = n.fbm(u, v, 6, 10, 6);
    const rust = sstep(0.52, 0.7, n.fbm(u + 0.4, v, 4, 7, 6));
    const run = sstep(0.55, 0.85, n.fbm(u, v * 0.2, 64, 2, 3));
    const k = 0.55 + 0.5 * base + rib * 0.12;
    o[0] = mix(40, 70, rust) * k + run * 12; o[1] = mix(38, 40, rust) * k; o[2] = mix(34, 26, rust) * k;
    o[3] = 0.65 + rust * 0.3;
    o[4] = rib * 0.6 + base * 0.25 + rust * 0.15;
  });
}

export function floorConcrete(seed = 31) {
  const n = new Noise(seed);
  return paint(512, 512, (u, v, o) => {
    const base = n.fbm(u, v, 5, 5, 6);
    const crack = sstep(0.012, 0.0, Math.abs(n.fbm(u, v, 3, 3, 5) - 0.5)) * sstep(0.45, 0.6, n.fbm(u + 0.5, v, 2, 2, 3));
    const stain = sstep(0.55, 0.75, n.fbm(u + 0.1, v + 0.3, 3, 3, 5));
    const speck = n.fbm(u, v, 128, 128, 1);
    const k = 0.75 + 0.5 * base;
    o[0] = (48 - stain * 16) * k - crack * 30 + (speck > 0.8 ? 10 : 0);
    o[1] = (45 - stain * 15) * k - crack * 28 + (speck > 0.8 ? 9 : 0);
    o[2] = (39 - stain * 13) * k - crack * 24 + (speck > 0.8 ? 7 : 0);
    o[3] = 0.9 - stain * 0.35;
    o[4] = base * 0.6 + speck * 0.25 - crack * 0.5 + 0.15;
  });
}

// Worn dark boards, grain along u. materials.json wood #231e18 lifted to stay readable.
export function darkWood(seed = 41) {
  const n = new Noise(seed);
  return paint(512, 512, (u, v, o) => {
    const boards = 6;
    const bv = v * boards, bi = Math.floor(bv), bf = bv - bi;
    const seam = sstep(0.04, 0.0, Math.min(bf, 1 - bf));
    const grain = n.fbm(u + bi * 0.37, v, 2, 96, 5);
    const ring = 0.5 + 0.5 * Math.sin((grain * 18 + bi) * 3.1);
    const crack = sstep(0.01, 0.0, Math.abs(n.fbm(u + bi * 0.21, v, 1, 32, 4) - 0.5)) * sstep(0.55, 0.7, n.fbm(u, v + bi, 3, 6, 3));
    const wear = sstep(0.6, 0.8, n.fbm(u, v, 4, 4, 4));
    const tone = 0.75 + 0.15 * Math.sin(bi * 12.9) + 0.25 * ring;
    o[0] = (62 + wear * 20) * tone - seam * 40 - crack * 35;
    o[1] = (46 + wear * 14) * tone - seam * 32 - crack * 28;
    o[2] = (33 + wear * 8) * tone - seam * 24 - crack * 20;
    o[3] = 0.78 + 0.18 * (1 - wear);
    o[4] = 0.35 + ring * 0.35 - seam * 0.5 - crack * 0.4;
  });
}

export function leather(seed = 51) {
  const n = new Noise(seed);
  return paint(256, 256, (u, v, o) => {
    const base = n.fbm(u, v, 6, 6, 5);
    const cell = n.fbm(u, v, 24, 24, 2);
    const crack = sstep(0.02, 0.0, Math.abs(cell - 0.5));
    const k = 0.7 + 0.5 * base;
    o[0] = 44 * k - crack * 20; o[1] = 32 * k - crack * 15; o[2] = 26 * k - crack * 12;
    o[3] = 0.6 + crack * 0.3; o[4] = 0.5 + cell * 0.3 - crack * 0.4;
  });
}

// Felt top with the 24 item outlines and 2 result outlines painted as matte white lines.
// Lines are a texture mask (decal-equivalent): no raised rim, tray or well geometry.
// img (optional): ChatGPT felt image, tiled every FELT_TILE_M metres instead of the procedural base.
export const FELT_TILE_M = 0.9;
export function feltTop(layout, img = null, seed = 61) {
  const n = new Noise(seed);
  const [fw, , fd] = layout.table.felt_size;
  const lw = 1024, lh = Math.round(lw * fd / fw);
  const low = paint(lw, lh, (u, v, o) => {
    const base = n.fbm(u, v, 5, 4, 6);
    const worn = sstep(0.58, 0.78, n.fbm(u + 0.3, v + 0.6, 3, 2, 5));
    const stain = sstep(0.62, 0.8, n.fbm(u + 0.7, v + 0.1, 4, 3, 5));
    const fiber = n.fbm(u, v, 220, 160, 2);
    const ex = Math.min(u, 1 - u) * fw, ez = Math.min(v, 1 - v) * fd;
    const edge = sstep(0.0, 0.25, Math.min(ex, ez));
    const k = (0.62 + 0.5 * base + fiber * 0.22) * (0.65 + 0.35 * edge);
    o[0] = (38 + worn * 26 - stain * 14) * k;
    o[1] = (54 + worn * 20 - stain * 18) * k;
    o[2] = (30 + worn * 6 - stain * 10) * k;
    o[3] = 0.97;
    o[4] = fiber * 0.7 + base * 0.3;
  });
  const W = 2048, H = Math.round(W * fd / fw), ppm = W / fw;
  const out = canvas(W, H), x = out.getContext('2d');
  x.imageSmoothingEnabled = true;
  let bump = low.bump;
  if (img) {
    const t = Math.round(FELT_TILE_M * ppm);
    const tc = canvas(t, t); tc.getContext('2d').drawImage(img, 0, 0, t, t);
    x.fillStyle = x.createPattern(tc, 'repeat'); x.fillRect(0, 0, W, H);
    // darken toward the rails like the procedural version (edge wear / shadow from the rim)
    const g = x.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(0.07, 'rgba(0,0,0,0)');
    g.addColorStop(0.93, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    bump = canvas(W, H); bump.getContext('2d').drawImage(out, 0, 0);
  } else {
    x.drawImage(low.map, 0, 0, W, H);
  }
  // chalk-like lines on their own layer, then nibble wear holes out of them
  const lc = canvas(W, H), lx = lc.getContext('2d');
  lx.strokeStyle = '#ddd8c4';
  const toPx = (px, pz) => [(px / fw + 0.5) * W, (pz / fd + 0.5) * H];
  const rects = [
    ...layout.slots.map(s => ({ p: s.position, w: s.size[0], d: s.size[2], lw: s.line_width })),
    ...layout.result_slots.map(r => ({ p: r.position, w: r.size[0], d: r.size[2], lw: 0.006 })),
  ];
  for (const r of rects) {
    const [cx, cy] = toPx(r.p[0], r.p[2]);
    lx.lineWidth = Math.max(2, r.lw * ppm);
    lx.strokeRect(cx - r.w * ppm / 2, cy - r.d * ppm / 2, r.w * ppm, r.d * ppm);
  }
  lx.globalCompositeOperation = 'destination-out';
  const rnd = mulberry32(seed + 5);
  for (let i = 0; i < 2600; i++) {
    lx.globalAlpha = 0.25 + rnd() * 0.6;
    lx.beginPath();
    lx.arc(rnd() * W, rnd() * H, 0.5 + rnd() * 2.2, 0, Math.PI * 2);
    lx.fill();
  }
  lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over';
  x.globalAlpha = 0.82;
  x.drawImage(lc, 0, 0);
  x.globalAlpha = 1;
  return { map: out, rough: low.rough, bump, outlines: rects.length };
}

// Static analog dial face for the relay cabinet.
export function dialFace(seed = 71) {
  const c = canvas(256, 220), x = c.getContext('2d');
  x.fillStyle = '#9c8f72'; x.fillRect(0, 0, 256, 220);
  const n = new Noise(seed);
  const img = x.getImageData(0, 0, 256, 220);
  for (let i = 0; i < img.data.length; i += 4) {
    const p = i / 4, u = (p % 256) / 256, v = Math.floor(p / 256) / 220;
    const k = 0.6 + 0.5 * n.fbm(u, v, 6, 6, 4);
    img.data[i] *= k; img.data[i + 1] *= k; img.data[i + 2] *= k;
  }
  x.putImageData(img, 0, 0);
  x.strokeStyle = '#1c1812'; x.lineWidth = 3;
  x.beginPath(); x.arc(128, 190, 140, Math.PI * 1.18, Math.PI * 1.82); x.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (1.18 + 0.064 * i);
    x.lineWidth = i % 5 ? 2 : 4;
    x.beginPath();
    x.moveTo(128 + Math.cos(a) * 140, 190 + Math.sin(a) * 140);
    x.lineTo(128 + Math.cos(a) * (i % 5 ? 122 : 112), 190 + Math.sin(a) * (i % 5 ? 122 : 112));
    x.stroke();
  }
  return c;
}

// Carved card suits for the front apron (bump + darkening mask).
export function suitCarving() {
  const c = canvas(1024, 128), x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, 1024, 128);
  x.font = 'bold 96px serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  ['♠', '♦', '♣', '♥'].forEach((s, i) => {
    x.fillStyle = '#202020'; x.fillText(s, 128 + i * 256 + 3, 68);
    x.fillStyle = '#b0b0b0'; x.fillText(s, 128 + i * 256, 64);
  });
  x.strokeStyle = '#3a3a3a'; x.lineWidth = 4;
  for (const side of [-1, 1]) {
    x.beginPath();
    x.moveTo(512 + side * 470, 64);
    x.bezierCurveTo(512 + side * 420, 20, 512 + side * 380, 110, 512 + side * 330, 64);
    x.stroke();
  }
  return c;
}
