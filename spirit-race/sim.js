// VERSION: v0.3.0 — 2026-12-16 — (뽑기/아이템/던전 등급 규칙 반영; sim 은 AI 전용이라 코드 변경 없음)
// v0.2.0 — (파티 규칙 반영) AI 10명 자동 대전 밸런스 시뮬레이터 (브라우저/Node 공용)
// 사용: node sim.js [게임수=200] [목표전투력] [seed]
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

  // 여러 판을 돌려 요약. onProgress(i,n) 선택.
  function runMany(userCfg, n, baseSeed) {
    const prevLevel = SR.Logger.level; SR.Logger.level = SR.LEVELS.WARNING;
    const t0 = Date.now();
    const ends = [], reasons = { target: 0, maxRounds: 0 }, byPers = {}, winnerCount = [];
    const perRoundTop = [], perRoundMed = [];
    for (let i = 0; i < n; i++) {
      const { S, curve } = runGame(userCfg, (baseSeed || 1000) + i);
      ends.push(S.over.round); reasons[S.over.reason]++;
      winnerCount.push(S.over.winners.length);
      for (const pid of S.over.winners) { const k = S.players[pid].personality; byPers[k] = (byPers[k] || 0) + 1; }
      curve.forEach((row, r) => {
        (perRoundTop[r] = perRoundTop[r] || []).push(Math.max(...row));
        (perRoundMed[r] = perRoundMed[r] || []).push(row.slice().sort((a, b) => a - b)[Math.floor(row.length / 2)]);
      });
    }
    SR.Logger.level = prevLevel;
    const avg = (a) => a.reduce((s, v) => s + v, 0) / a.length;
    const sorted = ends.slice().sort((a, b) => a - b);
    const hist = {}; ends.forEach((e) => { hist[e] = (hist[e] || 0) + 1; });
    const summary = {
      games: n, ms: Date.now() - t0, avgEnd: +avg(ends).toFixed(2), medEnd: sorted[Math.floor(n / 2)], minEnd: sorted[0], maxEnd: sorted[n - 1],
      timeoutRate: +(reasons.maxRounds / n).toFixed(3), reasons, avgWinners: +avg(winnerCount).toFixed(2), winsByPersonality: byPers, hist,
      topCurve: perRoundTop.map((a) => Math.round(avg(a))), medCurve: perRoundMed.map((a) => Math.round(avg(a))),
    };
    return summary;
  }
  SR.sim = { runGame, runMany };

  if (typeof module !== 'undefined' && typeof require !== 'undefined' && require.main === module) {
    require('./core.js'); require('./battle.js');
    const n = +process.argv[2] || 200;
    const cfg = {};
    if (process.argv[3]) cfg.targetPower = +process.argv[3];
    const s = runMany(cfg, n, +process.argv[4] || 1000);
    console.log(JSON.stringify(s, null, 1));
  }
})();
