// VERSION: v1.26.0 — 2026-12-11 — '<level>@old' = that level without the v2 layer (the v1.24.0 AI), new-vs-old rows
// v1.25.0 — 2026-12-11 — headless AI self-play bench (levels + human-tactic bots), Wilson CI, baseline save/compare
// Research/educational build — no money, no cash-out.
//
// Measures AI strength without the 3D page: GambleMatch.run-style loops (tools/ai-bots.mjs runMatch), fixed seeds, every
// AI-vs-AI pairing played from both seats, the real table (6 cheat places from data/table_arrangement.json, 3 cards per
// type, 5 lives). Read-only for the game: nothing here changes web/rules.js.
//
// Run:  node tools/ai-bench.mjs [--n 2000] [--modes rps,dice] [--suite all|levels|bots] [--seed 1]
//                               [--json tools/ai-bench.baseline.json] [--compare tools/ai-bench.baseline.json] [--log INFO|DEBUG]
//   opponents: a level (low / mid / high), '<level>@old' (the same level with the v1.26.0+ decision layer off = the
//              v1.24.0 AI) or 'bot:<kind>' (tools/ai-bots.mjs)
//   --n        matches per row (AI-vs-AI rows play n from each seat = 2n matches)
//   --json     write the result rows (the baseline file for later steps)
//   --compare  print each row's change against a saved file (Δ in percentage points, '*' = outside both 95% intervals)
// Log lines: [BENCH] [ISO time] key=value … (stage=setup / row / summary / compare); --log DEBUG adds one line per 500 matches.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { setLogLevel } from '../web/log.js';
import { AiBrain, RULES } from '../web/rules.js';
import { runMatch, makeBot, BOT_NAMES } from './ai-bots.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LEVELS = { DEBUG: 10, INFO: 20, WARNING: 30 };

function parseArgs(argv) {
  const a = { n: 2000, modes: ['rps', 'dice'], suite: 'all', seed: 1, json: '', compare: '', log: 'INFO' };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i], v = argv[i + 1];
    if (k === '--n') { a.n = Math.max(1, parseInt(v, 10)); i++; }
    else if (k === '--modes') { a.modes = v.split(',').filter(x => x === 'rps' || x === 'dice'); i++; }
    else if (k === '--suite') { a.suite = v; i++; }
    else if (k === '--seed') { a.seed = parseInt(v, 10) >>> 0; i++; }
    else if (k === '--json') { a.json = v; i++; }
    else if (k === '--compare') { a.compare = v; i++; }
    else if (k === '--log') { a.log = LEVELS[v] ? v : 'INFO'; i++; }
    else if (k === '--help' || k === '-h') { a.help = true; }
    else throw new Error(`unknown argument '${k}' — try --help`);
  }
  if (!['all', 'levels', 'bots'].includes(a.suite)) throw new Error(`--suite must be all | levels | bots (got '${a.suite}')`);
  if (!a.modes.length) throw new Error('--modes needs rps and/or dice');
  return a;
}
const args = parseArgs(process.argv.slice(2));
if (args.help) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(4, 12).join('\n')); process.exit(0); }

setLogLevel('ERROR');   // the rule engine's own lines stay quiet (thousands of matches); the bench logs below
const bench = (fields, level = 'INFO') => {
  if (LEVELS[level] < LEVELS[args.log]) return;
  const kv = Object.entries(fields).map(([k, v]) => `${k}=${typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(4) : v}`).join(' ');
  console.log(`[BENCH] [${new Date().toISOString()}] ${kv}`);
};

// the real table: cheat places as the page builds them
let SPOTS;
try {
  SPOTS = JSON.parse(readFileSync(join(ROOT, 'data/table_arrangement.json'), 'utf8')).spots;
  if (!Array.isArray(SPOTS) || SPOTS.length < 3) throw new Error('spots missing or too short');
} catch (e) {
  console.error(`[BENCH] stage=setup error="cannot read data/table_arrangement.json spots: ${e.message}" next="run from the repo checkout that holds data/"`);
  process.exit(1);
}

// Wilson 95% interval of a rate (draws count half)
function wilson(wins, n) {
  if (!n) return [0, 0];
  const z = 1.96, p = wins / n, d = 1 + z * z / n;
  const c = (p + z * z / (2 * n)) / d, h = (z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d;
  return [Math.max(0, c - h), Math.min(1, c + h)];
}

// Per-match stats of the subject seat (the AI being measured). Every count comes from match events.
function newStats() {
  return { matches: 0, wins: 0, draws: 0, rounds: 0, stalls: 0,
    cheats: 0, cheatsHidden: 0, exposes: 0, exposeHits: 0, caught: 0,
    peeks: 0, peekWins: 0, peekSwapped: 0, peekSwappedWins: 0,
    firstDials: 0, firstDialLosses: 0, ownSwaps: 0, ownSwapWins: 0 };
}
function track(st, subject) {
  let r = {};
  return (ev, m) => {
    const mine = ev.seat === subject || ev.by === subject;
    switch (ev.type) {
      case 'round_start': r = { firstDial: false }; break;
      case 'cheat': if (ev.seat === subject) { st.cheats++; if (ev.underAlarm) st.cheatsHidden++; } break;
      case 'expose':
        if (ev.by === subject) { st.exposes++; if (ev.hit) st.exposeHits++; }
        else if (ev.hit && ev.by === 1 - subject) st.caught++;
        break;
      case 'dial': if (mine && m.first === subject) r.firstDial = true; break;
      case 'reveal': {
        const res = subject === 0 ? ev.result : -ev.result;
        if (m.second === subject && m.cheated) {
          if (ev.swapped) { st.peekSwapped++; if (res > 0) st.peekSwappedWins++; } else { st.peeks++; if (res > 0) st.peekWins++; }
        }
        if (m.first === subject && ev.swapped) { st.ownSwaps++; if (res > 0) st.ownSwapWins++; }
        if (r.firstDial) { st.firstDials++; if (res < 0) st.firstDialLosses++; }
        break;
      }
    }
  };
}

function finishMatch(st, m, subject) {
  st.matches++; st.rounds += m.round_index + 1; st.stalls += m.stalls;
  if (m.winner === 2) st.draws++; else if (m.winner === subject) st.wins++;
}

// 'high' = the current AI · 'high@old' = the same level with the v2 decision layer switched off (v1.24.0 behaviour)
function makeBrain(spec) {
  const [level, tag] = spec.split('@');
  const b = new AiBrain(level);
  if (tag === 'old') b.v2 = null;
  else if (tag) throw new Error(`unknown brain tag '${tag}' in '${spec}' (known: old)`);
  return b;
}

// a: subject level, b: opponent (level name or bot:<kind>)
function runRow(mode, a, b, n, seed0) {
  const st = newStats(), t0 = performance.now();
  const isBot = b.startsWith('bot:');
  for (let i = 0; i < n; i++) {
    const seed = (seed0 * 100003 + i * 7919) >>> 0;
    const seats = isBot ? [1] : [0, 1];
    for (const subject of seats) {
      const subjectBrain = makeBrain(a);
      const other = isBot ? makeBot(b.slice(4), seed) : makeBrain(b);
      const m = runMatch({ seed, mode, spots: SPOTS, onEvent: track(st, subject),
        seat0: subject === 0 ? subjectBrain : other, seat1: subject === 0 ? other : subjectBrain });
      finishMatch(st, m, subject);
    }
    if ((i + 1) % 500 === 0) bench({ stage: 'progress', mode, subject: a, vs: b, done: i + 1, of: n }, 'DEBUG');
  }
  const score = st.wins + st.draws / 2, [lo, hi] = wilson(score, st.matches);
  const rate = (x, y) => (y ? x / y : null);
  return {
    key: `${mode}|${a}|${b}`, mode, subject: a, vs: b, matches: st.matches,
    win: score / st.matches, ci_lo: lo, ci_hi: hi, draw: st.draws / st.matches,
    rounds_per_match: st.rounds / st.matches,
    cheats_per_match: st.cheats / st.matches, hidden_cheat_share: rate(st.cheatsHidden, st.cheats),
    expose_per_match: st.exposes / st.matches, expose_hit: rate(st.exposeHits, st.exposes),
    caught_per_match: st.caught / st.matches,
    peek_win: rate(st.peekWins, st.peeks), peek_swapped_n: st.peekSwapped, peek_swapped_win: rate(st.peekSwappedWins, st.peekSwapped),
    first_dial_n: st.firstDials, first_dial_loss: rate(st.firstDialLosses, st.firstDials),
    own_swap_n: st.ownSwaps, own_swap_win: rate(st.ownSwapWins, st.ownSwaps),
    stalls: st.stalls, ms: Math.round(performance.now() - t0),
  };
}

const pct = v => (v === null || v === undefined ? '-' : (100 * v).toFixed(1) + '%');
const rowLine = r => [r.mode, `${r.subject} vs ${r.vs}`, pct(r.win), `[${pct(r.ci_lo)}, ${pct(r.ci_hi)}]`, r.matches,
  r.rounds_per_match.toFixed(1), pct(r.expose_hit), `${pct(r.peek_swapped_win)} (${r.peek_swapped_n})`,
  `${pct(r.first_dial_loss)} (${r.first_dial_n})`, `${pct(r.own_swap_win)} (${r.own_swap_n})`, r.ms];

// ── plan ──
const rows = [];
const plan = [];
for (const mode of args.modes) {
  if (args.suite !== 'bots') for (const [a, b] of [['mid', 'low'], ['high', 'low'], ['high', 'mid'],
    ['mid', 'mid@old'], ['high', 'high@old'], ['mid', 'high@old'], ['high', 'mid@old']]) plan.push([mode, a, b]);
  // dice has no card choice: counter / pattern / random all just roll, so only counter (= a plain roller) is kept there
  const kinds = mode === 'dice' ? ['counter', 'trapper', 'alarm'] : Object.keys(BOT_NAMES);
  if (args.suite !== 'levels') for (const lvl of ['low', 'mid', 'high']) for (const kind of kinds) plan.push([mode, lvl, 'bot:' + kind]);
}
bench({ stage: 'setup', n: args.n, modes: args.modes.join('/'), suite: args.suite, seed: args.seed, rows: plan.length,
  spots: SPOTS.length, per_type: RULES.CONFIG.per_type, hp: RULES.CONFIG.hp, levels_changed: 'none (read-only bench)' });

const t0 = performance.now();
for (const [mode, a, b] of plan) {
  const r = runRow(mode, a, b, args.n, args.seed);
  rows.push(r);
  bench({ stage: 'row', mode, subject: a, vs: b, matches: r.matches, win: r.win, ci: `${r.ci_lo.toFixed(3)}-${r.ci_hi.toFixed(3)}`,
    expose_hit: r.expose_hit ?? '-', peek_swapped_win: r.peek_swapped_win ?? '-', first_dial_loss: r.first_dial_loss ?? '-', stalls: r.stalls, ms: r.ms });
  if (r.stalls) bench({ stage: 'row', warning: 'bot or match stalled', key: r.key, stalls: r.stalls, next: 'check tools/ai-bots.mjs against the current rules' }, 'WARNING');
}
const totalMs = Math.round(performance.now() - t0);

console.log('\nmode | AI vs opponent | AI win | 95% CI | matches | rounds/match | expose hit | win after peeking a swapped card (n) | 선공 dial-raise loss (n) | own swap win (n) | ms');
for (const r of rows) console.log(rowLine(r).join(' | '));
bench({ stage: 'summary', rows: rows.length, matches: rows.reduce((s, r) => s + r.matches, 0), total_ms: totalMs });

if (args.compare) {
  let base;
  try { base = JSON.parse(readFileSync(args.compare, 'utf8')); }
  catch (e) { console.error(`[BENCH] stage=compare error="cannot read ${args.compare}: ${e.message}" next="run once with --json to make a baseline"`); process.exit(1); }
  const byKey = new Map((base.rows ?? []).map(r => [r.key, r]));
  console.log(`\ncompare with ${args.compare} (${base.meta?.date ?? '?'}, rules ${base.meta?.rules_version ?? '?'})`);
  console.log('mode | AI vs opponent | before | now | Δ pp | outside both CIs');
  for (const r of rows) {
    const b = byKey.get(r.key);
    if (!b) { console.log(`${r.mode} | ${r.subject} vs ${r.vs} | - | ${pct(r.win)} | new row |`); continue; }
    const d = 100 * (r.win - b.win), sig = r.ci_lo > b.ci_hi || r.ci_hi < b.ci_lo;
    console.log(`${r.mode} | ${r.subject} vs ${r.vs} | ${pct(b.win)} | ${pct(r.win)} | ${d >= 0 ? '+' : ''}${d.toFixed(1)} | ${sig ? '*' : ''}`);
    bench({ stage: 'compare', key: r.key, before: b.win, now: r.win, delta_pp: d, significant: sig });
  }
}

if (args.json) {
  const rulesVersion = (readFileSync(join(ROOT, 'web/rules.js'), 'utf8').match(/^\/\/ VERSION: (v[\d.]+)/) || [])[1] ?? '?';
  const out = { meta: { date: new Date().toISOString().slice(0, 10), rules_version: rulesVersion, n: args.n, seed: args.seed,
    modes: args.modes, suite: args.suite, spots: SPOTS.length, total_ms: totalMs }, rows };
  writeFileSync(args.json, JSON.stringify(out, null, 1) + '\n');
  bench({ stage: 'summary', wrote: args.json, rows: rows.length });
}
