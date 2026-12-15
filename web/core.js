// VERSION: v0.5.0 — 2026-12-15 — 동시 진행 규칙 + 동전 던지기 + 양쪽 킹/에이스 + 일회용 아이템 8종. (이전 v0.3.1: 스킬 한도 수정). 연구/교육용 테스트 게임, 실제 도박·투자 조언 아님
// 구조: Logger / RNG / CHEATS·ITEMS 테이블 / 매치 상태머신(장벽 방식) / AI. 룩어헤드 방지: AI는 자기 패와 '엿본/정찰한 정보'(g.known)만 사용한다.
// 흐름: [동전] → 게임: prep(행동 선택, 동시) → 셔플 → review(발각·의심행동·탐지, 동시) → (pick(동시 선택) → tamper(공개 전 확인, 동시) → 자동 공개 → result) 반복
(function (root) {
  'use strict';
  const VERSION = 'v0.5.0';

  // ---------- Logger: [STAGE] [TIMESTAMP] key=value ----------
  const LEVELS = { DEBUG: 0, INFO: 1, WARN: 2, OFF: 3 };
  const fmt = (v) => (v && typeof v === 'object' ? JSON.stringify(v) : String(v));
  const Logger = {
    level: LEVELS.INFO, sinks: [],
    setLevel(n) { this.level = LEVELS[n] ?? LEVELS.INFO; },
    log(stage, level, kv) {
      if (LEVELS[level] < this.level) return;
      const ts = new Date().toISOString().slice(11, 23);
      const line = `[${stage}] [${ts}] ` + Object.entries(kv || {}).map(([k, v]) => `${k}=${fmt(v)}`).join(' ');
      for (const s of this.sinks) s(level, line);
    },
  };
  if (typeof console !== 'undefined') Logger.sinks.push((lv, line) => (lv === 'WARN' ? console.warn : console.log)(line));
  const L = (stage, kv, level = 'INFO') => Logger.log(stage, level, kv);

  // ---------- 게임 피드 (화면 표시용): pub=상대에게 보이는 문장, priv=행동한 본인에게만 보이는 상세 (pub null이면 상대에게는 숨김) ----------
  const nmOf = (s) => (s === 0 ? '나' : '상대');
  function ev(m, side, pub, priv) { const g = m.g; m.feed.push({ game: g ? g.no : 0, round: g ? g.round : 0, side, pub: pub ?? null, priv: priv === undefined ? (pub ?? null) : priv }); }

  // ---------- RNG (시드 고정·로그) ----------
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- 상수 / 속임수 테이블 ----------
  const GAUGE_MAX = 5, FAKE_MAX_GAUGE = 2, DETECTS_PER_MATCH = 2, BLIND_PER_MATCH = 1, GAUGE_START = 1, GAUGE_MIN = 1, BIAS_K = 0.6, BIAS_CARDS = [2, 3], PEEK_COUNT = 3, EXCH_PEEK = [2, 3], HAND_DEFAULT = 5, MAX_SKILLS = 2, VIS_DIV = GAUGE_MAX, ITEM_SLOTS = 2, ITEM_PER_ROUND = 1;
  const WINDOWS = ['review', 'tamper']; // 의심행동이 공개되고 탐지가 가능한 구간
  const CAT = { order: { name: '순서조작', action: '덱을 만지작거린다' }, peek: { name: '엿보기', action: '시선이 흔들린다' }, swap: { name: '바꿔치기', action: '소매 쪽으로 손이 간다' } };
  // 발각률(의심행동이 표시될 확률) = 사용 시점의 의심게이지 / 5
  const CHEATS = {
    bias_self: { id: 'bias_self', name: '행운 셔플', cat: 'order', cost: 1, desc: '첫 숫자패 중 2~3장에서 내가 높은 숫자를 뽑을 확률 상승 (셔플 전 행동 선택에서 사용)' },
    bias_foe: { id: 'bias_foe', name: '덱 오염', cat: 'order', cost: 1, desc: '상대의 첫 숫자패 중 2~3장에서 낮은 숫자를 뽑을 확률 상승 (셔플 전 행동 선택에서 사용)' },
    peek_exch: { id: 'peek_exch', name: '교환패 엿보기', cat: 'peek', cost: 1, desc: '상대가 패교환으로 새로 받은 카드 중 2~3장을 본다 (상대가 교환한 뒤에만 사용 가능, 이번 게임 동안 기억)' },
    peek_hand: { id: 'peek_hand', name: '일부 패 엿보기', cat: 'peek', cost: 2, desc: '상대가 카드를 고른 뒤 상대 패(선택한 카드 포함) 중 3장을 본다. 엿본 카드는 이번 게임 동안 기억' },
    swap: { id: 'swap', name: '바꿔치기', cat: 'swap', cost: 2, desc: '공개 직전, 내가 선택한 카드를 패의 다른 카드로 바꾼다' },
    extra_exchange: { id: 'extra_exchange', name: '재교환', cat: 'swap', cost: 1, desc: '카드를 내기 전에 패교환 1회 추가' },
  };
  const CHEAT_IDS = Object.keys(CHEATS);

  // ---------- 일회용 아이템 (매치당 1회씩, 라운드당 1개까지, 속임수가 아니므로 게이지·의심행동 없음) ----------
  const ALL_PH = ['prep', 'review', 'pick', 'tamper'];
  const ITEMS = {
    shield: { id: 'shield', name: '방패', desc: '이번 라운드에 내 숫자패가 소모되지 않는다 (패배·무승부 모두). 킹/에이스는 지키지 못한다', phases: ['pick', 'tamper'] },
    double: { id: 'double', name: '더블 다운', desc: '이번 라운드에 이기면 상대의 가장 높은 숫자패 1장을 추가로 소모시킨다', phases: ['pick', 'tamper'] },
    scout: { id: 'scout', name: '정찰', desc: '상대 숫자패의 평균과 최고 숫자를 알아낸다 (속임수 아님)', phases: ['review', 'pick', 'tamper'] },
    cleanse: { id: 'cleanse', name: '세탁', desc: '내 의심 게이지를 2 낮춘다 (최저 1)', phases: ALL_PH },
    frame: { id: 'frame', name: '누명', desc: '상대의 의심 게이지를 1 올린다 (최대 5)', phases: ALL_PH },
    radar: { id: 'radar', name: '레이더', desc: '이번 매치 탐지 횟수 +1', phases: ALL_PH },
    boost: { id: 'boost', name: '승급', desc: '내 가장 낮은 숫자패 1장을 +3 올린다 (최대 9, 카드를 내기 전에만)', phases: ['review', 'pick'] },
    alibi: { id: 'alibi', name: '알리바이', desc: '상대의 탐지가 내 속임수에 처음 적중하는 순간 1회 무효화한다 (빗나간 것으로 처리)', phases: ALL_PH },
  };
  const ITEM_IDS = Object.keys(ITEMS);

  // ---------- 카드 ----------
  const SUITS = ['♠', '♥', '♦', '♣'];
  const ctype = (c) => (typeof c.r === 'number' ? 'N' : c.r);
  const buildDeck = () => { const d = []; for (const s of SUITS) for (let r = 2; r <= 9; r++) d.push({ id: s + r, r, s }); return d; };
  const cname = (c) => (c ? (typeof c.r === 'number' ? c.s + c.r : c.r === 'K' ? '킹' : '에이스') : '-');
  // 숫자<킹, 킹<에이스, 에이스<숫자. 반환 1: x 승, -1: y 승, 0: 무승부
  function beats(x, y) {
    const a = ctype(x), b = ctype(y);
    if (a === 'N' && b === 'N') return Math.sign(x.r - y.r);
    const pair = a + b;
    if (pair === 'KN' || pair === 'AK' || pair === 'NA') return 1;
    if (pair === 'NK' || pair === 'KA' || pair === 'AN') return -1;
    return 0;
  }
  const allCards = (g, s) => g.hand[s].concat(g.special[s]); // 양쪽 모두 킹·에이스 보유 (special[s]는 배열)

  // ---------- 매치 / 게임 상태 ----------
  function createMatch(opts) {
    const seed = (opts.seed ?? Date.now()) >>> 0;
    const rng = mulberry32(seed);
    const m = {
      seed, rng, goal: opts.goal || 3, wins: [0, 0], gameNo: 0, gauge: [GAUGE_START, GAUGE_START], detectsLeft: [DETECTS_PER_MATCH, DETECTS_PER_MATCH],
      blindUsed: [false, false], banned: [new Set(), new Set()], loadout: opts.loadouts, handSize: opts.handSize || HAND_DEFAULT, feed: [],
      skills: opts.loadouts.map(() => new Set()), // 특기를 제외하고 사용한 일반 스킬(최대 MAX_SKILLS종)
      items: (opts.items || [[], []]).map((a) => a.slice(0, ITEM_SLOTS)), itemsUsed: [new Set(), new Set()], alibi: [false, false],
      over: false, winner: null, g: null,
      stage: opts.first != null ? 'play' : 'coin', first: opts.first ?? null, coin: null, coinWinner: null, // 동전 던지기 → 순서 선택 → 플레이
    };
    L('MATCH', { event: 'create', version: VERSION, seed, goal: m.goal, handSize: m.handSize, maxExtraSkills: MAX_SKILLS, gaugeMax: GAUGE_MAX, gaugeStart: GAUGE_START, gaugeMin: GAUGE_MIN, detects: DETECTS_PER_MATCH, blind: BLIND_PER_MATCH, specialty0: m.loadout[0].specialty, specialty1: m.loadout[1].specialty, items0: m.items[0], items1: m.items[1], stage: m.stage });
    return m;
  }
  function shuffleArr(arr, rng) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }

  // ---------- 동전 던지기 / 순서 선택 ----------
  function tossCoin(m, guess) { // guess: 'H'(앞) | 'T'(뒤). 맞힌 쪽이 순서를 고른다
    if (m.stage !== 'coin') return { ok: false, reason: 'phase' };
    const coin = m.rng() < 0.5 ? 'H' : 'T'; m.coin = coin; m.coinWinner = guess === coin ? 0 : 1; m.stage = 'order';
    ev(m, null, `동전 던지기: ${coin === 'H' ? '앞면' : '뒷면'} → ${nmOf(m.coinWinner)}가 순서를 고른다 (내 선택: ${guess === 'H' ? '앞면' : '뒷면'})`);
    L('COIN', { guess, coin, winner: m.coinWinner });
    return { ok: true, coin, winner: m.coinWinner };
  }
  function chooseOrder(m, side, wantFirst) {
    if (m.stage !== 'order' || side !== m.coinWinner) return { ok: false, reason: 'phase' };
    m.first = wantFirst ? side : 1 - side; m.stage = 'play';
    ev(m, null, `${nmOf(side)}가 ${wantFirst ? '선공' : '후공'}을 선택 → 1게임 선공: ${nmOf(m.first)} (이후 게임마다 교대)`);
    L('ORDER', { chooser: side, wantFirst, first: m.first });
    return { ok: true, first: m.first };
  }

  function startGame(m) {
    m.gameNo++;
    const first = (m.first + m.gameNo - 1) % 2;
    const g = {
      no: m.gameNo, first, phase: 'prep', deck: [shuffleArr(buildDeck(), m.rng), shuffleArr(buildDeck(), m.rng)], hand: [[], []],
      special: [[{ id: 'K', r: 'K' }, { id: 'A', r: 'A' }], [{ id: 'K', r: 'K' }, { id: 'A', r: 'A' }]],
      biasUp: [false, false], biasDown: [false, false], exchangeLeft: [1, 1], picks: [null, null], round: 0,
      acts: [], usedRound: [new Set(), new Set()], known: [new Set(), new Set()], lastDrawn: [[], []], swapRec: [null, null], result: null,
      done: [false, false], aiTamper: [false, false], aiBlindTried: [false, false], fakeRound: [false, false],
      fx: [{ shield: false, double: false }, { shield: false, double: false }], itemRound: [0, 0], scout: [null, null],
    };
    m.g = g;
    ev(m, null, `━━ 게임 ${g.no} 시작 · 선공: ${nmOf(first)} / 후공: ${nmOf(1 - first)} · 양쪽 모두 킹+에이스 보유 ━━`);
    ev(m, null, '── 행동 선택 (동시 진행) ──');
    L('GAME', { event: 'start', game: g.no, first, score: m.wins.join(':') });
    return g;
  }

  // 편향 드로우: 가중치 exp(BIAS_K * k * (r-5.5)), k = +1(내 행운) -1(상대 오염), 둘 다면 상쇄. 비복원 추출.
  // nBias: 앞의 nBias장만 편향 적용(첫 숫자패 중 2~3장). 교환 드로우에는 편향 없음.
  function drawCards(m, side, n, nBias = 0) {
    const g = m.g, deck = g.deck[side], k = (g.biasUp[side] ? 1 : 0) - (g.biasDown[side] ? 1 : 0), out = [];
    for (let i = 0; i < n && deck.length; i++) {
      const kk = i < nBias ? k : 0;
      const w = deck.map((c) => Math.exp(BIAS_K * kk * (c.r - 5.5)));
      let t = m.rng() * w.reduce((a, b) => a + b, 0), idx = 0;
      for (; idx < w.length - 1; idx++) { t -= w[idx]; if (t <= 0) break; }
      out.push(deck.splice(idx, 1)[0]);
    }
    return out;
  }
  const avg = (cs) => (cs.length ? +(cs.reduce((a, c) => a + c.r, 0) / cs.length).toFixed(2) : 0);

  // 양쪽 동시 셔플 (RNG 소비 순서만 선공→후공, 규칙상 이점 없음)
  function shuffleBoth(m) {
    const g = m.g;
    for (const s of [g.first, 1 - g.first]) {
      const net = (g.biasUp[s] ? 1 : 0) - (g.biasDown[s] ? 1 : 0), nb = net !== 0 ? Math.min(m.handSize, BIAS_CARDS[Math.floor(m.rng() * BIAS_CARDS.length)]) : 0;
      g.hand[s] = drawCards(m, s, m.handSize, nb);
      ev(m, s, `${nmOf(s)} 셔플 → 숫자패 ${m.handSize}장`, `셔플 → 숫자패 ${m.handSize}장 (평균 ${avg(g.hand[s])})`);
      L('SHUFFLE', { game: g.no, side: s, bias: net, biasedCards: nb, avgRank: avg(g.hand[s]), hand: g.hand[s].map((c) => c.r).sort((a, b) => a - b).join('') });
    }
  }
  function resetRound(g) { g.picks = [null, null]; g.usedRound = [new Set(), new Set()]; g.swapRec = [null, null]; g.fakeRound = [false, false]; g.aiTamper = [false, false]; g.aiBlindTried = [false, false]; g.fx = [{ shield: false, double: false }, { shield: false, double: false }]; g.itemRound = [0, 0]; }

  // ---------- 단계 장벽 (양쪽이 모두 끝나야 다음 단계) ----------
  const ACT_TXT = (a) => `⚠ ${nmOf(a.side)}의 의심행동: ${CAT[a.cat].action}`;
  function revealActs(m) { // 구간 시작 시, 그동안 숨겨진 의심행동 공개 + 내 발각 여부 요약
    const g = m.g, mineNew = [], seenNew = [];
    for (const a of g.acts) {
      if (a.visible && !a.shown) { a.shown = true; seenNew.push(a); ev(m, a.side, ACT_TXT(a), `⚠ 발각: 내 ${CAT[a.cat].action} → 상대에게 노출됨`); }
      if (!a.reported) { a.reported = true; mineNew.push(a); }
    }
    for (const s of [0, 1]) { const mine = mineNew.filter((a) => a.side === s); if (mine.length) ev(m, s, null, `발각 여부: 내 행동 ${mine.length}건 중 ${mine.filter((a) => a.visible).length}건이 의심행동으로 노출됨`); }
    L('REVEAL', { game: g.no, round: g.round, shown: seenNew.map((a) => `${a.side}:${a.cat}`) });
  }
  function enterWindow(m, phase) {
    const g = m.g; g.phase = phase; g.done = [false, false]; revealActs(m);
    ev(m, null, phase === 'review' ? '── 발각 여부 · 의심행동 · 탐지 여부 ──' : '── 공개 전 확인 ──');
    L('PHASE', { game: g.no, round: g.round, phase });
  }
  function beginRound(m) { const g = m.g; g.round++; g.phase = 'pick'; g.done = [false, false]; resetRound(g); ev(m, null, `── 라운드 ${g.round} · 동시 선택 ──`); L('PHASE', { game: g.no, round: g.round, phase: 'pick' }); }
  function checkBarrier(m) {
    const g = m.g; if (!g) return;
    if (g.phase === 'prep' && g.done[0] && g.done[1]) { shuffleBoth(m); enterWindow(m, 'review'); }
    else if (g.phase === 'review' && g.done[0] && g.done[1]) beginRound(m);
    else if (g.phase === 'pick' && g.picks[0] && g.picks[1]) enterWindow(m, 'tamper');
    else if (g.phase === 'tamper' && g.done[0] && g.done[1]) reveal(m);
  }
  function confirm(m, side) {
    const g = m.g; if (!g || !['prep', 'review', 'tamper'].includes(g.phase) || g.done[side]) return { ok: false, reason: 'phase' };
    g.done[side] = true;
    ev(m, side, `${nmOf(side)} ${g.phase === 'prep' ? '행동 선택 완료' : g.phase === 'review' ? '확인 완료' : '공개 준비 완료'}`);
    L('CONFIRM', { game: g.no, round: g.round, phase: g.phase, side, other: g.done[1 - side] });
    checkBarrier(m);
    return { ok: true };
  }
  const nudge = (g, foe) => { if (WINDOWS.includes(g.phase)) g.done[foe] = false; }; // 구간 중 새 의심행동 → 상대는 다시 확인해야 함

  // ---------- 속임수 ----------
  const isSpecialty = (m, s, id) => m.loadout[s].specialty === id;
  function checkCheat(m, side, id, arg) {
    const g = m.g, c = CHEATS[id], foe = 1 - side;
    if (!c || !g) return 'unknown';
    if (!isSpecialty(m, side, id) && !m.skills[side].has(id) && m.skills[side].size >= MAX_SKILLS) return 'skill_limit';
    if (m.banned[side].has(id)) return 'banned';
    if (!isSpecialty(m, side, id) && m.gauge[side] >= GAUGE_MAX) return 'gauge_full';
    if (g.usedRound[side].has(id)) return 'used_this_round';
    switch (id) {
      case 'bias_self': case 'bias_foe': if (g.phase !== 'prep' || g.done[side]) return 'phase'; break;
      case 'peek_hand': if (!((g.phase === 'pick' && g.picks[foe] !== null) || g.phase === 'tamper')) return 'phase'; if (g.phase === 'tamper' && g.done[side]) return 'phase'; break;
      case 'swap':
        if (g.phase !== 'tamper' || g.picks[side] === null || g.done[side]) return 'phase';
        if (arg != null && (arg === g.picks[side].id || !allCards(g, side).some((c) => c.id === arg))) return 'bad_card';
        break;
      case 'peek_exch': if (!(g.phase === 'pick' || (g.phase === 'tamper' && !g.done[side]))) return 'phase'; if (!g.lastDrawn[foe].some((i) => allCards(g, foe).some((c) => c.id === i))) return 'nothing_to_peek'; break;
      case 'extra_exchange': if (g.phase !== 'pick' || g.picks[side] !== null) return 'phase'; break;
    }
    return null;
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function useCheat(m, side, id, arg) {
    const why = checkCheat(m, side, id, arg);
    if (why) { L('CHEAT', { game: m.g && m.g.no, side, cheat: id, ok: false, reason: why }, 'DEBUG'); return { ok: false, reason: why }; }
    const g = m.g, foe = 1 - side, c = CHEATS[id], spec = isSpecialty(m, side, id), win = WINDOWS.includes(g.phase);
    const gBefore = m.gauge[side];
    const visP = spec ? 0 : clamp(gBefore / VIS_DIV, 0, 1); // 사용 시점의 게이지 기준 (비용 가산 전)
    const visible = spec ? false : m.rng() < visP;
    if (!spec) m.gauge[side] = Math.min(GAUGE_MAX, gBefore + c.cost);
    g.usedRound[side].add(id); if (!spec) m.skills[side].add(id);
    let info = null;
    switch (id) {
      case 'bias_self': g.biasUp[side] = true; break;
      case 'bias_foe': g.biasDown[foe] = true; break;
      case 'peek_hand': { const pool = shuffleArr(allCards(g, foe), m.rng).slice(0, PEEK_COUNT); pool.forEach((x) => g.known[side].add(x.id)); info = pool; break; }
      case 'swap': { const orig = g.picks[side], nc = allCards(g, side).find((x) => x.id === arg); g.picks[side] = nc; g.swapRec[side] = { orig, nc }; break; }
      case 'peek_exch': { const held = allCards(g, foe).filter((x) => g.lastDrawn[foe].includes(x.id)); const n = Math.min(held.length, EXCH_PEEK[Math.floor(m.rng() * EXCH_PEEK.length)]); const pool = shuffleArr(held, m.rng).slice(0, n); pool.forEach((x) => g.known[side].add(x.id)); info = pool; break; }
      case 'extra_exchange': g.exchangeLeft[side]++; break;
    }
    // 의심행동은 구간(review/tamper)에서만 공개된다. 그 전에 한 행동은 구간 시작 때 공개(revealActs)
    ev(m, side, win && visible ? ACT_TXT({ side, cat: c.cat }) : null,
      `속임수 사용: ${c.name}${spec ? ' (특기·의심행동 없음)' : ` · 게이지 ${gBefore}→${m.gauge[side]}`}${win && visible ? ' · ⚠ 의심행동이 상대에게 노출됨' : ''}${info && Array.isArray(info) ? ' · 엿본 카드: ' + info.map(cname).join(' ') : ''}${id === 'swap' ? ' · 선택 카드를 ' + cname(g.picks[side]) + '(으)로 교체' : ''}`);
    g.acts.push({ side, cheat: id, cat: c.cat, visible, round: g.round, exposed: false, shown: win, reported: win });
    if (win && visible) nudge(g, foe);
    L('CHEAT', { game: g.no, round: g.round, phase: g.phase, side, cheat: id, specialty: spec, gauge: `${gBefore}->${m.gauge[side]}`, visProb: +visP.toFixed(2), visible, shownNow: win, arg: arg ?? '-', ...(info && Array.isArray(info) ? { seen: info.map(cname) } : {}) });
    return { ok: true, visible, revealed: win, info };
  }
  // 의심행동만 하기(속임수 없음). 내 게이지가 FAKE_MAX_GAUGE 이하일 때만
  function canFake(m, side) { const g = m.g; return !!g && !g.fakeRound[side] && !g.done[side] && m.gauge[side] <= FAKE_MAX_GAUGE && ['prep', 'pick', 'tamper'].includes(g.phase); }
  function fakeAction(m, side) {
    if (!canFake(m, side)) return { ok: false };
    const g = m.g, cat = ['order', 'peek', 'swap'][Math.floor(m.rng() * 3)], win = WINDOWS.includes(g.phase);
    g.fakeRound[side] = true; g.acts.push({ side, cheat: null, cat, visible: true, round: g.round, exposed: false, shown: win, reported: win });
    ev(m, side, win ? ACT_TXT({ side, cat }) : null, `의심행동만 함(연막): ${CAT[cat].action}${win ? '' : ' (공개는 확인 구간에서)'}`);
    if (win) nudge(g, 1 - side);
    L('FAKE', { game: g.no, round: g.round, phase: g.phase, side, cat, gauge: m.gauge[side], shownNow: win });
    return { ok: true, cat, revealed: win };
  }

  // ---------- 아이템 ----------
  function checkItem(m, side, id) {
    const g = m.g, it = ITEMS[id], foe = 1 - side; if (!it || !g) return 'unknown';
    if (!m.items[side].includes(id)) return 'not_owned';
    if (m.itemsUsed[side].has(id)) return 'used';
    if (!it.phases.includes(g.phase) || (g.phase !== 'pick' && g.done[side])) return 'phase';
    if (g.itemRound[side] >= ITEM_PER_ROUND) return 'round_limit';
    switch (id) {
      case 'boost': if (g.picks[side] !== null || !g.hand[side].some((c) => typeof c.r === 'number')) return 'nothing'; break;
      case 'scout': if (!g.hand[foe].length) return 'nothing'; break;
      case 'cleanse': if (m.gauge[side] <= GAUGE_MIN) return 'nothing'; break;
      case 'frame': if (m.gauge[foe] >= GAUGE_MAX) return 'nothing'; break;
      case 'alibi': if (m.alibi[side]) return 'used'; break;
    }
    return null;
  }
  function useItem(m, side, id) {
    const why = checkItem(m, side, id);
    if (why) { L('ITEM', { game: m.g && m.g.no, side, item: id, ok: false, reason: why }, 'DEBUG'); return { ok: false, reason: why }; }
    const g = m.g, foe = 1 - side, it = ITEMS[id]; let detail = '';
    switch (id) {
      case 'shield': g.fx[side].shield = true; detail = '이번 라운드 숫자패 보호'; break;
      case 'double': g.fx[side].double = true; detail = '이기면 상대 최고 숫자패 추가 소모'; break;
      case 'scout': { const hs = g.hand[foe]; g.scout[side] = { avg: avg(hs), max: Math.max(...hs.map((c) => c.r)), n: hs.length, round: g.round }; detail = `상대 숫자패 ${hs.length}장 · 평균 ${g.scout[side].avg} · 최고 ${g.scout[side].max}`; break; }
      case 'cleanse': { const b = m.gauge[side]; m.gauge[side] = Math.max(GAUGE_MIN, b - 2); detail = `내 게이지 ${b}→${m.gauge[side]}`; break; }
      case 'frame': { const b = m.gauge[foe]; m.gauge[foe] = Math.min(GAUGE_MAX, b + 1); detail = `상대 게이지 ${b}→${m.gauge[foe]}`; break; }
      case 'radar': m.detectsLeft[side]++; detail = `탐지 횟수 ${m.detectsLeft[side] - 1}→${m.detectsLeft[side]}`; break;
      case 'boost': { const c = g.hand[side].filter((x) => typeof x.r === 'number').sort((a, b) => a.r - b.r)[0], before = c.r; c.r = Math.min(9, c.r + 3); detail = `${c.s}${before} → ${c.s}${c.r}`; break; }
      case 'alibi': m.alibi[side] = true; detail = '다음 탐지 적중 1회 무효'; break;
    }
    m.itemsUsed[side].add(id); g.itemRound[side]++;
    ev(m, side, `${nmOf(side)}가 아이템을 사용했다 (종류 비공개)`, `아이템 사용: ${it.name} · ${detail}`);
    L('ITEM', { game: g.no, round: g.round, phase: g.phase, side, item: id, detail });
    return { ok: true, detail };
  }

  // ---------- 탐지 ----------
  function visibleFoeActs(m, side) { return m.g.acts.filter((a) => a.side !== side && a.visible && a.shown && !a.exposed); }
  function canAccuse(m, side) {
    const g = m.g; if (!g || !WINDOWS.includes(g.phase) || g.done[side]) return 'phase';
    if (m.detectsLeft[side] <= 0) return 'no_detects';
    if (visibleFoeActs(m, side).length === 0 && m.blindUsed[side]) return 'blind_used';
    return null;
  }
  function accuse(m, side, cheatId) {
    const why = canAccuse(m, side); if (why) return { ok: false, reason: why };
    const g = m.g, foe = 1 - side;
    const foeActs = g.acts.filter((a) => a.side === foe && !a.exposed);
    const blind = visibleFoeActs(m, side).length === 0;
    if (blind) m.blindUsed[side] = true;
    // 의심행동 연동 탐지: 공개된 의심행동의 속임수만 적중 가능 / 무관(blind) 탐지: 숨은 속임수(특기 포함)도 적중 가능
    let hit = foeActs.find((a) => a.cheat === cheatId && ((a.visible && a.shown) || blind));
    let res;
    if (hit && m.alibi[foe]) { m.alibi[foe] = false; m.detectsLeft[side]--; hit = null; res = { ok: true, hit: false, blind, alibi: true }; }
    else if (hit) {
      hit.exposed = true; m.banned[foe].add(cheatId);
      if (cheatId === 'swap' && g.swapRec[foe] && g.phase === 'tamper') { g.picks[foe] = g.swapRec[foe].orig; g.swapRec[foe] = null; }
      res = { ok: true, hit: true, blind };
    } else {
      m.detectsLeft[side]--;
      const fakes = foeActs.filter((a) => a.cheat === null && a.visible && a.shown);
      const gb = m.gauge[foe];
      if (fakes.length) { m.gauge[foe] = Math.max(GAUGE_MIN, gb - 2); fakes.forEach((a) => (a.exposed = true)); }
      res = { ok: true, hit: false, blind, fakeCaught: fakes.length > 0, foeGauge: `${gb}->${m.gauge[foe]}` };
    }
    ev(m, side, `${nmOf(side)} 탐지${blind ? '(무관)' : ''}: '${CHEATS[cheatId].name}' → ${res.hit ? `적중! ${nmOf(foe)}의 해당 속임수 금지${cheatId === 'swap' ? '(바꿔치기는 원상복구)' : ''}` : `빗나감 (탐지 ${m.detectsLeft[side]}회 남음)${res.fakeCaught ? ` · ${nmOf(foe)}의 가짜 의심행동 → 게이지 ${res.foeGauge}` : ''}`}`);
    L('DETECT', { game: g.no, round: g.round, phase: g.phase, side, guess: cheatId, blind, hit: res.hit, alibi: !!res.alibi, detectsLeft: m.detectsLeft[side], foeBanned: [...m.banned[foe]], ...(res.foeGauge ? { foeGauge: res.foeGauge } : {}) });
    return res;
  }

  // ---------- 교환 / 선택 / 공개 ----------
  function exchange(m, side, ids) {
    const g = m.g;
    if (g.phase !== 'pick' || g.picks[side] !== null || g.exchangeLeft[side] <= 0) return { ok: false, reason: 'phase' };
    const out = ids.map((id) => g.hand[side].find((c) => c.id === id)).filter(Boolean);
    if (!out.length || out.length !== new Set(ids).size) return { ok: false, reason: 'bad_cards' };
    const drawn = drawCards(m, side, out.length); // 먼저 뽑고, 그 후 반납 (방금 낸 카드 재드로우 방지)
    g.hand[side] = g.hand[side].filter((c) => !out.includes(c)).concat(drawn);
    g.deck[side].push(...out); shuffleArr(g.deck[side], m.rng);
    g.exchangeLeft[side]--; g.lastDrawn[side] = drawn.map((c) => c.id);
    ev(m, side, `${nmOf(side)} 패교환: ${out.length}장 교환`, `패교환: ${out.map(cname).join(' ')} → ${drawn.map(cname).join(' ')}`);
    L('EXCHANGE', { game: g.no, round: g.round, side, out: out.map(cname), in: drawn.map(cname), avgBefore: avg(out), avgAfter: avg(drawn), bias: (g.biasUp[side] ? 1 : 0) - (g.biasDown[side] ? 1 : 0) });
    return { ok: true, drawn };
  }
  function pick(m, side, cardId) { // 동시 선택: 순서 없음, 먼저 고른 쪽이 기다린다
    const g = m.g;
    if (g.phase !== 'pick' || g.picks[side] !== null) return { ok: false, reason: 'phase' };
    const c = allCards(g, side).find((x) => x.id === cardId); if (!c) return { ok: false, reason: 'bad_card' };
    g.picks[side] = c; ev(m, side, `${nmOf(side)} 카드 제출 (비공개)`, `카드 제출: ${cname(c)}`);
    L('PICK', { game: g.no, round: g.round, side, card: cname(c), foePicked: g.picks[1 - side] !== null }, 'DEBUG');
    checkBarrier(m);
    return { ok: true };
  }
  function reveal(m) { // 장벽(tamper 양쪽 확인) 통과 시 자동 호출
    const g = m.g; if (g.phase !== 'tamper' || !g.picks[0] || !g.picks[1]) return null;
    const [a, b] = g.picks, r = beats(a, b);
    const out = { round: g.round, picks: [a, b], winner: r === 1 ? 0 : r === -1 ? 1 : null, consumed: [], shielded: [], doubled: null, gameLoser: null, gameWinner: null, draw: false };
    const consume = (s, c) => {
      if (typeof c.r === 'number' && g.fx[s].shield) { out.shielded.push(s); return; }
      const sp = g.special[s].findIndex((x) => x.id === c.id);
      if (sp >= 0) g.special[s].splice(sp, 1); else g.hand[s] = g.hand[s].filter((x) => x.id !== c.id);
      out.consumed.push(s);
    };
    if (r === 0) { consume(0, a); consume(1, b); }
    else {
      const ws = r === 1 ? 0 : 1, ls = 1 - ws, lc = g.picks[ls]; consume(ls, lc); if (ctype(lc) !== 'N') out.gameLoser = ls;
      if (g.fx[ws].double) { const hi = g.hand[ls].filter((c) => typeof c.r === 'number' && c.id !== lc.id).sort((x, y) => y.r - x.r)[0]; if (hi) { g.hand[ls] = g.hand[ls].filter((c) => c.id !== hi.id); out.doubled = { side: ls, card: hi }; } }
    }
    if (out.gameLoser === null) { // 카드 소진 처리: 한쪽만 소진이면 패배, 양쪽이면 무승부 게임
      const empty = [0, 1].filter((s) => allCards(g, s).length === 0);
      if (empty.length === 2) out.draw = true; else if (empty.length === 1) out.gameLoser = empty[0];
    }
    if (out.gameLoser !== null) { out.gameWinner = 1 - out.gameLoser; m.wins[out.gameWinner]++; g.phase = 'gameover'; }
    else if (out.draw) g.phase = 'gameover';
    else g.phase = 'result';
    g.result = out;
    ev(m, null, `▶ 공개: 나 ${cname(a)} vs 상대 ${cname(b)} → ${out.winner === null ? '무승부(둘 다 소모)' : `${nmOf(out.winner)} 승 (${nmOf(1 - out.winner)} 카드 소모)`}${out.shielded.length ? ` · 방패 발동: ${out.shielded.map(nmOf).join(',')}` : ''}${out.doubled ? ` · 더블 다운: ${nmOf(out.doubled.side)}의 ${cname(out.doubled.card)} 추가 소모` : ''}${out.gameLoser !== null ? ` — ${nmOf(out.gameLoser)} 게임 패배 → ${nmOf(out.gameWinner)} 게임 승리 (${m.wins.join(':')})` : out.draw ? ' — 양쪽 카드 소진: 무승부 게임' : ''}`);
    L('RESULT', { game: g.no, round: g.round, card0: cname(a), card1: cname(b), roundWinner: out.winner ?? 'tie', consumed: out.consumed, shielded: out.shielded, doubled: out.doubled ? cname(out.doubled.card) : '-', gameLoser: out.gameLoser ?? '-', draw: out.draw, score: m.wins.join(':') });
    if (out.gameWinner !== null && m.wins[out.gameWinner] >= m.goal) { m.over = true; m.winner = out.gameWinner; L('MATCH', { event: 'over', winner: m.winner, score: m.wins.join(':'), games: m.gameNo }); }
    for (const s of [0, 1]) if (allCards(g, s).length === 0 && g.phase === 'result') L('SANITY', { msg: 'empty hand without game end', side: s }, 'WARN');
    return out;
  }
  function nextRound(m) { const g = m.g; if (g.phase !== 'result') return false; beginRound(m); return true; }

  // ================= AI (자기 패 + 엿본/정찰한 정보만 사용) =================
  const pr = (m, arr) => arr[Math.floor(m.rng() * arr.length)];
  const has = (m, s, id) => !m.banned[s].has(id) && (m.loadout[s].specialty === id || m.skills[s].has(id) || m.skills[s].size < MAX_SKILLS);
  function scoreOutcome(my, foe) {
    const r = beats(my, foe);
    if (r === 1) return ctype(foe) !== 'N' ? 3 : 2;
    if (r === 0) return 1;
    return ctype(my) !== 'N' ? -1 : 0;
  }
  const AI = {
    needsAct(m, s) { // 지금 이 쪽이 해야 할 행동이 남았는가 (동시 진행: 자기 차례 개념 없음)
      const g = m.g; if (!g) return false;
      switch (g.phase) {
        case 'prep': case 'review': return !g.done[s];
        case 'pick': return g.picks[s] === null;
        case 'tamper': return !g.aiTamper[s] || !g.done[s];
        default: return false;
      }
    },
    act(m, s) {
      const g = m.g; if (!AI.needsAct(m, s)) return false;
      if (g.phase === 'prep') AI.prepare(m, s);
      else if (g.phase === 'review') { AI.items(m, s, 'review'); AI.window(m, s); }
      else if (g.phase === 'pick') AI.turn(m, s);
      else if (g.phase === 'tamper') { if (!g.aiTamper[s]) { g.aiTamper[s] = true; AI.tamper(m, s); } AI.window(m, s); }
      return true;
    },
    items(m, s, stage) { // 라운드당 1개 한도는 core가 검사
      const g = m.g, foe = 1 - s, own = shuffleArr(m.items[s].filter((id) => !m.itemsUsed[s].has(id)), m.rng), pk = g.picks[s];
      for (const id of own) {
        if (checkItem(m, s, id)) continue;
        const lowest = Math.min(99, ...g.hand[s].filter((c) => typeof c.r === 'number').map((c) => c.r));
        const want = { cleanse: m.gauge[s] >= 3 && m.rng() < 0.6, alibi: m.gauge[s] >= 2 && m.rng() < 0.5, frame: m.gauge[foe] >= 2 && m.rng() < 0.25, radar: m.detectsLeft[s] <= 1 && m.rng() < 0.3,
          scout: stage === 'pick' && !g.scout[s] && m.rng() < 0.35, boost: (stage === 'pick' || stage === 'review') && lowest <= 4 && m.rng() < 0.4,
          shield: stage === 'tamper' && pk && typeof pk.r === 'number' && m.rng() < 0.35, double: stage === 'tamper' && pk && typeof pk.r === 'number' && pk.r >= 6 && m.rng() < 0.45 }[id];
        if (want) { useItem(m, s, id); return; }
      }
    },
    prepare(m, s) { // 셔플 전 행동 선택
      for (const id of ['bias_self', 'bias_foe']) if (has(m, s, id) && m.rng() < 0.7) useCheat(m, s, id);
      if (m.rng() < 0.12) fakeAction(m, s);
      AI.items(m, s, 'prep');
      confirm(m, s);
    },
    turn(m, s) { // 교환 → (엿보기) → 아이템 → 선택 (상대와 동시 진행)
      const g = m.g, foe = 1 - s, nums = g.hand[s].filter((c) => typeof c.r === 'number');
      if (g.exchangeLeft[s] === 0 && has(m, s, 'extra_exchange') && nums.filter((c) => c.r <= 3).length >= 2 && m.rng() < 0.5) useCheat(m, s, 'extra_exchange');
      if (g.exchangeLeft[s] > 0 && g.round <= 2) {
        const low = nums.filter((c) => c.r <= 3).sort((a, b) => a.r - b.r).slice(0, 3);
        if (low.length >= 2 && m.rng() < 0.7) exchange(m, s, low.map((c) => c.id));
      }
      if (g.picks[foe] !== null && has(m, s, 'peek_hand') && m.rng() < 0.4) useCheat(m, s, 'peek_hand');
      if (has(m, s, 'peek_exch') && m.rng() < 0.4) useCheat(m, s, 'peek_exch');
      AI.items(m, s, 'pick');
      const n2 = g.hand[s].filter((c) => typeof c.r === 'number'); let card;
      if (!n2.length) card = pr(m, g.special[s]);
      else if (g.special[s].length && m.rng() < 0.1) card = pr(m, g.special[s]);
      else { const w = n2.map((c) => c.r); let t = m.rng() * w.reduce((a, b) => a + b, 0), i = 0; for (; i < w.length - 1; i++) { t -= w[i]; if (t <= 0) break; } card = n2[i]; }
      if (m.rng() < 0.1) fakeAction(m, s);
      pick(m, s, card.id);
    },
    tamper(m, s) { // 양쪽 선택 후, 공개 전
      const g = m.g;
      if (has(m, s, 'peek_hand') && m.rng() < 0.25) useCheat(m, s, 'peek_hand');
      // 상대 선택을 모르므로, 에이스(숫자에 지는 카드)를 낸 경우에만 숫자로 바꿔치기 (자기 패 정보만 사용)
      if (has(m, s, 'swap') && g.picks[s].r === 'A' && m.rng() < 0.8) {
        const nums = g.hand[s].filter((c) => typeof c.r === 'number').sort((a, b) => a.r - b.r);
        if (nums.length) useCheat(m, s, 'swap', nums[Math.floor(nums.length / 2)].id);
      }
      AI.items(m, s, 'tamper');
    },
    window(m, s) { // review/tamper 구간: 새로 공개된 의심행동에 대해 같은 류 안에서 추측 → 확인 완료
      const g = m.g; if (g.done[s]) return;
      const vis = visibleFoeActs(m, s).filter((a) => !a.aiSeen); vis.forEach((a) => (a.aiSeen = true));
      const foe = 1 - s;
      if (vis.length) {
        if (!canAccuse(m, s) && m.rng() < 0.85) {
          const cat = pr(m, vis).cat, cands = CHEAT_IDS.filter((id) => CHEATS[id].cat === cat && !m.banned[foe].has(id));
          if (cands.length) accuse(m, s, pr(m, cands));
        }
      } else if (g.phase === 'tamper' && !g.aiBlindTried[s]) {
        g.aiBlindTried[s] = true;
        if (!canAccuse(m, s) && !m.blindUsed[s] && g.round >= 3 && m.rng() < 0.08) { const cands = CHEAT_IDS.filter((id) => !m.banned[foe].has(id)); if (cands.length) accuse(m, s, pr(m, cands)); }
      }
      confirm(m, s);
    },
    randomLoadout(m) { return { specialty: CHEAT_IDS[Math.floor(m.rng() * CHEAT_IDS.length)] }; },
    chooseItems(m) { return shuffleArr(ITEM_IDS.slice(), m.rng).slice(0, ITEM_SLOTS); },
    guessCoin(m) { return m.rng() < 0.5 ? 'H' : 'T'; },
    chooseOrder(m, s) { return chooseOrder(m, s, m.rng() < 0.5); },
  };

  const GM = { VERSION, MAX_SKILLS, HAND_DEFAULT, ITEM_SLOTS, Logger, mulberry32, CHEATS, CHEAT_IDS, CAT, ITEMS, ITEM_IDS, GAUGE_MAX, FAKE_MAX_GAUGE, DETECTS_PER_MATCH, BLIND_PER_MATCH, WINDOWS, ctype, cname, beats, allCards, createMatch, tossCoin, chooseOrder, startGame,
    checkCheat, useCheat, canFake, fakeAction, checkItem, useItem, visibleFoeActs, canAccuse, accuse, confirm, exchange, pick, nextRound, AI, scoreOutcome };
  if (typeof module !== 'undefined' && module.exports) module.exports = GM; else root.GM = GM;
})(typeof window !== 'undefined' ? window : globalThis);
