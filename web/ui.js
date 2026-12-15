// VERSION: v0.4.0 — 2026-12-15 — 발라트로풍 UI 전면 교체 (core.js v0.3.1 로직 변경 없음). 플레이어=0(나), AI=1(상대). 연구/교육용 테스트 게임, 실제 도박·투자 조언 아님.
// 구조: 배경 셰이더(canvas) / 카드 렌더러 / render() / 단일 위임 click 핸들러. 게임 규칙은 전부 window.GM(core.js)이 처리한다.
(function () {
  'use strict';
  const GM = window.GM, { CHEATS, CHEAT_IDS, CAT } = GM;
  const $app = document.getElementById('app');
  const qs = new URLSearchParams(location.search);
  if (qs.get('log')) GM.Logger.setLevel(qs.get('log').toUpperCase());
  const logLines = [];
  GM.Logger.sinks.push((lv, line) => { logLines.push((lv === 'WARN' ? '⚠ ' : '') + line); if (logLines.length > 200) logLines.shift(); });
  const ulog = (kv, level = 'INFO') => GM.Logger.log('UI', level, kv); // [UI] [시각] key=value
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const REASON = { skill_limit: `추가 스킬 ${GM.MAX_SKILLS}종 한도 초과`, gauge_full: '의심 게이지 가득', banned: '탐지당해 금지됨', used_this_round: '이번 라운드에 이미 사용', phase: '지금은 사용 불가', nothing_to_peek: '상대가 아직 패교환을 안 함', bad_card: '선택할 수 없는 카드' };
  let m = null, setup = { specialty: null, hand: Math.min(8, Math.max(3, +qs.get('hand') || GM.HAND_DEFAULT)) };
  let sel = new Set(), mode = 'menu', notice = '', timer = null, logOpen = window.innerWidth >= 1280, logTab = 'feed';
  let prevHand = new Set(), prevSlot = ['', ''], lastVerdict = '';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rl = (r) => (r === 0 ? '셔플 전' : `R${r}`);
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 저장소 없음: 무시 */ } };

  // ---------- 배경: 저해상도 도메인 워프 (발라트로 소용돌이 느낌) ----------
  (function bg() {
    const cv = document.getElementById('bg'), cx = cv.getContext('2d'), W = 128, H = 72;
    cv.width = W; cv.height = H;
    const img = cx.createImageData(W, H), d = img.data;
    const P = [[14, 44, 44], [30, 92, 80], [84, 30, 66], [18, 30, 52]];
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    function paint(ms) {
      const t = ms / 1000; let p = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        let ux = (x / W - 0.5) * 5.5, uy = (y / H - 0.5) * 3.2;
        for (let i = 0; i < 4; i++) { const nx = ux + Math.sin(uy * 1.4 + t * 0.55 + i) * 0.85, ny = uy + Math.cos(ux * 1.2 - t * 0.45 + i * 1.7) * 0.85; ux = nx; uy = ny; }
        let v = (Math.sin(ux * 1.1 + uy * 0.9) + Math.sin(ux * 0.7 - uy * 1.5) + 2) / 4;
        v = Math.floor(v * 6) / 6 * 0.6 + v * 0.4; // 약한 계단 등고선
        const c = v < 0.34 ? mix(P[0], P[1], v / 0.34) : v < 0.67 ? mix(P[1], P[2], (v - 0.34) / 0.33) : mix(P[2], P[3], (v - 0.67) / 0.33);
        d[p++] = c[0]; d[p++] = c[1]; d[p++] = c[2]; d[p++] = 255;
      }
      cx.putImageData(img, 0, 0);
    }
    paint(0);
    if (!reduceMotion) { let last = 0; (function loop(ms) { if (ms - last > 45) { last = ms; paint(ms); } requestAnimationFrame(loop); })(0); }
  })();

  // CRT 토글
  const crtOn = lsGet('gm.crt') !== '0'; document.body.classList.toggle('nocrt', !crtOn);
  document.getElementById('crtbtn').addEventListener('click', () => { const off = document.body.classList.toggle('nocrt'); lsSet('gm.crt', off ? '0' : '1'); });

  // ---------- 흐름 ----------
  function beginMatch() {
    clearTimeout(timer);
    const seed = qs.get('seed') ? +qs.get('seed') : Date.now() % 1e9;
    const tmp = { rng: GM.mulberry32(seed ^ 0x9e3779b9) };
    m = GM.createMatch({ seed, handSize: setup.hand, loadouts: [{ specialty: setup.specialty }, GM.AI.randomLoadout(tmp)] });
    ulog({ event: 'match_start', seed, hand: setup.hand, specialty: setup.specialty, version: 'v0.4.0' });
    beginGame();
  }
  function beginGame() { clearTimeout(timer); sel.clear(); mode = 'menu'; notice = ''; prevHand = new Set(); prevSlot = ['', '']; GM.startGame(m); GM.AI.prepare(m, 1); render(); }
  function aiStep() { // 내 행동 후 AI 차례 자동 진행
    const g = m.g, mm = m; clearTimeout(timer);
    if (g.phase === 'pick' && g.turn === 1) timer = setTimeout(() => { if (m !== mm) return; GM.AI.turn(m, 1); if (m.g.phase === 'tamper') GM.AI.tamper(m, 1); render(); }, 600);
    else if (g.phase === 'tamper' && !g.aiTamperDone) GM.AI.tamper(m, 1);
  }

  // ---------- 카드 렌더 ----------
  const face = (c) => {
    if (typeof c.r === 'number') {
      const cl = c.s === '♥' || c.s === '♦' ? 'red' : 'blk', cor = `<b>${c.r}</b><i>${c.s}</i>`;
      return `<div class="face ${cl}"><div class="corner tl">${cor}</div><div class="pip-c">${c.s}</div><div class="corner br">${cor}</div></div>`;
    }
    const k = c.r === 'K';
    return `<div class="face sp ${k ? 'king' : 'ace'}"><div class="corner tl"><b>${c.r}</b></div><div class="sp-c"><span>${k ? '킹' : '에이스'}</span></div><div class="corner br"><b>${c.r}</b></div></div>`;
  };
  function card3d(c, o = {}) {
    const st = `--rot:${(o.rot || 0).toFixed(1)}deg;--ty:${(o.ty || 0).toFixed(1)}px;--z:${o.z || 1};--d:${(-(o.i || 0) * 0.63).toFixed(2)}s;--i:${o.i || 0}`;
    const cls = ['cwrap', o.can ? 'can' : '', o.sel ? 'sel' : '', o.deal ? 'deal' : '', o.flip ? 'flip' : ''].join(' ');
    const act = o.can ? ` data-act="card" data-id="${esc(c.id)}" tabindex="0" role="button" aria-pressed="${!!o.sel}" aria-label="${esc(GM.cname(c))}"` : '';
    return `<div class="${cls}" style="${st}"${act}><div class="bob"><div class="card${o.back ? ' back' : ''}${o.peeked ? ' peeked' : ''}">${o.back ? '<div class="bk"></div>' : face(c)}</div></div></div>`;
  }
  const fanPos = (i, n, rotK, tyK) => { const off = i - (n - 1) / 2; return { rot: off * rotK, ty: off * off * tyK, z: 10 + i }; };
  const chips = (n, max) => Array.from({ length: max }, (_, i) => `<span class="chip ${i < n ? 'on t' + (i < 2 ? 'g' : i < 4 ? 'a' : 'r') : ''}"></span>`).join('');
  const btn = (cls, act, label, o = {}) => `<button type="button" class="btn ${cls}" data-act="${act}" ${o.id ? `data-id="${o.id}"` : ''} ${o.off ? 'disabled' : ''}>${label}${o.sub ? `<small>${o.sub}</small>` : ''}</button>`;
  const ccard = (id, o = {}) => {
    const c = CHEATS[id], spec = o.spec;
    return `<button type="button" class="cc ${c.cat} ${o.on ? 'on' : ''}" data-act="${o.act}" data-id="${id}" ${o.off ? 'disabled' : ''}>
      ${spec ? '<span class="star">★ 특기</span>' : ''}<span class="cat">${CAT[c.cat].name}</span><span class="nm">${c.name}</span>
      <span class="ds">${c.desc}</span><span class="cost">${spec ? '의심행동 없음 · 게이지 0' : `게이지 +${c.cost}`}</span>${o.why ? `<span class="why">${o.why}</span>` : ''}</button>`;
  };

  function feedHtml() {
    const out = [];
    for (const e of m.feed.slice(-150)) {
      const text = e.side === 0 ? e.priv : e.pub; if (text == null) continue; // 상대에게 숨겨진 정보는 상대 행동 줄에 표시하지 않음
      out.push(`<div class="fl ${e.side === 0 ? 'me' : e.side === 1 ? 'foe' : 'sys'}">${esc(text)}</div>`);
    }
    return out.join('');
  }

  // ---------- 메인 렌더 ----------
  function render() {
    if (!m) return renderTitle();
    const g = m.g, ph = g.phase, mine = GM.allCards(g, 0), foeN = GM.allCards(g, 1).length;
    const myTurn = ph === 'pick' && g.turn === 0, inPlay = ['shuffle', 'pick', 'tamper'].includes(ph);
    const foeVisible = GM.visibleFoeActs(m, 0), acc = GM.canAccuse(m, 0), blindMode = foeVisible.length === 0, canF = GM.canFake(m, 0);
    if ((mode === 'accuse' && acc) || (mode === 'cheat-swap' && ph !== 'tamper') || ((mode === 'cheat' || mode === 'accuse') && !inPlay)) mode = 'menu';
    for (const id of [...sel]) if (!mine.some((c) => c.id === id)) sel.delete(id);
    if (!myTurn && mode !== 'cheat-swap') sel.clear();
    const role = (s) => (s === g.adv ? '유리 · 킹' : '불리 · 에이스');
    const showFoePick = ph === 'result' || ph === 'gameover';

    // 내 패: 제출한 카드는 슬롯으로 이동 (결과 이후엔 전체 표시)
    const hand = (ph === 'pick' || ph === 'tamper') && g.picks[0] ? mine.filter((c) => c.id !== g.picks[0].id) : mine;
    const canSel = (myTurn && mode === 'menu') || mode === 'cheat-swap';
    const handHtml = hand.map((c, i) => card3d(c, { ...fanPos(i, hand.length, 3.4, 1.7), i, can: canSel, sel: sel.has(c.id), deal: !prevHand.has(c.id) })).join('');
    prevHand = new Set(hand.map((c) => c.id));

    const foeRemain = Math.max(0, foeN - (g.picks[1] && !showFoePick ? 1 : 0));
    const foeFan = Array.from({ length: foeRemain }, (_, i) => card3d(null, { ...fanPos(i, foeRemain, -2.2, -0.8), i, back: true })).join('');
    const seen = GM.allCards(g, 1).filter((c) => g.known[0].has(c.id));
    const peekHtml = seen.length ? `<div class="peek-row"><span class="zone-lbl">엿본 패</span>${seen.map((c, i) => card3d(c, { i, peeked: true })).join('')}</div>` : '';

    // 슬롯 (상대, 나)
    const k1 = g.picks[1] ? g.picks[1].id + (showFoePick ? 'F' : 'B') : '', k0 = g.picks[0] ? g.picks[0].id : '';
    const foeSlot = g.picks[1] ? card3d(g.picks[1], { back: !showFoePick, deal: k1 !== prevSlot[1] && !showFoePick, flip: k1 !== prevSlot[1] && showFoePick }) : '';
    const mySlot = g.picks[0] ? card3d(g.picks[0], { deal: k0 !== prevSlot[0] }) : '';
    prevSlot = [k0, k1];

    // 결과 배너
    let verdict = '', vKey = '';
    if (showFoePick && g.result) {
      const r = g.result; vKey = `${g.no}-${g.round}-${ph}`;
      const cls = r.winner === 0 ? 'win' : r.winner === 1 ? 'lose' : 'tie';
      const head = r.winner === null ? '무승부 · 둘 다 소모' : r.winner === 0 ? '라운드 승리 · 상대 카드 소모' : '라운드 패배 · 내 카드 소모';
      const tail = r.gameWinner !== null ? `<small>${r.gameWinner === 0 ? '게임 승리!' : '게임 패배…'} 매치 ${m.wins.join(' : ')}${m.over ? (m.winner === 0 ? ' · 매치 우승' : ' · 매치 패배') : ''}</small>` : '';
      verdict = `<div class="verdict ${cls} ${vKey !== lastVerdict ? 'pop' : ''}">${head}${tail}</div>`;
    }
    const freshVerdict = vKey && vKey !== lastVerdict; lastVerdict = vKey;

    // 힌트 / 버튼 독
    let hint = '', main = '';
    if (mode === 'cheat-swap') { hint = '교체할 카드를 손패에서 1장 고르세요'; main = btn('red', 'swap-do', '바꿔치기 확정', { off: sel.size !== 1 }) + btn('', 'back', '취소'); }
    else if (ph === 'shuffle') { hint = '셔플해서 숫자패를 받으세요 (속임수는 셔플 전에 쓸 수 있습니다)'; main = btn('orange', 'shuffle', '셔플 &amp; 뽑기', { sub: `숫자패 ${m.handSize}장 · 유리한 쪽 먼저` }); }
    else if (myTurn) {
      const nums = [...sel].filter((id) => /^[♠♥♦♣]/.test(id)).length;
      hint = sel.size === 0 ? '카드를 눌러 고르세요 · 1장이면 제출, 숫자패는 여러 장 교환 가능' : sel.size === 1 ? '이 카드를 제출하거나 교환할 수 있습니다' : `${sel.size}장 선택 · 교환만 가능합니다 (제출은 1장)`;
      main = btn('red', 'submit', '카드 제출', { off: sel.size !== 1 }) + btn('blue', 'exchange', '패교환', { off: !(sel.size >= 1 && nums === sel.size && g.exchangeLeft[0] > 0), sub: `남은 ${g.exchangeLeft[0]}회` });
    } else if (ph === 'pick') { hint = '상대가 카드를 고르는 중…'; main = btn('', 'none', '상대 차례', { off: true }); }
    else if (ph === 'tamper') { hint = '공개 전에 속임수·탐지를 쓸 수 있습니다'; main = btn('orange', 'reveal', '결과 공개', { sub: '양쪽 카드를 뒤집습니다' }); }
    else if (ph === 'result') main = btn('orange', 'next', '다음 라운드');
    else if (ph === 'gameover') main = m.over ? btn('red', 'restart', m.winner === 0 ? '매치 승리 · 새 매치' : '매치 패배 · 새 매치') : btn('orange', 'nextgame', '다음 게임', { sub: '유리/불리 교대' });
    let extra = '';
    if (inPlay && mode !== 'cheat-swap') {
      extra = `<span class="sep"></span>` + btn('purple', 'go-cheat', '속임수', { sub: '스킬 목록' })
        + btn('', 'fake', '의심행동', { off: !canF, sub: canF ? '연막 (게이지 ≤2)' : '지금은 불가' })
        + btn('green', 'go-accuse', blindMode ? '무관 탐지' : '탐지', { off: acc !== null, sub: acc === null ? (blindMode ? '매치 1회 · 특기도 적중' : `남은 ${m.detectsLeft[0]}회`) : (foeVisible.length || !m.blindUsed[0] ? '지금은 불가' : '무관 탐지 사용함') });
    }

    // 트레이 / 모달
    let overlay = '';
    if (mode === 'cheat') {
      const used = [...m.skills[0]].map((i) => CHEATS[i].name).join(', ') || '없음';
      overlay = `<div class="ov"><div class="panel tray"><h2>속임수 사용</h2><div class="sub">★특기는 항상 사용 가능합니다. 추가 스킬 사용: ${esc(used)} (${m.skills[0].size}/${GM.MAX_SKILLS}종) · 새 스킬을 처음 쓰면 한도를 차지합니다. 사용 시 의심 게이지가 오르고 발각률 = 게이지÷5 (지금 ${Math.round(m.gauge[0] / GM.GAUGE_MAX * 100)}%).</div>
        <div class="ccards">${CHEAT_IDS.map((id) => { const why = GM.checkCheat(m, 0, id); return ccard(id, { act: 'cheat', spec: m.loadout[0].specialty === id, off: !!why, why: why ? REASON[why] || why : '' }); }).join('')}</div>
        <div class="row-actions">${btn('', 'back', '닫기')}</div></div></div>`;
    } else if (mode === 'accuse') {
      overlay = `<div class="ov"><div class="panel tray"><h2>${blindMode ? '무관 탐지' : '탐지'}</h2><div class="sub">상대가 쓴 속임수를 고르세요. 맞히면 그 속임수가 금지되고, 빗나가면 탐지 횟수가 줄어듭니다 (남은 ${m.detectsLeft[0]}회). ${blindMode ? '무관 탐지는 매치에 1번, 숨은 특기도 적중할 수 있습니다.' : ''}</div>
        <div class="ccards">${CHEAT_IDS.map((id) => ccard(id, { act: 'accuse' })).join('')}</div><div class="row-actions">${btn('', 'back', '닫기')}</div></div></div>`;
    }
    const pending = acc === null && inPlay ? foeVisible.filter((a) => !a.prompted) : [];
    if (pending.length && !overlay) overlay = `<div class="ov"><div class="panel tray" style="max-width:460px;text-align:center"><h2>⚠ 의심스러운 행동</h2><div class="sub" style="font-size:16px;color:var(--cream)">${pending.map((a) => `${rl(a.round)} · 상대가 ${CAT[a.cat].action}`).join('<br>')}</div><div class="sub">속임수를 탐지할까요? (남은 ${m.detectsLeft[0]}회 · 빗나가면 −1)</div><div class="row-actions">${btn('green', 'ask-yes', '탐지한다')}${btn('', 'ask-no', '넘어간다')}</div></div></div>`;

    const bn = (i) => CHEATS[i].name;
    const myBan = [...m.banned[0]].map(bn).join(', '), foeBan = [...m.banned[1]].map(bn).join(', ');
    const logPanel = logOpen ? `<aside class="panel log"><div class="tabs">${btn('mini ' + (logTab === 'feed' ? 'blue' : ''), 'log-tab', '진행', { id: 'feed' })}${btn('mini ' + (logTab === 'dbg' ? 'blue' : ''), 'log-tab', `디버그 ${logLines.length}`, { id: 'dbg' })}${btn('mini', 'toggle-log', '닫기')}</div>${logTab === 'feed' ? `<div id="feed">${feedHtml()}</div>` : `<div id="dbg">${esc(logLines.slice(-100).join('\n'))}</div>`}</aside>` : '';

    $app.className = logOpen ? 'has-log' : '';
    $app.innerHTML = `
    <aside class="side">
      <div class="logo">GAMBLE<br>MIND<small>UI v0.4.0 · core ${GM.VERSION}<br>시드 ${m.seed} · 연구/교육용</small></div>
      <div class="panel blindbox"><div class="t">게임 ${g.no} · ${rl(Math.max(g.round, 1))}</div>
        <div class="roles"><div class="role ${g.adv === 0 ? 'adv' : 'dis'}"><span>나</span><b>${role(0)}</b></div><div class="role ${g.adv === 1 ? 'adv' : 'dis'}"><span>상대</span><b>${role(1)}</b></div></div></div>
      <div class="panel"><div class="score"><span class="a">${m.wins[0]}</span><span>:</span><span class="b">${m.wins[1]}</span></div><div class="sub">선취 ${m.goal}승</div></div>
      <div class="panel"><div class="who me">나</div><div class="gauge" title="의심 게이지">${chips(m.gauge[0], GM.GAUGE_MAX)}</div>
        <div class="kv"><span>발각률 <b>${Math.round(m.gauge[0] / GM.GAUGE_MAX * 100)}%</b></span><span>탐지 <b>${m.detectsLeft[0]}/2</b></span></div>
        <div class="kv"><span>★특기 <b>${CHEATS[m.loadout[0].specialty].name}</b></span></div>
        <div class="kv"><span>추가 <b>${m.skills[0].size}/${GM.MAX_SKILLS}</b>${m.skills[0].size ? ` · ${[...m.skills[0]].map(bn).join(', ')}` : ''}</span></div>${myBan ? `<div class="kv"><span>금지됨 <b>${myBan}</b></span></div>` : ''}</div>
      <div class="panel"><div class="who foe">상대</div><div class="gauge">${chips(m.gauge[1], GM.GAUGE_MAX)}</div>
        <div class="kv"><span>발각률 <b>${Math.round(m.gauge[1] / GM.GAUGE_MAX * 100)}%</b></span><span>탐지 <b>${m.detectsLeft[1]}/2</b></span></div>
        <div class="kv"><span>추가스킬 <b>${m.skills[1].size}/${GM.MAX_SKILLS}</b></span></div>${foeBan ? `<div class="kv"><span>금지시킴 <b>${foeBan}</b></span></div>` : ''}</div>
      <div class="sidebtns">${btn('mini', 'toggle-log', logOpen ? '기록 닫기' : '기록')}${btn('mini', 'restart', '새 매치')}</div>
    </aside>
    <main class="stage">
      <section><div class="zone-lbl">상대 · ${foeRemain}장 남음</div><div class="foe-fan">${foeFan}</div>${peekHtml}</section>
      <section class="felt ${freshVerdict ? 'shake' : ''}">
        <div class="slots"><div class="slot"><span class="tag">상대</span>${foeSlot}</div><span class="vs">VS</span><div class="slot"><span class="tag">나</span>${mySlot}</div></div>
        ${verdict}${foeVisible.length ? `<div class="sus">⚠ 상대의 의심행동: ${foeVisible.map((a) => `${rl(a.round)} ${CAT[a.cat].action}`).join(' / ')}</div>` : ''}
        <div class="notice">${esc(notice)}</div>
      </section>
      <section><div class="zone-lbl">내 패 · ${role(0)}</div><div class="hand-fan">${handHtml}</div></section>
      <section class="dock"><div class="hint">${hint}</div><div class="btns">${main}${extra}</div></section>
    </main>${logPanel}${overlay}`;
    const f = document.getElementById('feed') || document.getElementById('dbg'); if (f) f.scrollTop = f.scrollHeight;
  }

  function renderTitle() {
    $app.className = '';
    const word = (t, cls) => [...t].map((ch, i) => `<span class="${cls}" style="--i:${i}">${ch}</span>`).join('');
    $app.innerHTML = `<div class="title">
      <div class="big-logo" role="heading" aria-level="1" aria-label="Gamble Mind">${word('GAMBLE', 'g')}<span style="width:.5em"></span>${word('MIND', 'r')}</div>
      <div class="sub">상대 몰래 속임수를 쓰고, 상대의 속임수를 잡아내는 1:1 카드 대결. 먼저 특기 스킬 1개를 고르세요. 특기는 의심행동이 보이지 않고 게이지에도 영향이 없습니다.</div>
      <div class="ccards">${CHEAT_IDS.map((id) => ccard(id, { act: 'set-spec', on: setup.specialty === id, spec: setup.specialty === id })).join('')}</div>
      <div class="stepper">숫자패 <button type="button" class="btn mini" data-act="hs-dec" aria-label="숫자패 줄이기">−</button><output>${setup.hand}</output><button type="button" class="btn mini" data-act="hs-inc" aria-label="숫자패 늘리기">+</button><span style="color:var(--mut);font-size:13px">(3~8장)</span></div>
      ${btn('red big', 'start-match', '매치 시작', { off: !setup.specialty, sub: setup.specialty ? '3게임 선취' : '특기를 먼저 고르세요' })}
      <details class="panel rules"><summary>규칙 요약</summary><p>덱은 2~9 × 4무늬(32장). 숫자패 N장과 킹/에이스 1장을 받습니다 (유리=킹, 불리=에이스, 매 게임 교대). 숫자 &lt; 킹 &lt; 에이스 &lt; 숫자. 숫자패는 진 쪽만 소모되고 무승부면 둘 다 소모됩니다. 에이스가 숫자에 지거나 킹이 에이스에 지면 그 게임을 집니다. 3게임을 먼저 이기면 매치 승리. 연구/교육용 프로토타입이며 실제 도박이나 투자 조언이 아닙니다.</p></details>
    </div>`;
  }

  // ---------- 이벤트 ----------
  function onAct(t) {
    const act = t.dataset.act, id = t.dataset.id; notice = '';
    if (act === 'set-spec') { setup.specialty = id; return renderTitle(); }
    if (act === 'hs-dec' || act === 'hs-inc') { setup.hand = Math.min(8, Math.max(3, setup.hand + (act === 'hs-inc' ? 1 : -1))); return renderTitle(); }
    if (act === 'start-match') return beginMatch();
    if (act === 'restart') { clearTimeout(timer); m = null; setup.specialty = null; lastVerdict = ''; return render(); }
    if (act === 'toggle-log') { logOpen = !logOpen; return render(); }
    if (act === 'log-tab') { logTab = id; return render(); }
    if (!m) return;
    const g = m.g;
    ulog({ act, id: id ?? '-', game: g.no, round: g.round, phase: g.phase, mode, sel: [...sel].join('') || '-' }, 'DEBUG');
    switch (act) {
      case 'shuffle': GM.doShuffle(m); aiStep(); break;
      case 'card': if (mode === 'cheat-swap') { sel.clear(); sel.add(id); } else if (sel.has(id)) sel.delete(id); else sel.add(id); break;
      case 'go-cheat': mode = 'cheat'; sel.clear(); break;
      case 'go-accuse': mode = 'accuse'; break;
      case 'back': mode = 'menu'; sel.clear(); break;
      case 'submit': { const [cid] = [...sel]; if (sel.size === 1 && GM.pick(m, 0, cid).ok) { sel.clear(); mode = 'menu'; aiStep(); } break; }
      case 'exchange': { const r = GM.exchange(m, 0, [...sel]); if (!r.ok) notice = '교환할 수 없음: ' + r.reason; sel.clear(); break; }
      case 'cheat':
        if (id === 'swap') { const why = GM.checkCheat(m, 0, 'swap'); if (why) { notice = '바꿔치기: ' + (REASON[why] || why); mode = 'menu'; break; } mode = 'cheat-swap'; sel.clear(); }
        else { const r = GM.useCheat(m, 0, id); notice = r.ok ? `${CHEATS[id].name} 사용${r.visible ? ' · ⚠ 의심행동이 상대에게 노출됨' : ''}` : '사용 불가: ' + (REASON[r.reason] || r.reason); mode = 'menu'; }
        break;
      case 'swap-do': { const r = GM.useCheat(m, 0, 'swap', [...sel][0]); notice = r.ok ? `바꿔치기 완료${r.visible ? ' · ⚠ 의심행동이 상대에게 노출됨' : ''}` : '사용 불가: ' + (REASON[r.reason] || r.reason); sel.clear(); mode = 'menu'; break; }
      case 'fake': { const r = GM.fakeAction(m, 0); notice = r.ok ? `의심행동만 함: ${CAT[r.cat].action}` : '지금은 불가'; break; }
      case 'ask-yes': GM.visibleFoeActs(m, 0).forEach((a) => (a.prompted = true)); mode = 'accuse'; break;
      case 'ask-no': GM.visibleFoeActs(m, 0).forEach((a) => (a.prompted = true)); break;
      case 'accuse': { const r = GM.accuse(m, 0, id); mode = 'menu'; notice = r.hit ? `✔ 적중! 상대의 '${CHEATS[id].name}' 금지${r.blind ? ' (무관 탐지)' : ''}` : r.ok ? `✘ 빗나감 · 탐지 −1${r.fakeCaught ? ' · 상대의 가짜 의심행동이었음, 상대 게이지 −2' : ''}` : '탐지 불가: ' + r.reason; break; }
      case 'reveal': GM.AI.accuse(m, 1); if (GM.reveal(m)) sel.clear(); break;
      case 'next': GM.nextRound(m); aiStep(); break;
      case 'nextgame': return beginGame();
    }
    render();
  }
  $app.addEventListener('click', (e) => { const t = e.target.closest('[data-act]'); if (t && !t.disabled) onAct(t); });
  $app.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.cwrap[data-act]')) { e.preventDefault(); onAct(e.target); } });
  // 카드 기울기 (마우스 위치 기반, 위임)
  $app.addEventListener('mousemove', (e) => {
    if (reduceMotion) return;
    const w = e.target.closest('.cwrap.can'); if (!w) return;
    const r = w.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5, c = w.querySelector('.card');
    c.style.setProperty('--ry', (px * 24).toFixed(1) + 'deg'); c.style.setProperty('--rx', (-py * 24).toFixed(1) + 'deg'); c.style.setProperty('--sh', (0.5 + px * 0.5).toFixed(2));
  });
  $app.addEventListener('mouseout', (e) => { const w = e.target.closest('.cwrap'); if (!w || w.contains(e.relatedTarget)) return; const c = w.querySelector('.card'); if (c) { c.style.removeProperty('--ry'); c.style.removeProperty('--rx'); c.style.removeProperty('--sh'); } });

  render();
  window.__gm = { get m() { return m; }, setup, beginMatch };
})();
