// VERSION: v1.15.0 — 2026-12-07 — new: sound effects made in code with WebAudio (user "아래 효과음 다 추가해봐 할 수 있는것만 — 문 여는
//   소리, 카드 만지는 소리, 결과 확인 소리, 다이얼 돌리는 소리, 남자 비명소리(상대, 나), 술 따르는 소리, 나무판에 물건 놓는 소리, 라이터 소리,
//   물건 꺼내는 소리, 전기충격 소리, 경보기 소리, 리모컨 소리, 정전되기전 합선기 소리, 탐지기 소리, 테이저건 소리")
// No sound files (nothing to download, nothing blocked by the page policy): every sound is built from oscillators, filtered
// noise and envelopes. The screams are formant-synthesised (a buzzing voice source through three vowel-shaped band-pass filters,
// pitch rising then breaking down, with jitter and breath) — recognisably a man's cry, not a recording. The audio context starts
// on the first click / key (browsers block sound before a gesture). play(name, opts) → a handle with stop() (the alarm loops).
// [소리] button: on / off (gm_sound). Research/educational game, not gambling or financial advice.
export const SFX_NAMES = ['door', 'step', 'sit', 'card', 'result', 'dial', 'scream_op', 'scream_me', 'pour', 'wood', 'lighter', 'pickup',
  'shock', 'alarm', 'remote', 'short', 'detector', 'detector_hit', 'taser'];

export function makeSfx(log) {
  let ctx = null, master = null, noiseBuf = null, on = true, played = 0;
  try { on = localStorage.getItem('gm_sound') !== '0'; } catch (_) { /* ignore */ }
  const ensure = () => {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return !!ctx; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { log('SFX', { step: 'init', result: 'no WebAudio', next: 'silent' }, 'WARNING'); return false; }
    try { ctx = new AC(); } catch (e) { log('SFX', { step: 'init', error: e.message, next: 'silent' }, 'WARNING'); return false; }
    master = ctx.createDynamicsCompressor(); master.threshold.value = -14; master.ratio.value = 4;
    const vol = ctx.createGain(); vol.gain.value = 0.8; master.connect(vol); vol.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    log('SFX', { step: 'init', sample_rate: ctx.sampleRate, state: ctx.state, sounds: SFX_NAMES.length });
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

  // ---- the sounds ----
  const S = {
    door(t) {   // latch clunk, a long rusty hinge creak (wobbling saw through a resonant band), the door's weight settling
      knock(t, 0.7, 120, 0.25); click(t + 0.02, 0.5, 3200, 0.04);
      const g = gain(1); env(g, t + 0.15, 0.25, 0.32, 1.5);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 9; bp.connect(g);
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t + 0.15);
      for (let i = 0; i < 16; i++) o.frequency.linearRampToValueAtTime(55 + Math.random() * 60 + i * 3, t + 0.15 + i * 0.1);
      o.connect(bp); o.start(t + 0.15); o.stop(t + 2);
      noise(t + 0.15, 1.6, g, { type: 'bandpass', f: 1400, q: 6, f2: 700 });
      knock(t + 1.75, 0.35, 90, 0.4);
    },
    step(t) { const g = gain(1); env(g, t, 0.004, 0.32, 0.12); noise(t, 0.15, g, { type: 'lowpass', f: 420, q: 0.7 }); knock(t, 0.18, 85, 0.1); },
    sit(t) {   // chair creak + body settling
      const g = gain(1); env(g, t, 0.05, 0.25, 0.5); osc(t, 0.55, (() => { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 650; bp.Q.value = 8; bp.connect(g); return bp; })(), { type: 'sawtooth', f: 140, f2: 95 });
      knock(t + 0.32, 0.6, 75, 0.35); noise(t + 0.3, 0.3, (() => { const h = gain(1); env(h, t + 0.3, 0.01, 0.15, 0.25); return h; })(), { type: 'lowpass', f: 600 });
    },
    card(t) {   // a card slid and flicked: a quick high rustle + a tiny snap
      const g = gain(1); env(g, t, 0.01, 0.35, 0.12); noise(t, 0.16, g, { type: 'highpass', f: 2500, q: 0.7, f2: 5000 }); click(t + 0.1, 0.25, 4200, 0.015);
    },
    result(t) {   // the reveal: a low hit and a dissonant swell
      knock(t, 0.9, 55, 1.2);
      const g = gain(1); env(g, t, 0.04, 0.22, 1.6);
      for (const f of [110, 116.5, 164.8, 233]) osc(t, 1.7, g, { type: 'sawtooth', f, f2: f * 0.985 });
      noise(t, 0.5, (() => { const h = gain(1); env(h, t, 0.005, 0.3, 0.45); return h; })(), { type: 'bandpass', f: 300, q: 1.5, f2: 120 });
    },
    dial(t, o = {}) { const n = o.steps || 3; for (let i = 0; i < n; i++) { click(t + i * 0.07, 0.45, 2200 + Math.random() * 500, 0.018); knock(t + i * 0.07, 0.12, 300, 0.05); } },
    scream_op(t, o = {}) { scream(t, { f0: 175, dur: o.dur || 1.5, vowel: [[760, 1250, 2600], [620, 1050, 2500]], muffle: 0, gain: 0.55 }); },
    scream_me(t, o = {}) { scream(t, { f0: 150, dur: o.dur || 1.6, vowel: [[700, 1200, 2500], [500, 900, 2400]], muffle: 1, gain: 0.6 }); },
    pour(t, o = {}) {   // a thin stream + glugs, rising as the glass fills
      const dur = o.dur || 1.6, g = gain(1); env(g, t, 0.08, 0.28, dur);
      noise(t, dur, g, { type: 'bandpass', f: 700, q: 2.5, f2: 1500 });
      for (let k = 0; k < dur * 9; k++) { const tt = t + 0.1 + k / 9 + Math.random() * 0.05, f = 380 + k * 40 + Math.random() * 120, h = gain(1); env(h, tt, 0.005, 0.18, 0.06); osc(tt, 0.08, h, { f, f2: f * 1.6 }); }
    },
    wood(t) { knock(t, 0.55, 210, 0.14); knock(t + 0.05, 0.2, 260, 0.08); },
    lighter(t) {   // flint wheel scratch, a click, the flame catching
      const g = gain(1); env(g, t, 0.005, 0.4, 0.12); noise(t, 0.15, g, { type: 'highpass', f: 3500, q: 1 }); click(t + 0.12, 0.5, 3000, 0.02);
      const f = gain(1); env(f, t + 0.15, 0.08, 0.25, 0.8); noise(t + 0.15, 0.9, f, { type: 'lowpass', f: 380, q: 0.8 });
    },
    pickup(t) { const g = gain(1); env(g, t, 0.01, 0.22, 0.2); noise(t, 0.22, g, { type: 'bandpass', f: 1500, q: 0.8, f2: 2600 }); knock(t + 0.02, 0.18, 260, 0.06); },
    shock(t, o = {}) {   // a mains hum with crackling arcs, louder for more damage
      const dur = o.dur || 1.2, g = gain(1); env(g, t, 0.01, 0.38 + 0.05 * (o.power || 1), dur, 0.001);
      const ws = shaper(18); ws.connect(g); for (const f of [60, 120, 180]) osc(t, dur, ws, { type: 'square', f });
      for (let k = 0; k < dur * 18; k++) { const tt = t + Math.random() * dur; click(tt, 0.3 + Math.random() * 0.4, 1500 + Math.random() * 4000, 0.01 + Math.random() * 0.03); }
      noise(t, dur, (() => { const h = gain(1); env(h, t, 0.01, 0.25, dur); return h; })(), { type: 'highpass', f: 3000 });
    },
    alarm(t) {   // a two-tone siren that loops until stop()
      const g = gain(0); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.05);
      const o = ctx.createOscillator(); o.type = 'square'; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; o.connect(lp); lp.connect(g);
      for (let i = 0; i < 60; i++) { o.frequency.setValueAtTime(i % 2 ? 660 : 880, t + i * 0.45); }
      o.start(t); o.stop(t + 27);
      return { stop: () => { try { const n = ctx.currentTime; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.exponentialRampToValueAtTime(0.0001, n + 0.15); o.stop(n + 0.2); } catch (_) { /* already stopped */ } } };
    },
    remote(t) { click(t, 0.4, 2600, 0.015); for (const k of [0.06, 0.2]) { const g = gain(1); env(g, t + k, 0.003, 0.18, 0.08); osc(t + k, 0.1, g, { f: 1850 }); } },
    short(t) {   // before the lights go out: rising buzz with sparks, then a pop
      const g = gain(1); env(g, t, 0.05, 0.3, 1.0, 0.05); const ws = shaper(25); ws.connect(g); osc(t, 1.1, ws, { type: 'sawtooth', f: 50, f2: 140 });
      for (let k = 0; k < 14; k++) click(t + 0.2 + Math.random() * 0.85, 0.5, 2000 + Math.random() * 3000, 0.02);
      knock(t + 1.1, 0.9, 60, 0.4); noise(t + 1.1, 0.3, (() => { const h = gain(1); env(h, t + 1.1, 0.002, 0.5, 0.25); return h; })(), { type: 'lowpass', f: 2500, f2: 200 });
    },
    detector(t) { for (let k = 0; k < 4; k++) { const tt = t + k * (0.26 - k * 0.04), g = gain(1); env(g, tt, 0.003, 0.15, 0.06); osc(tt, 0.08, g, { f: 1300 + k * 120 }); } },
    detector_hit(t, o = {}) { const hit = o.hit !== false, g = gain(1); env(g, t, 0.01, 0.22, hit ? 0.9 : 0.4); osc(t, hit ? 1 : 0.45, g, hit ? { type: 'square', f: 1650 } : { type: 'sine', f: 520, f2: 380 });
      if (hit) for (let k = 1; k < 5; k++) { const h = gain(1); env(h, t + k * 0.12, 0.003, 0.12, 0.05); osc(t + k * 0.12, 0.07, h, { type: 'square', f: 1650 }); } },
    taser(t) {   // a fast clicking arc
      const g = gain(1); env(g, t, 0.005, 0.35, 0.85, 0.01); const ws = shaper(30); ws.connect(g);
      const o = osc(t, 0.9, ws, { type: 'square', f: 38 }); o.frequency.setValueAtTime(38, t);
      for (let k = 0; k < 40; k++) click(t + k * 0.022, 0.35, 3500 + Math.random() * 2500, 0.008);
      noise(t, 0.9, (() => { const h = gain(1); env(h, t, 0.005, 0.18, 0.85); return h; })(), { type: 'highpass', f: 4000 });
    },
  };
  // formant scream: glottal-like source (saw + pulse), pitch shoots up, holds with vibrato and jitter, breaks down; 3 formants
  function scream(t, { f0, dur, vowel, muffle, gain: G }) {
    const out = gain(1); env(out, t, 0.06, G, dur, 0.001);
    let dest = out; if (muffle) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; lp.connect(out); dest = lp; }   // my own cry: heard from inside
    const ws = shaper(4); const pre = ctx.createGain(); pre.gain.value = 0.6; pre.connect(ws);
    const bands = vowel[0].map((f, i) => { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(f, t); bp.frequency.linearRampToValueAtTime(vowel[1][i], t + dur); bp.Q.value = [6, 8, 10][i];
      const gg = ctx.createGain(); gg.gain.value = [1, 0.7, 0.35][i]; ws.connect(bp); bp.connect(gg); gg.connect(dest); return bp; });
    const src = ctx.createOscillator(); src.type = 'sawtooth'; const sq = ctx.createOscillator(); sq.type = 'square';
    const pts = [[0, f0 * 0.9], [0.12, f0 * 1.9], [0.3, f0 * 2.1], [dur * 0.65, f0 * 1.8], [dur * 0.85, f0 * 1.2], [dur, f0 * 0.7]];
    for (const o of [src, sq]) { o.frequency.setValueAtTime(pts[0][1], t); for (const [tt, v] of pts.slice(1)) o.frequency.linearRampToValueAtTime(v * (o === sq ? 1.003 : 1), t + tt); }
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
      played++; log('SFX', { step: 'play', name, ...o, n: played }, name === 'step' ? 'DEBUG' : 'INFO');
      if (!on || !ensure() || ctx.state !== 'running' && ctx.state !== 'suspended') return null;
      try { return S[name](ctx.currentTime + 0.01, o) || null; } catch (e) { log('SFX', { step: 'error', name, error: e.message }, 'WARNING'); return null; }
    },
    get count() { return played; },
  };
  return api;
}
