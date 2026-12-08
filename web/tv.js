// VERSION: v1.22.0 — 2026-12-08 — (user "티비는 계속 치지직거리는거고 소리는 좀 작게해") steady snow 0.34–0.48, bursts every 0.3–1.3 s
// v1.21.0 — 2026-12-08 — static (user "왼쪽벽면 큰 티비는 치지직거리게 해"): a noise layer over the feed (192×108 snow redrawn
//   every 2nd frame, always faintly on) + bursts every 1.5–5 s (0.15–0.7 s: heavy snow, white tear bands rolling, the feed
//   jumps sideways and dims); update(t, on, onBurst) calls onBurst(seconds) so main.js plays a short static crackle.
//   ScreenView: TV.view = a camera spot facing the screen (the win ending turns to it)
// v1.6.0 — 2026-12-06 — big TV on the left wall (user 2026-12-06 "왼쪽 벽면에는 큰 TV를 놓자 관련 오브젝트는 적절하게 놓고").
// A 1.4 m flat panel on a steel wall arm, in the free wall space between the cage (z ≤ −0.85) and the intake lockers (z ≥ 0.88),
// above the telephone shelf. It shows the live feed of surveillance camera B (back-left corner) looking at the table — grainy,
// low-resolution (render target 384×216, refreshed every 10th frame (choppy like a CCTV feed), no shadow-map update), with a REC dot, camera name and a clock.
// Related objects: wall arm + plate, two narrow speakers either side, a DVR box on a small wall shelf under it, the power and video
// cables running down the wall into a junction box near the floor.
// Research/educational build.
import * as THREE from 'three';

export const TV = { centre: [-3.66, 1.86, 0.0], size: [1.4, 0.79], depth: 0.07, armOut: 0.1, rt: [384, 216], every: 10,
  view: { pos: [-1.55, 1.95, 0.55], target: [-3.55, 1.86, 0.0], fov: 44 },   // v1.21.0
  cam: { pos: [-2.9, 2.45, -2.6], look: [0.2, 0.85, 0.3], fov: 58 } };

export function buildWallTV({ scene, renderer, imgs, makeTex, log }, cfg = TV) {
  const g = new THREE.Group(); g.name = 'wall_tv';
  const [cx, cy, cz] = cfg.centre, [w, h] = cfg.size, front = cx + cfg.armOut + cfg.depth;   // screen faces +x (into the room)
  const plastic = imgs.bakelite ? new THREE.MeshStandardMaterial({ map: (() => { const t = makeTex(imgs.bakelite, { repeat: true }); t.repeat.set(3, 2); return t; })(), roughness: 0.55, color: '#9a9a9a' })
    : new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.55 });
  const steel = imgs.galv ? new THREE.MeshStandardMaterial({ map: makeTex(imgs.galv, { repeat: true }), roughness: 0.6, metalness: 0.6, color: '#7a7670' })
    : new THREE.MeshStandardMaterial({ color: '#3a3836', roughness: 0.6, metalness: 0.6 });
  const rubber = new THREE.MeshStandardMaterial({ color: '#101010', roughness: 0.8 });
  const add = (n, geo, mat, pos, parent = g) => { const m = new THREE.Mesh(geo, mat); m.name = `wall_tv_${n}`; m.position.set(...pos); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  // panel: housing + bezel, screen (render target), overlay (REC / clock / scanlines)
  add('housing', new THREE.BoxGeometry(cfg.depth, h + 0.05, w + 0.05), plastic, [cx + cfg.armOut + cfg.depth / 2, cy, cz]);
  const rt = new THREE.WebGLRenderTarget(cfg.rt[0], cfg.rt[1], { colorSpace: THREE.SRGBColorSpace });
  const screenMat = new THREE.MeshBasicMaterial({ map: rt.texture, color: '#b8c8b0', toneMapped: false });
  const scr = add('screen', new THREE.PlaneGeometry(w, h), screenMat, [front + 0.001, cy, cz]); scr.rotation.y = Math.PI / 2; scr.castShadow = false;
  const oc = document.createElement('canvas'); oc.width = 768; oc.height = 432; const ox = oc.getContext('2d'); const otex = new THREE.CanvasTexture(oc); otex.colorSpace = THREE.SRGBColorSpace;
  const ov = add('overlay', new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: otex, transparent: true, depthWrite: false, toneMapped: false }), [front + 0.002, cy, cz]); ov.rotation.y = Math.PI / 2; ov.castShadow = false;
  const drawOverlay = (t) => {
    ox.clearRect(0, 0, 768, 432);
    ox.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < 432; y += 4) ox.fillRect(0, y, 768, 2);   // scanlines
    const vg = ox.createRadialGradient(384, 216, 120, 384, 216, 460); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.65)'); ox.fillStyle = vg; ox.fillRect(0, 0, 768, 432);
    ox.font = 'bold 28px monospace'; ox.fillStyle = 'rgba(235,235,220,0.9)'; ox.fillText('CAM B  TABLE', 28, 46);
    if (Math.floor(t * 1.2) % 2 === 0) { ox.fillStyle = '#e0201a'; ox.beginPath(); ox.arc(650, 36, 11, 0, Math.PI * 2); ox.fill(); }
    ox.fillStyle = 'rgba(235,235,220,0.9)'; ox.fillText('REC', 670, 46);
    const s = Math.floor(t), hh = String(3 + Math.floor(s / 3600) % 24).padStart(2, '0'), mm = String(Math.floor(s / 60) % 60).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
    ox.fillText(`${hh}:${mm}:${ss}`, 28, 410);
    otex.needsUpdate = true;
  };
  drawOverlay(0);
  // v1.21.0 static: snow + tear bands on their own plane over the feed
  const NW = 192, NH = 108, nc = document.createElement('canvas'); nc.width = NW; nc.height = NH; const nx = nc.getContext('2d'), img = nx.createImageData(NW, NH);
  const ntex = new THREE.CanvasTexture(nc); ntex.colorSpace = THREE.SRGBColorSpace; ntex.magFilter = THREE.NearestFilter;
  const nmat = new THREE.MeshBasicMaterial({ map: ntex, transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false });
  const snow = add('static', new THREE.PlaneGeometry(w, h), nmat, [front + 0.0015, cy, cz]); snow.rotation.y = Math.PI / 2; snow.castShadow = false;
  let burstEnd = -1, nextBurst = 2 + Math.random() * 3, frameN = 0;
  const drawSnow = (t, heavy) => {
    const d = img.data, roll = (t * 60) % NH;
    for (let y = 0; y < NH; y++) {
      const band = heavy && (Math.abs(y - roll) < 4 || Math.random() < 0.02);   // a white tear band rolling down
      for (let x = 0; x < NW; x++) { const q = (y * NW + x) * 4, v = band ? 200 + Math.random() * 55 : Math.random() * 255;
        d[q] = d[q + 1] = d[q + 2] = v; d[q + 3] = band ? 230 : heavy ? 200 + Math.random() * 55 : 90 + Math.random() * 120; }
    }
    nx.putImageData(img, 0, 0); ntex.needsUpdate = true;
  };
  // wall arm + plate
  add('wall_plate', new THREE.BoxGeometry(0.02, 0.32, 0.26), steel, [cx + 0.01, cy, cz]);
  for (const dy of [-0.08, 0.08]) add('arm', new THREE.BoxGeometry(cfg.armOut, 0.03, 0.04), steel, [cx + cfg.armOut / 2 + 0.01, cy + dy, cz]);
  // speakers either side
  for (const s of [-1, 1]) {
    const sz = cz + s * (w / 2 + 0.1);
    add('speaker', new THREE.BoxGeometry(0.09, 0.42, 0.08), plastic, [cx + 0.055, cy - 0.02, sz]);
    const grille = add('speaker_grille', new THREE.CircleGeometry(0.03, 20), rubber, [cx + 0.101, cy + 0.08, sz]); grille.rotation.y = Math.PI / 2;
    const grille2 = add('speaker_grille', new THREE.CircleGeometry(0.03, 20), rubber, [cx + 0.101, cy - 0.1, sz]); grille2.rotation.y = Math.PI / 2;
  }
  // DVR box on a small shelf under the TV (left of the telephone shelf area, above it)
  const sy = cy - h / 2 - 0.13;
  add('dvr_shelf', new THREE.BoxGeometry(0.26, 0.02, 0.46), steel, [cx + 0.13, sy, cz + 0.4]);
  add('dvr', new THREE.BoxGeometry(0.22, 0.07, 0.38), plastic, [cx + 0.12, sy + 0.045, cz + 0.4]);
  const led = add('dvr_led', new THREE.SphereGeometry(0.006, 8, 6), new THREE.MeshStandardMaterial({ color: '#40ff60', emissive: '#30ff50', emissiveIntensity: 2 }), [cx + 0.232, sy + 0.05, cz + 0.27]); led.castShadow = false;
  // cables: TV → DVR → down the wall into a junction box near the floor
  const tube = (n, pts, r) => add(n, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 32, r, 6), rubber, [0, 0, 0]);
  tube('cable_video', [[cx + 0.1, cy - h / 2 + 0.05, cz + 0.3], [cx + 0.06, cy - h / 2 - 0.05, cz + 0.36], [cx + 0.1, sy + 0.05, cz + 0.55]], 0.007);
  tube('cable_power', [[cx + 0.1, cy - h / 2 + 0.05, cz - 0.3], [cx + 0.03, cy - 0.7, cz - 0.42], [cx + 0.03, 0.9, cz - 0.44], [cx + 0.03, 0.42, cz - 0.4]], 0.009);
  add('junction_box', new THREE.BoxGeometry(0.06, 0.16, 0.12), steel, [cx + 0.03, 0.34, cz - 0.4]);
  scene.add(g);
  // the feed camera (= surveillance camera B in the back-left corner)
  const cam = new THREE.PerspectiveCamera(cfg.cam.fov, cfg.rt[0] / cfg.rt[1], 0.05, 12); cam.position.set(...cfg.cam.pos); cam.lookAt(new THREE.Vector3(...cfg.cam.look));
  const glow = new THREE.PointLight('#8fb0c8', 0.9, 2.2, 2); glow.position.set(front + 0.35, cy, cz); g.add(glow);
  let n = 0, lastDraw = -1;
  log('BUILD', { step: 'wall_tv_static', snow: `${NW}x${NH} every 2nd frame`, idle_opacity: '0.34–0.48 (v1.22)', bursts: '0.15–0.7 s every 0.3–1.3 s (v1.22) (snow 0.75–0.95, tear bands, feed jump)' });
  log('BUILD', { step: 'wall_tv', centre: cfg.centre.join(','), screen_m: `${w}x${h}`, feed: 'camera B (render target)', rt: cfg.rt.join('x'), every_frames: cfg.every, extras: 'arm, speakers x2, DVR shelf, cables, junction box' });
  return {
    group: g, cam,
    /** call once per frame BEFORE the main render */
    update(t, on = true, onBurst = null) {
      // v1.21.0 static: snow every 2nd frame; a burst now and then
      if (t > nextBurst && burstEnd < t) { const len = 0.15 + Math.random() * 0.55; burstEnd = t + len; nextBurst = t + len + 0.3 + Math.random() * 1.0;   /* v1.22.0 crackling all the time (was a gap of 1.5–5 s) */ onBurst?.(len); }
      const heavy = t < burstEnd;
      if (++frameN % 2 === 0 || heavy) { drawSnow(t, heavy); nmat.opacity = heavy ? 0.75 + Math.random() * 0.2 : 0.34 + Math.random() * 0.14;   /* v1.22.0 steady snow 0.34–0.48 (was 0.14–0.22) */ }
      scr.position.z = cz + (heavy ? (Math.random() - 0.5) * 0.05 : 0); screenMat.color.set(heavy ? '#7d8878' : '#b8c8b0');   // the feed jumps sideways and dims
      if (!on || ++n % cfg.every) return;
      const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
      const prev = renderer.getRenderTarget(); scr.visible = false; ov.visible = false;
      renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(prev);
      scr.visible = true; ov.visible = true; renderer.shadowMap.autoUpdate = au;
      glow.intensity = 0.7 + Math.random() * 0.3;
      const sec = Math.floor(t * 2); if (sec !== lastDraw) { lastDraw = sec; drawOverlay(t); }
    },
  };
}
