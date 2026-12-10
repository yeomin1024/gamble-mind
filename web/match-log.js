import { CARD_NAMES } from './rules.js';

const who = seat => seat === 0 ? '나' : seat === 1 ? '상대' : '진행';
const outcome = result => result === 1 ? '내 승리' : result === -1 ? '상대 승리' : '무승부';
const resultTone = result => result === 1 ? 'good' : result === -1 ? 'bad' : '';
export function describeMatchEvent(match, event) {
  const { type, seat, by, round } = event;
  const owner = seat ?? by ?? event.actor;
  const spot = index => match.spot_names[index];
  const row = (text, { actor = who(owner), status, tone = '', dice } = {}) =>
    ({ round, actor, text, status, tone, dice });
  if (event.underAlarm) return null;

  switch (type) {
    case 'phase':
      return row('차례 시작', { status: `${who(event.actor)} 차례` });
    case 'pick':
      return row(match.dice ? '주사위 통 굴림' : '카드 제출');
    case 'mark': return row(`${spot(event.spot) ?? '물건'} 확인`);
    case 'reset':
      return row(`리모컨 사용 · ${event.chosen.map(spot).filter(Boolean).join(', ') || '선택한 물건'}의 탐지 표시 초기화`);
    case 'block': return row('전파차단기 작동');
    case 'dial': return row(`전기충격 강도 ${event.value}단계로 상향`);
    case 'bluff_limit': return row('테이저건 사용 · 다음 턴 행동 2회 제한');
    case 'bluff_limit_end': return row('테이저건으로 인한 행동 제한 해제');
    case 'magnify': return row(`돋보기로 ${spot(event.spot) ?? '물건'} 감시 시작`);
    case 'alarm': return row(event.on ? '경보 스위치 작동' : '경보 자동 종료', { tone: event.on ? 'warn' : '' });
    case 'reveal': {
      const status = outcome(event.result), tone = resultTone(event.result);
      if (match.dice) {
        const dice = event.dice.map(([eye], i) => ({ eye, label: who(i) }));
        return row('주사위 결과 공개', { status, tone, dice });
      }
      return row(`카드 공개 · 나 ${CARD_NAMES[event.cards[0]]} / 상대 ${CARD_NAMES[event.cards[1]]}`, { status, tone });
    }
    case 'detector': return row('거짓말탐지기 검사');
    case 'expose': return row(`탐지기 검사 · ${spot(event.spot) ?? '물건'}`);
    case 'judge_pass': return row('탐지 생략');
    case 'round_void': return row('판정으로 이번 판 결과 무효', { status: '무효', tone: 'warn' });
    case 'refill': return row('카드 보충');
    case 'match_end':
      return row(`경기 종료 · ${outcome(event.winner === 0 ? 1 : event.winner === 1 ? -1 : 0)}`);
    default: return null;
  }
}

export function makeMatchLog(panel) {
  const list = panel.querySelector('#log-lines');
  const empty = panel.querySelector('.history-empty');
  const rounds = new Map();
  let dirty = false;

  function render() {
    if (panel.hidden || !dirty) return;
    dirty = false;
    const previousTop = list.scrollTop;
    const followTail = list.scrollHeight - list.clientHeight - previousTop <= 16;
    const groups = document.createDocumentFragment();
    for (const [round, group] of rounds) {
      const section = document.createElement('section');
      section.className = 'history-round';
      const heading = document.createElement('h3');
      heading.textContent = round < 0 ? '경기 시작' : `${round + 1}판`;
      if (group.status) {
        const status = document.createElement('span');
        status.dataset.tone = group.tone;
        status.textContent = group.status;
        heading.append(status);
      }
      const entries = document.createElement('ol');
      for (const entry of group.entries) {
        const item = document.createElement('li');
        const label = document.createElement('span');
        label.className = 'history-actor';
        label.dataset.actor = entry.actor;
        label.textContent = entry.actor;
        const detail = document.createElement('div');
        if (entry.tone) detail.dataset.tone = entry.tone;
        detail.textContent = entry.text;
        if (entry.dice) {
          const values = document.createElement('span');
          values.className = 'history-dice';
          for (const { eye, label: name } of entry.dice) {
            const side = document.createElement('span');
            side.textContent = name + ' ';
            const die = document.createElement('b');
            die.setAttribute('aria-label', `주사위 눈 ${eye}`);
            die.textContent = String.fromCodePoint(0x267f + eye);
            side.append(die);
            values.append(side);
          }
          detail.append(values);
        }
        item.append(label, detail);
        entries.append(item);
      }
      section.append(heading, entries);
      groups.append(section);
    }
    list.replaceChildren(groups);
    empty.hidden = rounds.size !== 0;
    list.scrollTop = followTail ? list.scrollHeight : previousTop;
  }

  function record(entry) {
    if (!entry) return;
    if (!rounds.has(entry.round)) rounds.set(entry.round, { entries: [], status: '', tone: '' });
    const group = rounds.get(entry.round);
    if (entry.status) {
      group.status = entry.status;
      group.tone = entry.tone;
    }
    group.entries.push(entry);
    dirty = true;
    render();
  }

  function reset(first, coin) {
    rounds.clear();
    list.replaceChildren();
    empty.hidden = false;
    dirty = true;
    if (coin) record({ round: -1, actor: '진행', text: `동전 결과 ${coin.face === 'heads' ? '앞면' : '뒷면'} · ${first === 0 ? '내 선공' : '상대 선공'}` });
    render();
  }

  return { record, reset, render };
}
