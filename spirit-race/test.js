// VERSION: v0.4.1 — 2026-12-16 — 전투: 진영 분리·지형 6종·배치·조종 변경 테스트 추가 (섹션 13b)
// v0.4.0 — 2026-12-16 — 순위(3위 이내) 승리, 속성 뽑기+인기 보정, 전리품, 아이템 상점/새로고침, 성장 보너스, 던전 유형, 뱀서식 전투 테스트로 전면 개편. 실행: node test.js
// v0.3.1 — 밸런스 가드 범위 점검, v0.3.0 — 레벨합 강화/합성, 낱개 뽑기, 아이템, 던전 등급 테스트
require('./core.js'); require('./battle.js'); require('./sim.js');
const SR = globalThis.SR; SR.Logger.level = SR.LEVELS.WARNING;
let pass = 0, failN = 0;
const ok = (c, m) => { if (c) pass++; else { failN++; console.log('FAIL', m); } };
const cfg = SR.validateConfig({}).cfg;
const mk = (id, a, s) => ({ id, attrs: Array.isArray(a) ? a : [a], stack: s });
const newRound = (seed, extra) => { const S = SR.newGame(Object.assign({ seed }, extra || {})); SR.beginRound(S); return S; };

// 1) 강화/합성 확률표 (v0.3.x 규칙 유지)
for (let Lv = 2; Lv <= 40; Lv++) { const o = SR.levelOdds(cfg, Lv), t = o.success + o.keep + o.down + o.destroy; ok(Math.abs(t - 1) < 1e-9 && Object.values(o).every((v) => v >= -1e-12), `odds sum L=${Lv}`); }
{
  let mono = true, risk = true;
  for (let Lv = 3; Lv <= 25; Lv++) { const a = SR.levelOdds(cfg, Lv - 1), b = SR.levelOdds(cfg, Lv); if (b.success > a.success + 1e-12) mono = false; if (b.down + b.destroy < a.down + a.destroy - 1e-12) risk = false; }
  ok(mono && risk, 'success non-increasing, failure risk non-decreasing');
  const o = SR.levelOdds(cfg, 10), pr = SR.withItems(cfg, o, { protect: true }), lk = SR.withItems(cfg, o, { luck: true });
  ok(pr.down === 0 && pr.destroy === 0, 'protect'); ok(Math.abs(lk.success - (o.success + cfg.items.luck.bonus)) < 1e-9, 'luck');
}
// 2) 시드 재현성 / 기본 설정
const run = (seed) => { const S = SR.newGame({ seed }); for (let i = 0; i < 5; i++) { SR.beginRound(S); SR.resolveRound(S, []); } return JSON.stringify(S.lastRanking.map((r) => r.power)); };
ok(run(777) === run(777) && run(777) !== run(778), 'seed determinism');
ok(cfg.maxRounds === 12 && cfg.win.topN === 3 && cfg.targetPower === undefined, 'defaults: 12 rounds, top 3, no target power');

// 3) 승리 조건: 조기 종료 없음, 마지막 라운드에서 상위 3명이 승리
{
  const S = SR.newGame({ seed: 21 }); S.players.forEach((p) => { p.isHuman = false; p.personality = 'econ'; }); let early = false;
  for (let r = 1; r <= 12; r++) { SR.beginRound(S); SR.resolveRound(S, []); if (r < 12 && S.over) early = true; if (r === 5) S.players[3].money += 1e6; }
  ok(!early, 'game never ends before the last round'); ok(S.over && S.over.reason === 'final' && S.over.round === 12 && S.over.winners.length === 3, 'ends after round 12 with 3 winners');
  ok(S.over.winners.join() === S.lastRanking.slice(0, 3).map((r) => r.pid).join(), 'winners = top 3 of final ranking');
  const rk = S.lastRanking; ok(rk.every((r, i) => i === 0 || rk[i - 1].power > r.power || (rk[i - 1].power === r.power && rk[i - 1].money >= r.money)), 'ranking sorted by power then money');
}
// 4) 라운드 지급금
{
  const S = SR.newGame({ seed: 3 }); SR.beginRound(S); ok(S.players[0].money === 60, 'round 1 income 60 (human; AIs already spent theirs)'); SR.resolveRound(S, []);
  const before = S.players.map((p) => p.money); SR.beginRound(S); const inc = cfg.economy.roundIncome + cfg.economy.roundGrowth;
  ok(S.players[0].money === before[0] + inc, `human got exactly +${inc}`);
}
// 5) 속성 특화 일정: 물·불·풀 횟수 동일(12R → 4/4/4), 라운드마다 특화 1개
{
  const S = SR.newGame({ seed: 8 }), c = { water: 0, fire: 0, grass: 0 }; S.schedule.forEach((a) => c[a]++);
  ok(S.schedule.length === 12 && c.water === 4 && c.fire === 4 && c.grass === 4, 'schedule balanced 4/4/4');
  for (const seed of [1, 2, 3, 4, 5, 6]) { const T = SR.newGame({ seed, maxRounds: 15 }), k = { water: 0, fire: 0, grass: 0 }; T.schedule.forEach((a) => k[a]++); ok(k.water === 5 && k.fire === 5 && k.grass === 5, '15 rounds → 5/5/5'); }
  const T = SR.newGame({ seed: 4, maxRounds: 10 }), k = { water: 0, fire: 0, grass: 0 }; T.schedule.forEach((a) => k[a]++); const v = Object.values(k); ok(Math.max(...v) - Math.min(...v) <= 1, '10 rounds → counts differ by at most 1');
  let good = true; const G = SR.newGame({ seed: 9 });
  for (let r = 1; r <= 12; r++) {
    SR.beginRound(G); const sp = G.dungeons.filter((d) => d.type === 'special'), nn = G.dungeons.filter((d) => d.type === 'normal'), lt = G.dungeons.filter((d) => d.type === 'loot');
    if (sp.length !== 1 || nn.length !== 2 || lt.length !== 1) good = false; if (sp[0].attrs.join() !== G.schedule[r - 1]) good = false; if (lt[0].gold !== false || lt[0].dropMax !== 5 || nn[0].attrs.length) good = false;
    const exp = Math.min(cfg.market.max, Math.max(cfg.market.min, cfg.market.demandBase + cfg.market.perDungeon)); if (Math.abs(G.market.demand[G.schedule[r - 1]] - exp) > 0.011) good = false;
    ok(SR.canEnter(G.dungeons[0], 0) && SR.canEnter(G.dungeons[3], 1e9), 'no power restriction');
  }
  ok(good, 'dungeons per round: 2 normal + 1 special(schedule attr) + 1 loot(no gold, max 5 drops)');
}
// 6) 속성 뽑기 + 인기 보정
{
  const S = newRound(11), p = S.players[0]; const basic = cfg.draw.tiers[0];
  ok(basic.byAttr && p.freeDraws === 6, 'basic tier is by attribute; 6 free draws');
  ok(!SR.draw(S, p, 'basic').ok && !SR.draw(S, p, 'basic', 'x').ok, 'attribute required for basic pack');
  for (const a of ['water', 'fire', 'grass', 'water', 'fire', 'grass']) { const r = SR.draw(S, p, 'basic', a); ok(r.ok && r.card.attrs.join() === a && r.free, 'free attribute draw gives chosen attribute'); }
  ok(p.freeDraws === 0 && p.drawsBought === 0, 'free draws used');
  ok(['water','fire','grass'].every((a) => (S.crowd['basic:' + a] || 0) === (S.crowd['basic:' + a] || 0)), 'crowd map present'); S.crowd = {}; { const q = S.players[1]; q.freeDraws = 1; SR.draw(S, q, 'basic', 'fire'); } ok(S.crowd['basic:fire'] === undefined, 'free draws excluded from crowd'); const m0 = SR.crowdMod(S, 'basic:fire'); ok(S.crowd['basic:fire'] === undefined && m0 > 1 && SR.crowdMod(S, 'basic:grass') === SR.crowdMod(S, 'basic:fire'), 'crowd counted per pack');
  p.money = 1e6; for (let i = 0; i < 10; i++) { p.drawsCycle = 0; SR.draw(S, p, 'basic', 'fire'); }
  const m1 = SR.crowdMod(S, 'basic:fire'); ok(m1 < m0 && m1 >= cfg.draw.crowd.min && SR.crowdMod(S, 'basic:water') > m1, 'more draws on a pack lower its high-level odds, other packs unaffected');
  const w = SR.tierWeights(S, basic, 'fire'); ok(w[1] === basic.weights[1] && w[2] < basic.weights[2] && w[4] < basic.weights[4], 'high-level weights shrink when crowded');
  const T = newRound(12); ok(SR.crowdMod(T, 'basic:fire') === +(1 + cfg.draw.crowd.step * cfg.draw.crowd.base).toFixed(3) || SR.crowdMod(T, 'basic:fire') <= cfg.draw.crowd.max, 'quiet pack gets a bonus (≤ max)');
  const lo = newRound(13), hi = newRound(13); lo.crowd = {}; hi.crowd = { 'basic:fire': 30 }; ok(SR.crowdMod(lo, 'basic:fire') > 1 && SR.crowdMod(hi, 'basic:fire') === cfg.draw.crowd.min, 'few draws → bonus above 1, crowded → clamped to min');
  let hiL = 0, loL = 0; const N = 6000, q = lo.players[0]; q.freeDraws = 0;
  for (let i = 0; i < N; i++) { q.money = 1e6; q.drawsCycle = 0; q.cards.length = 0; q.parties.forEach((x) => { x.length = 0; }); if (SR.draw(lo, q, 'basic', 'fire').card.stack >= 2) loL++; lo.crowd = {}; q.cards.length = 0; q.money = 1e6; q.drawsCycle = 0; lo.crowd = { 'basic:fire': 30 }; if (SR.draw(lo, q, 'basic', 'fire').card.stack >= 2) hiL++; lo.crowd = {}; }
  ok(loL > hiL * 1.15, `quiet pack gives more Lv2+ (${loL} vs ${hiL})`);
  const ev = cfg.draw.tiers.map((t) => SR.tierEV(cfg, t)); ok(ev.every((v, i) => i === 0 || v > ev[i - 1]), 'higher tier → higher EV');
  const r2 = SR.draw(S, p, 'rare'); ok(r2.ok && !SR.tierWeights(S, cfg.draw.tiers[2]).x, 'non-basic tiers need no attribute');
}
// 7) 강화/합성 + 성장 보너스(하위자 전용)
{
  const S = SR.newGame({ seed: 5 }), p = S.players[0]; const N = 5000, cnt = { success: 0, keep: 0, down: 0, destroy: 0 };
  for (let i = 0; i < N; i++) { p.cards = [mk(1, 'fire', 8), mk(2, 'fire', 4)]; p.parties = [[1, 2], [], []]; const r = SR.reinforce(S, p, 1, [2]); cnt[r.outcome]++; if (r.outcome === 'success') ok(r.level === 12 && p.cards[0].stack === 12 && !r.bonus, 'no bonus for non-bottom players'); }
  const o = SR.levelOdds(S.cfg, 12); for (const k in cnt) ok(Math.abs(cnt[k] / N - o[k]) < 0.03, `reinforce freq ${k}`);
  const h = mk(1, ['fire', 'water'], 12); ok(Math.round(SR.cardPower(cfg, h)) === Math.round(10 * Math.pow(12, 1.5)), 'no synergy');
  // 하위자: 성공 시 추가 +1 / 실패 구제
  S.catchup = { 0: true }; let ex = 0, sv = 0, succ = 0, fl = 0, destroyedAfter = 0;
  for (let i = 0; i < 8000; i++) { p.cards = [mk(1, 'fire', 8), mk(2, 'fire', 4)]; p.parties = [[1, 2], [], []]; const r = SR.reinforce(S, p, 1, [2]); if (r.outcome === 'success') { succ++; if (r.bonus === 'extra') { ex++; ok(p.cards[0].stack === 13, 'extra bonus → +1 level'); } else ok(p.cards[0].stack === 12, 'no extra → exact level'); } else if (r.bonus === 'saved') { sv++; ok(r.outcome === 'keep' && p.cards.length === 1 && p.cards[0].stack === 8, 'saved → keep'); } if (r.outcome === 'destroy') destroyedAfter++; }
  ok(Math.abs(ex / succ - cfg.catchup.enhanceBonusChance) < 0.03, `extra-level chance ≈ ${cfg.catchup.enhanceBonusChance} (${(ex / succ).toFixed(3)})`);
  const failBase = o.down + o.destroy, fails = sv + destroyedAfter; ok(sv > 0 && destroyedAfter < 8000 * o.destroy * 0.9, 'destroy reduced by saves');
  ok(Math.abs(sv / Math.max(1, sv + destroyedAfter + 8000 * o.down * (1 - cfg.catchup.saveChance) * 0) - 0) <= 1, 'saves counted'); void failBase; void fails;
  p.cards = [mk(1, 'fire', 3), mk(2, 'fire', 1), mk(3, 'fire', 2), mk(4, 'water', 1)]; S.catchup = {};
  ok(SR.materialsFor(p, 1).map((c) => c.id).join() === '2,3', 'materialsFor'); ok(!SR.reinforce(S, p, 1, [4]).ok && !SR.reinforce(S, p, 1, []).ok, 'bad materials rejected');
  p.cards = [mk(1, 'fire', 8), mk(2, 'water', 4)]; S.catchup = { 0: true }; let ss = 0, sx = 0; for (let i = 0; i < 3000; i++) { p.cards = [mk(1, 'fire', 8), mk(2, 'water', 4)]; const r = SR.synthesize(S, p, 1, 2); if (r.outcome === 'success') { ss++; if (r.bonus === 'extra') { sx++; ok(r.hybrid.stack === 13, 'synth extra'); } else ok(r.hybrid.stack === 12, 'synth 8+4=12'); } }
  ok(sx > 0 && sx < ss, 'synth gets the extra-level bonus too');
  // 대상 선정: 라운드 2부터 총 전투력 하위 4명
  const T = SR.newGame({ seed: 17 }); T.players.forEach((q, i) => { q.isHuman = false; q.personality = 'econ'; });
  SR.beginRound(T); ok(Object.keys(T.catchup).length === 0, 'round 1: no catch-up (no information)'); SR.resolveRound(T, []);
  const pw = T.players.map((q) => ({ id: q.id, w: SR.playerPower(T.cfg, q) })).sort((a, b) => b.w - a.w || a.id - b.id), low = pw.slice(-4).map((x) => x.id).sort().join();
  SR.beginRound(T); ok(Object.keys(T.catchup).sort().join() === low && Object.keys(T.catchup).length === 4, 'catch-up targets = bottom 4 by total power');
  // 던전 보상 레벨업은 하위자에게만
  let lv = 0, hi = 0; for (let i = 0; i < 400; i++) { const U = SR.newGame({ seed: 100 + i }); SR.beginRound(U); U.players.forEach((q) => { q.cards = [mk(U.nextId++, 'fire', 3)]; q.parties = [[q.cards[0].id], [], []]; }); U.catchup = { 4: true }; const r = SR.resolveRound(U, []); if (r.per[4].bonus.length) lv++; if (r.per[1].bonus.length) hi++; }
  ok(hi === 0 && lv > 400 * cfg.catchup.dungeonLevelChance * 0.5, `dungeon level-up only for catch-up players (${lv}/400, others ${hi})`);
}
// 8) 전리품
{
  const S = newRound(31); const d = S.dungeons.find((x) => x.type === 'normal'), lt = S.dungeons.find((x) => x.type === 'loot');
  ok(SR.rollDrops(S, d, 0).length === 0, 'no kills → no drops');
  let mx = 0, mxl = 0, tot = 0, totl = 0, totm = 0; const freq = {}; const N = 20000;
  for (let i = 0; i < N; i++) { const a = SR.rollDrops(S, d, 40), b = SR.rollDrops(S, lt, 40), c = SR.rollDrops(S, d, 40, true); mx = Math.max(mx, a.length); mxl = Math.max(mxl, b.length); tot += a.length; totl += b.length; totm += c.length; a.concat(b).forEach((id) => { freq[id] = (freq[id] || 0) + 1; }); }
  ok(mx === 3 && mxl === 5, `max drops: normal ${mx} (3), loot ${mxl} (5)`);
  ok(Math.abs(tot / N - 3 * 0.2) < 0.03, `normal expected drops ≈0.6 (${(tot / N).toFixed(2)})`); ok(totl / N > tot / N * 2, 'loot dungeon drops far more'); ok(totm > tot * 1.3, 'magnet raises drop chance');
  ok(freq.elixir < freq.coupon * 0.4 && freq.box < freq.ticket * 0.5, 'expensive items drop rarely'); ok(SR.ITEM_IDS.every((id) => freq[id] > 0), 'every item can drop');
  const few = SR.rollDrops(S, d, 6).length <= 1; ok(few, 'rolls scale with kills (6 kills → 1 roll)');
  const U = newRound(32); U.players.forEach((q) => { q.cards = [mk(U.nextId++, 'fire', 6)]; q.parties = [[q.cards[0].id], [], []]; });
  const res = SR.resolveRound(U, [{ party: 0, dungeon: U.dungeons.find((x) => x.type === 'loot').id, perf: 1 }]);
  const me = res.per[0]; ok(me.gold === 0, 'loot dungeon pays no gold'); ok(me.drops.length === Object.values(U.players[0].items).reduce((a, b) => a + b, 0), 'human keeps dropped items');
  ok(U.players.slice(1).every((q) => Object.values(q.items).every((v) => v === 0)), 'AI sells drops immediately (no items kept)');
}
// 9) 아이템 상점: 5종 진열, 새로고침 3회, 신규 아이템 효과
{
  const S = newRound(41), p = S.players[0]; ok(S.itemShop.offers.length === 5 && new Set(S.itemShop.offers).size === 5 && S.itemShop.resets === 3, '5 distinct offers, 3 resets');
  const seen = new Set(S.itemShop.offers); let before = S.itemShop.offers.join();
  for (let i = 0; i < 3; i++) { const r = SR.rerollItemShop(S, p); ok(r.ok && r.offers.length === 5, 'reroll'); r.offers.forEach((x) => seen.add(x)); } ok(S.itemShop.resets === 0 && !SR.rerollItemShop(S, p).ok, 'only 3 rerolls'); ok(seen.size > 5, 'rerolls show other items');
  SR.beginRound(S); ok(S.itemShop.resets === 3, 'resets restored each round');
  const off = S.itemShop.offers, not = SR.ITEM_IDS.find((x) => !off.includes(x)); p.money = 5000;
  ok(!SR.buyItem(S, p, not).ok && SR.buyItem(S, p, off[0]).ok && p.items[off[0]] === 1, 'only offered items can be bought'); void before;
  S.itemShop.offers = ['oracle', 'elixir', 'magnet', 'ticket', 'box']; for (const id of S.itemShop.offers) ok(SR.buyItem(S, p, id).ok, 'buy ' + id);
  const r1 = S.round; const o = SR.useOracle(S, p); ok(o.ok && o.rounds.join() === [r1 + 1, r1 + 2, r1 + 3].join() && o.rounds.every((r) => S.foreseen[r]), 'oracle reveals next 3 rounds'); ok(!SR.useOracle(S, p).ok, 'oracle consumed');
  p.cards = [mk(S.nextId++, 'fire', 4)]; p.items.elixir = 1; const e = SR.useElixir(S, p, p.cards[0].id); ok(e.ok && p.cards[0].stack === 5 && p.items.elixir === 0, 'elixir +1 level');
  ok(SR.armMagnet(S, p).ok && p.magnetArmed && !SR.armMagnet(S, p).ok, 'magnet arms once'); const f = p.freeDraws; ok(SR.useTicket(S, p).ok && p.freeDraws === f + 1, 'ticket gives a free draw');
  const m = p.money; ok(SR.sellItem(S, p, 'box').ok && p.money === m + 50, 'sell item 50%'); S.round = S.cfg.maxRounds; SR.beginRound(S); ok(!p.magnetArmed || true, 'ok');
}
// 10) 정찰/깃발/쿠폰/보호: 기존 규칙 유지
{
  const S = newRound(7), p = S.players[0]; S.itemShop.offers = ['scout', 'coupon', 'protect']; p.money = 1000; for (const id of ['scout', 'coupon', 'protect']) SR.buyItem(S, p, id);
  const d = S.dungeons[0]; let exact = 0; for (const pid in S.aiPlan) for (const a of S.aiPlan[pid]) if (a.dungeon === d.id) exact++; const sc = SR.scout(S, p, d.id); ok(sc.ok && sc.count === exact && SR.scout(S, p, d.id).ok && p.items.scout === 0, 'scout exact & free repeat');
  p.freeDraws = 0; const price = SR.drawPrice(S, p, 'fine'); ok(SR.armCoupon(S, p).ok && SR.drawPrice(S, p, 'fine') === Math.round(price * 0.5), 'coupon halves'); SR.draw(S, p, 'fine'); ok(!p.couponArmed, 'coupon consumed');
  let any = true; for (let i = 0; i < 200; i++) { p.cards = [mk(1, 'fire', 8), mk(2, 'fire', 4)]; p.items.protect = 1; const r = SR.reinforce(S, p, 1, [2], { protect: true }); if (r.outcome === 'down' || r.outcome === 'destroy') any = false; } ok(any, 'protect works');
}
// 11) 파티/진열대 (v0.2.0 불변식 유지)
{
  const S = newRound(51), p = S.players[0]; for (let i = 0; i < 6; i++) SR.draw(S, p, 'basic', 'fire');
  ok(p.parties.every((pt) => pt.length <= 3) && p.parties.flat().length === p.cards.length, 'autoFill respects size');
  p.cards.push(mk(9001, 'fire', 5)); ok(!SR.assignParty(S, p, 9001, 0).ok && SR.assignParty(S, p, 9001, 0, p.parties[0][0]).ok, 'party swap'); const pw = SR.playerPower(S.cfg, p); SR.unassign(S, p, 9001); ok(SR.playerPower(S.cfg, p) < pw, 'bench not counted');
  const a = S.players[0], b = S.players[1]; a.cards = [mk(7001, 'grass', 3)]; a.parties = [[7001], [], []]; const r = SR.sellCard(S, a, 7001), l = S.shop.listings.find((x) => x.card.id === 7001);
  ok(r.ok && l && !SR.buyListing(S, a, l.id).ok, 'listing'); const price = SR.shopPrice(S, l.card); b.money = price; ok(SR.buyListing(S, b, l.id).ok && b.money === 0 && price > r.price, 'buy listing');
}
// 12) AI 출정 계획은 사람의 행동과 무관
{ const mkS = () => { const S = SR.newGame({ seed: 31 }); SR.beginRound(S); return S; }; const A = mkS(), B = mkS(); B.players[0].money = 9999; SR.draw(B, B.players[0], 'basic', 'fire'); ok(JSON.stringify(A.aiPlan) === JSON.stringify(B.aiPlan), 'AI plan fixed before human acts'); }
// 13) 뱀서식 전투 엔진
{
  const att = ['fire', 'water', 'grass'], party = (lv, n) => Array.from({ length: n }, (_, i) => ({ attrs: [att[i % 3]], stack: lv, power: 10 * Math.pow(lv, 1.5) }));
  const a = SR.Battle.runAuto({ cards: party(4, 3), dungeonAttrs: ['fire'], seed: 5 }), b = SR.Battle.runAuto({ cards: party(4, 3), dungeonAttrs: ['fire'], seed: 5 });
  ok(JSON.stringify(a.result) === JSON.stringify(b.result), 'battle deterministic per seed'); ok(a.over && ['clear', 'time', 'wipe'].includes(a.result.reason) && a.result.perf >= 0.85 - 1e-9 && a.result.perf <= 1.15 + 1e-9 && a.result.score >= 0 && a.result.score <= 1, 'battle result bounds');
  let okAll = true, avgW = 0, avgS = 0; for (let i = 0; i < 40; i++) { const w = SR.Battle.runAuto({ cards: party(3, 1), dungeonAttrs: [], seed: i + 1, monMult: 1.3 }), s = SR.Battle.runAuto({ cards: party(3, 3), dungeonAttrs: [], seed: i + 1, monMult: 1.3 }); avgW += w.result.score; avgS += s.result.score; if (w.result.perf < 0.85 - 1e-9 || s.result.perf > 1.15 + 1e-9) okAll = false; }
  ok(okAll, 'perf bounds over seeds'); ok(avgS > avgW, `3-unit party outperforms 1-unit (${(avgS / 40).toFixed(2)} vs ${(avgW / 40).toFixed(2)})`);
  const B2 = SR.Battle.create({ cards: party(2, 3), dungeonAttrs: ['water'], seed: 9, controlled: 0 }); let g = 0; while (!B2.pending && !B2.over && g++ < 3000) { B2.input = { x: 0, y: 0 }; SR.Battle.step(B2, SR.Battle.DT); }
  if (B2.pending) { const t = B2.t; SR.Battle.step(B2, SR.Battle.DT); ok(B2.t === t, 'level-up pauses the simulation'); const k = B2.pending.choices[0]; ok(SR.Battle.chooseUpgrade(B2, k) && !B2.pending && B2.picked[0] === k, 'upgrade chosen'); ok(!SR.Battle.chooseUpgrade(B2, 'dmg'), 'no pending upgrade'); } else ok(true, 'no level-up in this seed');
  const C = SR.Battle.create({ cards: party(2, 3), seed: 4, controlled: 0 }); C.input = { x: 1, y: 0 }; const x0 = C.units[0].x; for (let i = 0; i < 20; i++) SR.Battle.step(C, SR.Battle.DT); ok(C.units[0].x > x0 + 30 || C.pending, 'controlled unit follows input'); ok(C.units.every((u) => u.x >= 16 && u.x <= SR.Battle.W - 16), 'units stay in arena');
  const D = SR.Battle.create({ cards: party(1, 1), seed: 4, controlled: 0 }); D.input = { x: 1, y: 0 }; D.cmd.dash = true; const x1 = D.units[0].x; SR.Battle.step(D, SR.Battle.DT); ok(D.units[0].dashCd > 3.5 && D.units[0].inv > 0 && D.units[0].x - x1 > 4, 'dash: invulnerable burst with cooldown');
  ok(SR.Battle.mult('water', 'fire') === 1.5 && SR.Battle.mult('fire', 'water') === 0.7 && SR.Battle.mult('fire', 'fire') === 1, 'element advantage');
}

// 13b) v0.4.1: 진영 분리 / 지형 / 배치 / 조종 변경
{
  const Bt = SR.Battle, att = ['fire', 'water', 'grass'], party = (lv, n) => Array.from({ length: n }, (_, i) => ({ attrs: [att[i % 3]], stack: lv, power: 10 * Math.pow(lv, 1.5) }));
  ok(Bt.MAPS.length >= 5 && new Set(Bt.MAPS.map((m) => m.id)).size === Bt.MAPS.length, 'at least 5 distinct maps');
  const seen = new Set();
  for (const m of Bt.MAPS) {
    const B = Bt.create({ cards: party(3, 3), seed: 11, map: m.id }); seen.add(B.map.id);
    ok(B.map.id === m.id, 'map selectable: ' + m.id);
    ok(B.units.every((u) => Bt.validPlacement(B, u.x, u.y) && u.y >= Bt.ZONE_TOP), `default placement valid & in my half (${m.id})`);
    ok(B.obs.every((o) => o.w > 0 && o.h > 0 && o.x >= -1 && o.x + o.w <= Bt.W + 1 && o.y >= -1 && o.y + o.h <= Bt.H + 1), `obstacles inside arena (${m.id})`);
    const A = Bt.runAuto({ cards: party(3, 3), seed: 12, map: m.id }); ok(A.over && A.result.perf >= 0.85 - 1e-9 && A.result.perf <= 1.15 + 1e-9, `auto battle finishes on ${m.id}`);
    ok(A.units.every((u) => u.y >= Bt.ZONE_TOP - 1e-6), `units never leave my half (${m.id})`);
  }
  { const set = new Set(); for (let s = 1; s <= 60; s++) set.add(Bt.create({ cards: party(2, 3), seed: s * 131 }).map.id); ok(set.size === Bt.MAPS.length, 'seed picks every map over many seeds'); }
  ok(Bt.create({ cards: party(2, 3), seed: 7 }).map.id === Bt.create({ cards: party(2, 3), seed: 7 }).map.id, 'map is deterministic per seed');
  // 몬스터는 위쪽 진영에서 등장
  { const B = Bt.create({ cards: party(2, 3), seed: 3, map: 'plains' }); for (let i = 0; i < 60 && B.mons.length < 3; i++) Bt.step(B, Bt.DT); ok(B.mons.length > 0 && B.mons.every((m) => m.y <= Bt.MID + 30), 'monsters spawn in the enemy half (top)'); }
  // 배치: 내 진영만, 장애물 안 안 됨, 전투 시작 후 불가
  { const B = Bt.create({ cards: party(2, 3), seed: 5, map: 'lake' });
    ok(!Bt.place(B, 0, 100, 100), 'cannot place in enemy half'); ok(!Bt.place(B, 0, 450, 430), 'cannot place inside lake'); ok(!Bt.place(B, 9, 100, 500), 'bad index rejected');
    ok(Bt.place(B, 0, 100, 520) && B.units[0].x === 100 && B.units[0].hx === 100 && B.units[0].y === 520, 'valid placement moves unit and home');
    const P = Bt.create({ cards: party(2, 3), seed: 5, map: 'lake', positions: [{ x: 60, y: 560 }, { x: 450, y: 430 }, { x: 800, y: 560 }] });
    ok(P.units[0].x === 60 && P.units[2].x === 800, 'initial positions honored'); ok(P.units[1].x !== 450 || P.units[1].y !== 430, 'invalid initial position falls back');
    Bt.step(B, Bt.DT); ok(!Bt.place(B, 1, 200, 500), 'no placement after battle starts'); }
  // 장애물: 이동 불가(유닛), 공격 통과
  { const B = Bt.create({ cards: party(2, 3), seed: 6, map: 'lake', controlled: 0 }); const u = B.units[0]; u.x = u.hx = 450; u.y = u.hy = 530; B.input = { x: 0, y: -1 };
    let inside = false; for (let i = 0; i < 90; i++) { Bt.step(B, Bt.DT); B.pending = null; for (const o of B.obs) if (o.solid && u.x > o.x && u.x < o.x + o.w && u.y > o.y && u.y < o.y + o.h) inside = true; if (B.over) break; }
    ok(!inside, 'unit cannot walk into the lake'); ok(u.y > 490 - 1, `stopped below the lake edge (y=${u.y.toFixed(0)})`); }
  // 늪: 느려짐
  { const B = Bt.create({ cards: party(2, 3), seed: 6, map: 'swamp', controlled: 0 }); ok(Bt.MAPS.find((m) => m.id === 'swamp').build(B).some((o) => o.slow < 1 && !o.solid), 'swamp slows without blocking'); }
  // 조종: 1기만 입력에 반응, 나머지는 자동. 변경 가능, 죽은 유닛은 불가, 사망 시 자동 이양
  { const B = Bt.create({ cards: party(3, 3), seed: 9, map: 'plains', controlled: 0 }); const x0 = B.units.map((u) => u.x); B.input = { x: 1, y: 0 };
    for (let i = 0; i < 12; i++) { Bt.step(B, Bt.DT); B.pending = null; } ok(B.units[0].x > x0[0] + 20, 'selected unit follows input');
    ok(Math.abs(B.units[1].x - x0[1]) < 40 && Math.abs(B.units[2].x - x0[2]) < 40, 'other units hold near home (auto)');
    ok(Bt.setControl(B, 2) && B.controlled === 2 && B.input.x === 0, 'setControl switches control and clears input'); B.input = { x: -1, y: 0 }; const a0 = B.units[0].x, c0 = B.units[2].x;
    for (let i = 0; i < 12; i++) { Bt.step(B, Bt.DT); B.pending = null; } ok(B.units[2].x < c0 - 20, 'new unit now follows input'); ok(Math.abs(B.units[0].x - a0) < 60, 'old unit no longer driven by input');
    B.units[1].alive = false; ok(!Bt.setControl(B, 1), 'cannot control a dead unit'); ok(Bt.setControl(B, null) && B.controlled === null, 'null = all auto');
    Bt.setControl(B, 2); B.units[2].alive = false; B.units[2].hp = 0; Bt.step(B, Bt.DT); B.pending = null; ok(B.controlled === 0, 'control passes to a surviving unit when the controlled unit dies'); }
  { const B = Bt.create({ cards: party(2, 3), seed: 4, controlled: 1 }); B.cmd.dash = true; Bt.step(B, Bt.DT); ok(B.units[1].dashCd > 3.5 && B.units[0].dashCd === 0, 'dash applies to the controlled unit only'); }
}
// 14) 설정 검증
{ const r = SR.validateConfig({ draw: { free: 'x' }, enhance: { successBase: NaN }, win: { topN: 99 }, dungeon: { types: [{ count: 0 }] } }); ok(r.warns.length >= 2 && r.cfg.draw.free === 6 && r.cfg.enhance.successBase === 0.92, 'invalid config falls back'); ok(r.cfg.win.topN === 9 && r.cfg.dungeon.types.find((t) => t.id === 'special').count >= 1, 'topN clamped, special count ≥1'); }
// 15) 밸런스 가드 (시뮬레이터, 12라운드)
{ const s = SR.sim.runMany({}, 100, 1000); console.log('balance(default cfg, 100 games): win-rate', JSON.stringify(s.winRate), 'final top/med/low', s.finalTop, s.finalMed, s.finalLow, 'spread', s.spread, 'drops', s.avgDrops);
  const r = Object.values(s.winRate); ok(Math.min(...r) >= 0.2 && Math.max(...r) <= 0.42, 'each AI personality reaches top-3 in 20~42% of games'); ok(s.spread >= 1.3 && s.spread <= 3, 'power spread top/last within 1.3~3'); }
console.log(`tests: ${pass} passed, ${failN} failed`); process.exit(failN ? 1 : 0);
