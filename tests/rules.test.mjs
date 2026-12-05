// VERSION: v0.8.0 — 2026-12-05 — rule tests for web/rules.js (3D room rules on top of the web game v0.26.1 engine)
// Run: node tests/rules.test.mjs [sims]
import { setLogLevel } from '../web/log.js';
import { GambleMatch, AiBrain, Phase, RULES } from '../web/rules.js';
setLogLevel('ERROR');
let pass = 0, fail = 0;
const ok = (c, name) => { if (c) pass++; else { fail++; console.log('FAIL', name); } };
const SPOTS = ['술잔', '술병', '담뱃갑', '라이터', '수첩'];
const inert = () => { const b = new AiBrain('mid'); b.tools = 0; b.cheat = 0; b.bluff = 0; b.attention = 0; b.detector = 0; b.expose = 0; b.dial = 0; return b; };
function mk(seed, { humanFirst = true, p0 = 0, p1 = 1 } = {}) {
  const m = new GambleMatch(); m.setup(seed, null, inert(), { spot_names: SPOTS });
  m.start_first = humanFirst ? 0 : 1; m.point = [p0, p1]; m.round_index = -1; m.round_count = 0; m.events = []; m._cursor = 0; m._begin_round(); return m;
}
const until = (m, ph) => { for (let i = 0; i < 400 && m.phase !== ph; i++) m.tick(0.05); };

// 1. human second: 딴짓 3 (no cheat)
{ const m = mk(1, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK);
  ok(m.act_by(0, 'bluff', 1).ok && m.act_by(0, 'bluff', 2).ok && m.act_by(0, 'bluff', 3).ok, '3 bluffs');
  ok(m.why_not(0, 'bluff', 4) !== '', '4th bluff refused'); ok(m.why_not(0, 'cheat') === 'marks_full', 'cheat after 3 marks refused'); }
// 2. cheat + 2 딴짓 = 3, no more
{ const m = mk(2, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK);
  const r = m.act_by(0, 'cheat'); ok(r.ok && r.card === m.picked[1], 'cheat sees first card');
  ok(m.act_by(0, 'bluff', 1).ok && m.act_by(0, 'bluff', 2).ok, 'cheat + 2 bluffs'); ok(m.why_not(0, 'bluff', 3) === 'marks_full', 'cheat + 3rd bluff refused'); }
// 3. taser: 3 'second' turns, 2 딴짓 in total
{ const m = mk(3, { humanFirst: true, p0: 0, p1: 4 });
  // AI (seat 1) is second in round 1; human uses taser as first
  ok(m.act_by(0, 'bluff_limit').ok, 'taser used'); m.pick_by(0, 0); until(m, Phase.REVEALED);
  ok(m.bluff_limit[1] && m.bluff_limit[1].turns === 0, 'taser armed');
  // force the counting: three of AI's second turns
  let turns = 0; for (let r = 0; r < 12 && turns < 4; r++) { if (m.phase === Phase.REVEALED) { if (m.ask) m.judge_by(m.first, 'pass'); m.next(); } if (m.second === 1) { turns++; if (turns === 1) ok(m.bluff_limit[1]?.turns === 1, 'taser turn 1'); if (turns === 4) ok(m.bluff_limit[1] === null, 'taser ends after 3 turns'); }
    if (m.phase === Phase.FIRST_PICK && m.first === 0) m.pick_by(0, m._avail_list(0)[0]); until(m, Phase.REVEALED); if (m.ask) m.judge_by(m.first, 'pass'); if (m.is_over()) break; } }
{ const m = mk(4, { humanFirst: false, p0: 0 }); m.bluff_limit[0] = { turns: 1, used: 0 }; until(m, Phase.SECOND_PICK);
  ok(m.act_by(0, 'bluff', 1).ok && m.act_by(0, 'bluff', 2).ok, 'taser: 2 bluffs'); ok(m.why_not(0, 'bluff', 3) === 'bluff_limited', 'taser: 3rd refused'); }
// 4. items once: expose once per match; sticker blocks one place
{ const m = mk(5, { humanFirst: true, p1: 2 }); m.pick_by(0, 2); // scissors; AI sees nothing (inert) → force AI to cheat on its point and win
  m.act_by(1, 'cheat'); m.act_by(1, 'sticker', 2); m.pick_by(1, 0); // rock beats scissors → human (first) lost → asked
  ok(m.ask, 'asked after losing as first'); ok(m.why_not(0, 'judge', 'spot:2') === 'sticker', 'sticker blocks expose on that place');
  ok(m.why_not(0, 'judge', 'detector') === '', 'polygraph available'); m.judge_by(0, 'detector'); ok(m.detector_said === true, 'polygraph says cheated');
  ok(m.why_not(0, 'judge', 'detector') === 'no_uses', 'polygraph once'); m.judge_by(0, 'pass'); ok(m.hp[0] === 4, 'pass → lose 1'); }
{ const m = mk(6, { humanFirst: true, p1: 2 }); m.pick_by(0, 2); m.act_by(1, 'cheat'); m.pick_by(1, 0);
  const r = m.judge_by(0, 'spot:2'); ok(r.ok && r.hit && m.void_next && m.point_found[1], 'expose hit → void + point found');
  m.next(); ok(m.round_index === 0 && m.first === 0, 'void: same round again'); ok(m.left.expose[0] === 0, 'expose used up'); }
// 5. dial: damage = dial, raise only within the round
{ const m = mk(7, { humanFirst: true }); ok(m.act_by(0, 'dial', 4).ok, 'dial 4'); ok(m.act_by(0, 'dial', 3).ok, 'own turn: can lower to floor'); m.pick_by(0, 1);
  ok(m.why_not(1, 'dial', 2) === 'dial_floor', 'second cannot lower'); m.act_by(1, 'dial', 5); m.pick_by(1, 0); // paper beats rock: human wins
  ok(m.hp[1] === 0 && m.is_over(), 'dial 5 → 5 lives'); }
// 6. swap: real card must differ from the shown one
{ const m = mk(8, { humanFirst: true }); ok(m.swap_by(0, 0).ok, 'swap set rock'); ok(m.why_not(0, 'pick', 0) === 'same_as_swap', 'shown must differ'); m.pick_by(0, 2);
  m.act_by(1, 'cheat'); ok(m.info === 2, 'opponent peeks the shown card'); m.pick_by(1, 0); ok(m.swapped && m.picked[0] === 0 && m.shown === 2, 'reveal uses the real card'); }
// 7. block, remote reset, magnifier
{ const m = mk(9, { humanFirst: true, p1: 3 }); m.act_by(0, 'block'); m.act_by(0, 'magnify', 3); m.pick_by(0, 0);
  ok(m.why_not(1, 'cheat') === 'blocked' && m.why_not(1, 'attention') === 'blocked', 'block stops cheat + attention'); ok(m.why_not(1, 'bluff', 3) === 'point_here', 'bluff on point refused');
  ok(m.act_by(1, 'bluff', 1).ok, 'bluff ok under block'); }
{ const m = mk(10, { humanFirst: false, p0: 1 }); m.point_found[0] = true; until(m, Phase.SECOND_PICK);
  ok(m.why_not(0, 'cheat') === 'point_found', 'found → no cheat'); m.act_by(0, 'reset'); ok(!m.point_found[0] && m.point[0] !== 1, 'remote resets point'); ok(m.why_not(0, 'cheat') === '', 'cheat again after reset'); }
{ const m = mk(11, { humanFirst: true, p1: 3 }); const ev = []; m.act_by(0, 'magnify', 3); m.pick_by(0, 0); m.act_by(1, 'cheat'); ev.push(...m.pop_events());
  ok(ev.some(e => e.type === 'magnify_hit' && e.real && e.spot === 3), 'magnifier: one place, real cheat seen'); }
// 8. AI vs AI sims
const n = Number(process.argv[2] || 400); const wins = [0, 0, 0]; let rounds = 0, bad = 0;
for (let i = 0; i < n; i++) { const m = new GambleMatch(); m.setup(1000 + i, new AiBrain('mid'), new AiBrain('mid'), { spot_names: SPOTS }); m.run_auto(); if (!m.is_over()) bad++; wins[m.winner]++; rounds += m.round_index + 1; }
ok(bad === 0, 'sims finish'); ok(Math.abs(wins[0] - wins[1]) < n * 0.15, 'mid vs mid balanced');
console.log(`[TEST] rules pass=${pass} fail=${fail} sims=${n} wins=${wins.join('/')} avg_rounds=${(rounds / n).toFixed(1)}`);
process.exit(fail ? 1 : 0);
