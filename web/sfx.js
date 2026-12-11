// VERSION: v1.29.0 — 2026-12-11 — play(name, { loop }) loops any recording until stop() (the shock until the black ends)
// v1.28.0 — 2026-12-11 — play(name, { dur }) plays only the first `dur` seconds with a short fade (the shortened scream)
// The edited recordings carry their own peak levels. The alarm includes silence to make a two-second loop.
export const SFX_NAMES = [
  'door_open', 'door_close', 'step', 'card', 'win', 'lose', 'scream_op', 'scream_me',
  'pour', 'wood', 'shock', 'alarm', 'device', 'sticker',
  'bgm', 'coin_flip', 'coin_land', 'card_lift', 'card_flip', 'drink', 'page', 'taser_hit',
  'turn_change', 'collapse', 'pain_alt', 'dice_roll',
  'draw', 'dial', 'blackout', 'taser_fire', 'detector_scan', 'tv_static',
];

const steps = ['step_1', 'step_2', 'step_3', 'step_4'];
const aliases = { card_flip: 'card' };
export const SFX_FILES = [...SFX_NAMES.filter(name => name !== 'step' && !Object.hasOwn(aliases, name)), ...steps];

export function makeSfx(log, { base = 'assets/sfx/' } = {}) {
  let ctx, master, recordings;
  let ambienceStarted = false;
  let on = true, played = 0, nextStep = 0, loaded = 0, failed = 0;
  const pending = new Map();
  try { on = localStorage.getItem('gm_sound') !== '0'; } catch (_) { /* storage is optional */ }

  // Download before the first gesture. The gesture unlocks playback and starts decoding.
  for (const id of SFX_FILES) {
    const extension = id === 'bgm' ? '.mp3' : '.wav';
    pending.set(id, fetch(base + id + extension).then(response => {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.arrayBuffer();
    }).then(bytes => ({ bytes }), error => ({ error })));
  }

  function unlock() {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = Number(on);
      master.connect(ctx.destination);
      recordings = new Map([...pending].map(([id, download]) => [id, download.then(async ({ bytes, error }) => {
        try {
          if (error) throw error;
          const buffer = await ctx.decodeAudioData(bytes);
          loaded++;
          return buffer;
        } catch (failure) {
          failed++;
          log('SFX', { step: 'recording_failed', id, error: failure.message }, 'WARNING');
          return null;
        } finally {
          if (loaded + failed === SFX_FILES.length) {
            log('SFX', { step: 'recordings', loaded, failed, files: SFX_FILES.length }, failed ? 'WARNING' : 'INFO');
          }
        }
      })]));
      pending.clear();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  }

  function onGesture() {
    if (!unlock()) return;
    if (!on || ambienceStarted) return;
    ambienceStarted = true;
    api.play('bgm');
    api.play('tv_static', { pan: -0.5 });
  }

  addEventListener('pointerdown', onGesture, { capture: true });
  addEventListener('keydown', onGesture, { capture: true });
  addEventListener('click', onGesture, { capture: true });

  const api = {
    get on() { return on; },
    set(value) {
      on = Boolean(value);
      try { localStorage.setItem('gm_sound', on ? '1' : '0'); } catch (_) { /* storage is optional */ }
      if (ctx) master.gain.value = Number(on);
      if (on) onGesture();
    },
    play(name, { delay = 0, pan = 0, dur = 0, loop: wantLoop = false } = {}) {
      if (!SFX_NAMES.includes(name)) return null;
      played++;
      log('SFX', { step: 'play', name, n: played, ...(dur ? { dur_s: dur } : {}) }, name === 'step' ? 'DEBUG' : 'INFO');
      if (!unlock()) return null;

      const id = name === 'step' ? steps[nextStep++ % steps.length] : (aliases[name] ?? name);
      const loop = wantLoop || name === 'alarm' || name === 'bgm' || name === 'tv_static';
      const requestedAt = ctx.currentTime + delay;
      let stopped = false;
      let source, level, panner;
      recordings.get(id).then(buffer => {
        if (stopped || !buffer) return;
        source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = loop;
        level = ctx.createGain();
        if (name === 'bgm') level.gain.value = 1.22;
        source.connect(level);
        if (pan) {
          panner = ctx.createStereoPanner();
          panner.pan.value = pan;
          level.connect(panner).connect(master);
        } else {
          level.connect(master);
        }
        source.onended = () => {
          source.disconnect();
          level.disconnect();
          panner?.disconnect();
          source = null;
        };
        const at = Math.max(requestedAt, ctx.currentTime);
        if (dur > 0 && dur < buffer.duration) {   // v1.28.0 cut: hold, then a 60 ms fade, then stop
          const fade = Math.min(0.06, dur / 3);
          level.gain.setValueAtTime(level.gain.value, at + dur - fade);
          level.gain.linearRampToValueAtTime(0, at + dur);
          source.start(at, 0, dur + 0.01);
        } else source.start(at);
      });

      return {
        stop() {
          if (stopped) return;
          stopped = true;
          if (!source) return;
          const now = ctx.currentTime;
          level.gain.setTargetAtTime(0, now, 0.004);
          source.stop(now + 0.02);
        },
      };
    },
    get count() { return played; },
    get recordings() { return { loaded, failed, total: SFX_FILES.length }; },
  };
  return api;
}
