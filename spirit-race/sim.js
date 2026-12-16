// VERSION: v0.4.0 — 2026-12-16 — 순위(3위 이내) 승리 방식으로 요약 지표 변경(성향별 승리 진입률, 최종 전투력 분포, 잔액/드랍)
// v0.3.0 — (뽑기/아이템/던전 등급 규칙 반영; sim 은 AI 전용이라 코드 변경 없음)
// v0.2.0 — (파티 규칙 반영) AI 10명 자동 대전 밸런스 시뮬레이터 (브라우저/Node 공용)
// 사용: node sim.js [게임수=200] [seed]
(function () {
  'use strict';
  const SR = (globalThis.SR = globalThis.SR || {});

  // 모든 참가자를 AI로 돌려 한 판을 끝까지 진행. 로그는 INFO 이상만 버퍼에 남기므로 대량 실행 시 WARNING 으로 낮춤.
  function runGame(userCfg, seed) {
    const cfg = Object.assign({}, userCfg, { seed });
    const S = SR.newGame(cfg);
    S.players[0].isHuman = false; S.players[0].personality = 'econ'; S.players[0].name = 'P0';
    const curve = [];
    while (!S.over) {
      SR.beginRound(S);
      SR.resolveRound(S, []);
      curve.push(S.lastRanking.map((r) => r.power));
    }
    return { S, curve };
  }

  // 여러 판을 돌려 요약. v0.4.0: 12라운드 종료 시 순위 3위 이내가 승리 → 성향별 '승리 진입률'(= 승리 수 / 해당 성향 참가자 수)을 비교
  function runMany(userCfg, n, baseSeed) {
    const prevLevel = SR.Logger.level; SR.Logger.level = SR.LEVELS.WARNING;
    const t0 = Date.now();
    const winBy = {}, headBy = {}, powBy = {}, powTop = [], powMed = [], powLow = [], money = [], drops = [];
    const perRoundTop = [], perRoundMed = [];
    for (let i = 0; i < n; i++) {
      const { S, curve } = runGame(userCfg, (baseSeed || 1000) + i);
      for (const p of S.players) headBy[p.personality] = (headBy[p.personality] || 0) + 1;
      for (const pid of S.over.winners) { const k = S.players[pid].personality; winBy[k] = (winBy[k] || 0) + 1; }
      for (const r of S.lastRanking) { const k = S.players[r.pid].personality; (powBy[k] = powBy[k] || []).push(r.power); }
      const pw = S.lastRanking.map((r) => r.power); powTop.push(pw[0]); powMed.push(pw[Math.floor(pw.length / 2)]); powLow.push(pw[pw.length - 1]);
      money.push(S.players.reduce((s, p) => s + p.money, 0) / S.players.length); drops.push(S.players.reduce((s, p) => s + p.stats.drops, 0) / S.players.length);
      curve.forEach((row, r) => {
        (perRoundTop[r] = perRoundTop[r] || []).push(Math.max(...row));
        (perRoundMed[r] = perRoundMed[r] || []).push(row.slice().sort((a, b) => a - b)[Math.floor(row.length / 2)]);
      });
    }
    SR.Logger.level = prevLevel;
    const avg = (a) => a.reduce((s, v) => s + v, 0) / a.length;
    const winRate = {}, avgPower = {};
    for (const k in headBy) { winRate[k] = +((winBy[k] || 0) / headBy[k]).toFixed(3); avgPower[k] = Math.round(avg(powBy[k] || [0])); }
    return {
      games: n, ms: Date.now() - t0, winRate, avgPower, finalTop: Math.round(avg(powTop)), finalMed: Math.round(avg(powMed)), finalLow: Math.round(avg(powLow)),
      spread: +(avg(powTop) / Math.max(1, avg(powLow))).toFixed(2), avgMoneyLeft: Math.round(avg(money)), avgDrops: +avg(drops).toFixed(1),
      topCurve: perRoundTop.map((a) => Math.round(avg(a))), medCurve: perRoundMed.map((a) => Math.round(avg(a))),
    };
  }
  SR.sim = { runGame, runMany };

  if (typeof module !== 'undefined' && typeof require !== 'undefined' && require.main === module) {
    require('./core.js'); require('./battle.js');
    const n = +process.argv[2] || 200;
    const s = runMany({}, n, +process.argv[3] || 1000);
    console.log(JSON.stringify(s, null, 1));
  }
})();
