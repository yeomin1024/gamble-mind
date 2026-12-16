// VERSION: v0.2.0 — 2026-12-16 — 파티(최대3, 파티당 카드3) 편성/파티 단위 토벌, 플레이어 상점(타 유저 판매 카드 구매) 추가
// v0.1.0 — 코어 로직(카드/강화/합성/경제/던전/AI) 초기 작성
// 연구/교육용 게임 프로토타입이며 실제 도박·금융 조언이 아닙니다.
// 이 파일은 DOM 에 의존하지 않으므로 브라우저와 Node(시뮬레이터) 모두에서 동작합니다.
(function () {
  'use strict';
  const SR = (globalThis.SR = globalThis.SR || {});
  SR.VERSION = 'v0.2.0';

  // ─────────────────────────────────────────────────────────────
  // 상수
  // ─────────────────────────────────────────────────────────────
  const ATTRS = ['water', 'fire', 'grass'];
  const ATTR_INFO = {
    water: { name: '물', icon: '💧', color: '#4aa3ff' },
    fire: { name: '불', icon: '🔥', color: '#ff6b4a' },
    grass: { name: '풀', icon: '🌿', color: '#5ccf6a' },
  };
  // 상성(전투 전용): 물 > 불 > 풀 > 물
  const BEATS = { water: 'fire', fire: 'grass', grass: 'water' };
  const PERSONALITY = {
    safe: { label: '안정형', icon: '🛡️', risk: 0.15, synth: 0.6 },
    econ: { label: '경제형', icon: '💰', risk: 0.2, synth: 0.52 },
    aggro: { label: '공격형', icon: '⚔️', risk: 0.2, synth: 0.45 },
  };
  const AI_NAMES = ['루나', '아르카', '벨라', '카이로', '세이지', '미라', '도윤', '하랑', '오리온', '리나', '칼릭스', '소피', '다온', '제로', '유나'];
  const DUNGEON_NAMES = ['고요한 숲', '잊힌 광산', '안개 늪', '폐허 신전', '붉은 협곡', '속삭이는 동굴', '부서진 성채'];
  const ATTR_DUNGEON_NAMES = { water: '심해 동굴', fire: '화산 심장부', grass: '고대 정글' };

  // ─────────────────────────────────────────────────────────────
  // 기본 설정 (설정 화면에서 전부 조정 가능)
  // ─────────────────────────────────────────────────────────────
  const DEFAULT_CONFIG = {
    seed: 0, // 0 이면 새 게임마다 무작위 시드 생성 후 로그에 기록
    playerCount: 10, // 플레이어 포함
    maxRounds: 30,
    targetPower: 2500, // 이 전투력 이상이면 승리 (밸런스 시뮬레이터로 조정)
    startPacks: 2,
    packSize: 3,
    packPrice: 160,
    packPriceGrowth: 0.03, // 지금까지 구매한 팩 1개당 가격 상승률
    packLimit: 4, // 사이클당 구매 가능한 팩 수
    packWeights: { 1: 78, 2: 15, 3: 5, 4: 2 }, // 팩 속 카드 한 장의 스택 분포(가중치)
    up: {
      successBase: 0.9, successStep: 0.08, successMin: 0.2,
      downStart: 3, downBase: 0.08, downStep: 0.04,
      destroyStart: 5, destroyBase: 0.04, destroyStep: 0.05,
    },
    synth: {
      successBase: 0.92, successStep: 0.05, successMin: 0.3,
      synergy: 1.2, // 혼합 속성 전투력 배율
      downStartSum: 4, downShare: 0.4, // 실패 시 (파괴 제외분) 중 높은 쪽 -1 비율
      destroyStartSum: 5, destroyPerSum: 0.07, destroyMax: 0.85, // 실패 시 높은 쪽 파괴 비율
    },
    power: { perCard: 10, exp: 1.5 },
    sell: { base: 12, exp: 1.5, hybridMult: 1.2 },
    market: { demandUp: 1.5, demandDown: 0.8 },
    dungeon: {
      neutralCount: 3,
      monsterPower: 20, // 몬스터 1마리를 잡는 데 필요한 전투력
      attr: { monsters: [50, 70], reward: [34, 42], powerBonus: 0.3 },
      neutral: { monsters: [24, 48], reward: [28, 36] },
    },
    party: { count: 3, size: 3, autoFill: true, rankCountsBench: false }, // 순위/승리 전투력에 파티 미소속 카드를 포함할지
    shop: { markup: 1.5, ttl: 3, maxListings: 24 }, // 진열대 구매가 = 판매가 × markup, ttl 사이클 후 소멸
    ai: { incomeMult: 1.0, perfMean: 1.0, perfSd: 0.06 },
    logLevel: 'INFO',
  };

  // ─────────────────────────────────────────────────────────────
  // 로거: [STAGE] [TIMESTAMP] LEVEL key=value ...
  // ─────────────────────────────────────────────────────────────
  const LEVELS = { DEBUG: 10, INFO: 20, WARNING: 30, ERROR: 40 };
  const Logger = {
    level: LEVELS.INFO, buf: [], max: 800, echo: false, listeners: [],
    setLevel(name) { this.level = LEVELS[name] || LEVELS.INFO; },
    log(lv, stage, kv) {
      if (LEVELS[lv] < this.level) return;
      const ts = new Date().toISOString().slice(11, 23);
      let body = '';
      if (kv) for (const k in kv) {
        let v = kv[k];
        if (typeof v === 'number') v = Number.isInteger(v) ? v : +v.toFixed(3);
        else if (v && typeof v === 'object') v = JSON.stringify(v);
        body += ' ' + k + '=' + v;
      }
      const line = `[${stage}] [${ts}] ${lv}${body}`;
      this.buf.push({ lv, stage, line });
      if (this.buf.length > this.max) this.buf.shift();
      if (this.echo) console.log(line);
      for (const f of this.listeners) f(line, lv, stage);
    },
    debug(s, kv) { this.log('DEBUG', s, kv); },
    info(s, kv) { this.log('INFO', s, kv); },
    warn(s, kv) { this.log('WARNING', s, kv); },
    error(s, kv) { this.log('ERROR', s, kv); },
  };
  SR.Logger = Logger;
  const L = Logger;

  // ─────────────────────────────────────────────────────────────
  // 유틸 / 시드 고정 난수 (mulberry32, 상태는 S.rng 에 저장 → 세이브 가능)
  // ─────────────────────────────────────────────────────────────
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function rnd(S) {
    S.rng = (S.rng + 0x6d2b79f5) | 0;
    let t = S.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const randInt = (S, a, b) => a + Math.floor(rnd(S) * (b - a + 1));
  const pick = (S, arr) => arr[Math.floor(rnd(S) * arr.length)];
  function gauss(S) { // Box-Muller
    const u = Math.max(rnd(S), 1e-9), v = rnd(S);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function weighted(S, weights) { // {key: w}
    let tot = 0;
    for (const k in weights) tot += weights[k];
    let r = rnd(S) * tot;
    for (const k in weights) { r -= weights[k]; if (r < 0) return k; }
    return Object.keys(weights)[0];
  }
  function shuffle(S, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const deepCopy = (o) => JSON.parse(JSON.stringify(o));

  // 기본 설정에 사용자 값을 덮어쓰되, 타입이 다르거나 비정상이면 기본값 유지 + 경고
  function mergeConfig(def, user, path, warns) {
    const out = Array.isArray(def) ? def.slice() : {};
    for (const k in def) {
      const d = def[k], u = user ? user[k] : undefined, p = path ? path + '.' + k : k;
      if (u === undefined) { out[k] = deepCopy(d); continue; }
      if (d && typeof d === 'object' && !Array.isArray(d)) out[k] = mergeConfig(d, u, p, warns);
      else if (Array.isArray(d)) {
        const ok = Array.isArray(u) && u.length === d.length && u.every(Number.isFinite);
        if (!ok) { warns.push(`invalid ${p}`); out[k] = d.slice(); } else out[k] = u.slice();
      } else if (typeof d === 'number') {
        if (!Number.isFinite(u)) { warns.push(`invalid ${p}`); out[k] = d; } else out[k] = u;
      } else out[k] = typeof u === typeof d ? u : d;
    }
    return out;
  }
  function validateConfig(user) {
    const warns = [];
    const cfg = mergeConfig(DEFAULT_CONFIG, user || {}, '', warns);
    cfg.playerCount = clamp(Math.round(cfg.playerCount), 2, 16);
    cfg.maxRounds = clamp(Math.round(cfg.maxRounds), 1, 200);
    cfg.packSize = clamp(Math.round(cfg.packSize), 1, 8);
    cfg.packLimit = clamp(Math.round(cfg.packLimit), 0, 20);
    cfg.party.count = clamp(Math.round(cfg.party.count), 1, 4); cfg.party.size = clamp(Math.round(cfg.party.size), 1, 3); // 전투 유닛은 최대 3기
    cfg.shop.ttl = Math.max(1, Math.round(cfg.shop.ttl)); cfg.shop.maxListings = Math.max(1, Math.round(cfg.shop.maxListings)); cfg.shop.markup = Math.max(1, cfg.shop.markup);
    cfg.dungeon.neutralCount = clamp(Math.round(cfg.dungeon.neutralCount), 0, 8);
    cfg.dungeon.monsterPower = Math.max(1, cfg.dungeon.monsterPower);
    cfg.targetPower = Math.max(1, cfg.targetPower);
    const wsum = Object.values(cfg.packWeights).reduce((a, b) => a + (b > 0 ? b : 0), 0);
    if (wsum <= 0) { warns.push('packWeights sum<=0 → default'); cfg.packWeights = deepCopy(DEFAULT_CONFIG.packWeights); }
    for (const k in cfg.packWeights) if (!(cfg.packWeights[k] > 0)) delete cfg.packWeights[k];
    if (!LEVELS[cfg.logLevel]) cfg.logLevel = 'INFO';
    return { cfg, warns };
  }

  // ─────────────────────────────────────────────────────────────
  // 카드 / 전투력 / 확률표
  // ─────────────────────────────────────────────────────────────
  const attrKey = (attrs) => attrs.join('+');
  const isHybrid = (c) => c.attrs.length > 1;
  const hasId = (c, id) => c.id === id;

  function newCard(S, attrs, stack) {
    return { id: S.nextId++, attrs: attrs.slice().sort((a, b) => ATTRS.indexOf(a) - ATTRS.indexOf(b)), stack };
  }
  // 카드 1장의 전투력. dungeonAttr 가 있고 카드가 그 속성을 포함하면 속성 특화 보너스.
  function cardPower(cfg, card, dungeonAttr) {
    let p = cfg.power.perCard * Math.pow(card.stack, cfg.power.exp);
    if (isHybrid(card)) p *= cfg.synth.synergy;
    if (dungeonAttr && card.attrs.includes(dungeonAttr)) p *= 1 + cfg.dungeon.attr.powerBonus;
    return p;
  }
  const partyOf = (p, cardId) => p.parties.findIndex((pt) => pt.includes(cardId));
  const partyCards = (p, i) => p.parties[i].map((id) => p.cards.find((c) => c.id === id)).filter(Boolean);
  // 파티 1개의 전투력(속성 특화 던전이면 해당 속성 보너스 적용)
  function partyPower(cfg, p, i, dungeonAttr) {
    let t = 0;
    for (const c of partyCards(p, i)) t += cardPower(cfg, c, dungeonAttr);
    return Math.round(t);
  }
  // 순위/승리 판정용 총 전투력: 기본은 파티에 소속된 카드만 합산 (설정으로 전체 카드 합산 가능)
  function playerPower(cfg, p, dungeonAttr) {
    let t = 0;
    const set = cfg.party.rankCountsBench ? p.cards : p.parties.flatMap((_, i) => partyCards(p, i));
    for (const c of set) t += cardPower(cfg, c, dungeonAttr);
    return Math.round(t);
  }
  // 속성별 전투력(전투 유닛 능력치 용). 혼합 카드는 속성에 반씩 기여.
  function attrPowers(cfg, p, dungeonAttr) {
    const o = { water: 0, fire: 0, grass: 0 };
    for (const c of p.cards) {
      const v = cardPower(cfg, c, dungeonAttr) / c.attrs.length;
      for (const a of c.attrs) o[a] += v;
    }
    return o;
  }

  // 강화(s → s+1) 확률: 성공 / 유지 / 하락 / 파괴
  function upgradeOdds(cfg, s) {
    const u = cfg.up;
    const success = clamp(u.successBase - u.successStep * (s - 1), u.successMin, 1);
    const rem = 1 - success;
    const destroy = s >= u.destroyStart ? Math.min(u.destroyBase + u.destroyStep * (s - u.destroyStart), rem) : 0;
    const down = s >= u.downStart ? Math.min(u.downBase + u.downStep * (s - u.downStart), rem - destroy) : 0;
    return { success, keep: rem - destroy - down, down, destroy };
  }
  // 합성(서로 다른 속성 a, b) 확률. 하락/파괴는 스택이 높은 쪽 카드에 적용.
  function synthOdds(cfg, a, b) {
    const y = cfg.synth, sum = a + b;
    const success = clamp(y.successBase - y.successStep * (sum - 2), y.successMin, 1);
    const fail = 1 - success;
    const dShare = sum >= y.destroyStartSum ? clamp(y.destroyPerSum * (sum - y.destroyStartSum + 1), 0, y.destroyMax) : 0;
    const destroy = fail * dShare;
    const down = sum >= y.downStartSum ? (fail - destroy) * y.downShare : 0;
    return { success, keep: fail - destroy - down, down, destroy };
  }
  function sellPrice(S, card) {
    const c = S.cfg, dem = S.market ? S.market.demand : { water: 1, fire: 1, grass: 1 };
    let m = 0;
    for (const a of card.attrs) m += dem[a];
    m /= card.attrs.length;
    let v = c.sell.base * Math.pow(card.stack, c.sell.exp) * m;
    if (isHybrid(card)) v *= c.sell.hybridMult;
    return Math.max(1, Math.round(v));
  }
  const packPrice = (S, p) => Math.round(S.cfg.packPrice * (1 + S.cfg.packPriceGrowth * p.packsBought));

  // ─────────────────────────────────────────────────────────────
  // 게임 생성
  // ─────────────────────────────────────────────────────────────
  function newGame(userCfg) {
    const { cfg, warns } = validateConfig(userCfg);
    if (!cfg.seed) cfg.seed = ((Date.now() ^ Math.floor(Math.random() * 2147483647)) >>> 0) || 1;
    L.setLevel(cfg.logLevel);
    const S = {
      version: SR.VERSION, cfg, rng: cfg.seed | 0, round: 0, nextId: 1,
      players: [], market: null, dungeons: [], lastRanking: null, over: null, shop: { listings: [], nextId: 1 },
    };
    const names = shuffle(S, AI_NAMES);
    const pers = Object.keys(PERSONALITY);
    for (let i = 0; i < cfg.playerCount; i++) {
      S.players.push({
        id: i, name: i === 0 ? '나' : names[(i - 1) % names.length], isHuman: i === 0,
        personality: i === 0 ? null : pers[Math.floor(rnd(S) * pers.length)],
        money: 0, cards: [], parties: Array.from({ length: cfg.party.count }, () => []), packs: cfg.startPacks, packsBought: 0, packsBoughtCycle: 0,
        stats: { gold: 0, kills: 0 },
      });
    }
    L.info('CONFIG', { ver: SR.VERSION, seed: cfg.seed, players: cfg.playerCount, target: cfg.targetPower, maxRounds: cfg.maxRounds, startPacks: cfg.startPacks, warns: warns.length ? warns.join(';') : 'none' });
    L.info('CONFIG', { up: cfg.up, synth: cfg.synth });
    for (const w of warns) L.warn('CONFIG', { issue: w, next: '기본값으로 대체됨' });
    L.info('CONFIG', { ai: S.players.filter((p) => !p.isHuman).map((p) => p.name + ':' + p.personality).join(',') });
    return S;
  }

  // ─────────────────────────────────────────────────────────────
  // 행동 API (플레이어/AI 공용). 실패 시 {ok:false, err} 를 돌려주고 WARNING 로그.
  // ─────────────────────────────────────────────────────────────
  const fail = (p, op, err, kv) => { L.warn('EXEC', Object.assign({ op, who: p.name, err, next: '입력(카드/자금) 확인' }, kv)); return { ok: false, err }; };

  function rollPack(S) {
    const cards = [];
    for (let i = 0; i < S.cfg.packSize; i++) {
      const stack = +weighted(S, S.cfg.packWeights);
      cards.push(newCard(S, [pick(S, ATTRS)], stack));
    }
    return cards;
  }
  function buyPack(S, p) {
    const price = packPrice(S, p);
    if (p.packsBoughtCycle >= S.cfg.packLimit) return fail(p, 'buyPack', 'limit', { limit: S.cfg.packLimit });
    if (p.money < price) return fail(p, 'buyPack', 'money', { money: p.money, price });
    p.money -= price; p.packs++; p.packsBought++; p.packsBoughtCycle++;
    L.debug('PACK', { who: p.name, op: 'buy', price, money: p.money, packs: p.packs });
    return { ok: true, price };
  }
  function openPack(S, p) {
    if (p.packs <= 0) return fail(p, 'openPack', 'no_pack');
    p.packs--;
    const cards = rollPack(S);
    for (const c of cards) { p.cards.push(c); autoPlace(S, p, c); }
    L.debug('PACK', { who: p.name, op: 'open', cards: cards.map((c) => c.attrs[0] + c.stack).join(',') });
    return { ok: true, cards };
  }
  const findCard = (p, id) => p.cards.find((c) => c.id === id);
  const removeCard = (p, id) => {
    const i = p.cards.findIndex((c) => c.id === id); if (i >= 0) p.cards.splice(i, 1);
    for (const pt of p.parties) { const j = pt.indexOf(id); if (j >= 0) pt.splice(j, 1); }
  };

  function sellCard(S, p, id) {
    const c = findCard(p, id);
    if (!c) return fail(p, 'sell', 'no_card', { id });
    const price = sellPrice(S, c);
    p.money += price; removeCard(p, id);
    // 판매한 카드는 상점 진열대에 올라가 다른 참가자가 구매할 수 있다 (판매자는 즉시 정산)
    const sh = S.shop;
    sh.listings.push({ id: sh.nextId++, card: c, sellerId: p.id, sellerName: p.name, round: S.round });
    while (sh.listings.length > S.cfg.shop.maxListings) sh.listings.shift();
    L.debug('SELL', { who: p.name, card: attrKey(c.attrs) + c.stack, price, money: p.money, listed: shopPrice(S, c) });
    return { ok: true, price, card: c };
  }
  const shopPrice = (S, card) => Math.max(1, Math.round(sellPrice(S, card) * S.cfg.shop.markup));
  function buyListing(S, p, lid) {
    const sh = S.shop, i = sh.listings.findIndex((l) => l.id === lid);
    if (i < 0) return fail(p, 'buyListing', 'gone', { lid });
    const l = sh.listings[i], price = shopPrice(S, l.card);
    if (l.sellerId === p.id) return fail(p, 'buyListing', 'own_listing', { lid });
    if (p.money < price) return fail(p, 'buyListing', 'money', { money: p.money, price });
    p.money -= price; sh.listings.splice(i, 1); p.cards.push(l.card); autoPlace(S, p, l.card);
    L.debug('SHOP', { who: p.name, op: 'buy', card: attrKey(l.card.attrs) + l.card.stack, from: l.sellerName, price, money: p.money });
    return { ok: true, price, card: l.card, listing: l };
  }

  // ─ 파티 편성 ─
  function autoPlace(S, p, card) { // 빈 파티 칸이 있으면 앞 파티부터 채움
    if (!S.cfg.party.autoFill || partyOf(p, card.id) >= 0) return false;
    for (const pt of p.parties) if (pt.length < S.cfg.party.size) { pt.push(card.id); return true; }
    return false;
  }
  // 카드를 파티 i 에 배치. 가득 찼으면 swapWith(해당 파티의 카드 id)와 교체
  function assignParty(S, p, cardId, i, swapWith) {
    if (!findCard(p, cardId)) return fail(p, 'assign', 'no_card', { cardId });
    if (i < 0 || i >= p.parties.length) return fail(p, 'assign', 'bad_party', { i });
    const pt = p.parties[i], from = partyOf(p, cardId);
    if (from === i) return { ok: true };
    if (pt.length >= S.cfg.party.size) {
      if (swapWith == null || !pt.includes(swapWith)) return fail(p, 'assign', 'party_full', { i });
      pt.splice(pt.indexOf(swapWith), 1);
      if (from >= 0) p.parties[from].push(swapWith);
    }
    if (from >= 0) p.parties[from].splice(p.parties[from].indexOf(cardId), 1);
    pt.push(cardId);
    L.debug('PARTY', { who: p.name, op: 'assign', card: cardId, party: i, parties: p.parties.map((x) => x.length).join('/') });
    return { ok: true };
  }
  function unassign(S, p, cardId) {
    const f = partyOf(p, cardId); if (f < 0) return { ok: true };
    p.parties[f].splice(p.parties[f].indexOf(cardId), 1); return { ok: true };
  }
  // 전투력 상위 카드로 자동 편성: 상위 (파티수×크기)장을 파티 수만큼 뱀(snake) 분배해 파티 전투력을 균등하게
  function autoForm(S, p) {
    const cfg = S.cfg, size = cfg.party.size, maxCards = cfg.party.count * size;
    const top = p.cards.slice().sort((a, b) => cardPower(cfg, b) - cardPower(cfg, a) || a.id - b.id).slice(0, maxCards);
    const k = Math.min(cfg.party.count, Math.max(1, Math.ceil(top.length / size)));
    p.parties = Array.from({ length: cfg.party.count }, () => []);
    top.forEach((c, i) => { const r = Math.floor(i / k), pos = r % 2 === 0 ? i % k : k - 1 - (i % k); p.parties[pos].push(c.id); });
    L.debug('PARTY', { who: p.name, op: 'autoForm', sizes: p.parties.map((x) => x.length).join('/'), power: p.parties.map((_, i) => partyPower(cfg, p, i)).join('/') });
    return { ok: true };
  }

  // 강화: 같은 속성(키) 카드 하나를 재료로 소모해 대상 +1 시도
  function upgrade(S, p, targetId, matId) {
    const t = findCard(p, targetId), m = findCard(p, matId);
    if (!t || !m || t.id === m.id) return fail(p, 'upgrade', 'bad_cards', { targetId, matId });
    if (attrKey(t.attrs) !== attrKey(m.attrs)) return fail(p, 'upgrade', 'attr_mismatch');
    const o = upgradeOdds(S.cfg, t.stack);
    const r = rnd(S);
    let outcome;
    if (r < o.success) outcome = 'success';
    else if (r < o.success + o.keep) outcome = 'keep';
    else if (r < o.success + o.keep + o.down) outcome = 'down';
    else outcome = 'destroy';
    const before = t.stack;
    removeCard(p, m.id);
    if (outcome === 'success') t.stack++;
    else if (outcome === 'down') t.stack = Math.max(1, t.stack - 1);
    else if (outcome === 'destroy') removeCard(p, t.id);
    L.debug('UPGRADE', { who: p.name, key: attrKey(t.attrs), from: before, outcome, roll: r, odds: o, mat: m.stack });
    return { ok: true, outcome, odds: o, target: t, before, after: outcome === 'destroy' ? 0 : t.stack, material: m };
  }
  // 합성: 서로 다른 속성의 순수 카드 둘 → 혼합 카드. 실패 시 높은 쪽에 페널티.
  function synthesize(S, p, idA, idB) {
    const a = findCard(p, idA), b = findCard(p, idB);
    if (!a || !b || a.id === b.id) return fail(p, 'synth', 'bad_cards', { idA, idB });
    if (isHybrid(a) || isHybrid(b)) return fail(p, 'synth', 'hybrid_not_allowed');
    if (a.attrs[0] === b.attrs[0]) return fail(p, 'synth', 'same_attr');
    const o = synthOdds(S.cfg, a.stack, b.stack);
    const r = rnd(S);
    let outcome;
    if (r < o.success) outcome = 'success';
    else if (r < o.success + o.keep) outcome = 'keep';
    else if (r < o.success + o.keep + o.down) outcome = 'down';
    else outcome = 'destroy';
    let hi = a.stack > b.stack ? a : b.stack > a.stack ? b : (rnd(S) < 0.5 ? a : b);
    let res = { ok: true, outcome, odds: o, a, b, hi };
    if (outcome === 'success') {
      const pa = partyOf(p, a.id), pb = partyOf(p, b.id), want = pa >= 0 ? pa : pb;
      removeCard(p, a.id); removeCard(p, b.id);
      const h = newCard(S, [a.attrs[0], b.attrs[0]], a.stack + b.stack);
      p.cards.push(h); res.hybrid = h;
      if (want >= 0 && p.parties[want].length < S.cfg.party.size) p.parties[want].push(h.id); else autoPlace(S, p, h);
    } else if (outcome === 'down' && hi.stack >= 2) hi.stack--;
    else if (outcome === 'destroy') removeCard(p, hi.id);
    L.debug('SYNTH', { who: p.name, a: a.attrs[0] + a.stack, b: b.attrs[0] + b.stack, outcome, roll: r, odds: o });
    return res;
  }

  // ─────────────────────────────────────────────────────────────
  // 사이클 시작: 시장/던전 생성 → AI 정비
  // ─────────────────────────────────────────────────────────────
  function rollMarket(S) {
    const sp = pick(S, ATTRS), d = {};
    for (const a of ATTRS) d[a] = a === sp ? S.cfg.market.demandUp : S.cfg.market.demandDown;
    return { special: sp, demand: d };
  }
  function rollDungeons(S, special) {
    const dc = S.cfg.dungeon, list = [];
    list.push({
      id: 'd0', attr: special, name: ATTR_DUNGEON_NAMES[special],
      monsters: randInt(S, dc.attr.monsters[0], dc.attr.monsters[1]),
      reward: randInt(S, dc.attr.reward[0], dc.attr.reward[1]),
    });
    const names = shuffle(S, DUNGEON_NAMES);
    for (let i = 0; i < dc.neutralCount; i++) {
      list.push({
        id: 'd' + (i + 1), attr: null, name: names[i % names.length],
        monsters: randInt(S, dc.neutral.monsters[0], dc.neutral.monsters[1]),
        reward: randInt(S, dc.neutral.reward[0], dc.neutral.reward[1]),
      });
    }
    return list;
  }
  function beginRound(S) {
    S.round++;
    S.market = rollMarket(S);
    S.dungeons = rollDungeons(S, S.market.special);
    for (const p of S.players) p.packsBoughtCycle = 0;
    const before = S.shop.listings.length;
    S.shop.listings = S.shop.listings.filter((l) => S.round - l.round < S.cfg.shop.ttl);
    if (before !== S.shop.listings.length) L.debug('SHOP', { op: 'expire', removed: before - S.shop.listings.length, left: S.shop.listings.length });
    L.info('DUNGEON', { round: S.round, special: S.market.special, demand: S.market.demand, dungeons: S.dungeons.map((d) => `${d.id}:${d.attr || '-'}:${d.monsters}x${d.reward}`).join(',') });
    // AI 정비 (플레이어와 동시에 진행되는 것으로 간주, 결과는 비공개)
    for (const p of S.players) if (!p.isHuman) aiMaintain(S, p);
  }

  // ─────────────────────────────────────────────────────────────
  // AI
  // ─────────────────────────────────────────────────────────────
  function groupByKey(cards) {
    const g = {};
    for (const c of cards) (g[attrKey(c.attrs)] = g[attrKey(c.attrs)] || []).push(c);
    for (const k in g) g[k].sort((a, b) => b.stack - a.stack || a.id - b.id);
    return g;
  }
  function focusKey(cfg, p) {
    const g = groupByKey(p.cards.filter((c) => !isHybrid(c)));
    let best = null, bp = -1;
    for (const k in g) { const v = g[k].reduce((s, c) => s + cardPower(cfg, c), 0); if (v > bp) { bp = v; best = k; } }
    return best;
  }
  function aiMaintain(S, p) {
    const cfg = S.cfg, prof = PERSONALITY[p.personality];
    const pw0 = playerPower(cfg, p), money0 = p.money;
    // 1) 팩 구매 자금이 모자라면 비주력 1스택 카드를 팔아 마련. 경제형은 수요가 높을 때도 판매
    const fk = focusKey(cfg, p);
    const sellables = () => p.cards.filter((c) => c.stack === 1 && attrKey(c.attrs) !== fk && !isHybrid(c));
    const price = packPrice(S, p);
    if (p.money < price) {
      const need = price - p.money;
      const cand = sellables().sort((a, b) => sellPrice(S, b) - sellPrice(S, a));
      const tot = cand.reduce((s, c) => s + sellPrice(S, c), 0);
      if (tot >= need) { let got = 0; for (const c of cand) { if (got >= need) break; got += sellCard(S, p, c.id).price; } }
    } else if (p.personality === 'econ') {
      for (const c of sellables()) if (S.market.demand[c.attrs[0]] > 1.2) sellCard(S, p, c.id);
    }
    // 1.5) 상점 진열대: 주력 속성 카드가 팩보다 스택당 저렴하면 구매
    let shopBuys = 0;
    if (fk) {
      const ws = cfg.packWeights, wt = Object.values(ws).reduce((a, b) => a + b, 0);
      const meanStack = Object.keys(ws).reduce((a, k) => a + (+k) * ws[k], 0) / wt;
      const packCps = packPrice(S, p) / (cfg.packSize * meanStack) * 3; // 팩은 3속성 중 무작위라 주력 속성 스택당 비용은 약 3배
      const cand = S.shop.listings.filter((l) => l.sellerId !== p.id && attrKey(l.card.attrs) === fk).sort((a, b) => shopPrice(S, a.card) / a.card.stack - shopPrice(S, b.card) / b.card.stack);
      for (const l of cand) { const pr = shopPrice(S, l.card); if (pr <= p.money && pr / l.card.stack <= packCps) { if (buyListing(S, p, l.id).ok) shopBuys++; } }
    }
    // 2) 팩 구매 & 개봉
    let bought = 0;
    while (p.packsBoughtCycle < cfg.packLimit && p.money >= packPrice(S, p)) { buyPack(S, p); bought++; }
    const opened = p.packs;
    while (p.packs > 0) openPack(S, p);
    // 3) 강화
    let ups = 0;
    for (let guard = 0; guard < 80; guard++) {
      const groups = groupByKey(p.cards);
      const keys = Object.keys(groups).sort((a, b) => groups[b].reduce((s, c) => s + cardPower(cfg, c), 0) - groups[a].reduce((s, c) => s + cardPower(cfg, c), 0));
      let acted = false;
      for (const k of keys) {
        const g = groups[k];
        if (g.length < 2) continue;
        for (const t of g) {
          const mat = g.slice().reverse().find((c) => c.id !== t.id);
          const o = upgradeOdds(cfg, t.stack);
          if (o.down + o.destroy <= prof.risk + 1e-9 && o.success >= 0.35) { upgrade(S, p, t.id, mat.id); ups++; acted = true; break; }
        }
        if (acted) break;
      }
      if (!acted) break;
    }
    // 4) 합성 (기대이득이 양수이고 성공률이 성향 기준 이상일 때)
    let syn = 0;
    for (let n = 0; n < 3; n++) {
      let best = null, bv = 0;
      const pure = p.cards.filter((c) => !isHybrid(c));
      for (let i = 0; i < pure.length; i++) for (let j = i + 1; j < pure.length; j++) {
        const a = pure[i], b = pure[j];
        if (a.attrs[0] === b.attrs[0] || a.stack + b.stack < 4) continue;
        const o = synthOdds(cfg, a.stack, b.stack);
        if (o.success < prof.synth) continue;
        const gain = cardPower(cfg, { attrs: [a.attrs[0], b.attrs[0]], stack: a.stack + b.stack }) - cardPower(cfg, a) - cardPower(cfg, b);
        const hi = a.stack >= b.stack ? a : b;
        const ev = o.success * gain - o.destroy * cardPower(cfg, hi);
        if (ev > bv) { bv = ev; best = [a, b]; }
      }
      if (!best) break;
      synthesize(S, p, best[0].id, best[1].id); syn++;
    }
    autoForm(S, p);
    // 파티에 못 들어간 비주력 카드(벤치)는 상점에 팔아 자금 확보 → 진열대에 올라가 다른 참가자가 구매 가능
    const fk2 = focusKey(cfg, p); let benchSold = 0;
    for (const c of p.cards.slice()) if (partyOf(p, c.id) < 0 && attrKey(c.attrs) !== fk2) { sellCard(S, p, c.id); benchSold++; }
    L.debug('AI', { who: p.name, type: p.personality, bought, opened, shopBuys, benchSold, upgrades: ups, synths: syn, money: `${money0}->${p.money}`, power: `${pw0}->${playerPower(cfg, p)}` });
  }
  // 파티별 던전 선택(공개 정보만 사용: 직전 사이클 순위의 타인 전투력). 현재 라운드의 타인 선택은 알 수 없음.
  // 같은 사람이 앞서 보낸 파티는 해당 던전의 경쟁자로 계산한다.
  function aiAssign(S, p) {
    const cfg = S.cfg, N = S.players.length, mp = cfg.dungeon.monsterPower;
    const prev = S.lastRanking ? S.lastRanking.filter((r) => r.pid !== p.id).map((r) => r.power) : null;
    const myTot = playerPower(cfg, p);
    const avgOther = prev && prev.length ? prev.reduce((a, b) => a + b, 0) / prev.length * 1.1 : myTot;
    const perParty = Math.max(1, cfg.party.count) * 0.6 + 0.4; // 타인이 보내는 파티 수의 대략적 기대치
    const capO = (avgOther / Math.max(1, cfg.party.count)) / mp; // 타인 파티 1개의 평균 토벌 능력
    const tot = S.dungeons.reduce((s, d) => s + d.monsters * d.reward, 0);
    const mine = {}; const out = [];
    const order = p.parties.map((_, i) => i).filter((i) => p.parties[i].length).sort((a, b) => partyPower(cfg, p, b) - partyPower(cfg, p, a));
    for (const i of order) {
      let best = null, bv = -1; const scores = {};
      for (const d of S.dungeons) {
        const w = (d.monsters * d.reward) / tot, k = (N - 1) * perParty * w;
        const cap = partyPower(cfg, p, i, d.attr) / mp, mc = mine[d.id] || 0;
        const kills = Math.floor(cap * Math.min(1, d.monsters / (cap + mc + k * capO)));
        const v = kills * d.reward * (1 + 0.15 * gauss(S));
        scores[d.id] = Math.round(v);
        if (v > bv) { bv = v; best = d.id; }
      }
      const dd = S.dungeons.find((d) => d.id === best);
      mine[best] = (mine[best] || 0) + partyPower(cfg, p, i, dd.attr) / mp;
      out.push({ party: i, dungeon: best });
      L.debug('AI', { who: p.name, op: 'dungeon', party: i, pick: best, scores });
    }
    return out;
  }

  // ─────────────────────────────────────────────────────────────
  // 토벌 정산 (파티 단위)
  // humanAssign: [{party, dungeon, perf}] — 사람 플레이어의 출정 파티. AI 는 aiAssign 으로 자동 결정.
  // ─────────────────────────────────────────────────────────────
  function resolveRound(S, humanAssign) {
    const cfg = S.cfg, mp = cfg.dungeon.monsterPower, entries = [];
    for (const p of S.players) {
      const asg = p.isHuman ? (humanAssign || []) : aiAssign(S, p);
      for (const a of asg) {
        const d = S.dungeons.find((x) => x.id === a.dungeon); if (!d || !p.parties[a.party] || !p.parties[a.party].length) continue;
        const power = partyPower(cfg, p, a.party, d.attr);
        const perf = p.isHuman && a.perf != null ? a.perf : clamp(cfg.ai.perfMean + cfg.ai.perfSd * gauss(S), 0.7, 1.3);
        entries.push({ pid: p.id, party: a.party, dungeon: d.id, power, perf, cap: (power / mp) * perf, kills: 0, gold: 0, shared: false });
      }
    }
    const out = [];
    for (const d of S.dungeons) {
      const es = entries.filter((e) => e.dungeon === d.id);
      const sumCap = es.reduce((s, e) => s + e.cap, 0), shared = sumCap > d.monsters;
      for (const e of es) {
        const p = S.players[e.pid];
        e.kills = Math.floor(shared ? (d.monsters * e.cap) / sumCap : e.cap);
        let gold = e.kills * d.reward; if (!p.isHuman) gold = Math.round(gold * cfg.ai.incomeMult);
        e.gold = gold; e.shared = shared; p.money += gold; p.stats.gold += gold; p.stats.kills += e.kills;
      }
      const people = new Set(es.map((e) => e.pid)).size;
      out.push({ id: d.id, participants: es.length, people, sumCap, shared, monsters: d.monsters, players: es.slice().sort((a, b) => b.kills - a.kills) });
      L.info('DUNGEON', { round: S.round, id: d.id, parties: es.length, people, monsters: d.monsters, sumCap: Math.round(sumCap * 10) / 10, shared, kills: es.map((e) => e.kills).join('/') });
    }
    const per = {};
    for (const p of S.players) { const es = entries.filter((e) => e.pid === p.id); per[p.id] = { pid: p.id, entries: es, kills: es.reduce((s, e) => s + e.kills, 0), gold: es.reduce((s, e) => s + e.gold, 0) }; }
    const h = per[0];
    if (h) L.info('EXEC', { round: S.round, who: 'human', parties: h.entries.map((e) => `P${e.party + 1}>${e.dungeon}:${e.power}x${e.perf.toFixed(2)}=${e.kills}`).join(','), gold: h.gold, money: S.players[0].money });
    const ranking = computeRanking(S);
    S.lastRanking = ranking;
    S.over = checkEnd(S, ranking);
    L.info('RANK', { round: S.round, top: ranking.slice(0, 3).map((r) => r.name + ':' + r.power).join(','), humanRank: ranking.findIndex((r) => r.pid === 0) + 1, over: S.over ? S.over.reason : 'no' });
    return { round: S.round, dungeons: out, per, entries, ranking, over: S.over };
  }

  function computeRanking(S) {
    const cfg = S.cfg;
    const rows = S.players.map((p) => {
      const stacks = { water: 0, fire: 0, grass: 0 }, hybrids = [];
      const counted = cfg.party.rankCountsBench ? p.cards : p.parties.flatMap((_, i) => partyCards(p, i));
      for (const c of counted) {
        if (isHybrid(c)) hybrids.push({ attrs: c.attrs, stack: c.stack }); else stacks[c.attrs[0]] += c.stack;
      }
      return {
        pid: p.id, name: p.name, isHuman: p.isHuman, personality: p.personality,
        power: playerPower(cfg, p), money: p.money, stacks, hybrids, cards: p.cards.length, partyPowers: p.parties.map((_, i) => partyPower(cfg, p, i)),
      };
    });
    rows.sort((a, b) => b.power - a.power || b.money - a.money || a.pid - b.pid);
    rows.forEach((r, i) => { r.rank = i + 1; });
    return rows;
  }
  function checkEnd(S, ranking) {
    const winners = ranking.filter((r) => r.power >= S.cfg.targetPower).map((r) => r.pid);
    if (winners.length) return { reason: 'target', winners, round: S.round };
    if (S.round >= S.cfg.maxRounds) return { reason: 'maxRounds', winners: [], round: S.round };
    return null;
  }

  Object.assign(SR, {
    ATTRS, ATTR_INFO, BEATS, PERSONALITY, DEFAULT_CONFIG, LEVELS,
    clamp, rnd, randInt, gauss, validateConfig, deepCopy,
    attrKey, isHybrid, cardPower, playerPower, attrPowers, upgradeOdds, synthOdds, sellPrice, packPrice,
    newGame, buyPack, openPack, sellCard, upgrade, synthesize, beginRound, resolveRound, computeRanking, checkEnd,
    aiMaintain, aiAssign, findCard, groupByKey, partyOf, partyCards, partyPower, autoPlace, assignParty, unassign, autoForm, shopPrice, buyListing,
  });
})();
