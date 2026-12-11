// VERSION: v1.29.0 — 2026-12-11 — ⚠ 합선기 = asked after both picks, before the result (Phase.SWAP, the 선공 only), 1 use ·
//   ⚠ items per turn (cfg.items_per_turn, default 1, 0 = no limit; 합선기 · 거짓말탐지기 · 탐지기 are not counted)
// v1.28.0 — 2026-12-11 — ⚠ item uses: 경보 스위치 1 · 합선기 2 · 테이저건 1 · ⚠ 테이저건 = no items + at most 2 의심 행동
//   in the target's next turn · ⚠ 돋보기 on the cheat object: no 속임수 there either (cheat / alarm cheat / 1회용 at that object)
// v1.27.0 — 2026-12-11 — 블라인드 다이스: the AI that peeked picks a random eye above the peeked one (was always peek+1), every level
// v1.26.0 — 2026-12-11 — 중·상 AI decision layer (LEVEL_AI.v2): card by expected value + opponent habit, safe dial, 합선기 trap/defence, 탐지기 memory/belief (상), 리모컨 when my point is exposed (상); brains see only publicView(ev). 하 unchanged.
// v1.24.0 — 2026-12-11 — ⚠ 탐지기 · 거짓말탐지기 = the 선공 only (after the result, against the 후공); in my 후공 turn (속임수 possible) refused — replaces the v1.23.0 rule
// v1.23.0 — 2026-12-11 — ⚠ 탐지기 · 거짓말탐지기 refused (and the judge step skipped) in a turn where the judging seat used a 속임수 (cheat / 1회용); otherwise usable as before
// v1.22.0 — 2026-12-08 — ⚠ remote: the cheat object may be chosen, a found cheat stays found · ⚠ dial again 3 turns after a use · ⚠ 딴짓 3 per turn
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
  make(eye, fake = false) { return { dice: [eye], fake }; },
  isEye(eye) { return Number.isInteger(eye) && eye >= 1 && eye <= 6; },
  label(v) { return v?.dice ? String(v.dice[0]) : '-'; },
  winningChoice(v) { return Math.min(6, v.dice[0] + 1); },   // the smallest eye that wins (the demo scene in play.js uses it)
  // v1.27.0 (user "엿본 눈+1만 하지말고 랜덤으로 상대보다 높은 수가 나오도록"): any eye above the peeked one, at random
  //   (peek 6 → 6, a draw is the best left); r = a uniform draw in [0, 1)
  randomWinningChoice(v, r) { const lo = Math.min(6, v.dice[0] + 1); return lo + Math.min(6 - lo, Math.floor(r * (7 - lo))); },
};

export const RULES = {
  // v1.29.0 items_per_turn (user "설정에 턴 당 아이템 사용 횟수 제한 설정 넣어봐 기본은 1회로"): 0 = no limit
  CONFIG: { per_type: 3, hp: 5, ai_level: 'mid', mode: 'rps', items_per_turn: 1 },
  // v1.29.0 the items the per-turn limit counts — 합선기 (swap), 거짓말탐지기 (detector) and 탐지기 (expose) are not counted
  //   (user "거짓말 탐지기, 합선기는 아이템 횟수 제한에 걸리지 않아 … 탐지기는 횟수 제한 영향 안받는 예외야")
  TURN_LIMITED: ['attention', 'oneshot', 'block', 'bluff_limit', 'magnify', 'reset', 'sticker'],   // v1.6.0 3 of each card (user "각각 3개씩"; was 6)
  // Detection is limited per match. The bluff count resets each round.
  MAX_EXPOSE: 3,
  MAX_MARKS: 4, MAX_BLUFFS: 3, DIAL_COOLDOWN: 2, BLUFF_LIMIT_TURNS: 1,   // v1.22.0 ⚠ 딴짓 3 per turn (+ the cheat mark = 4 marks) · dial again 3 turns after a use
  BLUFF_LIMIT_ALLOWED: 2,
  MAGNIFY_NO_BLUFF_TURNS: 1, RESET_MAX: 2,
  // v1.28.0 ⚠ (user "경보기 1번, 합선기 2번, 테이저건 1번으로 수정해"): attention 2 → 1 · swap 1 → 2 · bluff_limit 2 → 1
  ITEM_USES: { expose: 3, magnify: 1, bluff_limit: 1, attention: 1, swap: 1 },   // v1.29.0 ⚠ swap 2 → 1 (user "합선기 사용 횟수는 1회로")
  // v1.28.0 ⚠ (user "테이저건은 아이템 사용금지, 의심행동 2번까지 제한으로 변경해"): in the target's next turn every item is refused
  //   ('taser_no_items') and 의심 행동 stops at BLUFF_LIMIT_ALLOWED (2, 'taser_limited'). The plain 속임수 (not an item), the dial
  //   and judging stay free. Was (v1.11.0): 속임수 · 딴짓 · item uses together at most 2.
  TASER_ITEMS: ['attention', 'oneshot', 'block', 'bluff_limit', 'swap', 'magnify', 'reset', 'sticker'],
  // v1.11.0 actions the taser limit counts (속임수 · 딴짓 · item uses); 'dial', 'pick', judge 'pass' and turning the alarm off are free
  TASER_COUNTS: ['bluff'], DIAL: [1, 2], CAP: 80,   // v1.28.0 only 의심 행동 is counted (was every 속임수 · 딴짓 · item use)
  LEVELS: { low: '하', mid: '중', high: '상' },
  // Item timing: first or second before picking, or second after the result.
  ONCE: { attention: 'second', oneshot: 'second', reset: 'second', sticker: 'second', block: 'first', bluff_limit: 'first', swap: 'before_result', magnify: 'first', detector: 'judge', expose: 'judge' },
  NAMES: { cheat: '속임수', bluff: '의심 행동', attention: '시선 끌기', oneshot: '1회용 속임수', block: '속임수 사용금지', bluff_limit: '행동 제한 (테이저건)', swap: '바꿔치기',
    expose: '밝혀내기', detector: '거짓말탐지기', dial: '전기충격 다이얼', reset: '포인트 위치 리셋', sticker: '1곳 탐지 금지', magnify: '돋보기' },
  // table item (data/table_arrangement.json prop) → skill
  ITEM_SKILL: { device_detector: 'expose', magnifier: 'magnify', polygraph: 'detector', short_circuiter: 'swap', signal_blocker: 'block',
    taser: 'bluff_limit', alarm_switch: 'attention', block_sticker: 'sticker', remote: 'reset', oneshot_device: 'oneshot' },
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
// v1.26.0 `v2` = the decision layer added for 중·상 (plan steps 2–4 in one version) (하 has none and plays exactly as before — same random draws).
//   ev        card by expected result against the opponent's public stock (softmax `temp`; 0 = always the best)
//   safeDial  as 선공 the dial goes up only when the opponent cannot peek this round
//   smartSwap 합선기 only when the opponent can peek; never together with the 전파차단기; shown card = the one whose answer
//             the real card beats (rps) · a weak fake (dice)
//   distrust  chance to suspect a peeked card while the opponent's 합선기 is unused (number = fixed, 'model' = 상 estimate)
//   memory    a place my 탐지기 missed is not checked again (until the opponent's 리모컨 moves it)
//   belief    (상) weight per opponent place from every public clue → the 탐지기 target and when to spend it
//   model     (중·상) the opponent's habit after a win / loss / draw (stay, up, down) mixed into the card estimate
//   smartReset(상) 리모컨 when my point is found or has drawn 2+ visible 「!」
// Every v2 input is public: GambleMatch passes the brain only publicView(ev) of each event (see below), the hands, lives,
// items that leave the table, and its own seat's facts. tests/ai-fairness.test.mjs checks this.
export const LEVEL_AI = {
  low:  { cheat: 0.25, bluff: 0.79, attention: 0.20, expose: 0.78, detector: 0.58, smart: 0.0, tools: 0.15, dial: 0.15, strategy: false },
  mid:  { cheat: 0.45, bluff: 0.88, attention: 0.35, expose: 0.87, detector: 0.66, smart: 0.5, tools: 0.35, dial: 0.45, strategy: false,
    v2: { ev: true, temp: 0.6, safeDial: true, smartSwap: true, distrust: 0.1, memory: true, model: true } },
  high: { cheat: 0.64, bluff: 0.92, attention: 0.88, expose: 0.84, detector: 0.76, smart: 0.9, tools: 0.6, dial: 0.7, strategy: true,
    v2: { ev: true, temp: 0.25, safeDial: true, smartSwap: true, distrust: 'model', memory: true, belief: true, model: true, smartReset: true } },
};

// v1.26.0 what a seat may learn from an event (everything else in the event is hidden from it); null = nothing
const loserOf = c => (c + 2) % 3;   // the card that c beats (RPS.beats(loserOf(c)) === c)
export function publicView(ev, seat) {
  switch (ev.type) {
    case 'round_start': return { type: ev.type, first: ev.first, replay: ev.replay };
    case 'reveal': return { type: ev.type, cards: ev.cards?.slice(), dice: ev.dice, result: ev.result, swapped: ev.swapped };
    case 'swap': return { type: ev.type, seat: ev.seat };                        // staged at the reveal, seen by both
    case 'mark': return { type: ev.type, seat: ev.seat, spot: ev.spot };         // a 「!」 — not why it was made
    case 'alarm': return { type: ev.type, seat: ev.seat, on: ev.on };
    case 'expose': return { type: ev.type, by: ev.by, spot: ev.spot, hit: ev.hit, void: ev.void };   // not `stuck`
    case 'reset': return { type: ev.type, seat: ev.seat, chosen: ev.chosen?.slice() };
    case 'sticker': return { type: ev.type, seat: ev.seat };                     // used — not where
    case 'dial': return { type: ev.type, seat: ev.seat, value: ev.value };
    case 'oneshot_use': case 'block': case 'bluff_limit': return { type: ev.type, seat: ev.seat };
    case 'magnify': return { type: ev.type, seat: ev.seat, spot: ev.spot };
    case 'round_end': return { type: ev.type, result: ev.result, loser: ev.loser, hp: ev.hp?.slice() };
    case 'detector': return ev.by === seat ? { type: ev.type, by: ev.by, cheated: ev.cheated } : null;   // the judge's own reading
    default: return null;   // pick, cheat, swap_set, mark_unseen, magnify_hit, phase, … carry hidden facts or nothing new
  }
}

export class AiBrain {
  constructor(level = 'mid') {
    this.allow = {};
    this.configure(level);
  }
  configure(level) {
    this.level = Object.hasOwn(LEVEL_AI, level) ? level : 'mid';
    Object.assign(this, LEVEL_AI[this.level]);
    this.v2 = LEVEL_AI[this.level].v2 ?? null;
    this.display_name = 'AI-' + RULES.LEVELS[this.level];
    this.activity = new Map();
    this.newMatch(1, 6);
  }
  // v1.26.0 per-match memory (public facts only)
  newMatch(seat, spots) {
    this.seat = seat; this.spots = spots;
    this.w = Array(spots).fill(1);            // belief: weight that each opponent place is its point
    this.missed = new Set();                  // memory: places my 탐지기 checked and found nothing
    this.oppSwapUsed = false;                 // the opponent's 합선기 was seen working (it is used once per match)
    this.myPointMarks = 0;                    // visible 「!」 on my own point (I know where it is)
    this.oppLast = null; this.shift = [[1, 1, 1], [1, 1, 1], [1, 1, 1]]; this.shiftN = 0;   // model: [their result +1][stay/up/down]
    this.round = { marks: [], alarm: false, oppDial: false, oppSticker: false, known: undefined };
  }
  allowed(key) { return this.allow[key] !== false; }
  observeMark(spot) {
    if (this.strategy) this.activity.set(spot, (this.activity.get(spot) ?? 0) + 1);
  }
  // v1.26.0 public events (already filtered by publicView) — legacy 하 never reads these
  observe(pv, myPoint) {
    if (!this.v2 || !pv) return;
    const me = this.seat, opp = 1 - me, r = this.round;
    switch (pv.type) {
      case 'round_start': this.round = { marks: [], alarm: false, oppDial: false, oppSticker: false, known: undefined, first: pv.first }; break;
      case 'mark':
        if (pv.seat === opp) r.marks.push(pv.spot);
        else if (pv.spot === myPoint) this.myPointMarks += 1;
        break;
      case 'alarm': if (pv.seat === opp && pv.on) r.alarm = true; break;
      case 'dial': if (pv.seat === opp && r.first === opp) r.oppDial = true; break;
      case 'sticker': if (pv.seat === opp) r.oppSticker = true; break;
      case 'detector': r.known = pv.cheated; break;
      case 'swap': if (pv.seat === opp) this.oppSwapUsed = true; break;
      case 'expose':
        if (pv.by === me) {
          if (pv.hit) { this.w = this.w.map((_, s) => (s === pv.spot ? 1 : 0)); }
          else { this.missed.add(pv.spot); this.w[pv.spot] *= r.oppSticker ? 0.3 : 0; }
        } else if (pv.by === opp && pv.hit) this.myPointMarks = 0;
        break;
      case 'reset':
        if (pv.seat === opp && pv.chosen?.length) {   // the point, if it was among the chosen, is redrawn among them
          const pool = pv.chosen, mass = pool.reduce((s, x) => s + this.w[x], 0) / pool.length;
          for (const s of pool) { this.w[s] = Math.max(mass, 0.05); this.missed.delete(s); }
        } else if (pv.seat === me) this.myPointMarks = 0;
        break;
      case 'reveal':
        if (pv.cards && this.v2.model) {
          const card = pv.cards[opp], res = opp === 0 ? pv.result : -pv.result;
          if (this.oppLast) {
            const d = card === this.oppLast.card ? 0 : card === RPS.beats(this.oppLast.card) ? 1 : 2;
            this.shift[this.oppLast.res + 1][d] += 1; this.shiftN += 1;
          }
          this.oppLast = { card, res };
        }
        break;
      case 'round_end':
        if (this.v2.belief && r.first === me && r.marks.length) {   // the opponent was 후공: fold this round's 「!」 into the belief
          const f = r.known === false ? 0 : r.alarm ? 0.3 : 1.5;
          for (const s of new Set(r.marks)) this.w[s] *= f;
        }
        break;
    }
  }
  rankTarget(rng, candidates) {
    if (candidates.length === 0) return undefined;
    let best = candidates[0], bestScore = -Infinity;
    for (const spot of candidates) {
      const score = rng.randf() + 0.35 * Math.min(4, this.activity.get(spot) ?? 0);
      if (score > bestScore) { best = spot; bestScore = score; }
    }
    return best;
  }
  // The stock display exposes RPS card counts. A known card comes from a successful peek.
  choose(rng, avail, known, publicStock) {
    const r1 = rng.randf(), r2 = rng.randf();
    if (known !== undefined && known >= 0) {
      const win = RPS.beats(known);
      if (avail.includes(win)) return win;
      if (avail.includes(known)) return known;
    }
    if (r1 < this.smart && publicStock && Math.max(...publicStock) - Math.min(...publicStock) >= 2) {
      const win = RPS.beats(publicStock.indexOf(Math.max(...publicStock)));
      if (avail.includes(win)) return win;
    }
    return avail[Math.min(avail.length - 1, Math.floor(r2 * avail.length))];
  }
  // v1.26.0 the opponent's next card, from public facts: stock share (× habit for 상)
  predict(stock) {
    const total = stock[0] + stock[1] + stock[2];
    let p = stock.map(n => (total ? n / total : 1 / 3));
    if (this.v2?.model && this.oppLast && this.shiftN >= 3) {
      const row = this.shift[this.oppLast.res + 1], sum = row[0] + row[1] + row[2], k = Math.min(1, this.shiftN / 8);
      const last = this.oppLast.card, habit = [0, 0, 0];
      habit[last] = row[0] / sum; habit[RPS.beats(last)] = row[1] / sum; habit[loserOf(last)] = row[2] / sum;
      p = p.map((x, c) => x * Math.pow(3 * habit[c], k));
      const z = p.reduce((a, b) => a + b, 0) || 1; p = p.map(x => x / z);
    }
    return p;
  }
  // v1.26.0 expected result of each card → softmax(temp); a sure win is always taken
  chooseEV(rng, avail, stock) {
    const p = this.predict(stock);
    const v = avail.map(c => p.reduce((s, q, o) => s + q * RPS.resolve(c, o), 0));
    const best = Math.max(...v);
    const temp = this.v2.temp;
    const u = rng.randf();
    if (best >= 0.999 || temp <= 0) return avail[v.indexOf(best)];
    const wts = v.map(x => Math.exp((x - best) / temp)), z = wts.reduce((a, b) => a + b, 0);
    let acc = 0;
    for (let i = 0; i < avail.length; i++) { acc += wts[i] / z; if (u < acc) return avail[i]; }
    return avail[avail.length - 1];
  }
  // v1.26.0 chance that a peeked card is a 합선기 fake (0 once the opponent's 합선기 has been seen working)
  trapChance(important) {
    if (!this.v2 || this.oppSwapUsed) return 0;
    if (typeof this.v2.distrust === 'number') return this.v2.distrust;
    if (this.v2.distrust !== 'model') return 0;
    // 상: a 선공 who raises the dial before I peek is the clearest tell of a 합선기 trap; otherwise only a small mix, so a
    // trap is never safe to set but an honest card is still answered (bench: base 0.15 kept ~72% vs the old 상, see CHANGELOG)
    return this.round.oppDial ? 0.75 : important ? 0.25 : 0.15;
  }
  // v1.26.0 answer to a peeked card: beats(peek), or — when the fake is suspected — the peek itself (it beats the card a
  // well-chosen fake hides, and only draws against an honest card)
  answerPeek(rng, avail, known, distrust) {
    const order = distrust ? [known, RPS.beats(known)] : [RPS.beats(known), known];
    for (const c of order) if (avail.includes(c)) return c;
    return undefined;
  }
  tool(rng, key, weight = 1) { return this.allowed(key) && rng.randf() < this.tools * weight; }
  // v1.26.0 (중: memory · 상: belief) — same items and timing as decide_judge, better targets and spending
  decide_judge_v2(rng, ctx) {
    const lost = ctx.result_for_me < 0;
    const fresh = ctx.candidates.filter(s => !this.missed.has(s));
    const candidates = fresh.length ? fresh : ctx.candidates;
    const marks = ctx.marks.filter(s => candidates.includes(s));
    const canScan = this.allowed('expose') && ctx.can_expose && candidates.length > 0;
    const canPolygraph = ctx.known === undefined && ctx.can_detector && this.allowed('detector');
    if (canScan && ctx.confirmed !== undefined && candidates.includes(ctx.confirmed)) return 'spot:' + ctx.confirmed;
    if (!this.v2.belief) {   // 중: the legacy rule on the remembered candidates
      if (canPolygraph) {
        const weight = lost ? 1 : 0.65;
        if (rng.randf() < this.detector * weight) return 'detector';
      }
      if (!canScan) return 'pass';
      const chance = ctx.known === true ? 1 : ctx.known === false ? 0 : this.expose * (marks.length ? 1 : 0.65);
      if (rng.randf() >= chance) return 'pass';
      return 'spot:' + pick(rng, marks.length ? marks : candidates);
    }
    // 상: this round's clues on top of the running belief
    const r = this.round, w = candidates.map(s => {
      let x = this.w[s];
      const marked = marks.includes(s);
      if (ctx.known === false) x *= marked ? 0 : 1;
      else if (ctx.known === true && marks.length && !r.alarm) x *= marked ? 3 : 0.3;
      else if (marked) x *= r.alarm ? 0.3 : 1.5;
      return x;
    });
    const z = w.reduce((a, b) => a + b, 0);
    let top = -1, pTop = 0;
    if (z > 0) w.forEach((x, i) => { if (x / z > pTop) { pTop = x / z; top = candidates[i]; } });
    if (canPolygraph && (lost || marks.length) && ctx.known === undefined) {
      if (rng.randf() < this.detector * (lost ? 1.2 : 0.6)) return 'detector';
    }
    if (!canScan || top < 0) return 'pass';
    // a hit on a cheat round voids my loss; any hit takes the point away from the opponent until a 리모컨
    const want = lost ? (ctx.known === true || pTop >= 0.2) : pTop >= (ctx.exposeLeft >= 2 ? 0.45 : 0.6);
    return want ? 'spot:' + top : 'pass';
  }
  second_plan(rng, ctx) {
    const plan = { cheat: '', oneShotSpot: undefined, bluffs: [], alarm: false, sticker: false };
    const canUsePoint = ctx.can_cheat && (!this.strategy || !ctx.pointWatched || ctx.can_attention);
    if (canUsePoint && this.allowed('cheat') && rng.randf() < this.cheat) plan.cheat = 'cheat';
    else if (ctx.oneShotTargets.length && this.allowed('oneshot') && (ctx.important || this.strategy) && rng.randf() < this.tools) {
      plan.cheat = 'oneshot';
      const unwatched = ctx.oneShotTargets.filter(spot => spot !== ctx.watchedSpot);
      plan.oneShotSpot = pick(rng, this.strategy && unwatched.length ? unwatched : ctx.oneShotTargets);
    }
    const room = Math.max(0, ctx.bluffs_allowed - Number(!!plan.cheat));
    if (this.allowed('bluff') && rng.randf() < this.bluff && room > 0) {
      const free = ctx.free_spots.filter(spot => spot !== plan.oneShotSpot);
      const quantity = this.strategy && plan.cheat ? room : 1 + Number(rng.randf() < this.bluff * 0.5);
      while (plan.bluffs.length < Math.min(room, quantity) && free.length) {
        plan.bluffs.push(free.splice(Math.floor(rng.randf() * free.length), 1)[0]);
      }
    }
    const watchedCheat = this.strategy && (plan.cheat === 'cheat' ? ctx.pointWatched : plan.oneShotSpot === ctx.watchedSpot);
    plan.alarm = !!plan.cheat && ctx.can_attention && this.allowed('attention') && (watchedCheat || rng.randf() < this.attention);
    plan.sticker = !!plan.cheat && !plan.alarm && ctx.can_sticker
      && this.tool(rng, 'sticker', this.strategy ? 1.65 : 0.55);
    return plan;
  }
  decide_judge(rng, ctx) {
    const lost = ctx.result_for_me < 0;
    const canScan = this.allowed('expose') && ctx.can_expose && ctx.candidates.length > 0;
    const canPolygraph = ctx.known === undefined && ctx.can_detector && this.allowed('detector');
    // Magnifier evidence comes from a covered object visibly being used.
    if (this.strategy && canScan && ctx.confirmed !== undefined) return 'spot:' + ctx.confirmed;
    if (canPolygraph) {
      const ambiguous = ctx.marks.length !== 1;
      const weight = this.strategy && canScan && ambiguous ? 1.3 : lost ? 1 : 0.65;
      if (rng.randf() < this.detector * weight) return 'detector';
    }
    if (!canScan || (this.strategy && ctx.known === false)) return 'pass';
    const chance = ctx.known === true ? 1 : this.expose * (ctx.marks.length ? 1 : this.strategy ? 0.32 : 0.65);
    if (rng.randf() >= chance) return 'pass';
    const candidates = ctx.marks.length ? ctx.marks : ctx.candidates;
    const target = this.strategy ? this.rankTarget(rng, candidates) : pick(rng, candidates);
    return 'spot:' + target;
  }
}

// ───────── match ─────────
// v1.29.0 SWAP = after both picks, before the result: the 선공 is asked whether to use the 합선기
export const Phase = { IDLE: 0, FIRST_PICK: 1, SECOND_PICK: 2, SWAP: 3, REVEALED: 4, MATCH_OVER: 5 };
const L = (stage, kv, level) => log(stage, kv, level);

export class GambleMatch {
  constructor(onEvent) {
    this.onEvent = onEvent;
    this.rng = makeRng(0); this.brains = [null, null]; this.cfg = { ...RULES.CONFIG };
    this.hands = [[0, 0, 0], [0, 0, 0]]; this.point = [0, 0]; this.spot_names = []; this.hp = [0, 0];
    this.round_index = -1; this.round_count = 0; this.first = 0; this.second = 1; this.start_first = 0;
    this.phase = Phase.IDLE; this.winner = -1; this.end_reason = ''; this.t = 0;
    this.left = {}; for (const k of Object.keys(RULES.ONCE)) this.left[k] = Array(2).fill(RULES.ITEM_USES[k] ?? 1);
    this.point_found = [false, false]; this.revealed_spots = [new Set(), new Set()]; this.bluff_limit = [null, null]; this.no_bluff = [null, null];   // v1.21.0 magnifier
    this.plan = [{}, {}]; this.events = []; this._cursor = 0; this.dial = 1; this.dial_next = [0, 0];   // v1.22.0 ⚠ usable again DIAL_COOLDOWN rounds after a use (was once per match)
    this.alarm = null;
    this._reset_round();
  }
  _reset_round() {
    this.picked = [-1, -1]; this.swapped = false; this.swap_to = -1; this.shown = -1;
    this.marks = []; this.mark_by = {}; this.ownPeek = [undefined, undefined]; this.cheated = false; this.cheat_way = ''; this.info = -1;
    this.blocked = false; this.sticker = null; this.magnify = null; this.oneshot_spot = -1;
    this.no_bluff = [null, null];
    this.judgeOpen = [false, false]; this.detector_said = [null, null];
    this.used_items = [new Set(), new Set()];
    this.items_used = [0, 0];   // v1.29.0 items this turn (RULES.TURN_LIMITED)
    this.void_next = false; this.voidedInspection = null; this.result = 0;
    this.dial = 1; this.dial_floor = 1; this.dial_by = -1; this.bluffs_done = 0; this.bluffed_spots = new Set();
  }
  // cfg: { per_type, hp, ai_level, spot_names[] }
  setup(seed, brain0, brain1, cfg) {
    if (!brain1) throw new Error('seat 1 must be an AI');
    this.rng = makeRng(seed); this.seed_value = seed; this.brains = [brain0, brain1];
    // Keep choices independent from the random stream that rolls dice and sets hidden objects.
    this.aiRng = [makeRng(seed ^ 0xa53c19d7), makeRng(seed ^ 0x7e42c86b)];
    this.cfg = { ...RULES.CONFIG, ...(cfg || {}) };
    this.mode = this.cfg.mode === 'dice' ? 'dice' : 'rps';
    this.spot_names = this.cfg.spot_names.slice();
    this.hands = [0, 1].map(() => [this.cfg.per_type, this.cfg.per_type, this.cfg.per_type]);
    for (let s = 0; s < 2; s++) this.point[s] = Math.floor(this.rng.randf() * this.spot_names.length);
    this.hp = [this.cfg.hp, this.cfg.hp];
    for (let s = 0; s < 2; s++) this.brains[s]?.newMatch?.(s, this.spot_names.length);   // v1.26.0 per-match public memory
    this.start_first = this.rng.randf() < 0.5 ? 0 : 1;
    L('MATCH', { event: 'setup', mode: this.mode, seed, seat0: this._name(0), seat1: this._name(1), per_type: this.cfg.per_type, hp: this.cfg.hp, spots: this.spot_names.join('/'), start_first: this.start_first, max_marks: RULES.MAX_MARKS });
    L('MATCH', { event: 'points', seat0: this.spot_names[this.point[0]], seat1: this.spot_names[this.point[1]] }, 'DEBUG');
  }
  start() { this._begin_round(); }
  get spots() { return this.spot_names.length; }
  is_over() { return this.phase === Phase.MATCH_OVER; }
  pop_events() { const out = this.events.slice(this._cursor); this._cursor = this.events.length; return out; }
  get dice() { return this.mode === 'dice'; }
  get ask() { return this.judgeOpen.some(Boolean); }
  label(v) { return this.dice ? DICE.label(v) : v >= 0 ? CARD_NAMES[v] : '-'; }
  cards_left(s) { return this.hands[s][0] + this.hands[s][1] + this.hands[s][2]; }
  actor() { return this.phase === Phase.FIRST_PICK || this.phase === Phase.SWAP ? this.first : this.phase === Phase.SECOND_PICK ? this.second : -1; }
  /** v1.29.0 per-turn item limit: the limit (0 = none) and whether `seat` has used it up this turn */
  get item_limit() { return Math.max(0, Number(this.cfg.items_per_turn ?? 1) | 0); }
  items_full(seat) { return this.item_limit > 0 && this.items_used[seat] >= this.item_limit; }
  /** v1.29.0 the 합선기 choices now: RPS = my other card types in hand · dice = any eye (the roller never sees their own die) */
  swap_targets(seat) {
    if (this.dice) return [1, 2, 3, 4, 5, 6];
    return this._avail_list(seat).filter(c => c !== this.picked[seat]);
  }
  _swap_open() { const f = this.first; return this.left.swap[f] > 0 && this.swap_targets(f).length > 0; }
  bluffs_allowed(s) {
    const remaining = RULES.MAX_BLUFFS - this.bluffs_done;
    const taser = this.bluff_limit[s];
    return taser ? Math.min(remaining, Math.max(0, RULES.BLUFF_LIMIT_ALLOWED - taser.used)) : remaining;
  }
  // 딴짓 still possible this turn (limit, taser and total marks)
  bluffs_room(s) { return Math.max(0, Math.min(this.bluffs_allowed(s), RULES.MAX_MARKS - this.marks.length)); }

  tick(dt) {
    if (this.phase !== Phase.FIRST_PICK && this.phase !== Phase.SECOND_PICK && this.phase !== Phase.SWAP) return;
    this.t += dt;
    const a = this.actor();
    if (this.brains[a]) this._ai_tick(a);
  }

  // the one rule gate: '' = allowed, else a reason code (screen buttons/items use only this)
  why_not(seat, action, arg) {
    const w = this._why_not(seat, action, arg);
    if (w) return w;
    if (this.used_items[seat]?.has(action)) return 'used_this_turn';
    if (RULES.TURN_LIMITED.includes(action) && this.items_full(seat)) return 'item_turn_limit';   // v1.29.0
    if (!this.bluff_limit[seat]) return '';
    if (RULES.TASER_ITEMS.includes(action)) return 'taser_no_items';   // v1.28.0 ⚠ no item at all under the taser
    const k = this._taser_kind(action, arg);   // v1.28.0 only 의심 행동 counts, at most 2
    if (k && this.bluff_limit[seat].used >= RULES.BLUFF_LIMIT_ALLOWED) return 'taser_limited';
    return '';
  }
  judgeItemIssue(seat, skill) {
    if (seat !== this.first) return 'judge_first_only';   // v1.24.0 ⚠ only in my 선공 turn (the 후공 turn is the one where a 속임수 is possible)
    if (this.phase !== Phase.REVEALED || !this.judgeOpen[seat]) return 'after_result';
    if (!this.left[skill][seat]) return 'no_uses';
    return this.used_items[seat].has(skill) ? 'used_this_turn' : '';
  }
  _taser_kind(action, arg) {
    if (action === 'judge') return '';   // v1.13.0 judging (탐지기 · 거짓말탐지기) is never limited by the taser
    return RULES.TASER_COUNTS.includes(action) ? action : '';
  }
  _taser_use(seat, action, arg) {
    const b = this.bluff_limit[seat], k = b ? this._taser_kind(action, arg) : '';
    if (!k) return; b.used += 1;
    L('TOOL', { item: 'taser', event: 'counted', seat, action: k, used: b.used, allowed: RULES.BLUFF_LIMIT_ALLOWED, turn: b.turns });
    this.onEvent?.({ type: 'taser_count', round: this.round_index, seat, action: k, used: b.used, underAlarm: this.alarm?.seat === seat });
  }
  _why_not(seat, action, arg) {
    const myPick = seat === this.actor() && (this.phase === Phase.FIRST_PICK || this.phase === Phase.SECOND_PICK) && this.picked[seat] === -1;
    switch (action) {
      case 'pick':
        if (!myPick) return 'not_your_turn';
        if (this.dice) {
          const chooses = seat === this.second && this.cheated;
          if (chooses) return DICE.isEye(arg) ? '' : 'choose_die';
          return arg === 'roll' ? '' : 'bad_arg';
        }
        if (!(this.hands[seat][arg] > 0)) return 'empty';
        return '';
      case 'dial':
        if (!myPick) return 'my_pick_only';
        if (this.round_index < this.dial_next[seat]) return 'dial_cool';
        if (!(Number.isInteger(arg) && arg >= RULES.DIAL[0] && arg <= RULES.DIAL[1])) return 'bad_value';
        if (arg <= Math.max(this.dial_floor, this.dial)) return 'dial_floor';   // v1.20.0 up only (was: down to the turn's floor)
        return '';
      case 'block': case 'bluff_limit':
        if (seat !== this.first || this.phase !== Phase.FIRST_PICK || this.picked[seat] !== -1) return 'first_pick_only';
        if (this.left[action][seat] <= 0) return 'no_uses';
        if (action === 'block' && this.blocked) return 'done';
        return '';
      case 'cheat': case 'attention': case 'oneshot': case 'bluff':
        if (action === 'attention' && arg !== undefined) return 'choose_alarm_action';
        if (seat !== this.second) return 'not_second';
        if (this.phase !== Phase.SECOND_PICK || this.picked[seat] !== -1) return 'second_pick_only';
        if (action !== 'bluff' && action !== 'attention' && this.cheated) return 'done';
        if (action !== 'bluff' && action !== 'attention' && this.blocked) return 'blocked';   // web v0.22: 1회용도 막기에 걸림
        if (this.point_found[seat] && action === 'cheat') return 'point_found';   // oneshot: not
        // v1.28.0 ⚠ (user "속임수 물건에 돋보기 썻는데 왜 속임수 가능한 것 같지? 의심행동 불가인데?"): the watched object takes no 속임수
        //   either — was only 딴짓 refused there, so a magnifier on the cheat object still let the cheat (and the alarm cheat) through
        if (action === 'cheat' && this.no_bluff[seat] && this.no_bluff[seat].spot === this.point[seat]) return 'magnified_no_cheat';
        if ((action === 'attention' || action === 'oneshot') && this.left[action][seat] <= 0) return 'no_uses';
        if (action === 'attention' && this.alarm) return 'done';
        if (action !== 'attention' && this.bluffs_done >= RULES.MAX_BLUFFS) return 'bluff_limited';
        if (action === 'oneshot') {
          if (this.marks.length >= Math.min(RULES.MAX_MARKS, this.spots)) return 'marks_full';
          if (arg === undefined) return this._oneshot_targets(seat).length ? '' : 'bad_spot';
          if (!(Number.isInteger(arg) && arg >= 0 && arg < this.spots)) return 'bad_spot';
          if (arg === this.point[seat]) return 'point_here';
          if (this.no_bluff[seat]?.spot === arg) return 'magnified_no_cheat';   // v1.28.0 the watched object
          if (this.revealed_spots[seat].has(arg)) return 'bad_spot';
          if (this.marks.includes(arg) || this.bluffed_spots.has(arg)) return 'done';
          return '';
        }
        if (action === 'cheat' && this.marks.length >= RULES.MAX_MARKS && !this.marks.includes(this.point[seat])) return 'marks_full';
        if (action === 'bluff') {
          if (arg !== undefined && this.no_bluff[seat]?.spot === arg) return 'magnified_no_bluff';
          if (arg === undefined) return this.marks.length >= RULES.MAX_MARKS ? 'marks_full' : '';
          if (!(Number.isInteger(arg) && arg >= 0 && arg < this.spots)) return 'bad_spot';
          if (arg === this.point[seat]) return 'point_here';
          if (this.revealed_spots[seat].has(arg)) return 'bad_spot';
          if (this.marks.includes(arg) || this.bluffed_spots.has(arg)) return 'done';
          if (this.marks.length >= RULES.MAX_MARKS) return 'marks_full';
        }
        return '';
      case 'reset': case 'sticker':
        if (seat !== this.second) return 'not_second';
        if (this.phase !== Phase.SECOND_PICK || this.picked[seat] !== -1) return 'second_pick_only';
        if (this.left[action][seat] <= 0) return 'no_uses';
        if (action === 'reset' && this.cheated) return 'after_cheat';
        if (action === 'reset') {
          const eligible = Array.from({ length: this.spots }, (_, spot) => spot).filter(spot => !this.resetIssue(seat, spot));
          if (eligible.length < RULES.RESET_MAX) return 'reset_count';
          if (arg !== undefined) {
            if (!Array.isArray(arg) || arg.length !== RULES.RESET_MAX || new Set(arg).size !== arg.length) return 'reset_count';
            for (const spot of arg) {
              const refusal = this.resetIssue(seat, spot);
              if (refusal) return refusal;
            }
          }
        }
        if (action === 'sticker') { if (this.sticker) return 'done'; if (arg !== undefined && !(Number.isInteger(arg) && arg >= 0 && arg < this.spots)) return 'bad_spot'; }
        return '';
      case 'magnify':
        if (seat !== this.first || this.phase !== Phase.FIRST_PICK || this.picked[seat] !== -1) return 'first_pick_only';
        if (this.left.magnify[seat] <= 0) return 'no_uses';
        if (this.magnify) return 'done';
        if (arg !== undefined && !(Number.isInteger(arg) && arg >= 0 && arg < this.spots)) return 'bad_spot';
        return '';
      case 'swap':   // v1.29.0 ⚠ the 선공, after both picks and before the result (was: the 선공 before its pick)
        if (seat !== this.first || this.phase !== Phase.SWAP) return 'swap_before_result';
        if (this.left.swap[seat] <= 0) return 'no_uses';
        if (this.swap_to !== -1) return 'done';
        if (arg === undefined || arg === 'pass') return '';
        if (this.dice) return DICE.isEye(arg) ? '' : 'bad_arg';
        if (!(arg >= 0 && arg < 3) || !(this.hands[seat][arg] > 0)) return 'empty';
        if (arg === this.picked[seat]) return 'same_card';
        return '';
      case 'judge':
        if (seat !== this.first) return 'judge_first_only';
        if (arg === 'pass') return this.phase === Phase.REVEALED && this.judgeOpen[seat] ? '' : 'after_result';
        if (arg === 'detector') return this.judgeItemIssue(seat, 'detector');
        if (typeof arg === 'string' && arg.startsWith('spot:')) {
          const issue = this.judgeItemIssue(seat, 'expose');
          if (issue) return issue;
          const sp = Number(arg.slice(5));
          if (!(Number.isInteger(sp) && sp >= 0 && sp < this.spots)) return 'bad_spot';
          // v1.8.0 any place may be checked (was: only a marked one); a point already found and removed cannot be 'found' again
          if (this.revealed_spots[1 - seat].has(sp) || (this.point_found[1 - seat] && sp === this.point[1 - seat])) return 'already_found';
          // v1.8.0 (user "어디에 붙였는지 티내지 않도록"): the sticker place is NOT refused here (a refusal would show where it is) —
          //   the check runs and reads nothing there (judge_by: blocked → miss)
          return '';
        }
        return 'unknown=' + arg;
      default: return 'unknown_action=' + action;
    }
  }

  _oneshot_targets(seat) {
    return Array.from({ length: this.spots }, (_, spot) => spot).filter(spot => spot !== this.point[seat]
      && this.no_bluff[seat]?.spot !== spot   // v1.28.0 not the object the opponent's magnifier watches
      && !this.marks.includes(spot) && !this.bluffed_spots.has(spot) && !this.revealed_spots[seat].has(spot));
  }

  resetIssue(seat, spot) {
    if (!Number.isInteger(spot) || spot < 0 || spot >= this.spots) return 'bad_spot';
    if (this.revealed_spots[seat].has(spot) || (this.point_found[seat] && this.point[seat] === spot)) return 'removed_object';
    if (this.bluffed_spots.has(spot)) return 'reset_bluff';
    return this.no_bluff[seat]?.spot === spot ? 'magnified' : '';
  }

  _finish_pick(seat) {
    if (this.bluff_limit[seat]) {
      this.bluff_limit[seat] = null;
      this._emit({ type: 'bluff_limit_end', seat });
    }
    if (this.phase === Phase.FIRST_PICK) this._start_phase(Phase.SECOND_PICK);
    else if (this._swap_open()) this._start_phase(Phase.SWAP);   // v1.29.0 the 선공 is asked about the 합선기 first
    else this._reveal();
  }

  pick_by(seat, card) {
    const w = this.why_not(seat, 'pick', card);
    if (w) return this._refuse('pick', seat, w);
    return this._pick(seat, card);
  }
  _pick(seat, card) {
    if (this.dice) return this._roll(seat, card);
    this.picked[seat] = card;
    L('PICK', { seat, role: seat === this.first ? 'first' : 'second', card: CARD_NAMES[card], cheated: this.cheated, marks: this.marks.map((m) => this.spot_names[m]).join('/') || '-', dial: this.dial, blocked: this.blocked, swap_to: this.swap_to >= 0 ? CARD_NAMES[this.swap_to] : '-' });
    this._emit({ type: 'pick', seat, card });
    this._finish_pick(seat);
    return { ok: true };
  }
  // A successful cheat lets the second seat choose their single covered die.
  _roll(seat, choice) {
    const eye = choice === 'roll' ? 1 + Math.floor(this.rng.randf() * 6) : choice;
    this.picked[seat] = DICE.make(eye);
    const shown = this.picked[seat];   // v1.29.0 no fake under the cup any more (the 합선기 comes after both picks)
    L('PICK', { seat, role: seat === this.first ? 'first' : 'second', roll: 'hidden', cheated: this.cheated, marks: this.marks.map((m) => this.spot_names[m]).join('/') || '-', dial: this.dial, blocked: this.blocked, swap_to: this.swap_to !== -1 ? this.swap_to : '-' });
    L('PICK', { seat, dice: eye, under_cup: DICE.label(shown) }, 'DEBUG');
    this._emit({ type: 'pick', seat, card: 'roll', dice: [eye], shown: shown.dice.slice() });
    this._finish_pick(seat);
    return { ok: true };
  }
  alarmIssue(seat, action, spot) {
    const useIssue = this.why_not(seat, 'attention');
    if (useIssue) return useIssue;
    if (!['cheat', 'bluff', 'oneshot'].includes(action)) return 'choose_alarm_action';
    if (action === 'oneshot' && this.item_limit > 0 && this.items_used[seat] + 2 > this.item_limit) return 'item_turn_limit';   // v1.29.0 alarm + 1회용 = 2 items
    return this.why_not(seat, action, spot);   // v1.28.0 the alarm is an item: refused under the taser by why_not ('taser_no_items')
  }

  alarm_by(seat, action, spot) {
    const issue = this.alarmIssue(seat, action, spot) || (action === 'bluff' && spot === undefined ? 'bad_spot' : '');
    if (issue) return this._refuse('attention', seat, issue);
    this.used_items[seat].add('attention');
    this._taser_use(seat, 'attention');
    this.alarm = { seat };
    this._emit({ type: 'alarm', seat, on: true });
    const r = this.act_by(seat, action, spot);
    this._count_item(seat, 'attention');   // v1.29.0 after its action (a 1회용 under the alarm is checked against the limit first)
    return r;
  }
  _count_item(seat, kind) {   // v1.29.0 per-turn item limit
    if (!RULES.TURN_LIMITED.includes(kind)) return;
    this.items_used[seat] += 1;
    L('TOOL', { seat, item_turn: `${this.items_used[seat]}/${this.item_limit || '∞'}`, kind, full: this.items_full(seat) });
    if (this.items_full(seat)) this._emit({ type: 'items_full', seat, used: this.items_used[seat], limit: this.item_limit });
  }

  act_by(seat, kind, arg) {
    if (kind === 'attention') return this._refuse(kind, seat, 'choose_alarm_action');
    const w = this.why_not(seat, kind, arg);
    if (w) return this._refuse(kind, seat, w);
    if (Object.hasOwn(RULES.ONCE, kind) || kind === 'dial') this.used_items[seat].add(kind);
    this._taser_use(seat, kind, arg);
    this._count_item(seat, kind);
    return this._act(seat, kind, arg);
  }
  _act(seat, kind, arg) {
    switch (kind) {
      case 'dial': {
        const before = this.dial; this.dial = arg; this.dial_by = seat; this.dial_next[seat] = this.round_index + RULES.DIAL_COOLDOWN;
        L('TOOL', { seat, kind, before, after: arg, floor: this.dial_floor, round: this.round_index + 1, next_round: this.dial_next[seat] + 1, rule: 'max 2, two-turn cooldown' });
        this._emit({ type: 'dial', seat, value: arg, before }); return { ok: true };
      }
      case 'block': this.left.block[seat] -= 1; this.blocked = true; L('TOOL', { seat, kind, item: 'signal_blocker' }); this._emit({ type: 'block', seat }); return { ok: true };
      case 'bluff_limit': this.left.bluff_limit[seat] -= 1; this.bluff_limit[1 - seat] = { turns: 1, used: 0 };   // v1.11.0 turn 1 = this round
        L('TOOL', { seat, kind, item: 'taser', target: 1 - seat, turns: RULES.BLUFF_LIMIT_TURNS, items: 'banned', bluffs_allowed: RULES.BLUFF_LIMIT_ALLOWED, left: this.left.bluff_limit[seat], was: '2 actions of any kind' }); this._emit({ type: 'bluff_limit', seat }); return { ok: true };
      case 'reset': {
        const eligible = Array.from({ length: this.spots }, (_, spot) => spot).filter(spot => !this.resetIssue(seat, spot));
        const pool = arg?.slice() ?? [];
        if (!arg) {
          const current = eligible.indexOf(this.point[seat]);
          if (current >= 0) pool.push(...eligible.splice(current, 1));
          while (pool.length < RULES.RESET_MAX) {
            const index = Math.floor(this.rng.randf() * eligible.length);
            pool.push(...eligible.splice(index, 1));
          }
        }
        const was_found = this.point_found[seat];
        if (pool.includes(this.point[seat])) {
          this.point[seat] = pick(this.rng, pool);
          this.point_found[seat] = false;
        }
        for (const spot of pool) {
          this.revealed_spots[seat].delete(spot);
        }
        this.left.reset[seat] -= 1;
        L('TOOL', { seat, kind, item: 'remote', chosen: pool.length, was_found });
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
        // Only the watched object is off limits during the target's upcoming turn.
        this.no_bluff[1 - seat] = { turns: 1, spot: sp };
        L('TOOL', { seat, kind, item: 'magnifier', spot: this.spot_names[sp], no_bluff_seat: 1 - seat, no_bluff_turns: RULES.MAGNIFY_NO_BLUFF_TURNS, turn: 1 }); this._emit({ type: 'magnify', seat, spot: sp }); return { ok: true, spot: sp };
      }
      case 'bluff': this.bluffed_spots.add(arg); this.bluffs_done += 1; this._mark(seat, arg, 'bluff'); return { ok: true, spot: arg };
    }
    const underAlarm = this.alarm?.seat === seat;
    this.bluffs_done += 1;
    this.cheated = true; this.cheat_way = kind;
    this.info = this.picked[this.first];   // v1.29.0 what was really played (a 합선기 can only change it later, in the dark)
    this.ownPeek[seat] = this.info;
    if (kind === 'oneshot') {   // this turn only: the chosen (AI: a random free) object is a temporary point + a mark
      this.left.oneshot[seat] -= 1;
      this.oneshot_spot = arg ?? pick(this.rng, this._oneshot_targets(seat));
      L('ONESHOT', { seat, spot: this.spot_names[this.oneshot_spot], chosen_by: arg !== undefined ? 'player' : 'random' });
      this._emit({ type: 'oneshot_use', seat, underAlarm: this.alarm?.seat === seat });
      this._mark(seat, this.oneshot_spot, 'oneshot');
    }
    else this._mark(seat, this.point[seat], 'cheat');
    L('CHEAT', { seat, way: kind, saw: this.label(this.info), marks: this.marks.map((m) => this.spot_names[m]).join('/') || '-' });
    this._emit({ type: 'cheat', seat, way: kind, card: this.info, underAlarm });
    return { ok: true, card: this.info };
  }
  _alarm_off(why) {
    const alarm = this.alarm;
    if (!alarm) return;
    this.alarm = null;
    this.left.attention[alarm.seat] -= 1;
    L('TOOL', { seat: alarm.seat, item: 'alarm_switch', alarm: 'off', why });
    this._emit({ type: 'alarm', seat: alarm.seat, on: false, why });
  }
  _mark(seat, spot, why) {
    const alarm = this.alarm?.seat === seat;
    if (alarm) {
      this._emit({ type: 'mark_unseen', seat, spot, why, underAlarm: true });
      this._alarm_off('action');
      return;
    }
    if (!this.marks.includes(spot)) this.marks.push(spot);
    this.mark_by[spot] = seat;
    this.brains[1 - seat]?.observeMark(spot);
    L('MARK', { seat, spot: this.spot_names[spot], marks: this.marks.length });
    this._emit({ type: 'mark', seat, spot, why });
    const mg = this.magnify;   // 돋보기: a mark on the watched place tells real cheat vs 딴짓 at once
    if (mg && mg.by !== seat && mg.spot === spot && !mg.saw) {
      mg.saw = why;
      L('MAGNIFY', { by: mg.by, spot: this.spot_names[spot], real: why !== 'bluff' });
      this._emit({ type: 'magnify_hit', by: mg.by, spot, real: why !== 'bluff', temp: why === 'oneshot' });
    }
  }
  // 바꿔치기: decide the card that will be checked (real) → the next pick is the shown card (must be another type)
  // v1.29.0 (user "합선기는 결과 확인 전에 사용 가능한 걸로 하고 사용여부 물어보도록 해"): in Phase.SWAP the 선공 answers —
  //   swap_by(seat, 'pass') = no, swap_by(seat, card | eye) = the card / eye that replaces what was played, in the dark at the reveal.
  //   Was: the 선공 set the real card BEFORE picking and then played a different 'shown' card (the peeker saw the shown one).
  swap_by(seat, card) {
    const w = this.why_not(seat, 'swap', card);
    if (w) return this._refuse('swap', seat, w);
    if (card === 'pass' || card === undefined) {
      L('SWAP', { seat, event: 'pass', item: 'short_circuiter', left: this.left.swap[seat] });
      this._emit({ type: 'swap_pass', seat });
      this._reveal();
      return { ok: true, used: false };
    }
    this.used_items[seat].add('swap');
    this.swap_to = card; this.left.swap[seat] -= 1;
    L('SWAP', { seat, event: 'set', item: 'short_circuiter', left: this.left.swap[seat], when: 'after both picks, before the result' });
    L('SWAP', { seat, played: this.label(this.picked[seat]), [this.dice ? 'eye' : 'real']: this.dice ? card : CARD_NAMES[card] }, 'DEBUG');
    this._emit({ type: 'swap_set', seat, to: card });
    this._reveal();
    return { ok: true, used: true };
  }
  judge_by(seat, choice, how) {
    const w = this.why_not(seat, 'judge', choice);
    if (w) return this._refuse('judge', seat, w);
    const target = 1 - seat;
    const cheated = target === this.second && this.cheated;
    if (choice === 'detector') {
      const usedCheat = cheated || (target === this.first && this.swapped);
      this.used_items[seat].add('detector');
      this.left.detector[seat] -= 1;
      this.detector_said[seat] = usedCheat;
      this._emit({ type: 'detector', by: seat, cheated: usedCheat });
      if (this.judgeItemIssue(seat, 'expose')) this._closeJudge(seat);
      return { ok: true, cheated: usedCheat };
    }
    if (choice === 'pass') {
      this._emit({ type: 'judge_pass', by: seat });
      this._closeJudge(seat);
      return { ok: true };
    }

    const spot = Number(choice.slice(5));
    const stuck = this.sticker?.seat === target && this.sticker.spot === spot;
    const temp = !stuck && target === this.second && spot === this.oneshot_spot;
    const hit = !stuck && (temp || spot === this.point[target]);
    const used = temp || (hit && cheated && this.cheat_way === 'cheat');
    const voidRound = used && this.result === (seat === 0 ? -1 : 1);
    this.used_items[seat].add('expose');
    this.left.expose[seat] -= 1;
    if (hit && !temp) {
      this.point_found[target] = true;
      this.revealed_spots[target].add(spot);
    }
    this._emit({ type: 'expose', by: seat, spot, hit, temp, void: voidRound, stuck });
    if (voidRound) this.voidedInspection = { spot, temp };
    if (voidRound || this.judgeItemIssue(seat, 'detector')) this._closeJudge(seat);
    return { ok: true, hit, void: voidRound };
  }

  _closeJudge(seat) {
    this.judgeOpen[seat] = false;
    this.onEvent?.({ type: 'judge_close', round: this.round_index, seat });
    if (this.ask) return;
    if (this.voidedInspection) {
      this.void_next = true;
      this._emit({ type: 'round_void', ...this.voidedInspection });
    } else {
      this._settle('judging_complete');
    }
  }

  _begin_round(replay = false) {
    this.round_count += 1;
    if (this.round_count > RULES.CAP) { this._finish_by_hp(); return; }
    if (!replay) this.round_index += 1;
    this.first = (this.round_index + this.start_first) % 2; this.second = 1 - this.first;
    this._reset_round();
    this.bluff_limit = [null, null];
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
    if (ph === Phase.SWAP) { this.plan[a] = this.brains[a] ? { at: this.aiRng[a].randf_range(0.8, 1.6) } : {}; L('SWAP', { seat: a, event: 'ask', left: this.left.swap[a] }); return; }
    this.plan[a] = this.brains[a] ? this._make_plan(a, ph) : {};
  }
  _avail_list(s) { return RPS.CARDS.filter(c => this.hands[s][c] > 0); }

  // An observer can only exclude objects that were publicly detected and removed.
  _visibleObjects(owner) {
    return Array.from({ length: this.spots }, (_, spot) => spot)
      .filter(spot => !this.revealed_spots[owner].has(spot));
  }

  _make_plan(seat, phase) {
    const brain = this.brains[seat], rng = this.aiRng[seat];
    const important = this.hp.some(hp => hp <= 2);
    if (brain.v2) return this._make_plan_v2(seat, phase, brain, rng, important);
    if (phase === Phase.FIRST_PICK) {
      const canUse = item => this.left[item][seat] > 0;
      const watch = canUse('magnify') && brain.tool(rng, 'magnify', brain.strategy ? 1.65 : important ? 1.5 : 0.5);
      return {
        at: rng.randf_range(1.5, 3.5),
        block: canUse('block') && brain.tool(rng, 'block', important ? 1.5 : 0.4),
        bluff_limit: canUse('bluff_limit') && brain.tool(rng, 'bluff_limit', brain.strategy && watch ? 1 : 0.5),
        swap: canUse('swap') && brain.tool(rng, 'swap', important ? 1.5 : 0.4),
        magnify: watch ? brain.rankTarget(rng, this._visibleObjects(1 - seat)) : undefined,
        dial: rng.randf() < brain.dial * (important ? 0.5 : 0.15),
      };
    }
    return this._second_steps(seat, brain, rng, important, false);
  }
  _second_steps(seat, brain, rng, important, smartReset) {
    const watchedSpot = this.no_bluff[seat]?.spot;
    const limited = this.bluff_limit[seat];
    const plan = brain.second_plan(rng, {
      can_cheat: this.why_not(seat, 'cheat') === '',
      can_attention: !this.why_not(seat, 'attention') && (!limited || limited.used + 2 <= RULES.BLUFF_LIMIT_ALLOWED),
      watchedSpot,
      pointWatched: watchedSpot === this.point[seat],
      can_sticker: this.why_not(seat, 'sticker') === '',
      oneShotTargets: this.why_not(seat, 'oneshot') ? [] : this._oneshot_targets(seat),
      bluffs_allowed: this.bluffs_room(seat),
      important,
      free_spots: this._visibleObjects(seat).filter(spot => this.why_not(seat, 'bluff', spot) === ''),
    });
    const actions = [];
    const tryReset = this.why_not(seat, 'reset') === '' && brain.tool(rng, 'reset', 0.16);
    // v1.26.0 상: move my point first when it is found or keeps drawing 「!」 (the plan's cheat then lands on the new point)
    if (smartReset && this.why_not(seat, 'reset') === '' && (this.point_found[seat] || brain.myPointMarks >= 2)) actions.push(['reset']);
    // A relocation changes which objects are safe decoys, so keep it separate from a planned ruse.
    else if (tryReset && !plan.cheat && !plan.bluffs.length) actions.push(['reset']);
    if (plan.cheat) actions.push([plan.cheat, plan.oneShotSpot, plan.alarm]);
    for (const spot of plan.bluffs) actions.push(['bluff', spot]);
    if (plan.sticker) actions.push(['protect_cheat']);
    if (plan.cheat) actions.push(['dial_known']);
    const at = rng.randf_range(2.5, 4.5);
    const steps = actions.map((st, i) => ({ st, time: 0.5 + (at - 0.9) * (i + 1) / (actions.length + 1) }));
    return { at, steps, i: 0 };
  }
  // v1.26.0 can the opponent peek at my card this round — public facts only (their 탐지기 hit on the point is public,
  // a used 1회용 leaves the table, my own 전파차단기)
  _opp_can_peek(seat, blocking) {
    const o = 1 - seat;
    return !blocking && !this.blocked && (!this.point_found[o] || this.left.oneshot[o] > 0);
  }
  _make_plan_v2(seat, phase, brain, rng, important) {
    const v = brain.v2;
    if (phase !== Phase.FIRST_PICK) {
      const plan = this._second_steps(seat, brain, rng, important, !!v.smartReset);
      L('AI', { seat, level: brain.level, phase: 'second', plan: plan.steps.map(s => s.st[0]).join('+') || 'pick only', my_point_marks: brain.myPointMarks, point_found: this.point_found[seat] }, 'DEBUG');
      return plan;
    }
    const canUse = item => this.left[item][seat] > 0;
    const watch = canUse('magnify') && brain.tool(rng, 'magnify', brain.strategy ? 1.65 : important ? 1.5 : 0.5);
    const at = rng.randf_range(1.5, 3.5);
    let block = canUse('block') && brain.tool(rng, 'block', important ? 1.5 : 0.4);
    const bluffLimit = canUse('bluff_limit') && brain.tool(rng, 'bluff_limit', brain.strategy && watch ? 1 : 0.5);
    const swapRoll = canUse('swap') && brain.tool(rng, 'swap', important ? 1.5 : 0.4);
    const dialRoll = rng.randf() < brain.dial * (important ? 0.5 : 0.15);
    const peekOpen = this._opp_can_peek(seat, false);
    // a 합선기 only pays when the opponent can peek, and the 전파차단기 would stop that peek
    const swap = false && swapRoll && (!v.smartSwap || peekOpen);   // v1.29.0 the 합선기 is asked after both picks now (_ai_swap); the roll still runs (same random stream)
    if (v.smartSwap && swap) block = false;
    const canPeekAfter = this._opp_can_peek(seat, block);
    let dial = dialRoll, dialWhy = 'roll';
    if (v.safeDial) {
      const stock = this.hands[1 - seat], best = this.dice ? 0 : Math.max(...this._avail_list(seat).map(c => brain.predict(stock).reduce((s, q, o) => s + q * RPS.resolve(c, o), 0)));
      if (canPeekAfter) { dial = false; dialWhy = 'opponent_can_peek'; }
      else if (best >= 0.5) { dial = true; dialWhy = 'edge'; }
      else dialWhy = dial ? 'roll_safe' : 'roll';
    }
    L('AI', { seat, level: brain.level, phase: 'first', swap, swap_roll: swapRoll, block, opp_can_peek: canPeekAfter, dial, dial_roll: dialRoll, dial_why: dialWhy }, 'DEBUG');
    return { at, block, bluff_limit: bluffLimit, swap, magnify: watch ? brain.rankTarget(rng, this._visibleObjects(1 - seat)) : undefined, dial };
  }

  _ai_tick(seat) {
    const plan = this.plan[seat], brain = this.brains[seat], rng = this.aiRng[seat];
    const opponentStock = this.dice ? undefined : this.hands[1 - seat].slice();
    const available = this.dice ? [] : this._avail_list(seat);
    const v2 = brain.v2;
    const pickCard = (known) => {
      if (!v2) return brain.choose(rng, available, known, opponentStock);
      if (!v2.ev) return brain.choose(rng, available, known, opponentStock);
      if (known !== undefined && known >= 0) {
        if (plan.distrust === undefined) plan.distrust = rng.randf() < brain.trapChance(this.hp.some(hp => hp <= 2));
        const c = brain.answerPeek(rng, available, known, plan.distrust);
        if (c !== undefined) return c;
      }
      return brain.chooseEV(rng, available, opponentStock);
    };
    if (this.phase === Phase.SWAP) { if (this.t >= plan.at) this._ai_swap(seat); return; }
    if (this.phase === Phase.FIRST_PICK) {
      if (this.t < plan.at) return;
      for (const kind of ['block', 'bluff_limit']) {
        if (plan[kind] && !this.why_not(seat, kind)) this.act_by(seat, kind);
      }
      if (plan.magnify !== undefined && !this.why_not(seat, 'magnify', plan.magnify)) this.act_by(seat, 'magnify', plan.magnify);
      if (plan.dial && !this.why_not(seat, 'dial', 2)) this.act_by(seat, 'dial', 2);
      // v1.29.0 the 합선기 is no longer set before the pick (it is asked after both picks — _ai_swap)
      if (this.dice) this.pick_by(seat, 'roll');
      else this.pick_by(seat, pickCard(undefined));
      return;
    }
    while (plan.i < plan.steps.length && this.t >= plan.steps[plan.i].time) {
      const [kind, spot, alarm] = plan.steps[plan.i++].st;
      const peek = this.ownPeek[seat];
      if (kind === 'dial_known') {
        let beatsPeek = peek !== undefined && (this.dice ? peek.dice[0] < 6 : available.includes(RPS.beats(peek)));
        if (v2 && beatsPeek && !this.dice) {   // v1.26.0 no raise on a peek I do not trust
          if (plan.distrust === undefined) plan.distrust = rng.randf() < brain.trapChance(this.hp.some(hp => hp <= 2));
          if (plan.distrust) beatsPeek = false;
        }
        if (beatsPeek && rng.randf() < brain.dial && !this.why_not(seat, 'dial', 2)) this.act_by(seat, 'dial', 2);
      } else if (kind === 'protect_cheat') {
        const target = this.oneshot_spot >= 0 ? this.oneshot_spot : this.point[seat];
        if (peek !== undefined && !this.why_not(seat, 'sticker', target)) this.act_by(seat, 'sticker', target);
      } else if (alarm && !this.alarmIssue(seat, kind, spot)) this.alarm_by(seat, kind, spot);
      else if (!this.why_not(seat, kind, spot)) this.act_by(seat, kind, spot);
    }
    if (this.t < plan.at) return;
    const peek = this.ownPeek[seat];
    if (this.dice) {
      const eye = peek === undefined ? 'roll' : DICE.randomWinningChoice(peek, rng.randf());
      if (peek !== undefined) L('AI', { seat, level: brain.level, dice_peek: peek.dice[0], dice_choice: eye, rule: 'random above the peek (was peek+1)' }, 'DEBUG');
      this.pick_by(seat, eye);
    }
    else {
      const card = pickCard(peek);
      if (v2 && peek !== undefined) L('AI', { seat, level: brain.level, peek: CARD_NAMES[peek], distrust: !!plan.distrust, trap_chance: +brain.trapChance(this.hp.some(hp => hp <= 2)).toFixed(2), card: CARD_NAMES[card] }, 'DEBUG');
      this.pick_by(seat, card);
    }
  }
  // v1.29.0 the AI's 합선기 answer — public facts only: the 「!」 the opponent left this turn (a peek is likely when there
  //   are some) and its own card. RPS: a peeker answers my card with the card that beats it → switch to the card that beats
  //   THAT. Dice: a peeker picks an eye above mine → switch to 6. Without marks only a small chance (a guess).
  _ai_swap(seat) {
    const brain = this.brains[seat], rng = this.aiRng[seat], opp = 1 - seat;
    const marks = this.marks.filter(sp => this.mark_by[sp] === opp).length, important = this.hp.some(hp => hp <= 2);
    const use = brain.tool(rng, 'swap', marks ? (brain.strategy ? 2.4 : 1.8) : important ? 0.5 : 0.15);
    let to = 'pass';
    if (use) {
      if (this.dice) to = 6;
      else { const counter = RPS.beats(RPS.beats(this.picked[seat])), t = this.swap_targets(seat); to = t.includes(counter) ? counter : pick(rng, t); }
    }
    L('AI', { seat, level: brain.level, phase: 'swap', opp_marks: marks, use: to !== 'pass', to: to === 'pass' ? '-' : this.dice ? to : CARD_NAMES[to] }, 'DEBUG');
    this.swap_by(seat, to);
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
    this._after_reveal();
  }
  _after_reveal() {
    this.judgeOpen = [0, 1].map(seat => seat === this.first && (this.left.detector[seat] > 0 || this.left.expose[seat] > 0));   // v1.24.0 ⚠ the 선공 checks the 후공 (was: the 후공 checked)
    L('JUDGE', { round: this.round_index + 1, seat: this.first, open: this.judgeOpen[this.first], second_cheated: this.cheated, way: this.cheat_way || '-' });
    if (!this.ask) { this._settle('no_detectors'); return; }
    for (const seat of [0, 1]) {
      if (!this.judgeOpen[seat]) continue;
      this._emit({ type: 'judge_ask', seat });
      if (this.brains[seat]) this._ai_judge(seat);
    }
  }
  _reveal_dice() {
    if (this.swap_to !== -1) {   // v1.29.0 the 합선기: the first player's die becomes the chosen eye, in the dark
      const f = this.first; this.shown = this.picked[f]; this.picked[f] = DICE.make(this.swap_to); this.swapped = true;
      L('SWAP', { seat: f, event: 'reveal', shown: DICE.label(this.shown), real: DICE.label(this.picked[f]), opp_saw: this.info && this.info.dice ? DICE.label(this.info) : '-' });
      this._emit({ type: 'swap', seat: f, from: this.shown.dice.slice(), to: this.picked[f].dice.slice() });
    }
    const a = this.picked[0].dice[0], b = this.picked[1].dice[0], res = a === b ? 0 : a > b ? 1 : -1;
    this.phase = Phase.REVEALED; this.result = res;
    L('REVEAL', { round: this.round_index + 1, mode: 'dice', dice0: DICE.label(this.picked[0]), dice1: DICE.label(this.picked[1]), result: res, cheated: this.cheated, swapped: this.swapped, dial: this.dial });
    this._emit({ type: 'reveal', dice: [this.picked[0].dice.slice(), this.picked[1].dice.slice()], result: res, swapped: this.swapped });
    this._after_reveal();
  }
  _ai_judge(seat) {
    const brain = this.brains[seat];
    const watched = this.magnify?.by === seat ? this.magnify : null;
    // Project only publicly visible objects and this seat's own tool observations.
    const candidates = this._visibleObjects(1 - seat).filter(spot => !(watched?.saw === 'bluff' && watched.spot === spot));
    const marks = seat === this.first ? this.marks.filter(spot => candidates.includes(spot)) : [];
    const confirmed = watched?.saw && watched.saw !== 'bluff' && candidates.includes(watched.spot) ? watched.spot : undefined;
    while (this.judgeOpen[seat]) {
      const ctx = {
        candidates, marks, confirmed,
        can_detector: !this.judgeItemIssue(seat, 'detector'),
        can_expose: !this.judgeItemIssue(seat, 'expose'),
        known: this.detector_said[seat] ?? undefined,
        result_for_me: seat === 0 ? this.result : -this.result,
      };
      let choice;
      if (brain.v2) {   // v1.26.0 중·상: memory / belief (exposeLeft = my own 탐지기 count)
        choice = brain.decide_judge_v2(this.aiRng[seat], { ...ctx, exposeLeft: this.left.expose[seat] });
        L('AI', { seat, level: brain.level, judge: choice, marks: marks.length, known: ctx.known ?? '-', lost: ctx.result_for_me < 0, missed: [...brain.missed].join('/') || '-' }, 'DEBUG');
      } else choice = brain.decide_judge(this.aiRng[seat], ctx);
      this.judge_by(seat, this.why_not(seat, 'judge', choice) ? 'pass' : choice, 'ai');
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
    this._alarm_off('match_end');
    this.winner = w; this.end_reason = reason; this.phase = Phase.MATCH_OVER;
    L('MATCH', { event: 'end', winner: w, reason, hp: this.hp.join('/'), rounds: this.round_index + 1 });
    this._emit({ type: 'match_end', winner: w, reason, hp: this.hp.slice() });
  }
  run_auto() { this.start(); let g = 0; while (this.phase !== Phase.MATCH_OVER && g++ < 500000) { if (this.phase === Phase.REVEALED) this.next(); else this.tick(0.05); } }
  _hand_str() { if (this.dice) return 'dice'; return this.hands.map((h) => RPS.CARDS.map((c) => CARD_NAMES[c] + h[c]).join(' ')).join(' | '); }
  _emit(ev) {
    ev.round = this.round_index; this.events.push(ev); this.onEvent?.(ev);
    // v1.26.0 the 중·상 brains learn only the public view of each event (publicView) + their own point
    for (let s = 0; s < 2; s++) { const b = this.brains[s]; if (b?.v2) b.observe(publicView(ev, s), this.point[s]); }
  }
  _refuse(action, seat, why) {
    if (this.onEvent) this.onEvent({ type: 'refuse', round: this.round_index, action, seat, why });
    else L('REFUSE', { action, seat, why }, 'WARNING');
    return { ok: false, why };
  }
  _name(seat) { return this.brains[seat] ? this.brains[seat].display_name : 'human'; }
}

// player-facing reason text for why_not codes (tooltips + notices)
export const WHY_TEXT = {
  choose_die: '전광판 아래에서 주사위 눈을 고르세요',
  not_your_turn: '내 차례에만 사용 가능',
  empty: '선택한 카드 없음',
  same_card: '지금 낸 카드와 다른 종류를 고르세요',
  swap_before_result: '선공이 두 사람 모두 낸 뒤, 결과 공개 전에만 사용 가능',
  item_turn_limit: '이번 턴 아이템 사용 횟수를 모두 씀',
  my_pick_only: '카드를 내거나 주사위를 굴리기 전에만 사용 가능',
  bad_value: '조절 범위 1~2',
  dial_floor: '이미 최대 강도',
  dial_cool: '전기충격 다이얼은 2턴마다 사용 가능',
  first_pick_only: '선공의 선택 전 사용 가능',
  no_uses: '남은 사용 횟수 없음',
  done: '이번 판에 이미 사용',
  not_second: '후공일 때 사용 가능',
  second_pick_only: '후공의 선택 전 사용 가능',
  blocked: '상대 전파차단기로 속임수 사용 불가',
  point_found: '속임수 위치 노출. 리모컨으로 위치를 옮기세요',
  marks_full: '이번 턴에 남길 수 있는 흔적 한도 도달',
  bluff_limited: '의심 행동 한도 도달',
  taser_limited: '테이저건: 이번 턴 의심 행동 2번 모두 사용',
  taser_no_items: '테이저건: 이번 턴 아이템 사용 금지',
  choose_alarm_action: '경보로 가릴 행동을 고르세요',
  removed_object: '적발되어 사라진 물건',
  point_here: '내 속임수 위치',
  bad_spot: '선택할 수 없는 대상',
  after_cheat: '속임수 사용 전 리모컨 사용 가능',
  bad_arg: '선택할 수 없는 값',
  after_result: '결과 공개 후 사용 가능',
  judge_first_only: '선공 턴에만 사용 가능 (후공 턴은 속임수를 쓸 수 있어 사용 불가)',
  used_this_turn: '이번 턴에 이미 사용함',
  magnified: '돋보기 감시 대상',
  magnified_no_bluff: '돋보기 감시로 이 물건의 의심 행동 불가',
  magnified_no_cheat: '돋보기 감시로 이 물건의 속임수 불가',
  reset_bluff: '이번 턴에 의심 행동을 한 물건',
  reset_count: '리모컨에 사용할 물건을 2개 고르세요',
  already_found: '이미 드러난 속임수 위치',
  one_type: '종류가 다른 카드 2장 필요',
};
