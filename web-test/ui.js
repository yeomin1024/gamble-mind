// VERSION: v0.2.0 — 2026-12-16 — 탐지 버튼 의심행동 시에만 활성화 + 탐지 여부 팝업, 일부 패 엿보기 표시 (이전: v0.1.0). 플레이어=0(나), AI=1(상대). 연구/교육용 테스트 게임.
(function () {
  'use strict';
  const GM = window.GM, { CHEATS, CHEAT_IDS, CAT } = GM;
  const $app = document.getElementById('app');
  const qs = new URLSearchParams(location.search);
  if (qs.get('log')) GM.Logger.setLevel(qs.get('log').toUpperCase());
  const logLines = [];
  GM.Logger.sinks.push((lv, line) => { logLines.push((lv === 'WARN' ? '⚠ ' : '') + line); if (logLines.length > 200) logLines.shift(); });

  let m = null, setup = { ids: [], specialty: null }, sel = new Set(), accuseOpen = false, notice = '', timer = null;
  const rl = (r) => (r === 0 ? '셔플 전' : `R${r}`);
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  // ---------- 흐름 ----------
  function beginMatch() {
    const seed = qs.get('seed') ? +qs.get('seed') : Date.now() % 1e9;
    const tmp = { rng: GM.mulberry32(seed ^ 0x9e3779b9) };
    m = GM.createMatch({ seed, loadouts: [{ ids: setup.ids.slice(), specialty: setup.specialty }, GM.AI.randomLoadout(tmp)] });
    beginGame();
  }
  function beginGame() {
    sel.clear(); accuseOpen = false; notice = '';
    const g = GM.startGame(m);
    GM.AI.prepare(m, 1); // AI 속임수(셔플 전). 의심행동은 화면에 즉시 표시됨
    render();
  }
  function aiStep() { // 내 행동 후 AI 차례 자동 진행
    const g = m.g; clearTimeout(timer);
    if (g.phase === 'pick' && g.turn === 1) timer = setTimeout(() => { GM.AI.turn(m, 1); if (m.g.phase === 'tamper') GM.AI.tamper(m, 1); render(); }, 450);
    else if (g.phase === 'tamper' && !g.aiTamperDone) { GM.AI.tamper(m, 1); }
  }

  // ---------- 렌더링 ----------
  function cardEl(c, o = {}) {
    if (!c) return '<div class="card back"></div>';
    const cls = ['card', typeof c.r === 'number' ? '' : 'sp', c.s === '♥' || c.s === '♦' ? 'red' : '', o.btn ? 'btn' : '', o.sel ? 'sel' : '', o.picked ? 'picked' : '', o.peeked ? 'peeked' : ''].join(' ');
    const txt = typeof c.r === 'number' ? `${c.s}<br>${c.r}` : c.r === 'K' ? '킹<br>K' : '에이스<br>A';
    return `<div class="${cls}" ${o.btn ? `data-act="card" data-id="${c.id}"` : ''}>${txt}</div>`;
  }
  const pips = (n, max) => Array.from({ length: max }, (_, i) => `<span class="pip ${i < n ? 'on' : ''}"></span>`).join('');
  function render() {
    if (!m) return renderSetup();
    const g = m.g, ph = g.phase, mine = GM.allCards(g, 0), foeN = GM.allCards(g, 1).length;
    const myTurn = ph === 'pick' && g.turn === 0;
    const role = (s) => (s === g.adv ? '유리(킹)' : '불리(에이스)');
    const foeVisible = GM.visibleFoeActs(m, 0);
    // 상대 슬롯 / 내 슬롯
    const showFoePick = ph === 'result' || ph === 'gameover';
    let foeSlot = g.picks[1] ? (showFoePick ? cardEl(g.picks[1]) : cardEl(null)) : '';
    let mySlot = g.picks[0] ? cardEl(g.picks[0]) : '';
    const foeRemain = Math.max(0, foeN - (g.picks[1] && !showFoePick ? 1 : 0));
    const handHtml = mine.map((c) => cardEl(c, { btn: (myTurn || (ph === 'tamper')), sel: sel.has(c.id), picked: g.picks[0] && g.picks[0].id === c.id && ph === 'tamper' })).join('');
    const seen = GM.allCards(g, 1).filter((c) => g.known[0].has(c.id));
    const peekHandHtml = seen.length ? `<div class="lbl">엿본 상대 패 (일부 · 이번 게임 기억 · 이번에 낸 카드가 섞여 있을 수 있음)</div><div class="row">${seen.map((c) => cardEl(c, { peeked: true })).join('')}</div>` : '';
    // 속임수 버튼
    const ld = m.loadout[0];
    const cheatBtns = ld.ids.map((id) => {
      const c = CHEATS[id], spec = ld.specialty === id, banned = m.banned[0].has(id);
      const arg = id === 'swap' ? (sel.size === 1 ? [...sel][0] : null) : undefined;
      let why = GM.checkCheat(m, 0, id, arg); if (id === 'swap' && !why && arg == null) why = 'select_card';
      const cost = spec ? '특기·게이지 0' : `게이지 +${c.cost}`;
      return `<span class="cheat"><button data-act="cheat" data-id="${id}" class="${spec ? 'spec' : ''}" ${why ? 'disabled' : ''}>${spec ? '★' : ''}${c.name}</button><small>${CAT[c.cat].name} · ${cost}${banned ? ' · <b class="bad">금지됨</b>' : ''}<br>${c.desc}${why === 'select_card' ? ' <i>(바꿀 카드를 1장 선택)</i>' : ''}</small></span>`;
    }).join('');
    const canF = GM.canFake(m, 0);
    const acc = GM.canAccuse(m, 0);
    const blindMode = foeVisible.length === 0;
    const pending = acc === null && ['shuffle', 'pick', 'tamper'].includes(ph) ? foeVisible.filter((a) => !a.prompted) : [];
    // 컨트롤
    let ctrl = '';
    if (ph === 'shuffle') ctrl = `<button class="main" data-act="shuffle">셔플 &amp; 8장 뽑기 (유리한 쪽 먼저)</button>`;
    else if (myTurn) {
      const nSel = sel.size, canEx = g.exchangeLeft[0] > 0 && nSel >= 1 && [...sel].every((id) => g.hand[0].some((c) => c.id === id));
      ctrl = `<button class="main" data-act="submit" ${nSel === 1 ? '' : 'disabled'}>선택한 카드 제출</button> <button data-act="exchange" ${canEx ? '' : 'disabled'}>선택 카드 교환 (${g.exchangeLeft[0]}회 남음 · 숫자만)</button>`;
    } else if (ph === 'tamper') ctrl = `<button class="main" data-act="reveal">결과 공개</button> <span class="lbl" style="display:inline">공개 직전: 바꿔치기·엿보기·탐지 가능</span>`;
    else if (ph === 'pick') ctrl = '<span class="alert">상대가 선택 중…</span>';
    else if (ph === 'result') ctrl = `<button class="main" data-act="next">다음 라운드</button>`;
    else if (ph === 'gameover') ctrl = m.over ? `<b class="${m.winner === 0 ? 'good' : 'bad'}">매치 종료 — ${m.winner === 0 ? '승리' : '패배'}</b> <button class="main" data-act="restart">새 매치</button>` : `<button class="main" data-act="nextgame">다음 게임</button>`;
    const inPlay = ['shuffle', 'pick', 'tamper'].includes(ph);
    const accBtn = inPlay ? `<button data-act="accuse-open" ${!acc && !blindMode ? '' : 'disabled'}>탐지 (상대 의심행동 시에만)</button> <button data-act="accuse-open" ${!acc && blindMode ? '' : 'disabled'} title="매치당 1번, 탐지 횟수 2에 포함">무관 탐지 (매치 1회${m.blindUsed[0] ? ' · 사용함' : ''})</button>` : '';
    const accPanel = accuseOpen && !acc ? `<div class="panel"><b>어떤 속임수인가?</b> ${blindMode ? '<span class="alert">— 무관 탐지(매치당 1번): 특기 속임수도 적중할 수 있습니다.</span>' : ''}<br>${CHEAT_IDS.map((id) => `<button data-act="accuse" data-id="${id}">${CHEATS[id].name} <small>(${CAT[CHEATS[id].cat].name})</small></button>`).join(' ')} <button data-act="accuse-close">취소</button></div>` : '';
    const modal = pending.length ? `<div style="position:fixed;inset:0;background:#000a;display:flex;align-items:center;justify-content:center;z-index:9"><div class="panel" style="max-width:420px;border-color:var(--amber)"><b class="alert">⚠ 상대가 의심스러운 행동을 했습니다</b><br>${pending.map((a) => `${rl(a.round)} — ${CAT[a.cat].action}`).join('<br>')}<br><br>속임수를 탐지하시겠습니까? <small>(탐지 ${m.detectsLeft[0]}회 남음 · 빗나가면 −1)</small><br><br><button class="main" data-act="ask-yes">탐지한다</button> <button data-act="ask-no">넘어간다</button></div></div>` : '';
    const res = g.result && (ph === 'result' || ph === 'gameover') ? resultText(g.result) : '';
    const suspicious = foeVisible.length ? `<div class="alert">⚠ 상대의 의심행동: ${foeVisible.map((a) => `${rl(a.round)} ${CAT[a.cat].action}`).join(' / ')}</div>` : '';
    const bannedMe = [...m.banned[0]].map((i) => `<span class="ban">${CHEATS[i].name}</span>`).join('');
    const bannedFoe = [...m.banned[1]].map((i) => `<span class="ban">${CHEATS[i].name}</span>`).join('');

    $app.innerHTML = `
    <h1>GAMBLE MIND <small>카드 대결 테스트 ${GM.VERSION} · seed ${m.seed} · 연구/교육용</small></h1>
    <div class="bar">
      <span>매치 <b>${m.wins[0]} : ${m.wins[1]}</b> (선취 ${m.goal})</span><span>게임 ${g.no} · 라운드 ${Math.max(g.round, 1)}</span>
      <span>나: ${role(0)}</span><span>상대: ${role(1)}</span>
      <span class="crt me">나 의심 ${pips(m.gauge[0], GM.GAUGE_MAX)} · 탐지 ${m.detectsLeft[0]}/2${m.blindUsed[0] ? ' · 무관탐지 사용' : ''}</span>
      <span class="crt foe">상대 의심 ${pips(m.gauge[1], GM.GAUGE_MAX)} · 탐지 ${m.detectsLeft[1]}/2${m.blindUsed[1] ? ' · 무관탐지 사용' : ''}</span>
    </div>
    <div class="table">
      <div class="lbl">상대 (${foeRemain}장 남음 · 숫자는 상대만 안다)</div>
      <div class="row">${Array.from({ length: foeRemain }, () => cardEl(null)).join('')}</div>
      ${peekHandHtml}
      <div class="slots"><div class="slot">${foeSlot}</div><div class="slot">${mySlot}</div></div>
      <div class="lbl">나 (${role(0)} · 특별 카드는 별도 지급)</div>
      <div class="row">${handHtml}</div>
    </div>
    ${suspicious}${res ? `<div class="panel">${res}</div>` : ''}
    <div class="panel">${ctrl} ${accBtn} ${canF ? '<button data-act="fake">의심행동만 하기(연막)</button>' : ''} <span class="alert">${esc(notice)}</span></div>
    ${accPanel}${modal}
    <div class="panel"><div class="lbl">내 속임수 (최대 3개, ★=특기: 의심행동 없음·게이지 무관) — 금지: ${bannedMe || '없음'} | 상대 금지: ${bannedFoe || '없음'}</div>${cheatBtns}</div>
    <div id="log">${esc(logLines.slice(-80).join('\n'))}</div>`;
    const lg = document.getElementById('log'); lg.scrollTop = lg.scrollHeight;
  }
  function resultText(r) {
    const nm = (s) => (s === 0 ? '나' : '상대'), p = r.picks;
    let t = `나 <b>${GM.cname(p[0])}</b> vs 상대 <b>${GM.cname(p[1])}</b> → `;
    t += r.winner === null ? '무승부(둘 다 소모)' : `${nm(r.winner)} 승 (${nm(1 - r.winner)}의 카드 소모)`;
    if (r.gameLoser !== null) t += ` — <b class="${r.gameWinner === 0 ? 'good' : 'bad'}">${nm(r.gameLoser)}의 ${GM.cname(p[r.gameLoser])} 소모 → ${nm(r.gameWinner)} 게임 승리</b>`;
    return t;
  }

  function renderSetup() {
    const n = setup.ids.length;
    $app.innerHTML = `<h1>GAMBLE MIND <small>카드 대결 테스트 ${GM.VERSION} · 연구/교육용</small></h1>
    <div class="panel"><b>속임수 3개 선택</b> (${n}/3) 후, 그중 1개를 <b>특기</b>로 지정하세요. 특기는 의심행동이 표시되지 않고 의심 게이지에 영향을 주지 않습니다.</div>
    <div class="ld">${CHEAT_IDS.map((id) => { const c = CHEATS[id], on = setup.ids.includes(id); return `<div class="ldc ${on ? 'on' : ''}" data-act="toggle-ld" data-id="${id}"><b>${c.name}</b> <span class="tag">${CAT[c.cat].name}</span> ${on ? `<label class="tag s"><input type="radio" name="spec" data-act="set-spec" data-id="${id}" ${setup.specialty === id ? 'checked' : ''}> 특기</label>` : ''}<br><small>게이지 +${c.cost} · 기본 발각 ${Math.round(c.detect * 100)}%<br>${c.desc}</small></div>`; }).join('')}</div>
    <p><button class="main" data-act="start-match" ${n === 3 && setup.specialty ? '' : 'disabled'}>매치 시작</button></p>
    <div class="panel"><small>규칙 요약: 덱 2~9×4무늬(32장)에서 8장 + 킹/에이스 1장(유리한 쪽=킹, 불리한 쪽=에이스, 매 게임 교대). 숫자&lt;킹&lt;에이스&lt;숫자. 숫자는 진 쪽만 소모(무승부면 둘 다), 에이스가 숫자에 지거나 킹이 에이스에 지면 그 게임 패배. 3게임 선취. 자세한 내용은 RULES.md.</small></div>`;
  }

  // ---------- 이벤트 ----------
  $app.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]'); if (!t) return;
    const act = t.dataset.act, id = t.dataset.id; notice = '';
    if (act === 'toggle-ld') {
      if (e.target.closest('label')) return;
      const i = setup.ids.indexOf(id);
      if (i >= 0) { setup.ids.splice(i, 1); if (setup.specialty === id) setup.specialty = null; } else if (setup.ids.length < 3) setup.ids.push(id);
      return renderSetup();
    }
    if (act === 'set-spec') { setup.specialty = id; return renderSetup(); }
    if (act === 'start-match') return beginMatch();
    if (act === 'restart') { m = null; setup = { ids: [], specialty: null }; return render(); }
    if (!m) return;
    const g = m.g;
    if (act === 'shuffle') { GM.doShuffle(m); aiStep(); }
    else if (act === 'card') {
      if (g.phase === 'pick' && g.turn === 0) { if (sel.has(id)) sel.delete(id); else { if (!g.hand[0].some((c) => c.id === id)) sel.clear(); sel.add(id); } }
      else if (g.phase === 'tamper') { sel.clear(); sel.add(id); }
    } else if (act === 'submit') { const [cid] = [...sel]; if (GM.pick(m, 0, cid).ok) { sel.clear(); aiStep(); } }
    else if (act === 'exchange') { const r = GM.exchange(m, 0, [...sel]); if (!r.ok) notice = '교환할 수 없음: ' + r.reason; sel.clear(); }
    else if (act === 'cheat') {
      const arg = id === 'swap' ? [...sel][0] : undefined; const r = GM.useCheat(m, 0, id, arg);
      if (r.ok) { notice = `${CHEATS[id].name} 사용${r.visible ? ' — ⚠ 의심행동이 상대에게 노출됨' : ''}`; sel.clear(); } else notice = '사용 불가: ' + r.reason;
    } else if (act === 'fake') { const r = GM.fakeAction(m, 0); notice = r.ok ? `의심행동 연기: ${CAT[r.cat].action}` : '불가'; }
    else if (act === 'ask-yes') { GM.visibleFoeActs(m, 0).forEach((a) => (a.prompted = true)); accuseOpen = true; }
    else if (act === 'ask-no') GM.visibleFoeActs(m, 0).forEach((a) => (a.prompted = true));
    else if (act === 'accuse-open') accuseOpen = true;
    else if (act === 'accuse-close') accuseOpen = false;
    else if (act === 'accuse') {
      const r = GM.accuse(m, 0, id); accuseOpen = false;
      notice = r.hit ? `✔ 적중! 상대의 '${CHEATS[id].name}' 금지${r.blind ? ' (무관 탐지)' : ''}` : r.ok ? `✘ 빗나감 — 탐지 횟수 -1${r.fakeCaught ? ' / 상대의 가짜 의심행동이었음: 상대 게이지 -2' : ''}` : '탐지 불가: ' + r.reason;
    } else if (act === 'reveal') { GM.AI.accuse(m, 1); const out = GM.reveal(m); if (out) sel.clear(); }
    else if (act === 'next') { GM.nextRound(m); GM.AI.turn && aiStep(); }
    else if (act === 'nextgame') return beginGame();
    render();
  });
  render();
  window.__gm = { get m() { return m; }, setup, beginMatch };
})();
