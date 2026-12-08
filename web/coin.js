// VERSION: v1.21.0 — 2026-12-08 — toss(face, at): the coin lands at `at` (user "동전은 맞춘쪽 결과 카드 중앙에 떨어지고 시점을 확대해서
//   확인하도록 해" — main.js passes the centre of the result cell of the side that called it right); default the table centre
// v1.17.0 — 2026-12-07 — coin r 5 cm, self-lit faces + a small following light, lands at the table centre (was too small/dark to see)
// v1.16.0 — 2026-12-07 — new: the opening coin toss (user "동전 던지기를 해서 앞면, 뒷면을 선택해 맞추면 먼저 순서를
//   정할 수 있게하고 게임으로 들어가는걸로 해"). A worn brass coin (heads = the mask emblem + 앞, tails = a ring of pips + 뒤, faces
//   drawn on canvases in code — no image files) is flicked up from my side, spins, lands on the felt right of the dial, rattles
//   and settles with the result face up. The result is drawn once with Math.random() and logged (COIN toss_result) before the
//   flight, so the animation only shows a decided result. Research/educational game, not gambling advice.
import * as THREE from 'three';
import { log } from './log.js';

export const COIN = { r: 0.05, t: 0.006, land: [0, 0, 0.0], from: [0.14, 1.02, 1.05] };   // land y = table top (set at build) · v1.17.0 bigger (r 3.4 → 5 cm), lands at the table centre (the dial moved to the life board)

function faceTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  const g = x.createRadialGradient(200, 180, 40, 256, 256, 256);
  g.addColorStop(0, '#e9c877'); g.addColorStop(0.6, '#b8893a'); g.addColorStop(1, '#6e4c18');
  x.fillStyle = g; x.beginPath(); x.arc(256, 256, 254, 0, Math.PI * 2); x.fill();
  // milled rim + inner ring
  x.strokeStyle = 'rgba(60,38,10,0.85)'; x.lineWidth = 14; x.beginPath(); x.arc(256, 256, 236, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = 'rgba(255,236,170,0.45)'; x.lineWidth = 4; x.beginPath(); x.arc(256, 256, 226, 0, Math.PI * 2); x.stroke();
  for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; x.strokeStyle = i % 2 ? 'rgba(70,45,12,0.7)' : 'rgba(250,225,150,0.5)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(256 + Math.cos(a) * 244, 256 + Math.sin(a) * 244); x.lineTo(256 + Math.cos(a) * 254, 256 + Math.sin(a) * 254); x.stroke(); }
  x.fillStyle = 'rgba(60,36,8,0.9)'; x.strokeStyle = 'rgba(255,235,170,0.55)'; x.lineWidth = 3;
  if (kind === 'heads') {   // the mask: an oval face, two slit eyes, a wide grin
    x.beginPath(); x.ellipse(256, 210, 92, 112, 0, 0, Math.PI * 2); x.lineWidth = 12; x.strokeStyle = 'rgba(60,36,8,0.9)'; x.stroke();
    x.beginPath(); x.ellipse(220, 190, 24, 11, -0.2, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(292, 190, 24, 11, 0.2, 0, Math.PI * 2); x.fill();
    x.lineWidth = 9; x.beginPath(); x.moveTo(196, 250); x.quadraticCurveTo(256, 300, 316, 250); x.stroke();
    for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(206 + i * 20, 256 + Math.sin(i / 5 * Math.PI) * 16); x.lineTo(206 + i * 20, 272 + Math.sin(i / 5 * Math.PI) * 18); x.lineWidth = 4; x.stroke(); }
  } else {   // tails: a ring of 12 pips around a thin circle
    x.lineWidth = 10; x.beginPath(); x.arc(256, 205, 84, 0, Math.PI * 2); x.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.beginPath(); x.arc(256 + Math.cos(a) * 118, 205 + Math.sin(a) * 118, 11, 0, Math.PI * 2); x.fill(); }
  }
  x.font = '900 120px "Noto Serif KR", "Nanum Myeongjo", serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 6; x.strokeStyle = 'rgba(255,236,170,0.5)'; x.strokeText(kind === 'heads' ? '앞' : '뒤', 256, 392); x.fillText(kind === 'heads' ? '앞' : '뒤', 256, 392);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** build the coin (hidden) in `scene`; `top` = the table top y. toss(face) → Promise; remove() hides it. */
export function makeCoin(scene, top, sfx = null) {
  const rim = new THREE.MeshStandardMaterial({ color: '#9c7330', metalness: 0.85, roughness: 0.38, emissive: '#2a1c08' });
  const mk = (kind) => { const t = faceTex(kind); return new THREE.MeshStandardMaterial({ map: t, metalness: 0.55, roughness: 0.45, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.35 }); };   // v1.17.0 a little self-lit: readable in the dim room
  // CylinderGeometry groups: 0 side, 1 top (+Y), 2 bottom (−Y) → +Y = heads, −Y = tails
  const geo = new THREE.CylinderGeometry(COIN.r, COIN.r, COIN.t, 48);
  const coin = new THREE.Mesh(geo, [rim, mk('heads'), mk('tails')]); coin.name = 'intro_coin'; coin.castShadow = true;
  const g = new THREE.Group(); g.name = 'intro_coin_root'; g.add(coin); g.visible = false; scene.add(g);
  const glow = new THREE.PointLight('#ffd9a0', 0.6, 0.9, 2); glow.position.set(0, 0.35, 0.15); g.add(glow);   // v1.17.0 a soft light that follows the coin
  const land = new THREE.Vector3(COIN.land[0], top + COIN.t / 2 + 0.001, COIN.land[2]), from = new THREE.Vector3(...COIN.from);
  log('BUILD', { step: 'coin', radius_m: COIN.r, faces: 'heads=mask+앞 / tails=pips+뒤 (canvas)', lands_at: land.toArray().map(v => +v.toFixed(3)).join(',') });
  let anim = null;
  const api = {
    get object() { return g; },
    /** result is decided before the flight; resolves when it rests */
    toss(face, at = null) {
      if (at) land.set(at.x, at.y + COIN.t / 2 + 0.001, at.z);   // v1.21.0
      return new Promise((res) => {
        g.visible = true; sfx?.play('coin_flip');
        const turns = 7 + Math.floor(Math.random() * 3), endX = face === 'heads' ? 0 : Math.PI;   // whole turns end flat on the wanted side
        anim = { t: 0, turns, endX, face, res, landed: false, spinY: Math.PI / 2 + (Math.random() - 0.5) * 0.24 };   // v1.21.0 rests with its letter upright from my side (cap uv up = +x → yaw π/2 turns it to −z, both faces; ±7° jitter) — was a random yaw (letter sideways in the zoom)
        log('COIN', { step: 'flight', face, turns, from: from.toArray().join(','), to: land.toArray().map(v => +v.toFixed(3)).join(',') });
      });
    },
    update(dt) {
      if (!anim) return;
      const a = anim; a.t += dt; const FL = 1.25, SET = 0.7;
      if (a.t < FL) {   // a parabola up 0.55 m above the start, spinning end over end
        const k = a.t / FL; g.position.lerpVectors(from, land, k); g.position.y += Math.sin(k * Math.PI) * 0.55;
        coin.rotation.set(a.endX + (1 - k) * a.turns * Math.PI * 2, a.spinY * k, 0);
      } else {
        if (!a.landed) { a.landed = true; sfx?.play('coin_land'); log('COIN', { step: 'landed', at: land.toArray().map(v => +v.toFixed(3)).join(',') }); }
        const k = Math.min(1, (a.t - FL) / SET), d = (1 - k) * (1 - k);
        g.position.copy(land); g.position.y += Math.abs(Math.sin(k * Math.PI * 3)) * 0.012 * d;   // small bounces
        coin.rotation.set(a.endX + Math.sin(k * Math.PI * 6) * 0.22 * d, a.spinY, Math.cos(k * Math.PI * 6) * 0.18 * d);   // rattle, settling flat
        if (k >= 1) { coin.rotation.set(a.endX, a.spinY, 0); anim = null; log('COIN', { step: 'rest', face_up: a.face }); a.res(a.face); }
      }
    },
    remove() { g.visible = false; anim = null; },
  };
  return api;
}
