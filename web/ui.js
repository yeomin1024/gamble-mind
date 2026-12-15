// VERSION: v0.5.0 — 2026-12-15 — 동전 던지기 / 양쪽 킹·에이스 / 동시 진행(행동 선택→셔플→발각·의심행동·탐지) / 일회용 아이템 / 사운드 (이전 v0.4.0: 발라트로풍 UI). 플레이어=0(나), AI=1(상대). 연구/교육용, 실제 도박·투자 조언 아님.
// 구조: 사운드(WebAudio 합성) / 배경 셰이더(canvas) / 카드 렌더러 / render() / 단일 위임 click 핸들러. 게임 규칙은 전부 window.GM(core.js v0.5.0)이 처리한다.
(function () {
  'use strict';
  const GM = window.GM, { CHEATS, CHEAT_IDS, CAT, ITEMS, ITEM_IDS } = GM;
  const $app = document.getElementById('app');
  const qs = new URLSearchParams(location.search);
  if (qs.get('log')) GM.Logger.setLevel(qs.get('log').toUpperCase());
  const logLines = [];
  GM.Logger.sinks.push((lv, line) => { logLines.push((lv === 'WARN' ? '⚠ ' : '') + line); if (logLines.length > 240) logLines.shift(); });
  const ulog = (kv, level = 'INFO') => GM.Logger.log('UI', level, kv); // [UI] [시각] key=value
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 저장소 없음: 무시 */ } };

  // ---------- 사운드: WebAudio 합성 (파일 없음). 첫 클릭에서 컨텍스트 생성 ----------
  const sfx = (() => {
    let ac = null, master = null, on = lsGet('gm.snd') !== '0';
    function ctx() {
      if (!on) return null;
      if (ac === null) { try { const C = window.AudioContext || window.webkitAudioContext; ac = new C(); master = ac.createGain(); master.gain.value = 0.32; master.connect(ac.destination); } catch (e) { ac = false; } }
      if (!ac) return null;
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      return ac;
    }
    function tone(f, dur, o = {}) { // o: type, vol, delay, to(슬라이드 목표 Hz)
      const a = ctx(); if (!a) return;
      const t0 = a.currentTime + (o.delay || 0), osc = a.createOscillator(), g = a.createGain();
      osc.type = o.type || 'square'; osc.frequency.setValueAtTime(f, t0); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(o.vol || 0.18, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g); g.connect(master); osc.start(t0); osc.stop(t0 + dur + 0.03);
    }
    function noise(dur, o = {}) { // 카드 스치는 소리용 필터드 노이즈
      const a = ctx(); if (!a) return;
      const t0 = a.currentTime + (o.delay || 0), n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = a.createBufferSource(), flt = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf; flt.type = 'bandpass'; flt.frequency.value = o.f || 2400; flt.Q.value = 0.9; g.gain.value = o.vol || 0.35;
      src.connect(flt); flt.connect(g); g.connect(master); src.start(t0);
    }
    const seq = (notes, step, o = {}) => notes.forEach((f, i) => tone(f, o.dur || step * 1.6, { ...o, delay: i * step }));
    return {
      get on() { return on; }, unlock() { ctx(); },
      toggle() { on = !on; lsSet('gm.snd', on ? '1' : '0'); if (on) { ctx(); tone(660, 0.08, { type: 'triangle' }); } return on; },
      click() { tone(520, 0.05, { type: 'square', vol: 0.1, to: 380 }); },
      select() { tone(760, 0.05, { type: 'triangle', vol: 0.12 }); },
      deal(n = 1) { for (let i = 0; i < n; i++) noise(0.07, { delay: i * 0.07, f: 2600 + i * 120, vol: 0.28 }); },
      flip() { noise(0.12, { f: 1800, vol: 0.32 }); tone(300, 0.12, { type: 'triangle', vol: 0.1, to: 520 }); },
      win() { seq([523, 659, 784], 0.07, { type: 'square', vol: 0.14 }); },
      lose() { seq([392, 311, 233], 0.1, { type: 'sawtooth', vol: 0.12, dur: 0.16 }); },
      tie() { tone(440, 0.14, { type: 'triangle', vol: 0.14 }); tone(440, 0.14, { type: 'triangle', vol: 0.14, delay: 0.16 }); },
      gameWin() { seq([523, 659, 784, 1047, 1319], 0.1, { type: 'square', vol: 0.15, dur: 0.22 }); },
      gameLose() { seq([330, 277, 233, 175], 0.16, { type: 'sawtooth', vol: 0.13, dur: 0.26 }); },
      coin() { tone(1568, 0.5, { type: 'sine', vol: 0.14, to: 1500 }); tone(2093, 0.4, { type: 'sine', vol: 0.08, delay: 0.04 }); },
      coinLand() { tone(1200, 0.08, { type: 'triangle', vol: 0.16 }); tone(900, 0.08, { type: 'triangle', vol: 0.14, delay: 0.09 }); tone(1100, 0.2, { type: 'sine', vol: 0.12, delay: 0.18 }); },
      alert() { tone(220, 0.16, { type: 'sawtooth', vol: 0.13 }); tone(165, 0.22, { type: 'sawtooth', vol: 0.13, delay: 0.17 }); },
      cheat() { tone(180, 0.18, { type: 'sawtooth', vol: 0.1, to: 90 }); noise(0.1, { f: 900, vol: 0.18, delay: 0.05 }); },
      item() { seq([880, 1175, 1568], 0.06, { type: 'triangle', vol: 0.14 }); },
      hit() { seq([659, 988, 1319], 0.06, { type: 'square', vol: 0.15 }); },
      miss() { tone(300, 0.2, { type: 'sawtooth', vol: 0.12, to: 140 }); },
      ready() { tone(600, 0.06, { type: 'triangle', vol: 0.12 }); tone(900, 0.08, { type: 'triangle', vol: 0.12, delay: 0.07 }); },
      shuffle() { for (let i = 0; i < 6; i++) noise(0.06, { delay: i * 0.05, f: 2000 + (i % 3) * 500, vol: 0.25 }); },
    };
  })();

  const REASON = { skill_limit: `추가 스킬 ${GM.MAX_SKILLS}종 한도 초과`, gauge_full: '의심 게이지 가득', banned: '탐지당해 금지됨', used_this_round: '이번 라운드에 이미 사용', phase: '지금은 사용 불가', nothing_to_peek: '상대가 아직 패교환을 안 함', bad_card: '선택할 수 없는 카드',
    used: '이미 사용함', round_limit: '라운드당 아이템 1개', nothing: '지금은 효과 없음', not_owned: '보유하지 않음' };
  let m = null, setup = { specialty: null, items: [], hand: Math.min(8, Math.max(3, +qs.get('hand') || GM.HAND_DEFAULT)) };
  let sel = new Set(), mode = 'menu', notice = '', timer = null, logOpen = window.innerWidth >= 1280, logTab = 'feed';
  let prevHand = new Set(), prevSlot = ['', ''], lastVerdict = '', lastAlert = '', coinPhase = 'idle', coinTimer = null;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rl = (r) => (r === 0 ? '셔플 전' : `R${r}`);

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
        v = Math.floor(v * 6) / 6 * 0.6 + v * 0.4;
        const c = v < 0.34 ? mix(P[0], P[1], v / 0.34) : v < 0.67 ? mix(P[1], P[2], (v - 0.34) / 0.33) : mix(P[2], P[3], (v - 0.67) / 0.33);
        d[p++] = c[0]; d[p++] = c[1]; d[p++] = c[2]; d[p++] = 255;
      }
      cx.putImageData(img, 0, 0);
    }
    paint(0);
    if (!reduceMotion) { let last = 0; (function loop(ms) { if (ms - last > 45) { last = ms; paint(ms); } requestAnimationFrame(loop); })(0); }
  })();

  // CRT / 소리 토글
  document.body.classList.toggle('nocrt', lsGet('gm.crt') === '0');
  document.getElementById('crtbtn').addEventListener('click', () => { const off = document.body.classList.toggle('nocrt'); lsSet('gm.crt', off ? '0' : '1'); });
  const sndBtn = document.getElementById('sndbtn');
  const syncSnd = () => { sndBtn.textContent = sfx.on ? '소리 켬' : '소리 끔'; sndBtn.setAttribute('aria-pressed', String(sfx.on)); };
  sndBtn.addEventListener('click', () => { sfx.toggle(); syncSnd(); }); syncSnd();

  // ---------- 흐름 ----------
  function beginMatch() {
    clearTimeout(timer); clearTimeout(coinTimer);
    const seed = qs.get('seed') ? +qs.get('seed') : Date.now() % 1e9;
    const tmp = { rng: GM.mulberry32(seed ^ 0x9e3779b9) };
    const aiItems = GM.AI.chooseItems(tmp);
    m = GM.createMatch({ seed, handSize: setup.hand, loadouts: [{ specialty: setup.specialty }, GM.AI.randomLoadout(tmp)], items: [setup.items.slice(), aiItems] });
    coinPhase = 'idle'; lastVerdict = ''; lastAlert = '';
    ulog({ event: 'match_start', seed, hand: setup.hand, specialty: setup.specialty, items: setup.items.join(','), version: 'v0.5.0' });
  }
  function beginGame() { clearTimeout(timer); sel.clear(); mode = 'menu'; notice = ''; prevHand = new Set(); prevSlot = ['', '']; GM.startGame(m); }
  function aiStep() { // 동시 진행: 내가 뭘 하든 AI도 자기 행동을 독립적으로 진행. 먼저 끝낸 쪽이 기다린다
    clearTimeout(timer); const mm = m; if (!mm || !mm.g || !GM.AI.needsAct(mm, 1)) return;
    const delay = mm.g.phase === 'pick' ? 800 + Math.random() * 900 : 500 + Math.random() * 400; // 연출용 지연(게임 RNG 아님)
    timer = setTimeout(() => { if (m !== mm) return; const ph = mm.g.phase; GM.AI.act(mm, 1); ulog({ ai: 'act', game: mm.g.no, round: mm.g.round, from: ph, to: mm.g.phase }, 'DEBUG'); render(); aiStep(); }, delay);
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
  const ccard = (id, o = {}) => { // 속임수 카드
    const c = CHEATS[id], spec = o.spec;
    return `<button type="button" class="cc ${c.cat} ${o.on ? 'on' : ''}" data-act="${o.act}" data-id="${id}" ${o.off ? 'disabled' : ''}>
      ${spec ? '<span class="star">★ 특기</span>' : ''}<span class="cat">${CAT[c.cat].name}</span><span class="nm">${c.name}</span>
      <span class="ds">${c.desc}</span><span class="cost">${spec ? '의심행동 없음 · 게이지 0' : `게이지 +${c.cost}`}</span>${o.why ? `<span class="why">${o.why}</span>` : ''}</button>`;
  };
  const icard = (id, o = {}) => { // 아이템 카드
    const it = ITEMS[id];
    return `<button type="button" class="cc item ${o.on ? 'on' : ''}" data-act="${o.act}" data-id="${id}" ${o.off ? 'disabled' : ''}>
      ${o.on ? '<span class="star">선택됨</span>' : ''}<span class="cat">일회용</span><span class="nm">${it.name}</span><span class="ds">${it.desc}</span>
      <span class="cost">${it.phases.length === 4 ? '언제든 사용' : it.phases.map((p) => ({ prep: '행동 선택', review: '확인', pick: '선택', tamper: '공개 전' }[p])).join(' · ')}</span>${o.why ? `<span class="why">${o.why}</span>` : ''}</button>`;
  };

  function feedHtml() {
    const out = [];
    for (const e of m.feed.slice(-160)) {
      const text = e.side === 0 ? e.priv : e.side === 1 ? e.pub : e.pub; if (text == null) continue; // 상대에게 숨겨진 정보는 상대 행동 줄에 표시하지 않음
      out.push(`<div class="fl ${e.side === 0 ? 'me' : e.side === 1 ? 'foe' : 'sys'}">${esc(text)}</div>`);
    }
    return out.join('');
  }

  // ---------- 타이틀 / 동전 ----------
  function renderTitle() {
    $app.className = '';
    const word = (t, cls) => [...t].map((ch, i) => `<span class="${cls}" style="--i:${i}">${ch}</span>`).join('');
    const full = setup.items.length >= GM.ITEM_SLOTS;
    $app.innerHTML = `<div class="title">
      <div class="big-logo" role="heading" aria-level="1" aria-label="Gamble Mind">${word('GAMBLE', 'g')}<span style="width:.5em"></span>${word('MIND', 'r')}</div>
      <div class="sub">상대 몰래 속임수를 쓰고, 상대의 속임수를 잡아내는 1:1 카드 대결. 양쪽 모두 킹과 에이스를 들고 시작하며, 모든 행동은 동시에 진행됩니다.</div>
      <div class="zone-lbl big">① 특기 스킬 1개 · 의심행동이 보이지 않고 게이지에도 영향이 없습니다</div>
      <div class="ccards">${CHEAT_IDS.map((id) => ccard(id, { act: 'set-spec', on: setup.specialty === id, spec: setup.specialty === id })).join('')}</div>
      <div class="zone-lbl big">② 일회용 아이템 최대 ${GM.ITEM_SLOTS}개 (${setup.items.length}/${GM.ITEM_SLOTS}) · 매치 동안 1번씩, 라운드당 1개</div>
      <div class="ccards">${ITEM_IDS.map((id) => { const on = setup.items.includes(id); return icard(id, { act: 'toggle-item', on, off: !on && full }); }).join('')}</div>
      <div class="stepper">숫자패 <button type="button" class="btn mini" data-act="hs-dec" aria-label="숫자패 줄이기">−</button><output>${setup.hand}</output><button type="button" class="btn mini" data-act="hs-inc" aria-label="숫자패 늘리기">+</button><span style="color:var(--mut);font-size:13px">(3~8장)</span></div>
      ${btn('red big', 'start-match', '매치 시작', { off: !setup.specialty, sub: setup.specialty ? '먼저 동전을 던집니다' : '특기를 먼저 고르세요' })}
      <details class="panel rules"><summary>규칙 요약</summary><p>동전 던지기를 맞힌 쪽이 선공/후공을 고르고, 이후 게임마다 교대합니다. 덱은 2~9 × 4무늬(32장), 숫자패 N장과 킹·에이스를 모두 받습니다. 숫자 &lt; 킹 &lt; 에이스 &lt; 숫자. 숫자패는 진 쪽만 소모되고 무승부면 둘 다 소모됩니다. 킹이나 에이스가 지면 그 게임을 집니다. 3게임을 먼저 이기면 매치 승리.<br><br>진행은 순서 없이 동시입니다. 행동 선택(속임수·아이템·의심행동) → 셔플 → 발각 여부·의심행동·탐지 → 카드 동시 선택(먼저 고른 쪽이 대기) → 공개 전 확인 → 공개. 연구/교육용 프로토타입이며 실제 도박이나 투자 조언이 아닙니다.</p></details>
    </div>`;
  }

  function renderCoin() {
    $app.className = '';
    const st = m.stage, flipping = coinPhase === 'flip', done = coinPhase === 'done' || st === 'order' && !flipping || st === 'play';
    let body = '', title = '';
    if (st === 'coin') {
      title = '동전 던지기'; body = `<p>앞면이나 뒷면을 맞히면 <b>선공/후공</b>을 직접 고릅니다.</p><div class="row-actions">${btn('orange', 'coin-guess', '앞면', { id: 'H' })}${btn('blue', 'coin-guess', '뒷면', { id: 'T' })}</div>`;
    } else if (flipping) { title = '동전이 돌아갑니다…'; body = `<p>내 선택: ${m.coinGuess === 'H' ? '앞면' : '뒷면'}</p>`; }
    else if (st === 'order') {
      title = `${m.coin === 'H' ? '앞면' : '뒷면'}!`;
      body = m.coinWinner === 0 ? `<p>맞혔습니다. 선공과 후공 중 고르세요.</p><div class="row-actions">${btn('red', 'order', '선공', { id: 'first' })}${btn('blue', 'order', '후공', { id: 'second' })}</div>` : '<p>빗나갔습니다. 상대가 순서를 고르는 중…</p>';
    } else {
      title = m.coinWinner === 0 ? '내가 순서를 골랐습니다' : '상대가 순서를 골랐습니다';
      body = `<p>1게임 선공: <b>${m.first === 0 ? '나' : '상대'}</b> · 이후 게임마다 교대합니다.</p><div class="row-actions">${btn('orange big', 'begin-game', '게임 시작')}</div>`;
    }
    $app.innerHTML = `<div class="title"><div class="panel coinbox"><div class="coin ${flipping ? 'flip' + (m.coin === 'T' ? 'T' : 'H') : done && m.coin ? (m.coin === 'T' ? 'showT' : 'showH') : ''}" aria-hidden="true"><div class="cf f">앞</div><div class="cf b">뒤</div></div><h2>${title}</h2>${body}</div></div>`;
  }

  // ---------- 메인 렌더 ----------
  function render() {
    if (!m) return renderTitle();
    if (!m.g) return renderCoin();
    const g = m.g, ph = g.phase, mine = GM.allCards(g, 0), foeN = GM.allCards(g, 1).length;
    const win = GM.WINDOWS.includes(ph), canSelPick = ph === 'pick' && g.picks[0] === null;
    const foeVisible = GM.visibleFoeActs(m, 0), acc = GM.canAccuse(m, 0), blindMode = foeVisible.length === 0, canF = GM.canFake(m, 0);
    if ((mode === 'accuse' && acc) || (mode === 'cheat-swap' && (ph !== 'tamper' || g.done[0])) || ((mode === 'cheat' || mode === 'item') && g.done[0]) || (mode === 'accuse' && !win)) mode = 'menu';
    for (const id of [...sel]) if (!mine.some((c) => c.id === id)) sel.delete(id);
    if (!canSelPick && mode !== 'cheat-swap') sel.clear();
    const role = (s) => (s === g.first ? '선공' : '후공');
    const showFoePick = ph === 'result' || ph === 'gameover';
    let sound = null;

    // 내 패: 제출한 카드는 슬롯으로 이동 (결과 이후엔 전체 표시)
    const hand = (ph === 'pick' || ph === 'tamper') && g.picks[0] ? mine.filter((c) => c.id !== g.picks[0].id) : mine;
    const canSel = (canSelPick && mode === 'menu') || mode === 'cheat-swap';
    let newCards = 0;
    const handHtml = hand.map((c, i) => { const fresh = !prevHand.has(c.id); if (fresh) newCards++; return card3d(c, { ...fanPos(i, hand.length, 3.4, 1.7), i, can: canSel, sel: sel.has(c.id), deal: fresh }); }).join('');
    prevHand = new Set(hand.map((c) => c.id));
    if (newCards > 0) sound = () => (g.round === 0 ? sfx.shuffle() : sfx.deal(Math.min(newCards, 6)));

    const foeRemain = Math.max(0, foeN - (g.picks[1] && !showFoePick ? 1 : 0));
    const foeFan = Array.from({ length: foeRemain }, (_, i) => card3d(null, { ...fanPos(i, foeRemain, -2.2, -0.8), i, back: true })).join('');
    const seen = GM.allCards(g, 1).filter((c) => g.known[0].has(c.id));
    const peekHtml = seen.length ? `<div class="peek-row"><span class="zone-lbl">엿본 패</span>${seen.map((c, i) => card3d(c, { i, peeked: true })).join('')}</div>` : '';

    // 슬롯 (상대, 나)
    const k1 = g.picks[1] ? g.picks[1].id + (showFoePick ? 'F' : 'B') : '', k0 = g.picks[0] ? g.picks[0].id : '';
    const flip1 = !!k1 && k1 !== prevSlot[1] && showFoePick;
    const foeSlot = g.picks[1] ? card3d(g.picks[1], { back: !showFoePick, deal: k1 !== prevSlot[1] && !showFoePick, flip: flip1 }) : '';
    const mySlot = g.picks[0] ? card3d(g.picks[0], { deal: k0 !== prevSlot[0] }) : '';
    prevSlot = [k0, k1];
    if (flip1) sound = () => sfx.flip();
    const foeReadyTag = g.picks[1] && !g.picks[0] && ph === 'pick' ? ' ready' : '';

    // 결과 배너
    let verdict = '', vKey = '';
    if (showFoePick && g.result) {
      const r = g.result; vKey = `${g.no}-${g.round}-${ph}`;
      const cls = r.winner === 0 ? 'win' : r.winner === 1 ? 'lose' : 'tie';
      const head = r.winner === null ? '무승부 · 둘 다 소모' : r.winner === 0 ? '라운드 승리 · 상대 카드 소모' : '라운드 패배 · 내 카드 소모';
      const extra = [r.shielded.length ? `방패 발동: ${r.shielded.map((s) => (s === 0 ? '내' : '상대')).join('·')} 숫자패 보호` : '', r.doubled ? `더블 다운: ${r.doubled.side === 0 ? '내' : '상대'} ${GM.cname(r.doubled.card)} 추가 소모` : ''].filter(Boolean).join(' / ');
      const tail = r.gameWinner !== null ? `<small>${r.gameWinner === 0 ? '게임 승리!' : '게임 패배…'} 매치 ${m.wins.join(' : ')}${m.over ? (m.winner === 0 ? ' · 매치 우승' : ' · 매치 패배') : ''}</small>` : r.draw ? '<small>양쪽 카드 소진 · 무승부 게임 (점수 변동 없음)</small>' : '';
      verdict = `<div class="verdict ${cls} ${vKey !== lastVerdict ? 'pop' : ''}">${head}${extra ? `<small>${esc(extra)}</small>` : ''}${tail}</div>`;
      if (vKey !== lastVerdict) { const rr = r; sound = () => { rr.winner === 0 ? sfx.win() : rr.winner === 1 ? sfx.lose() : sfx.tie(); if (rr.gameWinner !== null) setTimeout(() => (rr.gameWinner === 0 ? sfx.gameWin() : sfx.gameLose()), 500); }; }
    }
    const freshVerdict = vKey && vKey !== lastVerdict; lastVerdict = vKey;

    // 힌트 / 버튼 독
    const waitFoe = (txt) => `<span class="wait">${txt}</span>`;
    let hint = '', main = '';
    if (mode === 'cheat-swap') { hint = '교체할 카드를 손패에서 1장 고르세요'; main = btn('red', 'swap-do', '바꿔치기 확정', { off: sel.size !== 1 }) + btn('', 'back', '취소'); }
    else if (ph === 'prep') { hint = g.done[0] ? waitFoe('행동 선택 완료 · 상대를 기다리는 중…') : '셔플 전 행동을 고르세요 (속임수·아이템·의심행동). 끝나면 준비 완료 — 상대도 동시에 고르는 중입니다'; main = btn('orange', 'confirm', '준비 완료', { off: g.done[0], sub: '둘 다 끝나면 동시에 셔플' }); }
    else if (ph === 'review') { hint = g.done[0] ? waitFoe('확인 완료 · 상대 확인 중…') : '셔플 완료. 발각 여부와 상대의 의심행동을 확인하고 탐지하거나 넘어가세요'; main = btn('orange', 'confirm', '확인 완료', { off: g.done[0], sub: '탐지 여부를 정했으면' }); }
    else if (ph === 'pick') {
      if (g.picks[0] === null) {
        const nums = [...sel].filter((id) => /^[♠♥♦♣]/.test(id)).length;
        hint = g.picks[1] ? '⚡ 상대는 이미 카드를 골랐습니다' : sel.size === 0 ? '카드를 눌러 고르세요 · 1장이면 제출, 숫자패는 여러 장 교환 가능 (상대도 동시에 고르는 중)' : sel.size === 1 ? '이 카드를 제출하거나 교환할 수 있습니다' : `${sel.size}장 선택 · 교환만 가능합니다 (제출은 1장)`;
        main = btn('red', 'submit', '카드 제출', { off: sel.size !== 1 }) + btn('blue', 'exchange', '패교환', { off: !(sel.size >= 1 && nums === sel.size && g.exchangeLeft[0] > 0), sub: `남은 ${g.exchangeLeft[0]}회` });
      } else { hint = waitFoe('카드 제출 완료 · 상대가 고르는 중…'); main = btn('', 'none', '상대 대기', { off: true }); }
    }
    else if (ph === 'tamper') { hint = g.done[0] ? waitFoe('공개 준비 완료 · 상대 확인 중…') : '공개 전 마지막 확인: 속임수·탐지·아이템을 쓴 뒤 결과 공개를 누르세요'; main = btn('orange', 'confirm', '결과 공개', { off: g.done[0], sub: '둘 다 준비되면 공개' }); }
    else if (ph === 'result') main = btn('orange', 'next', '다음 라운드');
    else if (ph === 'gameover') main = m.over ? btn('red', 'restart', m.winner === 0 ? '매치 승리 · 새 매치' : '매치 패배 · 새 매치') : btn('orange', 'nextgame', '다음 게임', { sub: '선공/후공 교대' });
    let extra = '';
    const act = mode !== 'cheat-swap' && !g.done[0] && ['prep', 'review', 'pick', 'tamper'].includes(ph);
    if (act) {
      if (ph !== 'review') extra += btn('purple', 'go-cheat', '속임수', { sub: '스킬 목록' }) + btn('', 'fake', '의심행동', { off: !canF, sub: canF ? '연막 (게이지 ≤2)' : '지금은 불가' });
      if (win) extra += btn('green', 'go-accuse', blindMode ? '무관 탐지' : '탐지', { off: acc !== null, sub: acc === null ? (blindMode ? '매치 1회 · 특기도 적중' : `남은 ${m.detectsLeft[0]}회`) : (foeVisible.length || !m.blindUsed[0] ? '지금은 불가' : '무관 탐지 사용함') });
      const left = m.items[0].filter((id) => !m.itemsUsed[0].has(id)).length;
      extra += btn('orange', 'go-item', '아이템', { off: left === 0, sub: left ? `남은 ${left}개` : '모두 사용' });
      extra = `<span class="sep"></span>` + extra;
    }

    // 트레이 / 모달
    let overlay = '';
    if (mode === 'cheat') {
      const used = [...m.skills[0]].map((i) => CHEATS[i].name).join(', ') || '없음';
      overlay = `<div class="ov"><div class="panel tray"><h2>속임수 사용</h2><div class="sub">★특기는 항상 사용 가능합니다. 추가 스킬 사용: ${esc(used)} (${m.skills[0].size}/${GM.MAX_SKILLS}종). 사용 시 의심 게이지가 오르고 발각률 = 게이지÷5 (지금 ${Math.round(m.gauge[0] / GM.GAUGE_MAX * 100)}%). 의심행동은 셔플 뒤 확인 구간에서 상대에게 공개됩니다.</div>
        <div class="ccards">${CHEAT_IDS.map((id) => { const why = GM.checkCheat(m, 0, id); return ccard(id, { act: 'cheat', spec: m.loadout[0].specialty === id, off: !!why, why: why ? REASON[why] || why : '' }); }).join('')}</div>
        <div class="row-actions">${btn('', 'back', '닫기')}</div></div></div>`;
    } else if (mode === 'item') {
      overlay = `<div class="ov"><div class="panel tray"><h2>일회용 아이템</h2><div class="sub">매치 동안 아이템마다 1번씩, 한 라운드에 1개까지 쓸 수 있습니다. 아이템은 속임수가 아니므로 게이지가 오르지 않고 의심행동도 나오지 않습니다. 상대에게는 사용 사실만 보입니다.</div>
        <div class="ccards">${m.items[0].map((id) => { const why = GM.checkItem(m, 0, id); return icard(id, { act: 'item', off: !!why, why: why ? REASON[why] || why : '' }); }).join('') || '<div class="sub">보유한 아이템이 없습니다</div>'}</div>
        <div class="row-actions">${btn('', 'back', '닫기')}</div></div></div>`;
    } else if (mode === 'accuse') {
      overlay = `<div class="ov"><div class="panel tray"><h2>${blindMode ? '무관 탐지' : '탐지'}</h2><div class="sub">상대가 쓴 속임수를 고르세요. 맞히면 그 속임수가 금지되고, 빗나가면 탐지 횟수가 줄어듭니다 (남은 ${m.detectsLeft[0]}회). ${blindMode ? '무관 탐지는 매치에 1번, 숨은 특기도 적중할 수 있습니다.' : ''}</div>
        <div class="ccards">${CHEAT_IDS.map((id) => ccard(id, { act: 'accuse' })).join('')}</div><div class="row-actions">${btn('', 'back', '닫기')}</div></div></div>`;
    }
    const pending = acc === null && win ? foeVisible.filter((a) => !a.prompted) : [];
    if (pending.length && !overlay) {
      overlay = `<div class="ov"><div class="panel tray" style="max-width:460px;text-align:center"><h2>⚠ 의심스러운 행동</h2><div class="sub" style="font-size:16px;color:var(--cream)">${pending.map((a) => `${rl(a.round)} · 상대가 ${CAT[a.cat].action}`).join('<br>')}</div><div class="sub">속임수를 탐지할까요? (남은 ${m.detectsLeft[0]}회 · 빗나가면 −1)</div><div class="row-actions">${btn('green', 'ask-yes', '탐지한다')}${btn('', 'ask-no', '넘어간다')}</div></div></div>`;
      const key = pending.map((a) => `${a.round}${a.cat}${a.side}`).join(','); if (key !== lastAlert) { lastAlert = key; sound = () => sfx.alert(); }
    }

    const bn = (i) => CHEATS[i].name;
    const myBan = [...m.banned[0]].map(bn).join(', '), foeBan = [...m.banned[1]].map(bn).join(', ');
    const myItems = m.items[0].map((id) => `<span class="itag ${m.itemsUsed[0].has(id) ? 'used' : ''}" title="${esc(ITEMS[id].desc)}">${ITEMS[id].name}</span>`).join('') || '<span class="kv">없음</span>';
    const foeItemsLeft = m.items[1].filter((id) => !m.itemsUsed[1].has(id)).length;
    const sc = g.scout[0] ? `<div class="kv"><span>정찰 <b>평균 ${g.scout[0].avg} · 최고 ${g.scout[0].max}</b> (${rl(g.scout[0].round)})</span></div>` : '';
    const logPanel = logOpen ? `<aside class="panel log"><div class="tabs">${btn('mini ' + (logTab === 'feed' ? 'blue' : ''), 'log-tab', '진행', { id: 'feed' })}${btn('mini ' + (logTab === 'dbg' ? 'blue' : ''), 'log-tab', `디버그 ${logLines.length}`, { id: 'dbg' })}${btn('mini', 'toggle-log', '닫기')}</div>${logTab === 'feed' ? `<div id="feed">${feedHtml()}</div>` : `<div id="dbg">${esc(logLines.slice(-110).join('\n'))}</div>`}</aside>` : '';
    const phaseName = { prep: '행동 선택', review: '발각·탐지', pick: '카드 선택', tamper: '공개 전 확인', result: '결과', gameover: '게임 종료' }[ph];

    $app.className = logOpen ? 'has-log' : '';
    $app.innerHTML = `
    <aside class="side">
      <div class="logo">GAMBLE<br>MIND<small>UI v0.5.0 · core ${GM.VERSION}<br>시드 ${m.seed} · 연구/교육용</small></div>
      <div class="panel blindbox"><div class="t">게임 ${g.no} · ${g.round === 0 ? '시작' : 'R' + g.round}</div><div class="phase">${phaseName}</div>
        <div class="roles"><div class="role ${g.first === 0 ? 'adv' : 'dis'}"><span>나</span><b>${role(0)}</b></div><div class="role ${g.first === 1 ? 'adv' : 'dis'}"><span>상대</span><b>${role(1)}</b></div></div></div>
      <div class="panel"><div class="score"><span class="a">${m.wins[0]}</span><span>:</span><span class="b">${m.wins[1]}</span></div><div class="sub">선취 ${m.goal}승</div></div>
      <div class="panel"><div class="who me">나</div><div class="gauge" title="의심 게이지">${chips(m.gauge[0], GM.GAUGE_MAX)}</div>
        <div class="kv"><span>발각률 <b>${Math.round(m.gauge[0] / GM.GAUGE_MAX * 100)}%</b></span><span>탐지 <b>${m.detectsLeft[0]}/2</b></span></div>
        <div class="kv"><span>★특기 <b>${CHEATS[m.loadout[0].specialty].name}</b></span></div>
        <div class="kv"><span>추가 <b>${m.skills[0].size}/${GM.MAX_SKILLS}</b>${m.skills[0].size ? ` · ${[...m.skills[0]].map(bn).join(', ')}` : ''}</span></div>${myBan ? `<div class="kv"><span>금지됨 <b>${myBan}</b></span></div>` : ''}
        <div class="items">${myItems}</div></div>
      <div class="panel"><div class="who foe">상대</div><div class="gauge">${chips(m.gauge[1], GM.GAUGE_MAX)}</div>
        <div class="kv"><span>발각률 <b>${Math.round(m.gauge[1] / GM.GAUGE_MAX * 100)}%</b></span><span>탐지 <b>${m.detectsLeft[1]}/2</b></span></div>
        <div class="kv"><span>추가스킬 <b>${m.skills[1].size}/${GM.MAX_SKILLS}</b></span><span>아이템 <b>${foeItemsLeft}개 남음</b></span></div>${foeBan ? `<div class="kv"><span>금지시킴 <b>${foeBan}</b></span></div>` : ''}${sc}</div>
      <div class="sidebtns">${btn('mini', 'toggle-log', logOpen ? '기록 닫기' : '기록')}${btn('mini', 'restart', '새 매치')}</div>
    </aside>
    <main class="stage">
      <section><div class="zone-lbl">상대 · ${foeRemain}장 남음</div><div class="foe-fan">${foeFan}</div>${peekHtml}</section>
      <section class="felt ${freshVerdict ? 'shake' : ''}">
        <div class="slots"><div class="slot${foeReadyTag}"><span class="tag">${foeReadyTag ? '상대 선택 완료' : '상대'}</span>${foeSlot}</div><span class="vs">VS</span><div class="slot${g.picks[0] && !g.picks[1] && ph === 'pick' ? ' wait' : ''}"><span class="tag">나</span>${mySlot}</div></div>
        ${verdict}${foeVisible.length ? `<div class="sus">⚠ 상대의 의심행동: ${foeVisible.map((a) => `${rl(a.round)} ${CAT[a.cat].action}`).join(' / ')}</div>` : ''}
        <div class="notice">${esc(notice)}</div>
      </section>
      <section><div class="zone-lbl">내 패 · ${role(0)} · 킹과 에이스 보유</div><div class="hand-fan">${handHtml}</div></section>
      <section class="dock"><div class="hint">${hint}</div><div class="btns">${main}${extra}</div></section>
    </main>${logPanel}${overlay}`;
    const f = document.getElementById('feed') || document.getElementById('dbg'); if (f) f.scrollTop = f.scrollHeight;
    if (sound) sound();
  }

  // ---------- 이벤트 ----------
  function onAct(t) {
    const act = t.dataset.act, id = t.dataset.id; notice = '';
    sfx.unlock(); if (act === 'card') sfx.select(); else if (!['none'].includes(act)) sfx.click();
    if (act === 'set-spec') { setup.specialty = id; return renderTitle(); }
    if (act === 'toggle-item') { const i = setup.items.indexOf(id); if (i >= 0) setup.items.splice(i, 1); else if (setup.items.length < GM.ITEM_SLOTS) setup.items.push(id); return renderTitle(); }
    if (act === 'hs-dec' || act === 'hs-inc') { setup.hand = Math.min(8, Math.max(3, setup.hand + (act === 'hs-inc' ? 1 : -1))); return renderTitle(); }
    if (act === 'start-match') { beginMatch(); return render(); }
    if (act === 'restart') { clearTimeout(timer); clearTimeout(coinTimer); m = null; setup.specialty = null; setup.items = []; lastVerdict = ''; return render(); }
    if (act === 'toggle-log') { logOpen = !logOpen; return render(); }
    if (act === 'log-tab') { logTab = id; return render(); }
    if (!m) return;
    if (act === 'coin-guess') { // 동전 던지기: 맞히면 내가 순서 선택, 아니면 상대가 선택
      const mm = m; mm.coinGuess = id; const r = GM.tossCoin(mm, id); ulog({ act, guess: id, coin: r.coin, winner: r.winner }); coinPhase = 'flip'; sfx.coin(); render();
      clearTimeout(coinTimer); coinTimer = setTimeout(() => { if (m !== mm) return; coinPhase = 'done'; sfx.coinLand(); render();
        if (mm.coinWinner === 1) coinTimer = setTimeout(() => { if (m !== mm) return; GM.AI.chooseOrder(mm, 1); ulog({ ai: 'chooseOrder', first: mm.first }); sfx.ready(); render(); }, 1300); }, 1500);
      return;
    }
    if (act === 'order') { GM.chooseOrder(m, 0, id === 'first'); ulog({ act, first: m.first }); return render(); }
    if (act === 'begin-game') { beginGame(); render(); aiStep(); return; }
    const g = m.g;
    ulog({ act, id: id ?? '-', game: g.no, round: g.round, phase: g.phase, mode, sel: [...sel].join('') || '-' }, 'DEBUG');
    switch (act) {
      case 'confirm': { const r = GM.confirm(m, 0); if (r.ok) { sfx.ready(); } break; }
      case 'card': if (mode === 'cheat-swap') { sel.clear(); sel.add(id); } else if (sel.has(id)) sel.delete(id); else sel.add(id); break;
      case 'go-cheat': mode = 'cheat'; sel.clear(); break;
      case 'go-item': mode = 'item'; sel.clear(); break;
      case 'go-accuse': mode = 'accuse'; break;
      case 'back': mode = 'menu'; sel.clear(); break;
      case 'submit': { const [cid] = [...sel]; if (sel.size === 1 && GM.pick(m, 0, cid).ok) { sel.clear(); mode = 'menu'; sfx.deal(1); } break; }
      case 'exchange': { const r = GM.exchange(m, 0, [...sel]); if (!r.ok) notice = '교환할 수 없음: ' + r.reason; else sfx.deal(Math.min(r.drawn.length, 5)); sel.clear(); break; }
      case 'cheat':
        if (id === 'swap') { const why = GM.checkCheat(m, 0, 'swap'); if (why) { notice = '바꿔치기: ' + (REASON[why] || why); mode = 'menu'; break; } mode = 'cheat-swap'; sel.clear(); }
        else { const r = GM.useCheat(m, 0, id); notice = r.ok ? `${CHEATS[id].name} 사용${r.revealed && r.visible ? ' · ⚠ 의심행동이 상대에게 노출됨' : ''}` : '사용 불가: ' + (REASON[r.reason] || r.reason); if (r.ok) sfx.cheat(); mode = 'menu'; }
        break;
      case 'swap-do': { const r = GM.useCheat(m, 0, 'swap', [...sel][0]); notice = r.ok ? `바꿔치기 완료${r.visible ? ' · ⚠ 의심행동이 상대에게 노출됨' : ''}` : '사용 불가: ' + (REASON[r.reason] || r.reason); if (r.ok) sfx.cheat(); sel.clear(); mode = 'menu'; break; }
      case 'item': { const r = GM.useItem(m, 0, id); notice = r.ok ? `${ITEMS[id].name} 사용 · ${r.detail}` : '사용 불가: ' + (REASON[r.reason] || r.reason); if (r.ok) sfx.item(); mode = 'menu'; break; }
      case 'fake': { const r = GM.fakeAction(m, 0); notice = r.ok ? `의심행동만 함: ${CAT[r.cat].action}${r.revealed ? '' : ' (확인 구간에서 공개)'}` : '지금은 불가'; if (r.ok) sfx.cheat(); break; }
      case 'ask-yes': GM.visibleFoeActs(m, 0).forEach((a) => (a.prompted = true)); mode = 'accuse'; break;
      case 'ask-no': GM.visibleFoeActs(m, 0).forEach((a) => (a.prompted = true)); break;
      case 'accuse': { const r = GM.accuse(m, 0, id); mode = 'menu'; notice = r.hit ? `✔ 적중! 상대의 '${CHEATS[id].name}' 금지${r.blind ? ' (무관 탐지)' : ''}` : r.ok ? `✘ 빗나감 · 탐지 −1${r.fakeCaught ? ' · 상대의 가짜 의심행동이었음, 상대 게이지 −2' : ''}` : '탐지 불가: ' + r.reason; if (r.ok) (r.hit ? sfx.hit() : sfx.miss()); break; }
      case 'next': GM.nextRound(m); break;
      case 'nextgame': beginGame(); break;
    }
    render(); aiStep();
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
  window.__gm = { get m() { return m; }, setup, beginMatch, sfx };
})();
