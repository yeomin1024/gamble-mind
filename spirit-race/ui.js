// VERSION: v0.2.0 — 2026-12-16 — 파티 편성 패널, 상점 진열대(타 유저 판매 카드 구매), 설정 항목 추가 (1/2: 공통·설정·정비)
// v0.1.0 — 정령 레이스 UI: 정비/던전선택/5x5전투/결과/랭킹 연출
(function () {
  'use strict';
  const SR = globalThis.SR, L = SR.Logger, A = SR.ATTR_INFO, ATTRS = SR.ATTRS;
  const $ = (s, r) => (r || document).querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const G = { S: null, sel: [], hudMoney: 0, hudPower: 0, speed: 1, busy: false, newIds: new Set(), prevRanking: null, ui: { crt: true, sound: true }, lastResult: null };
  SR.G = G;

  // ─── 저장소 ──────────────────────────────────────────────
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { L.warn('DATA', { op: 'save', key: k, err: String(e), next: '브라우저 저장소 확인' }); } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
  };
  const loadCfg = () => store.get('sr_cfg', {});
  const saveGame = () => { if (G.S && !G.S.over) store.set('sr_save', G.S); };
  G.ui = Object.assign(G.ui, store.get('sr_ui', {}));

  // ─── 사운드(WebAudio 합성, 외부 파일 없음) ───────────────────
  const Snd = {
    ctx: null,
    tone(f, d, type, v, slide, delay) {
      if (!G.ui.sound) return;
      try {
        if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const c = this.ctx, t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
        o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
        g.gain.setValueAtTime(v || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
      } catch (e) { /* 오디오 불가 환경 무시 */ }
    },
    play(n) {
      const T = this.tone.bind(this);
      switch (n) {
        case 'click': T(520, 0.05, 'square', 0.04); break;
        case 'flip': T(300, 0.1, 'triangle', 0.08, 500); break;
        case 'good': [523, 659, 784, 1047].forEach((f, i) => T(f, 0.14, 'square', 0.05, 0, i * 0.08)); break;
        case 'bad': T(220, 0.3, 'sawtooth', 0.05, -120); break;
        case 'keep': T(300, 0.12, 'triangle', 0.06); break;
        case 'boom': T(140, 0.4, 'sawtooth', 0.08, -100); T(80, 0.5, 'square', 0.06, -40, 0.05); break;
        case 'coin': T(988, 0.07, 'square', 0.04); T(1319, 0.18, 'square', 0.04, 0, 0.07); break;
        case 'hit': T(200, 0.08, 'square', 0.05, -80); break;
        case 'heal': [523, 659].forEach((f, i) => T(f, 0.12, 'sine', 0.06, 0, i * 0.07)); break;
        case 'whoosh': T(200, 0.2, 'sine', 0.05, 600); break;
        case 'tick': T(700, 0.03, 'square', 0.025); break;
        case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) => T(f, 0.2, 'square', 0.06, 0, i * 0.12)); break;
        case 'lose': [392, 330, 262, 196].forEach((f, i) => T(f, 0.25, 'sawtooth', 0.05, 0, i * 0.18)); break;
      }
    },
  };

  // ─── FX 도우미 ──────────────────────────────────────────
  function floatText(target, text, cls, dx, dy) {
    if (!target) return;
    const r = target.getBoundingClientRect(), d = document.createElement('div');
    d.className = 'float ' + (cls || ''); d.textContent = text; d.style.position = 'fixed';
    d.style.left = r.left + r.width / 2 + (dx || 0) + 'px'; d.style.top = r.top + r.height / 2 + (dy || 0) + 'px';
    $('#fx').appendChild(d); setTimeout(() => d.remove(), 1000);
  }
  function burst(target, color, n) {
    if (!target) return;
    const r = target.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < (n || 16); i++) {
      const p = document.createElement('div'); p.className = 'particle';
      p.style.left = cx + 'px'; p.style.top = cy + 'px'; p.style.background = Array.isArray(color) ? color[i % color.length] : color;
      $('#fx').appendChild(p);
      const a = Math.random() * Math.PI * 2, dist = 40 + Math.random() * 90;
      p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist + 30}px) rotate(${Math.random() * 540}deg)`, opacity: 0 }],
        { duration: 600 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => p.remove();
    }
  }
  function countTo(elm, from, to, dur, fmt) {
    fmt = fmt || ((v) => Math.round(v).toLocaleString());
    const t0 = performance.now();
    (function f(t) {
      const k = Math.min(1, (t - t0) / (dur || 700)), e = 1 - Math.pow(1 - k, 3);
      elm.textContent = fmt(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }
  const popEl = (e) => { if (!e) return; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };

  // ─── 화면 맞춤 / HUD ─────────────────────────────────────
  function fit() {
    const s = Math.min(innerWidth / 1280, innerHeight / 720);
    $('#app').style.transform = `scale(${s})`;
  }
  function updateHud(anim) {
    const S = G.S;
    if (!S) { $('#hRound').textContent = '-'; $('#hMoney').textContent = '-'; $('#hPowerTxt').textContent = '- / -'; $('#hPowerBar').style.width = '0'; return; }
    const p = S.players[0], pw = SR.playerPower(S.cfg, p);
    $('#hRound').textContent = `${S.round} / ${S.cfg.maxRounds}`;
    if (anim !== false) {
      if (p.money !== G.hudMoney) { countTo($('#hMoney'), G.hudMoney, p.money, 600, (v) => Math.round(v).toLocaleString() + ' 💰'); popEl($('#hMoney')); }
      if (pw !== G.hudPower) {
        const d = pw - G.hudPower;
        floatText($('#hPowerTxt'), (d > 0 ? '▲ +' : '▼ ') + d, d > 0 ? 'good' : 'bad', 0, 24);
        countTo($('#hPowerTxt'), G.hudPower, pw, 700, (v) => `${Math.round(v).toLocaleString()} / ${S.cfg.targetPower.toLocaleString()}`);
      }
    } else {
      $('#hMoney').textContent = p.money.toLocaleString() + ' 💰';
      $('#hPowerTxt').textContent = `${pw.toLocaleString()} / ${S.cfg.targetPower.toLocaleString()}`;
    }
    G.hudMoney = p.money; G.hudPower = pw;
    $('#hPowerBar').style.width = Math.min(100, (pw / S.cfg.targetPower) * 100) + '%';
  }

  // ─── 모달 ───────────────────────────────────────────────
  function showModal(node) { const m = $('#modal'); m.innerHTML = ''; m.appendChild(node); m.classList.add('on'); }
  function closeModal() { const m = $('#modal'); m.classList.remove('on'); m.innerHTML = ''; L.listeners = L.listeners.filter((f) => f !== G.logListener); }
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const setScreen = (node) => { const s = $('#screen'); s.innerHTML = ''; node.classList.add('screen'); s.appendChild(node); return node; };
  function waitClick(btn) { return new Promise((res) => { btn.addEventListener('click', () => { Snd.play('click'); res(); }, { once: true }); }); }

  // ─── 카드 ───────────────────────────────────────────────
  function cardEl(c) {
    const hy = c.attrs.length > 1, e = document.createElement('div');
    e.className = 'card ' + (hy ? 'hybrid' : c.attrs[0]); e.dataset.id = c.id;
    if (hy) { e.style.setProperty('--ha', A[c.attrs[0]].color); e.style.setProperty('--hb', A[c.attrs[1]].color); }
    const nm = c.attrs.map((a) => A[a].name).join('') + (hy ? ' ✦' : '');
    e.innerHTML = `<div class="ci">${c.attrs.map((a) => A[a].icon).join('')}</div><div class="cs">${c.stack}</div>` +
      `<div class="pips">${'★'.repeat(Math.min(c.stack, 14))}</div><div class="cn">${nm}</div><div class="cp">⚔ ${Math.round(SR.cardPower(G.S.cfg, c))}</div>`;
    return e;
  }
  document.addEventListener('mousemove', (ev) => {
    const c = ev.target.closest && ev.target.closest('.card:not(.back)');
    document.querySelectorAll('.card.tilt').forEach((x) => { if (x !== c) { x.classList.remove('tilt'); x.style.removeProperty('--rx'); x.style.removeProperty('--ry'); } });
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.classList.add('tilt');
    c.style.setProperty('--ry', ((ev.clientX - r.left) / r.width - 0.5) * 22 + 'deg');
    c.style.setProperty('--rx', -((ev.clientY - r.top) / r.height - 0.5) * 22 + 'deg');
  });

  // ─── 타이틀 / 규칙 ──────────────────────────────────────
  function renderTitle() {
    G.S = null; updateHud(false);
    const sv = store.get('sr_save', null), hasSave = !!sv && sv.version === SR.VERSION;
    const n = h(`<div class="title">
      <div class="deco"><span>💧</span><span>🔥</span><span>🌿</span></div>
      <h1>정령 레이스</h1>
      <div class="sub">물·불·풀 정령 카드를 뽑고, 키우고, 합성해서<br>목표 전투력에 <b style="color:#fcd34d">가장 먼저</b> 도달하세요. 총 ${SR.DEFAULT_CONFIG.playerCount}명 중 AI ${SR.DEFAULT_CONFIG.playerCount - 1}명과의 승부.<br><small>※ 연구/교육용 프로토타입 · 실제 도박/금융 조언이 아닙니다 · ${SR.VERSION}</small></div>
      <div class="row"><button class="btn big green" id="tNew">새 게임</button>${hasSave ? '<button class="btn big gold" id="tCont">이어하기</button>' : ''}</div>
      <div class="row"><button class="btn gray" id="tRules">게임 방법</button><button class="btn gray" id="tSet">설정</button></div></div>`);
    setScreen(n);
    $('#tNew').onclick = () => { Snd.play('click'); startNewGame(); };
    if ($('#tCont')) $('#tCont').onclick = () => { Snd.play('click'); resumeGame(); };
    $('#tRules').onclick = () => { Snd.play('click'); showRules(); };
    $('#tSet').onclick = () => { Snd.play('click'); showSettings(); };
  }
  function showRules() {
    const b = h(`<div class="mbox" style="width:760px"><h2>게임 방법</h2><div class="body" style="line-height:1.75;font-size:14px">
      <b>🎯 목표</b> — 내 총 전투력이 목표치 이상이 되면 승리! AI가 먼저 달성하거나 최대 라운드까지 못 채우면 패배. 같은 라운드에 동시 달성하면 모두 승리.<br>
      <b>🔁 한 사이클</b> — ① 정비(팩 구매·개봉, 강화, 합성, 판매, 파티 편성) → ② 던전 토벌 → ③ 순위 발표.<br>
      <b>👥 파티</b> — 파티는 최대 3개, 파티당 카드 3장까지. <b>파티에 소속된 카드만</b> 전투력(순위/승리)에 합산되고 전투에도 나갑니다(카드 1장 = 유닛 1기). 파티마다 다른 던전에 보낼 수 있고, 전투력은 파티별로 나뉩니다.<br>
      <b>🏪 상점</b> — 카드를 팔면 즉시 돈을 받고, 그 카드는 진열대에 올라가 <b>다른 참가자(AI 포함)가 구매</b>할 수 있습니다. 진열대에서 내가 살 수도 있어요(판매가의 1.5배, 3사이클 후 사라짐).<br>
      <b>🃏 카드</b> — 팩에서 물/불/풀 스택 카드를 뽑습니다(드물게 2~4스택 카드). 전투력 = 카드별 10×스택<sup>1.5</sup> 의 합.<br>
      <b>⬆ 강화</b> — 같은 속성 카드 2장을 골라 한 장을 재료로 소모, 다른 한 장을 +1 시도. 스택이 높을수록 성공률↓, 일정 스택부터 하락·파괴 확률 발생.<br>
      <b>✦ 합성</b> — 서로 다른 속성 순수 카드 2장 → 혼합 속성 카드(스택 합, 전투력 시너지 ×1.2). 실패하면 스택이 높은 쪽이 하락/파괴될 수 있고 높은 스택끼리일수록 위험. (혼합 카드는 같은 혼합끼리만 강화)<br>
      <b>💰 돈</b> — 던전 토벌 또는 카드 판매. 속성 특화 던전이 열리면 그 속성의 시세가 오르고 나머지는 내립니다.<br>
      <b>🏰 던전</b> — 매 사이클 속성 특화 1개 + 일반 여러 개. 몇 파티가 왔는지는 <b>토벌이 끝나야</b> 공개! 몬스터 총량은 고정이라 몰리면 전투력 비율대로 나눠 가집니다.<br>
      <b>⚔ 전투(5×5)</b> — 보낸 파티마다 한 판씩. 파티 카드 = 유닛을 왼쪽 두 열에 배치. 한 기를 직접 조종(빈 칸 클릭=이동, 몬스터 클릭=집중 공격, Space/버튼=스킬)하고 나머지는 자동. 잘 싸우면 수익 배율↑(×0.85~1.15). 상성: 💧>🔥>🌿>💧
    </div><div style="text-align:right"><button class="btn" id="mClose">닫기</button></div></div>`);
    showModal(b); $('#mClose').onclick = closeModal;
  }

  // ─── 설정 ───────────────────────────────────────────────
  const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  function setPath(o, p, v) { const ks = p.split('.'); let c = o; for (let i = 0; i < ks.length - 1; i++) c = c[ks[i]]; c[ks[ks.length - 1]] = v; }
  const FIELDS = [
    ['게임', [['targetPower', '목표 전투력', 100, 50000, 50], ['maxRounds', '최대 라운드', 5, 100, 1], ['playerCount', '참가 인원(나 포함)', 2, 16, 1], ['seed', '시드 (0=무작위)', 0, 2147483647, 1]]],
    ['팩', [['startPacks', '시작 팩 수', 0, 10, 1], ['packSize', '팩당 카드 수', 1, 8, 1], ['packPrice', '팩 가격', 10, 3000, 5], ['packPriceGrowth', '구매당 가격 상승률', 0, 0.5, 0.01], ['packLimit', '사이클당 구매 한도', 0, 20, 1],
      ['packWeights.1', '1스택 카드 가중치', 0, 100, 1], ['packWeights.2', '2스택 카드 가중치', 0, 100, 1], ['packWeights.3', '3스택 카드 가중치', 0, 100, 1], ['packWeights.4', '4스택 카드 가중치', 0, 100, 1]]],
    ['강화 확률', [['up.successBase', '1→2 성공률', 0, 1, 0.01], ['up.successStep', '스택당 성공률 감소', 0, 0.5, 0.01], ['up.successMin', '성공률 하한', 0, 1, 0.01], ['up.downStart', '하락 시작 스택', 1, 30, 1], ['up.downBase', '하락 기본 확률', 0, 1, 0.01], ['up.downStep', '하락 스택당 증가', 0, 0.5, 0.01], ['up.destroyStart', '파괴 시작 스택', 1, 30, 1], ['up.destroyBase', '파괴 기본 확률', 0, 1, 0.01], ['up.destroyStep', '파괴 스택당 증가', 0, 0.5, 0.01]]],
    ['합성', [['synth.successBase', '(1+1) 성공률', 0, 1, 0.01], ['synth.successStep', '스택합당 성공률 감소', 0, 0.5, 0.01], ['synth.successMin', '성공률 하한', 0, 1, 0.01], ['synth.synergy', '혼합 시너지 배율', 1, 5, 0.05], ['synth.downStartSum', '하락 시작 스택합', 2, 40, 1], ['synth.downShare', '실패시 하락 비율', 0, 1, 0.05], ['synth.destroyStartSum', '파괴 시작 스택합', 2, 40, 1], ['synth.destroyPerSum', '스택합당 파괴비율 증가', 0, 1, 0.01], ['synth.destroyMax', '파괴비율 상한', 0, 1, 0.05]]],
    ['전투력·판매·시장', [['power.perCard', '카드 전투력 계수', 1, 100, 1], ['power.exp', '스택 지수', 1, 3, 0.05], ['sell.base', '판매 기본가', 1, 500, 1], ['sell.exp', '판매가 스택 지수', 1, 3, 0.05], ['sell.hybridMult', '혼합 판매 배율', 0.5, 5, 0.1], ['market.demandUp', '특화 속성 수요배율', 0.5, 5, 0.05], ['market.demandDown', '나머지 수요배율', 0.1, 2, 0.05]]],
    ['파티·상점', [['party.count', '파티 수', 1, 4, 1], ['party.size', '파티당 카드 수', 1, 3, 1], ['shop.markup', '진열대 구매가 배율', 1, 5, 0.05], ['shop.ttl', '진열 유지 사이클', 1, 20, 1], ['shop.maxListings', '진열대 최대 수', 1, 100, 1]]],
    ['던전', [['dungeon.neutralCount', '일반 던전 수', 0, 8, 1], ['dungeon.monsterPower', '몬스터 1마리당 필요 전투력', 1, 1000, 1], ['dungeon.attr.powerBonus', '특화 던전 속성 보너스', 0, 3, 0.05],
      ['dungeon.attr.monsters.0', '특화 몬스터 수(최소)', 1, 500, 1], ['dungeon.attr.monsters.1', '특화 몬스터 수(최대)', 1, 500, 1], ['dungeon.attr.reward.0', '특화 마리당 보상(최소)', 1, 1000, 1], ['dungeon.attr.reward.1', '특화 마리당 보상(최대)', 1, 1000, 1],
      ['dungeon.neutral.monsters.0', '일반 몬스터 수(최소)', 1, 500, 1], ['dungeon.neutral.monsters.1', '일반 몬스터 수(최대)', 1, 500, 1], ['dungeon.neutral.reward.0', '일반 마리당 보상(최소)', 1, 1000, 1], ['dungeon.neutral.reward.1', '일반 마리당 보상(최대)', 1, 1000, 1]]],
    ['AI', [['ai.incomeMult', 'AI 수입 배율 (난이도)', 0.2, 3, 0.05], ['ai.perfMean', 'AI 전투 성과 평균', 0.5, 1.5, 0.01], ['ai.perfSd', 'AI 전투 성과 편차', 0, 0.5, 0.01]]],
  ];
  function showSettings() {
    const { cfg } = SR.validateConfig(loadCfg());
    const groups = FIELDS.map(([t, fs]) => `<div class="sgrp"><h4>${t}</h4>${fs.map(([k, lb, mn, mx, st]) => `<div class="sf"><label>${lb}</label><input type="number" data-k="${k}" min="${mn}" max="${mx}" step="${st}" value="${getPath(cfg, k)}"></div>`).join('')}</div>`).join('');
    const extra = `<div class="sgrp"><h4>기타</h4><div class="sf"><label>로그 레벨</label><select data-k="logLevel">${['DEBUG', 'INFO', 'WARNING'].map((x) => `<option ${cfg.logLevel === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      <div class="sf"><label>파티 미소속 카드도 순위 전투력에 합산</label><input type="checkbox" data-b="party.rankCountsBench" ${cfg.party.rankCountsBench ? 'checked' : ''}></div><div class="sf"><label>새 카드 파티 자동 배치</label><input type="checkbox" data-b="party.autoFill" ${cfg.party.autoFill ? 'checked' : ''}></div><div class="sf"><label>CRT 효과</label><input type="checkbox" id="sCrt" ${G.ui.crt ? 'checked' : ''}></div><div class="sf"><label>효과음</label><input type="checkbox" id="sSnd" ${G.ui.sound ? 'checked' : ''}></div>
      <h4 style="margin-top:8px">난이도 프리셋 (AI 수입)</h4><div style="display:flex;gap:6px"><button class="btn gray" style="font-size:12px;padding:4px 10px" data-p="0.8">쉬움</button><button class="btn gray" style="font-size:12px;padding:4px 10px" data-p="1">보통</button><button class="btn gray" style="font-size:12px;padding:4px 10px" data-p="1.25">어려움</button></div></div>`;
    const b = h(`<div class="mbox"><h2>설정 <small class="dim" style="font-size:12px">저장 후 새 게임부터 적용 · 모든 수치는 이 화면에서 조정</small></h2>
      <div class="body"><div class="sgrid">${groups}${extra}</div><div id="simOut" class="tip" style="margin-top:8px;white-space:pre-wrap;user-select:text"></div></div>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn gray" id="sSim">밸런스 시뮬(AI 100판)</button><button class="btn gray" id="sReset">기본값 복원</button><button class="btn red" id="sCancel">취소</button><button class="btn green" id="sSave">저장</button></div></div>`);
    showModal(b);
    const collect = () => {
      const o = SR.deepCopy(SR.DEFAULT_CONFIG);
      b.querySelectorAll('input[data-k]').forEach((i) => { const v = parseFloat(i.value); if (Number.isFinite(v)) setPath(o, i.dataset.k, v); });
      b.querySelectorAll('input[data-b]').forEach((i) => setPath(o, i.dataset.b, i.checked));
      o.logLevel = b.querySelector('select[data-k]').value; return o;
    };
    b.querySelectorAll('[data-p]').forEach((x) => { x.onclick = () => { b.querySelector('[data-k="ai.incomeMult"]').value = x.dataset.p; Snd.play('click'); }; });
    $('#sCancel').onclick = closeModal;
    $('#sReset').onclick = () => { store.del('sr_cfg'); closeModal(); showSettings(); };
    $('#sSave').onclick = () => {
      const { cfg: v, warns } = SR.validateConfig(collect());
      store.set('sr_cfg', v); G.ui.crt = $('#sCrt').checked; G.ui.sound = $('#sSnd').checked; store.set('sr_ui', G.ui); applyUi();
      L.info('CONFIG', { op: 'settings_saved', warns: warns.length ? warns.join(';') : 'none', target: v.targetPower }); closeModal();
    };
    $('#sSim').onclick = () => {
      const out = $('#simOut'); out.textContent = '시뮬레이션 중…'; $('#sSim').disabled = true;
      setTimeout(() => {
        const { cfg: v } = SR.validateConfig(collect()); v.seed = 0;
        const s = SR.sim.runMany(v, 100, 1000);
        const sp = (a) => a.map((x, i) => (i % 3 === 2 ? `R${i + 1}:${x}` : null)).filter(Boolean).join('  ');
        out.textContent = `[${s.games}판 / ${s.ms}ms] 평균 종료 라운드 ${s.avgEnd} (중앙 ${s.medEnd}, 최소 ${s.minEnd}, 최대 ${s.maxEnd})\n라운드 초과로 끝난 비율 ${(s.timeoutRate * 100).toFixed(1)}% · 평균 동시 승자 ${s.avgWinners}명 · 성향별 승수 ${JSON.stringify(s.winsByPersonality)}\n1위 전투력 평균 추이: ${sp(s.topCurve)}\n중간 순위 전투력 추이: ${sp(s.medCurve)}\n→ 평균 종료 라운드가 15~22 정도면 적당합니다.`;
        $('#sSim').disabled = false;
      }, 30);
    };
  }
  function applyUi() { document.body.classList.toggle('nocrt', !G.ui.crt); $('#bSound').textContent = G.ui.sound ? '🔊' : '🔇'; }

  // ─── 로그 뷰어(개발용; 진행 확인) ───────────────────────────
  function showLog() {
    const b = h(`<div class="mbox"><h2>진행 로그 <small class="dim" style="font-size:12px">[STAGE] [TIME] LEVEL key=value</small></h2><div class="logbox" id="logbox"></div>
      <div style="display:flex;gap:8px;justify-content:space-between;align-items:center"><span class="tip">레벨 <select id="lvl">${['DEBUG', 'INFO', 'WARNING'].map((x) => `<option ${Object.keys(SR.LEVELS).find((k) => SR.LEVELS[k] === L.level) === x ? 'selected' : ''}>${x}</option>`).join('')}</select> (DEBUG=강화/합성/AI 상세)</span><button class="btn" id="lClose">닫기</button></div></div>`);
    showModal(b);
    const box = $('#logbox');
    const add = (line, lv) => { const d = document.createElement('div'); d.textContent = line; d.className = lv === 'WARNING' ? 'w' : lv === 'ERROR' ? 'e' : lv === 'DEBUG' ? 'd' : ''; box.appendChild(d); box.scrollTop = box.scrollHeight; };
    L.buf.slice(-250).forEach((x) => add(x.line, x.lv));
    G.logListener = add; L.listeners.push(add);
    $('#lvl').onchange = (e) => { L.setLevel(e.target.value); };
    $('#lClose').onclick = closeModal;
  }

  // ─── 게임 진행 ──────────────────────────────────────────
  function startNewGame() {
    G.S = SR.newGame(loadCfg()); G.sel = []; G.prevRanking = null; G.hudMoney = 0; G.hudPower = 0; G.lastResult = null;
    store.del('sr_save'); nextRound();
  }
  function resumeGame() {
    const S = store.get('sr_save', null);
    if (!S || S.version !== SR.VERSION) { store.del('sr_save'); return startNewGame(); }
    G.S = S; G.sel = []; G.prevRanking = S.lastRanking; G.hudMoney = 0; G.hudPower = 0;
    L.setLevel(S.cfg.logLevel); L.info('DATA', { op: 'resume', round: S.round, seed: S.cfg.seed, ver: S.version });
    updateHud(); renderCamp(false);
  }
  async function nextRound() {
    const S = G.S; G.sel = [];
    SR.beginRound(S); saveGame(); updateHud();
    const sp = S.market.special, a = A[sp];
    const sp_el = h(`<div class="splash"><h1>라운드 ${S.round}</h1><p>${a.icon} <b>${ATTR_DUNGEON_NAME(sp)}</b> 출현! — ${a.name} 수요 ▲ ×${S.cfg.market.demandUp} · 나머지 ▼ ×${S.cfg.market.demandDown}</p><p class="dim" style="font-size:15px">목표 전투력 ${S.cfg.targetPower.toLocaleString()} · 클릭하면 계속</p></div>`);
    $('#app').appendChild(sp_el); Snd.play('whoosh');
    await Promise.race([sleep(2200), new Promise((r) => sp_el.addEventListener('click', r, { once: true }))]);
    sp_el.remove(); renderCamp(true);
  }
  const ATTR_DUNGEON_NAME = (a) => ({ water: '심해 동굴', fire: '화산 심장부', grass: '고대 정글' })[a] + ' 속성 특화 던전';

  // ─── 정비 화면 ──────────────────────────────────────────
  const cardById = (id) => $(`.hand .card[data-id="${id}"]`);
  function renderCamp(announce) {
    const n = h(`<div class="camp">
      <section class="hand-wrap"><div class="hand-title"><span>🃏 내 정령 카드 <span class="dim" id="cCount"></span></span><span class="dim" style="font-size:12px">카드를 눌러 선택 (최대 2장) · P1~P3 = 소속 파티</span></div><div class="hand" id="hand"></div>
        <div class="parties-title"><span>👥 파티 편성 <span class="dim" style="font-size:11px">카드 1장 선택 → 빈 칸 클릭으로 배치</span></span><button class="btn gray" id="autoForm" style="font-size:12px;padding:3px 10px;box-shadow:0 3px 0 #000">자동 편성</button></div><div class="parties" id="parties"></div></section>
      <aside class="side"><div class="panel" id="packPanel"></div><div class="panel action" id="action"></div><div class="panel market" id="market"></div><button class="btn big gold" id="cGo">던전으로 출정 ▶</button></aside></div>`);
    setScreen(n);
    $('#cGo').onclick = () => { if (G.busy) return; Snd.play('click'); renderDungeons(); };
    $('#autoForm').onclick = () => { if (G.busy) return; SR.autoForm(G.S, G.S.players[0]); Snd.play('whoosh'); saveGame(); updateHud(); refreshAll(); };
    $('#hand').addEventListener('click', (ev) => { const c = ev.target.closest('.card'); if (c && !G.busy) toggleSel(+c.dataset.id); });
    refreshAll(); updateHud(false);
    if (announce) { const m = $('#market'); m.animate([{ transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 500 }); }
  }
  function toggleSel(id) {
    const i = G.sel.indexOf(id);
    if (i >= 0) G.sel.splice(i, 1); else { G.sel.push(id); if (G.sel.length > 2) G.sel.shift(); }
    Snd.play('click'); refreshHand(); refreshAction();
  }
  const refreshAll = () => { refreshHand(); refreshParties(); refreshPack(); refreshAction(); refreshMarket(); const g = $('#cGo'); if (g) g.disabled = !G.S.players[0].parties.some((pt) => pt.length); };
  const cardOrder = (c) => (c.attrs.length > 1 ? 10 : 0) + ATTRS.indexOf(c.attrs[0]);
  function refreshHand() {
    const p = G.S.players[0], hand = $('#hand'); if (!hand) return;
    G.sel = G.sel.filter((id) => SR.findCard(p, id));
    hand.innerHTML = '';
    const cards = p.cards.slice().sort((a, b) => cardOrder(a) - cardOrder(b) || b.stack - a.stack || a.id - b.id);
    if (!cards.length) hand.appendChild(h('<div class="empty">카드가 없어요!<br>오른쪽에서 <b>팩을 열어</b> 정령 카드를 받으세요 🃏</div>'));
    for (const c of cards) {
      const e = cardEl(c);
      const si = G.sel.indexOf(c.id);
      if (si >= 0) {
        e.classList.add('sel');
        if (G.sel.length === 2) {
          const [a, b] = G.sel.map((id) => SR.findCard(p, id));
          e.dataset.tag = SR.attrKey(a.attrs) === SR.attrKey(b.attrs) ? (si === 0 ? '대상' : '재료') : (a.attrs.length === 1 && b.attrs.length === 1 ? '합성' : '✕');
        }
      }
      const pi = SR.partyOf(p, c.id);
      if (pi >= 0) e.insertAdjacentHTML('beforeend', `<div class="ptag p${pi}">P${pi + 1}</div>`); else e.classList.add('bench');
      if (G.newIds.has(c.id)) e.classList.add('new');
      hand.appendChild(e);
    }
    G.newIds = new Set();
    const benchN = p.cards.filter((c) => SR.partyOf(p, c.id) < 0).length;
    $('#cCount').textContent = `(${p.cards.length}장 · 총 스택 ${p.cards.reduce((s, c) => s + c.stack, 0)}${benchN ? ` · 벤치 ${benchN}장은 전투력 미반영` : ''})`;
  }
  function refreshPack() {
    const S = G.S, p = S.players[0], price = SR.packPrice(S, p), box = $('#packPanel'); if (!box) return;
    const left = S.cfg.packLimit - p.packsBoughtCycle;
    box.innerHTML = `<h3>📦 카드 팩 <span class="dim" style="font-size:11px">팩당 ${S.cfg.packSize}장</span></h3>
      <div class="packrow"><div><div class="dim" style="font-size:11px">보유 팩</div><div class="have" id="haveP">${p.packs}</div></div>
      <div style="display:flex;flex-direction:column;gap:6px"><button class="btn green" id="pOpen" ${p.packs ? '' : 'disabled'}>팩 열기</button>
      <button class="btn gold" id="pBuy" ${left > 0 && p.money >= price ? '' : 'disabled'} style="font-size:15px">구매 💰${price} <small>(남은 ${Math.max(0, left)})</small></button></div></div>`;
    $('#pOpen').onclick = () => !G.busy && openPackFlow();
    $('#pBuy').onclick = () => !G.busy && buyPackFlow();
  }
  const miniCard = (c) => { const w = document.createElement('div'); w.className = 'mini'; const e = cardEl(c); e.removeAttribute('data-id'); w.appendChild(e); return w; };
  function refreshParties() {
    const S = G.S, p = S.players[0], box = $('#parties'); if (!box) return;
    box.innerHTML = '';
    p.parties.forEach((pt, i) => {
      const cs = SR.partyCards(p, i), pw = SR.partyPower(S.cfg, p, i);
      const b = h(`<div class="pbox p${i}"><div class="phead"><b>파티 ${i + 1}</b><span class="dim">⚔ <span class="pwv">${pw}</span></span></div><div class="slots"></div></div>`);
      const slots = b.querySelector('.slots');
      for (let k = 0; k < S.cfg.party.size; k++) {
        const c = cs[k], sl = h(`<div class="slot ${c ? 'filled' : ''}"></div>`);
        if (c) { sl.appendChild(miniCard(c)); if (G.sel.includes(c.id)) sl.classList.add('sel'); } else sl.textContent = '+';
        sl.onclick = () => {
          if (G.busy) return; const sel = G.sel.length === 1 ? G.sel[0] : null;
          if (sel && (!c || c.id !== sel)) {
            const full = pt.length >= S.cfg.party.size, r = SR.assignParty(S, p, sel, i, full ? (c && c.id) : null);
            if (!r.ok) { Snd.play('bad'); floatText(sl, '교체할 카드를 눌러요', 'bad'); return; }
            Snd.play('click'); G.sel = []; saveGame(); updateHud(); refreshAll();
          } else if (c) toggleSel(c.id);
        };
        slots.appendChild(sl);
      }
      box.appendChild(b);
    });
  }
  function refreshMarket() {
    const S = G.S, m = $('#market'); if (!m) return;
    const tab = G.shopTab || 'price', n = S.shop.listings.filter((l) => l.sellerId !== 0).length;
    let body = '';
    if (tab === 'price') {
      let rows = '';
      for (const a of ATTRS) {
        const d = S.market.demand[a], up = d >= 1;
        rows += `<tr class="${S.market.special === a ? 'special' : ''}"><td>${A[a].icon} ${A[a].name}</td><td class="${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ×${d}</td>` + [1, 3, 5].map((st) => `<td>${SR.sellPrice(S, { attrs: [a], stack: st })}</td>`).join('') + '</tr>';
      }
      body = `<table><tr><th></th><th>수요</th><th>1스택</th><th>3스택</th><th>5스택</th></tr>${rows}</table><div class="tip" style="margin-top:4px">판매한 카드는 진열대에 올라가 다른 참가자가 살 수 있어요.</div>`;
    } else {
      const ls = S.shop.listings.slice().sort((a, b) => SR.shopPrice(S, a.card) / a.card.stack - SR.shopPrice(S, b.card) / b.card.stack);
      body = '<div class="shelf">' + (ls.length ? ls.map((l) => {
        const pr = SR.shopPrice(S, l.card), mine = l.sellerId === 0, can = !mine && S.players[0].money >= pr;
        return `<div class="lrow ${mine ? 'mine' : ''}"><span class="li">${l.card.attrs.map((a) => A[a].icon).join('')}</span><span class="ls">${l.card.stack}★</span><span class="dim ln">${mine ? '내가 판 카드' : l.sellerName}</span><span class="lp">💰${pr}</span><button class="btn ${can ? 'green' : 'gray'} lb" data-l="${l.id}" ${can ? '' : 'disabled'}>${mine ? '내 카드' : '구매'}</button></div>`;
      }).join('') : '<div class="tip" style="padding:8px">진열된 카드가 없어요. 다른 참가자가 카드를 팔면 여기에 올라옵니다.</div>') + '</div>';
    }
    m.innerHTML = `<h3>🏪 상점 <span class="tabs"><button class="tab ${tab === 'price' ? 'on' : ''}" data-t="price">시세</button><button class="tab ${tab === 'shelf' ? 'on' : ''}" data-t="shelf">진열대 (${n})</button></span></h3>${body}`;
    m.querySelectorAll('.tab').forEach((t) => t.onclick = () => { G.shopTab = t.dataset.t; Snd.play('click'); refreshMarket(); });
    m.querySelectorAll('.lb[data-l]').forEach((b) => b.onclick = () => !G.busy && buyListingFlow(+b.dataset.l, b));
  }
  function buyListingFlow(lid, btn) {
    const S = G.S, p = S.players[0], r = SR.buyListing(S, p, lid);
    if (!r.ok) { Snd.play('bad'); return; }
    Snd.play('coin'); floatText($('#hMoney'), '-' + r.price, 'bad', 0, 26); floatText(btn, `${r.card.stack}★ 획득!`, 'good'); G.newIds.add(r.card.id); saveGame(); updateHud(); refreshAll();
  }
  const oddsHtml = (o) => {
    const pc = (v) => Math.round(v * 100);
    return `<div class="odds"><i class="s" style="width:${o.success * 100}%"></i><i class="k" style="width:${o.keep * 100}%"></i><i class="d" style="width:${o.down * 100}%"></i><i class="x" style="width:${o.destroy * 100}%"></i></div>
      <div class="oddslegend"><span class="s">성공 ${pc(o.success)}%</span><span class="k">유지 ${pc(o.keep)}%</span><span class="d">하락 ${pc(o.down)}%</span><span class="x">파괴 ${pc(o.destroy)}%</span></div>`;
  };
  function refreshAction() {
    const S = G.S, p = S.players[0], box = $('#action'); if (!box) return;
    const cs = G.sel.map((id) => SR.findCard(p, id));
    const nm = (c) => `${c.attrs.map((a) => A[a].icon).join('')} ${c.attrs.map((a) => A[a].name).join('')} ${c.stack}스택`;
    let html = '<h3>🛠 작업</h3>';
    if (cs.length === 0) html += '<div class="hint">카드를 선택하세요.<br>• <b>1장</b> → 판매<br>• <b>같은 속성 2장</b> → 강화 (먼저 고른 카드가 대상, 나머지는 재료로 소모)<br>• <b>다른 속성 2장</b> → ✦ 합성 (혼합 속성 · 전투력 시너지)</div>';
    else if (cs.length === 1) {
      const c = cs[0];
      html += `<div class="lbl">${nm(c)}</div><div class="hint">전투력 ⚔ ${Math.round(SR.cardPower(S.cfg, c))} · 판매 시 💰${SR.sellPrice(S, c)}<br>같은 속성 카드를 하나 더 고르면 강화, 다른 속성이면 합성.</div><div class="btnrow">${p.parties.map((pt, i) => `<button class="btn gray pbtn" data-pi="${i}" style="font-size:13px;padding:4px 9px" ${SR.partyOf(p, c.id) === i ? 'disabled' : ''}>파티${i + 1}</button>`).join('')}${SR.partyOf(p, c.id) >= 0 ? '<button class="btn gray" id="aOut" style="font-size:13px;padding:4px 9px">소속 해제</button>' : ''}</div><div class="btnrow" style="margin-top:6px"><button class="btn red" id="aSell">판매 💰${SR.sellPrice(S, c)}</button></div>`;
    } else {
      const [a, b] = cs, same = SR.attrKey(a.attrs) === SR.attrKey(b.attrs);
      if (same) {
        const o = SR.upgradeOdds(S.cfg, a.stack);
        html += `<div class="lbl">⬆ 강화: ${nm(a)} → ${a.stack + 1}스택</div><div class="hint">재료 ${nm(b)} 카드는 결과와 무관하게 소모됩니다.</div>${oddsHtml(o)}<div class="btnrow"><button class="btn green" id="aUp">강화 시도</button><button class="btn gray" id="aSwap" style="font-size:14px">대상↔재료</button></div>`;
      } else if (a.attrs.length === 1 && b.attrs.length === 1) {
        const o = SR.synthOdds(S.cfg, a.stack, b.stack), hi = a.stack === b.stack ? '둘 중 하나' : (a.stack > b.stack ? nm(a) : nm(b));
        const res = { attrs: [a.attrs[0], b.attrs[0]], stack: a.stack + b.stack };
        html += `<div class="lbl">✦ 합성: ${nm(a)} + ${nm(b)}</div><div class="hint">성공 시 혼합 ${res.stack}스택 (⚔ ${Math.round(SR.cardPower(S.cfg, res))} ← 현재 합 ${Math.round(SR.cardPower(S.cfg, a) + SR.cardPower(S.cfg, b))})<br>실패 시 위험 대상: <b>${hi}</b></div>${oddsHtml(o)}<div class="btnrow"><button class="btn" id="aSyn" style="background:#8b5cf6">합성 시도</button></div>`;
      } else html += '<div class="hint">⚠ 혼합 카드는 같은 혼합 카드끼리만 강화할 수 있고, 합성의 재료로는 쓸 수 없어요.</div>';
    }
    box.innerHTML = html;
    box.querySelectorAll('.pbtn').forEach((b) => b.onclick = () => {
      if (G.busy) return; const i = +b.dataset.pi, c = cs[0], pt = p.parties[i];
      const r = SR.assignParty(S, p, c.id, i, pt.length >= S.cfg.party.size ? pt[pt.length - 1] : null);
      if (r.ok) { Snd.play('click'); saveGame(); updateHud(); refreshAll(); }
    });
    if ($('#aOut')) $('#aOut').onclick = () => { SR.unassign(S, p, G.sel[0]); Snd.play('click'); saveGame(); updateHud(); refreshAll(); };
    if ($('#aSell')) $('#aSell').onclick = () => !G.busy && sellFlow();
    if ($('#aUp')) $('#aUp').onclick = () => !G.busy && upgradeFlow();
    if ($('#aSwap')) $('#aSwap').onclick = () => { G.sel.reverse(); Snd.play('click'); refreshHand(); refreshAction(); };
    if ($('#aSyn')) $('#aSyn').onclick = () => !G.busy && synthFlow();
  }
  function afterOp() { saveGame(); updateHud(); refreshAll(); G.busy = false; }
  function buyPackFlow() {
    const S = G.S, p = S.players[0], r = SR.buyPack(S, p);
    if (!r.ok) { Snd.play('bad'); return; }
    Snd.play('coin'); floatText($('#hMoney'), '-' + r.price, 'bad', 0, 26); updateHud(); refreshPack(); popEl($('#haveP')); saveGame();
  }
  async function openPackFlow() {
    const S = G.S, p = S.players[0]; G.busy = true;
    while (p.packs > 0) {
      const r = SR.openPack(S, p); if (!r.ok) break;
      const row = h('<div class="packrowc"></div>'); const backs = r.cards.map(() => { const b = h('<div class="card back"></div>'); row.appendChild(b); return b; });
      const box = h(`<div class="mbox"><h2>📦 팩 개봉!</h2></div>`); box.appendChild(row);
      const btns = h('<div style="display:flex;gap:10px;justify-content:center;min-height:56px"></div>'); box.appendChild(btns);
      showModal(box); Snd.play('whoosh'); await sleep(450);
      for (let i = 0; i < r.cards.length; i++) {
        const c = r.cards[i], e = cardEl(c); e.classList.add('flip'); backs[i].replaceWith(e); Snd.play('flip');
        if (c.stack >= 2) { burst(e, [A[c.attrs[0]].color, '#fff3b0'], c.stack * 6); floatText(e, c.stack >= 3 ? '대박!' : '굿!', 'good', 0, -80); Snd.play(c.stack >= 3 ? 'good' : 'coin'); }
        G.newIds.add(c.id); await sleep(560);
      }
      const more = p.packs > 0;
      btns.innerHTML = `<button class="btn green big" id="pk">${more ? `카드 받고 다음 팩 열기 (${p.packs})` : '카드 받기'}</button>${more ? '<button class="btn gray" id="pk2">여기까지</button>' : ''}`;
      const stop = await new Promise((res) => { $('#pk').onclick = () => { Snd.play('click'); res(false); }; if ($('#pk2')) $('#pk2').onclick = () => { Snd.play('click'); res(true); }; });
      closeModal(); if (stop) break;
    }
    saveGame(); afterOp();
  }
  async function upgradeFlow() {
    const S = G.S, p = S.players[0]; G.busy = true;
    const [tid, mid] = G.sel, tEl = cardById(tid), mEl = cardById(mid);
    const res = SR.upgrade(S, p, tid, mid); if (!res.ok) { G.busy = false; return; }
    const tr = tEl.getBoundingClientRect(), mr = mEl.getBoundingClientRect();
    mEl.style.setProperty('--mx', tr.left - mr.left + 'px'); mEl.style.setProperty('--my', tr.top - mr.top + 'px');
    mEl.classList.add('fx-mat'); Snd.play('whoosh'); await sleep(480);
    const cs = tEl.querySelector('.cs');
    if (res.outcome === 'success') { cs.textContent = res.after; tEl.classList.add('fx-success'); floatText(tEl, `성공! ★${res.after}`, 'good'); burst(tEl, ['#ffe066', '#fff', '#fbbf24'], 22); Snd.play('good'); }
    else if (res.outcome === 'keep') { tEl.classList.add('fx-keep'); floatText(tEl, '변화 없음', 'blue'); Snd.play('keep'); }
    else if (res.outcome === 'down') { cs.textContent = res.after; tEl.classList.add('fx-down'); floatText(tEl, `하락 ▼ ${res.after}`, 'bad'); Snd.play('bad'); }
    else { tEl.classList.add('fx-destroy'); floatText(tEl, '파괴!', 'bad'); burst(tEl, ['#ef4444', '#f97316', '#111'], 30); Snd.play('boom'); }
    await sleep(res.outcome === 'destroy' ? 800 : 900);
    G.sel = res.outcome === 'destroy' ? [] : [tid]; afterOp();
  }
  async function synthFlow() {
    const S = G.S, p = S.players[0]; G.busy = true;
    const [ia, ib] = G.sel, ea = cardById(ia), eb = cardById(ib);
    const res = SR.synthesize(S, p, ia, ib); if (!res.ok) { G.busy = false; return; }
    const ra = ea.getBoundingClientRect(), rb = eb.getBoundingClientRect(), cx = (ra.left + rb.left) / 2, cy = (ra.top + rb.top) / 2;
    for (const [e, r] of [[ea, ra], [eb, rb]]) { e.style.setProperty('--mx', cx - r.left + 'px'); e.style.setProperty('--my', cy - r.top + 'px'); }
    if (res.outcome === 'success') { ea.classList.add('fx-synth'); eb.classList.add('fx-synth'); Snd.play('whoosh'); await sleep(750); burst({ getBoundingClientRect: () => ({ left: cx, top: cy, width: 94, height: 132 }) }, ['#8b5cf6', '#fff', '#f0abfc'], 30); Snd.play('good'); }
    else {
      const hiEl = res.hi.id === ia ? ea : eb;
      ea.classList.add('fx-keep'); eb.classList.add('fx-keep'); await sleep(500);
      if (res.outcome === 'down') { hiEl.querySelector('.cs').textContent = res.hi.stack; hiEl.classList.add('fx-down'); Snd.play('bad'); }
      else if (res.outcome === 'destroy') { hiEl.classList.add('fx-destroy'); burst(hiEl, ['#ef4444', '#f97316', '#111'], 30); Snd.play('boom'); }
      else Snd.play('keep');
      await sleep(800);
    }
    const msg = { success: '✦ 합성 성공!', keep: '합성 실패 (피해 없음)', down: '합성 실패 — 높은 쪽 하락', destroy: '합성 실패 — 높은 쪽 파괴!' }[res.outcome];
    floatText($('#action'), msg, res.outcome === 'success' ? 'good' : res.outcome === 'keep' ? 'blue' : 'bad', 0, 40);
    if (res.hybrid) G.newIds.add(res.hybrid.id);
    G.sel = res.hybrid ? [res.hybrid.id] : []; if (res.outcome === 'destroy') G.sel = []; afterOp();
  }
  async function sellFlow() {
    const S = G.S, p = S.players[0]; G.busy = true;
    const id = G.sel[0], e = cardById(id), r = SR.sellCard(S, p, id); if (!r.ok) { G.busy = false; return; }
    e.classList.add('fx-sell'); Snd.play('coin'); floatText(e, `+${r.price} 💰`, 'gold'); floatText(e, '진열대에 올라감', 'blue', 0, 30); await sleep(550);
    G.sel = []; afterOp();
  }
  SR.ui = { G, Snd, h, $, sleep, floatText, burst, countTo, popEl, updateHud, setScreen, showModal, closeModal, waitClick, cardEl, store, saveGame, renderCamp, applyUi, fit, renderTitle, showSettings, showLog, nextRound, startNewGame, resumeGame };
})();
