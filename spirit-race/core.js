// VERSION: v0.3.1 — 2026-12-16 — 밸런스: 던전 보상 ×0.55(돈이 병목), 목표 2050, AI 강화 위험 허용치에 조급함(urge) 옵션 추가
// v0.3.0 — 2026-12-16 — 강화/합성 레벨합 규칙(시너지 삭제), 낱개 뽑기+등급별 뽑기, 아이템, 던전 초/중/상급·다중 속성
// v0.2.0 — 파티(최대3, 파티당 카드3) 편성/파티 단위 토벌, 플레이어 상점(타 유저 판매 카드 구매)
// v0.1.0 — 코어 로직(카드/강화/합성/경제/던전/AI) 초기 작성
// 연구/교육용 게임 프로토타입이며 실제 도박·금융 조언이 아닙니다.
// 이 파일은 DOM 에 의존하지 않으므로 브라우저와 Node(시뮬레이터) 모두에서 동작합니다.
(function () {
  'use strict';
  const SR = (globalThis.SR = globalThis.SR || {});
  SR.VERSION = 'v0.3.1';

  // ─────────────────────────────────────────────────────────────
  // 상수
  // ─────────────────────────────────────────────────────────────
  const ATTRS = ['water', 'fire', 'grass'];
  const ATTR_INFO = {
    water: { name: '물', icon: '💧', color: '#4aa3ff', adj: '심해' },
    fire: { name: '불', icon: '🔥', color: '#ff6b4a', adj: '화염' },
    grass: { name: '풀', icon: '🌿', color: '#5ccf6a', adj: '정글' },
  };
  // 상성(전투 전용): 물 > 불 > 풀 > 물
  const BEATS = { water: 'fire', fire: 'grass', grass: 'water' };
  const PERSONALITY = {
    safe: { label: '안정형', icon: '🛡️', risk: 0.25, synth: 0.5, tier: 1 },
    econ: { label: '경제형', icon: '💰', risk: 0.25, synth: 0.5, tier: 1 },
    aggro: { label: '공격형', icon: '⚔️', risk: 0.3, synth: 0.4, tier: 3 },
  };
  const AI_NAMES = ['루나', '아르카', '벨라', '카이로', '세이지', '미라', '도윤', '하랑', '오리온', '리나', '칼릭스', '소피', '다온', '제로', '유나'];
  const PLACE_NAMES = ['고요한 숲', '잊힌 광산', '안개 늪', '폐허 신전', '붉은 협곡', '속삭이는 동굴', '부서진 성채', '메마른 사원', '검은 호수'];

  // ─────────────────────────────────────────────────────────────
  // 기본 설정 (설정 화면에서 전부 조정 가능)
  // ─────────────────────────────────────────────────────────────
  const DEFAULT_CONFIG = {
    seed: 0, // 0 이면 새 게임마다 무작위 시드 생성 후 로그에 기록
    playerCount: 10, // 플레이어 포함
    maxRounds: 30,
    targetPower: 2050, // 이 전투력 이상이면 승리 (밸런스 시뮬레이터로 조정)
    draw: {
      free: 6, // 시작 무료 뽑기(일반 등급) 횟수
      limit: 12, // 사이클당 유료 뽑기 한도 (0=무제한)
      growth: 0, // 지금까지 유료 뽑기 1회당 가격 상승률
      tiers: [ // 뽑기 1회 = 카드 1장. 비쌀수록 높은 레벨이 나옴. weights = 레벨(스택)별 가중치
        { id: 'basic', name: '일반 뽑기', icon: '🥉', price: 40, weights: { 1: 78, 2: 15, 3: 5, 4: 2 } },
        { id: 'fine', name: '고급 뽑기', icon: '🥈', price: 110, weights: { 1: 35, 2: 35, 3: 20, 4: 10 } },
        { id: 'rare', name: '희귀 뽑기', icon: '🥇', price: 280, weights: { 2: 25, 3: 35, 4: 25, 5: 10, 6: 5 } },
        { id: 'epic', name: '전설 뽑기', icon: '💎', price: 700, weights: { 4: 30, 5: 30, 6: 20, 8: 12, 10: 8 } },
      ],
    },
    // 강화/합성 공통: 결과 레벨 L = (대상 레벨) + (재료 레벨 합). 확률은 L 기준.
    enhance: {
      successBase: 0.92, successStep: 0.06, successMin: 0.05, // L=2 에서 successBase, L 이 1 오를 때마다 successStep 감소
      downStart: 5, downBase: 0.05, downStep: 0.03, downLevels: 1,
      destroyStart: 7, destroyBase: 0.03, destroyStep: 0.035,
    },
    power: { perCard: 10, exp: 1.5 },
    sell: { base: 12, exp: 1.5 },
    // 시세: 해당 사이클 던전에 속성이 등장한 횟수 c 에 따라 demandBase + perDungeon × c (min~max)
    market: { demandBase: 0.8, perDungeon: 0.3, min: 0.6, max: 2.2 },
    dungeon: {
      attrCountWeights: { 0: 25, 1: 40, 2: 25, 3: 10 }, // 던전 하나에 붙는 속성 개수 분포
      attrBonus: 0.25, // 던전 속성과 겹치는 카드 속성 1개당 전투력 +25%
      roundScale: 0.015, // 라운드당 몬스터 필요 전투력 증가율(난이도 상승)
      tiers: [ // min~max: 입장 가능한 파티 전투력 범위(보너스 적용 전 기준)
        { id: 'low', name: '초급', min: 0, max: 200, count: 2, monsterPower: 20, battleMult: 1.0, monsters: [24, 48], reward: [13, 17] },
        { id: 'mid', name: '중급', min: 200, max: 600, count: 2, monsterPower: 55, battleMult: 1.1, monsters: [28, 52], reward: [26, 33] },
        { id: 'high', name: '상급', min: 600, max: 1000000, count: 1, monsterPower: 130, battleMult: 1.2, monsters: [30, 56], reward: [55, 69] },
      ],
    },
    party: { count: 3, size: 3, autoFill: true, rankCountsBench: false },
    shop: { markup: 1.5, ttl: 3, maxListings: 24 },
    items: {
      sellRatio: 0.5,
      protect: { name: '보호 부적', icon: '🛡️', price: 90, desc: '강화/합성 실패 시 하락·파괴를 막고 "유지"로 처리' },
      luck: { name: '행운 가루', icon: '🍀', price: 70, bonus: 0.15, desc: '강화/합성 성공 확률 +15%p' },
      scout: { name: '정찰 망원경', icon: '🔭', price: 60, desc: '던전 1곳의 AI 참가 파티 수를 미리 확인' },
      flag: { name: '출정 깃발', icon: '🚩', price: 80, bonus: 0.1, desc: '한 파티의 전투 성과 배율 +0.10' },
      coupon: { name: '뽑기 쿠폰', icon: '🎟️', price: 50, discount: 0.5, desc: '다음 뽑기 1회 50% 할인' },
      box: { name: '카드 상자', icon: '🎁', price: 100, weights: { 2: 60, 3: 30, 4: 10 }, desc: '2~4레벨 카드 1장 즉시 획득' },
    },
    ai: { incomeMult: 1.0, perfMean: 1.0, perfSd: 0.06 },
    logLevel: 'INFO',
  };
  const ITEM_IDS = ['protect', 'luck', 'scout', 'flag', 'coupon', 'box'];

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
    const out = Array.isArray(def) ? [] : {};
    for (const k in def) {
      const d = def[k], u = user ? user[k] : undefined, p = path ? path + '.' + k : k;
      if (u === undefined) { out[k] = deepCopy(d); continue; }
      if (Array.isArray(d)) {
        if (d.length && typeof d[0] === 'object') { // 객체 배열(뽑기/던전 등급): 같은 길이일 때만 항목별 병합
          out[k] = Array.isArray(u) && u.length === d.length ? d.map((x, i) => mergeConfig(x, u[i], p + '.' + i, warns)) : (warns.push(`invalid ${p}`), deepCopy(d));
        } else {
          const ok = Array.isArray(u) && u.length === d.length && u.every(Number.isFinite);
          if (!ok) { warns.push(`invalid ${p}`); out[k] = d.slice(); } else out[k] = u.slice();
        }
      } else if (d && typeof d === 'object') out[k] = mergeConfig(d, u, p, warns);
      else if (typeof d === 'number') {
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
    cfg.draw.limit = clamp(Math.round(cfg.draw.limit), 0, 200); cfg.draw.free = clamp(Math.round(cfg.draw.free), 0, 100);
    cfg.party.count = clamp(Math.round(cfg.party.count), 1, 4); cfg.party.size = clamp(Math.round(cfg.party.size), 1, 3); // 전투 유닛은 최대 3기
    cfg.shop.ttl = Math.max(1, Math.round(cfg.shop.ttl)); cfg.shop.maxListings = Math.max(1, Math.round(cfg.shop.maxListings)); cfg.shop.markup = Math.max(1, cfg.shop.markup);
    cfg.targetPower = Math.max(1, cfg.targetPower);
    for (const t of cfg.draw.tiers) {
      t.price = Math.max(1, t.price);
      for (const k in t.weights) if (!(t.weights[k] > 0)) delete t.weights[k];
      if (!Object.keys(t.weights).length) { warns.push(`tier ${t.id} weights empty → 1:1`); t.weights = { 1: 1 }; }
    }
    for (const t of cfg.dungeon.tiers) { t.count = clamp(Math.round(t.count), 1, 4); t.monsterPower = Math.max(1, t.monsterPower); if (t.max < t.min) { warns.push(`tier ${t.id} max<min`); t.max = t.min; } }
    for (const k in cfg.dungeon.attrCountWeights) if (!(cfg.dungeon.attrCountWeights[k] > 0)) delete cfg.dungeon.attrCountWeights[k];
    if (!Object.keys(cfg.dungeon.attrCountWeights).length) cfg.dungeon.attrCountWeights = { 1: 1 };
    if (!LEVELS[cfg.logLevel]) cfg.logLevel = 'INFO';
    return { cfg, warns };
  }

  // ─────────────────────────────────────────────────────────────
  // 카드 / 전투력 / 확률표
  // ─────────────────────────────────────────────────────────────
  const attrKey = (attrs) => attrs.join('+');
  const isHybrid = (c) => c.attrs.length > 1;

  function newCard(S, attrs, stack) {
    return { id: S.nextId++, attrs: attrs.slice().sort((a, b) => ATTRS.indexOf(a) - ATTRS.indexOf(b)), stack };
  }
  // 카드 1장의 전투력(합성 시너지 없음). dAttrs: 던전 속성 배열이면 겹치는 속성 1개당 +attrBonus.
  function cardPower(cfg, card, dAttrs) {
    let p = cfg.power.perCard * Math.pow(card.stack, cfg.power.exp);
    if (dAttrs && dAttrs.length) {
      let m = 0;
      for (const a of card.attrs) if (dAttrs.includes(a)) m++;
      if (m) p *= 1 + cfg.dungeon.attrBonus * m;
    }
    return p;
  }
  const partyOf = (p, cardId) => p.parties.findIndex((pt) => pt.includes(cardId));
  const partyCards = (p, i) => p.parties[i].map((id) => p.cards.find((c) => c.id === id)).filter(Boolean);
  function partyPower(cfg, p, i, dAttrs) {
    let t = 0;
    for (const c of partyCards(p, i)) t += cardPower(cfg, c, dAttrs);
    return Math.round(t);
  }
  // 순위/승리 판정용 총 전투력: 기본은 파티에 소속된 카드만 합산
  function playerPower(cfg, p) {
    let t = 0;
    const set = cfg.party.rankCountsBench ? p.cards : p.parties.flatMap((_, i) => partyCards(p, i));
    for (const c of set) t += cardPower(cfg, c);
    return Math.round(t);
  }

  // 결과 레벨 L(≥2) 로 시도하는 강화/합성의 확률: 성공 / 유지 / 하락 / 파괴
  function levelOdds(cfg, Lv) {
    const u = cfg.enhance;
    const success = clamp(u.successBase - u.successStep * (Lv - 2), u.successMin, 1);
    const rem = 1 - success;
    const destroy = Lv >= u.destroyStart ? Math.min(u.destroyBase + u.destroyStep * (Lv - u.destroyStart), rem) : 0;
    const down = Lv >= u.downStart ? Math.min(u.downBase + u.downStep * (Lv - u.downStart), rem - destroy) : 0;
    return { success, keep: rem - destroy - down, down, destroy };
  }
  // 아이템 효과: luck → 성공 확률 +bonus(나머지는 비례 축소), protect → 하락/파괴를 유지로
  function withItems(cfg, o, opt) {
    let { success, keep, down, destroy } = o;
    if (opt && opt.luck) {
      const ns = Math.min(1, success + cfg.items.luck.bonus), f = success >= 1 ? 0 : (1 - ns) / (1 - success);
      keep *= f; down *= f; destroy *= f; success = ns;
    }
    if (opt && opt.protect) { keep += down + destroy; down = 0; destroy = 0; }
    return { success, keep, down, destroy };
  }
  function sellPrice(S, card) {
    const c = S.cfg, dem = S.market ? S.market.demand : { water: 1, fire: 1, grass: 1 };
    let m = 0;
    for (const a of card.attrs) m += dem[a];
    m /= card.attrs.length;
    return Math.max(1, Math.round(c.sell.base * Math.pow(card.stack, c.sell.exp) * m));
  }

  // ─────────────────────────────────────────────────────────────
  // 게임 생성
  // ─────────────────────────────────────────────────────────────
  function newGame(userCfg) {
    const { cfg, warns } = validateConfig(userCfg);
    if (!cfg.seed) cfg.seed = ((Date.now() ^ Math.floor(Math.random() * 2147483647)) >>> 0) || 1;
    L.setLevel(cfg.logLevel);
    const S = {
      version: SR.VERSION, cfg, rng: cfg.seed | 0, round: 0, nextId: 1,
      players: [], market: null, dungeons: [], lastRanking: null, over: null, shop: { listings: [], nextId: 1 }, aiPlan: null, scouted: {},
    };
    const names = shuffle(S, AI_NAMES);
    const pers = Object.keys(PERSONALITY);
    for (let i = 0; i < cfg.playerCount; i++) {
      S.players.push({
        id: i, name: i === 0 ? '나' : names[(i - 1) % names.length], isHuman: i === 0,
        personality: i === 0 ? null : pers[Math.floor(rnd(S) * pers.length)],
        money: 0, cards: [], parties: Array.from({ length: cfg.party.count }, () => []),
        freeDraws: cfg.draw.free, drawsBought: 0, drawsCycle: 0, couponArmed: false,
        items: Object.fromEntries(ITEM_IDS.map((k) => [k, 0])), stats: { gold: 0, kills: 0 },
      });
    }
    L.info('CONFIG', { ver: SR.VERSION, seed: cfg.seed, players: cfg.playerCount, target: cfg.targetPower, maxRounds: cfg.maxRounds, freeDraws: cfg.draw.free, warns: warns.length ? warns.join(';') : 'none' });
    L.info('CONFIG', { enhance: cfg.enhance, tiers: cfg.draw.tiers.map((t) => t.id + ':' + t.price).join(',') });
    for (const w of warns) L.warn('CONFIG', { issue: w, next: '기본값으로 대체됨' });
    L.info('CONFIG', { ai: S.players.filter((p) => !p.isHuman).map((p) => p.name + ':' + p.personality).join(',') });
    return S;
  }

  // ─────────────────────────────────────────────────────────────
  // 행동 API (플레이어/AI 공용). 실패 시 {ok:false, err} 를 돌려주고 WARNING 로그.
  // ─────────────────────────────────────────────────────────────
  const fail = (p, op, err, kv) => { L.warn('EXEC', Object.assign({ op, who: p.name, err, next: '입력(카드/자금/아이템) 확인' }, kv)); return { ok: false, err }; };
  const findCard = (p, id) => p.cards.find((c) => c.id === id);
  const removeCard = (p, id) => {
    const i = p.cards.findIndex((c) => c.id === id); if (i >= 0) p.cards.splice(i, 1);
    for (const pt of p.parties) { const j = pt.indexOf(id); if (j >= 0) pt.splice(j, 1); }
  };
  const tierById = (cfg, id) => cfg.draw.tiers.find((t) => t.id === id);

  // ─ 뽑기(낱개) ─
  function drawPrice(S, p, tierId) {
    const t = tierById(S.cfg, tierId); if (!t) return Infinity;
    let pr = t.price * (1 + S.cfg.draw.growth * p.drawsBought);
    if (p.couponArmed) pr *= 1 - S.cfg.items.coupon.discount;
    return Math.max(1, Math.round(pr));
  }
  function draw(S, p, tierId) {
    const t = tierById(S.cfg, tierId); if (!t) return fail(p, 'draw', 'bad_tier', { tierId });
    const free = tierId === S.cfg.draw.tiers[0].id && p.freeDraws > 0;
    let price = 0;
    if (!free) {
      if (S.cfg.draw.limit && p.drawsCycle >= S.cfg.draw.limit) return fail(p, 'draw', 'limit', { limit: S.cfg.draw.limit });
      price = drawPrice(S, p, tierId);
      if (p.money < price) return fail(p, 'draw', 'money', { money: p.money, price });
      p.money -= price; p.drawsBought++; p.drawsCycle++;
      if (p.couponArmed) p.couponArmed = false;
    } else p.freeDraws--;
    const card = newCard(S, [pick(S, ATTRS)], +weighted(S, t.weights));
    p.cards.push(card); autoPlace(S, p, card);
    L.debug('PACK', { who: p.name, op: 'draw', tier: tierId, free, price, card: card.attrs[0] + card.stack, money: p.money });
    return { ok: true, card, price, free, tier: t };
  }
  // 카드 상자 등 직접 지급
  function giveCard(S, p, stack, attr) {
    const card = newCard(S, [attr || pick(S, ATTRS)], stack); p.cards.push(card); autoPlace(S, p, card); return card;
  }

  // ─ 아이템 ─
  function buyItem(S, p, id) {
    const it = S.cfg.items[id]; if (!it || !ITEM_IDS.includes(id)) return fail(p, 'buyItem', 'bad_item', { id });
    if (p.money < it.price) return fail(p, 'buyItem', 'money', { money: p.money, price: it.price });
    p.money -= it.price; p.items[id]++;
    L.debug('ITEM', { who: p.name, op: 'buy', id, price: it.price, money: p.money });
    return { ok: true, price: it.price };
  }
  function sellItem(S, p, id) {
    const it = S.cfg.items[id]; if (!it || !(p.items[id] > 0)) return fail(p, 'sellItem', 'none', { id });
    const price = Math.max(1, Math.round(it.price * S.cfg.items.sellRatio));
    p.items[id]--; p.money += price;
    L.debug('ITEM', { who: p.name, op: 'sell', id, price, money: p.money });
    return { ok: true, price };
  }
  function useBox(S, p) {
    if (!(p.items.box > 0)) return fail(p, 'useBox', 'none');
    p.items.box--; const card = giveCard(S, p, +weighted(S, S.cfg.items.box.weights));
    L.debug('ITEM', { who: p.name, op: 'box', card: card.attrs[0] + card.stack }); return { ok: true, card };
  }
  function armCoupon(S, p) {
    if (p.couponArmed) return fail(p, 'coupon', 'already');
    if (!(p.items.coupon > 0)) return fail(p, 'coupon', 'none');
    p.items.coupon--; p.couponArmed = true; return { ok: true };
  }
  // 정찰: 선택한 던전의 AI 참가 파티 수(정확) 공개
  function scout(S, p, did) {
    if (!S.dungeons.some((d) => d.id === did) || !S.aiPlan) return fail(p, 'scout', 'bad_dungeon', { did });
    if (S.scouted[did] != null) return { ok: true, count: S.scouted[did], again: true };
    if (!(p.items.scout > 0)) return fail(p, 'scout', 'none');
    p.items.scout--; let n = 0;
    for (const pid in S.aiPlan) for (const a of S.aiPlan[pid]) if (a.dungeon === did) n++;
    S.scouted[did] = n; L.debug('ITEM', { who: p.name, op: 'scout', did, count: n }); return { ok: true, count: n };
  }

  // ─ 판매/상점 진열대 ─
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

  // ─ 강화 / 합성 ─
  // 재료 후보: 대상과 같은 속성(키) 카드 중 레벨이 낮은 순
  function materialsFor(p, targetId) {
    const t = findCard(p, targetId); if (!t) return [];
    return p.cards.filter((c) => c.id !== t.id && attrKey(c.attrs) === attrKey(t.attrs)).sort((a, b) => a.stack - b.stack || a.id - b.id);
  }
  function rollOutcome(S, o) {
    const r = rnd(S);
    const outcome = r < o.success ? 'success' : r < o.success + o.keep ? 'keep' : r < o.success + o.keep + o.down ? 'down' : 'destroy';
    return { outcome, roll: r };
  }
  function spendItems(S, p, opt) {
    const used = {};
    if (opt && opt.protect) { if (!(p.items.protect > 0)) return null; p.items.protect--; used.protect = true; }
    if (opt && opt.luck) { if (!(p.items.luck > 0)) { if (used.protect) p.items.protect++; return null; } p.items.luck--; used.luck = true; }
    return used;
  }
  // 강화: 대상 + 재료 N장(레벨 합 b) → 결과 레벨 a+b 로 도전. 재료는 결과와 무관하게 소모.
  function reinforce(S, p, targetId, matIds, opt) {
    const t = findCard(p, targetId), ms = (matIds || []).map((id) => findCard(p, id));
    if (!t || !ms.length || ms.some((m) => !m) || new Set(matIds).size !== matIds.length || matIds.includes(targetId)) return fail(p, 'reinforce', 'bad_cards', { targetId, matIds });
    if (ms.some((m) => attrKey(m.attrs) !== attrKey(t.attrs))) return fail(p, 'reinforce', 'attr_mismatch');
    const used = spendItems(S, p, opt); if (!used) return fail(p, 'reinforce', 'no_item');
    const before = t.stack, Lv = before + ms.reduce((s, m) => s + m.stack, 0);
    const base = levelOdds(S.cfg, Lv), o = withItems(S.cfg, base, used), { outcome, roll } = rollOutcome(S, o);
    for (const m of ms) removeCard(p, m.id);
    if (outcome === 'success') t.stack = Lv;
    else if (outcome === 'down') t.stack = Math.max(1, t.stack - S.cfg.enhance.downLevels);
    else if (outcome === 'destroy') removeCard(p, t.id);
    L.debug('UPGRADE', { who: p.name, key: attrKey(t.attrs), from: before, level: Lv, mats: ms.length, outcome, roll, odds: o, items: used });
    return { ok: true, outcome, odds: o, baseOdds: base, target: t, before, level: Lv, after: outcome === 'destroy' ? 0 : t.stack, materials: ms, used };
  }
  // 합성: 서로 다른 속성 순수 카드 a,b → 혼합 카드(결과 레벨 a+b, 시너지 없음). 실패 시 높은 쪽에 페널티.
  function synthesize(S, p, idA, idB, opt) {
    const a = findCard(p, idA), b = findCard(p, idB);
    if (!a || !b || a.id === b.id) return fail(p, 'synth', 'bad_cards', { idA, idB });
    if (isHybrid(a) || isHybrid(b)) return fail(p, 'synth', 'hybrid_not_allowed');
    if (a.attrs[0] === b.attrs[0]) return fail(p, 'synth', 'same_attr');
    const used = spendItems(S, p, opt); if (!used) return fail(p, 'synth', 'no_item');
    const Lv = a.stack + b.stack, base = levelOdds(S.cfg, Lv), o = withItems(S.cfg, base, used), { outcome, roll } = rollOutcome(S, o);
    const hi = a.stack > b.stack ? a : b.stack > a.stack ? b : (rnd(S) < 0.5 ? a : b);
    const res = { ok: true, outcome, odds: o, baseOdds: base, a, b, hi, level: Lv, used };
    if (outcome === 'success') {
      const pa = partyOf(p, a.id), pb = partyOf(p, b.id), want = pa >= 0 ? pa : pb;
      removeCard(p, a.id); removeCard(p, b.id);
      const h = newCard(S, [a.attrs[0], b.attrs[0]], Lv);
      p.cards.push(h); res.hybrid = h;
      if (want >= 0 && p.parties[want].length < S.cfg.party.size) p.parties[want].push(h.id); else autoPlace(S, p, h);
    } else if (outcome === 'down') hi.stack = Math.max(1, hi.stack - S.cfg.enhance.downLevels);
    else if (outcome === 'destroy') removeCard(p, hi.id);
    L.debug('SYNTH', { who: p.name, a: a.attrs[0] + a.stack, b: b.attrs[0] + b.stack, level: Lv, outcome, roll, odds: o, items: used });
    return res;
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

  // ─────────────────────────────────────────────────────────────
  // 사이클 시작: 던전/시세 생성 → AI 정비 → AI 출정 계획(비공개)
  // ─────────────────────────────────────────────────────────────
  function rollDungeons(S) {
    const dc = S.cfg.dungeon, list = [], places = shuffle(S, PLACE_NAMES);
    let id = 0;
    for (const t of dc.tiers) {
      for (let k = 0; k < t.count; k++) {
        const n = +weighted(S, dc.attrCountWeights), attrs = shuffle(S, ATTRS).slice(0, n).sort((a, b) => ATTRS.indexOf(a) - ATTRS.indexOf(b));
        const place = places[id % places.length], prefix = attrs.map((a) => ATTR_INFO[a].adj).join('·');
        list.push({
          id: 'd' + id++, tier: t.id, tierName: t.name, min: t.min, max: t.max, attrs, name: (prefix ? prefix + ' ' : '') + place,
          monsters: randInt(S, t.monsters[0], t.monsters[1]), reward: randInt(S, t.reward[0], t.reward[1]),
          mp: Math.max(1, t.monsterPower * (1 + dc.roundScale * (S.round - 1))), battleMult: t.battleMult,
        });
      }
    }
    return list;
  }
  function rollMarket(S) {
    const m = S.cfg.market, cnt = { water: 0, fire: 0, grass: 0 }, demand = {};
    for (const d of S.dungeons) for (const a of d.attrs) cnt[a]++;
    for (const a of ATTRS) demand[a] = +clamp(m.demandBase + m.perDungeon * cnt[a], m.min, m.max).toFixed(2);
    return { count: cnt, demand };
  }
  const canEnter = (d, power) => power >= d.min && power <= d.max;
  function beginRound(S) {
    S.round++;
    S.dungeons = rollDungeons(S);
    S.market = rollMarket(S);
    S.scouted = {};
    for (const p of S.players) p.drawsCycle = 0;
    const before = S.shop.listings.length;
    S.shop.listings = S.shop.listings.filter((l) => S.round - l.round < S.cfg.shop.ttl);
    if (before !== S.shop.listings.length) L.debug('SHOP', { op: 'expire', removed: before - S.shop.listings.length, left: S.shop.listings.length });
    L.info('DUNGEON', { round: S.round, demand: S.market.demand, dungeons: S.dungeons.map((d) => `${d.id}:${d.tier}:${d.attrs.join('+') || '-'}:${d.monsters}x${d.reward}@${d.mp.toFixed(0)}`).join(',') });
    for (const p of S.players) if (!p.isHuman) aiMaintain(S, p);
    S.aiPlan = {}; // AI 출정 계획: 현재 라운드의 타인 선택을 보지 않고 결정 → 정찰 아이템으로 공개 가능
    for (const p of S.players) if (!p.isHuman) S.aiPlan[p.id] = aiAssign(S, p);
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
  function tierEV(cfg, t) { // 뽑기 등급의 카드 1장 기대 전투력
    let w = 0, e = 0;
    for (const k in t.weights) { w += t.weights[k]; e += t.weights[k] * cfg.power.perCard * Math.pow(+k, cfg.power.exp); }
    return e / w;
  }
  function aiMaintain(S, p) {
    const cfg = S.cfg, prof = PERSONALITY[p.personality];
    const pw0 = playerPower(cfg, p), money0 = p.money;
    const fk = focusKey(cfg, p);
    // 0) 무료 뽑기 소진
    while (p.freeDraws > 0) draw(S, p, cfg.draw.tiers[0].id);
    // 1) 상점 진열대: 주력 속성 카드가 일반 뽑기보다 스택당 저렴하면 구매
    let shopBuys = 0;
    if (fk) {
      const t0 = cfg.draw.tiers[0], ws = t0.weights, wt = Object.values(ws).reduce((a, b) => a + b, 0);
      const meanStack = Object.keys(ws).reduce((a, k) => a + (+k) * ws[k], 0) / wt;
      const cps = (t0.price / meanStack) * 3; // 뽑기는 3속성 중 무작위라 주력 속성 스택당 비용은 약 3배
      const cand = S.shop.listings.filter((l) => l.sellerId !== p.id && attrKey(l.card.attrs) === fk).sort((a, b) => shopPrice(S, a.card) / a.card.stack - shopPrice(S, b.card) / b.card.stack);
      for (const l of cand) { const pr = shopPrice(S, l.card); if (pr <= p.money && pr / l.card.stack <= cps) { if (buyListing(S, p, l.id).ok) shopBuys++; } }
    }
    // 2) 뽑기: 성향별 등급 선택 (안정=고급, 경제=일반, 공격=감당 가능한 최고 등급)
    let draws = 0;
    for (let guard = 0; guard < 60; guard++) {
      if (cfg.draw.limit && p.drawsCycle >= cfg.draw.limit) break;
      const tiers = cfg.draw.tiers;
      let idx = Math.min(prof.tier, tiers.length - 1);
      if (prof.tier >= 9) { idx = 0; tiers.forEach((t, i) => { if (drawPrice(S, p, t.id) <= p.money * 0.6) idx = i; }); }
      while (idx > 0 && drawPrice(S, p, tiers[idx].id) > p.money) idx--;
      if (drawPrice(S, p, tiers[idx].id) > p.money) break;
      if (draw(S, p, tiers[idx].id).ok) draws++; else break;
    }
    // 3) 강화: 주력 그룹에서 위험 허용치 안에서 가장 큰 레벨 상승이 되는 (대상, 재료 N장) 선택
    //    위험 허용치 = 성향 기본값 + 성향별 조급함(urge) × 진행도(라운드/최대 라운드): 시간이 갈수록 승부수를 던짐
    const risk = prof.risk + (prof.urge || 0) * (S.round / cfg.maxRounds);
    let ups = 0;
    for (let guard = 0; guard < 60; guard++) {
      const groups = groupByKey(p.cards);
      const keys = Object.keys(groups).sort((a, b) => groups[b].reduce((s, c) => s + cardPower(cfg, c), 0) - groups[a].reduce((s, c) => s + cardPower(cfg, c), 0));
      let acted = false;
      for (const k of keys) {
        const g = groups[k]; if (g.length < 2) continue;
        for (const t of g) {
          const mats = g.filter((c) => c.id !== t.id).sort((a, b) => a.stack - b.stack || a.id - b.id);
          let best = null, sum = 0;
          for (let n = 1; n <= Math.min(4, mats.length); n++) {
            sum += mats[n - 1].stack;
            const o = levelOdds(cfg, t.stack + sum);
            if (o.down + o.destroy <= risk + 1e-9 && o.success >= 0.35) best = n;
          }
          if (best) { reinforce(S, p, t.id, mats.slice(0, best).map((c) => c.id)); ups++; acted = true; break; }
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
        const o = levelOdds(cfg, a.stack + b.stack);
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
    // 5) 파티에 못 들어간 비주력 카드(벤치)는 상점에 판매 → 진열대에 올라가 다른 참가자가 구매 가능
    const fk2 = focusKey(cfg, p); let benchSold = 0;
    for (const c of p.cards.slice()) if (partyOf(p, c.id) < 0 && attrKey(c.attrs) !== fk2) { sellCard(S, p, c.id); benchSold++; }
    L.debug('AI', { who: p.name, type: p.personality, risk: +risk.toFixed(3), draws, shopBuys, benchSold, upgrades: ups, synths: syn, money: `${money0}->${p.money}`, power: `${pw0}->${playerPower(cfg, p)}` });
  }
  // 파티별 던전 선택: 입장 가능한 급만, 공개 정보(직전 순위의 타인 전투력)만 사용. 현재 라운드의 타인 선택은 알 수 없음.
  function aiAssign(S, p) {
    const cfg = S.cfg, N = S.players.length;
    const prev = S.lastRanking ? S.lastRanking.filter((r) => r.pid !== p.id).map((r) => r.power) : null;
    const myTot = playerPower(cfg, p);
    const avgOther = prev && prev.length ? prev.reduce((a, b) => a + b, 0) / prev.length * 1.1 : myTot;
    const perParty = Math.max(1, cfg.party.count) * 0.6 + 0.4; // 타인이 보내는 파티 수의 대략적 기대치
    const avgParty = avgOther / Math.max(1, cfg.party.count);
    const tot = S.dungeons.reduce((s, d) => s + d.monsters * d.reward, 0);
    const mine = {}; const out = [];
    const order = p.parties.map((_, i) => i).filter((i) => p.parties[i].length).sort((a, b) => partyPower(cfg, p, b) - partyPower(cfg, p, a));
    for (const i of order) {
      const raw = partyPower(cfg, p, i);
      let best = null, bv = -1; const scores = {};
      for (const d of S.dungeons) {
        if (!canEnter(d, raw)) continue;
        const w = (d.monsters * d.reward) / tot, k = (N - 1) * perParty * w * (canEnter(d, avgParty) ? 1.4 : 0.4);
        const cap = partyPower(cfg, p, i, d.attrs) / d.mp, mc = mine[d.id] || 0, capO = avgParty / d.mp;
        const kills = Math.floor(cap * Math.min(1, d.monsters / (cap + mc + k * capO)));
        const v = kills * d.reward * (1 + 0.15 * gauss(S));
        scores[d.id] = Math.round(v);
        if (v > bv) { bv = v; best = d.id; }
      }
      if (!best) continue;
      const dd = S.dungeons.find((d) => d.id === best);
      mine[best] = (mine[best] || 0) + partyPower(cfg, p, i, dd.attrs) / dd.mp;
      out.push({ party: i, dungeon: best });
      L.debug('AI', { who: p.name, op: 'dungeon', party: i, pick: best, scores });
    }
    return out;
  }

  // ─────────────────────────────────────────────────────────────
  // 토벌 정산 (파티 단위)
  // humanAssign: [{party, dungeon, perf}] — 사람 플레이어의 출정 파티(입장 범위 검증). AI 는 beginRound 에서 만든 계획 사용.
  // ─────────────────────────────────────────────────────────────
  function resolveRound(S, humanAssign) {
    const cfg = S.cfg, entries = [];
    for (const p of S.players) {
      const asg = p.isHuman ? (humanAssign || []) : (S.aiPlan && S.aiPlan[p.id]) || aiAssign(S, p);
      for (const a of asg) {
        const d = S.dungeons.find((x) => x.id === a.dungeon);
        if (!d || !p.parties[a.party] || !p.parties[a.party].length) continue;
        const raw = partyPower(cfg, p, a.party);
        if (!canEnter(d, raw)) { L.warn('EXEC', { op: 'enter', who: p.name, party: a.party + 1, dungeon: d.id, power: raw, range: `${d.min}~${d.max}`, err: 'out_of_range', next: '파티 전투력을 던전 범위에 맞추세요' }); continue; }
        const power = partyPower(cfg, p, a.party, d.attrs);
        const perf = p.isHuman && a.perf != null ? a.perf : clamp(cfg.ai.perfMean + cfg.ai.perfSd * gauss(S), 0.7, 1.3);
        entries.push({ pid: p.id, party: a.party, dungeon: d.id, raw, power, perf, cap: (power / d.mp) * perf, kills: 0, gold: 0, shared: false });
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
      L.info('DUNGEON', { round: S.round, id: d.id, tier: d.tier, parties: es.length, people, monsters: d.monsters, sumCap: Math.round(sumCap * 10) / 10, shared, kills: es.map((e) => e.kills).join('/') });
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
    ATTRS, ATTR_INFO, BEATS, PERSONALITY, DEFAULT_CONFIG, LEVELS, ITEM_IDS,
    clamp, rnd, randInt, gauss, validateConfig, deepCopy,
    attrKey, isHybrid, cardPower, playerPower, levelOdds, withItems, sellPrice, tierEV,
    newGame, draw, drawPrice, giveCard, buyItem, sellItem, useBox, armCoupon, scout, sellCard, materialsFor, reinforce, synthesize,
    beginRound, resolveRound, computeRanking, checkEnd, canEnter,
    aiMaintain, aiAssign, findCard, groupByKey, partyOf, partyCards, partyPower, autoPlace, assignParty, unassign, autoForm, shopPrice, buyListing,
  });
})();
