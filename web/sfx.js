// VERSION: v1.22.0 — 2026-12-08 — (user "소리는 좀 작게해") TV crackle 0.16 → 0.06 (noise fallback 0.06 → 0.025)
// v1.21.0 — 2026-12-08 — tv_static: a quiet crackle burst for the wall TV (the static recording high-passed, or noise); logged DEBUG
// v1.16.0 — 2026-12-07 — (user "효과음 실제 녹음처럼 더 리얼하게 바꿔 방 분위기에 맞춰서") real recordings where a CC0 one fits
//   (assets/sfx/*.mp3, 30 files, 280 KB — SFX Kit by Wyzowl, CC0, taken from the npm package @fastmotion/sfx 0.5.0: card, wood,
//   glass, lock/latch, ratchet, switch, slider, coin, alarm bell, electrical interference, static, scan …) layered with code
//   synthesis for what no recording covers (screams, hinge creak, flame, liquid stream, arc crackle) · every sound now goes through
//   one concrete-room reverb (ConvolverNode, impulse response made in code: early reflections + 1.1 s decay that loses highs
//   first) so all sounds sit in the same small bunker · a sound whose file has not loaded yet falls back to synthesis only ·
//   + coin_flip, coin_land, handle (door handle) · steps on concrete (heel + toe + scuff from recordings)
// v1.15.0 — 2026-12-07 — new: sound effects made in code with WebAudio (user "아래 효과음 다 추가해봐 할 수 있는것만 — 문 여는
//   소리, 카드 만지는 소리, 결과 확인 소리, 다이얼 돌리는 소리, 남자 비명소리(상대, 나), 술 따르는 소리, 나무판에 물건 놓는 소리, 라이터 소리,
//   물건 꺼내는 소리, 전기충격 소리, 경보기 소리, 리모컨 소리, 정전되기전 합선기 소리, 탐지기 소리, 테이저건 소리")
// The audio context starts on the first click / key (browsers block sound before a gesture). play(name, opts) → a handle with
// stop() (the alarm loops). [소리] button: on / off (gm_sound). Research/educational game, not gambling or financial advice.
export const SFX_NAMES = ['door', 'handle', 'step', 'sit', 'card', 'result', 'dial', 'scream_op', 'scream_me', 'pour', 'wood', 'lighter',
  'pickup', 'shock', 'alarm', 'remote', 'short', 'detector', 'detector_hit', 'taser', 'coin_flip', 'coin_land'];
// recordings (CC0) — file name = id; see assets/sfx/README.md
export const SFX_FILES = ['foley-card-touch', 'foley-card-slide', 'foley-wood-touch', 'foley-wood-slide', 'foley-glass-touch', 'foley-plastic-touch',
  'foley-paper-slide', 'impact-light-hard', 'impact-light-soft', 'impact-light-firm', 'impact-medium-firm', 'impact-heavy-soft', 'impact-deep-firm',
  'appear-flip-slow', 'mechanical-ratchet-light', 'mechanical-lock-heavy', 'mechanical-latch-heavy', 'mechanical-latch-light', 'mechanical-switch-heavy',
  'mechanical-slider-heavy', 'click-button-firm', 'props-drip', 'time-alarm', 'digital-interference', 'digital-power-down', 'digital-static',
  'digital-scan-clear', 'digital-glitch-clear', 'money-coin-drop', 'money-coin-spin'];

export function makeSfx(log, { base = 'assets/sfx/' } = {}) {
  let ctx = null, master = null, room = null, noiseBuf = null, on = true, played = 0, loaded = 0, failed = 0;
  const buf = new Map();
  try { on = localStorage.getItem('gm_sound') !== '0'; } catch (_) { /* ignore */ }
  // a small concrete room: a few early reflections, then a dense tail (≈ 1.1 s to −60 dB) that loses its highs first
  const makeRoomIR = () => {
    const sr = ctx.sampleRate, len = Math.floor(sr * 1.3), ir = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch); let lp = 0;
      for (const [ms, a] of [[6, 0.55], [11, 0.42], [17, 0.36], [23, 0.3], [31, 0.24], [43, 0.18]]) d[Math.floor(sr * (ms + ch * 1.7) / 1000)] += a * (Math.random() < 0.5 ? -1 : 1);
      for (let i = Math.floor(sr * 0.02); i < len; i++) { const t = i / sr, k = Math.min(0.97, 0.25 + t * 0.9); lp = lp * k + (Math.random() * 2 - 1) * (1 - k); d[i] += lp * 2.2 * Math.exp(-6.3 * t / 1.1); }
    }
    return ir;
  };
  const summary = () => { if (loaded + failed === SFX_FILES.length) log('SFX', { step: 'recordings', loaded, failed, files: SFX_FILES.length, license: 'CC0 (SFX Kit by Wyzowl)' }, failed ? 'WARNING' : 'INFO'); };
  const loadAll = () => {
    for (const id of SFX_FILES) fetch(base + id + '.mp3').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(a => ctx.decodeAudioData(a)).then(b => { buf.set(id, b); loaded++; summary(); })
      .catch(e => { failed++; log('SFX', { step: 'recording_failed', id, error: e.message, next: 'synthesis only for it' }, 'WARNING'); summary(); });
  };
  const ensure = () => {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return !!ctx; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { log('SFX', { step: 'init', result: 'no WebAudio', next: 'silent' }, 'WARNING'); return false; }
    try { ctx = new AC(); } catch (e) { log('SFX', { step: 'init', error: e.message, next: 'silent' }, 'WARNING'); return false; }
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    const vol = ctx.createGain(); vol.gain.value = 0.85; comp.connect(vol); vol.connect(ctx.destination);
    master = ctx.createGain(); master.connect(comp);                       // dry
    const conv = ctx.createConvolver(); conv.buffer = makeRoomIR(); const wet = ctx.createGain(); wet.gain.value = 0.34;
    const wlp = ctx.createBiquadFilter(); wlp.type = 'lowpass'; wlp.frequency.value = 5200; master.connect(conv); conv.connect(wlp); wlp.connect(wet); wet.connect(comp);
    room = { conv, wet };
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    log('SFX', { step: 'init', sample_rate: ctx.sampleRate, state: ctx.state, sounds: SFX_NAMES.length, recordings: SFX_FILES.length, room: 'concrete 1.1 s, wet 0.34' });
    loadAll();
    return true;
  };
  const gesture = () => { if (on) ensure(); };
  addEventListener('pointerdown', gesture, { capture: true }); addEventListener('keydown', gesture, { capture: true });
  // ---- building blocks (t = start time in ctx seconds) ----
  const env = (g, t, a, peak, d, end = 0.0001) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(end, t + a + d); };
  const gain = (v = 1, to = master) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const noise = (t, dur, to, { type = 'bandpass', f = 1000, q = 1, f2 = null } = {}) => {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); s.connect(fl); fl.connect(to); s.start(t, Math.random()); s.stop(t + dur + 0.05); return { s, fl };
  };
  const osc = (t, dur, to, { type = 'sine', f = 440, f2 = null, curve = 'exp' } = {}) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) curve === 'lin' ? o.frequency.linearRampToValueAtTime(f2, t + dur) : o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    o.connect(to); o.start(t); o.stop(t + dur + 0.05); return o;
  };
  const click = (t, v = 0.5, f = 2500, d = 0.025) => { const g = gain(1); env(g, t, 0.001, v, d); noise(t, d + 0.02, g, { type: 'bandpass', f, q: 2 }); };
  const knock = (t, v = 0.6, f = 170, d = 0.18) => { const g = gain(1); env(g, t, 0.002, v, d); osc(t, d, g, { f, f2: f * 0.6 }); click(t, v * 0.6, 1800, 0.02); };
  const shaper = (amt) => { const ws = ctx.createWaveShaper(), n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / n * 2 - 1; c[i] = (1 + amt) * x / (1 + amt * Math.abs(x)); } ws.curve = c; return ws; };

  // a recording: smp(id, t, { v, rate, off, dur, to, hp, lp, loop }) → the source (null if not loaded yet)
  const smp = (id, t, { v = 1, rate = 1, off = 0, dur = null, to = master, hp = 0, lp = 0, loop = false } = {}) => {
    const b = buf.get(id); if (!b) return null;
    const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; s.loop = loop;
    let node = s; for (const [type, f] of [['highpass', hp], ['lowpass', lp]]) if (f) { const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; node.connect(fl); node = fl; }
    const g = ctx.createGain(); g.gain.value = v; node.connect(g); g.connect(to);
    if (dur) { g.gain.setValueAtTime(v, t + Math.max(0, dur - 0.04)); g.gain.linearRampToValueAtTime(0, t + dur); }
    s.start(t, off); if (dur) s.stop(t + dur + 0.02); return s;
  };
  const pick = (...ids) => ids[Math.floor(Math.random() * ids.length)];
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---- the sounds (recording first where one fits; synthesis for the rest; all through the room) ----
  const S = {
    handle(t) {   // the steel door's handle pressed down, the bolt drawn (recordings), a dull knock of the heavy leaf
      smp('mechanical-lock-heavy', t, { v: 0.9, rate: 0.82 }) || click(t, 0.5, 1600, 0.05);
      smp('mechanical-latch-heavy', t + 0.38, { v: 0.85, rate: 0.75 }) || knock(t + 0.38, 0.5, 120, 0.2);
    },
    door(t) {   // the leaf swings in: a long rusty stick-slip hinge creak, then it bumps the wall stop
      const g = gain(1); env(g, t + 0.05, 0.2, 0.26, 1.6);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 820; bp.Q.value = 7; bp.connect(g);
      const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.value = 1650; bp2.Q.value = 9; const g2 = ctx.createGain(); g2.gain.value = 0.5; bp2.connect(g2); g2.connect(g);
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(34, t + 0.05);
      for (let i = 0; i < 30; i++) o.frequency.linearRampToValueAtTime(26 + Math.random() * 40 + Math.sin(i * 0.7) * 10, t + 0.05 + i * 0.055);   // stick-slip: uneven pulse rate
      o.connect(bp); o.connect(bp2); o.start(t + 0.05); o.stop(t + 1.8);
      noise(t + 0.05, 1.6, g, { type: 'bandpass', f: 1200, q: 5, f2: 640 });
      smp('foley-wood-slide', t + 0.2, { v: 0.35, rate: 0.5, lp: 1800 });   // the heavy leaf dragging
      smp('impact-deep-firm', t + 1.65, { v: 0.55, rate: 0.85, lp: 2500 }) || knock(t + 1.65, 0.35, 90, 0.4);
    },
    step(t) {   // a shoe on concrete: heel, toe, a little grit
      const r = rnd(0.5, 0.62);
      if (!smp('impact-light-hard', t, { v: rnd(0.35, 0.5), rate: r, lp: 3500 })) { const g = gain(1); env(g, t, 0.004, 0.32, 0.12); noise(t, 0.15, g, { type: 'lowpass', f: 420, q: 0.7 }); knock(t, 0.18, 85, 0.1); return; }
      smp('impact-light-soft', t + rnd(0.07, 0.1), { v: 0.4, rate: rnd(0.75, 0.9) });
      smp('foley-paper-slide', t + 0.03, { v: 0.12, rate: rnd(1.2, 1.5), off: rnd(0, 0.2), dur: 0.12, hp: 1200 });
    },
    sit(t) {   // the chair dragged, the wood creaks, my weight lands
      smp('foley-wood-slide', t, { v: 0.6, rate: 0.62 });
      const g = gain(1); env(g, t + 0.25, 0.05, 0.16, 0.45); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 640; bp.Q.value = 8; bp.connect(g);
      osc(t + 0.25, 0.5, bp, { type: 'sawtooth', f: 90, f2: 70 });
      smp('impact-heavy-soft', t + 0.35, { v: 0.8, rate: 0.85 }) || knock(t + 0.35, 0.6, 75, 0.35);
    },
    card(t) { smp(pick('foley-card-touch', 'foley-card-slide'), t, { v: 0.8, rate: rnd(0.92, 1.08) }) || (() => { const g = gain(1); env(g, t, 0.01, 0.35, 0.12); noise(t, 0.16, g, { type: 'highpass', f: 2500, q: 0.7, f2: 5000 }); })(); },
    result(t) {   // the card turned over (recording), a knock on the felt, a low dissonant swell under it
      smp('appear-flip-slow', t, { v: 0.9 }); smp('impact-medium-firm', t + 0.38, { v: 0.7, rate: 0.8 }) || knock(t + 0.38, 0.8, 55, 1);
      const g = gain(1); env(g, t + 0.35, 0.08, 0.12, 1.6);
      for (const f of [55, 58.3, 82.4, 116.5]) osc(t + 0.35, 1.7, g, { type: 'sawtooth', f, f2: f * 0.985 });
    },
    dial(t, o = {}) { const n = o.steps || 3; for (let i = 0; i < n; i++) smp('mechanical-ratchet-light', t + i * 0.16, { v: 0.75, rate: rnd(0.8, 0.9), dur: 0.16 }) || click(t + i * 0.07, 0.45, 2300, 0.018); },
    scream_op(t, o = {}) { scream(t, { f0: 160, dur: o.dur || 1.5, vowel: [[760, 1250, 2600], [620, 1050, 2500]], muffle: 0, gain: 0.5 }); },
    scream_me(t, o = {}) { scream(t, { f0: 140, dur: o.dur || 1.6, vowel: [[700, 1200, 2500], [500, 900, 2400]], muffle: 1, gain: 0.55 }); },
    pour(t, o = {}) {   // the bottle neck taps the glass (recording), a liquid stream whose pitch rises as the glass fills, small plinks
      const dur = o.dur || 1.6; smp('foley-glass-touch', t, { v: 0.45, rate: 1.1 });
      const g = gain(1); env(g, t + 0.1, 0.12, 0.22, dur);
      noise(t + 0.1, dur, g, { type: 'bandpass', f: 600, q: 3, f2: 1600 }); noise(t + 0.1, dur, g, { type: 'lowpass', f: 300, q: 0.7 });
      for (let k = 0; k < dur * 6; k++) smp('props-drip', t + 0.15 + k / 6 + Math.random() * 0.05, { v: 0.25, rate: rnd(1.6, 2.4) + k * 0.08, off: rnd(0, 0.9), dur: 0.12 });
    },
    wood(t) { smp(pick('impact-light-firm', 'foley-wood-touch'), t, { v: 0.85, rate: rnd(0.9, 1.05) }) || knock(t, 0.55, 210, 0.14); },
    lighter(t) {   // the lid flicks open (recording), the flint wheel scrapes, the flame catches
      smp('mechanical-latch-light', t, { v: 0.7, rate: 1.25 }) || click(t, 0.4, 3000, 0.02);
      smp('mechanical-ratchet-light', t + 0.16, { v: 0.45, rate: 1.9, dur: 0.12, hp: 2500 }) || (() => { const g = gain(1); env(g, t + 0.16, 0.005, 0.35, 0.1); noise(t + 0.16, 0.12, g, { type: 'highpass', f: 3500 }); })();
      const f = gain(1); env(f, t + 0.28, 0.06, 0.22, 0.7); noise(t + 0.28, 0.8, f, { type: 'lowpass', f: 420, q: 0.8, f2: 260 });
    },
    pickup(t) { smp('foley-wood-slide', t, { v: 0.45, rate: rnd(1.1, 1.3), dur: 0.22 }) || noise(t, 0.2, (() => { const g = gain(1); env(g, t, 0.01, 0.22, 0.2); return g; })(), { type: 'bandpass', f: 1500, q: 0.8 }); smp('foley-plastic-touch', t + 0.05, { v: 0.4, rate: 0.8 }); },
    shock(t, o = {}) {   // recorded electrical interference (looped for the length) over a mains hum with arcs, louder for more damage
      const dur = o.dur || 1.2, pw = o.power || 1;
      const ig = gain(1); env(ig, t, 0.01, 0.8 + 0.1 * pw, dur, 0.001); smp('digital-interference', t, { v: 1, rate: 0.9, loop: true, dur: dur + 0.1, to: ig });
      const g = gain(1); env(g, t, 0.01, 0.22 + 0.04 * pw, dur, 0.001); const ws = shaper(18); ws.connect(g); for (const f of [60, 120, 180]) osc(t, dur, ws, { type: 'square', f });
      for (let k = 0; k < dur * 14; k++) click(t + Math.random() * dur, 0.25 + Math.random() * 0.35, 1500 + Math.random() * 4000, 0.01 + Math.random() * 0.03);
    },
    alarm(t) {   // a bell alarm hammering in the bunker (recording, looped) — synth siren if the file is missing
      const g = gain(0); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.6, t + 0.05);
      let src = smp('time-alarm', t, { v: 1, loop: true, to: g });
      if (!src) { src = ctx.createOscillator(); src.type = 'square'; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; src.connect(lp); lp.connect(g); g.gain.setValueAtTime(0.16, t + 0.05);
        for (let i = 0; i < 60; i++) src.frequency.setValueAtTime(i % 2 ? 660 : 880, t + i * 0.45); src.start(t); }
      src.stop(t + 30);
      return { stop: () => { try { const n = ctx.currentTime; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.exponentialRampToValueAtTime(0.0001, n + 0.15); src.stop(n + 0.2); } catch (_) { /* already stopped */ } } };
    },
    remote(t) { smp('click-button-firm', t, { v: 0.9 }) || click(t, 0.4, 2600, 0.015); smp('mechanical-switch-heavy', t + 0.12, { v: 0.6, rate: 0.8 }); smp('mechanical-slider-heavy', t + 0.35, { v: 0.5, rate: 0.7, lp: 2500 }); },
    short(t) {   // before the lights go out: an arcing buzz (recording) that grows, sparks, then the power dies (recording)
      const ig = gain(1); env(ig, t, 0.15, 0.9, 1.0, 0.05); smp('digital-interference', t, { v: 1, rate: 0.8, loop: true, dur: 1.1, to: ig });
      const g = gain(1); env(g, t, 0.05, 0.2, 1.0, 0.05); const ws = shaper(25); ws.connect(g); osc(t, 1.1, ws, { type: 'sawtooth', f: 50, f2: 140 });
      for (let k = 0; k < 12; k++) click(t + 0.2 + Math.random() * 0.85, 0.45, 2000 + Math.random() * 3000, 0.02);
      smp('digital-power-down', t + 1.0, { v: 0.9, rate: 0.75 }) || knock(t + 1.1, 0.9, 60, 0.4);
    },
    detector(t) { smp('digital-scan-clear', t, { v: 0.55, rate: 0.9, lp: 4000 }) || (() => { for (let k = 0; k < 4; k++) { const tt = t + k * 0.22, g = gain(1); env(g, tt, 0.003, 0.15, 0.06); osc(tt, 0.08, g, { f: 1300 + k * 120 }); } })(); },
    detector_hit(t, o = {}) {
      const hit = o.hit !== false;
      if (hit) { smp('digital-glitch-clear', t, { v: 0.7 }); for (let k = 0; k < 5; k++) { const h = gain(1); env(h, t + 0.1 + k * 0.13, 0.003, 0.14, 0.06); osc(t + 0.1 + k * 0.13, 0.08, h, { type: 'square', f: 1650 }); } }
      else { const g = gain(1); env(g, t, 0.01, 0.18, 0.4); osc(t, 0.45, g, { type: 'sine', f: 520, f2: 380 }); }
    },
    tv_static(t, o) {   // v1.21.0 the wall TV's crackle burst (quiet): the static recording, or filtered noise
      const d = Math.max(0.12, o.dur || 0.3);
      if (!smp('digital-static', t, { v: 0.06, rate: rnd(0.9, 1.25), off: rnd(0, 0.4), dur: d, hp: 900 })) { const g = gain(1); env(g, t, 0.01, 0.025, d); noise(t, d + 0.02, g, { type: 'bandpass', f: 3000, q: 0.6 }); }
    },
    taser(t) {   // static burst (recording) + a fast clicking arc
      smp('digital-static', t, { v: 0.7, rate: 1.2, dur: 0.85 });
      const g = gain(1); env(g, t, 0.005, 0.28, 0.85, 0.01); const ws = shaper(30); ws.connect(g); osc(t, 0.9, ws, { type: 'square', f: 38 });
      for (let k = 0; k < 40; k++) click(t + k * 0.022, 0.3, 3500 + Math.random() * 2500, 0.008);
    },
    coin_flip(t) {   // a thumb flicks the coin: a snap and a bright metal ring
      click(t, 0.5, 2800, 0.015);
      for (const [f, d, v] of [[3150, 0.9, 0.12], [5230, 0.6, 0.07], [7400, 0.4, 0.04]]) { const g = gain(1); env(g, t + 0.01, 0.002, v, d); osc(t + 0.01, d, g, { f }); }
    },
    coin_land(t) { smp('money-coin-drop', t, { v: 0.9 }) || knock(t, 0.4, 900, 0.3); smp('money-coin-spin', t + 0.35, { v: 0.45, off: 1.2 }); },
  };
  // formant scream: glottal-like source (saw + pulse), pitch shoots up, holds with vibrato and jitter, breaks down; 3 formants
  function scream(t, { f0, dur, vowel, muffle, gain: G }) {
    const out = gain(1); env(out, t, 0.06, G, dur, 0.001);
    let dest = out; if (muffle) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; lp.connect(out); dest = lp; }   // my own cry: heard from inside
    const ws = shaper(4); const pre = ctx.createGain(); pre.gain.value = 0.6;
    // v1.16.0 vocal roughness: the source is amplitude-shaken by 30–70 Hz noise (a strained, rasping throat)
    const rough = ctx.createGain(); rough.gain.value = 0.75; pre.connect(rough); rough.connect(ws);
    const rn = ctx.createBufferSource(); rn.buffer = noiseBuf; rn.loop = true; const rf = ctx.createBiquadFilter(); rf.type = 'bandpass'; rf.frequency.value = 45; rf.Q.value = 0.8;
    const rg = ctx.createGain(); rg.gain.value = 0.9; rn.connect(rf); rf.connect(rg); rg.connect(rough.gain); rn.start(t); rn.stop(t + dur + 0.1);
    // a sharp gasp before the cry
    noise(t - 0.02, 0.18, (() => { const h = gain(1, dest); env(h, t - 0.02, 0.1, 0.1, 0.06); return h; })(), { type: 'bandpass', f: 2400, q: 1.5, f2: 1200 });
    const bands = vowel[0].map((f, i) => { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(f, t); bp.frequency.linearRampToValueAtTime(vowel[1][i], t + dur); bp.Q.value = [6, 8, 10][i];
      const gg = ctx.createGain(); gg.gain.value = [1, 0.7, 0.35][i]; ws.connect(bp); bp.connect(gg); gg.connect(dest); return bp; });
    const src = ctx.createOscillator(); src.type = 'sawtooth'; const sq = ctx.createOscillator(); sq.type = 'square';
    const pts = [[0, f0 * 0.9], [0.12, f0 * 1.9], [0.3, f0 * 2.1], [dur * 0.65, f0 * 1.8], [dur * 0.85, f0 * 1.2], [dur, f0 * 0.7]];
    const sub = ctx.createOscillator(); sub.type = 'triangle';   // v1.16.0 a subharmonic (vocal fry under the cry)
    for (const o of [src, sq, sub]) { const m = o === sub ? 0.5 : o === sq ? 1.003 : 1; o.frequency.setValueAtTime(pts[0][1] * m, t); for (const [tt, v] of pts.slice(1)) o.frequency.linearRampToValueAtTime(v * m, t + tt); }
    const subg = ctx.createGain(); subg.gain.value = 0.25; sub.connect(subg); subg.connect(pre); sub.start(t); sub.stop(t + dur + 0.1);
    const vib = ctx.createOscillator(); vib.frequency.value = 7.5; const vg = ctx.createGain(); vg.gain.value = f0 * 0.06; vib.connect(vg); vg.connect(src.frequency); vg.connect(sq.frequency);
    const jit = ctx.createBufferSource(); jit.buffer = noiseBuf; jit.loop = true; const jl = ctx.createBiquadFilter(); jl.type = 'lowpass'; jl.frequency.value = 30; const jg = ctx.createGain(); jg.gain.value = f0 * 0.25;
    jit.connect(jl); jl.connect(jg); jg.connect(src.frequency); jg.connect(sq.frequency);
    const sg = ctx.createGain(); sg.gain.value = 0.35; src.connect(pre); sq.connect(sg); sg.connect(pre);
    for (const o of [src, sq, vib]) { o.start(t); o.stop(t + dur + 0.1); } jit.start(t); jit.stop(t + dur + 0.1);
    noise(t, dur, (() => { const h = gain(1, dest); env(h, t, 0.05, 0.12, dur); return h; })(), { type: 'bandpass', f: 1800, q: 1.2 });   // breath
  }

  const api = {
    get on() { return on; },
    set(v) { on = !!v; try { localStorage.setItem('gm_sound', on ? '1' : '0'); } catch (_) { /* ignore */ } if (on) ensure(); else if (ctx) ctx.suspend(); log('SFX', { step: 'switch', on }); },
    /** play(name, { dur, hit, steps, power }) → { stop() } | null; logged (DEBUG for steps) */
    play(name, o = {}) {
      if (!S[name]) { log('SFX', { step: 'unknown', name }, 'WARNING'); return null; }
      played++; log('SFX', { step: 'play', name, ...o, n: played }, name === 'step' || name === 'tv_static' ? 'DEBUG' : 'INFO');   // v1.21.0 the TV crackle repeats: DEBUG
      if (!on || !ensure() || ctx.state !== 'running' && ctx.state !== 'suspended') return null;
      try { return S[name](ctx.currentTime + 0.01, o) || null; } catch (e) { log('SFX', { step: 'error', name, error: e.message }, 'WARNING'); return null; }
    },
    get count() { return played; },
    get recordings() { return { loaded, failed, total: SFX_FILES.length }; },
  };
  return api;
}
