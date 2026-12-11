// VERSION: v1.28.0 — 2026-12-11 — taser check follows the v1.28.0 rule (items refused, only 의심 행동 counted); the judge checks are still the pre-v1.24 rule (stale, see HANDOFF)
// VERSION: v1.13.0 — 2026-12-07 — item-effect overlap audit (user 2026-12-07 "이런 아이템 효과들이 겹칠 경우의 수를 모두 계산해서
//   버그 확인하고 있으면 수정해"): every combination of the first player's items (전파차단기 · 테이저건 · 합선기 · 돋보기 at the point /
//   elsewhere) × a running taser on either seat (0 / 1 / 2 actions already used) × a found point × every second-player sequence of up
//   to 2 moves (+ sampled 3-move ones) out of 속임수 · 경보(arm/off) · 1회용 · 딴짓 · 리모컨 · 스티커 (at the point / elsewhere) ×
//   every judge choice (넘어가기 · 거짓말탐지기 · 탐지기 at the point / 1회용 place / sticker place / elsewhere) × rps / dice.
//   Both seats are driven by hand (no AI). Each round is checked against the invariants below; a failure prints the combination.
// Run: node tests/overlap.test.mjs [triples=4000]
// Research/educational game demo — not gambling advice.
import { setLogLevel } from '../web/log.js';
import { GambleMatch, AiBrain, Phase, RULES } from '../web/rules.js';
setLogLevel('ERROR');
const SPOTS = ['술잔', '술병', '담뱃갑', '라이터', '수첩', '시계'];
const T0 = Date.now();
let rounds = 0, checks = 0, fails = 0;
const failSeen = new Map();
function bad(name, combo, extra = '') {
  fails++; const k = name; if (!failSeen.has(k)) failSeen.set(k, { n: 0, ex: combo + (extra ? ' · ' + extra : '') }); failSeen.get(k).n++;
}
const ck = (cond, name, combo, extra) => { checks++; if (!cond) bad(name, combo, extra); };

// a fresh round: seat F first, both seats human, given points
function mk(mode, F, pre) {
  const b = new AiBrain('mid'); const m = new GambleMatch(); m.setup(7 + rounds, null, b, { spot_names: SPOTS, mode, hp: 9 });
  m.brains = [null, null]; m.start_first = F; m.point = [1, 2]; m.round_index = -1; m.round_count = 0; m.events = []; m._cursor = 0;
  m._begin_round();
  for (const s of [0, 1]) if (pre.taser[s] >= 0) m.bluff_limit[s] = { turns: 1, used: pre.taser[s] };
  if (pre.found) m.point_found[m.second] = true;
  return m;
}
// one move = [label, (m, ctx) → result]; ctx keeps the places in use
const S = (m) => m.second, Fp = (m) => m.first;
const otherSpot = (m, s, avoid = []) => { for (let i = 0; i < m.spots; i++) if (i !== m.point[s] && !avoid.includes(i)) return i; return -1; };
const FIRST_OPS = [
  ['block', (m) => m.act_by(Fp(m), 'block')],
  ['taser', (m) => m.act_by(Fp(m), 'bluff_limit')],
  ['swap', (m) => m.dice ? m.swap_by(Fp(m), 4) : m.swap_by(Fp(m), m._avail_list(Fp(m))[0])],
  ['magnify@pt', (m) => m.act_by(Fp(m), 'magnify', m.point[S(m)])],
  ['magnify@x', (m) => m.act_by(Fp(m), 'magnify', otherSpot(m, S(m)))],
];
const SECOND_OPS = [
  ['cheat', (m) => m.act_by(S(m), 'cheat')],
  ['alarm_bluff', m => m.alarm_by(S(m), 'bluff', otherSpot(m, S(m), m.marks))],
  ['alarm_cheat', m => m.alarm_by(S(m), 'cheat')],
  ['oneshot', (m, c) => { const sp = otherSpot(m, S(m), [...m.marks, c.stickerAt]); c.oneshotAt = sp; return m.act_by(S(m), 'oneshot', sp); }],
  ['oneshot@sticker', (m, c) => { const sp = c.stickerAt >= 0 && c.stickerAt !== m.point[S(m)] ? c.stickerAt : otherSpot(m, S(m), m.marks); c.oneshotAt = sp; return m.act_by(S(m), 'oneshot', sp); }],
  ['bluff', (m, c) => m.act_by(S(m), 'bluff', otherSpot(m, S(m), [...m.marks, c.oneshotAt]))],
  ['reset', (m) => m.act_by(S(m), 'reset')],
  ['sticker@pt', (m, c) => { c.stickerAt = m.point[S(m)]; return m.act_by(S(m), 'sticker', m.point[S(m)]); }],
  ['sticker@x', (m, c) => { const sp = otherSpot(m, S(m), m.marks); c.stickerAt = sp; return m.act_by(S(m), 'sticker', sp); }],
];
const JUDGES = ['pass', 'detector', 'spot:pt', 'spot:oneshot', 'spot:sticker', 'spot:x'];

function play(mode, F, pre, firstOps, secOps, judge) {
  rounds++;
  const m = mk(mode, F, pre), ctx = { stickerAt: -1, oneshotAt: -1 };
  const combo = `${mode} first=${F} pre=taser${pre.taser.join('/')}${pre.found ? '+found' : ''} | ${firstOps.map(o => o[0]).join('+') || '-'} | ${secOps.map(o => o[0]).join('+') || '-'} | judge=${judge}`;
  const s = m.second, f = m.first;
  const taserS = () => m.bluff_limit[s] ? m.bluff_limit[s].used : -1;
  try {
    // ---- first player's items, then the pick
    for (const [name, fn] of firstOps) {
      const kind = name === 'taser' ? 'bluff_limit' : name.startsWith('magnify') ? 'magnify' : name;
      const w = name === 'swap' ? m.why_not(f, 'swap', m.dice ? 4 : m._avail_list(f)[0]) : name.startsWith('magnify') ? m.why_not(f, 'magnify', name === 'magnify@pt' ? m.point[s] : otherSpot(m, s)) : m.why_not(f, kind);
      const r = fn(m, ctx); ck(!!r.ok === (w === ''), 'act ok ⇔ why_not empty (first)', combo, `${name} w=${w}`);
      if (pre.taser[f] >= 2 && name !== 'magnify@x' && name !== 'magnify@pt') ck(!r.ok, 'taser: a 3rd action of the first player is refused', combo, name);
    }
    const fc = m.dice ? 'roll' : m._avail_list(f).find(c => c !== m.swap_to);
    ck(m.pick_by(f, fc).ok, 'first pick allowed after any item', combo);
    ck(m.phase === Phase.SECOND_PICK, 'second pick phase after the first pick', combo);
    // ---- second player's moves
    const blocked = m.blocked;
    for (const [name, fn] of secOps) {
      const before = { marks: m.marks.length, used: taserS(), alarmUses: m.left.attention[s] };
      const alarm = name.startsWith('alarm_');
      const r = fn(m, ctx);
      ck(m.marks.length <= RULES.MAX_MARKS, 'at most 3 「!」 marks', combo);
      if (m.bluff_limit[s]) ck(m.bluff_limit[s].used <= RULES.BLUFF_LIMIT_ALLOWED, 'taser: at most 2 actions', combo, name);
      if (r.ok && (name === 'cheat' || name === 'alarm_cheat' || name.startsWith('oneshot'))) ck(!blocked, '전파차단기 stops 속임수 / 경보 / 1회용', combo, name);
      if (r.ok && (name === 'cheat' || name === 'alarm_cheat')) ck(!m.point_found[s], 'a found point cannot be used (속임수 / 경보)', combo, name);
      if (r.ok && name === 'reset') ck(m.events.filter(e => e.type === 'reset').at(-1).chosen.every(spot => !m.resetIssue(s, spot)), 'remote only resets eligible objects', combo);
      if (r.ok && alarm) ck(m.marks.length === before.marks && !m.alarm && m.left.attention[s] === before.alarmUses - 1, 'alarm conceals exactly one action and ends', combo);
      if (r.ok && name === 'cheat') ck(m.marks.includes(m.point[s]), 'a plain cheat marks the point', combo);
      // v1.28.0 ⚠ taser: no item goes through (alarm · 1회용 · sticker · remote), only 의심 행동 is counted, the plain 속임수 is free
      if (r.ok && m.bluff_limit[s]) ck(!alarm && !name.startsWith('oneshot') && name !== 'sticker' && name !== 'reset' && taserS() === before.used + (name === 'bluff' || name.startsWith('bluff') ? 1 : 0), 'taser: items refused, only 의심 행동 counted', combo, name);
    }
    // 돋보기: a mark on the watched place tells real vs 딴짓 (the second's marks only)
    if (m.magnify) { const sp = m.magnify.spot, by = m.mark_by[sp];
      ck(!!m.magnify.saw === (m.marks.includes(sp) && by === s), '돋보기 sees a mark on its place', combo, `saw=${m.magnify.saw} marked=${m.marks.includes(sp)}`); }
    const sc = m.dice ? (m.cheated ? 4 : 'roll') : m._avail_list(s)[0];
    ck(m.pick_by(s, sc).ok, 'second pick allowed after any move', combo);
    ck(!m.alarm, 'alarm never carries into the pick', combo);
    ck(m.bluff_limit[s] === null, 'taser expires when the target picks', combo);
    ck(m.phase === Phase.REVEALED, 'revealed after both picks', combo);
    if (!m.dice && m.swap_to >= 0) ck(m.picked[f] === m.swap_to && m.shown !== m.swap_to, '합선기: the real card is shown at the result', combo);
    ck(!m.judgeOpen[f] && m.judgeOpen[s], 'only the second player may review every result', combo);
    ck(m.why_not(f, 'judge', 'detector') === 'judge_second_only', 'first player cannot use the polygraph', combo);
    ck(m.why_not(f, 'judge', 'spot:' + m.point[s]) === 'judge_second_only', 'first player cannot scan a spot', combo);
    const ri = m.round_index;
    if (judge === 'detector') {
      const r = m.judge_by(s, 'detector');
      ck(r.ok && r.cheated === m.swapped, 'polygraph detects the first player’s swap', combo);
    } else if (judge.startsWith('spot:')) {
      const spot = judge === 'spot:pt' ? m.point[f] : otherSpot(m, f);
      const r = m.judge_by(s, 'spot:' + spot);
      ck(r.ok && r.hit === (spot === m.point[f]) && !r.void, 'scan checks the first player’s object without voiding', combo);
      ck(m.why_not(s, 'judge', 'spot:' + ((spot + 1) % m.spots)) === 'used_this_turn', 'one scan per turn', combo);
    }
    if (m.judgeOpen[s]) m.judge_by(s, 'pass');
    ck(!m.ask && !m.void_next, 'the judge ends and the result stands', combo);
    if (m.is_over()) { ck(!m.alarm, 'the match end stops the alarm', combo); return; }
    const v = m.void_next, r = m.next();
    ck(r.ok, 'next round starts', combo);
    ck(m.phase === Phase.FIRST_PICK, 'next round at the first pick', combo);
    ck(m.round_index === (v ? ri : ri + 1), 'a void round replays the same round', combo);
    ck(!m.magnify && !m.sticker && !m.blocked && m.swap_to === -1 && m.marks.length === 0, 'round effects cleared', combo);
    ck(!m.alarm, 'alarm never carries over to the next round', combo);
    for (const t of [0, 1]) if (m.bluff_limit[t]) ck(m.bluff_limit[t].turns <= RULES.BLUFF_LIMIT_TURNS, 'taser lasts at most 2 turns', combo);
  } catch (e) { bad('exception: ' + e.message, combo); }
}

// ---- enumerate
const subsets = (arr) => arr.reduce((acc, x) => acc.concat(acc.map(a => [...a, x])), [[]]);
const firstSets = subsets(FIRST_OPS).filter(set => set.filter(o => o[0].startsWith('magnify')).length <= 1);
const seqs2 = [[]]; for (const a of SECOND_OPS) { seqs2.push([a]); for (const b of SECOND_OPS) seqs2.push([a, b]); }
const pres = []; for (const t0 of [-1, 0, 2]) for (const t1 of [-1, 0, 1, 2]) for (const found of [false, true]) pres.push({ taser: [t0, t1], found });
for (const mode of ['rps', 'dice']) for (const F of [0, 1]) for (const pre of pres) for (const fs of firstSets) for (const ss of seqs2) for (const j of JUDGES) play(mode, F, pre, fs, ss, j);
// sampled 3-move sequences
let seed = 12345; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
const TRIPLES = Number(process.argv[2] || 4000);
for (let i = 0; i < TRIPLES; i++) {
  const ss = [0, 1, 2].map(() => SECOND_OPS[rnd(SECOND_OPS.length)]), fs = firstSets[rnd(firstSets.length)], pre = pres[rnd(pres.length)];
  play(rnd(2) ? 'dice' : 'rps', rnd(2), pre, fs, ss, JUDGES[rnd(JUDGES.length)]);
}
console.log(`overlap audit: rounds=${rounds} checks=${checks} fails=${fails} kinds=${failSeen.size} ms=${Date.now() - T0}`);
for (const [k, v] of failSeen) console.log(`  FAIL ×${v.n}  ${k}\n        e.g. ${v.ex}`);
process.exit(fails ? 1 : 0);
