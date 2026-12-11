// VERSION: v1.25.0 — 2026-12-11 — scripted "human tactic" opponents + one shared headless match runner for AI measurement
// Research/educational build — no money, no cash-out. Used only by tools/ai-bench.mjs and tests/ai-fairness.test.mjs;
// the game page never imports this file.
//
// A bot plays seat 0 (GambleMatch requires seat 1 to be an AiBrain) through the same public calls the screen uses
// (pick_by / act_by / alarm_by / swap_by / judge_by). Bots read only what a human at the table can see: both hands
// (the card stock display), their own peek, the 「!」 marks, item counts and past reveals. Each bot copies one tactic a
// human finds quickly, so a bench row "AI vs bot" shows whether the AI still falls for it.
//   counter   카드 카운터     — picks the card with the best expected result against the AI's remaining stock; no tricks
//   trapper   합선기 함정꾼   — as 선공, swaps whenever the AI could peek, and shows the card whose answer the real card beats
//   alarm     경보 속임수꾼   — as 후공, cheats under the alarm (no 「!」) when it can, fills every 딴짓, answers the peek
//   pattern   패턴꾼          — win-stay / lose-shift (after a loss, play the card that beats the AI's last card)
//   random    무작위          — uniform card, no tricks (control row)
import { GambleMatch, AiBrain, Phase, RPS, makeRng } from '../web/rules.js';

export const BOT_NAMES = {
  counter: '카드 카운터', trapper: '합선기 함정꾼', alarm: '경보 속임수꾼', pattern: '패턴꾼', random: '무작위',
};

const avail = (m, s) => [0, 1, 2].filter(c => m.hands[s][c] > 0 && !m.why_not(s, 'pick', c));

// expected result of each card against the opponent's remaining stock (public), best cards returned
function bestByStock(m, seat, cards) {
  const stock = m.hands[1 - seat], total = stock[0] + stock[1] + stock[2] || 1;
  let best = [], bestValue = -Infinity;
  for (const c of cards) {
    const v = stock.reduce((sum, n, o) => sum + (n / total) * RPS.resolve(c, o), 0);
    if (v > bestValue + 1e-9) { bestValue = v; best = [c]; } else if (Math.abs(v - bestValue) <= 1e-9) best.push(c);
  }
  return best;
}

class Bot {
  constructor(kind, seed) {
    this.kind = kind; this.name = BOT_NAMES[kind] ?? kind; this.rng = makeRng((seed ^ 0x5bd1e995) >>> 0);
    this.lastMine = -1; this.lastTheirs = -1; this.lastResult = 0;
  }
  pickOne(arr) { return arr[Math.min(arr.length - 1, Math.floor(this.rng.randf() * arr.length))]; }
  observe(ev, m, seat) {
    if (ev.type === 'reveal' && ev.cards) {
      this.lastMine = ev.cards[seat]; this.lastTheirs = ev.cards[1 - seat];
      this.lastResult = seat === 0 ? ev.result : -ev.result;
    }
  }
  // the AI (seat 1-s) can still peek this round: a cheat or a 1회용 is open to it
  opponentCanPeek(m, seat) {
    const o = 1 - seat;
    return !m.blocked && (!m.point_found[o] || m.left.oneshot[o] > 0);
  }
  cardPlain(m, seat) {
    const cards = avail(m, seat);
    if (this.kind === 'random') return this.pickOne(cards);
    if (this.kind === 'pattern' && this.lastMine >= 0) {
      const want = this.lastResult > 0 ? this.lastMine : this.lastResult < 0 ? RPS.beats(this.lastTheirs) : this.lastMine;
      if (cards.includes(want)) return want;
    }
    return this.pickOne(bestByStock(m, seat, cards));
  }
  act(m, seat) {
    const first = m.phase === Phase.FIRST_PICK;
    if (m.dice) return this.actDice(m, seat, first);
    if (first) {
      if (this.kind === 'trapper' && this.opponentCanPeek(m, seat) && !m.why_not(seat, 'swap')) {
        const real = this.pickOne(bestByStock(m, seat, avail(m, seat)));
        m.swap_by(seat, real);
        const shownWant = RPS.beats(real);   // the peeker answers beats(shown) = beats(beats(real)), which `real` beats
        const shown = avail(m, seat).filter(c => c !== real);
        m.pick_by(seat, shown.includes(shownWant) ? shownWant : this.pickOne(shown));
        return;
      }
      m.pick_by(seat, this.cardPlain(m, seat));
      return;
    }
    if (this.kind === 'alarm') this.cheatAll(m, seat);
    const peek = m.ownPeek[seat];
    const cards = avail(m, seat);
    if (peek !== undefined && cards.includes(RPS.beats(peek))) m.pick_by(seat, RPS.beats(peek));
    else m.pick_by(seat, this.cardPlain(m, seat));
  }
  actDice(m, seat, first) {
    if (first) {
      if (this.kind === 'trapper' && this.opponentCanPeek(m, seat) && !m.why_not(seat, 'swap')) m.swap_by(seat, 1);
      m.pick_by(seat, 'roll');
      return;
    }
    if (this.kind === 'alarm') this.cheatAll(m, seat);
    m.pick_by(seat, m.cheated && m.ownPeek[seat] !== undefined ? 6 : 'roll');
  }
  cheatAll(m, seat) {
    if (!m.why_not(seat, 'cheat')) {
      if (!m.alarmIssue(seat, 'cheat')) m.alarm_by(seat, 'cheat'); else m.act_by(seat, 'cheat');
    }
    const free = Array.from({ length: m.spots }, (_, s) => s).filter(s => !m.why_not(seat, 'bluff', s));
    while (free.length && m.bluffs_room(seat) > 0) {
      const spot = free.splice(Math.floor(this.rng.randf() * free.length), 1)[0];
      if (!m.act_by(seat, 'bluff', spot).ok) break;
    }
  }
  // every bot judges the same simple human way: lost + a 「!」 on the table → check one marked place
  judge(m, seat) {
    const lost = (seat === 0 ? m.result : -m.result) < 0;
    const marks = m.marks.filter(s => !m.why_not(seat, 'judge', 'spot:' + s));
    if (lost && marks.length && !m.why_not(seat, 'judge', 'spot:' + marks[0])) m.judge_by(seat, 'spot:' + this.pickOne(marks));
    if (m.judgeOpen[seat]) m.judge_by(seat, 'pass');
  }
}

export function makeBot(kind, seed) {
  if (!Object.hasOwn(BOT_NAMES, kind)) throw new Error(`unknown bot '${kind}' (known: ${Object.keys(BOT_NAMES).join(', ')})`);
  return new Bot(kind, seed);
}

// One headless match. seat0 = AiBrain | Bot, seat1 = AiBrain. Returns the match (winner: 0 / 1 / 2 = draw).
// onEvent(ev, m) sees every event. Guarded: a bot that leaves its turn open gets a fallback move + a counted stall.
export function runMatch({ seed, mode = 'rps', seat0, seat1, spots, hp, per_type, onEvent, maxSteps = 500000 }) {
  const bot = seat0 instanceof AiBrain ? null : seat0;
  let m;
  m = new GambleMatch(ev => { bot?.observe(ev, m, 0); onEvent?.(ev, m); });
  const cfg = { spot_names: spots, mode };
  if (hp !== undefined) cfg.hp = hp;
  if (per_type !== undefined) cfg.per_type = per_type;
  m.setup(seed, bot ? null : seat0, seat1, cfg);
  m.stalls = 0;
  m.start();
  let steps = 0;
  while (!m.is_over() && steps++ < maxSteps) {
    if (m.phase === Phase.REVEALED) {
      if (bot && m.judgeOpen[0]) { bot.judge(m, 0); if (m.judgeOpen[0]) { m.stalls++; m.judge_by(0, 'pass'); } }
      if (!m.ask) m.next();
      continue;
    }
    if (bot && m.actor() === 0) {
      const round = m.round_index, phase = m.phase;
      bot.act(m, 0);
      if (m.round_index === round && m.phase === phase && m.picked[0] === -1) {
        m.stalls++;
        m.pick_by(0, m.dice ? (m.cheated && m.second === 0 ? 6 : 'roll') : avail(m, 0)[0]);
      }
      continue;
    }
    m.tick(0.05);
  }
  if (!m.is_over()) m.stalls++;
  return m;
}
