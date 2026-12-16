// VERSION: v0.4.0 — 2026-12-16 — 던전 3유형(일반/속성특화/전리품) 선택, 뱀파이어 서바이벌식 실시간 전투 UI(캔버스), 전리품·보너스 결과, 순위 승리권 표시
// v0.3.0 — 2026-12-16 — 초/중/상급 던전·다중 속성 표시, 입장 범위 제한, 정찰/출정 깃발 아이템, 전투 난이도 반영 (2/2)
// v0.2.0 — 파티별 던전 배정, 파티 단위 5x5 전투 큐, 파티 단위 결과 공개
// v0.1.0 — 던전 선택, 5x5 전투 연출, 결과 공개, 랭킹, 종료
(function () {
  'use strict';
  const SR = globalThis.SR, U = SR.ui, L = SR.Logger, A = SR.ATTR_INFO;
  const { G, Snd, h, $, sleep, floatText, burst, countTo, popEl, updateHud, setScreen, waitClick, store } = U;
  const MONICON = { fire: '🐲', water: '🐙', grass: '🐛' };
  const clamp = SR.clamp;

  // ─── 던전 선택 (파티별 배정) ───────────────────────────────
  const uIcon = (u) => u.attrs.map((a) => A[a].icon).join('');
  const uName = (u) => u.attrs.map((a) => A[a].name).join('') + (u.attrs.length > 1 ? ' ✦' : '') + ' Lv' + u.stack;
  const dIcon = (d) => d.attrs.map((a) => A[a].icon).join('') || (d.type === 'loot' ? '💎' : '⚔️');
  const TYPE_NOTE = { normal: '무속성 · 기본 던전', special: '', loot: '돈 없음 · 전리품 특화' };
  function renderDungeons() {
    const S = G.S, p = S.players[0], cfg = S.cfg; G.assign = {}; G.flagParty = null;
    const pts = p.parties.map((pt, i) => i).filter((i) => p.parties[i].length);
    const itemIcons = '🛡️🍀🧲'; void itemIcons;
    const cards = S.dungeons.map((d) => {
      const rib = d.type === 'special' ? `<div class="rib">${A[d.attrs[0]].icon} ${A[d.attrs[0]].name} 속성 특화 · 겹치면 +${Math.round(cfg.dungeon.attrBonus * 100)}%</div>` : d.type === 'loot' ? '<div class="rib loot">💎 전리품 특화 · 돈 없음</div>' : '<div class="rib gray">일반</div>';
      const tog = pts.map((i) => {
        const raw = SR.partyPower(cfg, p, i), pw = SR.partyPower(cfg, p, i, d.attrs), solo = Math.min(d.monsters, Math.floor(pw / d.mp));
        return `<button class="ptog" data-p="${i}" data-d="${d.id}">파티${i + 1} ⚔${raw}${pw !== raw ? `→${pw}` : ''}<br><small>혼자면 ${solo}마리${d.gold ? ' · 💰' + solo * d.reward : ''}</small></button>`;
      }).join('');
      return `<div class="dcard type-${d.type} ${d.type === 'special' ? 'special' : ''}" data-id="${d.id}" style="--sc:${d.type === 'special' ? A[d.attrs[0]].color + '88' : d.type === 'loot' ? '#a16207aa' : '#000'}">${rib}
        <div class="dn">${d.name}</div><div class="big">${dIcon(d)}</div>
        <div class="kv"><span>몬스터 총량</span><b>${d.monsters}마리</b></div><div class="kv"><span>마리당 보상</span><b>${d.gold ? '💰' + d.reward : '없음'}</b></div><div class="kv"><span>필요 전투력/마리</span><b>${Math.round(d.mp)}</b></div>
        <div class="kv"><span>🎁 전리품</span><b>${Math.round(d.dropChance * 100)}% × 최대 ${d.dropMax}</b></div>
        <div class="est"><div class="pb2">${tog || '<span class="dim">편성된 파티가 없어요</span>'}</div></div>
        <div class="who" data-who="${d.id}">${S.scouted[d.id] != null ? `AI 파티 <q>${S.scouted[d.id]}</q>개` : '참가 파티 <q>??</q>개'}</div>
        ${p.items.scout > 0 || S.scouted[d.id] != null ? `<button class="btn gray scoutb" data-sc="${d.id}" ${S.scouted[d.id] != null ? 'disabled' : ''}>${S.scouted[d.id] != null ? `🔭 AI ${S.scouted[d.id]}파티` : `🔭 정찰 (${p.items.scout})`}</button>` : ''}</div>`;
    }).join('');
    const opt = (ic, id, n, extra) => (n > 0 ? `<label class="flagsel">${ic} ${extra}(${n}) <select id="${id}"><option value="">사용 안 함</option>${pts.map((i) => `<option value="${i}">파티 ${i + 1}</option>`).join('')}</select></label>` : '');
    const flagOpt = opt('🚩', 'dFlag', p.items.flag, '깃발');
    const mg = p.magnetArmed ? '<span class="flagsel">🧲 자석 적용 중</span>' : p.items.magnet > 0 ? '<button class="btn gray mini-b" id="dMag">🧲 자석 사용 (' + p.items.magnet + ')</button>' : '';
    const n = setScreen(h(`<div class="dsel"><h2>⚔ 파티를 어디로 보낼까요? <small style="font-size:14px;color:#9fb0c0">전투력 제한 없음 · 참가 규모는 토벌이 끝나야 공개</small></h2><div class="sched" style="justify-content:center">🗓 특화 일정 ${SR.ui_schedHtml(S)}</div><div class="row">${cards}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><button class="btn gray" id="dBack">◀ 정비로</button>${flagOpt}${mg}<div class="stepbar" id="dSum">파티를 배정하세요</div><button class="btn big red" id="dGo" disabled>출정!</button></div></div>`));
    const refresh = () => {
      n.querySelectorAll('.ptog').forEach((b) => b.classList.toggle('on', G.assign[b.dataset.p] === b.dataset.d));
      const ks = Object.keys(G.assign);
      $('#dSum').textContent = ks.length ? ks.map((k) => `P${+k + 1}→${S.dungeons.find((d) => d.id === G.assign[k]).name}`).join(' · ') : '파티를 배정하세요';
      $('#dGo').disabled = !ks.length;
      n.querySelectorAll('.dcard').forEach((c) => c.classList.toggle('sel', ks.some((k) => G.assign[k] === c.dataset.id)));
    };
    n.querySelectorAll('.ptog').forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); if (G.assign[b.dataset.p] === b.dataset.d) delete G.assign[b.dataset.p]; else G.assign[b.dataset.p] = b.dataset.d; Snd.play('click'); refresh(); });
    n.querySelectorAll('[data-sc]').forEach((b) => b.onclick = (ev) => {
      ev.stopPropagation(); const r = SR.scout(S, p, b.dataset.sc); if (!r.ok) return Snd.play('bad');
      Snd.play('good'); U.saveGame(); const wh = n.querySelector(`[data-who="${b.dataset.sc}"]`); wh.innerHTML = `AI 파티 <q>${r.count}</q>개`; floatText(wh, '정찰 완료!', 'gold'); b.textContent = `🔭 AI ${r.count}파티`; b.disabled = true;
    });
    if ($('#dMag')) $('#dMag').onclick = () => { if (SR.armMagnet(S, p).ok) { Snd.play('good'); U.saveGame(); renderDungeons(); } };
    $('#dBack').onclick = () => { Snd.play('click'); U.renderCamp(false); };
    $('#dGo').onclick = () => {
      Snd.play('whoosh'); G.queue = Object.keys(G.assign).map(Number).sort().map((i) => ({ party: i, dungeon: G.assign[i] })); G.done = []; G.total = G.queue.length;
      const fl = $('#dFlag') && $('#dFlag').value !== '' ? +$('#dFlag').value : null; G.flagParty = null;
      if (fl != null && G.assign[fl] != null && p.items.flag > 0) { p.items.flag--; G.flagParty = fl; L.info('ITEM', { op: 'flag', party: fl + 1, bonus: cfg.items.flag.bonus }); }
      L.info('DECISION', { round: S.round, op: 'deploy', parties: G.queue.map((e) => `P${e.party + 1}>${e.dungeon}`).join(','), flag: G.flagParty == null ? 'none' : 'P' + (G.flagParty + 1), magnet: p.magnetArmed }); nextBattle();
    };
  }
  // 전투 성과 기록 (깃발 아이템 보너스 반영)
  function pushDone(entry, perf) {
    const bonus = G.flagParty === entry.party ? G.S.cfg.items.flag.bonus : 0;
    G.done.push({ party: entry.party, dungeon: entry.dungeon, perf: perf + bonus, flag: bonus > 0 });
  }
  function nextBattle() {
    if (!G.queue.length) return resolveAll();
    renderBattleSetup(G.queue.shift());
  }
  function resolveAll() {
    const S = G.S, res = SR.resolveRound(S, G.done.map((d) => ({ party: d.party, dungeon: d.dungeon, perf: d.perf })));
    G.lastResult = res; G.bt = null; saveGameSafe(); renderResults(res);
  }
  const monMultOf = (d) => Math.sqrt(d.mp / G.S.cfg.dungeon.types[0].monsterPower) * d.battleMult;
  const partyCardsFor = (entry, d) => { const S = G.S, p = S.players[0]; return SR.partyCards(p, entry.party).map((c) => ({ attrs: c.attrs, stack: c.stack, power: SR.cardPower(S.cfg, c, d.attrs) })); };
  function autoPerf(entry) { // 자동 전투 결과만 (조종 없음, 즉시)
    const S = G.S, d = S.dungeons.find((x) => x.id === entry.dungeon);
    return SR.Battle.runAuto({ cards: partyCardsFor(entry, d), dungeonAttrs: d.attrs, monMult: monMultOf(d), seed: (SR.rnd(S) * 2147483647) | 0 }).result.perf;
  }

  // ─── 전투 (뱀파이어 서바이벌식 실시간 생존전) ───────────────────
  const BW = SR.Battle.W, BH = SR.Battle.H, DT = SR.Battle.DT, UP = SR.Battle.UPGRADES;
  const keys = {};
  const moveKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'Digit1', 'Digit2', 'Digit3'];
  document.addEventListener('keydown', (ev) => {
    const bt = G.bt; if (!bt || !bt.running || !bt.B || bt.B.over) return;
    if (moveKeys.includes(ev.code)) ev.preventDefault();
    keys[ev.code] = true;
    if (ev.code === 'Space') bt.B.cmd.dash = true;
    if (bt.B.pending && ['Digit1', 'Digit2', 'Digit3'].includes(ev.code)) pickUpgrade(+ev.code.slice(-1) - 1);
  });
  document.addEventListener('keyup', (ev) => { keys[ev.code] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  const inputVec = () => { const x = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), y = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0), l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l }; };
  const BG = { fire: ['#3b1a14', '#1d0d0a'], water: ['#12283f', '#08131f'], grass: ['#143b20', '#08190f'], none: ['#1e2c3b', '#0e1721'] };
  const unitIcons = (u) => u.attrs.map((a) => A[a].icon).join('');
  function newBattle(ctrl) {
    const bt = G.bt;
    bt.B = SR.Battle.create({ cards: bt.cards, dungeonAttrs: bt.d.attrs, monMult: monMultOf(bt.d), seed: bt.seed, controlled: ctrl });
    bt.texts = []; bt.rings = []; bt.aura = {}; bt.lastHit = 0; bt.lastTick = 0; bt.lastHurt = 0;
    return bt.B;
  }
  function renderBattleSetup(entry) {
    const S = G.S, d = S.dungeons.find((x) => x.id === entry.dungeon), cards = partyCardsFor(entry, d);
    const seed = (SR.rnd(S) * 2147483647) | 0, best = cards.reduce((bi, c, i) => (c.power > cards[bi].power ? i : bi), 0);
    G.bt = { d, entry, cards, seed, ctrl: best, running: false, skip: false, speed: 1 };
    L.info('BATTLE', { op: 'setup', round: S.round, party: entry.party + 1, dungeon: d.id, type: d.type, seed, monMult: +monMultOf(d).toFixed(2), units: cards.map((c) => c.attrs.join('+') + c.stack + ':' + Math.round(c.power)).join(',') });
    newBattle(G.bt.ctrl);
    setScreen(h(`<div class="vs"><div class="bpanel" id="bLeft"></div><div class="vsmid"><div class="vstop" id="vTop"></div><div class="vswrap"><canvas id="cv" width="${BW}" height="${BH}"></canvas></div><div class="tip" id="bTip"></div></div><div class="bpanel" id="bRight"></div></div>`));
    drawSetupLeft(); drawRight(); drawTop(); drawCanvas();
  }
  const stepLabel = () => `파티 ${G.done.length + 1}/${G.total}`;
  function drawSetupLeft() {
    const bt = G.bt, B = bt.B, left = $('#bLeft');
    const chips = B.units.map((u) => {
      const b = SR.Battle.UNIT_BASE[u.attrs[0]];
      return `<div class="uchip ${bt.ctrl === u.idx ? 'ctrl' : ''}" data-i="${u.idx}"><div class="ic">${unitIcons(u)}</div>
        <div class="tx"><b>${uName(u)}</b><br>HP ${u.maxHp} · ⚔ ${Math.round(u.power)}<br><span class="dim">${u.attrs.map((a) => SR.Battle.UNIT_BASE[a].name).join(' + ')}</span></div><div class="radio">${bt.ctrl === u.idx ? '🎮 조종' : '자동'}</div></div>`;
    }).join('');
    const rest = G.queue.length;
    left.innerHTML = `<div class="panel"><h3>🧙 ${stepLabel()} 출전 유닛</h3><div class="tip" style="margin-bottom:6px">🎮 표시된 1기를 <b>방향키/WASD</b>로 직접 조종하고, 나머지는 따라다니며 자동 공격합니다. 눌러서 조종 유닛 변경.</div>${chips}</div>
      <div style="display:flex;flex-direction:column;gap:7px"><button class="btn big green" id="bStart">전투 시작 ▶</button><button class="btn gray" id="bAuto">조종 없이 지켜보기</button><button class="btn gray" id="bSkip">⏩ 이 파티 즉시 결과(자동)</button>${rest ? '<button class="btn gray" id="bAll">⏩ 남은 파티 전부 즉시 결과</button>' : ''}</div>`;
    left.querySelectorAll('.uchip').forEach((c) => c.onclick = () => { bt.ctrl = +c.dataset.i; newBattle(bt.ctrl); Snd.play('click'); drawSetupLeft(); drawCanvas(); });
    $('#bStart').onclick = () => startBattle(bt.ctrl);
    $('#bAuto').onclick = () => startBattle(null);
    $('#bSkip').onclick = () => { pushDone(bt.entry, autoPerf(bt.entry)); nextBattle(); };
    if ($('#bAll')) $('#bAll').onclick = () => { pushDone(bt.entry, autoPerf(bt.entry)); while (G.queue.length) { const e = G.queue.shift(); pushDone(e, autoPerf(e)); } resolveAll(); };
    $('#bTip').textContent = '상성: 💧물 > 🔥불 > 🌿풀 > 💧물 (유리 ×1.5 / 불리 ×0.7) · 몬스터를 잡으면 젬이 떨어지고 레벨업마다 강화 3택1';
  }
  function drawRight() {
    const bt = G.bt, B = bt.B, d = bt.d;
    $('#bRight').innerHTML = `<div class="panel"><h3>${dIcon(d)} ${d.name} <small class="dim">${d.typeName}</small></h3><div class="tip">파티 ${bt.entry.party + 1} · 유닛 ${B.units.length}기<br>목표: ${B.dur}초 안에 몬스터 <b>${B.quota}마리</b> 처치<br>몬스터 강도 ×${monMultOf(d).toFixed(2)} (파티 강도에 비례)<br><br>처치 수·남은 체력·생존으로 <b>전투 성과(×0.85~1.15)</b>가 정해지고 이 파티의 토벌 수익에 곱해집니다.${d.attrs.length ? `<br><br>${dIcon(d)} 속성 특화: 겹치는 카드 속성 1개당 전투력 +${Math.round(G.S.cfg.dungeon.attrBonus * 100)}% · 몬스터도 해당 속성이 많아요` : ''}${d.type === 'loot' ? '<br><br>💎 전리품 특화: 돈은 없지만 아이템이 많이 나와요' : ''}${G.flagParty === bt.entry.party ? `<br>🚩 출정 깃발: 성과 배율 +${G.S.cfg.items.flag.bonus.toFixed(2)}` : ''}</div></div>
      <div class="panel"><h3>🎮 조작</h3><div class="tip">• <b>방향키 / WASD</b> = 이동<br>• <b>Space</b> = 대시(무적, 쿨 4초)<br>• 레벨업 시 <b>1·2·3</b> 키 또는 클릭으로 강화 선택<br>• 🔥화염구 · 💧물 화살 · 🌿가시 오라는 자동 공격</div></div>`;
  }
  function drawTop() {
    const bt = G.bt, B = bt.B, el = $('#vTop'); if (!el) return;
    el.innerHTML = `<span>⏱ <b id="vT">${Math.max(0, Math.ceil(B.dur - B.t))}</b>s</span><span>☠ <b id="vK">${B.kills}</b>/${B.quota}</span><div class="killbar"><i id="vKb" style="width:${Math.min(100, B.kills / B.quota * 100)}%"></i></div><span>LV <b id="vL">${B.level}</b></span><div class="xpbar"><i id="vX" style="width:${B.xp / B.xpNeed * 100}%"></i></div>`;
  }
  function updateTop() {
    const B = G.bt.B, set = (id, v) => { const e = $(id); if (e) e.textContent = v; };
    set('#vT', Math.max(0, Math.ceil(B.dur - B.t))); set('#vK', B.kills); set('#vL', B.level);
    const kb = $('#vKb'), xb = $('#vX'); if (kb) kb.style.width = Math.min(100, B.kills / B.quota * 100) + '%'; if (xb) xb.style.width = Math.min(100, B.xp / B.xpNeed * 100) + '%';
  }
  function drawBattleLeft() {
    const bt = G.bt, B = bt.B, left = $('#bLeft');
    const st = B.units.map((u) => `<div class="uchip ${u.idx === B.controlled ? 'ctrl' : ''}" data-u="${u.id}"><div class="ic">${unitIcons(u)}</div><div class="tx"><b>${uName(u)}</b><div class="hpb"><i id="hpB-${u.id}" style="width:100%"></i></div><span id="hpT-${u.id}" class="dim">HP ${u.hp}/${u.maxHp}</span></div><div class="radio">${u.idx === B.controlled ? '🎮' : '자동'}</div></div>`).join('');
    left.innerHTML = `<div class="panel"><h3>⚔ ${stepLabel()}</h3>${st}</div>
      <div class="speedrow">${B.controlled == null ? [1, 2, 4].map((s) => `<button class="btn gray ${bt.speed === s ? 'on' : ''}" data-s="${s}">×${s}</button>`).join('') : '<div class="tip">직접 조종 중 (배속 불가)</div>'}</div>
      ${B.controlled != null ? '<button class="btn gray skillbtn" id="bDash" style="font-size:14px"><div class="cdov" id="cdov"></div>💨 대시 (Space) <small id="cdT"></small></button>' : ''}
      <div style="display:flex;gap:6px">${B.controlled != null ? '<button class="btn gray" id="bToAuto" style="font-size:13px">자동으로 전환</button>' : ''}<button class="btn gray" id="bSk2" style="font-size:13px">⏩ 즉시 결과</button></div>`;
    left.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { bt.speed = +b.dataset.s; left.querySelectorAll('[data-s]').forEach((x) => x.classList.toggle('on', x === b)); });
    if ($('#bDash')) $('#bDash').onclick = () => { B.cmd.dash = true; };
    if ($('#bToAuto')) $('#bToAuto').onclick = () => { B.controlled = null; drawBattleLeft(); };
    $('#bSk2').onclick = () => { bt.skip = true; };
  }
  function drawBattleRight() {
    const B = G.bt.B;
    $('#bRight').innerHTML = `<div class="panel"><h3>🧬 획득한 강화</h3><div class="tip" id="vPicks">${B.picked.length ? '' : '레벨업하면 강화를 고를 수 있어요'}</div></div><div class="panel"><h3>🎮 조작</h3><div class="tip">• 방향키/WASD 이동 · Space 대시<br>• 레벨업: 1·2·3 키 또는 클릭<br>• 적을 많이 잡고 오래 살아남을수록 수익 배율↑</div></div>`;
  }
  function startBattle(ctrl) {
    const bt = G.bt; Snd.play('whoosh');
    const B = newBattle(ctrl); bt.running = true; bt.skip = false; bt.ended = false;
    for (const k in keys) keys[k] = false;
    drawBattleLeft(); drawBattleRight(); drawTop();
    $('#bTip').textContent = ctrl != null ? `🎮 ${uName(B.units[ctrl])} 조종 중 — 방향키/WASD 이동 · Space 대시` : '자동 전투 중';
    bt.last = performance.now(); bt.acc = 0; bt.frame = 0; requestAnimationFrame(frameLoop);
  }
  function pickUpgrade(i) {
    const bt = G.bt; if (!bt || !bt.B.pending) return;
    const key = bt.B.pending.choices[i]; if (!key) return;
    SR.Battle.chooseUpgrade(bt.B, key); Snd.play('good'); const ov = $('#upg'); if (ov) ov.remove(); bt.last = performance.now();
    const pk = $('#vPicks'); if (pk) { const cnt = {}; bt.B.picked.forEach((k) => { cnt[k] = (cnt[k] || 0) + 1; }); pk.innerHTML = Object.keys(cnt).map((k) => `${UP[k].icon} ${UP[k].name.replace(/ [+].*/, '')} ×${cnt[k]}`).join('<br>'); }
  }
  function showUpgrade() {
    const bt = G.bt, B = bt.B, wrap = $('.vswrap'); if (!wrap || $('#upg')) return;
    const ov = h(`<div class="upg" id="upg"><h3>⬆ 레벨 ${B.level}! 강화를 고르세요</h3><div class="upgrow">${B.pending.choices.map((k, i) => `<button class="upchoice" data-i="${i}"><span class="uk">${i + 1}</span><div class="ui">${UP[k].icon}</div><b>${UP[k].name}</b><small>${UP[k].desc}</small></button>`).join('')}</div></div>`);
    ov.querySelectorAll('.upchoice').forEach((b) => b.onclick = () => pickUpgrade(+b.dataset.i)); wrap.appendChild(ov); Snd.play('good');
  }
  function consumeFx(B, bt, now) {
    for (const f of B.fx) {
      if (f.t === 'hit') { if (bt.texts.length < 70) bt.texts.push({ x: f.x + (Math.random() - 0.5) * 14, y: f.y, t: 0, s: String(f.dmg), c: f.eff > 1 ? '#fde047' : f.eff < 1 ? '#93c5fd' : '#fff' }); if (now - bt.lastHit > 70) { Snd.play('hit'); bt.lastHit = now; } }
      else if (f.t === 'boom') bt.rings.push({ x: f.x, y: f.y, r: f.r, t: 0, c: '251,146,60' });
      else if (f.t === 'aura') bt.aura[f.id] = { r: f.r, t: 0 };
      else if (f.t === 'die') { bt.rings.push({ x: f.x, y: f.y, r: 20, t: 0, c: '253,224,71', fast: true }); }
      else if (f.t === 'hurt') { bt.texts.push({ x: f.x, y: f.y, t: 0, s: '-' + f.dmg, c: '#f87171' }); if (now - bt.lastHurt > 250) { Snd.play('bad'); bt.lastHurt = now; } }
      else if (f.t === 'gem') { if (now - bt.lastTick > 60) { Snd.play('tick'); bt.lastTick = now; } }
      else if (f.t === 'dash') bt.rings.push({ x: f.x, y: f.y, r: 40, t: 0, c: '255,255,255', fast: true });
      else if (f.t === 'udie') { bt.rings.push({ x: f.x, y: f.y, r: 50, t: 0, c: '148,163,184' }); Snd.play('boom'); }
    }
    B.fx.length = 0;
  }
  function frameLoop(now) {
    const bt = G.bt; if (!bt || !bt.running || bt.ended) return;
    const B = bt.B, dt = Math.min(0.1, (now - bt.last) / 1000); bt.last = now;
    if (bt.skip) { B.controlled = null; let g = 0; while (!B.over && g++ < 4000) { if (B.pending) SR.Battle.autoChoose(B); SR.Battle.step(B, DT); B.fx.length = 0; } }
    else if (B.pending) { if (B.controlled == null) SR.Battle.autoChoose(B); else showUpgrade(); }
    else {
      bt.acc += dt * (B.controlled == null ? bt.speed : 1);
      let g = 0; while (bt.acc >= DT && !B.over && !B.pending && g++ < 12) { if (B.controlled != null) B.input = inputVec(); SR.Battle.step(B, DT); bt.acc -= DT; consumeFx(B, bt, now); }
      if (B.pending && B.controlled == null) SR.Battle.autoChoose(B);
    }
    for (const t of bt.texts) t.t += dt; bt.texts = bt.texts.filter((t) => t.t < 0.7);
    for (const r of bt.rings) r.t += dt * (r.fast ? 2.2 : 1.4); bt.rings = bt.rings.filter((r) => r.t < 1);
    drawCanvas(); updateTop();
    if (++bt.frame % 6 === 0) syncPanel();
    if (B.over) { bt.ended = true; syncPanel(); return endBattle(); }
    requestAnimationFrame(frameLoop);
  }
  function syncPanel() {
    const B = G.bt.B;
    for (const u of B.units) { const t = $('#hpT-' + u.id), b = $('#hpB-' + u.id); if (t) t.textContent = `HP ${Math.max(0, Math.round(u.hp))}/${u.maxHp}${u.alive ? '' : ' 💀'}`; if (b) b.style.width = clamp(u.hp / u.maxHp * 100, 0, 100) + '%'; }
    const cu = B.units[B.controlled]; if (cu && $('#cdov')) { $('#cdov').style.height = (cu.dashCd / 4) * 100 + '%'; $('#cdT').textContent = cu.dashCd > 0 ? `(${cu.dashCd.toFixed(1)})` : '(준비됨!)'; }
  }
  function drawCanvas() {
    const bt = G.bt, c = $('#cv'); if (!c || !bt) return; const B = bt.B, g = c.getContext('2d');
    const bg = BG[bt.d.attrs[0] || 'none'], gr = g.createLinearGradient(0, 0, 0, BH); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(0, 0, BW, BH);
    g.strokeStyle = 'rgba(255,255,255,.045)'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= BW; x += 60) { g.moveTo(x, 0); g.lineTo(x, BH); } for (let y = 0; y <= BH; y += 60) { g.moveTo(0, y); g.lineTo(BW, y); } g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const q of B.gems) { g.fillStyle = '#67e8f9'; g.beginPath(); g.moveTo(q.x, q.y - 6); g.lineTo(q.x + 4, q.y); g.lineTo(q.x, q.y + 6); g.lineTo(q.x - 4, q.y); g.closePath(); g.fill(); }
    for (const u of B.units) { const a = bt.aura[u.id]; if (u.alive && a && u.attrs.includes('grass')) { const gg = g.createRadialGradient(u.x, u.y, 4, u.x, u.y, a.r); gg.addColorStop(0, 'rgba(74,222,128,.05)'); gg.addColorStop(1, 'rgba(74,222,128,.28)'); g.fillStyle = gg; g.beginPath(); g.arc(u.x, u.y, a.r, 0, 7); g.fill(); g.strokeStyle = 'rgba(134,239,172,.6)'; g.lineWidth = 2; g.stroke(); } }
    for (const p of B.projs) { if (p.kind === 'fire') { g.fillStyle = '#fb923c'; g.shadowColor = '#f97316'; g.shadowBlur = 12; g.beginPath(); g.arc(p.x, p.y, 7, 0, 7); g.fill(); g.shadowBlur = 0; } else { g.strokeStyle = '#60a5fa'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); g.stroke(); } }
    g.font = '24px serif';
    for (const m of B.mons) { if (!m.alive) continue; g.globalAlpha = m.flash > 0 ? 0.55 : 1; g.fillText(MONICON[m.attr], m.x, m.y); g.globalAlpha = 1; if (m.hp < m.maxHp) { g.fillStyle = '#000'; g.fillRect(m.x - 12, m.y - 20, 24, 4); g.fillStyle = '#f87171'; g.fillRect(m.x - 12, m.y - 20, 24 * Math.max(0, m.hp / m.maxHp), 4); } }
    for (const u of B.units) {
      const ctrl = u.idx === B.controlled;
      g.globalAlpha = u.alive ? (u.inv > 0 && Math.floor(u.inv * 20) % 2 ? 0.5 : 1) : 0.35;
      g.fillStyle = ctrl ? 'rgba(252,211,77,.28)' : 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(u.x, u.y, 19, 0, 7); g.fill(); if (ctrl) { g.strokeStyle = '#fcd34d'; g.lineWidth = 3; g.stroke(); }
      g.font = u.attrs.length > 1 ? '20px serif' : '26px serif'; g.fillStyle = '#fff'; g.fillText(u.alive ? unitIcons(u) : '💀', u.x, u.y + 1);
      g.globalAlpha = 1; if (u.alive) { g.fillStyle = '#000'; g.fillRect(u.x - 18, u.y + 22, 36, 5); g.fillStyle = u.hp / u.maxHp > 0.4 ? '#4ade80' : '#f87171'; g.fillRect(u.x - 18, u.y + 22, 36 * Math.max(0, u.hp / u.maxHp), 5); }
    }
    for (const r of bt.rings) { g.strokeStyle = `rgba(${r.c},${1 - r.t})`; g.lineWidth = 4 * (1 - r.t) + 1; g.beginPath(); g.arc(r.x, r.y, r.r * (0.4 + 0.6 * r.t), 0, 7); g.stroke(); g.fillStyle = `rgba(${r.c},${0.18 * (1 - r.t)})`; g.fill(); }
    g.font = 'bold 15px sans-serif'; for (const t of bt.texts) { g.globalAlpha = 1 - t.t / 0.7; g.lineWidth = 3; g.strokeStyle = '#000'; g.strokeText(t.s, t.x, t.y - t.t * 30); g.fillStyle = t.c; g.fillText(t.s, t.x, t.y - t.t * 30); } g.globalAlpha = 1;
  }
  async function endBattle() {
    const bt = G.bt, B = bt.B, r = B.result, ok = r.reason === 'clear', more = G.queue.length > 0; bt.running = false;
    const ov = $('#upg'); if (ov) ov.remove();
    const ban = h(`<div class="banner" style="color:${ok ? '#fde047' : r.reason === 'wipe' ? '#f87171' : '#93c5fd'}">${ok ? '토벌 성공!' : r.reason === 'wipe' ? '전멸…' : '시간 종료!'}</div>`);
    $('.vswrap').appendChild(ban); Snd.play(ok ? 'win' : r.reason === 'wipe' ? 'lose' : 'good'); await sleep(900);
    $('#bLeft').innerHTML = `<div class="panel"><h3>📊 ${stepLabel()} 결과</h3><div class="tip" style="font-size:14px;line-height:1.9">처치 <b>${r.killed}/${r.total}</b><br>생존 <b>${r.survivors}/${r.units}</b>기 · 남은 체력 <b>${Math.round(r.hpFrac * 100)}%</b><br>도달 레벨 <b>${r.level}</b> · 소요 <b>${r.time}s</b><br>전투 점수 <b>${Math.round(r.score * 100)}</b><br><span style="color:#fde047;font-size:20px">수익 배율 ×${r.perf.toFixed(2)}${G.flagParty === bt.entry.party ? ` +${G.S.cfg.items.flag.bonus.toFixed(2)}🚩` : ''}</span></div></div><button class="btn big gold" id="bFin">${more ? '다음 파티 ▶' : '정산하기 ▶'}</button>`;
    await waitClick($('#bFin'));
    pushDone(bt.entry, r.perf); nextBattle();
  }
  const saveGameSafe = () => { if (G.S.over) store.del('sr_save'); else U.saveGame(); };

  // ─── 결과 공개 ──────────────────────────────────────────
  async function renderResults(res) {
    const S = G.S, me = res.per[0];
    const mineIn = (id) => me.entries.some((e) => e.dungeon === id);
    const cards = S.dungeons.map((d) => `<div class="rcard ${mineIn(d.id) ? 'mine' : ''}" data-id="${d.id}"><div style="font-weight:900">${dIcon(d)} ${d.name} <small class="dim">${d.typeName}</small> ${mineIn(d.id) ? '<span style="color:#fcd34d">(내 파티)</span>' : ''}</div>
      <div class="dim" style="font-size:12px">몬스터 ${d.monsters}마리 · ${d.gold ? '💰' + d.reward + '/마리' : '돈 없음(전리품)'}</div><div class="cnt">??</div><div class="dim cl" style="text-align:center;font-size:12px">파티가 참가했습니다</div>
      <div class="mon"><i style="width:0"></i></div><div class="tip" data-lab></div><ul></ul></div>`).join('');
    const n = setScreen(h(`<div class="res"><h2>🏰 토벌 결과 — 참가자 공개!</h2><div class="row">${cards}</div><div class="mygain" id="myg"></div><div style="text-align:center"><button class="btn big gold" id="rNext" style="visibility:hidden">순위 발표 ▶</button></div></div>`));
    await sleep(350);
    for (const d of S.dungeons) {
      const card = n.querySelector(`.rcard[data-id="${d.id}"]`), r = res.dungeons.find((x) => x.id === d.id);
      card.classList.add('show'); Snd.play('whoosh'); await sleep(420);
      const cnt = card.querySelector('.cnt'); cnt.classList.add('flip');
      countTo(cnt, 0, r.participants, 600, (v) => String(Math.round(v))); for (let i = 0; i < Math.min(r.participants, 6); i++) setTimeout(() => Snd.play('tick'), i * 90);
      await sleep(700);
      card.querySelector('.cl').textContent = `파티가 참가했습니다 (${r.people}명)`;
      card.querySelector('.mon i').style.width = clamp((r.sumCap / d.monsters) * 100, 0, 100) + '%';
      card.querySelector('[data-lab]').innerHTML = r.participants === 0 ? '아무도 가지 않았어요' : `토벌 능력 ${Math.round(r.sumCap)} / 몬스터 ${d.monsters} — ${r.shared ? '<b style="color:#f87171">경쟁 치열! 나눠 가짐</b>' : '<b style="color:#4ade80">여유롭게 토벌</b>'}`;
      const ul = card.querySelector('ul'), shown = r.players.slice(0, 5);
      r.players.filter((x) => x.pid === 0 && !shown.includes(x)).forEach((x) => shown.push(x));
      shown.forEach((pp) => { ul.appendChild(h(`<li class="${pp.pid === 0 ? 'me' : ''}"><span>${pp.pid === 0 ? '나 P' + (pp.party + 1) : S.players[pp.pid].name}</span><span>${pp.kills}마리${d.gold ? ' · 💰' + pp.gold : ''}${pp.drops && pp.drops.length ? ' · ' + pp.drops.map((i) => S.cfg.items[i].icon).join('') : ''}</span></li>`)); });
      await sleep(450);
    }
    const dn = (id) => S.dungeons.find((d) => d.id === id).name;
    const bonusTxt = me.bonus.map((b) => `🌱 <b>성장 보너스!</b> 파티 카드 Lv${b.from} → Lv${b.to}`).join(' · '), dropTxt = me.drops.length ? '🎁 전리품: ' + me.drops.map((i) => `${S.cfg.items[i].icon} ${S.cfg.items[i].name}`).join(', ') : '🎁 전리품 없음';
    $('#myg').innerHTML = `내 수확: <b>${me.kills}마리</b> → +${me.gold.toLocaleString()} 💰<br>${dropTxt}${bonusTxt ? '<br>' + bonusTxt : ''}<br><small class="dim" style="font-size:13px">${me.entries.map((e) => `P${e.party + 1}→${dn(e.dungeon)} ${e.kills}마리${e.shared ? '(경쟁)' : ''}${e.drops.length ? ' 🎁' + e.drops.length : ''}`).join(' · ')}</small>`;
    if (me.drops.length) setTimeout(() => { Snd.play('good'); burst($('#myg'), ['#fde047', '#86efac', '#93c5fd'], 24); }, 250);
    Snd.play(me.gold > 0 ? 'coin' : 'bad'); floatText($('#myg'), `+${me.gold} 💰`, 'gold', 0, -30); burst($('#myg'), ['#fde047', '#f59e0b'], 18); updateHud(); popEl($('#hMoney'));
    $('#rNext').style.visibility = 'visible'; await waitClick($('#rNext')); renderRanking(res);
  }

  // ─── 순위 ───────────────────────────────────────────────
  const stackHtml = (r) => ATTR_STR.map((a) => `${A[a].icon}${r.stacks[a]}`).join(' ') + r.hybrids.map((hb) => ` <span class="hy">✦${hb.attrs.map((a) => A[a].name).join('')}Lv${hb.stack}</span>`).join('');
  const ATTR_STR = SR.ATTRS;
  async function renderRanking(res) {
    const S = G.S, cfg = S.cfg, ranking = res.ranking, prev = G.prevRanking, over = res.over;
    const n = setScreen(h(`<div class="rank"><h2>🏆 라운드 ${res.round} 순위 <small style="font-size:14px;color:#9fb0c0">${res.round}/${cfg.maxRounds}라운드 · 최종 ${cfg.win.topN}위 이내가 승리</small></h2><div class="list" id="rl"></div><div style="text-align:center"><button class="btn big gold" id="rGo">${over ? '결과 발표 ▶' : '다음 라운드 ▶'}</button></div></div>`));
    const list = $('#rl'), N = ranking.length, pitch = Math.min(52, Math.floor(list.clientHeight / N)), rh = pitch - 5;
    const prevMap = {}; (prev || []).forEach((r) => { prevMap[r.pid] = r; });
    const maxP = Math.max(1, ranking[0].power, ...(prev || []).map((r) => r.power));
    const rows = {};
    ranking.forEach((r) => {
      const pr = prevMap[r.pid], startIdx = pr ? pr.rank - 1 : r.pid;
      const pers = r.personality ? SR.PERSONALITY[r.personality] : null;
      const row = h(`<div class="rrow ${r.isHuman ? 'me' : ''}" style="height:${rh}px;top:${startIdx * pitch}px"><div class="rk">${startIdx + 1}</div>
        <div class="nm">${r.isHuman ? '🙂 나' : (pers.icon + ' ' + r.name)}<small>${r.isHuman ? '플레이어' : pers.label} · 파티 ⚔ ${r.partyPowers.filter((x) => x > 0).join('/') || '-'}</small></div>
        <div class="pw"><i style="width:${pr ? Math.min(100, (pr.power / maxP) * 100) : 0}%"></i><span>${pr ? pr.power.toLocaleString() : 0}</span></div>
        <div class="st">${stackHtml(r)}</div><div class="dl"></div><div class="gd">💰${r.money.toLocaleString()}</div></div>`);
      list.appendChild(row); rows[r.pid] = row;
    });
    await sleep(700); Snd.play('whoosh');
    ranking.forEach((r, i) => {
      const row = rows[r.pid], pr = prevMap[r.pid], from = pr ? pr.power : 0;
      row.style.top = i * pitch + 'px'; row.querySelector('.rk').textContent = i + 1;
      row.querySelector('.pw i').style.width = Math.min(100, (r.power / maxP) * 100) + '%'; row.classList.toggle('top3', i < cfg.win.topN);
      countTo(row.querySelector('.pw span'), from, r.power, 1000);
      const dp = r.power - from, dl = row.querySelector('.dl');
      dl.innerHTML = dp > 0 ? `<span class="up">▲${dp}</span>` : dp < 0 ? `<span class="down">▼${-dp}</span>` : '';
      if (pr && pr.rank !== r.rank) { const ch = pr.rank - r.rank; floatText(row.querySelector('.rk'), (ch > 0 ? '▲' : '▼') + Math.abs(ch), ch > 0 ? 'good' : 'bad', 24, 0); }
    });
    const cut = h(`<div class="cutline" style="top:${cfg.win.topN * pitch - 3}px"><span>🏆 승리권 (${cfg.win.topN}위 이내)</span></div>`); list.appendChild(cut);
    G.prevRanking = ranking; updateHud();
    await waitClick($('#rGo'));
    if (over) renderEnd(over, ranking); else U.nextRound();
  }

  // ─── 종료 ───────────────────────────────────────────────
  function renderEnd(over, ranking) {
    const S = G.S, cfg = S.cfg, me = ranking.find((r) => r.pid === 0), win = over.winners.includes(0);
    store.del('sr_save');
    const names = over.winners.map((p) => S.players[p].name).join(', ');
    const why = win ? `${over.round}라운드 종료 — 최종 ${me.rank}위! 승리권(${cfg.win.topN}위 이내)에 들었어요.` : `${over.round}라운드 종료 — 최종 ${me.rank}위. 승리권은 ${cfg.win.topN}위 이내였습니다.`;
    const p = S.players[0];
    const n = setScreen(h(`<div class="end ${win ? 'win' : 'lose'}"><h1>${win ? '🏆 승리!' : '💀 패배…'}</h1><div class="sum"><b>${why}</b><br>최종 순위 ${me.rank}위 · 전투력 ${me.power.toLocaleString()} · 보유 💰${me.money.toLocaleString()}<br>누적 처치 ${p.stats.kills}마리 · 누적 수익 ${p.stats.gold.toLocaleString()} 💰 · 전리품 ${p.stats.drops}개 · 유료 뽑기 ${p.drawsBought}회<br><span class="dim" style="font-size:12px">시드 ${cfg.seed} (같은 시드로 설정에서 재현 가능)</span></div>
      <div style="display:flex;gap:12px"><button class="btn big green" id="eAgain">다시 하기</button><button class="btn gray" id="eSet">설정</button><button class="btn gray" id="eTitle">타이틀</button></div></div>`));
    Snd.play(win ? 'win' : 'lose'); if (win) for (let i = 0; i < 6; i++) setTimeout(() => burst(n.querySelector('h1'), ['#fde047', '#f97316', '#fff', '#4ade80'], 24), i * 300);
    $('#eAgain').onclick = () => { Snd.play('click'); U.startNewGame(); };
    $('#eSet').onclick = () => U.showSettings(); $('#eTitle').onclick = () => U.renderTitle();
    L.info('END', { win, round: over.round, reason: over.reason, winners: names, rank: me.rank, power: me.power });
  }

  // ─── 초기화 ─────────────────────────────────────────────
  function showRankModal() {
    if (!G.S || !G.S.lastRanking) return;
    const rk = G.S.lastRanking, body = rk.map((r) => `<div class="rrow ${r.isHuman ? 'me' : ''}" style="position:relative;height:40px;margin-bottom:4px"><div class="rk">${r.rank}</div><div class="nm">${r.isHuman ? '🙂 나' : r.name}</div><div class="pw"><i style="width:${Math.min(100, r.power / Math.max(1, rk[0].power) * 100)}%"></i><span>${r.power}</span></div><div class="st">${stackHtml(r)}</div></div>`).join('');
    const b = h(`<div class="mbox" style="width:860px"><h2>최근 순위 (라운드 ${G.S.round})</h2><div class="body">${body}</div><div style="text-align:right"><button class="btn" id="mc">닫기</button></div></div>`);
    U.showModal(b); $('#mc').onclick = U.closeModal;
  }
  function init() {
    U.fit(); window.addEventListener('resize', U.fit); U.applyUi();
    $('#bSettings').onclick = () => { Snd.play('click'); U.showSettings(); };
    $('#bLog').onclick = () => { Snd.play('click'); U.showLog(); };
    $('#bRank').onclick = () => { Snd.play('click'); showRankModal(); };
    $('#bSound').onclick = () => { G.ui.sound = !G.ui.sound; store.set('sr_ui', G.ui); U.applyUi(); Snd.play('click'); };
    L.setLevel(SR.validateConfig(store.get('sr_cfg', {})).cfg.logLevel);
    U.renderTitle();
  }
  Object.assign(SR.ui, { renderDungeons });
  window.renderDungeons = renderDungeons; // camp 화면에서 호출
  init();
})();
