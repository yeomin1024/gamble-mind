// VERSION: v1.17.0 — 2026-12-07 — life board: the middle band (setLifeGap — the shock dial stands there) is left dark, each half's
//   ECG + hearts drawn in its outer part, two thin lines bound the band
// v1.0.0 — 2026-12-06 — 블라인드 다이스: the left display is blank and shows both players' dice + sums only while
//   the result is being checked (user 2026-12-06 "왼쪽 전광판에는 결과 확인 동안에만 주사위 결과를 표시하면 돼")
// v0.8.0 — 2026-12-05 — live game values: card counts + lives come from the match (setState); lost lives are
//   dark outlines; stake display shows a lightning bolt instead of the heart (user: "전기충격 조절기 하트를 번개 표시로 수정")
// v0.5.1 — 2026-12-05 — screens draw a panel image underneath (screen_led_panel / crt_screen_glass) once it exists
// v0.3.0 — live canvas content: two flush side displays + shared stake display
// Left (stock):  top half opponent RED, bottom half player GREEN — rock/paper/scissors counts.
// Right (life):  top half opponent RED, bottom half player GREEN — scrolling ECG + hearts.
// Values come from data/game_contract.json (stock_per_choice, life_per_side); no gameplay yet.
import * as THREE from 'three';

const W = 256, H = 1334; // matches the .33 × 1.72 m screen quad
const RED = '#db2d20', GREEN = '#67c33b';

function tinted(img, color, size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0, size, size);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color; x.fillRect(0, 0, size, size);
  return c;
}

// ECG sample: flat line with P, QRS spike and T wave, phase 0..1
function ecg(p) {
  const g = (c, w, a) => a * Math.exp(-((p - c) ** 2) / (2 * w * w));
  return g(0.18, 0.025, 0.12) - g(0.29, 0.008, 0.18) + g(0.31, 0.01, 1.0) - g(0.335, 0.01, 0.35) + g(0.52, 0.045, 0.25);
}

export function makeScreens(icons, contract) {
  const stockN = contract?.confirmed?.stock_per_choice ?? 3;
  let lifeN = contract?.confirmed?.life_per_side ?? 5;
  // live values (play.js → setState): [opponent, player]
  let stockV = [[stockN, stockN, stockN], [stockN, stockN, stockN]], lifeV = [lifeN, lifeN], hit = [0, 0];
  let lifeGap = 0;   // v1.17.0 share of the life board's length under the shock dial (setLifeGap)
  let mode = 'rps', diceV = null;   // 블라인드 다이스: [[opp a,b],[player a,b]] while the result is shown, else null
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const stock = mk(), life = mk();
  const ts = new THREE.CanvasTexture(stock), tl = new THREE.CanvasTexture(life);
  for (const t of [ts, tl]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; }

  const ic = {};
  for (const side of [['opp', RED], ['ply', GREEN]]) {
    for (const k of ['rock', 'paper', 'scissors', 'heart']) {
      if (icons[k]) ic[side[0] + k] = tinted(icons[k], side[1], k === 'heart' ? 40 : 96);
    }
  }

  let bg = null;   // pattern from screen_led_panel.jpg (tiled 4 × across the 256 px width)
  function frame(x, glow) {
    x.fillStyle = '#020503'; x.fillRect(0, 0, W, H);
    if (bg) { x.save(); x.fillStyle = bg; x.globalAlpha = 0.9; x.fillRect(0, 0, W, H); x.restore(); }
    const g = x.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, H * 0.6);
    g.addColorStop(0, `rgba(30,40,30,${0.25 * glow})`); g.addColorStop(1, 'rgba(0,0,0,0.6)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  function scan(x, t) {
    x.fillStyle = 'rgba(0,0,0,0.28)';
    for (let y = (t * 30) % 4; y < H; y += 4) x.fillRect(0, y, W, 1.5);
    const band = ((t * 0.12) % 1) * H;
    x.fillStyle = 'rgba(255,255,255,0.03)'; x.fillRect(0, band, W, 60);
  }
  function divider(x) {
    x.strokeStyle = 'rgba(103,195,59,0.55)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(18, H / 2); x.lineTo(W - 18, H / 2); x.stroke();
  }

  // one die face: rounded square outline + pips, in the side colour
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  function dieFace(x, cx, cy, n, col, sz) {
    const h = sz / 2;
    x.strokeStyle = col; x.lineWidth = 6;
    x.beginPath(); x.roundRect(cx - h, cy - h, sz, sz, 14); x.stroke();
    x.fillStyle = col; for (const [px, py] of PIPS[n] || []) { x.beginPath(); x.arc(cx + px * sz * 0.27, cy + py * sz * 0.27, n === 1 ? sz * 0.13 : sz * 0.09, 0, Math.PI * 2); x.fill(); }
  }
  // tall screen (256 × 1334): per half = two dice side by side, the sum under them, whose dice under that
  function drawDice(x, glow) {
    if (!diceV) return;   // blank between results
    const half = H / 2;
    [[RED, 0], [GREEN, half]].forEach(([col, y0], who) => {
      const [a, b] = diceV[who];
      x.shadowColor = col; x.shadowBlur = 14 * glow;
      dieFace(x, 70, y0 + half * 0.27, a, col, 96); dieFace(x, 186, y0 + half * 0.27, b, col, 96);
      x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = 'italic 900 150px "Arial Black", Impact, sans-serif'; x.fillText(String(a + b), W / 2, y0 + half * 0.58);
      x.font = '700 40px sans-serif'; x.fillText(who === 0 ? '상대' : '나', W / 2, y0 + half * 0.84);
    });
    x.shadowBlur = 0;
  }
  function drawStock(t, glow) {
    const x = stock.getContext('2d');
    frame(x, glow);
    if (mode === 'dice') { drawDice(x, glow); divider(x); scan(x, t); ts.needsUpdate = true; return; }
    const half = H / 2;
    [['opp', RED, 0], ['ply', GREEN, half]].forEach(([s, col, y0], who) => {
      ['rock', 'paper', 'scissors'].forEach((k, i) => {
        const n = stockV[who][i];
        const cy = y0 + half * (0.2 + i * 0.3);
        x.shadowColor = col; x.shadowBlur = 14 * glow;
        x.globalAlpha = n > 0 ? 1 : 0.28;
        if (ic[s + k]) x.drawImage(ic[s + k], 26, cy - 48, 96, 96);
        x.fillStyle = col;
        x.font = 'italic 900 104px "Arial Black", Impact, sans-serif';
        x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(String(n), 186, cy + 4);
        x.globalAlpha = 1;
      });
    });
    x.shadowBlur = 0;
    divider(x); scan(x, t);
    ts.needsUpdate = true;
  }

  function drawLife(t, glow) {
    const x = life.getContext('2d');
    frame(x, glow);
    // v1.17.0 the shock dial stands on the middle of this board: each half is drawn in its outer part, the middle band is left dark
    const half = H * (1 - lifeGap) / 2;
    [['opp', RED, 0, 1.05], ['ply', GREEN, H - half, 1.25]].forEach(([s, col, y0, rate], who) => {
      rate *= 1 + 0.5 * (lifeN - lifeV[who]) / lifeN;   // fewer lives → faster pulse
      const shock = Math.max(0, hit[who] - t);          // a just-lost life: the trace spikes for 1.2 s
      const base = y0 + half * 0.42, amp = Math.min(120, half * 0.3);
      x.strokeStyle = col; x.lineWidth = 4; x.shadowColor = col; x.shadowBlur = 16 * glow;
      x.beginPath();
      for (let px = 14; px <= W - 14; px += 2) {
        const p = (((px / W) * 1.6 - t * rate) % 1 + 1) % 1;
        const y = base - ecg(p) * amp - (shock > 0 ? (Math.sin(px * 0.9 + t * 60) * 60 * shock) : 0);
        px === 14 ? x.moveTo(px, y) : x.lineTo(px, y);
      }
      x.stroke();
      // writing head glow
      const head = ((t * rate) % 1);
      x.fillStyle = col; x.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6);
      x.fillRect(W - 18, base - 3, 6, 6); x.globalAlpha = 1;
      for (let i = 0; i < lifeN; i++) {
        const hx = 18 + i * ((W - 36) / lifeN) + 3, hy = y0 + half * 0.72;
        x.globalAlpha = i < lifeV[who] ? 1 : 0.16;
        if (ic[s + 'heart']) x.drawImage(ic[s + 'heart'], hx, hy, 40, 40);
        x.globalAlpha = 1;
      }
      x.shadowBlur = 0;
      void head;
    });
    if (lifeGap > 0) { x.strokeStyle = 'rgba(103,195,59,0.55)'; x.lineWidth = 3; for (const y of [half, H - half]) { x.beginPath(); x.moveTo(18, y); x.lineTo(W - 18, y); x.stroke(); } }
    else divider(x);
    scan(x, t);
    tl.needsUpdate = true;
  }

  let last = -1;
  return {
    stockTexture: ts, lifeTexture: tl,
    setLifeGap(f) { lifeGap = Math.max(0, Math.min(0.5, +f || 0)); last = -1; },
    get hasImage() { return !!bg; },
    setBackground(img) {
      if (!img) return false;
      const p = stock.getContext('2d').createPattern(img, 'repeat');
      p.setTransform(new DOMMatrix().scale(64 / img.width));   // one tile = 64 px of the 256 px screen
      bg = p; last = -1; return true;
    },
    // Redraw at ~15 fps; the CRT does not need display-rate updates.
    update(t, glow = 1) {
      if (t - last < 1 / 15) return;
      last = t;
      drawStock(t, glow); drawLife(t, glow);
    },
    counts: { stock: stockN, life: lifeN },
    // stock = [[opp rock,paper,scissors],[player …]], life = [opp, player], max lives; lostAt = [opp, player] time a life was lost
    setState({ stock, life, max, lostAt, mode: md, dice }) {
      if (md) mode = md;
      if (dice !== undefined) diceV = dice ? dice.map(a => a.slice()) : null;
      if (stock) stockV = stock.map(a => a.slice());
      if (life) lifeV = life.slice();
      if (max) lifeN = max;
      if (lostAt) hit = lostAt.map((v, i) => v || hit[i]);
      last = -1;
    },
  };
}

// Static/noise screen for the wall security CRT.
export function makeStatic() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 96;
  const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const img = x.createImageData(128, 96);
  const noise = document.createElement('canvas'); noise.width = 128; noise.height = 96;
  let last = -1, glass = null;
  return {
    texture: tex,
    get hasImage() { return !!glass; },
    setBackground(im) { glass = im || null; return !!glass; },   // crt_screen_glass.jpg under the noise
    update(t) {
      if (t - last < 1 / 12) return;
      last = t;
      const roll = (t * 40) % 96;
      for (let i = 0; i < img.data.length; i += 4) {
        const row = (i / 4 / 128) | 0;
        const band = Math.abs(row - roll) < 6 ? 40 : 0;
        const v = Math.random() * 120 + 30 + band;
        img.data[i] = v * 0.85; img.data[i + 1] = v * 0.9; img.data[i + 2] = v; img.data[i + 3] = 255;
      }
      if (glass) {
        noise.getContext('2d').putImageData(img, 0, 0);
        x.globalAlpha = 1; x.drawImage(glass, 0, 0, 128, 96);
        x.globalAlpha = 0.55; x.drawImage(noise, 0, 0); x.globalAlpha = 1;
      } else x.putImageData(img, 0, 0);
      tex.needsUpdate = true;
    },
  };
}

// Shared stake display (assets/ui/stake_control.svg, 244×198): one lightning bolt + one number, nothing else.
// v0.8.0: the number is the shock dial — lives the loser of the round loses (1–5, rules.js). Drawn only when the
// value changes (no per-frame redraw).
export function makeStakeDisplay() {
  const c = document.createElement('canvas');
  c.width = 488; c.height = 396; // 2× the SVG for crisp digits
  const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  // lightning bolt in the old heart's box (28–104 × 53–147)
  const bolt = new Path2D('M78 50 L36 108 L62 108 L50 150 L98 84 L70 84 L86 50 Z');
  let value = 1, panel = null;
  function draw(glow = 1) {
    x.setTransform(2, 0, 0, 2, 0, 0);
    x.fillStyle = '#120e0a'; x.fillRect(0, 0, 244, 198);
    if (panel) { x.globalAlpha = 0.85; x.drawImage(panel, 0, 0, 244, 244 * panel.height / panel.width); x.globalAlpha = 1; }
    x.strokeStyle = '#bc9f71'; x.lineWidth = 4;
    x.beginPath(); x.roundRect(2, 2, 240, 194, 11); x.stroke();
    x.shadowColor = '#f58458'; x.shadowBlur = 10 * glow;
    x.fillStyle = '#ffd25a'; x.shadowColor = '#ffb020'; x.fill(bolt);
    x.lineWidth = 3; x.strokeStyle = '#7a3c10'; x.stroke(bolt);
    x.shadowColor = '#ffca86';
    x.fillStyle = '#ffca86';
    x.font = '700 118px "Arial Black", Impact, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(String(value), 166, 104);
    x.shadowBlur = 0;
    tex.needsUpdate = true;
  }
  draw();
  return {
    texture: tex,
    get value() { return value; },
    get hasImage() { return !!panel; },
    setBackground(im) { panel = im || null; draw(); return !!panel; },   // screen_led_panel.jpg, same panel as the side displays
    set(v) { value = Math.max(1, Math.min(5, Math.round(v))); draw(); return value; },
  };
}
