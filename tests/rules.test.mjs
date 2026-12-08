// VERSION: v1.21.0 — 2026-12-08 — ⚠ magnifier stops 딴짓 for 2 'second' turns · remote picks among ≤3 chosen objects (section 7b)
// v1.20.0 — 2026-12-08 — ⚠ dial: max 2, once per match per player, up only (section 5)
// v1.15.0 — 2026-12-07 — ⚠ the alarm keeps ringing through 속임수·딴짓 (no 「!」) · 리모컨 refused after a 속임수 or 딴짓 this turn
// v1.13.0 — 2026-12-07 — judge free under the taser · a clean-round point find does not void the round
// v1.12.0 — 2026-12-07 — SPOTS has 6 places (+ 시계)
// v1.11.0 — 2026-12-07 — taser = 2 turns, 2 actions in total (속임수·딴짓·items) · two-step 경보 스위치 (arm / unseen cheat / off)
// v0.10.0 — 2026-12-06 — + 1회용 속임수 (oneshot) tests
// v0.9.0 — 2026-12-06 — + 블라인드 다이스 mode tests and dice sims
// v0.8.0 — 2026-12-05 — rule tests for web/rules.js (3D room rules on top of the web game v0.26.1 engine)
// Run: node tests/rules.test.mjs [sims]
import { setLogLevel } from '../web/log.js';
import { GambleMatch, AiBrain, Phase, RULES } from '../web/rules.js';
setLogLevel('ERROR');
let pass = 0, fail = 0;
const ok = (c, name) => { if (c) pass++; else { fail++; console.log('FAIL', name); } };
const SPOTS = ['술잔', '술병', '담뱃갑', '라이터', '수첩', '시계'];   // v1.12.0 + 시계 (6 cheat places, as data/table_arrangement.json spots)
const inert = () => { const b = new AiBrain('mid'); b.tools = 0; b.cheat = 0; b.bluff = 0; b.attention = 0; b.detector = 0; b.expose = 0; b.dial = 0; return b; };
function mk(seed, { humanFirst = true, p0 = 0, p1 = 1, mode = 'rps' } = {}) {
  const m = new GambleMatch(); m.setup(seed, null, inert(), { spot_names: SPOTS, mode });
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
// 3. taser (v1.11.0): 2 turns (the round it is fired + the next), 속임수·딴짓·item uses together at most 2
{ const m = mk(3, { humanFirst: true, p0: 0, p1: 4 });
  ok(m.act_by(0, 'bluff_limit').ok, 'taser used'); ok(m.bluff_limit[1] && m.bluff_limit[1].turns === 1, 'taser armed (turn 1 = this round)');
  m.pick_by(0, 0); until(m, Phase.REVEALED); if (m.ask) m.judge_by(m.first, 'pass');
  if (!m.is_over()) { m.next(); ok(m.bluff_limit[1]?.turns === 2, 'taser turn 2 (next round)');
    for (let i = 0; i < 400 && m.phase !== Phase.REVEALED; i++) { if (m.actor() === 0) m.pick_by(0, m._avail_list(0)[0]); else m.tick(0.05); } if (m.ask) m.judge_by(m.first, 'pass');
    if (!m.is_over()) { m.next(); ok(m.bluff_limit[1] === null, 'taser ends after 2 turns'); } } }
{ const m = mk(4, { humanFirst: false, p0: 0 }); m.bluff_limit[0] = { turns: 1, used: 0 }; until(m, Phase.SECOND_PICK);
  ok(m.act_by(0, 'bluff', 1).ok && m.act_by(0, 'bluff', 2).ok, 'taser: 2 bluffs'); ok(m.why_not(0, 'bluff', 3) === 'taser_limited', 'taser: 3rd bluff refused');
  ok(m.why_not(0, 'cheat') === 'taser_limited' && m.why_not(0, 'sticker') === 'taser_limited', 'taser: cheat + item refused after 2'); ok(m.why_not(0, 'pick', m._avail_list(0)[0]) === '', 'taser: pick still free'); }
{ const m = mk(4, { humanFirst: false, p0: 0 }); m.bluff_limit[0] = { turns: 1, used: 0 }; until(m, Phase.SECOND_PICK);
  ok(m.act_by(0, 'sticker', 1).ok && m.act_by(0, 'cheat').ok, 'taser: item + cheat = 2'); ok(m.why_not(0, 'bluff', 2) === 'taser_limited', 'taser: mixed count refuses a 딴짓'); }
// 3a. v1.13.0 taser × judge: a tasered player who used both actions may still judge (탐지기 · 거짓말탐지기) after losing
{ let tested = 0;
  for (let seed = 1; seed < 60 && tested < 5; seed++) { const m = mk(seed, { humanFirst: true, p0: 0, p1: 4 }); m.bluff_limit[0] = { turns: 1, used: 2 };
    m.pick_by(0, 0); m.brains[1] = null; m.pick_by(1, 1); if (!m.ask) continue; tested++;   // 바위(0) vs 보(1): I lose
    ok(m.why_not(0, 'cheat') !== '' && m.why_not(0, 'judge', 'detector') === '' && m.why_not(0, 'judge', 'spot:4') === '', 'taser: judge still free after 2 actions');
    ok(m.judge_by(0, 'detector').ok && m.judge_by(0, 'spot:2').ok && !m.ask, 'taser: polygraph + detector accepted'); ok(m.bluff_limit[0].used === 2, 'taser: judging not counted'); }
  ok(tested > 0, 'taser × judge: a lost round was found'); }
// 3a2. v1.13.0 탐지기 on the real point: void only when the point was used this round
{ const m = mk(5, { humanFirst: true, p0: 0, p1: 4 }); m.brains[1] = null; m.pick_by(0, 0); m.pick_by(1, 1);
  if (m.ask) { const hp = m.hp.slice(); const r = m.judge_by(0, 'spot:4'); ok(r.ok && r.hit && r.void === false && !m.void_next && m.point_found[1], 'clean round: point found, no void'); ok(m.hp[0] === hp[0] - m.dial, 'clean round: the loss stands'); } }
{ const m = mk(5, { humanFirst: true, p0: 0, p1: 4 }); m.brains[1] = null; m.pick_by(0, 0); m.act_by(1, 'cheat'); m.pick_by(1, 1);
  if (m.ask) { const hp = m.hp.slice(); const r = m.judge_by(0, 'spot:4'); ok(r.ok && r.hit && r.void === true && m.void_next, 'cheat at the point: found → void'); ok(m.hp.join() === hp.join(), 'void: no life lost'); } }
// 3b. 경보 스위치 (v1.11.0): arm → the next cheat is unseen (no mark); 'off' ends it with nothing gained; pick ends it
{ const m = mk(6, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK);
  ok(m.act_by(0, 'attention', 'arm').ok && m.alarm?.seat === 0, 'alarm on'); ok(m.why_not(0, 'attention', 'arm') !== '', 'alarm: second arm refused');
  const r = m.act_by(0, 'cheat'); ok(r.ok && m.marks.length === 0 && m.cheat_way === 'attention' && m.alarm?.seat === 0, 'alarm: cheat unseen (no mark), alarm still on (v1.15)');
  ok(m.act_by(0, 'bluff', 2).ok && m.marks.length === 0 && m.alarm?.seat === 0, 'alarm: 딴짓 unseen too (v1.15)'); }
{ const m = mk(31, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK); m.act_by(0, 'bluff', 1); ok(m.why_not(0, 'reset') === 'after_bluff', 'remote refused after a 딴짓 this turn (v1.15)'); }
{ const m = mk(32, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK); m.act_by(0, 'cheat'); ok(m.why_not(0, 'reset') !== '', 'remote refused after a 속임수 this turn (v1.15)'); }
{ const m = mk(33, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK); ok(m.why_not(0, 'reset') === '', 'remote allowed on a clean turn (v1.15)'); }
{ const m = mk(6, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK);
  m.act_by(0, 'attention', 'arm'); ok(m.act_by(0, 'attention', 'off').ok && m.alarm === null && !m.cheated, 'alarm off: nothing gained'); ok(m.left.attention[0] === 0, 'alarm used up');
  ok(m.why_not(0, 'attention', 'off') === 'no_alarm', 'alarm: off twice refused'); }
{ const m = mk(6, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK);
  m.act_by(0, 'attention', 'arm'); m.pick_by(0, m._avail_list(0)[0]); ok(m.alarm === null, 'alarm: pick ends it'); }
// 4. items once: expose once per match; sticker blocks one place
{ const m = mk(5, { humanFirst: true, p1: 2 }); m.pick_by(0, 2); // scissors; AI sees nothing (inert) → force AI to cheat on its point and win
  m.act_by(1, 'cheat'); m.act_by(1, 'sticker', 2); m.pick_by(1, 0); // rock beats scissors → human (first) lost → asked
  ok(m.ask, 'asked after losing as first'); ok(m.why_not(0, 'judge', 'spot:2') === '', 'v1.8.0 sticker place is not refused (hidden)');
  ok(m.why_not(0, 'judge', 'detector') === '', 'polygraph available'); m.judge_by(0, 'detector'); ok(m.detector_said === true, 'polygraph says cheated');
  ok(m.why_not(0, 'judge', 'detector') === 'no_uses', 'polygraph once'); m.judge_by(0, 'pass'); ok(m.hp[0] === 4, 'pass → lose 1'); }
{ const m = mk(6, { humanFirst: true, p1: 2 }); m.pick_by(0, 2); m.act_by(1, 'cheat'); m.pick_by(1, 0);
  const r = m.judge_by(0, 'spot:2'); ok(r.ok && r.hit && m.void_next && m.point_found[1], 'expose hit → void + point found');
  m.next(); ok(m.round_index === 0 && m.first === 0, 'void: same round again'); ok(m.left.expose[0] === Infinity, 'v1.8.0 expose unlimited'); }
// v1.8.0 detector on any place · sticker reads nothing · a found point cannot be found again · remote vs magnifier
{ const m = mk(5, { humanFirst: true, p1: 2 }); m.pick_by(0, 2); m.act_by(1, 'cheat'); m.act_by(1, 'sticker', 2); m.pick_by(1, 0);
  const r = m.judge_by(0, 'spot:2'); ok(r.ok && !r.hit && !m.void_next, 'expose on the sticker place = nothing (miss)'); }
{ const m = mk(6, { humanFirst: true, p1: 2 }); m.pick_by(0, 2); m.act_by(1, 'cheat'); m.pick_by(1, 0);
  ok(m.why_not(0, 'judge', 'spot:4') === '', 'expose an unmarked place allowed'); const r = m.judge_by(0, 'spot:4'); ok(r.ok && !r.hit, 'unmarked place → miss'); }
{ const m = mk(6, { humanFirst: true, p1: 2 }); m.pick_by(0, 2); m.act_by(1, 'cheat'); m.pick_by(1, 0); m.judge_by(0, 'spot:2'); m.next();
  m.pick_by(0, 2); m.act_by(1, 'bluff', 0); m.pick_by(1, 0); if (m.ask) ok(m.why_not(0, 'judge', 'spot:2') === 'already_found', 'found point cannot be exposed again'); else ok(true, 'found point (no ask this seed)'); }
{ const m = mk(12, { humanFirst: true, p1: 3 }); m.act_by(0, 'magnify', 1); m.pick_by(0, 0); ok(m.why_not(1, 'reset') === 'magnified', 'remote refused under the opponent magnifier'); }

// 5. dial: damage = dial · v1.20.0 ⚠ max 2, each player raises it once per match, up only
{ const m = mk(7, { humanFirst: true }); ok(m.why_not(0, 'dial', 3) === 'bad_value', 'v1.20 dial max 2'); ok(m.act_by(0, 'dial', 2).ok, 'dial 2');
  ok(m.why_not(0, 'dial', 2) === 'dial_once', 'v1.20 once per match'); m.pick_by(0, 1);
  ok(m.why_not(1, 'dial', 2) === 'dial_floor', 'second: already at 2'); ok(m.why_not(1, 'dial', 1) === 'dial_floor', 'second cannot lower'); m.pick_by(1, 0); // paper beats rock: human wins
  ok(m.hp[1] === m.cfg.hp - 2 && m.dial_next[0] > 0 && m.dial_next[1] === 0, 'dial 2 → 2 lives, only my use spent'); }
// 6. swap: real card must differ from the shown one
{ const m = mk(8, { humanFirst: true }); ok(m.swap_by(0, 0).ok, 'swap set rock'); ok(m.why_not(0, 'pick', 0) === 'same_as_swap', 'shown must differ'); m.pick_by(0, 2);
  m.act_by(1, 'cheat'); ok(m.info === 2, 'opponent peeks the shown card'); m.pick_by(1, 0); ok(m.swapped && m.picked[0] === 0 && m.shown === 2, 'reveal uses the real card'); }
// 7. block, remote reset, magnifier
{ const m = mk(9, { humanFirst: true, p1: 3 }); m.act_by(0, 'block'); m.pick_by(0, 0);   // v1.21.0 no magnifier here (it now stops 딴짓)
  ok(m.why_not(1, 'cheat') === 'blocked' && m.why_not(1, 'attention') === 'blocked', 'block stops cheat + attention'); ok(m.why_not(1, 'bluff', 3) === 'point_here', 'bluff on point refused');
  ok(m.act_by(1, 'bluff', 1).ok, 'bluff ok under block'); }
{ const m = mk(10, { humanFirst: false, p0: 1 }); m.point_found[0] = true; until(m, Phase.SECOND_PICK);
  ok(m.why_not(0, 'cheat') === 'point_found', 'found → no cheat'); m.act_by(0, 'reset'); ok(!m.point_found[0] && m.point[0] !== 1, 'remote resets point'); ok(m.why_not(0, 'cheat') === '', 'cheat again after reset'); }
{ const m = mk(11, { humanFirst: true, p1: 3 }); const ev = []; m.act_by(0, 'magnify', 3); m.pick_by(0, 0); m.act_by(1, 'cheat'); ev.push(...m.pop_events());
  ok(ev.some(e => e.type === 'magnify_hit' && e.real && e.spot === 3), 'magnifier: one place, real cheat seen'); }
// 9. 블라인드 다이스
{ const m = mk(21, { humanFirst: true, mode: 'dice' });
  ok(m.why_not(0, 'pick', 0) === 'bad_arg', 'dice: only roll'); ok(m.pick_by(0, 'roll').ok, 'dice: first rolls');
  ok(m.picked[0].dice.length === 2 && m.picked[0].dice.every(v => v >= 1 && v <= 6) && m.picked[0].sum === m.picked[0].dice[0] + m.picked[0].dice[1], 'dice: 2 dice 1-6, sum');
  const r = m.act_by(1, 'cheat'); ok(r.ok && r.card === m.picked[0], 'dice: cheat sees the first dice');
  m.pick_by(1, 'roll'); ok(m.phase === Phase.REVEALED || m.is_over(), 'dice: both rolled → reveal');
  const a = m.picked[0].sum, b = m.picked[1].sum; ok(m.result === (a === b ? 0 : a > b ? 1 : -1), 'dice: bigger sum wins, equal draws');
  ok(m.hands[0].join() === '3,3,3', 'dice: no cards spent'); }
{ const m = mk(22, { humanFirst: true, mode: 'dice' });
  ok(m.why_not(0, 'swap', 'nope') === 'bad_arg', 'dice swap: weak/strong only'); ok(m.swap_by(0, 'strong').ok, 'dice swap set strong'); m.pick_by(0, 'roll');
  const ev = m.pop_events().find(e => e.type === 'pick'); ok(ev && ev.shown.join() === '6,6', 'dice swap: 6·6 under the cup until the result');
  const r = m.act_by(1, 'cheat'); ok(r.card.fake && r.card.sum === 12, 'dice swap: the peeker sees the fake');
  m.pick_by(1, 'roll'); const sw = m.pop_events().find(e => e.type === 'swap'); ok(sw && sw.to.join() === m.picked[0].dice.join(), 'dice swap: the real dice decide');
  ok(m.result === (m.picked[0].sum === m.picked[1].sum ? 0 : m.picked[0].sum > m.picked[1].sum ? 1 : -1), 'dice swap: result from the real dice'); }
// 10. 1회용 속임수 (oneshot, web game rules; the player picks the object)
{ const m = mk(31, { humanFirst: false, p0: 0 }); m.point_found[0] = true; until(m, Phase.SECOND_PICK);
  ok(m.why_not(0, 'cheat') === 'point_found' && m.why_not(0, 'oneshot', 2) === '', 'oneshot: allowed when the point is found');
  ok(m.why_not(0, 'oneshot', 0) === 'point_here', 'oneshot: not on the point'); ok(m.why_not(0, 'oneshot', 9) === 'bad_spot', 'oneshot: bad spot');
  const r = m.act_by(0, 'oneshot', 2); ok(r.ok && r.card === m.picked[1] && m.oneshot_spot === 2 && m.marks.includes(2), 'oneshot: peeks, marks the chosen object');
  ok(m.why_not(0, 'oneshot', 3) === 'done' && m.left.oneshot[0] === 0, 'oneshot: once'); }
{ const m = mk(32, { humanFirst: true, p1: 4 }); m.act_by(0, 'block'); m.pick_by(0, 2); ok(m.why_not(1, 'oneshot', 1) === 'blocked', 'oneshot: stopped by 전파차단기'); }
{ const m = mk(33, { humanFirst: true, p1: 4 }); m.pick_by(0, 2); m.act_by(1, 'oneshot', 1); m.pick_by(1, 0);   // rock beats scissors → human asked
  ok(m.ask, 'oneshot: first lost → asked'); const r = m.judge_by(0, 'spot:1');
  ok(r.ok && r.hit && m.void_next && !m.point_found[1], 'oneshot: expose on the temp spot = hit (void), real point not burned'); m.next();
  ok(m.oneshot_spot === -1 && m.left.oneshot[1] === 0, 'oneshot: temp spot cleared next round, still used up'); }
{ let used = 0; for (let i = 0; i < 300; i++) { const m = new GambleMatch(); m.setup(9000 + i, new AiBrain('mid'), new AiBrain('high'), { spot_names: SPOTS }); m.run_auto(); used += m.left.oneshot[0] === 0 || m.left.oneshot[1] === 0 ? 1 : 0; }
  ok(used > 0, 'AI uses oneshot sometimes'); console.log(`[TEST] oneshot used in ${used}/300 AI matches`); }
// 7b. v1.21.0 ⚠ magnifier: the watched seat cannot 딴짓 for 2 of its 'second' turns · remote: new point among ≤3 chosen
{ const m = mk(40, { humanFirst: true, p0: 0, p1: 3 }); ok(m.act_by(0, 'magnify', 2).ok && m.no_bluff[1]?.turns === 1, 'v1.21 magnifier arms no_bluff (turn 1 = this round)');
  m.pick_by(0, 0); ok(m.why_not(1, 'bluff', 1) === 'magnified_no_bluff' && m.bluffs_room(1) === 0, 'v1.21 magnified: 딴짓 refused, room 0');
  ok(m.why_not(1, 'cheat') === '', 'v1.21 magnified: a cheat is still allowed (the magnifier may catch it)');
  const play = () => { for (let i = 0; i < 600 && m.phase !== Phase.REVEALED; i++) { if (m.actor() === 0) m.pick_by(0, m._avail_list(0)[0]); else m.tick(0.05); } if (m.ask) m.judge_by(m.first, 'pass'); };
  play(); if (!m.is_over()) { m.next(); ok(m.no_bluff[1]?.turns === 1 && m.second === 0, 'v1.21 round 2: the watched seat is first → not counted'); play(); }
  if (!m.is_over()) { m.next(); ok(m.no_bluff[1]?.turns === 2 && m.second === 1, 'v1.21 round 3: its 2nd second-turn, still no 딴짓'); m.pick_by(0, m._avail_list(0)[0]); ok(m.why_not(1, 'bluff', 1) === 'magnified_no_bluff', 'v1.21 round 3 refused'); play(); }
  if (!m.is_over()) { m.next(); play(); }
  if (!m.is_over()) { m.next(); ok(m.no_bluff[1] === null, 'v1.21 no_bluff ends after 2 turns'); } }
{ const m = mk(41, { humanFirst: false, p0: 1 }); until(m, Phase.SECOND_PICK);
  ok(m.why_not(0, 'reset', [2, 3, 4, 5]) === 'reset_count', 'v1.21 remote: max 3'); ok(m.why_not(0, 'reset', []) === 'reset_count', 'v1.21 remote: at least 1');
  ok(m.why_not(0, 'reset', [2, 2]) === 'reset_count', 'v1.21 remote: distinct'); ok(m.why_not(0, 'reset', [1, 2]) === 'point_here', 'v1.21 remote: not the point now');
  ok(m.act_by(0, 'reset', [2, 4, 5]).ok && [2, 4, 5].includes(m.point[0]), 'v1.21 remote: the new point is one of the chosen'); }
{ let inPool = 0, n = 0; for (let i = 0; i < 60; i++) { const m = mk(500 + i, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK); m.act_by(0, 'reset', [3]); n++; inPool += m.point[0] === 3; }
  ok(inPool === n, `v1.21 remote: one chosen object → always that one (${inPool}/${n})`); }
{ const m = mk(42, { humanFirst: false, p0: 1 }); m.brains[0] = null; until(m, Phase.SECOND_PICK); const ev0 = m.events.length; m.act_by(0, 'reset'); const e = m.events.slice(ev0).find(x => x.type === 'reset');
  ok(e && e.chosen.length === 3 && e.chosen.includes(m.point[0]) && !e.chosen.includes(1), 'v1.21 remote without arg (AI path): 3 random, the point among them'); }
// 8. AI vs AI sims
const n = Number(process.argv[2] || 400); const wins = [0, 0, 0]; let rounds = 0, bad = 0;
for (let i = 0; i < n; i++) { const m = new GambleMatch(); m.setup(1000 + i, new AiBrain('mid'), new AiBrain('mid'), { spot_names: SPOTS }); m.run_auto(); if (!m.is_over()) bad++; wins[m.winner]++; rounds += m.round_index + 1; }
ok(bad === 0, 'sims finish'); ok(Math.abs(wins[0] - wins[1]) < n * 0.15, 'mid vs mid balanced');
const dw = [0, 0, 0]; let drounds = 0, dbad = 0;
for (let i = 0; i < n; i++) { const m = new GambleMatch(); m.setup(5000 + i, new AiBrain('mid'), new AiBrain('mid'), { spot_names: SPOTS, mode: 'dice' }); m.run_auto(); if (!m.is_over()) dbad++; dw[m.winner]++; drounds += m.round_index + 1; }
ok(dbad === 0, 'dice sims finish'); ok(Math.abs(dw[0] - dw[1]) < n * 0.15, 'dice: mid vs mid balanced');
console.log(`[TEST] dice sims=${n} wins=${dw.join('/')} avg_rounds=${(drounds / n).toFixed(1)}`);
console.log(`[TEST] rules pass=${pass} fail=${fail} sims=${n} wins=${wins.join('/')} avg_rounds=${(rounds / n).toFixed(1)}`);
process.exit(fail ? 1 : 0);
