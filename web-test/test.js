// VERSION: v0.3.0 — 2026-12-17 — 숫자패 5장/스킬 2종 제한/교환패 엿보기/피드 테스트 (이전 v0.2.0 — — 코어 규칙/AI 자기대전 검증 (node test.js). 선택 엿보기 삭제·편향 2~3장·일부 패 엿보기 테스트 반영
const GM = require('./core.js');
GM.Logger.setLevel('WARN');
let fail = 0; const ok = (c, msg) => { if (!c) { fail++; console.error('FAIL:', msg); } };
const C = (r) => (typeof r === 'number' ? { id: 'x' + r, r, s: '♠' } : { id: r, r });
// 1) 상성 표
ok(GM.beats(C(9), C(2)) === 1 && GM.beats(C(3), C(3)) === 0, 'number compare');
ok(GM.beats(C('K'), C(9)) === 1 && GM.beats(C(9), C('K')) === -1, 'K beats number');
ok(GM.beats(C('A'), C('K')) === 1 && GM.beats(C('K'), C('A')) === -1, 'A beats K');
ok(GM.beats(C(2), C('A')) === 1 && GM.beats(C('A'), C(9)) === -1, 'number beats A');
// 2) 자기대전 시뮬레이션 (종료/정합성)
const N = 400; let t0 = Date.now(), stats = { games: 0, rounds: 0, cheats: 0, visible: 0, hits: 0, misses: 0, advWins: 0, p0: 0, bias: 0 };
for (let seed = 1; seed <= N; seed++) {
  const m0 = { rng: GM.mulberry32(seed) };
  const m = GM.createMatch({ seed, loadouts: [GM.AI.randomLoadout(m0), GM.AI.randomLoadout(m0)] });
  let guard = 0;
  while (!m.over && guard++ < 50) {
    const g = GM.startGame(m); GM.AI.prepare(m, g.adv); GM.AI.prepare(m, 1 - g.adv); GM.doShuffle(m);
    ok(g.hand[0].length === 5 && g.hand[1].length === 5 && g.deck[0].length === 27, 'draw sizes (hand 5)');
    let r = 0;
    while (g.phase !== 'gameover' && r++ < 20) {
      GM.AI.turn(m, g.adv); GM.AI.turn(m, 1 - g.adv);
      ok(g.phase === 'tamper', 'phase tamper');
      GM.AI.tamper(m, 0); GM.AI.tamper(m, 1); GM.AI.accuse(m, 0); GM.AI.accuse(m, 1);
      const out = GM.reveal(m); ok(!!out, 'reveal'); stats.rounds++;
      if (g.phase === 'result') GM.nextRound(m);
    }
    ok(g.phase === 'gameover', 'game terminates');
    ok(m.gauge.every((x) => x >= 0 && x <= GM.GAUGE_MAX) && m.detectsLeft.every((x) => x >= 0), 'gauge/detects bounds');
    if (g.result.gameWinner === g.adv) stats.advWins++; stats.games++;
    g.acts.forEach((a) => { if (a.cheat) { stats.cheats++; a.visible && stats.visible++; } });
  }
  ok(m.over, 'match over seed=' + seed);
}
console.log(`SIM matches=${N} games=${stats.games} rounds=${stats.rounds} avgRounds/game=${(stats.rounds / stats.games).toFixed(2)} advWinRate=${(stats.advWins / stats.games).toFixed(3)} cheatsUsed=${stats.cheats} visible=${stats.visible} ms=${Date.now() - t0}`);
// 3) 편향 드로우 효과 (행운 셔플 on/off 평균 숫자)
function avgHand(bias) { let s = 0, n = 0; for (let seed = 1; seed <= 300; seed++) { const m = GM.createMatch({ seed, loadouts: [{ specialty: 'swap' }, { specialty: 'swap' }], firstAdv: 0 }); const g = GM.startGame(m); if (bias) GM.useCheat(m, 0, 'bias_self'); GM.doShuffle(m); g.hand[0].forEach((c) => { s += c.r; n++; }); } return s / n; }
const a0 = avgHand(false), a1 = avgHand(true); console.log(`BIAS avgRank off=${a0.toFixed(2)} on=${a1.toFixed(2)}`); ok(a1 > a0 + 0.2, 'bias raises average (2~3 cards only)');
// 4) 탐지 규칙 시나리오
(function () {
  const m = GM.createMatch({ seed: 7, loadouts: [{ specialty: 'swap' }, { specialty: 'extra_exchange' }], firstAdv: 0 });
  const g = GM.startGame(m); GM.doShuffle(m);
  // 상대(1)가 가짜 의심행동 → 내(0)가 헛탐지 → 상대 게이지 -2
  m.gauge[1] = 2; ok(GM.fakeAction(m, 1).ok, 'fake ok at gauge2'); m.gauge[1] = 3; g.fakeRound[1] = false; ok(!GM.fakeAction(m, 1).ok, 'fake disappears at gauge>=3');
  m.gauge[1] = 2; const before = m.detectsLeft[0]; const r = GM.accuse(m, 0, 'peek_hand'); ok(!r.hit && m.detectsLeft[0] === before - 1 && m.gauge[1] === 1, 'miss on fake: detects-1, foe gauge-2 (clamped to min 1)');
  // 특기는 의심행동 없음 + 게이지 불변, 무관 탐지(blind)로만 적중, 매치당 1회
  GM.pick(m, 0, g.hand[0][0].id); GM.pick(m, 1, g.hand[1][0].id);
  m.loadout[1].specialty = 'peek_hand'; const u = GM.useCheat(m, 1, 'peek_hand'); ok(u.ok && !u.visible && m.gauge[1] === 1, 'specialty: no visible, gauge unchanged'); ok(u.info.length === 3 && g.known[1].size === 3, 'peek shows exactly 3 cards, remembered');
  const h = GM.accuse(m, 0, 'peek_hand'); ok(h.hit && h.blind && m.banned[1].has('peek_hand') && m.blindUsed[0], 'blind hit bans cheat');
  ok(GM.canAccuse(m, 0) === 'blind_used', 'blind only once per match');
  // 게이지 가득 → 일반 속임수 불가
  m.gauge[0] = 5; ok(GM.checkCheat(m, 0, 'bias_foe') !== null || m.g.phase !== 'shuffle', 'gauge full blocks (phase or gauge)'); ok(GM.checkCheat(m, 0, 'bias_foe') === 'gauge_full' && GM.checkCheat(m, 0, 'swap') !== 'gauge_full', 'gauge_full blocks normal cheat');
})();
// 5) 편향 적용 장수 (2~3장) 및 peek_pick 삭제 확인
ok(!GM.CHEATS.peek_pick && GM.CHEAT_IDS.length === 6, 'peek_pick removed, peek_exch added: 6 cheats');
{ const seen = new Set(); const logs = []; GM.Logger.sinks.push((l, line) => { const mm = /biasedCards=(\d)/.exec(line); if (mm && +mm[1] > 0) seen.add(+mm[1]); }); GM.Logger.setLevel('INFO'); const sink = GM.Logger.sinks.length;
  for (let seed = 1; seed <= 40; seed++) { const m = GM.createMatch({ seed, loadouts: [{ specialty: 'swap' }, { specialty: 'swap' }], firstAdv: 0 }); GM.startGame(m); GM.useCheat(m, 0, 'bias_self'); GM.doShuffle(m); }
  GM.Logger.setLevel('WARN'); console.log('BIASED_CARDS seen=' + [...seen].sort().join(',')); ok([...seen].every((x) => x === 2 || x === 3) && seen.size === 2, 'biased cards are 2 or 3'); }
// 6) 스킬 2종 제한 / 교환패 엿보기 / 피드 비공개
{ const m = GM.createMatch({ seed: 11, loadouts: [{ specialty: 'swap' }, { specialty: 'bias_foe' }], firstAdv: 0 }); const g = GM.startGame(m); GM.doShuffle(m);
  ok(GM.checkCheat(m, 1, 'peek_exch') === 'phase' || GM.checkCheat(m, 1, 'peek_exch') === 'nothing_to_peek', 'peek_exch needs foe exchange');
  ok(GM.exchange(m, 0, [g.hand[0][0].id, g.hand[0][1].id]).ok, 'exchange 2 cards'); GM.pick(m, 0, g.hand[0][2].id);
  const r = GM.useCheat(m, 1, 'peek_exch'); ok(r.ok && r.info.length === 2 && g.known[1].size === 2, 'peek_exch shows 2~3 of foe exchanged cards (here 2 available)');
  ok(m.skills[1].size === 1, 'extra skill slot used (specialty excluded)'); m.skills[1].add('bias_self'); ok(GM.checkCheat(m, 1, 'peek_hand') === 'skill_limit', 'third extra skill blocked (max 2 extra)'); ok(GM.checkCheat(m, 1, 'bias_foe') !== 'skill_limit', 'specialty always allowed');
  GM.pick(m, 1, g.hand[1][0].id);
  ok(m.feed.filter((e) => /카드 제출/.test(e.pub || '')).every((e) => !/[♠♥♦♣]/.test(e.pub)), 'feed pub hides submitted card');
  ok(m.feed.some((e) => e.side === 0 && /패교환: .*→/.test(e.priv)), 'feed priv shows own exchange detail'); }
{ const m = GM.createMatch({ seed: 3, loadouts: [{ specialty: 'swap' }, { specialty: 'swap' }], firstAdv: 0, handSize: 6 }); GM.startGame(m); GM.doShuffle(m); ok(m.g.hand[0].length === 6, 'handSize configurable'); }
// 7) 발각률 = 게이지/5, 시작 게이지 1, 매치 중 초기화 없음
{ let v1 = 0, v3 = 0, N = 2000; for (let i = 1; i <= N; i++) { for (const gg of [1, 3]) { const m = GM.createMatch({ seed: i, loadouts: [{ specialty: 'swap' }, { specialty: 'swap' }], firstAdv: 0 }); ok(m.gauge[0] === 1, 'gauge starts at 1'); GM.startGame(m); m.gauge[0] = gg; const r = GM.useCheat(m, 0, 'bias_self'); if (r.visible) (gg === 1 ? v1++ : v3++); } }
  console.log(`VISRATE gauge1=${(v1 / N).toFixed(3)} (exp .20) gauge3=${(v3 / N).toFixed(3)} (exp .60)`); ok(Math.abs(v1 / N - 0.2) < 0.04 && Math.abs(v3 / N - 0.6) < 0.04, 'visibility = gauge/5');
  const m = GM.createMatch({ seed: 5, loadouts: [{ specialty: 'swap' }, { specialty: 'swap' }], firstAdv: 0 }); GM.startGame(m); m.gauge[0] = 3; GM.startGame(m); ok(m.gauge[0] === 3, 'gauge not reset between games'); }
console.log(fail ? `FAILED ${fail}` : 'ALL TESTS PASSED'); process.exit(fail ? 1 : 0);
