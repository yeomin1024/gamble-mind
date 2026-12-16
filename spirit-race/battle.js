// VERSION: v0.4.0 — 2026-12-16 — 5x5 틱 전투를 뱀파이어 서바이벌식 실시간 생존전으로 전면 교체 (DOM 비의존, 헤드리스 자동 결과 지원)
// v0.3.0 — 던전 다중 속성(dungeonAttrs) 지원
// v0.2.0 — 유닛을 '파티 소속 카드 1장 = 1기'로 변경(최대 3기), 혼합 카드 유닛 지원
// v0.1.0 — 5x5 자동 전투 엔진 초기 작성
//
// 규칙: 아레나(900×600)에서 제한 시간(기본 45초) 동안 몰려오는 몬스터를 처치하는 생존전.
//  - 파티 카드 1장 = 유닛 1기(최대 3기). 한 기(리더)를 방향키/WASD로 직접 조종하고 나머지는 따라다니며 자동 공격. 조종하지 않으면 리더도 자동 회피.
//  - 공격은 속성별 자동: 불=폭발 화염구, 물=추적·관통 물 화살, 풀=가시 오라(주변 지속 피해, 받는 피해 감소). 혼합 카드는 두 공격을 약하게 모두 사용.
//  - 처치하면 경험치 젬이 떨어지고(자동 흡수) 레벨업 때마다 3가지 강화 중 1개를 선택(자동 전투는 자동 선택).
//  - 결과: 처치 수/목표, 남은 체력, 생존 여부 → 점수 → 토벌 수익 배율(0.85~1.15).
(function () {
  'use strict';
  const SR = (globalThis.SR = globalThis.SR || {});
  const W = 900, H = 600, DT = 1 / 30;

  const UNIT_BASE = {
    fire: { hp: 90, atk: 17, cd: 1.1, range: 280, name: '화염구', desc: '가장 가까운 적에게 폭발하는 불덩이를 던짐 (범위 피해)' },
    water: { hp: 75, atk: 11, cd: 0.85, range: 330, name: '물 화살', desc: '적을 추적하며 2마리까지 관통하는 물 화살' },
    grass: { hp: 140, atk: 8, cd: 0.5, range: 78, name: '가시 오라', desc: '주변 적에게 지속 피해 · 받는 피해 30% 감소' },
  };
  const MON_BASE = {
    fire: { hp: 22, spd: 50, dmg: 8, r: 13, name: '불꽃 슬라임' },
    water: { hp: 18, spd: 58, dmg: 7, r: 12, name: '물방울 정령' },
    grass: { hp: 30, spd: 42, dmg: 9, r: 14, name: '가시 덩굴' },
  };
  const UPGRADES = {
    dmg: { icon: '⚔️', name: '공격력 +20%', desc: '모든 유닛의 공격 피해 증가' },
    rate: { icon: '⚡', name: '공격 속도 +15%', desc: '더 자주 공격' },
    area: { icon: '💥', name: '공격 범위 +20%', desc: '폭발·오라 범위 증가' },
    hp: { icon: '❤️', name: '최대 체력 +25%', desc: '최대 체력이 늘고 그만큼 회복' },
    speed: { icon: '👟', name: '이동 속도 +12%', desc: '더 빠르게 이동' },
    magnet: { icon: '🧲', name: '획득 범위 +40%', desc: '경험치 젬을 더 멀리서 흡수' },
    heal: { icon: '🩹', name: '체력 35% 회복', desc: '모든 유닛 체력 회복' },
  };
  const UP_KEYS = Object.keys(UPGRADES);

  function rnd(B) {
    B.rng = (B.rng + 0x6d2b79f5) | 0;
    let t = B.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  // 공격 속성 a 가 몬스터 속성 m 에 주는 상성 배율: 물>불>풀>물 (유리 1.5 / 불리 0.7)
  function mult(a, m) { const BE = SR.BEATS; return BE[a] === m ? 1.5 : BE[m] === a ? 0.7 : 1; }

  // opts: {cards:[{attrs,stack,power}], dungeonAttrs:[...], monMult, seed, controlled:index|null, dur, count}
  function create(opts) {
    const cards = opts.cards, n = cards.length;
    const B = {
      W, H, t: 0, dur: opts.dur || 45, rng: (opts.seed | 0) || 1, nid: 1, units: [], mons: [], gems: [], projs: [], fx: [],
      kills: 0, spawned: 0, spawnT: 0.6, quota: opts.count || 36 + 12 * (n - 1), monMult: opts.monMult || 1,
      dungeonAttrs: opts.dungeonAttrs || [], level: 1, xp: 0, xpNeed: 5, pending: null, picked: [],
      mod: { dmg: 1, rate: 1, area: 1, speed: 1, magnet: 1 }, input: { x: 0, y: 0 }, cmd: { dash: false },
      controlled: opts.controlled == null ? null : opts.controlled, over: false, result: null, hpTotal: 0, dmgTaken: 0,
    };
    B.spawnCap = Math.round(B.quota * 1.8);
    // 위협 수준은 파티 강도를 따라감(약한 파티도 강한 파티도 긴장감 있는 전투). 던전/라운드 난이도는 monMult 로 반영
    B.kAvg = cards.reduce((s, c) => s + Math.pow(Math.max(1, c.power) / 40, 0.55), 0) / n;
    B.hpScale = Math.pow(B.kAvg, 0.95) * (opts.hpC || 3.2); B.dmgScale = (0.8 + 0.4 * B.kAvg) * (opts.dmgC || 1);
    cards.forEach((c, i) => {
      const pw = Math.max(1, c.power), k = Math.pow(pw / 40, 0.55), bs = c.attrs.map((a) => UNIT_BASE[a]), hybrid = c.attrs.length > 1;
      const hp = Math.round((bs.reduce((s, b) => s + b.hp, 0) / bs.length) * (0.8 + 0.4 * k)), share = hybrid ? 0.7 : 1;
      const u = {
        id: 'u' + i, idx: i, side: 'u', attrs: c.attrs.slice(), stack: c.stack, power: pw, k, share, x: W / 2 + (i - (n - 1) / 2) * 44, y: H / 2, hp, maxHp: hp,
        alive: true, t: {}, inv: 0, dashT: 0, dashCd: 0, hurt: 0,
      };
      B.units.push(u); B.hpTotal += hp;
    });
    return B;
  }
  const alive = (arr) => arr.filter((e) => e.alive);
  const nearest = (from, arr, maxD) => { let best = null, bd = maxD == null ? 1e9 : maxD; for (const e of arr) { if (!e.alive) continue; const d = dist(from, e); if (d < bd) { bd = d; best = e; } } return best; };
  function fx(B, o) { if (B.fx.length < 220) B.fx.push(o); }

  function spawnMon(B) {
    const da = B.dungeonAttrs, attr = da.length && rnd(B) < 0.7 ? da[Math.floor(rnd(B) * da.length)] : SR.ATTRS[Math.floor(rnd(B) * 3)], b = MON_BASE[attr];
    const side = Math.floor(rnd(B) * 4), p = rnd(B), m = 18;
    const x = side === 0 ? -m : side === 1 ? W + m : p * W, y = side === 2 ? -m : side === 3 ? H + m : p * H;
    const grow = 1 + (B.t / 60) * 0.8, hp = Math.max(1, Math.round(b.hp * B.monMult * B.hpScale * grow));
    B.mons.push({ id: 'm' + B.nid++, side: 'm', attr, attrs: [attr], x, y, hp, maxHp: hp, spd: b.spd * (0.9 + rnd(B) * 0.25), dmg: b.dmg * Math.sqrt(B.monMult) * B.dmgScale * (1 + B.t / 120), r: b.r, alive: true, cd: 0, flash: 0 });
    B.spawned++;
  }

  function damageMon(B, m, amount, attr, src) {
    const mu = mult(attr, m.attr), d = Math.max(1, Math.round(amount * mu));
    m.hp -= d; m.flash = 0.12; fx(B, { t: 'hit', x: m.x, y: m.y - 8, dmg: d, eff: mu });
    if (m.hp <= 0 && m.alive) {
      m.alive = false; B.kills++; B.gems.push({ x: m.x, y: m.y, v: 1 });
      fx(B, { t: 'die', x: m.x, y: m.y, attr: m.attr });
    }
  }
  function hurtUnit(B, u, dmg) {
    if (!u.alive || u.inv > 0) return;
    const red = u.attrs.includes('grass') ? (u.attrs.length > 1 ? 0.85 : 0.7) : 1, d = Math.max(1, Math.round(dmg * red));
    u.hp -= d; u.inv = 0.45; u.hurt = 0.15; B.dmgTaken += d; fx(B, { t: 'hurt', x: u.x, y: u.y - 14, dmg: d, id: u.id });
    if (u.hp <= 0) { u.alive = false; u.hp = 0; fx(B, { t: 'udie', x: u.x, y: u.y, id: u.id }); }
  }

  // 자동 회피: 가까운 몬스터에서 멀어지고, 위협이 적을 땐 경험치 젬으로 이동
  function aiVector(B, u) {
    let vx = 0, vy = 0, threat = 0;
    for (const m of B.mons) {
      if (!m.alive) continue; const dx = u.x - m.x, dy = u.y - m.y, d = Math.hypot(dx, dy) || 1;
      if (d < 150) { const w = (150 - d) / 150; vx += (dx / d) * w * w * 3; vy += (dy / d) * w * w * 3; threat += w; }
    }
    const wall = 90; vx += (u.x < wall ? 1 : u.x > W - wall ? -1 : 0) * 1.4; vy += (u.y < wall ? 1 : u.y > H - wall ? -1 : 0) * 1.4;
    if (threat < 1.2 && B.gems.length) {
      let g = null, bd = 1e9; for (const q of B.gems) { const d = Math.hypot(q.x - u.x, q.y - u.y); if (d < bd) { bd = d; g = q; } }
      if (g && bd < 320) { vx += ((g.x - u.x) / bd) * 0.9; vy += ((g.y - u.y) / bd) * 0.9; }
    }
    vx += (W / 2 - u.x) / W * 0.4; vy += (H / 2 - u.y) / H * 0.4;
    const l = Math.hypot(vx, vy); return l > 1e-6 ? { x: vx / l, y: vy / l, mag: Math.min(1, l) } : { x: 0, y: 0, mag: 0 };
  }

  function pickChoices(B) {
    const pool = UP_KEYS.slice(), out = [];
    while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(rnd(B) * pool.length), 1)[0]);
    return out;
  }
  function applyUpgrade(B, key) {
    const m = B.mod;
    if (key === 'dmg') m.dmg *= 1.2; else if (key === 'rate') m.rate *= 1.15; else if (key === 'area') m.area *= 1.2; else if (key === 'speed') m.speed *= 1.12; else if (key === 'magnet') m.magnet *= 1.4;
    else if (key === 'hp') for (const u of B.units) { const add = Math.round(u.maxHp * 0.25); u.maxHp += add; if (u.alive) u.hp += add; }
    else if (key === 'heal') for (const u of B.units) if (u.alive) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.35));
    B.picked.push(key); fx(B, { t: 'up', key });
  }
  function chooseUpgrade(B, key) {
    if (!B.pending || !B.pending.choices.includes(key)) return false;
    applyUpgrade(B, key); B.pending = null; return true;
  }
  function autoChoose(B) { // 자동: 체력이 낮으면 회복, 아니면 공격 위주
    const lowHp = B.units.reduce((s, u) => s + u.hp, 0) / Math.max(1, B.units.reduce((s, u) => s + u.maxHp, 0)) < 0.5;
    const pref = lowHp ? ['heal', 'hp', 'dmg', 'rate', 'area', 'speed', 'magnet'] : ['dmg', 'rate', 'area', 'hp', 'speed', 'heal', 'magnet'];
    chooseUpgrade(B, pref.find((k) => B.pending.choices.includes(k)) || B.pending.choices[0]);
  }

  function step(B, dt) {
    if (B.over || B.pending) return;
    dt = dt || DT; B.t += dt;
    const M = B.mod, us = alive(B.units);
    // 몬스터 스폰: 시간이 갈수록 빈도·묶음 증가
    B.spawnT -= dt;
    const living = B.mons.filter((m) => m.alive).length;
    if (B.spawnT <= 0 && B.spawned < B.spawnCap && living < 75) {
      const batch = 1 + Math.floor(B.t / 18); for (let i = 0; i < batch && B.spawned < B.spawnCap; i++) spawnMon(B);
      B.spawnT += Math.max(0.2, 0.9 - 0.016 * B.t);
    }
    // 유닛 이동
    const leader = (B.controlled != null && B.units[B.controlled] && B.units[B.controlled].alive) ? B.units[B.controlled] : us.slice().sort((a, b) => b.power - a.power)[0];
    B.leader = leader ? leader.idx : -1;
    for (const u of us) {
      u.inv = Math.max(0, u.inv - dt); u.hurt = Math.max(0, u.hurt - dt); u.dashCd = Math.max(0, u.dashCd - dt); u.dashT = Math.max(0, u.dashT - dt);
      let sp = 125 * M.speed, vx = 0, vy = 0;
      if (u === leader) {
        const mine = B.controlled != null && u.idx === B.controlled, v = mine ? { x: B.input.x, y: B.input.y, mag: Math.hypot(B.input.x, B.input.y) > 0 ? 1 : 0 } : aiVector(B, u);
        if (B.cmd.dash && u.dashCd <= 0 && mine) { u.dashT = 0.22; u.dashCd = 4; u.inv = Math.max(u.inv, 0.35); fx(B, { t: 'dash', x: u.x, y: u.y }); }
        B.cmd.dash = false; if (u.dashT > 0) sp *= 2.8;
        const l = Math.hypot(v.x, v.y) || 1; vx = (v.x / l) * (v.mag || 0) * sp; vy = (v.y / l) * (v.mag || 0) * sp;
      } else if (leader) {
        const a = (u.idx * 2.1 + B.t * 0.35), tx = leader.x + Math.cos(a) * 46, ty = leader.y + Math.sin(a) * 46, dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy);
        if (d > 4) { const s2 = Math.min(d * 5, sp * 1.25); vx = (dx / d) * s2; vy = (dy / d) * s2; }
      }
      u.x = clamp(u.x + vx * dt, 16, W - 16); u.y = clamp(u.y + vy * dt, 16, H - 16);
    }
    // 유닛 자동 공격
    for (const u of us) {
      for (const a of u.attrs) {
        const b = UNIT_BASE[a], base = b.atk * u.k * u.share * M.dmg, key = a;
        u.t[key] = (u.t[key] || 0) - dt * M.rate;
        if (u.t[key] > 0) continue;
        if (a === 'grass') {
          const R = b.range * M.area * (0.85 + 0.15 * u.k); u.t[key] = b.cd; let hit = false;
          for (const m of B.mons) if (m.alive && dist(u, m) <= R + m.r) { damageMon(B, m, base, a, u); hit = true; }
          fx(B, { t: 'aura', x: u.x, y: u.y, r: R, id: u.id, hit });
        } else {
          const tg = nearest(u, B.mons, b.range * 1.1); if (!tg) { u.t[key] = 0.1; continue; }
          u.t[key] = b.cd;
          if (a === 'fire') B.projs.push({ kind: 'fire', x: u.x, y: u.y, tx: tg.x, ty: tg.y, spd: 300, dmg: base, rad: 50 * M.area, attr: a });
          else { const spread = [-0.18, 0.18]; for (const s of spread) B.projs.push({ kind: 'water', x: u.x, y: u.y, vx: Math.cos(Math.atan2(tg.y - u.y, tg.x - u.x) + s) * 340, vy: Math.sin(Math.atan2(tg.y - u.y, tg.x - u.x) + s) * 340, dmg: base, tgt: tg.id, life: 1.8, hits: 2, hit: new Set(), attr: a }); }
        }
      }
    }
    // 투사체
    for (const p of B.projs) {
      if (p.dead) continue;
      if (p.kind === 'fire') {
        const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), st = p.spd * dt;
        if (d <= st + 4) { p.dead = true; for (const m of B.mons) if (m.alive && Math.hypot(m.x - p.tx, m.y - p.ty) <= p.rad + m.r) damageMon(B, m, p.dmg, 'fire'); fx(B, { t: 'boom', x: p.tx, y: p.ty, r: p.rad }); }
        else { p.x += (dx / d) * st; p.y += (dy / d) * st; }
      } else {
        p.life -= dt; if (p.life <= 0) { p.dead = true; continue; }
        const tg = B.mons.find((m) => m.id === p.tgt && m.alive);
        if (tg) { const dx = tg.x - p.x, dy = tg.y - p.y, d = Math.hypot(dx, dy) || 1, sp = Math.hypot(p.vx, p.vy); p.vx += ((dx / d) * 340 - p.vx) * Math.min(1, dt * 6); p.vy += ((dy / d) * 340 - p.vy) * Math.min(1, dt * 6); const l = Math.hypot(p.vx, p.vy) || 1; p.vx = (p.vx / l) * Math.max(sp, 300); p.vy = (p.vy / l) * Math.max(sp, 300); }
        p.x += p.vx * dt; p.y += p.vy * dt;
        for (const m of B.mons) if (m.alive && !p.hit.has(m.id) && Math.hypot(m.x - p.x, m.y - p.y) <= m.r + 6) { p.hit.add(m.id); damageMon(B, m, p.dmg, 'water'); if (--p.hits <= 0) { p.dead = true; break; } }
        if (p.x < -40 || p.x > W + 40 || p.y < -40 || p.y > H + 40) p.dead = true;
      }
    }
    B.projs = B.projs.filter((p) => !p.dead);
    // 몬스터: 가장 가까운 유닛 추적 + 접촉 피해
    for (const m of B.mons) {
      if (!m.alive) continue; m.flash = Math.max(0, m.flash - dt); m.cd = Math.max(0, m.cd - dt);
      const tg = nearest(m, us); if (!tg) continue;
      const dx = tg.x - m.x, dy = tg.y - m.y, d = Math.hypot(dx, dy) || 1;
      if (d > m.r + 10) { m.x += (dx / d) * m.spd * dt; m.y += (dy / d) * m.spd * dt; }
      else if (m.cd <= 0) { hurtUnit(B, tg, m.dmg); m.cd = 0.7; }
    }
    // 몬스터끼리 겹침 완화 (간단한 분리)
    const ml = B.mons; for (let i = 0; i < ml.length; i++) { const a = ml[i]; if (!a.alive) continue; for (let j = i + 1; j < ml.length && j < i + 14; j++) { const b = ml[j]; if (!b.alive) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), r = a.r + b.r - 4; if (d > 0 && d < r) { const p = (r - d) * 0.25; a.x -= (dx / d) * p; a.y -= (dy / d) * p; b.x += (dx / d) * p; b.y += (dy / d) * p; } } }
    // 경험치 젬 흡수
    const mr = 70 * M.magnet;
    B.gems = B.gems.filter((g) => {
      for (const u of us) { const d = Math.hypot(u.x - g.x, u.y - g.y); if (d < 16) { B.xp += g.v; fx(B, { t: 'gem', x: g.x, y: g.y }); return false; } if (d < mr) { g.x += ((u.x - g.x) / d) * 260 * dt; g.y += ((u.y - g.y) / d) * 260 * dt; } }
      return true;
    });
    if (B.xp >= B.xpNeed && !B.pending) { B.level++; B.xp -= B.xpNeed; B.xpNeed = Math.round(B.xpNeed * 1.3 + 2); B.pending = { choices: pickChoices(B) }; fx(B, { t: 'lvl', level: B.level }); }
    B.mons = B.mons.filter((m) => m.alive); // 죽은 몬스터 제거
    // 종료 판정
    const anyAlive = B.units.some((u) => u.alive);
    if (!anyAlive || B.kills >= B.quota || B.t >= B.dur) finish(B, anyAlive ? (B.kills >= B.quota ? 'clear' : 'time') : 'wipe');
  }
  function finish(B, reason) {
    B.over = true;
    const hp = B.units.reduce((s, u) => s + u.hp, 0), hpFrac = clamp(hp / Math.max(1, B.units.reduce((s, u) => s + u.maxHp, 0)), 0, 1), kf = Math.min(1, B.kills / B.quota);
    const survive = B.units.filter((u) => u.alive).length / B.units.length;
    const score = clamp(0.55 * kf + 0.3 * hpFrac + 0.15 * survive, 0, 1);
    B.result = { reason, killed: B.kills, total: B.quota, hpFrac, survivors: B.units.filter((u) => u.alive).length, units: B.units.length, time: +B.t.toFixed(1), level: B.level, score, perf: 0.85 + 0.3 * score };
  }
  // 조종 없이 끝까지 (헤드리스): 레벨업은 자동 선택
  function runAuto(opts) {
    const B = create(Object.assign({}, opts, { controlled: null }));
    let guard = 0; while (!B.over && guard++ < 4000) { if (B.pending) autoChoose(B); step(B, DT); B.fx.length = 0; }
    return B;
  }
  SR.Battle = { W, H, DT, UNIT_BASE, MON_BASE, UPGRADES, create, step, runAuto, chooseUpgrade, autoChoose, mult };
})();
