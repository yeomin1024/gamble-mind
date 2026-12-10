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

export const COIN_FACES = {
  heads: 'assets/textures/coin_obverse.webp',
  tails: 'assets/textures/coin_reverse.webp',
};

function reededRim() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#68523b';
  ctx.fillRect(0, 0, 512, 32);
  for (let x = 0; x < 512; x += 4) {
    ctx.fillStyle = '#352a1f';
    ctx.fillRect(x, 3, 1, 26);
    ctx.fillStyle = '#9f815b';
    ctx.fillRect(x + 1, 3, 1, 26);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.00025, metalness: 0.65, roughness: 0.54 });
}

/** build the coin (hidden) in `scene`; `top` = the table top y. toss(face) → Promise; remove() hides it. */
export function makeCoin(scene, top, sfx) {
  const rim = reededRim();
  const loader = new THREE.TextureLoader();
  const mk = kind => {
    const texture = loader.load(COIN_FACES[kind]);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return new THREE.MeshStandardMaterial({
      map: texture, metalness: 0.25, roughness: 0.64, bumpMap: texture, bumpScale: 0.00028,
      emissive: '#c6a477', emissiveMap: texture, emissiveIntensity: 0.22,
    });
  };
  // CylinderGeometry groups: 0 side, 1 top (+Y), 2 bottom (−Y) → +Y = heads, −Y = tails
  const geo = new THREE.CylinderGeometry(COIN.r, COIN.r, COIN.t, 96);
  const coin = new THREE.Mesh(geo, [rim, mk('heads'), mk('tails')]); coin.name = 'intro_coin'; coin.castShadow = true;
  const g = new THREE.Group(); g.name = 'intro_coin_root'; g.add(coin); g.visible = false; scene.add(g);
  const glow = new THREE.PointLight('#ffd9a0', 0.6, 0.9, 2); glow.position.set(0, 0.35, 0.15); g.add(glow);   // v1.17.0 a soft light that follows the coin
  const land = new THREE.Vector3(COIN.land[0], top + COIN.t / 2 + 0.001, COIN.land[2]), from = new THREE.Vector3(...COIN.from);
  log('BUILD', { step: 'coin', radius_m: COIN.r, faces: 'aged bronze portrait / laurel texture images', lands_at: land.toArray().map(v => +v.toFixed(3)).join(',') });
  let anim = null;
  const api = {
    get object() { return g; },
    /** result is decided before the flight; resolves when it rests */
    toss(face, at = null) {
      if (at) land.set(at.x, at.y + COIN.t / 2 + 0.001, at.z);   // v1.21.0
      return new Promise((res) => {
        g.visible = true;
        sfx?.play('coin_flip');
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
