// VERSION: v1.22.0 — 2026-12-08 — ⚠ remote: the cheat object may be chosen, a found cheat stays found · ⚠ dial again 3 turns after a use · ⚠ 딴짓 3 per turn
// v1.21.0 — 2026-12-08 — ⚠ two rule changes (user 2026-12-08): (1) 돋보기 — the watched seat cannot 딴짓 for 2 of its
//   turns in which 딴짓 is possible (this round + its next 'second' round; no_bluff[], refusal 'magnified_no_bluff', bluffs_room 0,
//   events no_bluff_end). (2) 리모컨 — act_by(seat, 'reset', [spots]) with 1 … RESET_MAX (3) objects, distinct, not the point now
//   (refusal 'reset_count'); the new point is drawn among them only (was: among all other objects). The AI picks 3 at random.
// v1.20.0 — 2026-12-08 — ⚠ 전기충격 다이얼 (user "전기조절기는 2까지 딱 한번만 하도록 해"): DIAL [1, 5] → [1, 2] and each
//   player may turn it up ONCE per match (dial_used; new refusal 'dial_once'); it only goes 1 → 2 (no lowering, no same value —
//   'dial_floor'). Still back to 1 every round, still only during my own pick turn. The AI's raises are clamped to 2 already.
// v1.15.0 — 2026-12-07 — ⚠ 리모컨(reset) only before any 속임수·딴짓 this turn (new refusal 'after_bluff'; 'after_cheat' gets its text)
//   · ⚠ while my alarm rings 속임수·딴짓·1회용 make no 「!」 and do not end the alarm
// v1.13.0 — 2026-12-07 — ⚠ two rule fixes found by tests/overlap.test.mjs (user 2026-12-07 "테이저건 쓰면 느낌표 뜬곳에
//   탐지기가 안되는데 수정해 … 겹칠 경우의 수를 모두 계산해서 버그 확인하고 있으면 수정해"):
//   (1) the taser no longer counts or refuses the judge (탐지기 밝혀내기 · 거짓말탐지기) — a player who lost could not check the
//       「!」 places after 2 actions under a taser (refusal 'taser_limited', 322 of 2,173 judge checks in a 400-match sim)
//   (2) 탐지기 on the real point voids the round only when the point was used for a cheat this round (속임수 / 경보 — 1회용 at its
//       own place as before); on a clean round the point is still found (point_found, red X) but the result stands — since v1.8.0
//       "any place" a blind 1-in-6 guess voided a fairly lost round. Event expose gets `void`.
// v1.11.0 — 2026-12-07 — (rule change, user 2026-12-07) 테이저건 = the target may do at most 2 actions in total — 속임수
//   (cheat / 1회용 / alarm), 딴짓 and item uses (incl. 탐지기 · 거짓말탐지기) — during 2 turns (the round it is fired + the next
//   one; was: 2 딴짓 over 3 of its 'second' turns) → refusal 'taser_limited'. 경보 스위치 for a human is two-step: 'arm' (the
//   opponent looks away) → the next cheat at the point leaves no mark (unseen), any other move or act_by(…, 'attention', 'off')
//   ends it (events type 'alarm' on/off). The AI keeps the old one-step 시선 끌기 (cheat without a mark).
// v1.8.0 — 2026-12-06 — 밝혀내기 unlimited + any place (not only marked) · a found point cannot be found again · the sticker
//   place is not refused (reads nothing, hidden) and the AI no longer skips it knowingly · 리모컨 refused while the opponent's magnifier watches
// v1.6.0 — 2026-12-06 — default per_type 6 → 3 (user "가위바위보 3종류 카드는 각각 3개씩")
// v0.10.0 — 2026-12-06 — 1회용 속임수 (oneshot) ported from the web game: the second player, once per match, marks ONE
//   chosen board object (not the point, not already marked) as a temporary point for this turn and peeks
// v0.10.0 (user 2026-12-06 "속임수 아닌 물건 클릭하면 물건 옆에 [딴짓하기] [1회용 속임수] 버튼 2개 메뉴 나오도록 해 1회용 속임수는 웹게임
//   로직이랑 똑같이"): web game core.js v0.26.1 rules kept — blocked by 전파차단기 ('blocked'), NOT by a found point, once per match,
//   needs a free mark slot; an expose (탐지기) on that object counts as a hit (the round is void) but does not burn the real point.
//   Room difference: the web game picks the temporary spot at random; here the player picks it (the clicked object). The AI
//   still picks at random among the free spots (web ai: can_oneshot && allowed && important && r3 < tools).
// v0.9.0 — 2026-12-06 — 블라인드 다이스 mode (web game v0.26.1 BlindDice) next to rock-paper-scissors
// v0.9.0 (user 2026-12-06 "블라인드 다이스 게임 규칙도 적용해줘"): mode 'dice' = the web game's BlindDice — each player rolls
//   2 dice hidden under a cup (even the roller does not see them), both cups lift together, the bigger sum wins, equal = draw
//   (no doubles rule). The cheat frame is the same: the cheat (속임수/시선 끌기) shows the FIRST player's dice to the second;
//   바꿔치기 (합선기) = the first player picks a fake result the peeker will see — weak 1·2 or strong 6·6 — and the real
//   dice come back in the dark just before the result. No cards are spent in this mode.
// v0.8.0 — 2026-12-05 — rule engine for the 3D gambling room (rock-paper-scissors cheat game)
// Source: the final web game `yeomin1024-ytb/game/gamble-web/core.js` v0.26.1-web.1 (GambleMatch / AiBrain / why_not),
// ported as an ES module, RPS mode only. Rules are the web game's; the 3D-room differences are only these
// (user 2026-12-05: "최종 웹 게임 참고해서 게임 로직을 도박방에 적용"):
//   * cheat points = the 5 objects on each player's wooden board (술잔·술병·담뱃갑·라이터·수첩), not body places
//   * 딴짓 up to 3 marks per turn; with a cheat the total stays 3 (cheat + 2 딴짓) — MAX_MARKS 2 → 3
//     ("딴짓하기 최대 3번까지(속임수 포함하면 2번까지)")
//   * every skill is a table item, used once per match, and the item leaves the table when used
//     ("아이템을 썻으면 테이블에서 없어지게해") — this makes 밝혀내기 (탐지기) once per match too (web: unlimited)
//       탐지기 device_detector → 밝혀내기 expose      돋보기 magnifier → 돋보기 magnify (1 place)
//       거짓말탐지기 polygraph → 거짓말탐지기 detector  합선기 short_circuiter → 바꿔치기 swap
//       전파차단기 signal_blocker → 속임수 막기 block   테이저건 taser → 행동 제한 bluff_limit (v1.11.0: 2 turns, 2 actions in total)
//       경보 스위치 alarm_switch → 시선 끌기 attention  탐지 차단 스티커 block_sticker → 1곳 탐지 금지 sticker
//       리모컨 remote → 포인트 리셋 reset
//   * 1회용 속임수 (oneshot) has no item → (v0.10.0) a choice in the board-object menu instead
//   * 생명력 2칸 걸기 → the shared 전기충격 다이얼: the loser of the round loses `dial` lives (1–2; v1.20.0 each player may raise it
//     to 2 once per match — was 1–5 any number of times). Whoever is picking
//     may turn it during their own pick turn; it can only go up from the value it had when their turn started
//     (정한 것 — otherwise the second player could always undo the first's raise). Back to 1 every round.
//   * 탐지 차단 스티커 = one of my own board places cannot be exposed this round (web 탐지 차단 = the whole round)
// Research/educational build — no money, no cash-out.
import { log } from './log.js';

export const Card = { ROCK: 0, PAPER: 1, SCISSORS: 2 };
export const CARD_NAMES = ['바위', '보', '가위'];
export const CARD_KEYS = ['rock', 'paper', 'scissors'];
export const RPS = {
  CARDS: [0, 1, 2],
  beats(c) { return c === 0 ? 1 : c === 1 ? 2 : 0; },      // the card that beats c (paper beats rock, …)
  resolve(a, b) {                                            // 1 = seat 0 wins, -1 = seat 1 wins, 0 = draw
    if (a === b) return 0;
    return (a === 0 && b === 2) || (a === 2 && b === 1) || (a === 1 && b === 0) ? 1 : -1;
  },
};

// 블라인드 다이스 (web game core.js v0.26.1 BlindDice)
export const MODE_NAMES = { rps: '가위바위보', dice: '블라인드 다이스' };
export const DICE = {
  FAKE: { weak: [1, 2], strong: [6, 6] },
  FAKE_NAMES: { weak: '약하게 (1·2)', strong: '강하게 (6·6)' },
  make(d, fake = false) { return { dice: d.slice(), sum: d[0] + d[1], fake }; },
  label(v) { return v && v.dice ? `${v.dice.join('·')} (합 ${v.sum})` : '-'; },
};

export const RULES = {
  CONFIG: { per_type: 3, hp: 5, ai_level: 'mid', mode: 'rps' },   // v1.6.0 3 of each card (user "각각 3개씩"; was 6)
  // v1.8.0 (user 2026-12-06 "탐지기는 계속 사용할 수 있으니까 없어지면 안돼 그리고 모든 물건 다 검사할 수 있도록 해"): 밝혀내기 has no use
  //   limit (as in the web game) and may target ANY place of the second player's board, marked or not
  UNLIMITED: ['expose'],
  MAX_MARKS: 4, MAX_BLUFFS: 3, DIAL_COOLDOWN: 3, BLUFF_LIMIT_TURNS: 2,   // v1.22.0 ⚠ 딴짓 3 per turn (+ the cheat mark = 4 marks) · dial again 3 turns after a use
  BLUFF_LIMIT_ALLOWED: 2,
  MAGNIFY_NO_BLUFF_TURNS: 2, RESET_MAX: 3,   // v1.21.0 ⚠ 돋보기 = the watched seat cannot 딴짓 for 2 of its turns · 리모컨 = the new point among ≤3 chosen objects
    // v1.11.0 taser: 2 turns, 2 actions in total (was 3 turns, 2 딴짓)
  // v1.11.0 actions the taser limit counts (속임수 · 딴짓 · item uses); 'dial', 'pick', judge 'pass' and turning the alarm off are free
  TASER_COUNTS: ['cheat', 'attention', 'oneshot', 'bluff', 'block', 'bluff_limit', 'swap', 'magnify', 'reset', 'sticker'], DIAL: [1, 2], CAP: 80,   // v1.13.0 judge (detector / expose) not counted
  LEVELS: { low: '하', mid: '중', high: '상' },
  // once-per-match skills: side = first (defence, before my pick) · second (attack, before my pick) · judge (after a lost round as first)
  ONCE: { attention: 'second', oneshot: 'second', reset: 'second', sticker: 'second', block: 'first', bluff_limit: 'first', swap: 'first', magnify: 'first', detector: 'judge', expose: 'judge' },
  NAMES: { cheat: '속임수', bluff: '딴짓', attention: '시선 끌기', oneshot: '1회용 속임수', block: '속임수 사용금지', bluff_limit: '행동 제한 (테이저건)', swap: '바꿔치기',
    expose: '밝혀내기', detector: '거짓말탐지기', dial: '전기충격 다이얼', reset: '포인트 위치 리셋', sticker: '1곳 탐지 금지', magnify: '돋보기' },
  // table item (data/table_arrangement.json prop) → skill
  ITEM_SKILL: { device_detector: 'expose', magnifier: 'magnify', polygraph: 'detector', short_circuiter: 'swap', signal_blocker: 'block',
    taser: 'bluff_limit', alarm_switch: 'attention', block_sticker: 'sticker', remote: 'reset' },
};

export function makeRng(seed) {   // mulberry32 — same seed, same match
  let a = seed >>> 0;
  return {
    randf() { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
    randf_range(lo, hi) { return lo + (hi - lo) * this.randf(); },
  };
}
const pick = (rng, arr) => arr[Math.min(arr.length - 1, Math.floor(rng.randf() * arr.length))];

// ───────── AI (web game LEVEL_AI / AiBrain; dial added; oneshot back in v0.10.0) ─────────
export const LEVEL_AI = {
  low: { cheat: 0.25, bluff: 0.15, attention: 0.2, swap: 0.25, expose: 0.35, detector: 0.15, smart: 0.0, memory: false, tools: 0.15, dial: 0.15 },
  mid: { cheat: 0.45, bluff: 0.45, attention: 0.5, swap: 0.55, expose: 0.6, detector: 0.4, smart: 0.5, memory: false, tools: 0.35, dial: 0.45 },
  high: { cheat: 0.6, bluff: 0.75, attention: 0.9, swap: 0.85, expose: 0.85, detector: 0.65, smart: 0.9, memory: true, tools: 0.6, dial: 0.7 },
};
export class AiBrain {
  constructor(level = 'mid') { this.allow = {}; this.configure(level); }
  configure(level) { this.level = LEVEL_AI[level] ? level : 'mid'; Object.assign(this, LEVEL_AI[this.level]); this.display_name = 'AI-' + RULES.LEVELS[this.level]; this.hits = {}; }
  allowed(key) { return this.allow[key] !== false; }
  choose(rng, avail, known, opp) {   // always two random draws (determinism)
    const r1 = rng.randf(), r2 = rng.randf();
    if (known !== undefined && known >= 0) { const w = RPS.beats(known); if (avail.includes(w)) return w; if (avail.includes(known)) return known; }
    if (r1 < this.smart && opp && Math.max(...opp) - Math.min(...opp) >= 2) { let most = 0; for (const c of RPS.CARDS) if (opp[c] > opp[most]) most = c; const w = RPS.beats(most); if (avail.includes(w)) return w; }
    return avail[Math.min(avail.length - 1, Math.floor(r2 * avail.length))];
  }
  tool(rng, key, w = 1) { const r = rng.randf(); return this.allowed(key) && r < this.tools * w; }
  second_plan(rng, ctx) {
    const r1 = rng.randf(), r2 = rng.randf(), r3 = rng.randf(), r4 = rng.randf(), r5 = rng.randf();
    const plan = { cheat: '', bluffs: [] };
    if (ctx.can_attention && this.allowed('attention') && ctx.important && r3 < this.attention) plan.cheat = 'attention';
    else if (ctx.can_cheat && this.allowed('cheat') && r1 < this.cheat) plan.cheat = 'cheat';
    else if (ctx.can_oneshot && this.allowed('oneshot') && ctx.important && r3 < this.tools) plan.cheat = 'oneshot';   // web ai v0.26.1
    const room = Math.min(ctx.bluffs_allowed, RULES.MAX_MARKS - (plan.cheat === 'cheat' || plan.cheat === 'oneshot' ? 1 : 0));
    if (ctx.can_bluff && this.allowed('bluff') && r2 < this.bluff && room > 0) {
      const free = ctx.free_spots.slice(), n = 1 + (r5 < this.bluff * 0.5 ? 1 : 0);   // 1–2 딴짓
      for (let i = 0; i < Math.min(n, room) && free.length; i++) plan.bluffs.push(free.splice(Math.min(free.length - 1, Math.floor(((r4 + i * 0.37) % 1) * free.length)), 1)[0]);
    }
    return plan;
  }
  decide_judge(rng, ctx) {
    const r1 = rng.randf(), r2 = rng.randf(), r3 = rng.randf();
    if (ctx.known === false || ctx.marks.length === 0 && !ctx.can_detector) return 'pass';
    const lost = ctx.result_for_me < 0;
    if (ctx.known === undefined && ctx.can_detector && this.allowed('detector') && r1 < this.detector * (lost ? 1 : 0.4)) return 'detector';
    if (!ctx.marks.length || !ctx.can_expose || !this.allowed('expose')) return 'pass';
    if (!lost && ctx.known !== true) return 'pass';
    if (ctx.known !== true && r2 >= this.expose) return 'pass';
    if (this.memory) { const hit = ctx.marks.find((sp) => this.hits[sp]); if (hit !== undefined) return 'spot:' + hit; }
    return 'spot:' + ctx.marks[Math.min(ctx.marks.length - 1, Math.floor(r3 * ctx.marks.length))];
  }
}

// ───────── match ─────────
export const Phase = { IDLE: 0, FIRST_PICK: 1, SECOND_PICK: 2, REVEALED: 4, MATCH_OVER: 5 };
const L = (stage, kv, level) => log(stage, kv, level);

export class GambleMatch {
  constructor() {
    this.rng = makeRng(0); this.brains = [null, null]; this.cfg = { ...RULES.CONFIG };
    this.hands = [[0, 0, 0], [0, 0, 0]]; this.point = [0, 0]; this.spot_names = []; this.hp = [0, 0];
    this.round_index = -1; this.round_count = 0; this.first = 0; this.second = 1; this.start_first = 0;
    this.phase = Phase.IDLE; this.winner = -1; this.end_reason = ''; this.t = 0;
    this.left = {}; for (const k of Object.keys(RULES.ONCE)) this.left[k] = RULES.UNLIMITED.includes(k) ? [Infinity, Infinity] : [1, 1];
    this.point_found = [false, false]; this.bluff_limit = [null, null]; this.no_bluff = [null, null];   // v1.21.0 magnifier
    this.plan = [{}, {}]; this.events = []; this._cursor = 0; this.dial = 1; this.dial_next = [0, 0];   // v1.22.0 ⚠ usable again DIAL_COOLDOWN rounds after a use (was once per match)
    this._reset_round();
  }
  _reset_round() {
    this.picked = [-1, -1]; this.swapped = false; this.swap_to = -1; this.shown = -1;
    this.marks = []; this.mark_by = {}; this.cheated = false; this.cheat_way = ''; this.info = -1;
    this.blocked = false; this.sticker = null; this.magnify = null; this.oneshot_spot = -1;
    this.ask = false; this.detector_said = null; this.void_next = false; this.result = 0;
    this.dial = 1; this.dial_floor = 1; this.dial_by = -1; this.bluffs_done = 0; this.alarm = null;
  }
  // cfg: { per_type, hp, ai_level, spot_names[] }
  setup(seed, brain0, brain1, cfg) {
    if (!brain1) throw new Error('seat 1 must be an AI');
    this.rng = makeRng(seed); this.seed_value = seed; this.brains = [brain0, brain1];
    this.cfg = { ...RULES.CONFIG, ...(cfg || {}) };
    this.mode = this.cfg.mode === 'dice' ? 'dice' : 'rps';
    this.spot_names = this.cfg.spot_names.slice();
    this.hands = [0, 1].map(() => [this.cfg.per_type, this.cfg.per_type, this.cfg.per_type]);
    for (let s = 0; s < 2; s++) this.point[s] = Math.floor(this.rng.randf() * this.spot_names.length);
    this.hp = [this.cfg.hp, this.cfg.hp];
    this.start_first = this.rng.randf() < 0.5 ? 0 : 1;
    L('MATCH', { event: 'setup', mode: this.mode, seed, seat0: this._name(0), seat1: this._name(1), per_type: this.cfg.per_type, hp: this.cfg.hp, spots: this.spot_names.join('/'), start_first: this.start_first, max_marks: RULES.MAX_MARKS });
    L('MATCH', { event: 'points', seat0: this.spot_names[this.point[0]], seat1: this.spot_names[this.point[1]] }, 'DEBUG');
  }
  start() { this._begin_round(); }
  get spots() { return this.spot_names.length; }
  is_over() { return this.phase === Phase.MATCH_OVER; }
  pop_events() { const out = this.events.slice(this._cursor); this._cursor = this.events.length; return out; }
  get dice() { return this.mode === 'dice'; }
  label(v) { return this.dice ? DICE.label(v) : v >= 0 ? CARD_NAMES[v] : '-'; }
  cards_left(s) { return this.hands[s][0] + this.hands[s][1] + this.hands[s][2]; }
  actor() { return this.phase === Phase.FIRST_PICK ? this.first : this.phase === Phase.SECOND_PICK ? this.second : -1; }
  bluffs_allowed(s) { if (this.no_bluff[s]) return 0; const b = this.bluff_limit[s]; return b ? Math.max(0, RULES.BLUFF_LIMIT_ALLOWED - b.used) : RULES.MAX_BLUFFS; }   // v1.21.0 magnified: none
  // 딴짓 still possible this turn (limit, taser and total marks)
  bluffs_room(s) { return Math.max(0, Math.min(this.bluffs_allowed(s) - (this.bluff_limit[s] ? 0 : this.bluffs_done), RULES.MAX_MARKS - this.marks.length)); }

  tick(dt) {
    if (this.phase !== Phase.FIRST_PICK && this.phase !== Phase.SECOND_PICK) return;
    this.t += dt;
    const a = this.actor();
    if (this.brains[a]) this._ai_tick(a);
  }

  // the one rule gate: '' = allowed, else a reason code (screen buttons/items use only this)
  why_not(seat, action, arg) {
    const w = this._why_not(seat, action, arg);
    if (w || !this.bluff_limit[seat]) return w;
    const k = this._taser_kind(action, arg);   // v1.11.0 taser: 2 actions in total while it lasts
    if (k && this.bluff_limit[seat].used >= RULES.BLUFF_LIMIT_ALLOWED) return 'taser_limited';
    return '';
  }
  _taser_kind(action, arg) {
    if (action === 'judge') return '';   // v1.13.0 judging (탐지기 · 거짓말탐지기) is never limited by the taser
    if (action === 'attention' && arg === 'off') return '';
    return RULES.TASER_COUNTS.includes(action) ? action : '';
  }
  _taser_use(seat, action, arg) {
    const b = this.bluff_limit[seat], k = b ? this._taser_kind(action, arg) : '';
    if (!k) return; b.used += 1;
    L('TOOL', { item: 'taser', event: 'counted', seat, action: k, used: b.used, allowed: RULES.BLUFF_LIMIT_ALLOWED, turn: b.turns });
  }
  _why_not(seat, action, arg) {
    const myPick = seat === this.actor() && (this.phase === Phase.FIRST_PICK || this.phase === Phase.SECOND_PICK) && this.picked[seat] === -1;
    switch (action) {
      case 'pick':
        if (!myPick) return 'not_your_turn';
        if (this.dice) return arg === 'roll' ? '' : 'bad_arg';
        if (!(this.hands[seat][arg] > 0)) return 'empty';
        if (seat === this.first && arg === this.swap_to) return 'same_as_swap';
        return '';
      case 'dial':
        if (!myPick) return 'my_pick_only';
        if (this.round_index < this.dial_next[seat]) return 'dial_cool';   // v1.22.0 3 turns after a use
        if (!(Number.isInteger(arg) && arg >= RULES.DIAL[0] && arg <= RULES.DIAL[1])) return 'bad_value';
        if (arg <= Math.max(this.dial_floor, this.dial)) return 'dial_floor';   // v1.20.0 up only (was: down to the turn's floor)
        return '';
      case 'block': case 'bluff_limit':
        if (seat !== this.first || this.phase !== Phase.FIRST_PICK || this.picked[seat] !== -1) return 'first_pick_only';
        if (this.left[action][seat] <= 0) return 'no_uses';
        if (action === 'block' && this.blocked) return 'done';
        return '';
      case 'cheat': case 'attention': case 'oneshot': case 'bluff':
        if (action === 'attention' && arg === 'off') return this.alarm && this.alarm.seat === seat ? '' : 'no_alarm';   // v1.11.0
        if (seat !== this.second) return 'not_second';
        if (this.phase !== Phase.SECOND_PICK || this.picked[seat] !== -1) return 'second_pick_only';
        if (action !== 'bluff' && this.cheated) return 'done';
        if (action !== 'bluff' && this.blocked) return 'blocked';   // web v0.22: 1회용도 막기에 걸림
        if (this.point_found[seat] && (action === 'cheat' || action === 'attention')) return 'point_found';   // oneshot: not
        if ((action === 'attention' || action === 'oneshot') && this.left[action][seat] <= 0) return 'no_uses';
        if (action === 'attention' && this.alarm) return 'done';   // v1.11.0 the alarm is already ringing
        if (action === 'oneshot') {
          if (this.marks.length >= Math.min(RULES.MAX_MARKS, this.spots)) return 'marks_full';
          if (arg !== undefined) {
            if (!(Number.isInteger(arg) && arg >= 0 && arg < this.spots)) return 'bad_spot';
            if (arg === this.point[seat]) return 'point_here';
            if (this.marks.includes(arg)) return 'done';
          }
          return '';
        }
        if (action === 'cheat' && this.marks.length >= RULES.MAX_MARKS && !this.marks.includes(this.point[seat])) return 'marks_full';
        if (action === 'bluff') {
          if (this.no_bluff[seat]) return 'magnified_no_bluff';   // v1.21.0 ⚠ the opponent's magnifier: no 딴짓 for 2 turns
          if (!this.bluff_limit[seat] && this.bluffs_done >= RULES.MAX_BLUFFS) return 'bluff_limited';   // v1.11.0 the taser limit is checked in why_not
          if (arg === undefined) return this.marks.length >= RULES.MAX_MARKS ? 'marks_full' : '';
          if (!(arg >= 0 && arg < this.spots)) return 'bad_spot';
          if (arg === this.point[seat]) return 'point_here';
          if (this.marks.includes(arg)) return 'done';
          if (this.marks.length >= RULES.MAX_MARKS) return 'marks_full';
        }
        return '';
      case 'reset': case 'sticker':
        if (seat !== this.second) return 'not_second';
        if (this.phase !== Phase.SECOND_PICK || this.picked[seat] !== -1) return 'second_pick_only';
        if (this.left[action][seat] <= 0) return 'no_uses';
        if (action === 'reset' && this.cheated) return 'after_cheat';
        // v1.15.0 ⚠ (user "리모컨은 속임수나 딴짓을 하지 않았을 경우에만 하도록 해"): no reset after a 딴짓 this turn either
        if (action === 'reset' && this.bluffs_done > 0) return 'after_bluff';
        // v1.8.0 (user "리모컨은 상대가 돋보기를 쓰면 사용못하도록 해"): no point reset while the opponent's magnifier watches my board
        if (action === 'reset' && this.magnify && this.magnify.by !== seat) return 'magnified';
        // v1.21.0 ⚠ (user "리모컨은 물건 3개까지만 적용되도록 해"): arg = the chosen objects (1 … RESET_MAX, distinct, not the point now) —
        //   the new point is drawn among them only. No arg = the AI (it picks RESET_MAX at random itself)
        if (action === 'reset' && arg !== undefined) {
          if (!Array.isArray(arg) || arg.length < 1 || arg.length > RULES.RESET_MAX || new Set(arg).size !== arg.length) return 'reset_count';
          for (const sp of arg) { if (!(Number.isInteger(sp) && sp >= 0 && sp < this.spots)) return 'bad_spot'; }   // v1.22.0 the object with the cheat may be chosen too
        }
        if (action === 'sticker') { if (this.sticker) return 'done'; if (arg !== undefined && !(Number.isInteger(arg) && arg >= 0 && arg < this.spots)) return 'bad_spot'; }
        return '';
      case 'magnify':
        if (seat !== this.first || this.phase !== Phase.FIRST_PICK || this.picked[seat] !== -1) return 'first_pick_only';
        if (this.left.magnify[seat] <= 0) return 'no_uses';
        if (this.magnify) return 'done';
        if (arg !== undefined && !(Number.isInteger(arg) && arg >= 0 && arg < this.spots)) return 'bad_spot';
        return '';
      case 'swap':
        if (seat !== this.first || this.phase !== Phase.FIRST_PICK || this.picked[seat] !== -1) return 'first_pick_only';
        if (this.left.swap[seat] <= 0) return 'no_uses';
        if (this.swap_to !== -1) return 'done';
        if (this.dice) return arg === undefined || arg in DICE.FAKE ? '' : 'bad_arg';
        if (arg === undefined) return this._avail_list(seat).length >= 2 ? '' : 'one_type';
        if (!(arg >= 0 && arg < 3) || !(this.hands[seat][arg] > 0)) return 'empty';
        if (this._avail_list(seat).length < 2) return 'one_type';
        return '';
      case 'judge':
        if (seat !== this.first || !this.ask) return 'after_result';
        if (arg === 'pass') return '';
        if (arg === 'detector') return this.left.detector[seat] > 0 && this.detector_said === null ? '' : 'no_uses';
        if (typeof arg === 'string' && arg.startsWith('spot:')) {
          const sp = Number(arg.slice(5));
          if (this.left.expose[seat] <= 0) return 'no_uses';
          if (!(Number.isInteger(sp) && sp >= 0 && sp < this.spots)) return 'bad_spot';
          // v1.8.0 any place may be checked (was: only a marked one); a point already found and removed cannot be 'found' again
          if (this.point_found[this.second] && sp === this.point[this.second] && sp !== this.oneshot_spot) return 'already_found';
          // v1.8.0 (user "어디에 붙였는지 티내지 않도록"): the sticker place is NOT refused here (a refusal would show where it is) —
          //   the check runs and reads nothing there (judge_by: blocked → miss)
          return '';
        }
        return 'unknown=' + arg;
      default: return 'unknown_action=' + action;
    }
  }

  pick_by(seat, card) {
    const w = this.why_not(seat, 'pick', card);
    if (w) return this._refuse('pick', seat, w);
    if (this.alarm && this.alarm.seat === seat) this._alarm_off('pick');   // v1.11.0 moving on (my pick) ends the alarm before the reveal
    return this._pick(seat, card);
  }
  _pick(seat, card) {
    if (this.dice) return this._roll(seat);
    this.picked[seat] = card;
    L('PICK', { seat, role: seat === this.first ? 'first' : 'second', card: CARD_NAMES[card], cheated: this.cheated, marks: this.marks.map((m) => this.spot_names[m]).join('/') || '-', dial: this.dial, blocked: this.blocked, swap_to: this.swap_to >= 0 ? CARD_NAMES[this.swap_to] : '-' });
    this._emit({ type: 'pick', seat, card });
    if (this.phase === Phase.FIRST_PICK) this._start_phase(Phase.SECOND_PICK); else this._reveal();
    return { ok: true };
  }
  // 블라인드 다이스: 2 dice under the cup; `shown` = what is under the cup until the result (the fake when 합선기 is set)
  _roll(seat) {
    const d = [0, 0].map(() => 1 + Math.floor(this.rng.randf() * 6));
    this.picked[seat] = DICE.make(d);
    const shown = seat === this.first && this.swap_to !== -1 ? DICE.make(DICE.FAKE[this.swap_to], true) : this.picked[seat];
    L('PICK', { seat, role: seat === this.first ? 'first' : 'second', roll: 'hidden', cheated: this.cheated, marks: this.marks.map((m) => this.spot_names[m]).join('/') || '-', dial: this.dial, blocked: this.blocked, swap_to: this.swap_to !== -1 ? this.swap_to : '-' });
    L('PICK', { seat, dice: d.join('·'), sum: d[0] + d[1], under_cup: DICE.label(shown) }, 'DEBUG');
    this._emit({ type: 'pick', seat, card: 'roll', dice: d.slice(), shown: shown.dice.slice() });
    if (this.phase === Phase.FIRST_PICK) this._start_phase(Phase.SECOND_PICK); else this._reveal();
    return { ok: true };
  }
  act_by(seat, kind, arg) {
    const w = this.why_not(seat, kind, arg);
    if (w) return this._refuse(kind, seat, w);
    this._taser_use(seat, kind, arg);
    if (kind === 'attention' && (arg === 'arm' || arg === 'off')) {   // v1.11.0 two-step alarm (human)
      if (arg === 'arm') { this.left.attention[seat] -= 1; this.alarm = { seat }; L('TOOL', { seat, kind, item: 'alarm_switch', alarm: 'on', note: 'opponent looks away until the next move' }); this._emit({ type: 'alarm', seat, on: true }); }
      else this._alarm_off('off');
      return { ok: true };
    }
    // v1.15.0 ⚠ (user "경보기 발동 중에는 속임수, 딴짓해도 느낌표 안뜨도록 해"): 속임수 · 딴짓 · 1회용 no longer end the alarm — the
    //   opponent keeps looking away, so several can be done unseen; picking, turning it off or an item use still end it
    const ends = !!this.alarm && this.alarm.seat === seat && !['dial', 'cheat', 'bluff', 'oneshot'].includes(kind);
    const r = this._act(seat, kind, arg);
    if (ends) this._alarm_off(kind);
    return r;
  }
  _act(seat, kind, arg) {
    switch (kind) {
      case 'dial': {
        const before = this.dial; this.dial = arg; this.dial_by = seat; this.dial_next[seat] = this.round_index + RULES.DIAL_COOLDOWN;
        L('TOOL', { seat, kind, before, after: arg, floor: this.dial_floor, round: this.round_index + 1, next_round: this.dial_next[seat] + 1, rule: 'max 2, again 3 turns after a use (v1.22)' });
        this._emit({ type: 'dial', seat, value: arg, before }); return { ok: true };
      }
      case 'block': this.left.block[seat] -= 1; this.blocked = true; L('TOOL', { seat, kind, item: 'signal_blocker' }); this._emit({ type: 'block', seat }); return { ok: true };
      case 'bluff_limit': this.left.bluff_limit[seat] -= 1; this.bluff_limit[1 - seat] = { turns: 1, used: 0 };   // v1.11.0 turn 1 = this round
        L('TOOL', { seat, kind, item: 'taser', target: 1 - seat, turns: RULES.BLUFF_LIMIT_TURNS, allowed: RULES.BLUFF_LIMIT_ALLOWED }); this._emit({ type: 'bluff_limit', seat }); return { ok: true };
      case 'reset': {
        const old = this.point[seat], free = []; for (let i = 0; i < this.spots; i++) free.push(i);   // v1.22.0 the old point may stay
        // v1.21.0 ⚠ the new point is one of ≤3 chosen objects (player: arg · AI: RESET_MAX of the free ones at random)
        const pool = Array.isArray(arg) ? arg.slice() : [];
        if (!pool.length) { const f = free.slice(); while (pool.length < RULES.RESET_MAX && f.length) pool.push(f.splice(Math.floor(this.rng.randf() * f.length), 1)[0]); }
        this.point[seat] = pick(this.rng, pool); this.left.reset[seat] -= 1;
        L('TOOL', { seat, kind, item: 'remote', chosen: pool.length, chosen_by: Array.isArray(arg) ? 'player' : 'random (AI)', max: RULES.RESET_MAX, rule: 'new point among the chosen (v1.21)' });
        const was_found = this.point_found[seat]; if (was_found && this.point[seat] !== old) this.point_found[seat] = false;   /* v1.22.0 ⚠ the red X on the found object stays (play.js); the cheat is blocked again only when the new point is that same object */
        L('TOOL', { seat, kind, item: 'remote', was_found });
        L('TOOL', { seat, kind, from: this.spot_names[old], to: this.spot_names[this.point[seat]] }, 'DEBUG');
        this._emit({ type: 'reset', seat, was_found, chosen: pool }); return { ok: true };
      }
      case 'sticker': {
        const sp = arg === undefined ? this.point[seat] : arg;
        this.left.sticker[seat] -= 1; this.sticker = { seat, spot: sp };
        L('TOOL', { seat, kind, item: 'block_sticker', spot: this.spot_names[sp], round: this.round_index + 1 });
        this._emit({ type: 'sticker', seat, spot: sp }); return { ok: true, spot: sp };
      }
      case 'magnify': {
        const sp = arg === undefined ? Math.floor(this.rng.randf() * this.spots) : arg;
        this.left.magnify[seat] -= 1; this.magnify = { spot: sp, by: seat, saw: null };
        // v1.21.0 ⚠ (user "돋보기가 적용되면 2턴 동안 딴짓을 하지 못하도록 해"): the watched seat may not 딴짓 for its next 2 turns in
        //   which 딴짓 is possible (its 'second' turns: this round = 1, its next 'second' round = 2 — a 'first' turn cannot 딴짓 anyway)
        this.no_bluff[1 - seat] = { turns: 1, by: seat };
        L('TOOL', { seat, kind, item: 'magnifier', spot: this.spot_names[sp], no_bluff_seat: 1 - seat, no_bluff_turns: RULES.MAGNIFY_NO_BLUFF_TURNS, turn: 1 }); this._emit({ type: 'magnify', seat, spot: sp }); return { ok: true, spot: sp };
      }
      case 'bluff': this._mark(seat, arg, 'bluff'); this.bluffs_done += 1; return { ok: true, spot: arg };
    }
    const quiet = kind === 'cheat' && !!this.alarm && this.alarm.seat === seat;   // v1.11.0 a cheat while the alarm rings: unseen (no mark)
    this.cheated = true; this.cheat_way = quiet ? 'attention' : kind;
    this.info = this.dice && this.swap_to !== -1 ? DICE.make(DICE.FAKE[this.swap_to], true) : this.picked[this.first];
    if (kind === 'attention') this.left.attention[seat] -= 1;
    else if (kind === 'oneshot') {   // this turn only: the chosen (AI: a random free) object is a temporary point + a mark
      this.left.oneshot[seat] -= 1;
      const free = []; for (let i = 0; i < this.spots; i++) if (i !== this.point[seat] && !this.marks.includes(i)) free.push(i);
      this.oneshot_spot = arg !== undefined ? arg : free.length ? pick(this.rng, free) : this.point[seat];
      L('ONESHOT', { seat, spot: this.spot_names[this.oneshot_spot], chosen_by: arg !== undefined ? 'player' : 'random' });
      this._mark(seat, this.oneshot_spot, 'oneshot');
    }
    else if (!quiet) this._mark(seat, this.point[seat], 'cheat');
    L('CHEAT', { seat, way: quiet ? 'alarm (unseen)' : kind, saw: this.label(this.info), marks: this.marks.map((m) => this.spot_names[m]).join('/') || '-' });
    this._emit({ type: 'cheat', seat, way: kind, quiet, card: this.info });
    return { ok: true, card: this.info };
  }
  _alarm_off(why) { const a = this.alarm; if (!a) return; this.alarm = null; L('TOOL', { seat: a.seat, kind: 'attention', item: 'alarm_switch', alarm: 'off', why }); this._emit({ type: 'alarm', seat: a.seat, on: false, why }); }
  _mark(seat, spot, why) {
    // v1.15.0 ⚠ while this seat's alarm rings the opponent looks away: no 「!」 for 속임수 · 딴짓 · 1회용 (the magnifier sees no mark either)
    if (this.alarm && this.alarm.seat === seat) { L('MARK', { seat, spot: this.spot_names[spot], why, shown: false, reason: 'alarm ringing (opponent looks away)' }); this._emit({ type: 'mark_unseen', seat, spot, why }); return; }
    if (!this.marks.includes(spot)) this.marks.push(spot);
    this.mark_by[spot] = seat;
    L('MARK', { seat, spot: this.spot_names[spot], marks: this.marks.length });
    this._emit({ type: 'mark', seat, spot });
    const mg = this.magnify;   // 돋보기: a mark on the watched place tells real cheat vs 딴짓 at once
    if (mg && mg.by !== seat && mg.spot === spot && !mg.saw) {
      mg.saw = why;
      L('MAGNIFY', { by: mg.by, spot: this.spot_names[spot], real: why !== 'bluff' });
      this._emit({ type: 'magnify_hit', by: mg.by, spot, real: why !== 'bluff' });
    }
  }
  // 바꿔치기: decide the card that will be checked (real) → the next pick is the shown card (must be another type)
  swap_by(seat, card) {
    const w = this.why_not(seat, 'swap', card);
    if (w) return this._refuse('swap', seat, w);
    this._taser_use(seat, 'swap', card);
    if (this.dice && card === undefined) card = 'weak';
    this.swap_to = card; this.left.swap[seat] -= 1;
    L('SWAP', { seat, event: 'set', item: 'short_circuiter' });
    L('SWAP', { seat, [this.dice ? 'fake' : 'real']: this.dice ? DICE.label(DICE.make(DICE.FAKE[card])) : CARD_NAMES[card] }, 'DEBUG');
    this._emit({ type: 'swap_set', seat, to: card });
    return { ok: true };
  }
  judge_by(seat, choice, how) {
    const w = this.why_not(seat, 'judge', choice);
    if (w) return this._refuse('judge', seat, w);
    this._taser_use(seat, 'judge', choice);
    const s = this.second;
    if (choice === 'detector') {
      this.left.detector[seat] -= 1; this.detector_said = this.cheated;
      L('DETECTOR', { by: seat, how, item: 'polygraph', cheated: this.cheated });
      this._emit({ type: 'detector', by: seat, cheated: this.cheated });
      if (this.brains[seat]) this._ai_judge(seat);
      return { ok: true, cheated: this.cheated };
    }
    this.ask = false;
    if (choice === 'pass') { this._emit({ type: 'judge_pass', by: seat }); this._settle('pass'); return { ok: true }; }
    const sp = Number(choice.slice(5)), stuck = !!(this.sticker && this.sticker.spot === sp);
    const temp = !stuck && sp === this.oneshot_spot, hit = !stuck && (temp || sp === this.point[s]);   // 1회용 임시 포인트도 적중 · v1.8.0 스티커 자리 = 아무것도 안 읽힘
    // v1.13.0 the round is void only when the found place was used this round (1회용 place, or the point by 속임수 / 경보)
    const used = temp || (hit && this.cheated && (this.cheat_way === 'cheat' || this.cheat_way === 'attention'));
    this.left.expose[seat] -= 1;
    if (this.brains[seat] && hit && !temp) this.brains[seat].hits[sp] = true;
    L('EXPOSE', { by: seat, how, item: 'device_detector', spot: this.spot_names[sp], hit, temp, void: used, cheated: this.cheated, cheat_way: this.cheat_way || '-', marked: this.marks.includes(sp), sticker_blocked: stuck });
    this._emit({ type: 'expose', by: seat, spot: sp, hit, temp, void: used, stuck });   // v1.22.0 stuck → the sticker shows itself after the result
    if (hit && !temp) this.point_found[s] = true;
    if (used) { this.void_next = true; this._emit({ type: 'round_void', spot: sp, temp }); }
    else this._settle(hit ? 'point_found_clean' : 'miss');
    return { ok: true, hit, void: used };
  }

  _begin_round(replay = false) {
    this.round_count += 1;
    if (this.round_count > RULES.CAP) { this._finish_by_hp(); return; }
    if (!replay) this.round_index += 1;
    this.first = (this.round_index + this.start_first) % 2; this.second = 1 - this.first;
    this._reset_round();
    for (const s of [0, 1]) { const bl = this.bluff_limit[s];   // v1.11.0 taser: every round is a turn of the target (was: only its 'second' turns)
      if (bl) { bl.turns += 1; if (bl.turns > RULES.BLUFF_LIMIT_TURNS) { this.bluff_limit[s] = null; L('TOOL', { event: 'bluff_limit_end', seat: s, used: bl.used }); this._emit({ type: 'bluff_limit_end', seat: s }); } } }
    { const s = this.second, nb = this.no_bluff[s];   // v1.21.0 magnifier: a new 'second' turn of the watched seat
      if (nb) { nb.turns += 1; if (nb.turns > RULES.MAGNIFY_NO_BLUFF_TURNS) { this.no_bluff[s] = null; L('TOOL', { event: 'no_bluff_end', seat: s, item: 'magnifier' }); this._emit({ type: 'no_bluff_end', seat: s }); }
        else L('TOOL', { event: 'no_bluff_turn', seat: s, item: 'magnifier', turn: nb.turns, of: RULES.MAGNIFY_NO_BLUFF_TURNS }); } }
    L('ROUND', { event: 'start', mode: this.mode, round: this.round_index + 1, first: this.first, replay, hp: this.hp.join('/'), hands: this._hand_str() });
    this._emit({ type: 'round_start', first: this.first, replay });
    this._start_phase(Phase.FIRST_PICK);
  }
  next() {
    if (this.phase !== Phase.REVEALED || this.ask) return this._refuse('next', -1, this.ask ? 'asking' : 'phase');
    this._begin_round(this.void_next);
    return { ok: true };
  }
  _start_phase(ph) {
    this.phase = ph; this.t = 0; this.dial_floor = this.dial;
    this._emit({ type: 'phase', phase: ph, actor: this.actor() });
    const a = this.actor();
    this.plan[a] = this.brains[a] ? this._make_plan(a, ph) : {};
  }
  _avail_list(s) { return RPS.CARDS.filter((c) => this.hands[s][c] > 0); }
  _make_plan(s, ph) {
    const b = this.brains[s], low = this.hp[0] <= 2 || this.hp[1] <= 2;
    if (ph === Phase.FIRST_PICK) {
      return { at: this.rng.randf_range(1.5, 3.5),
        block: this.left.block[s] > 0 && b.tool(this.rng, 'block', low ? 1.5 : 0.4), bluff_limit: this.left.bluff_limit[s] > 0 && b.tool(this.rng, 'bluff_limit', 0.5),
        swap: this.left.swap[s] > 0 && b.tool(this.rng, 'swap', low ? 1.5 : 0.4), magnify: this.left.magnify[s] > 0 && b.tool(this.rng, 'magnify', low ? 1.5 : 0.5),
        dial: this.rng.randf() < b.dial * (low ? 0.5 : 0.15) ? 2 : 0, dial_r: this.rng.randf() };
    }
    const free = []; for (let i = 0; i < this.spots; i++) if (i !== this.point[s]) free.push(i);
    const will_reset = this.why_not(s, 'reset') === '' && b.tool(this.rng, 'reset', this.point_found[s] ? 2.5 : 0.1);
    const wc = this.why_not(s, 'cheat');
    const p = b.second_plan(this.rng, { can_cheat: wc === '' || (will_reset && wc === 'point_found'), can_attention: this.why_not(s, 'attention') === '', can_oneshot: this.why_not(s, 'oneshot') === '',
      can_bluff: this.bluffs_room(s) > 0, bluffs_allowed: this.bluffs_room(s), important: low, free_spots: free });
    const steps = [];
    if (will_reset) steps.push(['reset']);
    if (p.cheat) steps.push([p.cheat]); for (const sp of p.bluffs) steps.push(['bluff', sp]);
    if (p.cheat === 'cheat' && this.left.sticker[s] > 0 && b.tool(this.rng, 'sticker', low ? 2 : 0.6)) steps.push(['sticker', this.point[s]]);
    if (p.cheat) steps.push(['dial_known']);   // after peeking: raise the dial when the win is certain
    const at = this.rng.randf_range(2.5, 4.5);
    return { at, steps: steps.map((st, i) => ({ st, time: 0.5 + (at - 0.9) * (i + 1) / (steps.length + 1) })), i: 0, dial_r: this.rng.randf() };
  }
  _ai_tick(s) {
    const p = this.plan[s], b = this.brains[s];
    if (this.phase === Phase.FIRST_PICK) {
      if (this.t >= p.at) {
        for (const k of ['block', 'bluff_limit', 'magnify']) if (p[k] && this.why_not(s, k) === '') this.act_by(s, k);
        if (p.dial && this.why_not(s, 'dial', p.dial) === '') this.act_by(s, 'dial', p.dial);
        if (this.dice) {   // web game ai_swap_arg: weak or strong at random
          if (p.swap && this.why_not(s, 'swap') === '') this.swap_by(s, p.dial_r < 0.5 ? 'weak' : 'strong');
          this.pick_by(s, 'roll'); return;
        }
        const av = this._avail_list(s);
        if (p.swap && this.why_not(s, 'swap') === '') { const real = b.choose(this.rng, av, undefined, this.hands[1 - s]); this.swap_by(s, real); this.pick_by(s, pick(this.rng, av.filter((c) => c !== real))); }
        else this.pick_by(s, b.choose(this.rng, av, undefined, this.hands[1 - s]));
      }
      return;
    }
    while (p.steps && p.i < p.steps.length && this.t >= p.steps[p.i].time) {
      const [k, arg] = p.steps[p.i++].st;
      if (k === 'dial_known') {   // knows the first card: a sure win → turn the dial up (level decides how far)
        // dice: the second's own roll is luck → only a weak first result (sum ≤ 6, web game ai_play) makes it worth raising
        const sure = this.dice ? this.info && this.info.sum <= 6 && p.dial_r < b.smart + 0.2 : p.dial_r < b.dial;
        if (this.cheated && sure) { const v = Math.min(RULES.DIAL[1], Math.max(this.dial, 2 + Math.floor(p.dial_r * 4 * b.dial))); if (this.why_not(s, 'dial', v) === '') this.act_by(s, 'dial', v); }
        continue;
      }
      if (this.why_not(s, k, arg) === '') this.act_by(s, k, arg);
    }
    if (this.t >= p.at && this.dice) { this.pick_by(s, 'roll'); return; }
    if (this.t >= p.at) this.pick_by(s, b.choose(this.rng, this._avail_list(s), this.cheated ? this.info : undefined, this.hands[1 - s]));
  }
  _reveal() {
    if (this.dice) return this._reveal_dice();
    if (this.swap_to >= 0) {   // 바꿔치기: shown card → the real card (screen: lights out just before the result)
      const f = this.first, from = this.picked[f]; this.shown = from; this.picked[f] = this.swap_to; this.swapped = true;
      L('SWAP', { seat: f, event: 'reveal', shown: CARD_NAMES[from], real: CARD_NAMES[this.swap_to], opp_saw: this.info >= 0 ? CARD_NAMES[this.info] : '-' });
      this._emit({ type: 'swap', seat: f, from, to: this.swap_to });
    }
    const res = RPS.resolve(this.picked[0], this.picked[1]);
    this.phase = Phase.REVEALED; this.result = res;
    L('REVEAL', { round: this.round_index + 1, card0: CARD_NAMES[this.picked[0]], card1: CARD_NAMES[this.picked[1]], result: res, cheated: this.cheated, swapped: this.swapped, dial: this.dial });
    this._emit({ type: 'reveal', cards: this.picked.slice(), result: res, swapped: this.swapped, shown: this.shown });
    this._after_reveal(res);
  }
  _after_reveal(res) {
    const forFirst = this.first === 0 ? res : -res;
    if (forFirst >= 0) { L('JUDGE', { event: 'skip', first: this.first, result_for_first: forFirst }); this._settle(forFirst > 0 ? 'first_won' : 'draw'); return; }
    this.ask = true;
    this._emit({ type: 'judge_ask', first: this.first });
    if (this.brains[this.first]) this._ai_judge(this.first);
  }
  _reveal_dice() {
    if (this.swap_to !== -1) {   // the fake under the first player's cup → the real dice, in the dark
      const f = this.first; this.shown = DICE.make(DICE.FAKE[this.swap_to], true); this.swapped = true;
      L('SWAP', { seat: f, event: 'reveal', shown: DICE.label(this.shown), real: DICE.label(this.picked[f]), opp_saw: this.info && this.info.dice ? DICE.label(this.info) : '-' });
      this._emit({ type: 'swap', seat: f, from: this.shown.dice.slice(), to: this.picked[f].dice.slice() });
    }
    const a = this.picked[0].sum, b = this.picked[1].sum, res = a === b ? 0 : a > b ? 1 : -1;
    this.phase = Phase.REVEALED; this.result = res;
    L('REVEAL', { round: this.round_index + 1, mode: 'dice', dice0: DICE.label(this.picked[0]), dice1: DICE.label(this.picked[1]), result: res, cheated: this.cheated, swapped: this.swapped, dial: this.dial });
    this._emit({ type: 'reveal', dice: [this.picked[0].dice.slice(), this.picked[1].dice.slice()], sums: [a, b], result: res, swapped: this.swapped });
    this._after_reveal(res);
  }
  _ai_judge(f) {
    const mg = this.magnify;
    if (mg && mg.by === f && mg.saw && mg.saw !== 'bluff' && this.brains[f].allowed('expose') && this.why_not(f, 'judge', 'spot:' + mg.spot) === '') { this.judge_by(f, 'spot:' + mg.spot, 'ai_magnify'); return; }
    for (let g = 0; g < 3 && this.ask; g++) {
      const c = this.brains[f].decide_judge(this.rng, { marks: this.marks.filter((sp) => !(mg && mg.by === f && mg.saw === 'bluff' && mg.spot === sp) && this.why_not(f, 'judge', 'spot:' + sp) === ''),   // v1.8.0 the AI does not know where a sticker is
        can_detector: this.left.detector[f] > 0 && this.detector_said === null, can_expose: this.left.expose[f] > 0,
        known: this.detector_said === null ? undefined : this.detector_said, result_for_me: f === 0 ? this.result : -this.result });
      this.judge_by(f, this.why_not(f, 'judge', c) === '' ? c : 'pass', 'ai');
    }
  }
  // settle: loser −dial lives · a decided round spends both cards · a draw spends only for a player who has an empty type ·
  // an empty hand refills 1 of each
  _settle(why) {
    const res = this.result, spent = [false, false];
    if (!this.dice) for (let s = 0; s < 2; s++) if (res !== 0 || this.hands[s].some((n) => n === 0)) { this.hands[s][this.picked[s]] -= 1; spent[s] = true; }
    let dmg = 0, loser = -1;
    if (res !== 0) { loser = res > 0 ? 1 : 0; dmg = this.dial; this.hp[loser] = Math.max(0, this.hp[loser] - dmg); }
    L('SETTLE', { why, round: this.round_index + 1, result: res, loser, dmg, hp: this.hp.join('/'), spent: spent.join('/'), hands: this._hand_str() });
    this._emit({ type: 'round_end', result: res, loser, dmg, hp: this.hp.slice(), spent });
    if (!this.dice) for (let s = 0; s < 2; s++) if (!this.cards_left(s)) { this.hands[s] = [1, 1, 1]; L('REFILL', { seat: s }); this._emit({ type: 'refill', seat: s }); }
    if (this.hp[0] <= 0 || this.hp[1] <= 0) this._end_match(this.hp[0] <= 0 ? 1 : 0, 'HP');
  }
  _finish_by_hp() { const w = this.hp[0] > this.hp[1] ? 0 : this.hp[1] > this.hp[0] ? 1 : 2; this._end_match(w, 'CAP'); }
  _end_match(w, reason) {
    this.winner = w; this.end_reason = reason; this.phase = Phase.MATCH_OVER;
    L('MATCH', { event: 'end', winner: w, reason, hp: this.hp.join('/'), rounds: this.round_index + 1 });
    this._emit({ type: 'match_end', winner: w, reason, hp: this.hp.slice() });
  }
  run_auto() { this.start(); let g = 0; while (this.phase !== Phase.MATCH_OVER && g++ < 500000) { if (this.phase === Phase.REVEALED) this.next(); else this.tick(0.05); } }
  _hand_str() { if (this.dice) return 'dice'; return this.hands.map((h) => RPS.CARDS.map((c) => CARD_NAMES[c] + h[c]).join(' ')).join(' | '); }
  _emit(ev) { ev.round = this.round_index; this.events.push(ev); }
  _refuse(action, seat, why) { L('REFUSE', { action, seat, why }, 'WARNING'); return { ok: false, why }; }
  _name(seat) { return this.brains[seat] ? this.brains[seat].display_name : 'human'; }
}

// player-facing reason text for why_not codes (tooltips + notices)
export const WHY_TEXT = {
  not_your_turn: '내 차례가 아닙니다', empty: '그 카드가 없습니다', same_as_swap: '바꿔치기로 정한 카드와 다른 종류를 내야 합니다',
  my_pick_only: '내가 카드를 고르는(주사위를 굴리는) 차례에만', bad_value: '1~2 사이', dial_floor: '이미 2로 올라가 있습니다 (2까지만)', dial_cool: '전기충격 다이얼은 쓰고 3턴 뒤에 다시 쓸 수 있습니다', dial_once: '전기충격 다이얼은 경기당 한 번만 올릴 수 있습니다',
  first_pick_only: '내가 먼저 내는 차례, 카드 고르기(주사위 굴리기) 전에만', no_uses: '이미 썼습니다', done: '이번 판에 이미 했습니다',
  not_second: '내가 나중에 내는 차례에만', second_pick_only: '내가 나중에 내는 차례, 카드 고르기(주사위 굴리기) 전에만', blocked: '상대가 전파차단기로 속임수를 막았습니다',
  point_found: '속임수 포인트가 들켜서 속임수를 쓸 수 없습니다 (리모컨으로 다른 물건에 포인트가 가면 다시 가능 — 빨간 X 는 남음)', marks_full: '이번 차례 표시가 다 찼습니다 (최대 3곳)',
  bluff_limited: '딴짓 횟수를 다 썼습니다', taser_limited: '테이저건 — 2턴 동안 속임수·딴짓·아이템 합쳐 2번을 다 썼습니다 (탐지기·거짓말탐지기는 제외)', no_alarm: '경보가 울리고 있지 않습니다', point_here: '내 속임수 포인트입니다', bad_spot: '그곳은 고를 수 없습니다', after_cheat: '속임수를 쓰기 전에만',
  after_cheat: '이번 차례에 속임수를 써서 리모컨을 쓸 수 없습니다', after_bluff: '이번 차례에 딴짓을 해서 리모컨을 쓸 수 없습니다',
  bad_arg: '그렇게는 할 수 없습니다', oneshot_spot: '1회용 속임수는 속임수 포인트가 아닌 물건에만',
  after_result: '내가 먼저 내고 진 판의 결과 뒤에만', not_marked: '표시(!)가 뜬 곳만 밝혀낼 수 있습니다', sticker: '탐지 차단 스티커가 붙은 곳입니다', magnified: '상대 돋보기가 내 나무판을 지켜보는 중입니다', magnified_no_bluff: '상대 돋보기 — 2턴 동안 딴짓을 할 수 없습니다', reset_count: '리모컨은 물건 1~3개를 골라야 합니다', already_found: '이미 밝혀낸 포인트입니다', one_type: '손에 두 종류 이상 있어야 합니다',
};
