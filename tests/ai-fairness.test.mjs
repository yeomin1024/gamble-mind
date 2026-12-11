// VERSION: v1.26.0 — 2026-12-11 — + publicView never passes hidden fields; 하 makes the same moves as the v1.24.0 AI
// v1.25.0 — 2026-12-11 — the AI must not read hidden state: its moves stay the same when only hidden facts change
// Run: node tests/ai-fairness.test.mjs [seeds]
// Three hidden facts are varied while everything public stays the same (same seed, same scripted seat-0 moves):
//   A. where the human's cheat point is              (AI = 선공, judges the round; human bluffs at a fixed place)
//   B. which card the human put down                 (AI = 후공; compared up to its peek, since a peek may legally use it)
//   C. what the human's 합선기 real card is           (AI = 후공; the card it peeks is the same shown card every time)
// The AI's own moves (picks, items, marks, cheats, judge choices) are compared as a projection without outcome fields
// (hit / void / cheated / card seen), which legitimately depend on the hidden truth.
import { setLogLevel } from '../web/log.js';
import { GambleMatch, AiBrain, Phase, RPS, publicView } from '../web/rules.js';
setLogLevel('ERROR');

const SEEDS = parseInt(process.argv[2] ?? '300', 10);
const SPOTS = ['술잔', '술병', '라이터', '담뱃갑', '수첩', '시계'];
let pass = 0, fail = 0;
const ok = (c, name) => { if (c) pass++; else { fail++; if (fail <= 20) console.log('FAIL', name); } };

const AI = 1;
const AI_TYPES = new Set(['dial', 'block', 'bluff_limit', 'magnify', 'swap_set', 'mark', 'mark_unseen', 'cheat', 'oneshot_use',
  'sticker', 'reset', 'pick', 'detector', 'expose', 'judge_pass', 'alarm']);
const project = ev => {
  const { type, spot, why, way, value, to, chosen } = ev;
  return JSON.stringify({ type, spot, why, way, value, to, chosen, card: type === 'pick' ? ev.card : undefined });
};

// one round with seat 0 scripted, seat 1 = AiBrain(level); returns the AI's projected moves in that round
function round1(seed, level, { aiFirst, point0, script }) {
  const events = [];
  const m = new GambleMatch(ev => { if ((ev.seat === AI || ev.by === AI) && AI_TYPES.has(ev.type)) events.push(project(ev)); });
  m.setup(seed, null, new AiBrain(level), { spot_names: SPOTS, mode: 'rps' });
  m.start_first = aiFirst ? 1 : 0; m.point = [point0, m.point[1]];
  m.round_index = -1; m.round_count = 0; m.events = []; m._cursor = 0; m._begin_round();
  let guard = 0;
  while (m.phase !== Phase.REVEALED && m.phase !== Phase.MATCH_OVER && guard++ < 4000) {
    if (m.actor() === 0) script(m); else m.tick(0.05);
  }
  for (const s of [0, 1]) if (m.judgeOpen[s]) m.judge_by(s, 'pass');
  return { events, cheated: m.cheated && m.second === AI };
}

const same = (runs) => runs.every(r => r.join('\n') === runs[0].join('\n'));

for (const level of ['low', 'mid', 'high']) {
  let aSame = 0, bSame = 0, bPeeked = 0, cSame = 0, aJudged = 0;
  for (let i = 0; i < SEEDS; i++) {
    const seed = 40000 + i;
    // A. human point varies 1..5; human (후공) bluffs at place 0 (never the point) and plays rock
    const A = [1, 2, 3, 4, 5].map(p => round1(seed, level, { aiFirst: true, point0: p, script: m => { if (!m.why_not(0, 'bluff', 0)) m.act_by(0, 'bluff', 0); m.pick_by(0, 0); } }).events);
    if (same(A)) aSame++; else ok(false, `A ${level} seed ${seed}: AI judge moves change with the hidden point\n${A.map(x => x.join(' ')).join('\n')}`);
    if (A[0].some(e => e.includes('"expose"') || e.includes('"detector"'))) aJudged++;
    // B. human (선공) card varies; compare the AI moves before its peek (all of them when it did not peek)
    const B = [0, 1, 2].map(c => round1(seed, level, { aiFirst: false, point0: 0, script: m => m.pick_by(0, c) }));
    const cut = r => { const k = r.events.findIndex(e => e.includes('"cheat"') || e.includes('"oneshot_use"')); return k < 0 ? r.events : r.events.slice(0, k + 1); };
    const peeked = B.map(r => r.cheated);
    ok(peeked.every(p => p === peeked[0]), `B ${level} seed ${seed}: whether the AI peeks depends on the hidden card`);
    if (peeked[0]) bPeeked++;
    if (same(B.map(cut))) bSame++; else ok(false, `B ${level} seed ${seed}: AI moves change with the hidden card`);
    // C. human (선공) swaps: shown card = rock every time, real card = paper or scissors
    const C = [1, 2].map(real => round1(seed, level, { aiFirst: false, point0: 0, script: m => { m.swap_by(0, real); m.pick_by(0, 0); } }).events);
    if (same(C)) cSame++; else ok(false, `C ${level} seed ${seed}: AI moves change with the hidden 합선기 real card\n${C.map(x => x.join(' ')).join('\n')}`);
  }
  ok(aSame === SEEDS && bSame === SEEDS && cSame === SEEDS, `${level}: all seeds identical`);
  ok(aJudged > 0, `${level}: A actually exercised the AI judge (${aJudged} seeds)`);
  ok(level === 'low' || bPeeked > 0, `${level}: B actually exercised a peek (${bPeeked} seeds)`);
  console.log(`[FAIR] [${new Date().toISOString()}] level=${level} seeds=${SEEDS} point_same=${aSame} judged=${aJudged} card_same=${bSame} peeked=${bPeeked} swap_same=${cSame}`);
}
// sanity: the projection is not blind — a public change (the human's bluff place) must change the AI judge moves somewhere
{
  let differs = 0;
  for (let i = 0; i < SEEDS && !differs; i++) {
    const r = [0, 2].map(b => round1(40000 + i, 'high', { aiFirst: true, point0: 5, script: m => { m.act_by(0, 'bluff', b); m.pick_by(0, 0); } }).events);
    if (!same(r)) differs++;
  }
  ok(differs > 0, 'control: a public change (bluff place) does change the AI moves');
}
// D. publicView: what a 중·상 brain may learn from each event (web/rules.js v1.26.0)
{
  const H = { why: 'cheat', stuck: true, card: 2, temp: true, real: 1, shown: 0 };
  const all = ['round_start', 'reveal', 'swap', 'mark', 'alarm', 'expose', 'reset', 'sticker', 'dial', 'oneshot_use', 'block', 'bluff_limit',
    'magnify', 'round_end', 'detector', 'pick', 'cheat', 'swap_set', 'mark_unseen', 'magnify_hit', 'phase', 'judge_ask'];
  for (const type of all) for (const seat of [0, 1]) {
    const pv = publicView({ type, seat: 0, by: 0, spot: 3, chosen: [1, 2], cards: [0, 1], result: 1, hp: [3, 4], cheated: true, ...H }, seat);
    if (!pv) continue;
    for (const k of Object.keys(H)) ok(!(k in pv) || (type === 'reveal' && false), `publicView(${type}) hides ${k}`);
  }
  for (const type of ['pick', 'cheat', 'swap_set', 'mark_unseen', 'magnify_hit']) ok(publicView({ type, seat: 0 }, 1) === null && publicView({ type, seat: 0 }, 0) === null, `publicView(${type}) = nothing`);
  ok(publicView({ type: 'detector', by: 0, cheated: true }, 1) === null && publicView({ type: 'detector', by: 0, cheated: true }, 0)?.cheated === true, 'detector reading only for the judge');
  ok(publicView({ type: 'sticker', seat: 0, spot: 4 }, 1).spot === undefined, 'sticker place hidden');
}
// E. 하 is the v1.24.0 AI: same moves with the v2 layer forced off (it has none) — and 중 differs (the layer is live)
{
  const trace = (level, off) => { const out = []; for (let i = 0; i < 60; i++) { const b = new AiBrain(level); if (off) b.v2 = null;
    const m = new GambleMatch(ev => { if (ev.seat === 1 || ev.by === 1) out.push(project(ev)); }); m.setup(50000 + i, new AiBrain('low'), b, { spot_names: SPOTS }); m.run_auto(); } return out.join('|'); };
  ok(trace('low', false) === trace('low', true), '하 unchanged by v1.26.0');
  ok(trace('mid', false) !== trace('mid', true), '중 uses the v2 layer');
}
console.log(`ai-fairness: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
