// 웹 core.js(v0.5.0) 기준 출력. Luau 포팅(parity.lua)과 줄 단위로 diff 해서 동일성 검증: node parity.js > web.txt
const GM = require('../../web/core.js'); GM.Logger.setLevel('OFF');
const N = +process.argv[2] || 40, DUMP = +process.argv[3] || 6;
const out = [];
for (let i = 0; i < N; i++) {
  const seed = 1000 + i, tmp = { rng: GM.mulberry32(seed ^ 0x9e3779b9) };
  const m = GM.createMatch({ seed, handSize: 3 + (i % 6), loadouts: [GM.AI.randomLoadout(tmp), GM.AI.randomLoadout(tmp)], items: [GM.AI.chooseItems(tmp), GM.AI.chooseItems(tmp)] });
  GM.tossCoin(m, GM.AI.guessCoin(m)); GM.AI.chooseOrder(m, m.coinWinner);
  let steps = 0, rounds = 0; GM.startGame(m);
  while (!m.over && steps++ < 20000) {
    const g = m.g;
    if (g.phase === 'result') { GM.nextRound(m); rounds++; continue; }
    if (g.phase === 'gameover') { GM.startGame(m); continue; }
    let acted = false; for (const s of [0, 1]) if (GM.AI.act(m, s)) acted = true;
    if (!acted) { out.push(`STUCK seed=${seed}`); break; }
  }
  out.push(`seed=${seed} wins=${m.wins.join(':')} games=${m.gameNo} rounds=${rounds} feed=${m.feed.length} gauge=${m.gauge.join(',')} detects=${m.detectsLeft.join(',')}`);
  if (i < DUMP) for (const e of m.feed) out.push(`  ${e.side == null ? 'S' : e.side}|${e.pub ?? '-'}|${e.priv ?? '-'}`);
}
console.log(out.join('\n'));
