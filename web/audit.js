// VERSION: v0.6.3 — 2026-12-05 — alphaMap counts as the surface image (tumbler grime mask)
// v0.6.0 — MOOD flag (image too clean for the room, _v2 pending)
// v0.5.1 — live screens and borrowed images count too (STAND_IN on mesh or material)
// v0.5.0 — runtime surface audit of every visible mesh (GLB + code-built)
// User (2026-12-05): "모든 요소 전수 조사해서 텍스처 이미지가 적용되지 않은 면 … 찾아". For each visible mesh the
// viewer actually draws, report which image covers it and flag:
//   NO_IMAGE    material has no albedo/emissive image (flat colour only)
//   FLAT_IMAGE  the image is (nearly) one colour — a placeholder, reads as untextured
//   COLLAPSED   ≥30 % of the surface area has zero-area UVs → the face shows one texel (flat colour)
//   STRETCHED   UV scale differs > 4× between the two directions on ≥30 % of the area
//   LOW_RES     median texel density below the limit for its distance class (px per metre)
//   STAND_IN    a borrowed image covers it until its own image (named in the flag) arrives
//   MOOD        its image is too clean/bright for the horror room; the `_v2` replacement is pending
// Triplanar materials (materials.js) are checked by tile size instead of UVs. Dynamic canvas screens and the
// light cone are exempt (they are generated at run time).
import * as THREE from 'three';

const NEAR_LIMIT = 180, ROOM_LIMIT = 70;   // px/m: table items (seen at ~1 m) / room surfaces (2–4 m)

const flatCache = new Map();
function imageInfo(tex) {
  const img = tex?.image;
  if (!img) return null;
  const w = img.naturalWidth || img.videoWidth || img.width, h = img.naturalHeight || img.videoHeight || img.height;
  let std = flatCache.get(img);
  if (std === undefined) {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, 128, 128);
      const d = x.getImageData(0, 0, 128, 128).data; let s = 0, s2 = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; s += v; s2 += v * v; n++; }
      std = { std: Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2)), mean: s / n };
    } catch (_) { std = null; }
    flatCache.set(img, std);
  }
  return { w, h, std: std?.std ?? -1, mean: std?.mean ?? -1, name: tex.name || img.currentSrc?.split('/').pop() || '' };
}

const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();
const ua = new THREE.Vector2(), ub = new THREE.Vector2(), uc = new THREE.Vector2();
function uvStats(mesh, imgW, imgH) {
  const g = mesh.geometry, pos = g.attributes.position, uv = g.attributes.uv;
  if (!uv) return { noUV: true };
  const idx = g.index ? g.index.array : null, tri = idx ? idx.length / 3 : pos.count / 3;
  const m = mesh.matrixWorld;
  let area = 0, collapsed = 0, stretched = 0; const dens = [];
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  for (let t = 0; t < tri; t++) {
    const i0 = idx ? idx[t * 3] : t * 3, i1 = idx ? idx[t * 3 + 1] : t * 3 + 1, i2 = idx ? idx[t * 3 + 2] : t * 3 + 2;
    va.fromBufferAttribute(pos, i0).applyMatrix4(m); vb.fromBufferAttribute(pos, i1).applyMatrix4(m); vc.fromBufferAttribute(pos, i2).applyMatrix4(m);
    ua.fromBufferAttribute(uv, i0); ub.fromBufferAttribute(uv, i1); uc.fromBufferAttribute(uv, i2);
    e1.subVectors(vb, va); e2.subVectors(vc, va);
    const A = e1.clone().cross(e2).length() / 2; if (A < 1e-9) continue;
    const du1 = (ub.x - ua.x) * imgW, dv1 = (ub.y - ua.y) * imgH, du2 = (uc.x - ua.x) * imgW, dv2 = (uc.y - ua.y) * imgH;
    const U = Math.abs(du1 * dv2 - du2 * dv1) / 2;          // pixel area
    area += A;
    if (U < 1e-3) { collapsed += A; continue; }
    dens.push([Math.sqrt(U / A), A]);
    // stretch: pixels per metre along the two world edges
    const s1 = Math.hypot(du1, dv1) / e1.length(), s2 = Math.hypot(du2, dv2) / e2.length();
    if (Math.max(s1, s2) / Math.max(1e-6, Math.min(s1, s2)) > 4) stretched += A;
  }
  dens.sort((a, b) => a[0] - b[0]);
  let acc = 0, median = 0; for (const [d, A] of dens) { acc += A; if (acc >= (area - collapsed) / 2) { median = d; break; } }
  return { area, collapsedShare: area ? collapsed / area : 0, stretchedShare: area ? stretched / area : 0, density: median };
}

// near = item on the table (or a clone of one) / small hand prop; everything else is room scale
function thinLine(o) {
  const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
  const sz = g.boundingBox.getSize(new THREE.Vector3()).multiply(o.getWorldScale(new THREE.Vector3())).toArray().map(Math.abs).sort((a, b) => a - b);
  return sz[1] < 0.012;
}
const isNear = (n) => /^(decor_)?(opponent|player)_(left|right)_r\dc\d_|_(rock|paper|scissors)_|stake_|card_rack|short_circuit/.test(n);

export function auditSurfaces(root, { moodPending = new Set() } = {}) {
  const rows = [];
  root.updateMatrixWorld(true);
  root.traverse(o => {
    if (!o.isMesh || !o.visible) return;
    let vis = true; for (let p = o.parent; p; p = p.parent) if (!p.visible) { vis = false; break; }
    if (!vis) return;
    const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    const name = o.name || o.parent?.name || '(unnamed)';
    if (mat.isShaderMaterial || mat.userData?.runtime) {   // light cone shader / live screens drawn every frame
      // live screens: digits/hearts are code, the panel under them must be an image (STAND_IN until it arrives)
      const f = mat.userData?.standIn ? [`STAND_IN(${mat.userData.standIn})`] : [];
      rows.push({ name, material: mat.name || mat.type, image: mat.isShaderMaterial ? 'shader' : (f.length ? 'runtime canvas (code only)' : 'runtime canvas + image'), flags: f }); return;
    }
    const tex = mat.map || mat.emissiveMap || mat.alphaMap;   // v0.6.3: tumbler glass carries its image as an alpha mask
    const info = imageInfo(tex);
    const flags = [];
    let density = null, extra = '';
    const want = o.userData?.standIn || mat.userData?.standIn;
    if (want) flags.push(`STAND_IN(${want})`);   // borrowed image until the proper one arrives
    if (!info) flags.push('NO_IMAGE');
    else {
      // too clean / bright for the room — an eerie `_v2` is requested (materials.js MOOD_V2)
      const tn = tex?.name || '';
      if (moodPending.has(tn)) flags.push(`MOOD(${tn}_v2)`);
      // flat = almost no grain at 128 px (std < 2.5), or near-black with little grain (mean < 25, std < 6) —
      // e.g. felt_green (mean 58, std 3.8) reads as felt, prop_dark_lens (mean 18, std 3.8) reads as flat black
      if (info.std >= 0 && (info.std < 2.5 || (info.mean < 25 && info.std < 6))) flags.push('FLAT_IMAGE');
      const tri = mat.userData?.triScale;
      if (tri) { density = Math.round(info.w / Math.max(tri.x, tri.y, tri.z)); extra = 'triplanar'; }
      else {
        const rep = tex.repeat || { x: 1, y: 1 };
        const s = uvStats(o, info.w * Math.abs(rep.x), info.h * Math.abs(rep.y));
        if (thinLine(o)) s.stretchedShare = 0;   // < 12 mm wide strips (chalk lines): stretch along the line is invisible
        if (s.noUV) flags.push('NO_UV');
        else {
          density = Math.round(s.density);
          if (s.collapsedShare >= 0.3) flags.push(`COLLAPSED(${Math.round(s.collapsedShare * 100)}%)`);
          if (s.stretchedShare >= 0.3) flags.push(`STRETCHED(${Math.round(s.stretchedShare * 100)}%)`);
        }
      }
      const lim = isNear(name) ? NEAR_LIMIT : ROOM_LIMIT;
      if (density !== null && density < lim) flags.push(`LOW_RES(${density}<${lim})`);
    }
    rows.push({ name, material: mat.name || mat.type, image: info ? `${info.name} ${info.w}x${info.h}` : '-', density, mode: extra, flags });
  });
  const flagged = rows.filter(r => r.flags.length);
  return { rows, flagged, total: rows.length };
}
