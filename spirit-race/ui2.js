// VERSION: v0.3.0 — 2026-12-16 — 초/중/상급 던전·다중 속성 표시, 입장 범위 제한, 정찰/출정 깃발 아이템, 전투 난이도 반영 (2/2)
// v0.2.0 — 파티별 던전 배정, 파티 단위 5x5 전투 큐, 파티 단위 결과 공개
// v0.1.0 — 던전 선택, 5x5 전투 연출, 결과 공개, 랭킹, 종료
(function () {
  'use strict';
  const SR = globalThis.SR, U = SR.ui, L = SR.Logger, A = SR.ATTR_INFO;
  const { G, Snd, h, $, sleep, floatText, burst, countTo, popEl, updateHud, setScreen, waitClick, store } = U;
  const CELL = 104, MONICON = { fire: '🐲', water: '🐙', grass: '🐛' };
  const clamp = SR.clamp;

  // ─── 던전 선택 (파티별 배정) ───────────────────────────────
  const uIcon = (u) => u.attrs.map((a) => A[a].icon).join('');
  const uName = (u) => u.attrs.map((a) => A[a].name).join('') + (u.attrs.length > 1 ? ' ✦' : '') + ' ' + u.stack + '★';
  const dIcon = (d) => d.attrs.map((a) => A[a].icon).join('') || '❔';
  const rangeTxt = (d) => (d.max >= 1e6 ? `${d.min}+` : `${d.min}~${d.max}`);
  function renderDungeons() {
    const S = G.S, p = S.players[0], cfg = S.cfg; G.assign = {}; G.flagParty = null;
    const pts = p.parties.map((pt, i) => i).filter((i) => p.parties[i].length);
    const cards = S.dungeons.map((d) => {
      const bonus = d.attrs.length ? `<div class="rib">${d.attrs.map((a) => A[a].icon + A[a].name).join(' · ')} 속성 · 겹치면 +${Math.round(cfg.dungeon.attrBonus * 100)}%</div>` : '<div class="rib gray">무속성</div>';
      const tog = pts.map((i) => {
        const raw = SR.partyPower(cfg, p, i), ok = SR.canEnter(d, raw), pw = SR.partyPower(cfg, p, i, d.attrs), solo = Math.min(d.monsters, Math.floor(pw / d.mp));
        return `<button class="ptog" data-p="${i}" data-d="${d.id}" ${ok ? '' : 'disabled'}>파티${i + 1} ⚔${raw}${pw !== raw ? `→${pw}` : ''}<br><small>${ok ? `혼자면 ${solo}마리·💰${solo * d.reward}` : (raw < d.min ? '전투력 부족' : '전투력 초과')}</small></button>`;
      }).join('');
      return `<div class="dcard tier-${d.tier} ${d.attrs.length ? 'special' : ''}" data-id="${d.id}" style="--sc:${d.attrs.length ? A[d.attrs[0]].color + '88' : '#000'}">${bonus}
        <div class="tierbadge">${d.tierName} <small>⚔ ${rangeTxt(d)}</small></div><div class="dn">${d.name}</div><div class="big">${dIcon(d)}</div>
        <div class="kv"><span>몬스터 총량</span><b>${d.monsters}마리</b></div><div class="kv"><span>마리당 보상</span><b>💰${d.reward}</b></div><div class="kv"><span>필요 전투력/마리</span><b>${Math.round(d.mp)}</b></div>
        <div class="est"><div class="pb2">${tog || '<span class="dim">편성된 파티가 없어요</span>'}</div></div>
        <div class="who" data-who="${d.id}">${S.scouted[d.id] != null ? `AI 파티 <q>${S.scouted[d.id]}</q>개` : '참가 파티 <q>??</q>개'}</div>
        ${p.items.scout > 0 || S.scouted[d.id] != null ? `<button class="btn gray scoutb" data-sc="${d.id}" ${S.scouted[d.id] != null ? 'disabled' : ''}>${S.scouted[d.id] != null ? `🔭 AI ${S.scouted[d.id]}파티` : `🔭 정찰 (${p.items.scout})`}</button>` : ''}</div>`;
    }).join('');
    const flagOpt = p.items.flag > 0 ? `<label class="flagsel">🚩 깃발(${p.items.flag}) <select id="dFlag"><option value="">사용 안 함</option>${pts.map((i) => `<option value="${i}">파티 ${i + 1}</option>`).join('')}</select></label>` : '';
    const n = setScreen(h(`<div class="dsel"><h2>⚔ 파티를 어디로 보낼까요? <small style="font-size:14px;color:#9fb0c0">파티 전투력이 던전의 입장 범위에 들어야 해요 · 참가 규모는 토벌이 끝나야 공개</small></h2><div class="row">${cards}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><button class="btn gray" id="dBack">◀ 정비로</button>${flagOpt}<div class="stepbar" id="dSum">파티를 배정하세요</div><button class="btn big red" id="dGo" disabled>출정!</button></div></div>`));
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
    $('#dBack').onclick = () => { Snd.play('click'); U.renderCamp(false); };
    $('#dGo').onclick = () => {
      Snd.play('whoosh'); G.queue = Object.keys(G.assign).map(Number).sort().map((i) => ({ party: i, dungeon: G.assign[i] })); G.done = []; G.total = G.queue.length;
      const fl = $('#dFlag') && $('#dFlag').value !== '' ? +$('#dFlag').value : null; G.flagParty = null;
      if (fl != null && G.assign[fl] != null && p.items.flag > 0) { p.items.flag--; G.flagParty = fl; L.info('ITEM', { op: 'flag', party: fl + 1, bonus: cfg.items.flag.bonus }); }
      L.info('DECISION', { round: S.round, op: 'deploy', parties: G.queue.map((e) => `P${e.party + 1}>${e.dungeon}`).join(','), flag: G.flagParty == null ? 'none' : 'P' + (G.flagParty + 1) }); nextBattle();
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
  function autoPerf(entry) { // 자동 전투 결과만 (조종 없음)
    const S = G.S, p = S.players[0], d = S.dungeons.find((x) => x.id === entry.dungeon);
    const cards = SR.partyCards(p, entry.party).map((c) => ({ attrs: c.attrs, stack: c.stack, power: SR.cardPower(S.cfg, c, d.attrs) }));
    const B = SR.Battle.runAuto({ cards, dungeonAttrs: d.attrs, monMult: 1.15 * d.battleMult, seed: (SR.rnd(S) * 2147483647) | 0, controlled: null });
    return B.result.perf;
  }

  // ─── 전투 ───────────────────────────────────────────────
  const ent$ = (id) => G.bt.els[id];
  const setPos = (el, x, y) => { el.style.transform = `translate(${x * CELL}px,${y * CELL}px)`; el.dataset.x = x; el.dataset.y = y; };
  function newBattle(controlled) {
    const bt = G.bt;
    bt.B = SR.Battle.create({ cards: bt.cards, dungeonAttrs: bt.d.attrs, monMult: 1.15 * bt.d.battleMult, seed: bt.seed, layout: bt.layout, controlled });
    return bt.B;
  }
  function renderBattleSetup(entry) {
    const S = G.S, p = S.players[0], d = S.dungeons.find((x) => x.id === entry.dungeon);
    const cards = SR.partyCards(p, entry.party).map((c) => ({ attrs: c.attrs, stack: c.stack, power: SR.cardPower(S.cfg, c, d.attrs) }));
    const seed = (SR.rnd(S) * 2147483647) | 0;
    const best = cards.reduce((bi, c, i) => (c.power > cards[bi].power ? i : bi), 0);
    G.bt = { d, entry, cards, seed, layout: SR.Battle.defaultLayout(cards.map((c) => c.attrs)), ctrl: best, placing: null, els: {}, running: false, skip: false };
    L.info('BATTLE', { op: 'setup', round: S.round, party: entry.party + 1, dungeon: d.id, seed, units: cards.map((c) => c.attrs.join('+') + c.stack + ':' + Math.round(c.power)).join(',') });
    newBattle(G.bt.ctrl);
    setScreen(h(`<div class="battle"><div class="bpanel" id="bLeft"></div><div class="boardwrap"><div class="board dattr-${d.attrs[0] || 'none'}" id="board"></div><div class="tip" id="bTip"></div></div><div class="bpanel" id="bRight"></div></div>`));
    buildBoard(); drawSetupLeft(); drawRight();
    $('#board').onclick = onBoardClick;
  }
  function buildBoard() {
    const bt = G.bt, B = bt.B, board = $('#board'); board.innerHTML = ''; bt.els = {};
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const c = h('<div class="cell"></div>'); c.style.left = x * CELL + 'px'; c.style.top = y * CELL + 'px'; c.dataset.x = x; c.dataset.y = y; board.appendChild(c); }
    for (const e of B.units.concat(B.mons)) {
      const hy = e.side === 'u' && e.attrs.length > 1;
      const el = h(`<div class="ent ${e.side === 'u' ? 'unit' : 'mon'} ${e.attr} ${hy ? 'hyb' : ''}" data-id="${e.id}"><div class="nm">${e.side === 'u' ? uName(e) : ''}</div><div class="body" style="${hy ? `font-size:28px;--a:${A[e.attrs[0]].color};--b:${A[e.attrs[1]].color}` : ''}">${e.side === 'u' ? uIcon(e) : MONICON[e.attr]}<div class="shield"></div></div><div class="hp"><i style="width:100%"></i></div></div>`);
      setPos(el, e.x, e.y); board.appendChild(el); bt.els[e.id] = el;
      if (e.ctrl) el.classList.add('ctrl');
    }
    markZones();
  }
  function markZones() {
    const bt = G.bt; document.querySelectorAll('#board .cell').forEach((c) => {
      const x = +c.dataset.x; c.classList.toggle('zone', !bt.running && x < 2); c.classList.toggle('go', bt.running && bt.B.controlled != null);
    });
  }
  const stepLabel = () => `파티 ${G.done.length + 1}/${G.total}`;
  function drawSetupLeft() {
    const bt = G.bt, B = bt.B, left = $('#bLeft');
    const chips = B.units.map((u) => {
      const b = SR.Battle.UNIT_BASE[u.attr];
      return `<div class="uchip ${bt.placing === u.idx ? 'placing' : ''} ${bt.ctrl === u.idx ? 'ctrl' : ''}" data-i="${u.idx}"><div class="ic">${uIcon(u)}</div>
        <div class="tx"><b>${uName(u)}</b> <span class="dim">(${Math.round(u.share * 100)}%)</span><br>HP ${u.maxHp} · ATK ${u.atk} · 사거리 ${u.range}<br><span class="dim">${b.skill}: ${b.desc}</span></div><div class="radio" data-c="${u.idx}">${bt.ctrl === u.idx ? '🎮 조종' : '자동'}</div></div>`;
    }).join('');
    const rest = G.queue.length;
    left.innerHTML = `<div class="panel"><h3>🧙 ${stepLabel()} 배치</h3><div class="tip" style="margin-bottom:6px">유닛을 눌러 고른 뒤 <b>왼쪽 두 열(노란 칸)</b>을 눌러 배치. 오른쪽 라벨(🎮)로 <b>직접 조종할 1기</b>를 고릅니다.</div>${chips}</div>
      <div style="display:flex;flex-direction:column;gap:7px"><button class="btn big green" id="bStart">전투 시작 ▶</button><button class="btn gray" id="bAuto">조종 없이 자동 전투</button><button class="btn gray" id="bSkip">⏩ 이 파티 즉시 결과(자동)</button>${rest ? '<button class="btn gray" id="bAll">⏩ 남은 파티 전부 즉시 결과</button>' : ''}</div>`;
    left.querySelectorAll('.uchip').forEach((c) => c.onclick = (ev) => {
      const rd = ev.target.closest('.radio');
      if (rd) { bt.ctrl = +rd.dataset.c; newBattleKeepLayout(); } else bt.placing = bt.placing === +c.dataset.i ? null : +c.dataset.i;
      Snd.play('click'); drawSetupLeft();
    });
    $('#bStart').onclick = () => startBattle(bt.ctrl);
    $('#bAuto').onclick = () => startBattle(null);
    $('#bSkip').onclick = () => { pushDone(bt.entry, autoPerf(bt.entry)); nextBattle(); };
    if ($('#bAll')) $('#bAll').onclick = () => { pushDone(bt.entry, autoPerf(bt.entry)); while (G.queue.length) { const e = G.queue.shift(); pushDone(e, autoPerf(e)); } resolveAll(); };
    $('#bTip').textContent = '상성: 💧물 > 🔥불 > 🌿풀 > 💧물 (공격 1.5배 / 역상성 0.7배) · 혼합 유닛은 유리한 속성으로 공격';
  }
  function newBattleKeepLayout() { const bt = G.bt; newBattle(bt.ctrl); buildBoard(); }
  function drawRight() {
    const bt = G.bt, B = bt.B, d = bt.d;
    const mc = {}; B.mons.forEach((m) => { mc[m.attr] = (mc[m.attr] || 0) + 1; });
    $('#bRight').innerHTML = `<div class="panel"><h3>${dIcon(d)} ${d.name} <small class="dim">${d.tierName}</small></h3><div class="tip">파티 ${bt.entry.party + 1} · 유닛 ${B.units.length}기<br>몬스터 ${B.total}기 출현<br>${Object.keys(mc).map((a) => `${MONICON[a]} ${SR.Battle.MON_BASE[a].name} ×${mc[a]}`).join('<br>')}<br><br>처치 수·남은 체력·속도로 <b>전투 성과(×0.85~1.15)</b>가 정해지고 이 파티의 토벌 수익에 곱해집니다.${d.attrs.length ? `<br><br>${dIcon(d)} 던전 속성: 겹치는 카드 속성 1개당 전투력 +${Math.round(G.S.cfg.dungeon.attrBonus * 100)}% · 몬스터도 해당 속성이 많아요` : ''}${G.flagParty === bt.entry.party ? `<br>🚩 출정 깃발: 성과 배율 +${G.S.cfg.items.flag.bonus.toFixed(2)}` : ''}</div></div>
      <div class="panel"><h3>🎮 조작</h3><div class="tip">• 빈 칸 클릭 = 이동<br>• 몬스터 클릭 = 집중 공격<br>• <b>Space</b> / 스킬 버튼 = 스킬<br>• 조종 안 할 땐 자동 행동</div></div>`;
  }
  function onBoardClick(ev) {
    const bt = G.bt, board = $('#board'), r = board.getBoundingClientRect();
    const x = clamp(Math.floor((ev.clientX - r.left) / (r.width / 5)), 0, 4), y = clamp(Math.floor((ev.clientY - r.top) / (r.height / 5)), 0, 4);
    if (!bt.running) {
      if (bt.placing == null || x > 1) return;
      const a = bt.placing, occ = bt.layout.findIndex((l, k) => k !== a && l.x === x && l.y === y);
      if (occ >= 0) { bt.layout[occ] = { x: bt.layout[a].x, y: bt.layout[a].y }; setPos(bt.els['u-' + occ], bt.layout[occ].x, bt.layout[occ].y); }
      bt.layout[a] = { x, y }; setPos(bt.els['u-' + a], x, y); Snd.play('click'); return;
    }
    const B = bt.B; if (B.controlled == null || B.over) return;
    const mon = ev.target.closest('.ent.mon');
    if (mon) { B.cmd.focus = mon.dataset.id; B.cmd.moveTo = null; Snd.play('click'); document.querySelectorAll('.ent.mon').forEach((e) => e.classList.toggle('focus', e === mon)); }
    else { B.cmd.moveTo = { x, y }; B.cmd.focus = null; document.querySelectorAll('.ent.mon').forEach((e) => e.classList.remove('focus')); floatText(ev.target.closest('.cell') || board, '📍', '', 0, 0); Snd.play('click'); }
  }
  document.addEventListener('keydown', (ev) => {
    if (ev.code === 'Space' && G.bt && G.bt.running && G.bt.B && !G.bt.B.over) { ev.preventDefault(); requestSkill(); }
  });
  function requestSkill() {
    const B = G.bt.B, u = B.units.find((x) => x.ctrl); if (!u || !u.alive) return;
    if (u.cd > 0) { floatText(ent$(u.id), `쿨타임 ${u.cd}`, 'bad'); return; }
    B.cmd.skill = true; floatText(ent$(u.id), '스킬 준비!', 'gold'); Snd.play('click');
  }
  function drawBattleLeft() {
    const bt = G.bt, B = bt.B, left = $('#bLeft');
    const st = B.units.map((u) => `<div class="uchip ${u.ctrl ? 'ctrl' : ''}" data-u="${u.id}"><div class="ic">${uIcon(u)}</div><div class="tx"><b>${uName(u)}</b><br><span id="hpT-${u.id}">HP ${u.hp}/${u.maxHp}</span></div><div class="radio">${u.ctrl ? '🎮' : '자동'}</div></div>`).join('');
    const cu = B.units.find((u) => u.ctrl);
    left.innerHTML = `<div class="panel"><h3>⚔ ${stepLabel()} <span id="tickT" class="dim"></span></h3>${st}</div>
      ${cu ? `<button class="btn red skillbtn" id="bSkill"><div class="cdov" id="cdov"></div>🎮 ${cu.skill} <small id="cdT"></small></button>` : '<div class="tip">자동 전투 중</div>'}
      <div class="speedrow"><button class="btn gray ${G.speed === 1 ? 'on' : ''}" data-s="1">×1</button><button class="btn gray ${G.speed === 2 ? 'on' : ''}" data-s="2">×2</button><button class="btn gray ${G.speed === 4 ? 'on' : ''}" data-s="4">×4</button></div>
      <div style="display:flex;gap:6px">${cu ? '<button class="btn gray" id="bToAuto" style="font-size:13px">자동으로 전환</button>' : ''}<button class="btn gray" id="bSk2" style="font-size:13px">⏩ 건너뛰기</button></div>`;
    left.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { G.speed = +b.dataset.s; left.querySelectorAll('[data-s]').forEach((x) => x.classList.toggle('on', x === b)); });
    if ($('#bSkill')) $('#bSkill').onclick = requestSkill;
    if ($('#bToAuto')) $('#bToAuto').onclick = () => { B.controlled = null; B.units.forEach((u) => { u.ctrl = false; ent$(u.id).classList.remove('ctrl'); }); markZones(); drawBattleLeft(); };
    $('#bSk2').onclick = () => { bt.skip = true; };
  }
  function startBattle(ctrl) {
    const bt = G.bt; Snd.play('whoosh');
    const B = newBattle(ctrl); bt.running = true; bt.skip = false; buildBoard(); drawBattleLeft();
    bt.disp = {}; B.units.concat(B.mons).forEach((e) => { bt.disp[e.id] = e.hp; });
    $('#bRight').innerHTML = `<div class="panel"><h3>📋 상황</h3><div class="tip" id="bInfo"></div></div><div class="panel"><h3>🎮 조작</h3><div class="tip">• 빈 칸 클릭 = 이동<br>• 몬스터 클릭 = 집중 공격<br>• Space = 스킬<br>• 잘 싸울수록 수익 배율↑</div></div>`;
    $('#bTip').textContent = ctrl != null ? `🎮 ${uName(B.units[ctrl])} 조종 중 — 빈 칸 클릭: 이동 / 몬스터 클릭: 집중 공격 / Space: 스킬` : '자동 전투 중';
    runLoop();
  }
  const hpBar = (id, hp, max) => { const el = ent$(id); if (el) el.querySelector('.hp i').style.width = clamp((hp / max) * 100, 0, 100) + '%'; };
  function syncState() {
    const bt = G.bt, B = bt.B;
    for (const e of B.units.concat(B.mons)) {
      const el = ent$(e.id); setPos(el, e.x, e.y); bt.disp[e.id] = e.hp; hpBar(e.id, e.hp, e.maxHp);
      el.classList.toggle('dead', !e.alive); el.classList.toggle('shielded', e.shield > 0);
      if (e.side === 'u' && $('#hpT-' + e.id)) $('#hpT-' + e.id).textContent = `HP ${Math.max(0, Math.round(e.hp))}/${e.maxHp}${e.alive ? '' : ' 💀'}`;
    }
    const cu = B.units.find((u) => u.ctrl);
    if (cu && $('#cdov')) { $('#cdov').style.height = (cu.cd / cu.cdMax) * 100 + '%'; $('#cdT').textContent = cu.cd > 0 ? `(${cu.cd})` : '(준비됨!)'; }
    if ($('#tickT')) $('#tickT').textContent = `${B.tick}/${B.maxTicks}틱`;
    if ($('#bInfo')) $('#bInfo').innerHTML = `처치 <b>${B.kills}/${B.total}</b><br>남은 몬스터 ${B.mons.filter((m) => m.alive).length}<br>아군 생존 ${B.units.filter((u) => u.alive).length}/${B.units.length}`;
  }
  async function playEvents(evs) {
    const bt = G.bt, B = bt.B, board = $('#board');
    const base = 620 / G.speed, gap = clamp(base / Math.max(1, evs.length), 30, 230 / G.speed);
    const posOf = (id) => ({ x: +ent$(id).dataset.x, y: +ent$(id).dataset.y });
    for (const ev of evs) {
      if (bt.skip) break;
      if (ev.t === 'move') { setPos(ent$(ev.id), ev.to.x, ev.to.y); await sleep(gap * 0.4); }
      else if (ev.t === 'hit' || ev.t === 'reflect') {
        const a = ent$(ev.src), d = ent$(ev.dst), pa = posOf(ev.src), pd = posOf(ev.dst);
        if (ev.t === 'hit') {
          a.style.setProperty('--lx', Math.sign(pd.x - pa.x) * 16 + 'px'); a.style.setProperty('--ly', Math.sign(pd.y - pa.y) * 16 + 'px'); a.classList.add('lunge'); setTimeout(() => a.classList.remove('lunge'), 140);
          if (ev.ranged) {
            const attr = (B.units.concat(B.mons).find((e) => e.id === ev.src) || {}).attr, pr = document.createElement('div');
            pr.className = 'proj'; pr.style.color = pr.style.background = A[attr].color; pr.style.left = pa.x * CELL + 44 + 'px'; pr.style.top = pa.y * CELL + 44 + 'px'; board.appendChild(pr);
            requestAnimationFrame(() => requestAnimationFrame(() => { pr.style.transition = `transform ${0.22 / G.speed}s linear`; pr.style.transform = `translate(${(pd.x - pa.x) * CELL}px,${(pd.y - pa.y) * CELL}px)`; }));
            await sleep(230 / G.speed); pr.remove();
          }
        }
        const tgt = B.units.concat(B.mons).find((e) => e.id === ev.dst);
        bt.disp[ev.dst] = Math.max(0, bt.disp[ev.dst] - ev.dmg); hpBar(ev.dst, bt.disp[ev.dst], tgt.maxHp);
        d.classList.add('hurt'); setTimeout(() => d.classList.remove('hurt'), 160);
        floatText(d, ev.eff > 1 ? ev.dmg + '!' : String(ev.dmg), ev.t === 'reflect' ? 'good' : ev.eff > 1 ? 'crit' : ev.eff < 1 ? 'blue' : ev.dst.startsWith('u') ? 'bad' : '', (Math.random() - 0.5) * 30, -10);
        Snd.play('hit'); await sleep(gap);
      }
      else if (ev.t === 'die') {
        const el = ent$(ev.id); el.classList.add('dead'); burst(el, ev.id.startsWith('m') ? ['#fde047', '#fff', '#fb923c'] : ['#94a3b8'], 10); Snd.play('boom'); await sleep(gap * 0.5);
      }
      else if (ev.t === 'skill') {
        if (ev.kind === 'fire') { const b = h('<div class="blast"></div>'); b.style.left = ev.center.x * CELL + 52 - 156 + 'px'; b.style.top = ev.center.y * CELL + 52 - 156 + 'px'; board.appendChild(b); setTimeout(() => b.remove(), 650); Snd.play('boom'); }
        else if (ev.kind === 'water') { const w = h('<div class="wave"></div>'); board.appendChild(w); setTimeout(() => w.remove(), 750); Snd.play('heal'); }
        else { ent$(ev.id).classList.add('shielded'); Snd.play('good'); }
        floatText(ent$(ev.id), (ev.name || '스킬') + '!', 'gold', 0, -50); await sleep(gap);
      }
      else if (ev.t === 'heal') {
        const tgt = B.units.find((e) => e.id === ev.id); bt.disp[ev.id] = Math.min(tgt.maxHp, bt.disp[ev.id] + ev.amount); hpBar(ev.id, bt.disp[ev.id], tgt.maxHp);
        if (ev.amount > 0) floatText(ent$(ev.id), '+' + ev.amount, 'heal', 0, -10);
      }
    }
    if (!bt.skip) await sleep(80 / G.speed);
  }
  async function runLoop() {
    const bt = G.bt, B = bt.B; bt.running = true; markZones();
    while (!B.over) {
      const evs = SR.Battle.step(B);
      if (!bt.skip) { await playEvents(evs); }
      syncState();
      if (bt.skip) { if (B.tick % 5 === 0) await sleep(0); }
    }
    syncState(); bt.running = false; markZones();
    const r = B.result, ok = r.reason === 'clear', more = G.queue.length > 0;
    const ban = h(`<div class="banner" style="color:${ok ? '#fde047' : '#f87171'}">${ok ? '토벌 성공!' : r.reason === 'wipe' ? '전멸…' : '시간 초과'}</div>`);
    $('#board').appendChild(ban); Snd.play(ok ? 'win' : 'lose'); await sleep(900);
    $('#bLeft').innerHTML = `<div class="panel"><h3>📊 ${stepLabel()} 결과</h3><div class="tip" style="font-size:14px;line-height:1.9">처치 <b>${r.killed}/${r.total}</b><br>아군 체력 <b>${Math.round(r.hpFrac * 100)}%</b><br>소요 <b>${r.ticks}틱</b><br>전투 점수 <b>${Math.round(r.score * 100)}</b><br><span style="color:#fde047;font-size:20px">수익 배율 ×${r.perf.toFixed(2)}${G.flagParty === bt.entry.party ? ` +${G.S.cfg.items.flag.bonus.toFixed(2)}🚩` : ''}</span></div></div><button class="btn big gold" id="bFin">${more ? '다음 파티 ▶' : '정산하기 ▶'}</button>`;
    await waitClick($('#bFin'));
    pushDone(bt.entry, r.perf); nextBattle();
  }
  const saveGameSafe = () => { if (G.S.over) store.del('sr_save'); else U.saveGame(); };

  // ─── 결과 공개 ──────────────────────────────────────────
  async function renderResults(res) {
    const S = G.S, me = res.per[0];
    const mineIn = (id) => me.entries.some((e) => e.dungeon === id);
    const cards = S.dungeons.map((d) => `<div class="rcard ${mineIn(d.id) ? 'mine' : ''}" data-id="${d.id}"><div style="font-weight:900">${dIcon(d)} ${d.name} <small class="dim">${d.tierName}</small> ${mineIn(d.id) ? '<span style="color:#fcd34d">(내 파티)</span>' : ''}</div>
      <div class="dim" style="font-size:12px">몬스터 ${d.monsters}마리 · 💰${d.reward}/마리</div><div class="cnt">??</div><div class="dim cl" style="text-align:center;font-size:12px">파티가 참가했습니다</div>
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
      shown.forEach((pp) => { ul.appendChild(h(`<li class="${pp.pid === 0 ? 'me' : ''}"><span>${pp.pid === 0 ? '나 P' + (pp.party + 1) : S.players[pp.pid].name}</span><span>${pp.kills}마리 · 💰${pp.gold}</span></li>`)); });
      await sleep(450);
    }
    const dn = (id) => S.dungeons.find((d) => d.id === id).name;
    $('#myg').innerHTML = `내 수확: <b>${me.kills}마리</b> → +${me.gold.toLocaleString()} 💰<br><small class="dim" style="font-size:13px">${me.entries.map((e) => `P${e.party + 1}→${dn(e.dungeon)} ${e.kills}마리${e.shared ? '(경쟁)' : ''}`).join(' · ')}</small>`;
    Snd.play(me.gold > 0 ? 'coin' : 'bad'); floatText($('#myg'), `+${me.gold} 💰`, 'gold', 0, -30); burst($('#myg'), ['#fde047', '#f59e0b'], 18); updateHud(); popEl($('#hMoney'));
    $('#rNext').style.visibility = 'visible'; await waitClick($('#rNext')); renderRanking(res);
  }

  // ─── 순위 ───────────────────────────────────────────────
  const stackHtml = (r) => ATTR_STR.map((a) => `${A[a].icon}${r.stacks[a]}`).join(' ') + r.hybrids.map((hb) => ` <span class="hy">✦${hb.attrs.map((a) => A[a].name).join('')}Lv${hb.stack}</span>`).join('');
  const ATTR_STR = SR.ATTRS;
  async function renderRanking(res) {
    const S = G.S, cfg = S.cfg, ranking = res.ranking, prev = G.prevRanking, over = res.over;
    const n = setScreen(h(`<div class="rank"><h2>🏆 라운드 ${res.round} 순위 <small style="font-size:14px;color:#9fb0c0">목표 전투력 ${cfg.targetPower.toLocaleString()}</small></h2><div class="list" id="rl"></div><div style="text-align:center"><button class="btn big gold" id="rGo">${over ? '결과 발표 ▶' : '다음 라운드 ▶'}</button></div></div>`));
    const list = $('#rl'), N = ranking.length, pitch = Math.min(52, Math.floor(list.clientHeight / N)), rh = pitch - 5;
    const prevMap = {}; (prev || []).forEach((r) => { prevMap[r.pid] = r; });
    const rows = {};
    ranking.forEach((r) => {
      const pr = prevMap[r.pid], startIdx = pr ? pr.rank - 1 : r.pid;
      const pers = r.personality ? SR.PERSONALITY[r.personality] : null;
      const row = h(`<div class="rrow ${r.isHuman ? 'me' : ''}" style="height:${rh}px;top:${startIdx * pitch}px"><div class="rk">${startIdx + 1}</div>
        <div class="nm">${r.isHuman ? '🙂 나' : (pers.icon + ' ' + r.name)}<small>${r.isHuman ? '플레이어' : pers.label} · 파티 ⚔ ${r.partyPowers.filter((x) => x > 0).join('/') || '-'}</small></div>
        <div class="pw"><i style="width:${pr ? Math.min(100, (pr.power / cfg.targetPower) * 100) : 0}%"></i><span>${pr ? pr.power.toLocaleString() : 0}</span></div>
        <div class="st">${stackHtml(r)}</div><div class="dl"></div><div class="gd">💰${r.money.toLocaleString()}</div></div>`);
      list.appendChild(row); rows[r.pid] = row;
    });
    await sleep(700); Snd.play('whoosh');
    ranking.forEach((r, i) => {
      const row = rows[r.pid], pr = prevMap[r.pid], from = pr ? pr.power : 0;
      row.style.top = i * pitch + 'px'; row.querySelector('.rk').textContent = i + 1;
      row.querySelector('.pw i').style.width = Math.min(100, (r.power / cfg.targetPower) * 100) + '%';
      countTo(row.querySelector('.pw span'), from, r.power, 1000);
      const dp = r.power - from, dl = row.querySelector('.dl');
      dl.innerHTML = dp > 0 ? `<span class="up">▲${dp}</span>` : dp < 0 ? `<span class="down">▼${-dp}</span>` : '';
      if (pr && pr.rank !== r.rank) { const ch = pr.rank - r.rank; floatText(row.querySelector('.rk'), (ch > 0 ? '▲' : '▼') + Math.abs(ch), ch > 0 ? 'good' : 'bad', 24, 0); }
      if (r.power >= cfg.targetPower) row.style.boxShadow = '0 0 0 4px #4ade80,0 4px 0 #000';
    });
    G.prevRanking = ranking;
    await waitClick($('#rGo'));
    if (over) renderEnd(over, ranking); else U.nextRound();
  }

  // ─── 종료 ───────────────────────────────────────────────
  function renderEnd(over, ranking) {
    const S = G.S, cfg = S.cfg, me = ranking.find((r) => r.pid === 0), win = over.winners.includes(0);
    store.del('sr_save');
    const names = over.winners.map((p) => S.players[p].name).join(', ');
    const why = win ? `라운드 ${over.round}에 목표 전투력 ${cfg.targetPower.toLocaleString()} 달성!` + (over.winners.length > 1 ? ` (동시 달성: ${names})` : ' 가장 먼저 도달했어요.')
      : over.reason === 'target' ? `${names}가(이) 라운드 ${over.round}에 먼저 목표를 달성했습니다.` : `${cfg.maxRounds}라운드가 끝날 때까지 목표 전투력에 도달하지 못했습니다.`;
    const p = S.players[0];
    const n = setScreen(h(`<div class="end ${win ? 'win' : 'lose'}"><h1>${win ? '🏆 승리!' : '💀 패배…'}</h1><div class="sum"><b>${why}</b><br>최종 순위 ${me.rank}위 · 전투력 ${me.power.toLocaleString()} · 보유 💰${me.money.toLocaleString()}<br>누적 처치 ${p.stats.kills}마리 · 누적 수익 ${p.stats.gold.toLocaleString()} 💰 · 유료 뽑기 ${p.drawsBought}회<br><span class="dim" style="font-size:12px">시드 ${cfg.seed} (같은 시드로 설정에서 재현 가능)</span></div>
      <div style="display:flex;gap:12px"><button class="btn big green" id="eAgain">다시 하기</button><button class="btn gray" id="eSet">설정</button><button class="btn gray" id="eTitle">타이틀</button></div></div>`));
    Snd.play(win ? 'win' : 'lose'); if (win) for (let i = 0; i < 6; i++) setTimeout(() => burst(n.querySelector('h1'), ['#fde047', '#f97316', '#fff', '#4ade80'], 24), i * 300);
    $('#eAgain').onclick = () => { Snd.play('click'); U.startNewGame(); };
    $('#eSet').onclick = () => U.showSettings(); $('#eTitle').onclick = () => U.renderTitle();
    L.info('END', { win, round: over.round, reason: over.reason, winners: names, rank: me.rank, power: me.power });
  }

  // ─── 초기화 ─────────────────────────────────────────────
  function showRankModal() {
    if (!G.S || !G.S.lastRanking) return;
    const rk = G.S.lastRanking, body = rk.map((r) => `<div class="rrow ${r.isHuman ? 'me' : ''}" style="position:relative;height:40px;margin-bottom:4px"><div class="rk">${r.rank}</div><div class="nm">${r.isHuman ? '🙂 나' : r.name}</div><div class="pw"><i style="width:${Math.min(100, r.power / G.S.cfg.targetPower * 100)}%"></i><span>${r.power}</span></div><div class="st">${stackHtml(r)}</div></div>`).join('');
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
