// VERSION: v1.29.0 — 2026-12-11 — ⚠ 합선기 asked after both picks (Phase.SWAP, 1 use) · per-turn item limit (default 1; 합선기·탐지기·거짓말탐지기 free)
// VERSION: v1.28.0 — 2026-12-11 — ⚠ item uses (alarm 1 · swap 2 · taser 1) · taser = no items + 2 의심 행동 · magnifier on the cheat object stops the 속임수
// VERSION: v1.24.0 — 2026-12-11 — judging = the 선공 only (judge_first_only); judge tests turned around
// v1.21.0 — 2026-12-08 — ⚠ magnifier stops 딴짓 for 2 'second' turns · remote picks among ≤3 chosen objects (section 7b)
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
function mk(seed, { humanFirst = true, p0 = 0, p1 = 1, mode = 'rps', autoSwap = true } = {}) {
  const m = new GambleMatch(); m.setup(seed, null, inert(), { spot_names: SPOTS, mode });
  m.start_first = humanFirst ? 0 : 1; m.point = [p0, p1]; m.round_index = -1; m.round_count = 0; m.events = []; m._cursor = 0; m._begin_round();
  // v1.29.0 a human 선공 is asked about the 합선기 after both picks: these older tests answer 'no' (autoSwap false to test it)
  if (autoSwap) for (const fn of ['pick_by', 'tick']) { const orig = m[fn].bind(m); m[fn] = (...a) => { const r = orig(...a); if (m.phase === Phase.SWAP) { if (!m.brains[m.first]) m.swap_by(m.first, 'pass'); else for (let i = 0; i < 100 && m.phase === Phase.SWAP; i++) orig === m.tick ? 0 : m.tick(0.05); } return r; }; }
  return m;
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
// v1.28.0 ⚠ the taser has ONE use; in the target's next pick turn: no item at all, at most 2 의심 행동, the plain 속임수 free
{ const m = mk(3, { p0: 0, p1: 4 }); m.brains[1] = null;
  ok(m.left.bluff_limit[0] === 1 && m.act_by(0, 'bluff_limit').ok && m.left.bluff_limit[0] === 0, 'taser: one use per match');
  m.pick_by(0, 0);
  ok(['sticker', 'reset', 'oneshot', 'attention'].every(k => m.why_not(1, k) === 'taser_no_items'), 'taser bans every item (sticker · remote · 1회용 · alarm)');
  ok(m.alarm_by(1, 'cheat').why === 'taser_no_items' && m.left.attention[1] === 1, 'taser bans the alarm route too');
  ok(m.act_by(1, 'bluff', 1).ok && m.act_by(1, 'bluff', 2).ok && m.bluff_limit[1]?.used === 2, 'taser: two 의심 행동 allowed');
  ok(m.why_not(1, 'bluff', 3) === 'taser_limited' && m.bluffs_room(1) === 0, 'taser: a third 의심 행동 refused');
  ok(m.why_not(1, 'cheat') === '' && m.act_by(1, 'cheat').ok && m.bluff_limit[1]?.used === 2, 'taser: the 속임수 stays free and is not counted');
  m.pick_by(1, 2);
  ok(m.bluff_limit[1] === null && m.why_not(1, 'judge', 'detector') === 'judge_first_only' && m.judge_by(0, 'detector').ok && m.judge_by(0, 'spot:3').ok, 'taser ends at the pick; the 선공 judges');
  passRemaining(m); m.next(); m.pick_by(1, 0); m.pick_by(0, 0); passRemaining(m); m.next();
  ok(m.why_not(0, 'bluff_limit') === 'no_uses', 'no second taser use'); }
// v1.24.0 ⚠ only the 선공 judges (the 후공 turn is the one where a 속임수 is possible)
{ const m = mk(5, { p0: 0, p1: 4 }); m.brains[1] = null;
  m.pick_by(0, 0); m.act_by(1, 'cheat'); m.pick_by(1, 1);
  ok(m.judgeOpen[0] && !m.judgeOpen[1], 'only the first enters review');
  ok(m.judge_by(1, 'detector').why === 'judge_first_only' && m.judge_by(1, 'spot:0').why === 'judge_first_only', 'the second (cheat turn) cannot use 탐지기 · 거짓말탐지기');
  const r = m.judge_by(0, 'spot:4');
  ok(r.ok && r.hit && r.void && m.void_next, 'the first finds the used cheat point after losing → round void');
  ok(m.hp.join() === [m.cfg.hp, m.cfg.hp].join(), 'void round: no damage'); }
// An alarm is committed with one selected action. The presentation can hold the bell until its action event finishes.
for (const [action, spot] of [['bluff', 2], ['cheat', undefined], ['oneshot', 2]]) {
  const m = mk(6, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK);
  m.cfg.items_per_turn = 2;   // v1.29.0 the alarm + 1회용 = 2 items this turn
  const at = m.events.length;
  ok(m.left.attention[0] === 1 && m.alarm_by(0, action, spot).ok && m.bluffs_room(0) === 2 && m.left.attention[0] === 0, 'v1.28 alarm: one use per match, spent with its action');
  const events = m.events.slice(at);
  const on = events.findIndex(e => e.type === 'alarm' && e.on);
  const activity = events.findIndex(e => e.type === 'mark_unseen' && e.why === action);
  const off = events.findIndex(e => e.type === 'alarm' && !e.on);
  ok(on >= 0 && on < activity && activity < off && !m.alarm && m.marks.length === 0, 'hidden action is bracketed by the alarm');
  ok(m.alarm_by(0, 'bluff', 4).why === 'no_uses', 'a second alarm is refused (one per match)');
  ok(!m.act_by(0, 'attention', 'off').ok && m.left.attention[0] === 0, 'there is no manual switch-off');
}
{ const m = mk(6, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK);
  m.bluff_limit[0] = { used: 0, turns: 1 };
  ok(m.alarm_by(0, 'bluff', 2).why === 'taser_no_items' && m.left.attention[0] === 1 && m.bluffs_done === 0, 'v1.28 no alarm under the taser');
}
{ const m = mk(31, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK); m.act_by(0, 'bluff', 1);
  ok(m.why_not(0, 'reset', [1, 2]) === 'reset_bluff' && m.why_not(0, 'reset', [2, 3]) === '', 'remote excludes only the bluffed object'); }
{ const m = mk(32, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK); m.act_by(0, 'cheat');
  ok(m.why_not(0, 'reset') === 'after_cheat', 'remote must precede the cheat'); }
// Detection consumes one use per item per turn, even with uses left in the match.
{ const m = mk(6, { humanFirst: true, p1: 2 }); m.brains[1] = null;
  m.pick_by(0, 2); m.pick_by(1, 0);
  ok(m.judge_by(0, 'spot:4').ok && m.left.expose[0] === 2, 'first can inspect an unmarked object');
  ok(m.judge_by(0, 'spot:2').why === 'used_this_turn', 'first cannot inspect another object on this turn');
  ok(m.judge_by(0, 'detector').ok, 'different inspection item is still available');
  ok(!m.ask && !m.void_next, 'review ends after both available items are used');
  m.next(); m.pick_by(1, 2); m.pick_by(0, 0); passRemaining(m); m.next();
  m.pick_by(0, 2); m.pick_by(1, 0);
  const hit = m.judge_by(0, 'spot:2');
  ok(hit.ok && hit.hit && !hit.void && m.point_found[1], 'next turn allows another scan and a clean-round hit leaves the result intact');
  m.next(); m.pick_by(1, 2); m.pick_by(0, 0); passRemaining(m); m.next();
  m.pick_by(0, 2); m.pick_by(1, 0);
  ok(m.why_not(0, 'judge', 'spot:2') === 'already_found', 'a removed object cannot be scanned again');
  passRemaining(m); }
{ const m = mk(12, { humanFirst: true, p1: 3 }); m.act_by(0, 'magnify', 1); m.pick_by(0, 0); ok(m.why_not(1, 'reset', [1, 2]) === 'magnified' && m.why_not(1, 'reset', [2, 3]) === '', 'remote excludes the watched object only'); }

// 5. dial: damage = dial · v1.20.0 ⚠ max 2, each player raises it once per match, up only
{ const m = mk(7, { humanFirst: true }); ok(m.why_not(0, 'dial', 3) === 'bad_value', 'v1.20 dial max 2'); ok(m.act_by(0, 'dial', 2).ok, 'dial 2');
  ok(m.why_not(0, 'dial', 2) === 'dial_cool', 'the dial has a two-turn cooldown'); m.pick_by(0, 1);
  ok(m.why_not(1, 'dial', 2) === 'dial_floor', 'second: already at 2'); ok(m.why_not(1, 'dial', 1) === 'dial_floor', 'second cannot lower'); m.pick_by(1, 0); // paper beats rock: human wins
  passRemaining(m);
  ok(m.hp[1] === m.cfg.hp - 2 && m.dial_next[0] > 0 && m.dial_next[1] === 0, 'dial 2 → 2 lives, only my use spent'); }
// 6. v1.29.0 ⚠ swap: asked after both picks, before the result (the 선공 only, 1 use)
{ const m = mk(8, { humanFirst: true, autoSwap: false }); m.brains[1] = null;
  ok(m.why_not(0, 'swap') === 'swap_before_result', 'swap: not before the picks');
  m.pick_by(0, 2); ok(m.act_by(1, 'cheat').card === 2, 'the peek sees the card really played'); m.pick_by(1, 0);
  ok(m.phase === Phase.SWAP && m.actor() === 0 && m.why_not(1, 'swap', 0) === 'swap_before_result', 'swap: the 선공 is asked, the 후공 cannot');
  ok(m.why_not(0, 'swap', 2) === 'same_card' && m.why_not(0, 'swap', 1) === '', 'swap: another card type only');
  ok(m.swap_by(0, 1).ok && m.swapped && m.picked[0] === 1 && m.shown === 2 && m.result === 1 && m.left.swap[0] === 0, 'swap: 보 replaces 가위 in the dark and beats 바위'); }
{ const m = mk(15, { humanFirst: true, autoSwap: false }); m.brains[1] = null;
  m.pick_by(0, 0); m.pick_by(1, 1); ok(m.phase === Phase.SWAP && m.swap_by(0, 'pass').ok && !m.swapped && m.phase === Phase.REVEALED && m.left.swap[0] === 1, 'swap: pass keeps it for later');
  passRemaining(m); m.next(); m.pick_by(1, 0); m.pick_by(0, 0); ok(m.phase === Phase.SWAP && m.actor() === 1 && m.why_not(0, 'swap', 1) === 'swap_before_result', 'swap: the 후공 is never asked (the opponent 선공 is)'); }
{ const m = mk(16, { humanFirst: true, autoSwap: false }); m.brains[1] = null; m.left.swap[0] = 0;
  m.pick_by(0, 0); m.pick_by(1, 1); ok(m.phase === Phase.REVEALED, 'swap: no question without a use left'); }
// v1.29.0 AI: answers the question from public facts (its own card + the opponent's 「!」)
{ let used = 0, fair = 0;
  for (let seed = 1; seed <= 300; seed++) { const m = mk(seed, { humanFirst: false, autoSwap: false }); m.brains[1] = new AiBrain('high');
    until(m, Phase.SECOND_PICK); const mine = m.picked[1]; m.act_by(0, 'bluff', 3); m.pick_by(0, 0);
    for (let i = 0; i < 100 && m.phase === Phase.SWAP; i++) m.tick(0.05);
    if (m.swapped) { used++; if (m.picked[1] === 2 && mine === 0 || m.picked[1] !== mine) fair++; } }
  ok(used > 0 && fair === used, `AI swap: used ${used}/300 after a visible 「!」, always to another card`); }
// v1.29.0 ⚠ per-turn item limit (default 1)
{ const m = mk(17, { humanFirst: false, p0: 0 }); until(m, Phase.SECOND_PICK);
  ok(m.item_limit === 1 && m.act_by(0, 'sticker', 0).ok && m.items_full(0), 'item limit: one item fills the turn');
  ok(m.why_not(0, 'reset') === 'item_turn_limit' && m.why_not(0, 'oneshot', 2) === 'item_turn_limit' && m.alarmIssue(0, 'cheat') === 'item_turn_limit', 'item limit: other items refused');
  ok(m.why_not(0, 'cheat') === '' && m.act_by(0, 'bluff', 2).ok, 'item limit: 속임수 and 의심 행동 are not items');
  m.pick_by(0, 0); passRemaining(m); m.next(); ok(m.items_used.join() === '0,0' && !m.items_full(0), 'item limit: a new turn starts at 0'); }
{ const m = mk(18, { humanFirst: true, autoSwap: false }); m.brains[1] = null; m.cfg.items_per_turn = 1;
  ok(m.act_by(0, 'block').ok && m.items_full(0), 'item limit: the 선공 too'); m.pick_by(0, 0); m.pick_by(1, 1);
  ok(m.why_not(0, 'swap', 2) === '' && m.swap_by(0, 2).ok, 'item limit: the 합선기 is not counted');
  ok(m.judgeItemIssue(0, 'detector') === '' && m.judgeItemIssue(0, 'expose') === '', 'item limit: 거짓말탐지기 · 탐지기 are not counted'); }
{ const m = mk(19, { humanFirst: false, p0: 0 }); m.cfg.items_per_turn = 0; until(m, Phase.SECOND_PICK);
  ok(m.act_by(0, 'sticker', 0).ok && m.why_not(0, 'reset') === '' && !m.items_full(0), 'item limit 0 = no limit'); }
// 7. block, remote reset, magnifier
{ const m = mk(9, { humanFirst: true, p1: 3 }); m.act_by(0, 'block'); m.pick_by(0, 0);   // v1.21.0 no magnifier here (it now stops 딴짓)
  ok(m.why_not(1, 'cheat') === 'blocked' && m.why_not(1, 'attention') === '', 'block stops cheat and allows the alarm'); ok(m.why_not(1, 'bluff', 3) === 'point_here', 'bluff on point refused');
  ok(m.act_by(1, 'bluff', 1).ok, 'bluff ok under block'); }
{ const m = mk(10, { humanFirst: true, p1: 2 }); m.brains[1] = null;
  m.pick_by(0, 2); m.pick_by(1, 0); m.judge_by(0, 'spot:2'); passRemaining(m); m.next();
  m.pick_by(1, 0); m.pick_by(0, 0); passRemaining(m); m.next();
  m.pick_by(0, 0);
  ok(m.why_not(1, 'reset', [2, 3]) === 'removed_object', 'detected and removed object cannot be selected');
  ok(m.act_by(1, 'reset').ok, 'AI can reset two remaining objects');
  const event = m.events.find(e => e.type === 'reset');
  ok(!event.chosen.includes(2) && m.point[1] === 2 && m.point_found[1] && m.revealed_spots[1].has(2), 'AI does not restore the removed object or move a point outside its pair');
}
// v1.28.0 ⚠ (user "속임수 물건에 돋보기 썻는데 왜 속임수 가능한 것 같지?") the watched object takes no 속임수 either
{ const m = mk(11, { humanFirst: true, p1: 3 }); m.brains[1] = null; m.act_by(0, 'magnify', 3); m.pick_by(0, 0);
  ok(m.why_not(1, 'cheat') === 'magnified_no_cheat' && m.alarm_by(1, 'cheat').why === 'magnified_no_cheat' && !m.cheated, 'magnifier on the cheat object: no 속임수 (also via the alarm)');
  ok(m.left.attention[1] === 1 && m.act_by(1, 'bluff', 1).ok, 'the refused alarm spends nothing; other objects still take 의심 행동'); }
{ const m = mk(13, { humanFirst: true, p1: 3 }); m.brains[1] = null; m.act_by(0, 'magnify', 2); m.pick_by(0, 0);
  ok(m.why_not(1, 'oneshot', 2) === 'magnified_no_cheat' && m.why_not(1, 'bluff', 2) === 'magnified_no_bluff', 'watched object: no 1회용 and no 의심 행동');
  ok(!m._oneshot_targets(1).includes(2), 'the random 1회용 place skips the watched object');
  ok(m.why_not(1, 'cheat') === '' && m.act_by(1, 'cheat').ok, 'a cheat object that is not watched still works'); }
// v1.28.0 ⚠ 합선기 2 uses per match
{ const m = mk(14, { humanFirst: true }); ok(m.left.swap[0] === 1 && m.left.swap[1] === 1, 'v1.29 swap: 1 use per match'); }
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
{ const m = mk(22, { humanFirst: true, mode: 'dice', autoSwap: false }); m.brains[1] = null;   // v1.29.0 dice swap after both rolls
  m.pick_by(0, 'roll'); const real = m.picked[0].dice[0]; const r = m.act_by(1, 'cheat'); ok(!r.card.fake && r.card.dice[0] === real, 'dice: the peek sees the real die');
  m.pick_by(1, 5); ok(m.phase === Phase.SWAP && m.why_not(0, 'swap', 7) === 'bad_arg' && [1, 2, 3, 4, 5, 6].every(e => m.why_not(0, 'swap', e) === ''), 'dice swap: any eye 1–6');
  ok(m.swap_by(0, 6).ok && m.picked[0].dice[0] === 6 && m.shown.dice[0] === real && m.result === 1, 'dice swap: my die becomes 6 in the dark and beats 5'); }
// 10. 1회용 속임수 (oneshot, web game rules; the player picks the object)
{ const m = mk(31, { humanFirst: false, p0: 0 }); m.point_found[0] = true; until(m, Phase.SECOND_PICK);
  ok(m.why_not(0, 'cheat') === 'point_found' && m.why_not(0, 'oneshot', 2) === '', 'oneshot: allowed when the point is found');
  ok(m.why_not(0, 'oneshot', 0) === 'point_here', 'oneshot: not on the point'); ok(m.why_not(0, 'oneshot', 9) === 'bad_spot', 'oneshot: bad spot');
  const r = m.act_by(0, 'oneshot', 2); ok(r.ok && r.card === m.picked[1] && m.oneshot_spot === 2 && m.marks.includes(2), 'oneshot: peeks, marks the chosen object');
  ok(m.why_not(0, 'oneshot', 3) === 'done' && m.left.oneshot[0] === 0, 'oneshot: once'); }
{ const m = mk(32, { humanFirst: true, p1: 4 }); m.act_by(0, 'block'); m.pick_by(0, 2); ok(m.why_not(1, 'oneshot', 1) === 'blocked', 'oneshot: stopped by 전파차단기'); }
{ const m = mk(33, { p1: 4 }); m.brains[1] = null;
  m.pick_by(0, 2); m.act_by(1, 'oneshot', 1); m.pick_by(1, 0);
  const t = m.judge_by(0, 'spot:1'); ok(t.ok && t.hit && t.void, 'v1.24.0 the first detects the temporary point → void');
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
// v1.24.0 the first can inspect any outcome; the polygraph detects the second player's cheat
for (const [secondCard, result] of [[0, 0], [1, -1], [2, 1]]) {
  const m = mk(75, { p0: 3, p1: 4 }); m.brains[1] = null;
  ok(m.why_not(0, 'judge', 'detector') === 'after_result', 'cannot inspect before reveal');
  m.pick_by(0, 0); m.act_by(1, 'cheat'); m.pick_by(1, secondCard);
  ok(m.judgeOpen[0] && !m.judgeOpen[1] && m.result === result, 'only first has review after a win, draw or loss');
  const polygraph = m.judge_by(0, 'detector');
  ok(polygraph.ok && polygraph.cheated && !m.voidedInspection, 'polygraph detects the second player’s cheat without voiding');
  const inspection = m.judge_by(0, 'spot:3');
  ok(inspection.ok && !inspection.hit && !inspection.void, 'a scan of an empty object leaves the result intact');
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
    m.first = 0; m.second = 1;   /* v1.24.0 the judging seat is the 선공 */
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
