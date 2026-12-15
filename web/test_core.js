// 코어 시뮬레이션 테스트 (node test_core.js): AI vs AI 매치 N회, 교착/불변식/통계 점검. 연구/교육용.
const GM = require('./core.js'); GM.Logger.setLevel('OFF');
const N = +process.argv[2] || 300; let stuck = 0, errs = [], stats = { matches: 0, games: 0, rounds: 0, draws: 0, itemUses: {}, cheatUses: 0, hits: 0, alibi: 0, shield: 0, doubled: 0, firstWins: 0, gamesDecided: 0 };
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  const seed = 1000 + i, tmp = { rng: GM.mulberry32(seed ^ 0x9e3779b9) };
  const m = GM.createMatch({ seed, handSize: 3 + (i % 6), loadouts: [GM.AI.randomLoadout(tmp), GM.AI.randomLoadout(tmp)], items: [GM.AI.chooseItems(tmp), GM.AI.chooseItems(tmp)] });
  const r = GM.tossCoin(m, GM.AI.guessCoin(m)); if (!r.ok) errs.push('toss'); GM.AI.chooseOrder(m, m.coinWinner); if (m.stage !== 'play') errs.push('stage');
  let steps = 0;
  GM.startGame(m);
  while (!m.over && steps++ < 20000) {
    const g = m.g;
    if (g.phase === 'result') { GM.nextRound(m); stats.rounds++; continue; }
    if (g.phase === 'gameover') { if (g.result.draw) stats.draws++; stats.games++; if (g.result.gameWinner != null && g.result.gameWinner === ((m.first + g.no - 1) % 2)) stats.firstWins++; if (g.result.gameWinner != null) stats.gamesDecided++; GM.startGame(m); continue; }
    let acted = false;
    for (const s of [0, 1]) if (GM.AI.act(m, s)) acted = true;
    if (!acted) { stuck++; errs.push(`stuck seed=${seed} phase=${g.phase} done=${g.done} picks=${g.picks.map(Boolean)}`); break; }
    // 불변식
    for (const s of [0, 1]) { if (m.gauge[s] < 1 || m.gauge[s] > 5) errs.push('gauge'); if (m.detectsLeft[s] < 0) errs.push('detects'); if (m.skills[s].size > GM.MAX_SKILLS) errs.push('skills'); if (m.itemsUsed[s].size > 2) errs.push('items'); if (new Set(g.hand[s].map(c => c.id)).size !== g.hand[s].length) errs.push('dupcard'); }
  }
  if (steps >= 20000) errs.push('runaway seed=' + seed);
  stats.matches++; for (const s of [0, 1]) for (const id of m.itemsUsed[s]) stats.itemUses[id] = (stats.itemUses[id] || 0) + 1;
  for (const e of m.feed) { if (/방패 발동/.test(e.pub || '')) stats.shield++; if (/더블 다운/.test(e.pub || '')) stats.doubled++; if (/적중/.test(e.pub || '')) stats.hits++; }
}
console.log(JSON.stringify({ N, stuck, errors: [...new Set(errs)].slice(0, 8), ms: Date.now() - t0, ...stats }));
process.exit(errs.length ? 1 : 0);
