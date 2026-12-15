// VERSION: v0.3.1 — 2026-12-17 — 스킬 한도 수정: 특기(별도, 고정) + 그 외 스킬 최대 2종 (이전 v0.3.0: 숫자패 5장(설정 가능), 교환패 엿보기 추가, 특기 고정+전체 2종 제한, 게임 피드(m.feed), 발각률=의심게이지/5·게이지 1부터 시작(매치 중 초기화 없음) (이전: v0.2.0). 연구/교육용 테스트 게임, 투자 조언 아님
// 구조: Logger / RNG / CHEATS 테이블 / 매치 상태머신 / AI. 룩어헤드 방지: AI는 자기 패와 '엿본 정보'(g.known)만 사용한다.
(function (root) {
  'use strict';
  const VERSION = 'v0.3.1';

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

  // ---------- 게임 피드 (화면 표시용): pub=양쪽에 보이는 문장, priv=행동한 본인에게만 보이는 상세 (pub null이면 상대에게는 숨김) ----------
  const nmOf = (s) => (s === 0 ? '나' : '상대');
  function ev(m, side, pub, priv) { const g = m.g; m.feed.push({ game: g ? g.no : 0, round: g ? g.round : 0, side, pub: pub ?? null, priv: priv === undefined ? (pub ?? null) : priv }); }

  // ---------- RNG (시드 고정·로그) ----------
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- 상수 / 속임수 테이블 ----------
  const GAUGE_MAX = 5, FAKE_MAX_GAUGE = 2, DETECTS_PER_MATCH = 2, BLIND_PER_MATCH = 1, GAUGE_START = 1, GAUGE_MIN = 1, BIAS_K = 0.6, BIAS_CARDS = [2, 3], PEEK_COUNT = 3, EXCH_PEEK = [2, 3], HAND_DEFAULT = 5, MAX_SKILLS = 2, VIS_DIV = GAUGE_MAX; // 발각률(의심행동 표시 확률) = 의심게이지 / 5
  const CAT = { order: { name: '순서조작', action: '덱을 만지작거린다' }, peek: { name: '엿보기', action: '시선이 흔들린다' }, swap: { name: '바꿔치기', action: '소매 쪽으로 손이 간다' } };
  // detect = 기본 발각률(의심행동이 표시될 확률). 실제 확률 = detect + 0.08*내 게이지 (최대 0.95)
  const CHEATS = {
    bias_self: { id: 'bias_self', name: '행운 셔플', cat: 'order', cost: 1, desc: '첫 숫자패 중 2~3장에서 내가 높은 숫자를 뽑을 확률 상승 (셔플 전에 사용)' },
    bias_foe: { id: 'bias_foe', name: '덱 오염', cat: 'order', cost: 1, desc: '상대의 첫 숫자패 중 2~3장에서 낮은 숫자를 뽑을 확률 상승 (셔플 전에 사용)' },
    peek_exch: { id: 'peek_exch', name: '교환패 엿보기', cat: 'peek', cost: 1, desc: '상대가 패교환으로 새로 받은 카드 중 2~3장을 본다 (상대가 교환한 뒤에만 사용 가능, 이번 게임 동안 기억)' },
    peek_hand: { id: 'peek_hand', name: '일부 패 엿보기', cat: 'peek', cost: 2, desc: '상대 선택 후 상대 패(선택한 카드 포함) 중 3장을 본다. 엿본 카드는 이번 게임 동안 기억' },
    swap: { id: 'swap', name: '바꿔치기', cat: 'swap', cost: 2, desc: '공개 직전, 내가 선택한 카드를 패의 다른 카드로 바꾼다' },
    extra_exchange: { id: 'extra_exchange', name: '재교환', cat: 'swap', cost: 1, desc: '내 차례에 패교환 1회 추가' },
  };
  const CHEAT_IDS = Object.keys(CHEATS);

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
  const allCards = (g, s) => (g.special[s] ? g.hand[s].concat([g.special[s]]) : g.hand[s].slice());

  // ---------- 매치 / 게임 상태 ----------
  function createMatch(opts) {
    const seed = (opts.seed ?? Date.now()) >>> 0;
    const rng = mulberry32(seed);
    const m = {
      seed, rng, goal: opts.goal || 3, wins: [0, 0], gameNo: 0, gauge: [GAUGE_START, GAUGE_START], detectsLeft: [DETECTS_PER_MATCH, DETECTS_PER_MATCH],
      blindUsed: [false, false], banned: [new Set(), new Set()], loadout: opts.loadouts, handSize: opts.handSize || HAND_DEFAULT, feed: [],
      skills: opts.loadouts.map(() => new Set()), // 특기를 제외하고 사용한 일반 스킬(최대 MAX_SKILLS종) over: false, winner: null, g: null,
      firstAdv: opts.firstAdv ?? (rng() < 0.5 ? 0 : 1),
    };
    L('MATCH', { event: 'create', version: VERSION, seed, goal: m.goal, firstAdv: m.firstAdv, handSize: m.handSize, maxExtraSkills: MAX_SKILLS, gaugeMax: GAUGE_MAX, gaugeStart: GAUGE_START, gaugeMin: GAUGE_MIN, detects: DETECTS_PER_MATCH, blind: BLIND_PER_MATCH, specialty0: m.loadout[0].specialty, specialty1: m.loadout[1].specialty });
    return m;
  }
  function shuffleArr(arr, rng) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }

  function startGame(m) {
    m.gameNo++;
    const adv = (m.firstAdv + m.gameNo - 1) % 2;
    const g = {
      no: m.gameNo, adv, phase: 'shuffle', deck: [shuffleArr(buildDeck(), m.rng), shuffleArr(buildDeck(), m.rng)], hand: [[], []],
      special: [null, null], biasUp: [false, false], biasDown: [false, false], exchangeLeft: [1, 1], picks: [null, null], turn: adv, round: 0,
      acts: [], usedRound: [new Set(), new Set()], known: [new Set(), new Set()], lastDrawn: [[], []], swapRec: [null, null], result: null, aiTamperDone: false, fakeRound: [false, false],
    };
    g.special[adv] = { id: 'K', r: 'K' }; g.special[1 - adv] = { id: 'A', r: 'A' };
    m.g = g;
    ev(m, null, `━━ 게임 ${g.no} 시작 · 유리(킹): ${nmOf(adv)} / 불리(에이스): ${nmOf(1 - adv)} ━━`);
    L('GAME', { event: 'start', game: g.no, advantaged: adv, special0: cname(g.special[0]), special1: cname(g.special[1]), score: m.wins.join(':') });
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

  // 유리한 쪽이 먼저 셔플/뽑기, 이어서 불리한 쪽
  function doShuffle(m) {
    const g = m.g; if (g.phase !== 'shuffle') return false;
    for (const s of [g.adv, 1 - g.adv]) {
      const net = g.biasUp[s] - g.biasDown[s], nb = net !== 0 ? Math.min(m.handSize, BIAS_CARDS[Math.floor(m.rng() * BIAS_CARDS.length)]) : 0;
      g.hand[s] = drawCards(m, s, m.handSize, nb);
      ev(m, s, `${nmOf(s)} 셔플 → 숫자패 ${m.handSize}장 + ${s === g.adv ? '킹' : '에이스'}`, `셔플 → 숫자패 ${m.handSize}장 (평균 ${avg(g.hand[s])}) + ${s === g.adv ? '킹' : '에이스'}`);
      L('SHUFFLE', { game: g.no, side: s, bias: net, biasedCards: nb, avgRank: avg(g.hand[s]), hand: g.hand[s].map((c) => c.r).sort((a, b) => a - b).join('') });
    }
    g.phase = 'pick'; g.round = 1; g.turn = g.adv; resetRound(g); ev(m, null, `── 라운드 1 · ${nmOf(g.adv)}(유리) 먼저 ──`);
    return true;
  }
  function resetRound(g) { g.picks = [null, null]; g.usedRound = [new Set(), new Set()]; g.swapRec = [null, null]; g.fakeRound = [false, false]; g.aiTamperDone = false; }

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
      case 'bias_self': case 'bias_foe': if (g.phase !== 'shuffle') return 'phase'; break;
      case 'peek_hand':
        if (!((g.phase === 'pick' && g.turn === side && g.picks[foe] !== null) || g.phase === 'tamper')) return 'phase'; break;
      case 'swap':
        if (g.phase !== 'tamper' || g.picks[side] === null) return 'phase';
        if (arg != null && (arg === g.picks[side].id || !allCards(g, side).some((c) => c.id === arg))) return 'bad_card';
        break;
      case 'peek_exch': if (!((g.phase === 'pick' && g.turn === side) || g.phase === 'tamper')) return 'phase'; if (!g.lastDrawn[foe].some((id) => allCards(g, foe).some((c) => c.id === id))) return 'nothing_to_peek'; break;
      case 'extra_exchange': if (g.phase !== 'pick' || g.turn !== side || g.picks[side] !== null) return 'phase'; break;
    }
    return null;
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function useCheat(m, side, id, arg) {
    const why = checkCheat(m, side, id, arg);
    if (why) { L('CHEAT', { game: m.g && m.g.no, side, cheat: id, ok: false, reason: why }, 'DEBUG'); return { ok: false, reason: why }; }
    const g = m.g, foe = 1 - side, c = CHEATS[id], spec = isSpecialty(m, side, id);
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
    ev(m, side, visible ? `⚠ ${nmOf(side)}의 의심행동: ${CAT[c.cat].action}` : null,
      `속임수 사용: ${c.name}${spec ? ' (특기·의심행동 없음)' : ` · 게이지 ${gBefore}→${m.gauge[side]}`}${visible ? ' · ⚠ 의심행동이 상대에게 노출됨' : ''}${info && Array.isArray(info) ? ' · 엿본 카드: ' + info.map(cname).join(' ') : ''}${id === 'swap' ? ' · 선택 카드를 ' + cname(g.picks[side]) + '(으)로 교체' : ''}`);
    g.acts.push({ side, cheat: id, cat: c.cat, visible, round: g.round, exposed: false });
    L('CHEAT', { game: g.no, round: g.round, side, cheat: id, specialty: spec, gauge: `${gBefore}->${m.gauge[side]}`, visProb: +visP.toFixed(2), visible, arg: arg ?? '-', ...(id === 'peek_hand' ? { seen: info.map(cname) } : {}) });
    return { ok: true, visible, info };
  }
  // 의심행동만 하기(속임수 없음). 내 게이지가 FAKE_MAX_GAUGE 이하일 때만 (게이지가 오르면 발각률↑ → 가짜 의심행동 소멸)
  function canFake(m, side) { const g = m.g; return !!g && !g.fakeRound[side] && m.gauge[side] <= FAKE_MAX_GAUGE && ['shuffle', 'pick', 'tamper'].includes(g.phase); }
  function fakeAction(m, side) {
    if (!canFake(m, side)) return { ok: false };
    const g = m.g, cat = ['order', 'peek', 'swap'][Math.floor(m.rng() * 3)];
    g.fakeRound[side] = true; g.acts.push({ side, cheat: null, cat, visible: true, round: g.round, exposed: false });
    ev(m, side, `⚠ ${nmOf(side)}의 의심행동: ${CAT[cat].action}`, `의심행동만 함(연막): ${CAT[cat].action}`);
    L('FAKE', { game: g.no, round: g.round, side, cat, gauge: m.gauge[side] });
    return { ok: true, cat };
  }

  // ---------- 탐지 ----------
  function visibleFoeActs(m, side) { return m.g.acts.filter((a) => a.side !== side && a.visible && !a.exposed); }
  function canAccuse(m, side) {
    const g = m.g; if (!g || !['shuffle', 'pick', 'tamper'].includes(g.phase)) return 'phase';
    if (m.detectsLeft[side] <= 0) return 'no_detects';
    if (visibleFoeActs(m, side).length === 0 && m.blindUsed[side]) return 'blind_used';
    return null;
  }
  function accuse(m, side, cheatId) {
    const why = canAccuse(m, side); if (why) return { ok: false, reason: why };
    const g = m.g, foe = 1 - side;
    const foeActs = g.acts.filter((a) => a.side === foe && !a.exposed);
    const blind = foeActs.every((a) => !a.visible);
    if (blind) m.blindUsed[side] = true;
    // 의심행동 연동 탐지: 보이는 행동의 속임수만 적중 가능 / 무관(blind) 탐지: 숨은 속임수(특기 포함)도 적중 가능
    const hit = foeActs.find((a) => a.cheat === cheatId && (a.visible || blind));
    let res;
    if (hit) {
      hit.exposed = true; m.banned[foe].add(cheatId);
      if (cheatId === 'swap' && g.swapRec[foe] && g.phase === 'tamper') { g.picks[foe] = g.swapRec[foe].orig; g.swapRec[foe] = null; }
      res = { ok: true, hit: true, blind };
    } else {
      m.detectsLeft[side]--;
      const fakes = foeActs.filter((a) => a.cheat === null && a.visible);
      const gb = m.gauge[foe];
      if (fakes.length) { m.gauge[foe] = Math.max(GAUGE_MIN, gb - 2); fakes.forEach((a) => (a.exposed = true)); }
      res = { ok: true, hit: false, blind, fakeCaught: fakes.length > 0, foeGauge: `${gb}->${m.gauge[foe]}` };
    }
    ev(m, side, `${nmOf(side)} 탐지${blind ? '(무관)' : ''}: '${CHEATS[cheatId].name}' → ${res.hit ? `적중! ${nmOf(foe)}의 해당 속임수 금지${cheatId === 'swap' ? '(바꿔치기는 원상복구)' : ''}` : `빗나감 (탐지 ${m.detectsLeft[side]}회 남음)${res.fakeCaught ? ` · ${nmOf(foe)}의 가짜 의심행동 → 게이지 ${res.foeGauge}` : ''}`}`);
    L('DETECT', { game: g.no, round: g.round, side, guess: cheatId, blind, hit: res.hit, detectsLeft: m.detectsLeft[side], foeBanned: [...m.banned[foe]], ...(res.foeGauge ? { foeGauge: res.foeGauge } : {}) });
    return res;
  }

  // ---------- 교환 / 선택 / 공개 ----------
  function exchange(m, side, ids) {
    const g = m.g;
    if (g.phase !== 'pick' || g.turn !== side || g.picks[side] !== null || g.exchangeLeft[side] <= 0) return { ok: false, reason: 'phase' };
    const out = ids.map((id) => g.hand[side].find((c) => c.id === id)).filter(Boolean);
    if (!out.length || out.length !== new Set(ids).size) return { ok: false, reason: 'bad_cards' };
    const drawn = drawCards(m, side, out.length); // 먼저 뽑고, 그 후 반납 (방금 낸 카드 재드로우 방지)
    g.hand[side] = g.hand[side].filter((c) => !out.includes(c)).concat(drawn);
    g.deck[side].push(...out); shuffleArr(g.deck[side], m.rng);
    g.exchangeLeft[side]--; g.lastDrawn[side] = drawn.map((c) => c.id);
    ev(m, side, `${nmOf(side)} 패교환: ${out.length}장 교환`, `패교환: ${out.map(cname).join(' ')} → ${drawn.map(cname).join(' ')}`);
    L('EXCHANGE', { game: g.no, round: g.round, side, out: out.map(cname), in: drawn.map(cname), avgBefore: avg(out), avgAfter: avg(drawn), bias: g.biasUp[side] - g.biasDown[side] });
    return { ok: true, drawn };
  }
  function pick(m, side, cardId) {
    const g = m.g;
    if (g.phase !== 'pick' || g.turn !== side || g.picks[side] !== null) return { ok: false, reason: 'phase' };
    const c = allCards(g, side).find((x) => x.id === cardId); if (!c) return { ok: false, reason: 'bad_card' };
    g.picks[side] = c; ev(m, side, `${nmOf(side)} 카드 제출 (비공개)`, `카드 제출: ${cname(c)}`); L('PICK', { game: g.no, round: g.round, side, role: side === g.adv ? 'adv' : 'dis', card: cname(c) }, 'DEBUG');
    if (side === g.adv) g.turn = 1 - side; else g.phase = 'tamper';
    return { ok: true };
  }
  function reveal(m) {
    const g = m.g; if (g.phase !== 'tamper' || !g.picks[0] || !g.picks[1]) return null;
    const [a, b] = g.picks, r = beats(a, b);
    const out = { round: g.round, picks: [a, b], winner: r === 1 ? 0 : r === -1 ? 1 : null, consumed: [], gameLoser: null, gameWinner: null };
    const consume = (s, c) => { if (g.special[s] && g.special[s].id === c.id) g.special[s] = null; else g.hand[s] = g.hand[s].filter((x) => x.id !== c.id); out.consumed.push(s); };
    if (r === 0) { consume(0, a); consume(1, b); }
    else { const ls = r === 1 ? 1 : 0, lc = g.picks[ls]; consume(ls, lc); if (ctype(lc) !== 'N') out.gameLoser = ls; }
    if (out.gameLoser !== null) { out.gameWinner = 1 - out.gameLoser; m.wins[out.gameWinner]++; g.phase = 'gameover'; }
    else g.phase = 'result';
    g.result = out;
    ev(m, null, `▶ 공개: 나 ${cname(a)} vs 상대 ${cname(b)} → ${out.winner === null ? '무승부(둘 다 소모)' : `${nmOf(out.winner)} 승 (${nmOf(1 - out.winner)} 카드 소모)`}${out.gameLoser !== null ? ` — ${nmOf(out.gameLoser)}의 ${cname(g.picks[out.gameLoser])} 소모 → ${nmOf(out.gameWinner)} 게임 승리 (${m.wins.join(':')})` : ''}`);
    L('RESULT', { game: g.no, round: g.round, card0: cname(a), card1: cname(b), roundWinner: out.winner ?? 'tie', consumed: out.consumed, gameLoser: out.gameLoser ?? '-', score: m.wins.join(':') });
    if (g.phase === 'gameover' && m.wins[out.gameWinner] >= m.goal) { m.over = true; m.winner = out.gameWinner; L('MATCH', { event: 'over', winner: m.winner, score: m.wins.join(':'), games: m.gameNo }); }
    // 정합성 점검
    for (const s of [0, 1]) if (allCards(g, s).length === 0 && g.phase === 'result') L('SANITY', { msg: 'empty hand without game end', side: s }, 'WARN');
    return out;
  }
  function nextRound(m) { const g = m.g; if (g.phase !== 'result') return false; g.round++; ev(m, null, `── 라운드 ${g.round} ──`); g.phase = 'pick'; g.turn = g.adv; resetRound(g); return true; }

  // ================= AI (자기 패 + 엿본 정보만 사용) =================
  const pr = (m, arr) => arr[Math.floor(m.rng() * arr.length)];
  const has = (m, s, id) => !m.banned[s].has(id) && (m.loadout[s].specialty === id || m.skills[s].has(id) || m.skills[s].size < MAX_SKILLS);
  function scoreOutcome(my, foe) {
    const r = beats(my, foe);
    if (r === 1) return ctype(foe) !== 'N' ? 3 : 2;
    if (r === 0) return 1;
    return ctype(my) !== 'N' ? -1 : 0;
  }
  function bestAgainst(cands, foe) { // 점수 높은 순, 같으면 낮은 숫자 선호(강한 카드 보존)
    const rk = (c) => (typeof c.r === 'number' ? c.r : 99);
    return cands.slice().sort((x, y) => scoreOutcome(y, foe) - scoreOutcome(x, foe) || rk(x) - rk(y))[0];
  }
  const AI = {
    prepare(m, s) { // 셔플 전
      for (const id of ['bias_self', 'bias_foe']) if (has(m, s, id) && m.rng() < 0.7) useCheat(m, s, id);
      if (m.rng() < 0.12) fakeAction(m, s);
    },
    turn(m, s) { // 교환 → (엿보기) → 선택
      const g = m.g, foe = 1 - s, nums = g.hand[s].filter((c) => typeof c.r === 'number');
      if (g.exchangeLeft[s] === 0 && has(m, s, 'extra_exchange') && nums.filter((c) => c.r <= 3).length >= 2 && m.rng() < 0.5) useCheat(m, s, 'extra_exchange');
      if (g.exchangeLeft[s] > 0 && g.round <= 2) {
        const low = nums.filter((c) => c.r <= 3).sort((a, b) => a.r - b.r).slice(0, 3);
        if (low.length >= 2 && m.rng() < 0.7) exchange(m, s, low.map((c) => c.id));
      }
      if (g.picks[foe] !== null && has(m, s, 'peek_hand') && m.rng() < 0.4) useCheat(m, s, 'peek_hand');
      if (has(m, s, 'peek_exch') && m.rng() < 0.4) useCheat(m, s, 'peek_exch');
      let card;
      {
        const n2 = g.hand[s].filter((c) => typeof c.r === 'number');
        if (!n2.length) card = g.special[s];
        else if (m.rng() < (s === g.adv ? 0.08 : 0.04)) card = g.special[s];
        else { const w = n2.map((c) => c.r); let t = m.rng() * w.reduce((a, b) => a + b, 0), i = 0; for (; i < w.length - 1; i++) { t -= w[i]; if (t <= 0) break; } card = n2[i]; }
      }
      if (m.rng() < 0.1) fakeAction(m, s);
      pick(m, s, card.id);
    },
    tamper(m, s) { // 양쪽 선택 후, 공개 전
      const g = m.g, foe = 1 - s; if (g.aiTamperDone) return; g.aiTamperDone = true;
      if (has(m, s, 'peek_hand') && m.rng() < 0.25) useCheat(m, s, 'peek_hand');
      // 상대 선택을 모르므로, 위험한 특별 카드(에이스)를 낸 경우에만 숫자로 바꿔치기 (자기 패 정보만 사용)
      if (has(m, s, 'swap') && g.picks[s].r === 'A' && m.rng() < 0.8) {
        const nums = g.hand[s].filter((c) => typeof c.r === 'number').sort((a, b) => a.r - b.r);
        if (nums.length) useCheat(m, s, 'swap', nums[Math.floor(nums.length / 2)].id);
      }
    },
    accuse(m, s) { // 공개 직전, 보이는 의심행동에 대해 같은 류 안에서 추측
      if (canAccuse(m, s)) return null;
      const vis = visibleFoeActs(m, s);
      if (vis.length && m.rng() < 0.85) {
        const cat = pr(m, vis).cat, foe = 1 - s;
        const cands = CHEAT_IDS.filter((id) => CHEATS[id].cat === cat && !m.banned[foe].has(id));
        if (cands.length) return accuse(m, s, pr(m, cands));
      } else if (!vis.length && !m.blindUsed[s] && m.g.round >= 3 && m.rng() < 0.08) {
        const cands = CHEAT_IDS.filter((id) => !m.banned[1 - s].has(id));
        if (cands.length) return accuse(m, s, pr(m, cands));
      }
      return null;
    },
    randomLoadout(m) { return { specialty: CHEAT_IDS[Math.floor(m.rng() * CHEAT_IDS.length)] }; },
  };

  const GM = { VERSION, MAX_SKILLS, HAND_DEFAULT, Logger, mulberry32, CHEATS, CHEAT_IDS, CAT, GAUGE_MAX, FAKE_MAX_GAUGE, DETECTS_PER_MATCH, BLIND_PER_MATCH, ctype, cname, beats, allCards, createMatch, startGame, doShuffle,
    checkCheat, useCheat, canFake, fakeAction, visibleFoeActs, canAccuse, accuse, exchange, pick, reveal, nextRound, AI, scoreOutcome };
  if (typeof module !== 'undefined' && module.exports) module.exports = GM; else root.GM = GM;
})(typeof window !== 'undefined' ? window : globalThis);
