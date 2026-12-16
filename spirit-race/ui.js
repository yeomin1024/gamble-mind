// VERSION: v0.4.0 — 2026-12-16 — 순위 기반 HUD, 속성 뽑기+인기 보정 표시, 아이템 5종 진열·새로고침, 특화 일정 탭, 성장 보너스 연출, 설정 항목 개편
// v0.3.0 — 2026-12-16 — 단일 대상 강화(재료 N장 스테퍼), 합성(레벨합), 상점 탭(뽑기/아이템/진열대/시세), 새 설정 항목 (1/2: 공통·설정·정비)
// v0.2.0 — 파티 편성 패널, 상점 진열대(타 유저 판매 카드 구매), 설정 항목 추가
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
    if (!S) { $('#hRound').textContent = '-'; $('#hMoney').textContent = '-'; $('#hPowerTxt').textContent = '-'; $('#hPowerBar').style.width = '0'; return; }
    const p = S.players[0], pw = SR.playerPower(S.cfg, p), rk = S.lastRanking, me = rk && rk.find((r) => r.pid === 0);
    const suf = me ? ` · 지난 순위 ${me.rank}위` : '', top = Math.max(pw, rk ? rk[0].power : 0, 1);
    $('#hRound').textContent = `${Math.min(Math.max(1, S.round), S.cfg.maxRounds)} / ${S.cfg.maxRounds}`;
    if (anim !== false) {
      if (p.money !== G.hudMoney) { countTo($('#hMoney'), G.hudMoney, p.money, 600, (v) => Math.round(v).toLocaleString() + ' 💰'); popEl($('#hMoney')); }
      if (pw !== G.hudPower) {
        const d = pw - G.hudPower;
        floatText($('#hPowerTxt'), (d > 0 ? '▲ +' : '▼ ') + d, d > 0 ? 'good' : 'bad', 0, 24);
        countTo($('#hPowerTxt'), G.hudPower, pw, 700, (v) => `⚔ ${Math.round(v).toLocaleString()}${suf}`);
      } else $('#hPowerTxt').textContent = `⚔ ${pw.toLocaleString()}${suf}`;
    } else {
      $('#hMoney').textContent = p.money.toLocaleString() + ' 💰';
      $('#hPowerTxt').textContent = `⚔ ${pw.toLocaleString()}${suf}`;
    }
    G.hudMoney = p.money; G.hudPower = pw;
    $('#hPowerBar').style.width = Math.min(100, (pw / top) * 100) + '%';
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
    const b = h(`<div class="mbox" style="width:800px"><h2>게임 방법</h2><div class="body" style="line-height:1.75;font-size:14px">
      <b>🎯 목표</b> — <b>${SR.DEFAULT_CONFIG.maxRounds}라운드가 끝났을 때 총 전투력 순위가 ${SR.DEFAULT_CONFIG.win.topN}위 이내</b>면 승리! (도중에 끝나지 않아요. 전투력이 같으면 돈이 많은 쪽이 앞섭니다.)<br>
      <b>🔁 한 라운드</b> — ① 지급금 수령 → ② 정비(뽑기·아이템·강화·합성·판매·파티 편성) → ③ 던전 토벌(전리품 획득) → ④ 순위 발표.<br>
      <b>🎴 뽑기</b> — 카드를 1장씩 뽑습니다. 일반 등급은 <b>속성(💧🔥🌿)을 골라</b> 뽑아요. 이번 라운드에 그 팩을 뽑은 사람이 많을수록 상위 레벨 확률이 조금씩 내려가고, 적을수록 올라갑니다(고급~전설은 속성 무작위).<br>
      <b>⬆ 강화</b> — 카드 <b>하나만 선택</b>하고 재료(같은 속성) 개수를 ＋/−로 정합니다. 결과 레벨 = 대상 + 재료 합. 높을수록 성공률↓, 하락·파괴 위험↑. <b>✦ 합성</b>은 서로 다른 속성 2장 → 혼합 카드(8+4 → Lv12 확률).<br>
      <b>🌱 성장 보너스</b> — <b>총 전투력 하위 4명</b>에게만 확률로: 토벌 후 파티 카드 +1레벨 · 강화/합성 성공 시 추가 +1레벨 · 실패 구제 · 무료 뽑기.<br>
      <b>👥 파티</b> — 파티 최대 3개, 파티당 카드 3장. 파티에 소속된 카드만 전투력(순위)에 합산되고 전투에도 나갑니다.<br>
      <b>🏰 던전</b> — 전투력 제한은 없어요. <b>일반</b> / <b>속성 특화</b>(해당 속성 카드 전투력 +25%, 물·불·풀이 게임 전체에서 같은 횟수 특화) / <b>전리품 특화</b>(돈 없음, 전리품 최대 5개·확률↑). 몇 파티가 왔는지는 토벌이 끝나야 공개! 몬스터 총량은 고정이라 몰리면 전투력 비율대로 나눠 가져요.<br>
      <b>🎁 전리품</b> — 토벌 후 일정 확률로 아이템(최대 3개). 비싼 아이템일수록 드물게 나옵니다.<br>
      <b>🎒 아이템 상점</b> — 라운드마다 <b>최대 5종</b>만 무작위 진열, 새로고침은 <b>3번</b>까지. 🔮예언서(속성 특화 순서 확인)·🧪성장의 물약·🧲전리품 자석 등. 가진 아이템은 50%에 팔 수 있어요.<br>
      <b>🧟 전투(뱀파이어 서바이벌식)</b> — 보낸 파티마다 45초 생존전. 한 기를 <b>방향키/WASD</b>로 직접 조종(Space = 대시), 나머지 유닛은 따라다니며 자동 공격. 적을 잡으면 경험치 젬이 나오고, 레벨업마다 강화 3택1(1·2·3 키). 처치 수·남은 체력으로 수익 배율(×0.85~1.15)이 정해져요. 상성: 💧>🔥>🌿>💧
    </div><div style="text-align:right"><button class="btn" id="mClose">닫기</button></div></div>`);
    showModal(b); $('#mClose').onclick = closeModal;
  }

  // ─── 설정 ───────────────────────────────────────────────
  const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  function setPath(o, p, v) { const ks = p.split('.'); let c = o; for (let i = 0; i < ks.length - 1; i++) c = c[ks[i]]; c[ks[ks.length - 1]] = v; }
  const D = SR.DEFAULT_CONFIG;
  const itemFields = () => SR.ITEM_IDS.flatMap((id) => { const it = D.items[id]; return [[`items.${id}.price`, `${it.icon} ${it.name} 가격`, 1, 3000, 5], [`items.${id}.drop`, `${it.icon} 드랍 가중치`, 0, 200, 1]]; });
  const FIELDS = [
    ['게임', [['maxRounds', '최대 라운드', 3, 50, 1], ['win.topN', '승리 순위(이내)', 1, 9, 1], ['playerCount', '참가 인원(나 포함)', 3, 16, 1], ['seed', '시드 (0=무작위)', 0, 2147483647, 1]]],
    ['라운드 지급금', [['economy.roundIncome', '기본 지급금', 0, 1000, 5], ['economy.roundGrowth', '라운드당 증가', 0, 200, 1]]],
    ['뽑기 공통', [['draw.free', '시작 무료 속성 뽑기', 0, 30, 1], ['draw.limit', '라운드당 유료 뽑기 한도(0=무제한)', 0, 100, 1], ['draw.growth', '구매당 가격 상승률', 0, 0.5, 0.01], ['draw.crowd.base', '인기 보정 기준 뽑기 수', 0, 50, 1], ['draw.crowd.step', '1회당 상위 레벨 확률 변화', 0, 0.3, 0.005], ['draw.crowd.min', '보정 하한', 0.1, 1, 0.05], ['draw.crowd.max', '보정 상한', 1, 3, 0.05]]],
    ...D.draw.tiers.map((t, i) => [`뽑기: ${t.icon} ${t.name}`, [[`draw.tiers.${i}.price`, '1회 가격', 1, 10000, 5], ...Object.keys(t.weights).map((k) => [`draw.tiers.${i}.weights.${k}`, `Lv${k} 가중치`, 0, 1000, 1])]]),
    ['강화/합성 확률 (결과 레벨 L 기준)', [['enhance.successBase', 'L=2 성공률', 0, 1, 0.01], ['enhance.successStep', 'L당 성공률 감소', 0, 0.5, 0.005], ['enhance.successMin', '성공률 하한', 0, 1, 0.01], ['enhance.downStart', '하락 시작 L', 2, 60, 1], ['enhance.downBase', '하락 기본 확률', 0, 1, 0.01], ['enhance.downStep', 'L당 하락 증가', 0, 0.5, 0.005], ['enhance.downLevels', '하락 시 감소 레벨', 1, 5, 1], ['enhance.destroyStart', '파괴 시작 L', 2, 60, 1], ['enhance.destroyBase', '파괴 기본 확률', 0, 1, 0.01], ['enhance.destroyStep', 'L당 파괴 증가', 0, 0.5, 0.005]]],
    ['성장 보너스 (하위자 전용)', [['catchup.bottomN', '대상: 전투력 하위 N명', 0, 15, 1], ['catchup.dungeonLevelChance', '토벌 후 +1레벨 확률', 0, 1, 0.05], ['catchup.enhanceBonusChance', '강화/합성 성공 시 추가 +1 확률', 0, 1, 0.05], ['catchup.saveChance', '실패 구제 확률', 0, 1, 0.05], ['catchup.freeDrawChance', '라운드 시작 무료 뽑기 확률', 0, 1, 0.05]]],
    ['전투력·판매·시세', [['power.perCard', '카드 전투력 계수', 1, 100, 1], ['power.exp', '레벨 지수', 1, 3, 0.05], ['sell.base', '판매 기본가', 1, 500, 1], ['sell.exp', '판매가 레벨 지수', 1, 3, 0.05], ['market.demandBase', '기본 수요배율', 0.1, 3, 0.05], ['market.perDungeon', '속성 특화 시 수요 증가', 0, 2, 0.05], ['market.min', '수요 하한', 0.1, 3, 0.05], ['market.max', '수요 상한', 0.5, 6, 0.05]]],
    ['파티·진열대', [['party.count', '파티 수', 1, 4, 1], ['party.size', '파티당 카드 수', 1, 3, 1], ['shop.markup', '진열대 구매가 배율', 1, 5, 0.05], ['shop.ttl', '진열 유지 라운드', 1, 20, 1], ['shop.maxListings', '진열대 최대 수', 1, 100, 1]]],
    ['던전 공통', [['dungeon.attrBonus', '특화 속성 카드 전투력 보너스', 0, 3, 0.05], ['dungeon.roundScale', '라운드당 몬스터 강화율', 0, 0.2, 0.005], ['dungeon.killsPerRoll', '드랍 굴림당 처치 수', 1, 50, 1]]],
    ...D.dungeon.types.map((t, i) => [`던전: ${t.name}`, [[`dungeon.types.${i}.count`, '매 라운드 개수', t.id === 'special' ? 1 : 0, 4, 1], [`dungeon.types.${i}.monsterPower`, '몬스터 1마리당 필요 전투력', 1, 5000, 1], [`dungeon.types.${i}.battleMult`, '전투 몬스터 강화 배율', 0.3, 4, 0.05],
      [`dungeon.types.${i}.monsters.0`, '몬스터 수(최소)', 1, 500, 1], [`dungeon.types.${i}.monsters.1`, '몬스터 수(최대)', 1, 500, 1], [`dungeon.types.${i}.reward.0`, '마리당 보상(최소)', 0, 2000, 1], [`dungeon.types.${i}.reward.1`, '마리당 보상(최대)', 0, 2000, 1], [`dungeon.types.${i}.dropChance`, '드랍 확률(굴림당)', 0, 1, 0.01], [`dungeon.types.${i}.dropMax`, '최대 드랍 수', 0, 10, 1]]]),
    ['아이템 상점·가격·드랍', [['items.shopSize', '라운드 진열 종류 수', 1, 10, 1], ['items.resets', '새로고침 횟수', 0, 20, 1], ['items.sellRatio', '아이템 판매 비율', 0, 1, 0.05], ['items.luck.bonus', '🍀 성공률 증가(p)', 0, 0.5, 0.01], ['items.flag.bonus', '🚩 성과 배율 증가', 0, 0.5, 0.01], ['items.coupon.discount', '🎟️ 할인율', 0, 0.95, 0.05], ['items.magnet.bonus', '🧲 드랍 확률 증가(p)', 0, 1, 0.05], ['items.oracle.reveal', '🔮 공개 라운드 수', 1, 12, 1], ...itemFields()]],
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
      L.info('CONFIG', { op: 'settings_saved', warns: warns.length ? warns.join(';') : 'none', topN: v.win.topN, rounds: v.maxRounds }); closeModal();
    };
    $('#sSim').onclick = () => {
      const out = $('#simOut'); out.textContent = '시뮬레이션 중…'; $('#sSim').disabled = true;
      setTimeout(() => {
        const { cfg: v } = SR.validateConfig(collect()); v.seed = 0;
        const s = SR.sim.runMany(v, 100, 1000), pc = (o) => Object.keys(o).map((k) => `${(SR.PERSONALITY[k] || {}).label || k} ${(o[k] * 100).toFixed(0)}%`).join(' / ');
        const sp = (a) => a.map((x, i) => (i % 3 === 2 ? `R${i + 1}:${x}` : null)).filter(Boolean).join('  ');
        out.textContent = `[AI 10명 × ${s.games}판 / ${s.ms}ms]\n성향별 승리(상위 ${v.win.topN}위) 진입률: ${pc(s.winRate)}  (이상적: 각 ${(v.win.topN / v.playerCount * 100).toFixed(0)}%)\n최종 전투력 — 1위 ${s.finalTop} / 중간 ${s.finalMed} / 꼴찌 ${s.finalLow} (격차 ×${s.spread}) · 종료 시 평균 잔액 ${s.avgMoneyLeft} · 평균 전리품 ${s.avgDrops}개\n1위 전투력 추이: ${sp(s.topCurve)}\n중간 순위 추이: ${sp(s.medCurve)}\n→ 성향별 진입률이 비슷하고 격차가 너무 크지 않으면(×1.5~2.5) 적당합니다.`;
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
    const dm = S.market.demand, sp = S.dungeons.find((d) => d.type === 'special'), p0 = S.players[0], inc = S.cfg.economy.roundIncome + S.cfg.economy.roundGrowth * (S.round - 1);
    const notes = [`💰 라운드 지급금 <b>+${inc}</b>`];
    if (sp) notes.push(`${A[sp.attrs[0]].icon} <b>${A[sp.attrs[0]].name} 속성 특화 던전</b> 출현 — ${A[sp.attrs[0]].name} 카드 전투력 +${Math.round(S.cfg.dungeon.attrBonus * 100)}%`);
    if (S.catchup[0]) notes.push('🌱 <b>성장 보너스 대상!</b> (총 전투력 하위) — 토벌·강화 때 추가 레벨업 기회' + (p0.notes.some((n) => n.type === 'freeDraw') ? ' · 🎴 무료 뽑기 +1 획득!' : ''));
    const sp_el = h(`<div class="splash"><h1>라운드 ${S.round} / ${S.cfg.maxRounds}</h1><p style="font-size:18px;line-height:1.8">${notes.join('<br>')}</p><p style="font-size:16px">수요 ${ATTRS.map((x) => `${A[x].icon}<b class="${dm[x] >= 1 ? 'up' : 'down'}">${dm[x] >= 1 ? '▲' : '▼'}×${dm[x]}</b>`).join(' ')}</p><p class="dim" style="font-size:15px">${S.cfg.maxRounds}라운드 종료 시 순위 ${S.cfg.win.topN}위 이내가 승리 · 클릭하면 계속</p></div>`);
    $('#app').appendChild(sp_el); Snd.play('whoosh');
    await Promise.race([sleep(2200), new Promise((r) => sp_el.addEventListener('click', r, { once: true }))]);
    sp_el.remove(); renderCamp(true);
  }

  // ─── 정비 화면 ──────────────────────────────────────────
  const cardById = (id) => $(`.hand .card[data-id="${id}"]`);
  const ITEMS = () => G.S.cfg.items;
  const pc = (v) => Math.round(v * 100);
  const attrName = (c) => c.attrs.map((a) => A[a].name).join('');
  const attrIcon = (c) => c.attrs.map((a) => A[a].icon).join('');
  const nm = (c) => `${attrIcon(c)} ${attrName(c)}${c.attrs.length > 1 ? ' ✦' : ''} Lv${c.stack}`;
  G.matN = 1; G.useProtect = false; G.useLuck = false; G.shopTab = 'draw';
  function renderCamp(announce) {
    const n = h(`<div class="camp">
      <section class="hand-wrap"><div class="hand-title"><span>🃏 내 정령 카드 <span class="dim" id="cCount"></span></span><span class="dim" style="font-size:12px">카드 1장 선택 → 강화 · 다른 속성 2장 선택 → 합성 · P1~P3 = 소속 파티</span></div><div class="hand" id="hand"></div>
        <div class="parties-title"><span>👥 파티 편성 <span class="dim" style="font-size:11px">카드 1장 선택 → 빈 칸 클릭으로 배치</span> <span id="cu"></span></span><button class="btn gray" id="autoForm" style="font-size:12px;padding:3px 10px;box-shadow:0 3px 0 #000">자동 편성</button></div><div class="parties" id="parties"></div></section>
      <aside class="side"><div class="panel action" id="action"></div><div class="panel market" id="market"></div><button class="btn big gold" id="cGo">던전으로 출정 ▶</button></aside></div>`);
    setScreen(n);
    $('#cGo').onclick = () => { if (G.busy) return; Snd.play('click'); renderDungeons(); };
    $('#autoForm').onclick = () => { if (G.busy) return; SR.autoForm(G.S, G.S.players[0]); Snd.play('whoosh'); saveGame(); updateHud(); refreshAll(); };
    $('#hand').addEventListener('click', (ev) => { const c = ev.target.closest('.card'); if (c && !G.busy) toggleSel(+c.dataset.id); });
    refreshAll(); updateHud(false);
    if (announce) { const m = $('#market'); m.animate([{ transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 500 }); }
  }
  // 선택 규칙: 1장 = 강화 대상. 서로 다른 속성의 순수 카드 2장 = 합성. 그 외에는 새로 고른 카드가 단독 선택.
  function toggleSel(id) {
    const p = G.S.players[0], i = G.sel.indexOf(id);
    if (i >= 0) G.sel.splice(i, 1);
    else {
      const c = SR.findCard(p, id), o = G.sel.length === 1 ? SR.findCard(p, G.sel[0]) : null;
      if (o && c.attrs.length === 1 && o.attrs.length === 1 && c.attrs[0] !== o.attrs[0]) G.sel.push(id); else G.sel = [id];
    }
    G.matN = 1; Snd.play('click'); refreshHand(); refreshAction();
  }
  const refreshBanner = () => { const e = $('#cu'); if (e) e.innerHTML = G.S.catchup[0] ? `<span class="cubadge">🌱 성장 보너스 대상 (하위 ${G.S.cfg.catchup.bottomN}명)</span>` : ''; };
  const refreshAll = () => { refreshBanner(); refreshHand(); refreshParties(); refreshAction(); refreshMarket(); const g = $('#cGo'); if (g) g.disabled = !G.S.players[0].parties.some((pt) => pt.length); };
  const cardOrder = (c) => (c.attrs.length > 1 ? 10 : 0) + ATTRS.indexOf(c.attrs[0]);
  const matsOf = (p) => (G.sel.length === 1 ? SR.materialsFor(p, G.sel[0]) : []);
  function refreshHand() {
    const p = G.S.players[0], hand = $('#hand'); if (!hand) return;
    G.sel = G.sel.filter((id) => SR.findCard(p, id));
    hand.innerHTML = '';
    const mats = matsOf(p), matIds = new Set(G.sel.length === 1 ? mats.slice(0, G.matN).map((m) => m.id) : []);
    const cards = p.cards.slice().sort((a, b) => cardOrder(a) - cardOrder(b) || b.stack - a.stack || a.id - b.id);
    if (!cards.length) hand.appendChild(h('<div class="empty">카드가 없어요!<br>오른쪽 <b>뽑기</b> 탭에서 정령 카드를 뽑으세요 🃏</div>'));
    for (const c of cards) {
      const e = cardEl(c);
      if (G.sel.includes(c.id)) { e.classList.add('sel'); e.dataset.tag = G.sel.length === 2 ? '합성' : '대상'; }
      else if (matIds.has(c.id)) { e.classList.add('sel', 'matsel'); e.dataset.tag = '재료'; }
      const pi = SR.partyOf(p, c.id);
      if (pi >= 0) e.insertAdjacentHTML('beforeend', `<div class="ptag p${pi}">P${pi + 1}</div>`); else e.classList.add('bench');
      if (G.newIds.has(c.id)) e.classList.add('new');
      hand.appendChild(e);
    }
    G.newIds = new Set();
    const benchN = p.cards.filter((c) => SR.partyOf(p, c.id) < 0).length;
    $('#cCount').textContent = `(${p.cards.length}장 · 총 레벨 ${p.cards.reduce((s, c) => s + c.stack, 0)}${benchN ? ` · 벤치 ${benchN}장은 전투력 미반영` : ''})`;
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

  // ── 상점 패널: 뽑기 | 아이템 | 진열대 | 시세 ──
  const wSummary = (w) => { const tot = Object.values(w).reduce((a, b) => a + b, 0); return Object.keys(w).map((k) => `Lv${k} ${(w[k] / tot * 100).toFixed(w[k] / tot < 0.1 ? 1 : 0)}%`).join(' · '); };
  const schedHtml = (S) => Array.from({ length: S.cfg.maxRounds }, (_, i) => { const r = i + 1, known = r <= S.round || S.foreseen[r]; return `<span class="sch ${r === S.round ? 'cur' : r < S.round ? 'past' : ''}"><i>R${r}</i>${known ? A[S.schedule[i]].icon : '❔'}</span>`; }).join('');
  SR.ui_schedHtml = schedHtml;
  const ITEM_USE = { box: '사용', coupon: '사용', oracle: '사용', magnet: '사용', ticket: '사용' };
  const ITEM_HINT = { protect: '강화/합성 패널에서 사용', luck: '강화/합성 패널에서 사용', scout: '출정 화면에서 사용', flag: '출정 화면에서 사용', elixir: '카드 선택 후 강화 패널에서 사용' };
  function refreshMarket() {
    const S = G.S, m = $('#market'); if (!m) return;
    const p = S.players[0], tab = G.shopTab, n = S.shop.listings.filter((l) => l.sellerId !== 0).length, cfg = S.cfg;
    let body = '';
    if (tab === 'draw') {
      const left = cfg.draw.limit ? Math.max(0, cfg.draw.limit - p.drawsCycle) : '∞';
      const head = `<div class="dhead"><span>무료 <b>${p.freeDraws}</b>회 · 남은 구매 <b>${left}</b></span>${p.items.coupon > 0 || p.couponArmed ? `<button class="btn ${p.couponArmed ? 'gold' : 'gray'} mini-b" id="cpn">🎟️ ${p.couponArmed ? '쿠폰 적용중' : `쿠폰 사용 (${p.items.coupon})`}</button>` : ''}</div>`;
      const rows = [];
      cfg.draw.tiers.forEach((t, ti) => {
        for (const at of (t.byAttr ? ATTRS : [null])) {
          const pid = SR.packId(t, at), mod = SR.crowdMod(S, pid), cnt = S.crowd[pid] || 0, w = SR.tierWeights(S, t, at);
          const free = !!t.byAttr && p.freeDraws > 0, pr = free ? 0 : SR.drawPrice(S, p, t.id), can = free || (p.money >= pr && (!cfg.draw.limit || p.drawsCycle < cfg.draw.limit));
          const can5 = !free && p.money >= pr * 5 && (!cfg.draw.limit || p.drawsCycle + 5 <= cfg.draw.limit);
          const f5 = Math.min(5, p.freeDraws), modTxt = `<span class="${mod >= 1.001 ? 'up' : mod <= 0.999 ? 'down' : ''}">상위 ×${mod.toFixed(2)} ${mod >= 1.001 ? '▲' : mod <= 0.999 ? '▼' : ''}</span> · 오늘 ${cnt}회`;
          const nm = t.byAttr ? `${A[at].icon} ${A[at].name} ${t.name}` : `${t.icon} ${t.name} <span class="dim">(속성 무작위)</span>`;
          rows.push(`<div class="trow t${ti}"><div class="ti">${t.byAttr ? A[at].icon : t.icon}</div><div class="tx"><b>${nm}</b><small>${wSummary(w)}</small><small>${modTxt}</small></div>
            <div class="tb"><button class="btn ${can ? 'green' : 'gray'} mini-b" data-d="${t.id}" data-a="${at || ''}" data-n="1" ${can ? '' : 'disabled'}>${free ? '무료' : '💰' + pr}</button>${free ? `<button class="btn ${f5 >= 2 ? 'green' : 'gray'} mini-b" data-d="${t.id}" data-a="${at || ''}" data-n="${f5}" ${f5 >= 2 ? '' : 'disabled'}>×${f5}</button>` : `<button class="btn ${can5 ? 'gold' : 'gray'} mini-b" data-d="${t.id}" data-a="${at || ''}" data-n="5" ${can5 ? '' : 'disabled'}>×5</button>`}</div></div>`);
        }
      });
      body = head + '<div class="drawlist">' + rows.join('') + '</div>';
    } else if (tab === 'item') {
      const it = cfg.items, offers = S.itemShop.offers, mine = SR.ITEM_IDS.filter((id) => p.items[id] > 0);
      body = `<div class="dhead"><span>🛒 오늘의 진열 (${offers.length}종)</span><button class="btn ${S.itemShop.resets > 0 ? 'gold' : 'gray'} mini-b" id="rrl" ${S.itemShop.resets > 0 ? '' : 'disabled'}>🔄 새로고침 ${S.itemShop.resets}/${it.resets}</button></div><div class="drawlist">` + offers.map((id) => {
        const x = it[id], canB = p.money >= x.price;
        return `<div class="trow"><div class="ti">${x.icon}</div><div class="tx"><b>${x.name} <span class="own">×${p.items[id]}</span></b><small>${x.desc}</small></div><div class="tb"><button class="btn ${canB ? 'green' : 'gray'} mini-b" data-ib="${id}" ${canB ? '' : 'disabled'}>💰${x.price}</button></div></div>`;
      }).join('') + `</div><div class="dhead" style="margin-top:6px"><span>🎒 내 아이템 ${mine.length ? '' : '(없음)'}</span></div><div class="drawlist">` + mine.map((id) => {
        const x = it[id], sp = Math.max(1, Math.round(x.price * it.sellRatio)), useOk = ITEM_USE[id] && !(id === 'coupon' && p.couponArmed) && !(id === 'magnet' && p.magnetArmed);
        return `<div class="trow"><div class="ti">${x.icon}</div><div class="tx"><b>${x.name} <span class="own">×${p.items[id]}</span></b><small>${ITEM_USE[id] ? x.desc : ITEM_HINT[id]}${id === 'magnet' && p.magnetArmed ? ' · 적용 중' : ''}</small></div><div class="tb"><button class="btn red mini-b" data-is="${id}">판매 ${sp}</button>${ITEM_USE[id] ? `<button class="btn ${useOk ? 'gold' : 'gray'} mini-b" data-iu="${id}" ${useOk ? '' : 'disabled'}>사용</button>` : ''}</div></div>`;
      }).join('') + '</div>';
    } else if (tab === 'price') {
      let rows = '';
      for (const a of ATTRS) {
        const d = S.market.demand[a], up = d >= 1;
        rows += `<tr class="${S.market.count[a] ? 'special' : ''}"><td>${A[a].icon} ${A[a].name}</td><td>${S.market.count[a] ? '특화' : ''}</td><td class="${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ×${d}</td>` + [1, 3, 5].map((st) => `<td>${SR.sellPrice(S, { attrs: [a], stack: st })}</td>`).join('') + '</tr>';
      }
      body = `<table><tr><th></th><th>이번</th><th>수요</th><th>Lv1</th><th>Lv3</th><th>Lv5</th></tr>${rows}</table><div class="dhead" style="margin-top:6px"><span>🗓 속성 특화 일정 (🔮 예언서로 앞날 확인)</span></div><div class="sched">${schedHtml(S)}</div><div class="tip" style="margin-top:4px">특화 던전이 열린 속성은 수요↑ 판매가↑. 물·불·풀은 게임 전체에서 같은 횟수로 특화돼요.</div>`;
    } else {
      const ls = S.shop.listings.slice().sort((a, b) => SR.shopPrice(S, a.card) / a.card.stack - SR.shopPrice(S, b.card) / b.card.stack);
      body = '<div class="shelf">' + (ls.length ? ls.map((l) => {
        const pr = SR.shopPrice(S, l.card), mine = l.sellerId === 0, can = !mine && p.money >= pr;
        return `<div class="lrow ${mine ? 'mine' : ''}"><span class="li">${l.card.attrs.map((a) => A[a].icon).join('')}</span><span class="ls">Lv${l.card.stack}</span><span class="dim ln">${mine ? '내가 판 카드' : l.sellerName}</span><span class="lp">💰${pr}</span><button class="btn ${can ? 'green' : 'gray'} lb" data-l="${l.id}" ${can ? '' : 'disabled'}>${mine ? '내 카드' : '구매'}</button></div>`;
      }).join('') : '<div class="tip" style="padding:8px">진열된 카드가 없어요. 다른 참가자가 카드를 팔면 여기에 올라옵니다.</div>') + '</div>';
    }
    const tabs = [['draw', '🎴 뽑기'], ['item', '🎒 아이템'], ['shelf', `🏪 진열대 ${n}`], ['price', '📈 시세']];
    m.innerHTML = `<h3>🛒 상점 <span class="tabs">${tabs.map(([k, l]) => `<button class="tab ${tab === k ? 'on' : ''}" data-t="${k}">${l}</button>`).join('')}</span></h3><div class="mbody">${body}</div>`;
    m.querySelectorAll('.tab').forEach((t) => t.onclick = () => { G.shopTab = t.dataset.t; Snd.play('click'); refreshMarket(); });
    m.querySelectorAll('.lb[data-l]').forEach((b) => b.onclick = () => !G.busy && buyListingFlow(+b.dataset.l, b));
    m.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => !G.busy && drawFlow(b.dataset.d, b.dataset.a, +b.dataset.n));
    m.querySelectorAll('[data-ib]').forEach((b) => b.onclick = () => { if (G.busy) return; const r = SR.buyItem(S, p, b.dataset.ib); if (!r.ok) return Snd.play('bad'); Snd.play('coin'); floatText($('#hMoney'), '-' + r.price, 'bad', 0, 26); floatText(b, cfg.items[b.dataset.ib].icon + ' 구매!', 'good'); afterOp(); });
    m.querySelectorAll('[data-is]').forEach((b) => b.onclick = () => { if (G.busy) return; const r = SR.sellItem(S, p, b.dataset.is); if (!r.ok) return Snd.play('bad'); Snd.play('coin'); floatText($('#hMoney'), '+' + r.price, 'gold', 0, 26); afterOp(); });
    m.querySelectorAll('[data-iu]').forEach((b) => b.onclick = () => !G.busy && useItemFlow(b.dataset.iu, b));
    if ($('#rrl')) $('#rrl').onclick = () => { if (G.busy) return; const r = SR.rerollItemShop(S, p); if (!r.ok) return Snd.play('bad'); Snd.play('flip'); saveGame(); refreshMarket(); const mb = $('#market .mbody'); if (mb) mb.animate([{ opacity: 0.2, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 350 }); };
    if ($('#cpn')) $('#cpn').onclick = () => { if (G.busy || p.couponArmed) return; if (SR.armCoupon(S, p).ok) { Snd.play('good'); afterOp(); } };
  }
  async function useItemFlow(id, btn) {
    const S = G.S, p = S.players[0]; let r;
    if (id === 'box') return boxFlow();
    if (id === 'coupon') { r = SR.armCoupon(S, p); if (r.ok) { Snd.play('good'); G.shopTab = 'draw'; afterOp(); } else Snd.play('bad'); return; }
    if (id === 'magnet') { r = SR.armMagnet(S, p); if (r.ok) { Snd.play('good'); floatText(btn, '🧲 자석 장착!', 'good'); afterOp(); } else Snd.play('bad'); return; }
    if (id === 'ticket') { r = SR.useTicket(S, p); if (r.ok) { Snd.play('good'); floatText(btn, '🎫 무료 뽑기 +1', 'good'); G.shopTab = 'draw'; afterOp(); } else Snd.play('bad'); return; }
    if (id === 'oracle') {
      r = SR.useOracle(S, p); if (!r.ok) return Snd.play('bad'); G.busy = true; Snd.play('whoosh');
      const b = h(`<div class="mbox"><h2>🔮 점성술 예언</h2><div class="body" style="font-size:18px;line-height:2;text-align:center">${r.rounds.length ? r.rounds.map((x) => `라운드 ${x} → ${A[S.schedule[x - 1]].icon} <b>${A[S.schedule[x - 1]].name} 특화</b>`).join('<br>') : '남은 라운드가 없어요.'}</div><div style="text-align:center"><button class="btn big green" id="oc">확인</button></div></div>`);
      showModal(b); await waitClick($('#oc')); closeModal(); G.shopTab = 'price'; afterOp();
    }
  }
  function buyListingFlow(lid, btn) {
    const S = G.S, p = S.players[0], r = SR.buyListing(S, p, lid);
    if (!r.ok) { Snd.play('bad'); return; }
    Snd.play('coin'); floatText($('#hMoney'), '-' + r.price, 'bad', 0, 26); floatText(btn, `Lv${r.card.stack} 획득!`, 'good'); G.newIds.add(r.card.id); saveGame(); updateHud(); refreshAll();
  }
  const oddsHtml = (o, base) => `<div class="odds"><i class="s" style="width:${o.success * 100}%"></i><i class="k" style="width:${o.keep * 100}%"></i><i class="d" style="width:${o.down * 100}%"></i><i class="x" style="width:${o.destroy * 100}%"></i></div>
      <div class="oddslegend"><span class="s">성공 ${pc(o.success)}%</span><span class="k">유지 ${pc(o.keep)}%</span><span class="d">하락 ${pc(o.down)}%</span><span class="x">파괴 ${pc(o.destroy)}%</span></div>`;
  // 보호/행운 아이템 토글 (보유한 경우만)
  function itemToggles(p) {
    const it = ITEMS(); let s = '';
    if (p.items.protect > 0) s += `<button class="btn ${G.useProtect ? 'gold' : 'gray'} mini-b" id="tgP">${it.protect.icon} 보호 (${p.items.protect})</button>`;
    if (p.items.luck > 0) s += `<button class="btn ${G.useLuck ? 'gold' : 'gray'} mini-b" id="tgL">${it.luck.icon} 행운 (${p.items.luck})</button>`;
    return s ? `<div class="btnrow" style="margin-top:4px">${s}</div>` : '';
  }
  const curOpt = (p) => ({ protect: G.useProtect && p.items.protect > 0, luck: G.useLuck && p.items.luck > 0 });
  function refreshAction() {
    const S = G.S, p = S.players[0], box = $('#action'); if (!box) return;
    const cs = G.sel.map((id) => SR.findCard(p, id)), cfg = S.cfg;
    if (p.items.protect <= 0) G.useProtect = false; if (p.items.luck <= 0) G.useLuck = false;
    let html = '<h3>🛠 강화 · 합성</h3>', bind = null;
    if (cs.length === 0) html += `<div class="hint">카드를 선택하세요.<br>• <b>1장</b> → ⬆ 강화 (같은 속성 재료를 <b>N장</b> 골라 레벨 합산)<br>• <b>다른 속성 2장</b> → ✦ 합성 (레벨 합 결과, 8+4 → Lv12 확률)<br>• 결과 레벨이 높을수록 실패·하락·파괴 위험 ↑</div>`;
    else if (cs.length === 1) {
      const c = cs[0], mats = SR.materialsFor(p, c.id), N = Math.min(Math.max(1, G.matN), Math.max(1, mats.length)); G.matN = N;
      html += `<div class="lbl">${nm(c)} <span class="dim" style="font-size:12px">⚔${Math.round(SR.cardPower(cfg, c))} · 판매 💰${SR.sellPrice(S, c)}</span></div>`;
      if (mats.length) {
        const use = mats.slice(0, N), L = c.stack + use.reduce((s, m) => s + m.stack, 0), base = SR.levelOdds(cfg, L), o = SR.withItems(cfg, base, curOpt(p));
        html += `<div class="stepper"><span>재료</span><button class="btn gray mini-b" id="mMinus" ${N <= 1 ? 'disabled' : ''}>−</button><b class="sn">${N}</b><button class="btn gray mini-b" id="mPlus" ${N >= mats.length ? 'disabled' : ''}>＋</button><span class="dim">/ ${mats.length}장 (낮은 레벨부터)</span></div>
          <div class="hint" style="margin:2px 0">${use.map((m) => 'Lv' + m.stack).join(' + ')} → <b style="color:#fcd34d">Lv${c.stack} + ${L - c.stack} = Lv${L}</b> 시도 · ⚔ ${Math.round(SR.cardPower(cfg, c))} → ${Math.round(SR.cardPower(cfg, { attrs: c.attrs, stack: L }))}</div>${oddsHtml(o)}${itemToggles(p)}`;
        bind = 'up';
        html += `<div class="btnrow"><button class="btn green" id="aUp">⬆ 강화 시도</button><button class="btn red" id="aSell" style="font-size:14px">판매 💰${SR.sellPrice(S, c)}</button></div>`;
      } else html += `<div class="hint">${c.attrs.length > 1 ? '혼합 카드는 같은 혼합 카드끼리만 강화돼요.' : '같은 속성 카드가 더 있어야 강화할 수 있어요.'}${c.attrs.length === 1 ? '<br>다른 속성 순수 카드를 하나 더 고르면 ✦ 합성.' : ''}</div><div class="btnrow"><button class="btn red" id="aSell">판매 💰${SR.sellPrice(S, c)}</button></div>`;
      if (p.items.elixir > 0) html += `<div class="btnrow" style="margin-top:4px"><button class="btn gold mini-b" id="aElx">🧪 성장의 물약 +1레벨 (${p.items.elixir})</button></div>`;
      html += `<div class="btnrow" style="margin-top:4px">${p.parties.map((pt, i) => `<button class="btn gray mini-b pbtn" data-pi="${i}" ${SR.partyOf(p, c.id) === i ? 'disabled' : ''}>파티${i + 1}</button>`).join('')}${SR.partyOf(p, c.id) >= 0 ? '<button class="btn gray mini-b" id="aOut">소속 해제</button>' : ''}</div>`;
    } else {
      const [a, b] = cs, L = a.stack + b.stack, o = SR.withItems(cfg, SR.levelOdds(cfg, L), curOpt(p)), hi = a.stack === b.stack ? '둘 중 하나' : (a.stack > b.stack ? nm(a) : nm(b));
      html += `<div class="lbl">✦ 합성: ${nm(a)} + ${nm(b)}</div><div class="hint">성공 시 혼합 <b style="color:#fcd34d">Lv${a.stack}+${b.stack} = Lv${L}</b> (⚔ ${Math.round(SR.cardPower(cfg, a) + SR.cardPower(cfg, b))} → ${Math.round(SR.cardPower(cfg, { attrs: [a.attrs[0], b.attrs[0]], stack: L }))})<br>실패 시 위험 대상: <b>${hi}</b></div>${oddsHtml(o)}${itemToggles(p)}<div class="btnrow"><button class="btn" id="aSyn" style="background:#8b5cf6">✦ 합성 시도</button></div>`;
      bind = 'syn';
    }
    box.innerHTML = html;
    box.querySelectorAll('.pbtn').forEach((b) => b.onclick = () => {
      if (G.busy) return; const i = +b.dataset.pi, c = cs[0], pt = p.parties[i];
      const r = SR.assignParty(S, p, c.id, i, pt.length >= S.cfg.party.size ? pt[pt.length - 1] : null);
      if (r.ok) { Snd.play('click'); saveGame(); updateHud(); refreshAll(); }
    });
    const re = () => { Snd.play('click'); refreshHand(); refreshAction(); };
    if ($('#aOut')) $('#aOut').onclick = () => { SR.unassign(S, p, G.sel[0]); Snd.play('click'); saveGame(); updateHud(); refreshAll(); };
    if ($('#aSell')) $('#aSell').onclick = () => !G.busy && sellFlow();
    if ($('#aElx')) $('#aElx').onclick = () => !G.busy && elixirFlow();
    if ($('#mMinus')) $('#mMinus').onclick = () => { G.matN = Math.max(1, G.matN - 1); re(); };
    if ($('#mPlus')) $('#mPlus').onclick = () => { G.matN++; re(); };
    if ($('#tgP')) $('#tgP').onclick = () => { G.useProtect = !G.useProtect; re(); };
    if ($('#tgL')) $('#tgL').onclick = () => { G.useLuck = !G.useLuck; re(); };
    if (bind === 'up' && $('#aUp')) $('#aUp').onclick = () => !G.busy && reinforceFlow();
    if (bind === 'syn' && $('#aSyn')) $('#aSyn').onclick = () => !G.busy && synthFlow();
  }
  function afterOp() { saveGame(); updateHud(); refreshAll(); G.busy = false; }

  // ── 뽑기 연출 (카드 n장 순차 공개) ──
  async function revealCards(cards, title) {
    const row = h('<div class="packrowc"></div>'), backs = cards.map(() => { const b = h('<div class="card back"></div>'); row.appendChild(b); return b; });
    const box = h(`<div class="mbox"><h2>${title}</h2></div>`); box.appendChild(row);
    const btns = h('<div style="display:flex;gap:10px;justify-content:center;min-height:56px"></div>'); box.appendChild(btns);
    showModal(box); Snd.play('whoosh'); await sleep(350);
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i], e = cardEl(c); e.classList.add('flip'); backs[i].replaceWith(e); Snd.play('flip');
      if (c.stack >= 2) { burst(e, [A[c.attrs[0]].color, '#fff3b0'], Math.min(40, c.stack * 6)); floatText(e, c.stack >= 6 ? '초대박!!' : c.stack >= 3 ? '대박!' : '굿!', 'good', 0, -80); Snd.play(c.stack >= 3 ? 'good' : 'coin'); }
      G.newIds.add(c.id); await sleep(cards.length > 1 ? 420 : 560);
    }
    btns.innerHTML = '<button class="btn green big" id="pk">카드 받기</button>'; await waitClick($('#pk')); closeModal();
  }
  async function drawFlow(tierId, attr, count) {
    const S = G.S, p = S.players[0]; G.busy = true; const got = []; let spent = 0;
    for (let i = 0; i < count; i++) { const r = SR.draw(S, p, tierId, attr || undefined); if (!r.ok) break; got.push(r.card); spent += r.price; }
    if (!got.length) { G.busy = false; Snd.play('bad'); return; }
    if (spent) { Snd.play('coin'); floatText($('#hMoney'), '-' + spent, 'bad', 0, 26); }
    updateHud(); const tt = S.cfg.draw.tiers.find((t) => t.id === tierId); await revealCards(got, `${attr ? A[attr].icon + ' ' + A[attr].name + ' ' : ''}${tt.icon} ${tt.name} ×${got.length}`); afterOp();
  }
  async function boxFlow() {
    const S = G.S, p = S.players[0]; G.busy = true; const r = SR.useBox(S, p);
    if (!r.ok) { G.busy = false; return; }
    await revealCards([r.card], '🎁 카드 상자!'); afterOp();
  }

  // ── 강화 연출: 재료 N장이 대상으로 빨려 들어간 뒤 결과 ──
  async function reinforceFlow() {
    const S = G.S, p = S.players[0]; G.busy = true;
    const tid = G.sel[0], mats = SR.materialsFor(p, tid).slice(0, G.matN), mids = mats.map((m) => m.id), tEl = cardById(tid), mEls = mids.map(cardById), opt = curOpt(p);
    const res = SR.reinforce(S, p, tid, mids, opt); if (!res.ok) { G.busy = false; Snd.play('bad'); return; }
    const tr = tEl.getBoundingClientRect();
    mEls.forEach((mEl) => { if (!mEl) return; const mr = mEl.getBoundingClientRect(); mEl.style.setProperty('--mx', tr.left - mr.left + 'px'); mEl.style.setProperty('--my', tr.top - mr.top + 'px'); mEl.classList.add('fx-mat'); });
    Snd.play('whoosh'); await sleep(480);
    const cs = tEl.querySelector('.cs'), tag = (res.used.protect ? '🛡️' : '') + (res.used.luck ? '🍀' : '');
    if (res.outcome === 'success') { cs.textContent = res.after; tEl.classList.add('fx-success'); floatText(tEl, `성공! Lv${res.before}→${res.after}`, 'good'); burst(tEl, ['#ffe066', '#fff', '#fbbf24'], 22 + Math.min(30, res.after * 2)); Snd.play('good'); }
    else if (res.outcome === 'keep') { tEl.classList.add('fx-keep'); floatText(tEl, tag && res.baseOdds.destroy + res.baseOdds.down > 0 ? '부적이 지켜줬어요' : '변화 없음', 'blue'); Snd.play('keep'); }
    else if (res.outcome === 'down') { cs.textContent = res.after; tEl.classList.add('fx-down'); floatText(tEl, `하락 ▼ Lv${res.after}`, 'bad'); Snd.play('bad'); }
    else { tEl.classList.add('fx-destroy'); floatText(tEl, '파괴!', 'bad'); burst(tEl, ['#ef4444', '#f97316', '#111'], 30); Snd.play('boom'); }
    if (res.bonus === 'extra') { await sleep(350); floatText(tEl, '🌱 성장 보너스 +1레벨!', 'gold', 0, -40); burst(tEl, ['#86efac', '#fff'], 16); Snd.play('good'); }
    else if (res.bonus === 'saved') { await sleep(350); floatText(tEl, '🌱 성장 보너스: 실패 구제!', 'gold', 0, -40); }
    await sleep(res.outcome === 'destroy' ? 800 : 900);
    G.sel = res.outcome === 'destroy' ? [] : [tid]; G.matN = 1; afterOp();
  }
  async function synthFlow() {
    const S = G.S, p = S.players[0]; G.busy = true;
    const [ia, ib] = G.sel, ea = cardById(ia), eb = cardById(ib);
    const res = SR.synthesize(S, p, ia, ib, curOpt(p)); if (!res.ok) { G.busy = false; Snd.play('bad'); return; }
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
    const msg = { success: `✦ 합성 성공! Lv${res.level + (res.bonus === 'extra' ? 1 : 0)}`, keep: '합성 실패 (피해 없음)', down: '합성 실패 — 높은 쪽 하락', destroy: '합성 실패 — 높은 쪽 파괴!' }[res.outcome];
    floatText($('#action'), msg + (res.bonus === 'extra' ? ' 🌱+1' : res.bonus === 'saved' ? ' 🌱구제' : ''), res.outcome === 'success' ? 'good' : res.outcome === 'keep' ? 'blue' : 'bad', 0, 40);
    if (res.hybrid) G.newIds.add(res.hybrid.id);
    G.sel = res.hybrid ? [res.hybrid.id] : []; if (res.outcome === 'destroy') G.sel = []; G.matN = 1; afterOp();
  }
  async function elixirFlow() {
    const S = G.S, p = S.players[0]; G.busy = true; const id = G.sel[0], e = cardById(id), r = SR.useElixir(S, p, id);
    if (!r.ok) { G.busy = false; Snd.play('bad'); return; }
    if (e) { e.querySelector('.cs').textContent = r.card.stack; e.classList.add('fx-success'); floatText(e, `🧪 Lv${r.before}→${r.card.stack}`, 'good'); burst(e, ['#86efac', '#fff', '#fde047'], 22); }
    Snd.play('good'); await sleep(900); afterOp();
  }
  async function sellFlow() {
    const S = G.S, p = S.players[0]; G.busy = true;
    const id = G.sel[0], e = cardById(id), r = SR.sellCard(S, p, id); if (!r.ok) { G.busy = false; return; }
    e.classList.add('fx-sell'); Snd.play('coin'); floatText(e, `+${r.price} 💰`, 'gold'); floatText(e, '진열대에 올라감', 'blue', 0, 30); await sleep(550);
    G.sel = []; G.matN = 1; afterOp();
  }
  SR.ui = { G, Snd, h, $, sleep, floatText, burst, countTo, popEl, updateHud, setScreen, showModal, closeModal, waitClick, cardEl, store, saveGame, renderCamp, applyUi, fit, renderTitle, showSettings, showLog, nextRound, startNewGame, resumeGame };
})();
