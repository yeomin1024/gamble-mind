// VERSION: v0.1.0 — 2026-12-16 — 코어/전투/시뮬레이터 스모크·불변식 테스트. 실행: node test.js
require('./core.js'); require('./battle.js'); require('./sim.js');
const SR = globalThis.SR; SR.Logger.level = SR.LEVELS.WARNING;
let pass = 0, failN = 0;
const ok = (c, m) => { if (c) { pass++; } else { failN++; console.log('FAIL', m); } };

// 1) 확률표 합 = 1, 비음수
const cfg = SR.validateConfig({}).cfg;
for (let s = 1; s <= 20; s++) { const o = SR.upgradeOdds(cfg, s), t = o.success + o.keep + o.down + o.destroy; ok(Math.abs(t - 1) < 1e-9 && Object.values(o).every((v) => v >= -1e-12), `upgradeOdds sum s=${s} t=${t}`); }
for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) { const o = SR.synthOdds(cfg, a, b), t = o.success + o.keep + o.down + o.destroy; ok(Math.abs(t - 1) < 1e-9 && Object.values(o).every((v) => v >= -1e-12), `synthOdds ${a},${b}`); }
// 성공률 단조 감소 / 파괴확률 시작 스택 이전 0
ok(SR.upgradeOdds(cfg, 1).success > SR.upgradeOdds(cfg, 8).success, 'success decreasing');
ok(SR.upgradeOdds(cfg, cfg.up.destroyStart - 1).destroy === 0 && SR.upgradeOdds(cfg, cfg.up.destroyStart + 2).destroy > 0, 'destroy starts at configured stack');
ok(SR.synthOdds(cfg, 6, 6).destroy > SR.synthOdds(cfg, 3, 3).destroy, 'higher stacks → higher synth destroy');

// 2) 시드 재현성
const run = (seed) => { const S = SR.newGame({ seed }); for (let i = 0; i < 5; i++) { SR.beginRound(S); SR.resolveRound(S, 'd0', 1); } return JSON.stringify(S.lastRanking.map((r) => r.power)); };
ok(run(777) === run(777), 'same seed → same result'); ok(run(777) !== run(778), 'different seed → different result');

// 3) 행동 API 불변식 (카드 소모/돈 비음수/잘못된 입력 거부)
{
  const S = SR.newGame({ seed: 11 }); SR.beginRound(S); const p = S.players[0];
  ok(SR.openPack(S, p).ok && SR.openPack(S, p).ok && !SR.openPack(S, p).ok, 'open 2 packs then refuse');
  ok(p.cards.length === 2 * cfg.packSize, 'cards after 2 packs');
  ok(!SR.buyPack(S, p).ok, 'cannot buy without money');
  ok(!SR.upgrade(S, p, 999, 998).ok && !SR.synthesize(S, p, p.cards[0].id, p.cards[0].id).ok, 'bad ids rejected');
  const before = p.cards.length, c = p.cards[0], m0 = p.money; const r = SR.sellCard(S, p, c.id);
  ok(r.ok && p.cards.length === before - 1 && p.money === m0 + r.price, 'sell moves money');
}
// 4) 강화/합성 결과 분포가 확률표와 대략 일치 (몬테카를로)
{
  const S = SR.newGame({ seed: 5 }), p = S.players[0]; const N = 6000, cnt = { success: 0, keep: 0, down: 0, destroy: 0 }, st = 6;
  for (let i = 0; i < N; i++) { p.cards = [{ id: 1, attrs: ['fire'], stack: st }, { id: 2, attrs: ['fire'], stack: 1 }]; cnt[SR.upgrade(S, p, 1, 2).outcome]++; }
  const o = SR.upgradeOdds(S.cfg, st);
  for (const k in cnt) ok(Math.abs(cnt[k] / N - o[k]) < 0.03, `upgrade freq ${k} ${cnt[k] / N} vs ${o[k]}`);
  const cs = { success: 0, keep: 0, down: 0, destroy: 0 }, so = SR.synthOdds(S.cfg, 4, 3);
  for (let i = 0; i < N; i++) { p.cards = [{ id: 1, attrs: ['fire'], stack: 4 }, { id: 2, attrs: ['water'], stack: 3 }]; cs[SR.synthesize(S, p, 1, 2).outcome]++; }
  for (const k in cs) ok(Math.abs(cs[k] / N - so[k]) < 0.03, `synth freq ${k} ${cs[k] / N} vs ${so[k]}`);
}
// 5) 혼합 시너지: 성공 시 단순 합보다 전투력이 커야 한다
{ const a = { attrs: ['fire'], stack: 3 }, b = { attrs: ['water'], stack: 3 }, h = { attrs: ['water', 'fire'], stack: 6 };
  ok(SR.cardPower(cfg, h) > SR.cardPower(cfg, a) + SR.cardPower(cfg, b), 'hybrid synergy > sum'); }
// 6) 정산 불변식: 던전별 처치 합 ≤ 몬스터 총량, 골드 비음수
{
  const S = SR.newGame({ seed: 21, targetPower: 1e9 }); let bad = 0;
  for (let r = 0; r < 12; r++) { SR.beginRound(S); const res = SR.resolveRound(S, 'd1', 1); for (const d of res.dungeons) { const k = d.players.reduce((s, x) => s + x.kills, 0); if (k > d.monsters) bad++; } if (S.players.some((p) => p.money < 0)) bad++; }
  ok(bad === 0, 'kills ≤ monsters & money ≥ 0');
}
// 7) 룩어헤드 방지: AI 던전 선택은 현 라운드 타인 선택(per)을 읽지 않는다 → 선택 함수는 resolve 전 호출되어도 동일해야 함
{
  const S = SR.newGame({ seed: 31 }); SR.beginRound(S); const p = S.players[1]; const s1 = S.rng; const a = SR.aiChooseDungeon(S, p); S.rng = s1; const b = SR.aiChooseDungeon(S, p);
  ok(a === b, 'aiChooseDungeon deterministic given rng state (no hidden info)');
}
// 8) 전투: 종료 보장, 점수 0~1, 성과 배율 0.85~1.15
{ let okAll = true; for (let i = 0; i < 100; i++) { const B = SR.Battle.runAuto({ attrPowers: { water: 100, fire: 50, grass: 20 }, count: 7, seed: i, controlled: null }); const r = B.result; if (!B.over || r.score < 0 || r.score > 1 || r.perf < 0.85 - 1e-9 || r.perf > 1.15 + 1e-9) okAll = false; } ok(okAll, 'battle bounds'); }
// 9) 잘못된 설정은 기본값으로 대체
{ const r = SR.validateConfig({ packSize: 'x', up: { successBase: NaN }, packWeights: { 1: 0 } }); ok(r.warns.length >= 2 && r.cfg.packSize === 3 && r.cfg.up.successBase === 0.9, 'invalid config falls back'); }
// 10) 시뮬레이터: 평균 종료 라운드가 목표 범위(밸런스 가드)
{ const s = SR.sim.runMany({}, 60, 1000); console.log('balance(default cfg, 60 games):', 'avgEnd', s.avgEnd, 'timeout', s.timeoutRate, 'winners', s.avgWinners); ok(s.avgEnd >= 14 && s.avgEnd <= 24, 'avg end round 14~24'); }
console.log(`tests: ${pass} passed, ${failN} failed`); process.exit(failN ? 1 : 0);
