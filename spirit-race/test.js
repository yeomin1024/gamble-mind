// VERSION: v0.3.1 — 2026-12-16 — 밸런스 가드 범위 점검 (v0.3.0: 레벨합 강화/합성, 낱개 뽑기, 아이템, 던전 등급 테스트 전면 개편). 실행: node test.js
// v0.2.0 — 파티/상점 불변식, v0.1.0 — 코어/전투/시뮬레이터 스모크 테스트
require('./core.js'); require('./battle.js'); require('./sim.js');
const SR = globalThis.SR; SR.Logger.level = SR.LEVELS.WARNING;
let pass = 0, failN = 0;
const ok = (c, m) => { if (c) pass++; else { failN++; console.log('FAIL', m); } };
const cfg = SR.validateConfig({}).cfg;
const mk = (id, a, s) => ({ id, attrs: Array.isArray(a) ? a : [a], stack: s });

// 1) 확률표: 합=1, 비음수, 레벨↑ → 성공률↓ & 실패(하락+파괴)↑, 파괴/하락 시작 레벨 이전은 0
for (let Lv = 2; Lv <= 40; Lv++) { const o = SR.levelOdds(cfg, Lv), t = o.success + o.keep + o.down + o.destroy; ok(Math.abs(t - 1) < 1e-9 && Object.values(o).every((v) => v >= -1e-12), `odds sum L=${Lv}`); }
{
  let mono = true, risk = true;
  for (let Lv = 3; Lv <= 25; Lv++) { const a = SR.levelOdds(cfg, Lv - 1), b = SR.levelOdds(cfg, Lv); if (b.success > a.success + 1e-12) mono = false; if (b.down + b.destroy < a.down + a.destroy - 1e-12) risk = false; }
  ok(mono, 'success non-increasing in level'); ok(risk, 'down+destroy non-decreasing in level');
  ok(SR.levelOdds(cfg, cfg.enhance.destroyStart - 1).destroy === 0 && SR.levelOdds(cfg, cfg.enhance.destroyStart).destroy > 0, 'destroy starts at configured level');
  ok(SR.levelOdds(cfg, 12).success < 0.5 && SR.levelOdds(cfg, 12).destroy > 0.15, '12-level result is risky (8+4 case)');
}
// 2) 아이템 확률 변환: 보호 → 하락/파괴 0, 행운 → 성공 +bonus, 합 1
{
  const o = SR.levelOdds(cfg, 10), pr = SR.withItems(cfg, o, { protect: true }), lk = SR.withItems(cfg, o, { luck: true });
  ok(pr.down === 0 && pr.destroy === 0 && Math.abs(pr.success - o.success) < 1e-12 && Math.abs(pr.success + pr.keep - 1) < 1e-9, 'protect');
  ok(Math.abs(lk.success - (o.success + cfg.items.luck.bonus)) < 1e-9 && Math.abs(lk.success + lk.keep + lk.down + lk.destroy - 1) < 1e-9 && lk.destroy < o.destroy, 'luck');
}
// 3) 시드 재현성
const run = (seed) => { const S = SR.newGame({ seed }); for (let i = 0; i < 5; i++) { SR.beginRound(S); SR.resolveRound(S, []); } return JSON.stringify(S.lastRanking.map((r) => r.power)); };
ok(run(777) === run(777), 'same seed → same result'); ok(run(777) !== run(778), 'different seed → different result');
// 4) 뽑기: 무료 6회 후 유료, 한도, 잔액, 쿠폰 할인, 등급별 기대 레벨 단조 증가
{
  const S = SR.newGame({ seed: 11 }); SR.beginRound(S); const p = S.players[0];
  for (let i = 0; i < 6; i++) ok(SR.draw(S, p, 'basic').ok && SR.draw === SR.draw, 'free draw');
  ok(p.freeDraws === 0 && p.cards.length === 6 && p.drawsBought === 0, 'free draws used, not counted as paid');
  ok(!SR.draw(S, p, 'basic').ok, 'no money → refuse'); ok(!SR.draw(S, p, 'nope').ok, 'bad tier');
  p.money = 10000; const price = SR.drawPrice(S, p, 'rare'); p.items.coupon = 1; ok(SR.armCoupon(S, p).ok && SR.drawPrice(S, p, 'rare') === Math.round(price * 0.5), 'coupon halves price');
  const m0 = p.money; const r = SR.draw(S, p, 'rare'); ok(r.ok && m0 - p.money === Math.round(price * 0.5) && !p.couponArmed, 'coupon consumed on draw');
  for (let i = 0; i < 20; i++) SR.draw(S, p, 'basic'); ok(p.drawsCycle === cfg.draw.limit, 'cycle draw limit enforced');
  const ev = cfg.draw.tiers.map((t) => SR.tierEV(cfg, t)); ok(ev.every((v, i) => i === 0 || v > ev[i - 1]), 'higher tier → higher expected power');
  const mean = (t) => { const w = Object.values(t.weights).reduce((a, b) => a + b, 0); return Object.keys(t.weights).reduce((a, k) => a + k * t.weights[k], 0) / w; };
  ok(cfg.draw.tiers.every((t, i) => i === 0 || mean(t) > mean(cfg.draw.tiers[i - 1])), 'higher tier → higher mean level');
  const S2 = SR.newGame({ seed: 12 }), q = S2.players[0]; q.money = 1e6; q.freeDraws = 0; let n = 0, tot = 0; for (let i = 0; i < 4000; i++) { q.drawsCycle = 0; q.money = 1e6; const rr = SR.draw(S2, q, "epic"); n++; tot += rr.card.stack; q.cards.length = 0; q.parties.forEach((x) => { x.length = 0; }); }
  ok(Math.abs(tot / n - mean(cfg.draw.tiers[3])) < 0.25, 'epic draw distribution matches weights');
}
// 5) 강화(레벨합): 8+4 → 12, 재료 소모, 결과별 상태, 분포가 확률표와 일치
{
  const S = SR.newGame({ seed: 5 }), p = S.players[0]; const N = 6000, cnt = { success: 0, keep: 0, down: 0, destroy: 0 };
  for (let i = 0; i < N; i++) { p.cards = [mk(1, 'fire', 8), mk(2, 'fire', 4)]; p.parties = [[1, 2], [], []]; const r = SR.reinforce(S, p, 1, [2]); cnt[r.outcome]++; if (r.outcome === 'success') ok(r.level === 12 && p.cards.length === 1 && p.cards[0].stack === 12, 'success → level 12'); else if (r.outcome === 'destroy') ok(p.cards.length === 0, 'destroy removes target & consumes mat'); else if (r.outcome === 'down') ok(p.cards[0].stack === 7, 'down -1'); else ok(p.cards[0].stack === 8 && p.cards.length === 1, 'keep consumes mat only'); }
  const o = SR.levelOdds(S.cfg, 12); for (const k in cnt) ok(Math.abs(cnt[k] / N - o[k]) < 0.03, `reinforce freq ${k} ${cnt[k] / N} vs ${o[k]}`);
  p.cards = [mk(1, 'fire', 3), mk(2, 'fire', 1), mk(3, 'fire', 2), mk(4, 'water', 1)];
  ok(SR.materialsFor(p, 1).map((c) => c.id).join() === '2,3', 'materialsFor: same attr, lowest level first');
  ok(!SR.reinforce(S, p, 1, [4]).ok && !SR.reinforce(S, p, 1, [1]).ok && !SR.reinforce(S, p, 1, []).ok && !SR.reinforce(S, p, 1, [2, 2]).ok, 'bad material sets rejected');
  const r3 = SR.reinforce(S, p, 1, [2, 3]); ok(r3.level === 6, 'N materials add their level sum (3+1+2=6)');
  p.cards = [mk(1, 'fire', 8), mk(2, 'fire', 4)]; p.items.protect = 1; let any = true; for (let i = 0; i < 300; i++) { p.cards = [mk(1, 'fire', 8), mk(2, 'fire', 4)]; p.items.protect = 1; const rr = SR.reinforce(S, p, 1, [2], { protect: true }); if (rr.outcome === 'down' || rr.outcome === 'destroy') any = false; if (p.items.protect !== 0) any = false; } ok(any, 'protect: never down/destroy and item consumed');
  p.items.protect = 0; ok(!SR.reinforce(S, p, 1, [2], { protect: true }).ok, 'using an item you do not own is rejected');
}
// 6) 합성: 시너지 없음 — 결과 레벨 a+b 의 전투력 = 10*(a+b)^1.5, 확률은 레벨합 기준
{
  const h = mk(1, ['fire', 'water'], 12); ok(Math.round(SR.cardPower(cfg, h)) === Math.round(10 * Math.pow(12, 1.5)), 'no synergy multiplier');
  const S = SR.newGame({ seed: 6 }), p = S.players[0]; let s = 0, N = 4000; const o = SR.levelOdds(S.cfg, 12);
  for (let i = 0; i < N; i++) { p.cards = [mk(1, 'fire', 8), mk(2, 'water', 4)]; p.parties = [[1, 2], [], []]; const r = SR.synthesize(S, p, 1, 2); if (r.outcome === 'success') { s++; ok(r.hybrid.stack === 12 && p.cards.length === 1 && p.parties[0].includes(r.hybrid.id), '8+4 → hybrid L12, keeps party slot'); } else if (r.outcome === 'destroy') ok(p.cards.length === 1 && p.cards[0].stack === 4, 'destroy hits higher card (8)'); }
  ok(Math.abs(s / N - o.success) < 0.03, 'synth success freq = enhance odds at L=12');
  ok(!SR.synthesize(S, p, 1, 1).ok, 'same card rejected');
}
// 7) 아이템 상점: 구매/판매(50%)/상자/정찰
{
  const S = SR.newGame({ seed: 7 }); SR.beginRound(S); const p = S.players[0]; p.money = 1000;
  ok(SR.buyItem(S, p, 'box').ok && p.items.box === 1 && p.money === 900, 'buy item');
  ok(!SR.buyItem(S, p, 'xx').ok, 'bad item'); p.money = 1; ok(!SR.buyItem(S, p, 'box').ok, 'item needs money');
  const m = p.money; ok(SR.sellItem(S, p, 'box').ok && p.money === m + 50 && p.items.box === 0, 'sell item at 50%'); ok(!SR.sellItem(S, p, 'box').ok, 'cannot sell none');
  p.items.box = 1; const n = p.cards.length; const r = SR.useBox(S, p); ok(r.ok && p.cards.length === n + 1 && r.card.stack >= 2, 'box gives 2+ level card');
  p.items.scout = 1; const d = S.dungeons[0]; const sc = SR.scout(S, p, d.id); let exact = 0; for (const pid in S.aiPlan) for (const a of S.aiPlan[pid]) if (a.dungeon === d.id) exact++;
  ok(sc.ok && sc.count === exact && p.items.scout === 0, 'scout reveals exact AI party count'); ok(SR.scout(S, p, d.id).ok && p.items.scout === 0, 'scouting the same dungeon again is free');
}
// 8) 던전: 등급 구성, 속성 0~3개, 범위 입장, 시세는 속성 등장 횟수 반영
{
  const S = SR.newGame({ seed: 8 }); let attrCnt = [0, 0, 0, 0], tiersOk = true;
  for (let r = 0; r < 60; r++) {
    SR.beginRound(S); const per = {}; S.dungeons.forEach((d) => { per[d.tier] = (per[d.tier] || 0) + 1; attrCnt[d.attrs.length]++; });
    if (cfg.dungeon.tiers.some((t) => per[t.id] !== t.count)) tiersOk = false;
    const cnt = { water: 0, fire: 0, grass: 0 }; S.dungeons.forEach((d) => d.attrs.forEach((a) => cnt[a]++));
    for (const a of SR.ATTRS) { const exp = Math.min(cfg.market.max, Math.max(cfg.market.min, cfg.market.demandBase + cfg.market.perDungeon * cnt[a])); if (Math.abs(S.market.demand[a] - exp) > 0.011) tiersOk = false; }
  }
  ok(tiersOk, 'tier counts & demand follow dungeon attrs'); ok(attrCnt.every((n) => n > 0), 'dungeons get 0,1,2 and 3 attributes');
  const d = S.dungeons[0]; ok(SR.canEnter(d, d.min) && SR.canEnter(d, d.max) && !SR.canEnter(d, d.max + 1) || d.max >= 1e6, 'canEnter bounds');
  const hy = mk(1, ['fire', 'water'], 4), pu = mk(2, 'fire', 4);
  ok(SR.cardPower(cfg, hy, ['fire', 'water']) > SR.cardPower(cfg, hy, ['fire']) && SR.cardPower(cfg, hy, ['fire']) === SR.cardPower(cfg, pu, ['fire']), 'attribute bonus counts matching attributes');
  ok(SR.cardPower(cfg, pu, ['grass']) === SR.cardPower(cfg, pu), 'no bonus without match');
  const mp1 = S.dungeons.find((x) => x.tier === 'low').mp, hiMp = S.dungeons.find((x) => x.tier === 'high').mp; ok(hiMp > mp1, 'higher tier needs more power per monster');
  const S2 = SR.newGame({ seed: 8 }); S2.round = 0; SR.beginRound(S2); const a = S2.dungeons[0].mp; for (let i = 0; i < 9; i++) SR.beginRound(S2); ok(S2.dungeons[0].mp > a, 'monster power grows with round');
}
// 9) 출정 범위 검증 및 정산 불변식
{
  const S = SR.newGame({ seed: 9, targetPower: 1e9 }); let bad = 0;
  for (let r = 0; r < 14; r++) {
    SR.beginRound(S); const p = S.players[0], pw = SR.partyPower(S.cfg, p, 0), d = S.dungeons.find((x) => SR.canEnter(x, pw)), wrong = S.dungeons.find((x) => !SR.canEnter(x, pw));
    const res = SR.resolveRound(S, [{ party: 0, dungeon: d ? d.id : 'd0', perf: 1 }].concat(wrong && pw > 0 ? [{ party: 0, dungeon: wrong.id, perf: 1 }] : []));
    if (res.entries.some((e) => { const dd = S.dungeons.find((x) => x.id === e.dungeon); return !SR.canEnter(dd, e.raw); })) bad++;
    for (const dd of res.dungeons) { if (dd.players.reduce((s, x) => s + x.kills, 0) > dd.monsters) bad++; }
    if (S.players.some((q) => q.money < 0)) bad++;
  }
  ok(bad === 0, 'range-checked entries, kills ≤ monsters, money ≥ 0');
}
// 10) 파티/상점 진열대 (v0.2.0 불변식 유지)
{
  const S = SR.newGame({ seed: 41 }); SR.beginRound(S); const p = S.players[0];
  for (let i = 0; i < 6; i++) SR.draw(S, p, 'basic');
  ok(p.parties.every((pt) => pt.length <= 3) && p.parties.flat().length === p.cards.length, 'autoFill respects size');
  p.cards.push(mk(9001, 'fire', 5)); ok(!SR.assignParty(S, p, 9001, 0).ok, 'full party rejects w/o swap'); ok(SR.assignParty(S, p, 9001, 0, p.parties[0][0]).ok && p.parties[0].length === 3, 'swap');
  const pw = SR.playerPower(S.cfg, p); SR.unassign(S, p, 9001); ok(SR.playerPower(S.cfg, p) < pw, 'bench cards do not count');
  const a = S.players[0], b = S.players[1]; a.cards = [mk(7001, 'grass', 3)]; a.parties = [[7001], [], []]; const r = SR.sellCard(S, a, 7001), l = S.shop.listings.find((x) => x.card.id === 7001);
  ok(r.ok && l && !SR.buyListing(S, a, l.id).ok, 'sold card listed; cannot buy own'); const price = SR.shopPrice(S, l.card); b.money = price; const bc = b.cards.length;
  ok(SR.buyListing(S, b, l.id).ok && b.money === 0 && b.cards.length === bc + 1 && price > r.price, 'buy transfers card, markup'); ok(!SR.buyListing(S, b, l.id).ok, 'listing gone');
}
// 11) 룩어헤드 방지: AI 출정 계획은 beginRound 에서 사람의 선택과 무관하게 확정(같은 시드 → 사람 행동이 달라도 동일)
{
  const mkS = () => { const S = SR.newGame({ seed: 31 }); SR.beginRound(S); return S; };
  const A = mkS(), B = mkS(); B.players[0].money = 9999; SR.draw(B, B.players[0], 'basic');
  ok(JSON.stringify(A.aiPlan) === JSON.stringify(B.aiPlan), 'AI plan fixed before human acts (no hidden info use)');
}
// 12) 전투 경계 / 설정 검증
{ let okAll = true; for (let i = 0; i < 100; i++) { const B = SR.Battle.runAuto({ cards: [{ attrs: ['water'], power: 100 }, { attrs: ['fire', 'grass'], power: 50 }, { attrs: ['grass'], power: 20 }], dungeonAttrs: ['fire', 'water'], seed: i, controlled: null }); const r = B.result; if (!B.over || r.score < 0 || r.score > 1 || r.perf < 0.85 - 1e-9 || r.perf > 1.15 + 1e-9) okAll = false; } ok(okAll, 'battle bounds'); }
{ const r = SR.validateConfig({ draw: { free: 'x', tiers: [{ price: -5 }] }, enhance: { successBase: NaN }, dungeon: { tiers: [{ count: 0, min: 9, max: 1 }] } }); ok(r.warns.length >= 2 && r.cfg.draw.free === 6 && r.cfg.enhance.successBase === 0.92, 'invalid config falls back'); ok(r.cfg.dungeon.tiers.length === 3 && r.cfg.dungeon.tiers.every((t) => t.count >= 1), 'tier list kept & counts clamped'); }
// 13) 밸런스 가드 (시뮬레이터)
{ const s = SR.sim.runMany({}, 60, 1000); console.log('balance(default cfg, 60 games):', 'avgEnd', s.avgEnd, 'timeout', s.timeoutRate, 'winners', s.avgWinners, JSON.stringify(s.winsByPersonality)); ok(s.avgEnd >= 13 && s.avgEnd <= 24, 'avg end round 13~24'); }
console.log(`tests: ${pass} passed, ${failN} failed`); process.exit(failN ? 1 : 0);
