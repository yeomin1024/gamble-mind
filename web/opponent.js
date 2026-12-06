// VERSION: v1.1.0 — 2026-12-06 — the opponent: the user's person model (undead convict) standing at the far side, with the
//   stitched mask (images 62–66) built in code over its face
// User (2026-12-06): "10분 후에 62~66 확인하고 가면 만들어서 내가 올린 사람 모델링 얼굴에 가면 씌워서 도박방에 상대 모습 놓도록 수정해"
// * Model: assets/models/opponent_convict.glb (user upload `undead-convict.zip` → source/model.glb, one static mesh, no
//   skeleton, standing hunched with the hands cuffed behind the back, +Z = front, 1.91 units tall, feet at y −0.956).
//   It cannot be posed into the chair (no rig) → it stands at the table in front of the opponent chair; the chair is
//   moved back so the legs do not cut into it (정한 것).
// * Mask: a subdivided plane pushed forward by the height map (63), coloured by the front image (62), cut where 63 is black
//   (outside the oval + eye / nostril / mouth holes), inside face = 64, fine pores = 66 as bump, head strap = twine (65).
// Research/educational build.
import * as THREE from 'three';

export const OPPONENT = {
  file: 'opponent_convict',
  height: 1.8,                 // m, standing (model is 1.91 units)
  pos: [0, 0, -1.62],          // feet centre (x, floor, z) — table edge is z −1.35, opponent chair front z −1.56
  chairShift: -0.55,           // the opponent chair moves back this far (z) so the standing legs clear the seat
  // face in model units (measured from the mesh: head y 0.68–0.955, x −0.16…0.09, front z ≈ 0.37)
  // v1.1.0 fit (first try floated 8 cm in front of the face): centre measured from head slices, slight back-tilt of the
  // forehead (rotation.x), rim plane at the median face depth; where the face still pokes out the mask is pushed out to
  // clear it by `clear` (conform below) — it reads as a mask worn on that face, not a plate in front of it
  face: { x: -0.045, y: 0.755 },  // model units; lowered + taller mask so it reaches the open jaw
  tilt: -0.1,                  // rad about x (top leans back with the forehead)
  maskHeight: 0.29,            // m, forehead to chin
  maskDepth: 0.075,            // m, rim → nose tip (height map white)
  clear: 0.006,                // m, gap kept between face and mask
};
export const MASK_IMAGES = { front: 'mask_front', height: 'mask_height', inside: 'mask_inside', twine: 'mask_twine', surface: 'mask_surface' };

// grey image → Float32Array of 0..1 (red channel), sampled at (u,v) with v = 0 at the bottom
function heightSampler(img) {
  const c = document.createElement('canvas'); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height;
  const at = (px, py) => d[(Math.min(h - 1, Math.max(0, py)) * w + Math.min(w - 1, Math.max(0, px))) * 4] / 255;
  return { w, h, canvas: c,
    // bilinear
    get(u, v) { const fx = u * (w - 1), fy = (1 - v) * (h - 1), x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
      return (at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty) + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty; } };
}

/** the mask, facing +Z, centred on its own origin (rim plane z = 0), height `maskHeight` */
export function buildMask(imgs, makeTex, log, cfg = OPPONENT) {
  if (!imgs.front || !imgs.height) { log('BUILD', { step: 'mask', result: 'skipped', pending_chatgpt: ['mask_front', 'mask_height'].filter((n, i) => ![imgs.front, imgs.height][i]).join(',') }, 'WARNING'); return null; }
  const H = cfg.maskHeight, W = H * (imgs.front.naturalWidth || 1024) / (imgs.front.naturalHeight || 1536), D = cfg.maskDepth;
  const hs = heightSampler(imgs.height);
  // geometry reads a blurred copy: the stitches in 63 are near-white thin lines and would spike out to nose depth;
  // blurred, they stay a few mm of relief (the front image still draws them)
  const bc = document.createElement('canvas'); bc.width = 256; bc.height = 384; const bx = bc.getContext('2d');
  bx.filter = 'blur(3px)'; bx.drawImage(imgs.height, 0, 0, 256, 384);
  const hb = heightSampler(bc);
  const CUT = 10 / 255;   // pure black (outside / holes) in 63; the rim itself is ~40/255
  const geo = new THREE.PlaneGeometry(W, H, 128, 192);
  const p = geo.attributes.position, uv = geo.attributes.uv;
  let lo = 1, hi = 0;
  for (let i = 0; i < p.count; i++) {
    // blur-ish: average a small cross so pixel noise does not become spikes
    const u = uv.getX(i), v = uv.getY(i);
    const hgt = hb.get(u, v), cut = hs.get(u, v) <= CUT;
    // cut parts (outside / holes) stay at the rim plane — they are invisible anyway (alpha)
    p.setZ(i, cut ? 0 : hgt * D);
    if (cut) continue;
    lo = Math.min(lo, hgt); hi = Math.max(hi, hgt);
  }
  geo.computeVertexNormals();
  // alpha from 63: black = hole / outside
  const ac = document.createElement('canvas'); ac.width = hs.w; ac.height = hs.h; const ax = ac.getContext('2d');
  ax.drawImage(hs.canvas, 0, 0); const id = ax.getImageData(0, 0, ac.width, ac.height);
  for (let i = 0; i < id.data.length; i += 4) { const a = id.data[i] > 10 ? 255 : 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = a; }
  ax.putImageData(id, 0, 0);
  const alpha = new THREE.CanvasTexture(ac); alpha.colorSpace = THREE.NoColorSpace;
  const front = makeTex(imgs.front, { repeat: false }); front.name = MASK_IMAGES.front;
  const surface = imgs.surface ? makeTex(imgs.surface, { srgb: false }) : null; if (surface) { surface.repeat.set(3, 4.5); surface.name = MASK_IMAGES.surface; }
  const inside = imgs.inside ? makeTex(imgs.inside, {}) : null; if (inside) { inside.repeat.set(1.5, 2); inside.name = MASK_IMAGES.inside; }
  const g = new THREE.Group(); g.name = 'opponent_mask';
  const outer = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ name: 'mask_front', map: front, alphaMap: alpha, alphaTest: 0.5, roughness: 0.82,
    bumpMap: surface, bumpScale: surface ? 0.6 : 0, side: THREE.FrontSide }));
  outer.name = 'opponent_mask_front'; outer.castShadow = true; outer.receiveShadow = true; g.add(outer);
  const back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ name: 'mask_inside', map: inside, color: inside ? '#ffffff' : '#5a5246', alphaMap: alpha, alphaTest: 0.5, roughness: 0.95, side: THREE.BackSide }));
  back.name = 'opponent_mask_inside'; back.position.z = -0.002; g.add(back);
  // head strap (twine) at eye height
  if (imgs.twine) {
    const tw = makeTex(imgs.twine, {}); tw.repeat.set(14, 1); tw.name = MASK_IMAGES.twine;
    // from the mask's side edges back around the head: an ellipse centred mid-head (9 cm behind the rim), only its back part
    // (sizes from the convict head: half-width ≈ 12 cm, back of head ≈ 21 cm behind the rim)
    const rx = 0.135, rz = 0.15, cz = -0.09, y = H * 0.08, edge = W * 0.475;
    const pts = [new THREE.Vector3(edge, y, 0.004)];
    for (let a = 0; a <= 1.0001; a += 1 / 48) { const t = Math.PI * a; pts.push(new THREE.Vector3(Math.cos(t) * rx, y, cz - Math.sin(t) * rz)); }
    pts.push(new THREE.Vector3(-edge, y, 0.004));
    const strap = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.0035, 8, false), new THREE.MeshStandardMaterial({ name: 'mask_twine', map: tw, roughness: 0.9 }));
    strap.name = 'opponent_mask_strap'; strap.castShadow = true; g.add(strap);
  }
  g.userData = { geo, W, H, D, alpha: hs };
  log('BUILD', { step: 'mask', size_cm: `${(W * 100).toFixed(1)}x${(H * 100).toFixed(1)}x${(D * 100).toFixed(1)}`, height_range: `${lo.toFixed(2)}-${hi.toFixed(2)}`,
    images: Object.values(imgs).filter(Boolean).length + '/5', strap: !!imgs.twine });
  return g;
}

/** stand the model at the far side, put the mask on its face; returns the group (or null if the model is missing) */
export function placeOpponent(model, mask, log, cfg = OPPONENT) {
  if (!model) return null;
  const bb = new THREE.Box3().setFromObject(model);
  const s = cfg.height / (bb.max.y - bb.min.y);
  const g = new THREE.Group(); g.name = 'opponent_person';
  model.scale.setScalar(s); model.position.set(0, -bb.min.y * s, 0);
  model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.name ||= 'opponent_body'; } });
  g.add(model);
  if (mask) {
    const f = cfg.face, { geo, W, H, D, alpha } = mask.userData;
    const cy = (f.y - bb.min.y) * s, cx = f.x * s, ct = Math.cos(-cfg.tilt), st = Math.sin(-cfg.tilt);
    // head front depth in the mask frame, on the mask's own vertex lattice (129×193): triangles rasterised by sampling
    // (vertices alone leave holes — the head has ~10k points), then dilated
    const segX = geo.parameters.widthSegments, segY = geo.parameters.heightSegments, GX = segX + 1, GY = segY + 1;
    const grid = new Float32Array(GX * GY).fill(-Infinity);
    const toMask = (p, out) => { const ry = p.y - cy; out.set(p.x - cx, ry * ct - p.z * st, ry * st + p.z * ct); return out; };
    const put = (q) => { if (q.z < 0.08) return; const gx = Math.round((q.x / W + 0.5) * segX), gy = Math.round((0.5 - q.y / H) * segY);
      if (gx < 0 || gx >= GX || gy < 0 || gy >= GY) return; const k = gy * GX + gx; if (q.z > grid[k]) grid[k] = q.z; };
    const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), Q = new THREE.Vector3(), cellM = W / segX;
    model.updateMatrixWorld(true);
    model.traverse(o => { if (!o.isMesh) return; const pa = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : pa.count;
      const vi = k => ix ? ix.getX(k) : k;
      for (let t = 0; t < n; t += 3) {
        toMask(A.fromBufferAttribute(pa, vi(t)).applyMatrix4(o.matrixWorld), A); toMask(B.fromBufferAttribute(pa, vi(t + 1)).applyMatrix4(o.matrixWorld), B);
        toMask(C.fromBufferAttribute(pa, vi(t + 2)).applyMatrix4(o.matrixWorld), C);
        if (Math.max(A.z, B.z, C.z) < 0.08) continue;
        const e = Math.max(A.distanceTo(B), B.distanceTo(C), C.distanceTo(A)), m = Math.min(40, Math.ceil(e / cellM * 1.5) + 1);
        for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const u = i / m, w = j / m;
          Q.copy(A).multiplyScalar(1 - u - w).addScaledVector(B, u).addScaledVector(C, w); put(Q); } } });
    const maxf = (src, r) => { const out = src.slice(); for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { let m = src[y * GX + x];
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < GX && yy >= 0 && yy < GY) m = Math.max(m, src[yy * GX + xx]); } out[y * GX + x] = m; } return out; };
    const blur = (src, r) => { const out = src.slice(); for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { let sum = 0, c = 0;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < GX && yy >= 0 && yy < GY) { sum += src[yy * GX + xx]; c++; } } out[y * GX + x] = sum / c; } return out; };
    const head = maxf(grid, 2);
    const pos = geo.attributes.position, uv = geo.attributes.uv, solid = i => alpha.get(uv.getX(i), uv.getY(i)) > 10 / 255, need = [];
    for (let i = 0; i < pos.count; i++) if (head[i] > -Infinity && solid(i)) need.push(head[i] - pos.getZ(i));
    need.sort((a, b) => a - b);
    const rim = need.length ? need[Math.floor(need.length * 0.5)] + cfg.clear : 0.33 * s;   // median: the mask sits on the face
    // push field (how far each lattice point must come out to clear the face), widened then smoothed so it bulges, not steps
    const push = new Float32Array(GX * GY);
    for (let i = 0; i < pos.count; i++) push[i] = head[i] > -Infinity ? Math.max(0, head[i] + cfg.clear - rim - pos.getZ(i)) : 0;
    const field = blur(blur(maxf(push, 3), 3), 3);
    let pushed = 0, maxPush = 0;
    for (let i = 0; i < pos.count; i++) { const d = Math.max(field[i], push[i]); if (d > 0) { pos.setZ(i, pos.getZ(i) + d); pushed++; maxPush = Math.max(maxPush, d); } }
    pos.needsUpdate = true; geo.computeVertexNormals();
    mask.position.set(cx, cy, 0); mask.rotation.x = cfg.tilt; mask.translateZ(rim);
    g.add(mask);
    log('BUILD', { step: 'mask_fit', rim_m: +rim.toFixed(3), pushed_vertices: pushed, max_push_cm: +(maxPush * 100).toFixed(1), face_points: need.length, tilt: cfg.tilt });
  }
  g.position.set(...cfg.pos); g.updateMatrixWorld(true);
  log('BUILD', { step: 'opponent', scale: +s.toFixed(3), height_m: cfg.height, pos: cfg.pos.join(','), mask: !!mask,
    face_world: mask ? mask.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(3)).join(',') : '-' });
  return g;
}
