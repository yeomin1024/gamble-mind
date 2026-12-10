// VERSION: v0.1.1 — 2026-12-05 — setLogLevel() (rule tests / sims run quiet)
// v0.1.0 — 2026-12-04 — structured stage logger for the web room viewer
// Format: [STAGE] [ISO-TIMESTAMP] key=value key=value
// Level: localStorage 'gm_log_level' = DEBUG | INFO | WARNING | ERROR (default INFO).

const LEVELS = { DEBUG: 10, INFO: 20, WARNING: 30, ERROR: 40 };
let threshold = LEVELS.INFO;
try {
  const saved = localStorage.getItem('gm_log_level');
  if (saved && LEVELS[saved]) threshold = LEVELS[saved];
} catch (_) { /* storage may be blocked in the viewer frame */ }

const listeners = [];
export const lines = [];

export function onLog(fn) { listeners.push(fn); }
export function setLogLevel(name) { if (LEVELS[name]) threshold = LEVELS[name]; }

export function log(stage, fields = {}, level = 'INFO') {
  const visible = (LEVELS[level] ?? 20) >= threshold;
  if (!visible && stage !== '진행') return;
  const kv = Object.entries(fields)
    .map(([k, v]) => `${k}=${typeof v === 'number' ? +v.toFixed(3) : v}`)
    .join(' ');
  const line = `[${stage}] [${new Date().toISOString()}] ${kv}`;
  lines.push({ level, line });
  if (lines.length > 300) lines.shift();
  if (visible) (level === 'ERROR' ? console.error : level === 'WARNING' ? console.warn : console.log)(line);
  for (const fn of listeners) fn(level, line, stage);
}

// Times a synchronous build step and logs its duration.
export function timed(stage, label, fn) {
  const t0 = performance.now();
  const out = fn();
  log(stage, { step: label, ms: performance.now() - t0 });
  return out;
}
