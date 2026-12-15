// VERSION: v0.3.1 — 2026-12-17 — 스킬 한도 표기 수정(특기 별도 + 추가 2종). 이전 v0.3.0: 단계식 행동 메뉴(카드/속임수/의심행동/탐지), 화면 게임 로그, 설정(특기·숫자패 수) (이전: v0.2.0). 플레이어=0(나), AI=1(상대). 연구/교육용 테스트 게임.
(function () {
  'use strict';
  const GM = window.GM, { CHEATS, CHEAT_IDS, CAT } = GM;
  const $app = document.getElementById('app');
  const qs = new URLSearchParams(location.search);
  if (qs.get('log')) GM.Logger.setLevel(qs.get('log').toUpperCase());
  const logLines = [];
  GM.Logger.sinks.push((lv, line) => { logLines.push((lv === 'WARN' ? '⚠ ' : '') + line); if (logLines.length > 200) logLines.shift(); });

  const REASON = { skill_limit: `추가 스킬 ${GM.MAX_SKILLS}종 한도 초과`, gauge_full: '의심 게이지 가득', banned: '탐지당해 금지됨', used_this_round: '이번 라운드에 이미 사용', phase: '지금은 사용 불가', nothing_to_peek: '상대가 아직 패교환을 안 함', select_card: '카드 선택 필요', bad_card: '선택할 수 없는 카드' };
  let m = null, setup = { specialty: null, hand: Math.min(8, Math.max(3, +qs.get('hand') || GM.HAND_DEFAULT)) };
  let sel = new Set(), mode = 'menu', notice = '', timer = null;
  const rl = (r) => (r === 0 ? '셔플 전' : `R${r}`);
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  // ---------- 흐름 ----------
  function beginMatch() {
    const seed = qs.get('seed') ? +qs.get('seed') : Date.now() % 1e9;
    const tmp = { rng: GM.mulberry32(seed ^ 0x9e3779b9) };
    m = GM.createMatch({ seed, handSize: setup.hand, loadouts: [{ specialty: setup.specialty }, GM.AI.randomLoadout(tmp)] });
    beginGame();
  }
  function beginGame() { sel.clear(); mode = 'menu'; notice = ''; GM.startGame(m); GM.AI.prepare(m, 1); render(); }
  function aiStep() { // 내 행동 후 AI 차례 자동 진행
    const g = m.g; clearTimeout(timer);
    if (g.phase === 'pick' && g.turn === 1) timer = setTimeout(() => { GM.AI.turn(m, 1); if (m.g.phase === 'tamper') GM.AI.tamper(m, 1); render(); }, 450);
    else if (g.phase === 'tamper' && !g.aiTamperDone) GM.AI.tamper(m, 1);
  }

  // ---------- 렌더링 ----------
  function cardEl(c, o = {}) {
    if (!c) return '<div class="card back"></div>';
    const cls = ['card', typeof c.r === 'number' ? '' : 'sp', c.s === '♥' || c.s === '♦' ? 'red' : '', o.btn ? 'btn' : '', o.sel ? 'sel' : '', o.picked ? 'picked' : '', o.peeked ? 'peeked' : ''].join(' ');
    const txt = typeof c.r === 'number' ? `${c.s}<br>${c.r}` : c.r === 'K' ? '킹<br>K' : '에이스<br>A';
    return `<div class="${cls}" ${o.btn ? `data-act="card" data-id="${c.id}"` : ''}>${txt}</div>`;
  }
  const pips = (n, max) => Array.from({ length: max }, (_, i) => `<span class="pip ${i < n ? 'on' : ''}"></span>`).join('');
  const tile = (act, label, sub, o = {}) => `<button class="tile ${o.cls || ''}" data-act="${act}" ${o.id ? `data-id="${o.id}"` : ''} ${o.off ? 'disabled' : ''}><b>${label}</b><small>${sub || ''}${o.off && o.why ? ` · <i>${o.why}</i>` : ''}</small></button>`;

  function feedHtml() {
    const out = [];
    for (const e of m.feed.slice(-150)) {
      const text = e.side === 0 ? e.priv : e.pub; if (text == null) continue;
      const cls = e.side === 0 ? 'me' : e.side === 1 ? 'foe' : 'sys';
      out.push(`<div class="fl ${cls}">${esc(text)}</div>`);
    }
    return out.join('');
  }

  function actionPanel(ctx) {
    const { g, ph, myTurn, foeVisible, acc, blindMode, canF } = ctx;
    const back = `<button data-act="back">← 뒤로</button>`;
    const inPlay = ['shuffle', 'pick', 'tamper'].includes(ph);
    // 후속 단계 화면
    if (mode === 'card-exch' || mode === 'card-submit') {
      const ex = mode === 'card-exch', n = sel.size;
      const ok = ex ? n >= 1 && g.exchangeLeft[0] > 0 : n === 1;
      return `<div class="step"><b>${ex ? '교환패 선택' : '결과 카드 선택'}</b> — ${ex ? `교환할 숫자패를 위에서 클릭하세요 (여러 장 가능 · 남은 교환 ${g.exchangeLeft[0]}회 · 교환한 카드는 덱으로)` : '이번 라운드에 낼 카드 1장을 위에서 클릭하세요 (숫자패 또는 특별 카드)'}</div>
        <button class="main" data-act="${ex ? 'exchange' : 'submit'}" ${ok ? '' : 'disabled'}>${ex ? `선택한 ${n}장 교환 확정` : '이 카드로 제출 확정'}</button> ${back}`;
    }
    if (mode === 'cheat-swap') {
      return `<div class="step"><b>바꿔치기</b> — 현재 선택 카드를 대신할 카드를 위에서 1장 클릭하세요.</div>
        <button class="main" data-act="swap-do" ${sel.size === 1 ? '' : 'disabled'}>이 카드로 바꿔치기 확정</button> ${back}`;
    }
    if (mode === 'cheat') {
      const used = [...m.skills[0]].map((i) => CHEATS[i].name).join(', ') || '없음';
      const tiles = CHEAT_IDS.map((id) => {
        const c = CHEATS[id], spec = m.loadout[0].specialty === id;
        let why = GM.checkCheat(m, 0, id, id === 'swap' ? undefined : undefined);
        const cost = spec ? '★특기 · 의심행동 없음 · 게이지 0' : `게이지 +${c.cost} · 발각률=현재 게이지/5 (지금 ${Math.round(m.gauge[0] / GM.GAUGE_MAX * 100)}%)`;
        return tile('cheat', `${spec ? '★ ' : ''}${c.name}`, `${CAT[c.cat].name} · ${cost}<br>${c.desc}`, { id, off: !!why, why: REASON[why] || why, cls: spec ? 'spec' : '' });
      }).join('');
      return `<div class="step"><b>속임수 사용</b> — ★특기는 항상 사용 가능. 그 외 사용한 스킬: <b>${used}</b> (${m.skills[0].size}/${GM.MAX_SKILLS}종) — 새 스킬을 처음 쓰면 한도를 차지합니다.</div><div class="tiles">${tiles}</div>${back}`;
    }
    if (mode === 'accuse') {
      const tiles = CHEAT_IDS.map((id) => tile('accuse', CHEATS[id].name, CAT[CHEATS[id].cat].name, { id })).join('');
      return `<div class="step"><b>탐지</b> — 상대가 어떤 속임수를 썼는지 고르세요. ${blindMode ? '<span class="alert">(무관 탐지: 매치 1번, 특기도 적중 가능)</span>' : ''} 맞히면 그 속임수 금지, 빗나가면 탐지 −1 (남은 ${m.detectsLeft[0]}회).</div><div class="tiles">${tiles}</div>${back}`;
    }
    // 메인 메뉴
    let tiles = '';
    if (ph === 'shuffle') tiles += tile('shuffle', '🔀 셔플 & 뽑기', `숫자패 ${m.handSize}장 (유리한 쪽 먼저)`, { cls: 'main' });
    else if (myTurn) {
      tiles += tile('go-exch', '🃏 교환패 선택', `패교환 ${g.exchangeLeft[0]}회 남음 (원하는 장수)`, { off: g.exchangeLeft[0] <= 0 });
      tiles += tile('go-submit', '🃏 결과 카드 선택', '이번 라운드에 낼 카드 제출', { cls: 'main' });
    } else if (ph === 'tamper') tiles += tile('reveal', '▶ 결과 공개', '양쪽 카드를 뒤집습니다', { cls: 'main' });
    else if (ph === 'pick') tiles += tile('none', '⏳ 상대 차례', '상대가 선택 중…', { off: true });
    else if (ph === 'result') tiles += tile('next', '▶ 다음 라운드', '', { cls: 'main' });
    else if (ph === 'gameover') tiles += m.over ? tile('restart', `매치 종료 — ${m.winner === 0 ? '승리' : '패배'}`, '새 매치 시작', { cls: 'main' }) : tile('nextgame', '▶ 다음 게임', '유리/불리 교대', { cls: 'main' });
    if (inPlay) {
      const anyCheat = CHEAT_IDS.some((id) => !GM.checkCheat(m, 0, id));
      tiles += tile('go-cheat', '🕵 속임수 사용', '스킬 목록에서 선택', { off: !anyCheat && false });
      tiles += tile('fake', '😬 의심행동만 하기', '속임수 없이 연막 (게이지 ≤2일 때)', { off: !canF, why: canF ? '' : '지금은 불가' });
      tiles += tile('go-accuse', '🔍 탐지', '상대 의심행동이 나왔을 때', { off: !(acc === null && !blindMode), why: acc === null && !blindMode ? '' : '의심행동 없음' });
      tiles += tile('go-accuse', `🔍 무관 탐지`, `매치 1회 (${m.blindUsed[0] ? '사용함' : '가능'})`, { off: !(acc === null && blindMode), why: acc === null && blindMode ? '' : '의심행동이 있으면 위 탐지 사용' });
    }
    return `<div class="step"><b>지금 할 행동을 고르세요</b>${ph === 'pick' && !myTurn ? '' : ''}</div><div class="tiles">${tiles}</div>`;
  }

  function render() {
    if (!m) return renderSetup();
    const g = m.g, ph = g.phase, mine = GM.allCards(g, 0), foeN = GM.allCards(g, 1).length;
    const myTurn = ph === 'pick' && g.turn === 0;
    const role = (s) => (s === g.adv ? '유리(킹)' : '불리(에이스)');
    const foeVisible = GM.visibleFoeActs(m, 0);
    const acc = GM.canAccuse(m, 0);
    const blindMode = foeVisible.length === 0, canF = GM.canFake(m, 0);
    if ((mode === 'accuse' && acc) || (mode === 'card-exch' && !(myTurn && g.exchangeLeft[0] > 0)) || (mode === 'card-submit' && !myTurn) || (mode === 'cheat-swap' && ph !== 'tamper')) mode = 'menu';
    const showFoePick = ph === 'result' || ph === 'gameover';
    const foeSlot = g.picks[1] ? (showFoePick ? cardEl(g.picks[1]) : cardEl(null)) : '';
    const mySlot = g.picks[0] ? cardEl(g.picks[0]) : '';
    const foeRemain = Math.max(0, foeN - (g.picks[1] && !showFoePick ? 1 : 0));
    const clickable = mode === 'card-exch' || mode === 'card-submit' || mode === 'cheat-swap';
    const handHtml = mine.map((c) => {
      const isPick = g.picks[0] && g.picks[0].id === c.id && ph === 'tamper';
      const can = clickable && !(mode === 'card-exch' && typeof c.r !== 'number') && !(mode === 'cheat-swap' && isPick);
      return cardEl(c, { btn: can, sel: sel.has(c.id), picked: isPick });
    }).join('');
    const seen = GM.allCards(g, 1).filter((c) => g.known[0].has(c.id));
    const peekHtml = seen.length ? `<div class="lbl">엿본 상대 패 (이번 게임 기억 · 이번에 낸 카드일 수 있음)</div><div class="row">${seen.map((c) => cardEl(c, { peeked: true })).join('')}</div>` : '';
    const pending = acc === null && ['shuffle', 'pick', 'tamper'].includes(ph) ? foeVisible.filter((a) => !a.prompted) : [];
    const modal = pending.length ? `<div class="ov"><div class="panel" style="max-width:420px;border-color:var(--amber)"><b class="alert">⚠ 상대가 의심스러운 행동을 했습니다</b><br>${pending.map((a) => `${rl(a.round)} — ${CAT[a.cat].action}`).join('<br>')}<br><br>속임수를 탐지하시겠습니까? <small>(탐지 ${m.detectsLeft[0]}회 남음 · 빗나가면 −1)</small><br><br><button class="main" data-act="ask-yes">탐지한다</button> <button data-act="ask-no">넘어간다</button></div></div>` : '';
    const suspicious = foeVisible.length ? `<div class="alert">⚠ 상대의 의심행동: ${foeVisible.map((a) => `${rl(a.round)} ${CAT[a.cat].action}`).join(' / ')}</div>` : '';
    const bn = (i) => `<span class="ban">${CHEATS[i].name}</span>`;
    const stat = (s) => `${[...m.skills[s]].map((i) => (s === 0 ? CHEATS[i].name : '?')).join(', ')}`;

    $app.innerHTML = `
    <h1>GAMBLE MIND <small>카드 대결 테스트 ${GM.VERSION} · seed ${m.seed} · 숫자패 ${m.handSize}장 · 연구/교육용</small></h1>
    <div class="bar">
      <span>매치 <b>${m.wins[0]} : ${m.wins[1]}</b> (선취 ${m.goal})</span><span>게임 ${g.no} · 라운드 ${Math.max(g.round, 1)}</span>
      <span>나: ${role(0)}</span><span>상대: ${role(1)}</span>
      <span class="crt me">나 의심 ${pips(m.gauge[0], GM.GAUGE_MAX)} · 탐지 ${m.detectsLeft[0]}/2 · 특기 ${CHEATS[m.loadout[0].specialty].name} + 추가 ${m.skills[0].size}/${GM.MAX_SKILLS}${m.skills[0].size ? ' (' + stat(0) + ')' : ''}</span>
      <span class="crt foe">상대 의심 ${pips(m.gauge[1], GM.GAUGE_MAX)} · 탐지 ${m.detectsLeft[1]}/2 · 추가스킬 ${m.skills[1].size}/${GM.MAX_SKILLS}</span>
    </div>
    <div class="cols">
      <div class="main-col">
        <div class="table">
          <div class="lbl">상대 (${foeRemain}장 남음)</div>
          <div class="row">${Array.from({ length: foeRemain }, () => cardEl(null)).join('')}</div>
          ${peekHtml}
          <div class="slots"><div class="slot">${foeSlot}</div><div class="slot">${mySlot}</div></div>
          <div class="lbl">나 (${role(0)} · 특별 카드는 별도 지급)</div>
          <div class="row">${handHtml}</div>
        </div>
        ${suspicious}${notice ? `<div class="alert">${esc(notice)}</div>` : ''}
        <div class="panel">${actionPanel({ g, ph, myTurn, foeVisible, acc, blindMode, canF })}</div>
        <div class="lbl">금지된 내 스킬: ${[...m.banned[0]].map(bn).join('') || '없음'} · 금지된 상대 스킬: ${[...m.banned[1]].map(bn).join('') || '없음'} · ★=특기(고정, 의심행동 없음·게이지 무관)</div>
      </div>
      <div class="side-col"><div class="lbl">📜 게임 진행 로그 (나·상대)</div><div id="feed">${feedHtml()}</div></div>
    </div>
    ${modal}
    <details><summary class="lbl">상세 디버그 로그 (${logLines.length}줄)</summary><div id="log">${esc(logLines.slice(-80).join('\n'))}</div></details>`;
    const f = document.getElementById('feed'); if (f) f.scrollTop = f.scrollHeight;
  }

  function renderSetup() {
    $app.innerHTML = `<h1>GAMBLE MIND <small>카드 대결 테스트 ${GM.VERSION} · 연구/교육용</small></h1>
    <div class="panel"><b>특기 스킬 1개 선택</b> — 매치 내내 고정으로 쓸 수 있고, 의심행동이 표시되지 않으며 의심 게이지와 무관합니다. 그 외에 매치 중 사용할 수 있는 스킬은 <b>전체 스킬 중 ${GM.MAX_SKILLS}종까지만</b>입니다(특기와 별도, 처음 쓰는 순간 정해짐).</div>
    <div class="ld">${CHEAT_IDS.map((id) => { const c = CHEATS[id], on = setup.specialty === id; return `<div class="ldc ${on ? 'on' : ''}" data-act="set-spec" data-id="${id}"><b>${on ? '★ ' : ''}${c.name}</b> <span class="tag">${CAT[c.cat].name}</span><br><small>게이지 +${c.cost} · 발각률=의심게이지÷5<br>${c.desc}</small></div>`; }).join('')}</div>
    <p>숫자패 장수 <input id="handsize" type="number" min="3" max="8" value="${setup.hand}" style="width:56px"> <small>(기본 5, 3~8)</small></p>
    <p><button class="main" data-act="start-match" ${setup.specialty ? '' : 'disabled'}>매치 시작</button></p>
    <div class="panel"><small>규칙 요약: 덱 2~9×4무늬(32장)에서 숫자패 N장 + 킹/에이스 1장(유리=킹, 불리=에이스, 매 게임 교대). 숫자&lt;킹&lt;에이스&lt;숫자. 숫자는 진 쪽만 소모(무승부면 둘 다), 에이스가 숫자에 지거나 킹이 에이스에 지면 그 게임 패배. 3게임 선취. 자세한 내용은 RULES.md.</small></div>`;
    document.getElementById('handsize').addEventListener('input', (e) => { setup.hand = Math.min(8, Math.max(3, +e.target.value || GM.HAND_DEFAULT)); });
  }

  // ---------- 이벤트 ----------
  $app.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]'); if (!t || t.disabled) return;
    const act = t.dataset.act, id = t.dataset.id; notice = '';
    if (act === 'set-spec') { setup.specialty = id; return renderSetup(); }
    if (act === 'start-match') return beginMatch();
    if (act === 'restart') { m = null; setup.specialty = null; return render(); }
    if (!m) return;
    const g = m.g;
    switch (act) {
      case 'shuffle': GM.doShuffle(m); aiStep(); break;
      case 'card': if (mode === 'card-submit' || mode === 'cheat-swap') { sel.clear(); sel.add(id); } else if (sel.has(id)) sel.delete(id); else sel.add(id); break;
      case 'go-exch': mode = 'card-exch'; sel.clear(); break;
      case 'go-submit': mode = 'card-submit'; sel.clear(); break;
      case 'go-cheat': mode = 'cheat'; sel.clear(); break;
      case 'go-accuse': mode = 'accuse'; break;
      case 'back': mode = 'menu'; sel.clear(); break;
      case 'submit': { const [cid] = [...sel]; if (GM.pick(m, 0, cid).ok) { sel.clear(); mode = 'menu'; aiStep(); } break; }
      case 'exchange': { const r = GM.exchange(m, 0, [...sel]); if (!r.ok) notice = '교환할 수 없음: ' + r.reason; sel.clear(); mode = 'menu'; break; }
      case 'cheat':
        if (id === 'swap') { if (GM.checkCheat(m, 0, 'swap')) { notice = '바꿔치기: ' + (REASON[GM.checkCheat(m, 0, 'swap')] || '불가'); break; } mode = 'cheat-swap'; sel.clear(); }
        else { const r = GM.useCheat(m, 0, id); notice = r.ok ? `${CHEATS[id].name} 사용${r.visible ? ' — ⚠ 의심행동이 상대에게 노출됨' : ''}` : '사용 불가: ' + (REASON[r.reason] || r.reason); mode = 'menu'; }
        break;
      case 'swap-do': { const r = GM.useCheat(m, 0, 'swap', [...sel][0]); notice = r.ok ? `바꿔치기 완료${r.visible ? ' — ⚠ 의심행동이 상대에게 노출됨' : ''}` : '사용 불가: ' + (REASON[r.reason] || r.reason); sel.clear(); mode = 'menu'; break; }
      case 'fake': { const r = GM.fakeAction(m, 0); notice = r.ok ? `의심행동만 함: ${CAT[r.cat].action}` : '불가'; break; }
      case 'ask-yes': GM.visibleFoeActs(m, 0).forEach((a) => (a.prompted = true)); mode = 'accuse'; break;
      case 'ask-no': GM.visibleFoeActs(m, 0).forEach((a) => (a.prompted = true)); break;
      case 'accuse': { const r = GM.accuse(m, 0, id); mode = 'menu'; notice = r.hit ? `✔ 적중! 상대의 '${CHEATS[id].name}' 금지${r.blind ? ' (무관 탐지)' : ''}` : r.ok ? `✘ 빗나감 — 탐지 횟수 −1${r.fakeCaught ? ' / 상대의 가짜 의심행동이었음: 상대 게이지 −2' : ''}` : '탐지 불가: ' + r.reason; break; }
      case 'reveal': GM.AI.accuse(m, 1); if (GM.reveal(m)) sel.clear(); break;
      case 'next': GM.nextRound(m); aiStep(); break;
      case 'nextgame': return beginGame();
    }
    render();
  });
  render();
  window.__gm = { get m() { return m; }, setup, beginMatch };
})();
