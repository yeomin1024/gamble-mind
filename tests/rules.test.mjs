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
const passRemaining = m => { for (const seat of [0, 1]) if (m.judgeOpen[seat]) m.judge_by(seat, 'pass'); };
const until = (m, ph) => { for (let i = 0; i < 400 && m.phase !== ph; i++) m.tick(0.05); };

// 1. human second: 딴짓 3 (no cheat)
{ const m = mk(1, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK);
  ok(m.act_by(0, 'bluff', 1).ok && m.act_by(0, 'bluff', 2).ok && m.act_by(0, 'bluff', 3).ok, '3 bluffs');
  ok(m.why_not(0, 'bluff', 4) !== '', '4th bluff refused'); ok(m.why_not(0, 'cheat') === 'bluff_limited', 'regular cheat shares the three-action limit');
  m.pick_by(0, m.picked[1]); passRemaining(m); m.next();
  m.pick_by(0, m._avail_list(0)[0]); m.pick_by(1, m._avail_list(1)[0]); passRemaining(m); m.next();
  until(m, Phase.SECOND_PICK);
  ok(m.bluffs_room(0) === 3 && m.act_by(0, 'bluff', 4).ok, 'bluff budget resets on the next turn'); }
// 2. cheat + 2 딴짓 = 3, no more
{ const m = mk(2, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK);
  const r = m.act_by(0, 'cheat'); ok(r.ok && r.card === m.picked[1], 'cheat sees first card');
  ok(m.act_by(0, 'bluff', 1).ok && m.act_by(0, 'bluff', 2).ok, 'cheat + 2 bluffs'); ok(m.bluffs_room(0) === 0 && !m.act_by(0, 'bluff', 3).ok, 'cheat plus two bluffs fills the shared budget'); }
// The taser has two uses and limits only the target's next pick turn.
{ const m = mk(3, { p0: 0, p1: 4 }); m.brains[1] = null;
  ok(m.left.bluff_limit[0] === 2 && m.act_by(0, 'bluff_limit').ok, 'first taser use');
  m.pick_by(0, 0);
  ok(m.act_by(1, 'sticker', 1).ok && m.act_by(1, 'bluff', 2).ok, 'taser shares budget between item and bluff');
  ok(m.why_not(1, 'bluff', 3) === 'taser_limited' && m.why_not(1, 'oneshot', 3) === 'taser_limited', 'taser refuses a third counted action');
  ok(m.why_not(1, 'cheat') === 'taser_limited' && m.bluff_limit[1]?.used === 2, 'cheating shares the taser limit');
  m.pick_by(1, 2);
  ok(m.bluff_limit[1] === null && m.judge_by(1, 'detector').ok && m.judge_by(1, 'spot:3').ok, 'taser ends at the pick and judging is available');
  passRemaining(m); m.next(); m.pick_by(1, 0); m.pick_by(0, 0); passRemaining(m); m.next();
  ok(m.act_by(0, 'bluff_limit').ok && m.left.bluff_limit[0] === 0, 'second taser use exhausts the item'); }
// The first player cannot inspect after losing, even if the second used a cheat.
{ const m = mk(5, { p0: 0, p1: 4 }); m.brains[1] = null;
  m.pick_by(0, 0); m.act_by(1, 'cheat'); m.pick_by(1, 1);
  ok(!m.judgeOpen[0] && !m.judgeOpen[1] && m.why_not(1, 'judge', 'detector') === 'cheated_this_turn', 'v1.23.0 second used a cheat → no review this turn'); }
// v1.23.0 without a cheat of its own the second may review; the first never
{ const m = mk(5, { p0: 0, p1: 4 }); m.brains[1] = null;
  m.pick_by(0, 0); m.act_by(1, 'bluff', 2); m.pick_by(1, 1);
  ok(!m.judgeOpen[0] && m.judgeOpen[1] && m.why_not(1, 'judge', 'detector') === '', 'only second enters review (딴짓 only)');
  ok(m.judge_by(0, 'spot:4').why === 'judge_second_only', 'first cannot inspect a used cheat point');
  ok(m.judge_by(0, 'detector').why === 'judge_second_only', 'first cannot use the polygraph');
  passRemaining(m);
  ok(m.hp.join() === '4,5' && !m.void_next, 'first-player loss stands'); }
// An alarm is committed with one selected action. The presentation can hold the bell until its action event finishes.
for (const [action, spot] of [['bluff', 2], ['cheat', undefined], ['oneshot', 2]]) {
  const m = mk(6, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK);
  const at = m.events.length;
  ok(m.alarm_by(0, action, spot).ok && m.bluffs_room(0) === 2 && m.left.attention[0] === 1, 'alarm and selected action consume one use each');
  const events = m.events.slice(at);
  const on = events.findIndex(e => e.type === 'alarm' && e.on);
  const activity = events.findIndex(e => e.type === 'mark_unseen' && e.why === action);
  const off = events.findIndex(e => e.type === 'alarm' && !e.on);
  ok(on >= 0 && on < activity && activity < off && !m.alarm && m.marks.length === 0, 'hidden action is bracketed by the alarm');
  ok(m.alarm_by(0, 'bluff', 4).why === 'used_this_turn', 'a second alarm in the same turn is refused');
  ok(!m.act_by(0, 'attention', 'off').ok && m.left.attention[0] === 1, 'there is no manual switch-off');
}
{ const m = mk(6, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK);
  m.bluff_limit[0] = { used: 1, turns: 1 };
  ok(!m.alarm_by(0, 'bluff', 2).ok && m.left.attention[0] === 2 && m.bluffs_done === 0, 'alarm and action must both fit a shared taser budget');
}
{ const m = mk(31, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK); m.act_by(0, 'bluff', 1);
  ok(m.why_not(0, 'reset', [1, 2]) === 'reset_bluff' && m.why_not(0, 'reset', [2, 3]) === '', 'remote excludes only the bluffed object'); }
{ const m = mk(32, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK); m.act_by(0, 'cheat');
  ok(m.why_not(0, 'reset') === 'after_cheat', 'remote must precede the cheat'); }
// Detection consumes one use per item per turn, even with uses left in the match.
{ const m = mk(6, { humanFirst: false, p1: 2 }); m.brains[1] = null;
  m.pick_by(1, 0); m.pick_by(0, 2);
  ok(m.judge_by(0, 'spot:4').ok && m.left.expose[0] === 2, 'second can inspect an unmarked object');
  ok(m.judge_by(0, 'spot:2').why === 'used_this_turn', 'second cannot inspect another object on this turn');
  ok(m.judge_by(0, 'detector').ok, 'different inspection item is still available');
  ok(!m.ask && !m.void_next, 'review ends after both available items are used');
  m.next(); m.pick_by(0, 0); m.pick_by(1, 2); passRemaining(m); m.next();
  m.pick_by(1, 0); m.pick_by(0, 2);
  const hit = m.judge_by(0, 'spot:2');
  ok(hit.ok && hit.hit && !hit.void && m.point_found[1], 'next turn allows another scan and a clean-round hit leaves the result intact');
  m.next(); m.pick_by(0, 0); m.pick_by(1, 2); passRemaining(m); m.next();
  m.pick_by(1, 0); m.pick_by(0, 2);
  ok(m.why_not(0, 'judge', 'spot:2') === 'already_found', 'a removed object cannot be scanned again');
  passRemaining(m); }
{ const m = mk(12, { humanFirst: true, p1: 3 }); m.act_by(0, 'magnify', 1); m.pick_by(0, 0); ok(m.why_not(1, 'reset', [1, 2]) === 'magnified' && m.why_not(1, 'reset', [2, 3]) === '', 'remote excludes the watched object only'); }

// 5. dial: damage = dial · v1.20.0 ⚠ max 2, each player raises it once per match, up only
{ const m = mk(7, { humanFirst: true }); ok(m.why_not(0, 'dial', 3) === 'bad_value', 'v1.20 dial max 2'); ok(m.act_by(0, 'dial', 2).ok, 'dial 2');
  ok(m.why_not(0, 'dial', 2) === 'dial_cool', 'the dial has a two-turn cooldown'); m.pick_by(0, 1);
  ok(m.why_not(1, 'dial', 2) === 'dial_floor', 'second: already at 2'); ok(m.why_not(1, 'dial', 1) === 'dial_floor', 'second cannot lower'); m.pick_by(1, 0); // paper beats rock: human wins
  passRemaining(m);
  ok(m.hp[1] === m.cfg.hp - 2 && m.dial_next[0] > 0 && m.dial_next[1] === 0, 'dial 2 → 2 lives, only my use spent'); }
// 6. swap: real card must differ from the shown one
{ const m = mk(8, { humanFirst: true }); ok(m.swap_by(0, 0).ok, 'swap set rock'); ok(m.why_not(0, 'pick', 0) === 'same_as_swap', 'shown must differ'); m.pick_by(0, 2);
  m.act_by(1, 'cheat'); ok(m.info === 2, 'opponent peeks the shown card'); m.pick_by(1, 0); ok(m.swapped && m.picked[0] === 0 && m.shown === 2, 'reveal uses the real card'); }
// 7. block, remote reset, magnifier
{ const m = mk(9, { humanFirst: true, p1: 3 }); m.act_by(0, 'block'); m.pick_by(0, 0);   // v1.21.0 no magnifier here (it now stops 딴짓)
  ok(m.why_not(1, 'cheat') === 'blocked' && m.why_not(1, 'attention') === '', 'block stops cheat and allows the alarm'); ok(m.why_not(1, 'bluff', 3) === 'point_here', 'bluff on point refused');
  ok(m.act_by(1, 'bluff', 1).ok, 'bluff ok under block'); }
{ const m = mk(10, { humanFirst: false, p1: 2 }); m.brains[1] = null;
  m.pick_by(1, 0); m.pick_by(0, 2); m.judge_by(0, 'spot:2'); passRemaining(m); m.next();
  m.pick_by(0, 0);
  ok(m.why_not(1, 'reset', [2, 3]) === 'removed_object', 'detected and removed object cannot be selected');
  ok(m.act_by(1, 'reset').ok, 'AI can reset two remaining objects');
  const event = m.events.find(e => e.type === 'reset');
  ok(!event.chosen.includes(2) && m.point[1] === 2 && m.point_found[1] && m.revealed_spots[1].has(2), 'AI does not restore the removed object or move a point outside its pair');
}
{ const m = mk(11, { humanFirst: true, p1: 3 }); const ev = []; m.act_by(0, 'magnify', 3); m.pick_by(0, 0); m.act_by(1, 'cheat'); ev.push(...m.pop_events());
  ok(ev.some(e => e.type === 'magnify_hit' && e.real && e.spot === 3), 'magnifier: one place, real cheat seen'); }
// 9. 블라인드 다이스
{ const m = mk(21, { humanFirst: true, mode: 'dice' });
  ok(m.why_not(0, 'pick', 0) === 'bad_arg', 'dice: only roll'); ok(m.pick_by(0, 'roll').ok, 'dice: first rolls');
  ok(m.picked[0].dice.length === 1 && m.picked[0].dice[0] >= 1 && m.picked[0].dice[0] <= 6, 'dice: one eye from 1 to 6');
  const r = m.act_by(1, 'cheat'); ok(r.ok && r.card === m.picked[0], 'dice: cheat sees the first dice');
  ok(m.why_not(1, 'pick', 'roll') === 'choose_die' && m.why_not(1, 'pick', 7) === 'choose_die', 'dice: cheat requires one valid eye');
  m.pick_by(1, 4); ok(m.picked[1].dice.join() === '4', 'dice: chosen eye is played'); ok(m.phase === Phase.REVEALED || m.is_over(), 'dice: both rolled → reveal');
  ok(m.picked[0].dice[0] === r.card.dice[0], 'dice: without a swap the peeked eye is the revealed eye');
  const a = m.picked[0].dice[0], b = m.picked[1].dice[0]; ok(m.result === (a === b ? 0 : a > b ? 1 : -1), 'dice: higher eye wins, equal draws');
  ok(m.hands[0].join() === '3,3,3', 'dice: no cards spent'); }
{ const m = mk(22, { humanFirst: true, mode: 'dice' });
  ok(m.why_not(0, 'swap', 0) === 'bad_arg' && m.why_not(0, 'swap', 7) === 'bad_arg', 'dice swap rejects eyes outside 1 to 6');
  ok([1, 2, 3, 4, 5, 6].every(eye => m.why_not(0, 'swap', eye) === ''), 'dice swap accepts every eye');
  ok(m.swap_by(0, 4).ok, 'dice swap: select eye 4'); m.pick_by(0, 'roll');
  const ev = m.pop_events().find(e => e.type === 'pick'); ok(ev && ev.shown.join() === '4', 'dice swap: chosen eye under the cup until the result');
  const r = m.act_by(1, 'cheat'); ok(r.card.fake && r.card.dice[0] === 4, 'dice swap: peeker sees the chosen eye');
  m.pick_by(1, 5); const sw = m.pop_events().find(e => e.type === 'swap'); ok(sw && sw.to.join() === m.picked[0].dice.join(), 'dice swap: the real dice decide');
  ok(m.result === (m.picked[0].dice[0] === m.picked[1].dice[0] ? 0 : m.picked[0].dice[0] > m.picked[1].dice[0] ? 1 : -1), 'dice swap: result from the real dice'); }
// 10. 1회용 속임수 (oneshot, web game rules; the player picks the object)
{ const m = mk(31, { humanFirst: false, p0: 0 }); m.point_found[0] = true; until(m, Phase.SECOND_PICK);
  ok(m.why_not(0, 'cheat') === 'point_found' && m.why_not(0, 'oneshot', 2) === '', 'oneshot: allowed when the point is found');
  ok(m.why_not(0, 'oneshot', 0) === 'point_here', 'oneshot: not on the point'); ok(m.why_not(0, 'oneshot', 9) === 'bad_spot', 'oneshot: bad spot');
  const r = m.act_by(0, 'oneshot', 2); ok(r.ok && r.card === m.picked[1] && m.oneshot_spot === 2 && m.marks.includes(2), 'oneshot: peeks, marks the chosen object');
  ok(m.why_not(0, 'oneshot', 3) === 'done' && m.left.oneshot[0] === 0, 'oneshot: once'); }
{ const m = mk(32, { humanFirst: true, p1: 4 }); m.act_by(0, 'block'); m.pick_by(0, 2); ok(m.why_not(1, 'oneshot', 1) === 'blocked', 'oneshot: stopped by 전파차단기'); }
{ const m = mk(33, { p1: 4 }); m.brains[1] = null;
  m.pick_by(0, 2); m.act_by(1, 'oneshot', 1); m.pick_by(1, 0);
  ok(m.judge_by(0, 'spot:1').why === 'judge_second_only', 'first cannot detect the temporary point');
  passRemaining(m); m.next();
  ok(m.oneshot_spot === -1 && m.left.oneshot[1] === 0 && !m.point_found[1], 'temporary point clears next round without revealing the real point'); }
{ let used = 0; for (let i = 0; i < 300; i++) { const m = new GambleMatch(); m.setup(9000 + i, new AiBrain('mid'), new AiBrain('high'), { spot_names: SPOTS }); m.run_auto(); used += m.left.oneshot[0] === 0 || m.left.oneshot[1] === 0 ? 1 : 0; }
  ok(used > 0, 'AI uses oneshot sometimes'); console.log(`[TEST] oneshot used in ${used}/300 AI matches`); }
// Only the watched object is blocked for the next turn. One use per match.
{ const m = mk(40, { p0: 0, p1: 3 }); m.brains[1] = null;
  ok(m.left.magnify[0] === 1 && m.act_by(0, 'magnify', 2).ok, 'first magnifier use');
  m.pick_by(0, 0);
  ok(m.why_not(1, 'bluff', 2) === 'magnified_no_bluff' && m.bluffs_room(1) === 3, 'only the watched object is blocked');
  ok(m.act_by(1, 'bluff', 1).ok && m.act_by(1, 'bluff', 4).ok && m.act_by(1, 'bluff', 5).ok, 'three unrelated objects still work');
  m.pick_by(1, 0); passRemaining(m); m.next();
  ok(m.no_bluff[1] === null, 'watch expires after the target turn');
  m.pick_by(1, 0); m.pick_by(0, 0); passRemaining(m); m.next();
  ok(m.act_by(0, 'magnify', 1).why === 'no_uses' && m.left.magnify[0] === 0, 'magnifier is exhausted after one use'); }
{ const m = mk(41, { humanFirst: false, p0: 1 }); until(m, Phase.SECOND_PICK);
  ok(m.why_not(0, 'reset', [2, 3, 4]) === 'reset_count', 'remote: max 2'); ok(m.why_not(0, 'reset', []) === 'reset_count', 'v1.21 remote: at least 1');
  ok(m.why_not(0, 'reset', [2, 2]) === 'reset_count', 'v1.21 remote: distinct'); ok(m.why_not(0, 'reset', [1, 2]) === '', 'remote: the current location can also be selected');
  ok(m.act_by(0, 'reset', [2, 4]).ok && m.point[0] === 1, 'two empty spots do not move the point'); }
{ const m = mk(44, { humanFirst: false, p0: 1 }); until(m, Phase.SECOND_PICK);
  ok(m.why_not(0, 'reset', [1]) === 'reset_count', 'remote requires exactly two objects');
  ok(m.act_by(0, 'reset', [1, 2]).ok && [1, 2].includes(m.point[0]), 'remote moves within a valid pair that contains the point');
}
{ const m = mk(42, { humanFirst: false, p0: 1 }); m.brains[0] = null; until(m, Phase.SECOND_PICK); const ev0 = m.events.length; m.act_by(0, 'reset'); const e = m.events.slice(ev0).find(x => x.type === 'reset');
  ok(e && e.chosen.length === 2 && e.chosen.includes(m.point[0]), 'AI remote: two selected objects'); }
// Second can inspect any outcome, and the polygraph can detect the first player's swap.
for (const [secondCard, result] of [[0, 1], [1, 0], [2, -1]]) {
  const m = mk(75, { p0: 3, p1: 4 }); m.brains[1] = null;
  ok(m.why_not(1, 'judge', 'detector') === 'after_result', 'cannot inspect before reveal');
  m.swap_by(0, 1); m.pick_by(0, 0); m.pick_by(1, secondCard);
  ok(!m.judgeOpen[0] && m.judgeOpen[1] && m.result === result, 'only second has review after a win, draw or loss');
  const polygraph = m.judge_by(1, 'detector');
  ok(polygraph.ok && polygraph.cheated && !m.voidedInspection, 'polygraph detects the first player’s swap without voiding');
  const inspection = m.judge_by(1, 'spot:3');
  ok(inspection.ok && inspection.hit && !inspection.void, 'a scan of an unused point leaves the result intact');
  ok(!m.ask && !m.void_next, 'using both items finishes review');
}
// AI decisions depend on public evidence and their own observations, even when the hidden board differs.
for (const level of ['low', 'mid', 'high']) {
  const build = hidden => {
    const m = new GambleMatch();
    const brain = new AiBrain(level);
    m.setup(525, brain, inert(), { spot_names: SPOTS, mode: 'dice' });
    m.brains[1] = null;
    m.start_first = 1;
    m.point = [0, hidden];
    m.start();
    m.pick_by(1, 'roll');
    return m;
  };
  const a = build(1), b = build(5);
  ok(JSON.stringify(a.plan[0]) === JSON.stringify(b.plan[0]), level + ': opponent position does not influence the plan');
  const observations = [];
  for (const [m, hidden] of [[a, 1], [b, 5]]) {
    m.phase = Phase.REVEALED;
    m.judgeOpen[0] = true;
    m.picked[1] = {dice: [hidden], fake: false};
    m.cheated = false;   /* v1.23.0 cheated = the judging seat's own cheat → no review; the hidden side is the roll/sticker/1회용 */
    m.sticker = { seat: 1, spot: hidden };
    m.oneshot_spot = hidden;
    m.brains[0].decide_judge = (_rng, details) => { observations.push(details); return 'pass'; };
    m._ai_judge(0);
  }
  ok(JSON.stringify(observations[0]) === JSON.stringify(observations[1]), level + ': hidden roll, sticker and cheat do not enter inspection choices');
}
{
  const brain = new AiBrain('high'), rng = {randf: () => 0.1};
  const plan = brain.second_plan(rng, {can_cheat: true, can_attention: true, can_sticker: true, pointWatched: false,
    oneShotTargets: [1, 2, 3], bluffs_allowed: 3, free_spots: [1, 2, 3], important: true});
  ok(plan.cheat === 'cheat' && plan.alarm && plan.bluffs.length === 2, 'high AI pairs a concealed cheat with two distinct empty decoys');
  const result = brain.decide_judge(rng, {confirmed: 3, marks: [1, 3, 4], candidates: [1, 2, 3, 4],
    can_detector: true, can_expose: true, result_for_me: -1});
  ok(result === 'spot:3', 'high AI scans a spot confirmed by its own magnifier');
}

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
