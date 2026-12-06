// VERSION: v1.7.0 — 2026-12-06 — textured line marks (user 2026-12-06 "모든 선 표시 텍스처 이미지도 방 분위기에 맞춰 생성 명령 추가해서
//   알려줘 · 텍스처 이미지 선으로 나왔다가 사라졌다가로 표시하면돼 · 문양도 변경해야돼 엑스표시랑 헷갈리지 않게").
// Every line mark on the table uses a strip image (assets/textures/textures_chatgpt_v2.md 72–78) when it is there, and the
// v1.6.1 flat colour when it is not (logged once, INFO — the images are pending ChatGPT):
//   lineGroove  72  cell lines of both boards + result-spot lines + the GLB slot outlines (scratched groove)
//   lineUsable  73  'clickable now' frame (on/off)
//   lineActive  74  'item in use' frame (solid, blinking on/off)
//   activePlate 75  blank plate under an item in use — the code writes ACTIVE on it
//   markChalk   76  chalk strokes: white X (inspected: nothing), ✓-less small X / ? memo marks
//   markBlood   77  dried-blood strokes: red X (inspected: cheat point), red ring (memo: point)
//   markEngrave 78  my cheat-point sign — a carved diamond with a dot (v1.7.0; was ring + slash, too close to the red X / ring)
// Strip images tile left↔right; the long axis of each bar runs along u, the bar's width spans v 0..1.
// Research/educational build.
import * as THREE from 'three';

export const LINE_IMAGES = { lineGroove: 72, lineUsable: 73, lineActive: 74, activePlate: 75, markChalk: 76, markBlood: 77, markEngrave: 78 };
const TILE = 0.12;   // m of bar length per image repeat

/** rewrite a box-like geometry's UVs: u along its longest horizontal axis (metres / TILE), v across it (0..1) */
export function stripUV(geo, tile = TILE) {
  geo.computeBoundingBox();
  const b = geo.boundingBox, p = geo.attributes.position, sx = b.max.x - b.min.x, sz = b.max.z - b.min.z;
  const alongX = sx >= sz, len = Math.max(sx, sz), wid = Math.max(1e-4, Math.min(sx, sz));
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) - b.min.x, z = p.getZ(i) - b.min.z;
    uv[i * 2] = (alongX ? x : z) / tile; uv[i * 2 + 1] = (alongX ? z : x) / wid;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return len;
}

export function makeLineKit(imgs, makeTex, log) {
  const got = Object.keys(LINE_IMAGES).filter(k => imgs[k]);
  const tex = {};
  for (const k of got) { const t = makeTex(imgs[k], { repeat: true }); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; tex[k] = t; }
  log('TEXTURE', { step: 'line_images', found: got.length, expected: Object.keys(LINE_IMAGES).length,
    pending_chatgpt: Object.entries(LINE_IMAGES).filter(([k]) => !imgs[k]).map(([k, n]) => `${n}:${k}`).join(',') || 'none',
    fallback: got.length < Object.keys(LINE_IMAGES).length ? 'flat colour for the missing ones' : 'none' });
  const patterns = new Map();
  return {
    has: (k) => !!tex[k],
    tex: (k) => tex[k] || null,
    img: (k) => imgs[k] || null,
    /** lit material for grooves / unlit for frames; colour = fallback tint (image → white so the picture shows as is) */
    mat(k, fallback, { basic = false, opacity = 1, emissive = null } = {}) {
      const t = tex[k];
      if (basic) return new THREE.MeshBasicMaterial({ map: t, color: t ? '#ffffff' : fallback, transparent: true, opacity, depthWrite: false, toneMapped: false, name: `line_${k}` });
      return new THREE.MeshStandardMaterial({ map: t, color: t ? '#ffffff' : fallback, roughness: 1, metalness: 0, emissive: t ? '#000000' : (emissive || '#000000'), name: `line_${k}` });
    },
    /** canvas stroke style from a strip image: the strip's full height ≈ `px` canvas pixels, rotated along the stroke direction */
    stroke(ctx, k, px, angle = 0) {
      const im = imgs[k]; if (!im) return null;
      let pat = patterns.get(ctx)?.[k];
      if (!pat) { pat = ctx.createPattern(im, 'repeat'); const m = patterns.get(ctx) || {}; m[k] = pat; patterns.set(ctx, m); }
      const s = px / im.naturalHeight;
      pat.setTransform(new DOMMatrix().rotate(angle * 180 / Math.PI).scale(s));
      return pat;
    },
  };
}
