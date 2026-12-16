// VERSION: v0.3.0 — 2026-12-16 — 던전 다중 속성(dungeonAttrs) 지원
// v0.2.0 — 유닛을 '파티 소속 카드 1장 = 1기'로 변경(최대 3기), 혼합 카드 유닛 지원
// v0.1.0 — 5x5 자동 전투 엔진 초기 작성 (틱 기반, DOM 비의존)
// 파티의 카드 한 장이 유닛 한 기. 그 중 1기를 플레이어가 조종(이동/집중공격/스킬), 나머지는 자동.
(function () {
  'use strict';
  const SR = (globalThis.SR = globalThis.SR || {});
  const L = SR.Logger;
  const W = 5, H = 5;

  const UNIT_BASE = {
    fire: { hp: 60, atk: 14, range: 1, cd: 6, skill: '화염 폭발', desc: '대상 주변 3×3 적에게 2배 피해 (사거리 2)' },
    water: { hp: 50, atk: 9, range: 3, cd: 7, skill: '치유의 물결', desc: '모든 아군 최대 체력의 35% 회복' },
    grass: { hp: 110, atk: 7, range: 1, cd: 8, skill: '가시 방벽', desc: '3틱간 받는 피해 50% 감소 + 피해 반사' },
  };
  const MON_BASE = {
    fire: { hp: 70, atk: 9, range: 1, name: '불꽃 슬라임' },
    water: { hp: 56, atk: 7, range: 2, name: '물방울 정령' },
    grass: { hp: 96, atk: 6, range: 1, name: '가시 덩굴' },
  };
  const DEFAULT_LAYOUT = [{ x: 1, y: 2 }, { x: 0, y: 1 }, { x: 0, y: 3 }]; // 카드 슬롯 순서대로
  // 역할 기반 기본 배치: 탱커(풀) 앞, 근접(불) 중간, 원거리(물) 뒤
  function defaultLayout(attrsList) {
    const rank = { grass: 0, fire: 1, water: 2 }, spots = [{ x: 1, y: 2 }, { x: 1, y: 1 }, { x: 0, y: 3 }];
    const order = attrsList.map((a, i) => i).sort((a, b) => rank[attrsList[a][0]] - rank[attrsList[b][0]] || a - b);
    const out = []; order.forEach((idx, k) => { out[idx] = { x: spots[k].x, y: spots[k].y }; });
    return out;
  }
  const monCount = (n) => 3 + 2 * (Math.max(1, n) - 1); // 유닛 1/2/3기 → 몬스터 3/5/7기 (자동 전투 점수 ≈0.5 로 보정)

  // mulberry32 (전투 전용 독립 난수; 시드는 로그에 기록)
  function rnd(B) {
    B.rng = (B.rng + 0x6d2b79f5) | 0;
    let t = B.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

  // opts: {cards:[{attrs,stack,power}], dungeonAttrs:[...], count, seed, layout:[{x,y}], controlled:index|null, monMult}
  function create(opts) {
    const cards = opts.cards.slice(0, 3), n = cards.length;
    const tot = Math.max(1, cards.reduce((t, c) => t + c.power, 0));
    const scale = Math.max(1, Math.round(tot / 40)); // 표시 숫자 스케일(양측 동일 → 상대 난이도 불변)
    const B = {
      rng: opts.seed | 0, tick: 0, maxTicks: 40, units: [], mons: [], events: [], over: false,
      scale, cmd: { moveTo: null, focus: null, skill: false }, controlled: opts.controlled == null ? null : opts.controlled,
      total: opts.count || monCount(n), kills: 0, result: null, monMult: opts.monMult || 1.15,
    };
    const layout = opts.layout || defaultLayout(cards.map((c) => c.attrs));
    cards.forEach((c, i) => {
      const share = c.power / tot, bs = c.attrs.map((a) => UNIT_BASE[a]), b0 = bs[0];
      const avg = (k) => bs.reduce((t, b) => t + b[k], 0) / bs.length;
      const fa = 0.7 + 1.8 * share, fh = 0.8 + 1.2 * share;
      const hp = Math.round(avg('hp') * fh * scale);
      B.units.push({
        id: 'u-' + i, idx: i, side: 'u', attr: c.attrs[0], attrs: c.attrs.slice(), stack: c.stack, x: layout[i].x, y: layout[i].y, hp, maxHp: hp,
        atk: Math.round(avg('atk') * fa * scale), range: Math.max(...bs.map((b) => b.range)), cd: 2, cdMax: b0.cd, skill: b0.skill, shield: 0, alive: true, ctrl: i === B.controlled, share,
      });
    });
    // 몬스터 배치: 오른쪽 두 열(x=3,4) 무작위 칸
    const cells = [];
    for (let x = 3; x < W; x++) for (let y = 0; y < H; y++) cells.push({ x, y });
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rnd(B) * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    for (let i = 0; i < B.total; i++) {
      const da = opts.dungeonAttrs || [], attr = da.length && rnd(B) < 0.7 ? da[Math.floor(rnd(B) * da.length)] : SR.ATTRS[Math.floor(rnd(B) * 3)];
      const b = MON_BASE[attr], hp = Math.round(b.hp * scale * B.monMult);
      B.mons.push({ id: 'm' + (i + 1), side: 'm', attr, attrs: [attr], x: cells[i].x, y: cells[i].y, hp, maxHp: hp, atk: Math.round(b.atk * scale * B.monMult), range: b.range, alive: true, name: b.name });
    }
    L.debug('BATTLE', { op: 'create', seed: opts.seed, scale, units: n, monsters: B.total, controlled: B.controlled == null ? 'auto' : B.controlled, share: B.units.map((u) => u.attrs.join('+') + ':' + u.share.toFixed(2)).join(',') });
    return B;
  }

  const alive = (arr) => arr.filter((e) => e.alive);
  const occupied = (B, x, y, self) => B.units.concat(B.mons).some((e) => e.alive && e !== self && e.x === x && e.y === y);
  const tm1 = (a, d) => (SR.BEATS[a] === d ? 1.5 : SR.BEATS[d] === a ? 0.7 : 1);
  // 공격자 속성 중 가장 유리한 것, 방어자가 혼합이면 속성별 배율의 평균
  function typeMult(aAttrs, dAttrs) {
    const A_ = Array.isArray(aAttrs) ? aAttrs : [aAttrs], D_ = Array.isArray(dAttrs) ? dAttrs : [dAttrs];
    return Math.max(...A_.map((a) => D_.reduce((t, d) => t + tm1(a, d), 0) / D_.length));
  }

  function stepToward(B, e, tgt) { // 8방향 한 칸, 대상과의 거리를 줄이는 빈 칸
    let best = null, bd = cheb(e, tgt), bm = Math.abs(e.x - tgt.x) + Math.abs(e.y - tgt.y);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      if (!dx && !dy) continue;
      const nx = e.x + dx, ny = e.y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || occupied(B, nx, ny, e)) continue;
      const d = cheb({ x: nx, y: ny }, tgt), m = Math.abs(nx - tgt.x) + Math.abs(ny - tgt.y);
      if (d < bd || (d === bd && m < bm && best)) { best = { x: nx, y: ny }; bd = d; bm = m; }
      else if (d === bd && !best && m < bm) { best = { x: nx, y: ny }; bm = m; }
    }
    if (best) { B.events.push({ t: 'move', id: e.id, from: { x: e.x, y: e.y }, to: best }); e.x = best.x; e.y = best.y; return true; }
    return false;
  }
  function stepAway(B, e, foes, tgt) { // 물 정령 카이팅: 가장 가까운 적과 멀어지되 사거리 내 유지
    let best = null, bs = Math.min(...foes.map((f) => cheb(e, f)));
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      if (!dx && !dy) continue;
      const nx = e.x + dx, ny = e.y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || occupied(B, nx, ny, e)) continue;
      const p = { x: nx, y: ny };
      const s = Math.min(...foes.map((f) => cheb(p, f)));
      if (s > bs && cheb(p, tgt) <= e.range) { best = p; bs = s; }
    }
    if (best) { B.events.push({ t: 'move', id: e.id, from: { x: e.x, y: e.y }, to: best }); e.x = best.x; e.y = best.y; return true; }
    return false;
  }

  function hit(B, a, d, mult) {
    const dmg = Math.max(1, Math.round(a.atk * mult * typeMult(a.attrs, d.attrs) * (0.9 + 0.2 * rnd(B)) * (d.shield > 0 ? 0.5 : 1)));
    d.hp -= dmg;
    const ev = { t: 'hit', src: a.id, dst: d.id, dmg, eff: typeMult(a.attrs, d.attrs), ranged: a.range > 1 };
    B.events.push(ev);
    if (d.shield > 0 && a.range <= 1) { // 가시 방벽 반사
      const refl = Math.max(1, Math.round(dmg * 0.5));
      a.hp -= refl; B.events.push({ t: 'reflect', src: d.id, dst: a.id, dmg: refl });
      if (a.hp <= 0) kill(B, a);
    }
    if (d.hp <= 0) kill(B, d);
  }
  function kill(B, e) {
    if (!e.alive) return;
    e.alive = false; e.hp = 0; B.events.push({ t: 'die', id: e.id });
    if (e.side === 'm') B.kills++;
  }

  function nearest(from, list, tauntGrass) {
    let best = null, bs = 1e9;
    for (const e of list) {
      const s = cheb(from, e) - (tauntGrass && e.attr === 'grass' ? 1 : 0);
      if (s < bs || (s === bs && best && e.hp < best.hp)) { bs = s; best = e; }
    }
    return best;
  }

  function useSkill(B, u, foes, friends) {
    const sk = u.attr;
    if (sk === 'fire') {
      const t = B.cmd.focus && foes.find((f) => f.id === B.cmd.focus && u.ctrl) || nearest(u, foes);
      if (!t || cheb(u, t) > 2) return false;
      B.events.push({ t: 'skill', id: u.id, kind: 'fire', name: u.skill, center: { x: t.x, y: t.y } });
      for (const f of foes) if (cheb(f, t) <= 1) hit(B, u, f, 2.0);
    } else if (sk === 'water') {
      B.events.push({ t: 'skill', id: u.id, kind: 'water', name: u.skill });
      for (const f of friends) { const h = Math.round(f.maxHp * 0.35); const real = Math.min(h, f.maxHp - f.hp); f.hp += real; B.events.push({ t: 'heal', id: f.id, amount: real }); }
    } else {
      u.shield = 3; B.events.push({ t: 'skill', id: u.id, kind: 'grass', name: u.skill });
    }
    u.cd = u.cdMax;
    return true;
  }
  function autoSkillWanted(B, u, foes, friends) {
    if (u.cd > 0) return false;
    if (u.attr === 'fire') { const t = nearest(u, foes); return !!t && cheb(u, t) <= 2 && foes.filter((f) => cheb(f, t) <= 1).length >= 2; }
    if (u.attr === 'water') return friends.some((f) => f.hp / f.maxHp <= 0.55);
    return foes.some((f) => cheb(u, f) <= 1) && u.hp / u.maxHp < 0.8;
  }

  function actUnit(B, u) {
    const foes = alive(B.mons), friends = alive(B.units);
    if (!foes.length) return;
    // 스킬: 조종 유닛은 사용자의 요청, 나머지는 자동 조건
    if (u.ctrl && B.cmd.skill) { B.cmd.skill = false; if (u.cd === 0 && useSkill(B, u, foes, friends)) return; }
    else if (!u.ctrl && autoSkillWanted(B, u, foes, friends) && useSkill(B, u, foes, friends)) return;
    else if (u.ctrl && !B.cmd.moveTo && !B.cmd.focus && autoSkillWanted(B, u, foes, friends) && useSkill(B, u, foes, friends)) return;

    if (u.ctrl) {
      if (B.cmd.focus) { const f = foes.find((x) => x.id === B.cmd.focus); if (!f) B.cmd.focus = null; }
      if (B.cmd.moveTo && !B.cmd.focus) {
        if (u.x === B.cmd.moveTo.x && u.y === B.cmd.moveTo.y) B.cmd.moveTo = null;
        else { if (!stepToward(B, u, B.cmd.moveTo)) B.cmd.moveTo = null; return; }
      }
    }
    let tgt = u.ctrl && B.cmd.focus ? foes.find((x) => x.id === B.cmd.focus) : null;
    if (!tgt) tgt = nearest(u, foes);
    const d = cheb(u, tgt);
    if (u.attr === 'water' && !(u.ctrl && B.cmd.focus)) {
      const near = Math.min(...foes.map((f) => cheb(u, f)));
      if (near <= 1 && stepAway(B, u, foes, tgt)) return;
    }
    if (d <= u.range) hit(B, u, tgt, 1);
    else stepToward(B, u, tgt);
  }
  function actMon(B, m) {
    const foes = alive(B.units);
    if (!foes.length) return;
    const t = nearest(m, foes, true);
    if (cheb(m, t) <= m.range) hit(B, m, t, 1); else stepToward(B, m, t);
  }

  // 한 틱 진행. 반환: 이번 틱의 이벤트 배열
  function step(B) {
    if (B.over) return [];
    B.tick++; B.events = [];
    for (const u of B.units) if (u.alive) actUnit(B, u);
    for (const m of B.mons) if (m.alive && !B.over) actMon(B, m);
    for (const u of B.units) { if (u.cd > 0) u.cd--; if (u.shield > 0) u.shield--; }
    const monsLeft = alive(B.mons).length, unitsLeft = alive(B.units).length;
    if (!monsLeft || !unitsLeft || B.tick >= B.maxTicks) finish(B, !monsLeft ? 'clear' : !unitsLeft ? 'wipe' : 'timeout');
    return B.events;
  }
  function finish(B, reason) {
    B.over = true;
    const killFrac = B.kills / B.total;
    const hpFrac = B.units.reduce((s, u) => s + (u.alive ? u.hp : 0), 0) / B.units.reduce((s, u) => s + u.maxHp, 0);
    const speed = reason === 'clear' ? (1 - B.tick / B.maxTicks) * 0.2 : 0;
    const score = SR.clamp(killFrac * (0.5 + 0.5 * hpFrac) + speed, 0, 1);
    const perf = 0.85 + 0.3 * score; // 정산에 쓰이는 전투 성과 배율 0.85 ~ 1.15
    B.result = { reason, killed: B.kills, total: B.total, hpFrac, ticks: B.tick, score, perf };
    B.events.push({ t: 'end', result: B.result });
    L.info('BATTLE', { op: 'end', reason, killed: B.kills, total: B.total, hpFrac: +hpFrac.toFixed(2), ticks: B.tick, score: +score.toFixed(3), perf: +perf.toFixed(3) });
  }
  function runAuto(opts) { // 헤드리스 자동 전투(밸런스 점검/건너뛰기용)
    const B = create(opts);
    while (!B.over) step(B);
    return B;
  }

  SR.Battle = { W, H, UNIT_BASE, MON_BASE, DEFAULT_LAYOUT, defaultLayout, monCount, create, step, runAuto, cheb, typeMult };
})();
