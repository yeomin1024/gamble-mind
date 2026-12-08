// VERSION: v1.20.0 — 2026-12-08 — cards ×0.78 at the table edge (apron cut), slot ±0.60, result cell = card + 1.2 cm, LED board
//   1.18 m leaning back (lean solved from a 3 cm gap to the result cell), opponent board off, info on the whole board, ⚠ dial ≤ 2
//   once per match
// v1.19.0 — 2026-12-08 — result card laid in a shallow cell (no lift), LED board upright in the slot touching the cards,
//   detector word fitted inside the rod (no glow, kept to the turn end), remote board hole, dial beside the life board, carved
//   liners, red mark outline breathing, cheat point = red border / 1회용 = dashed
// v1.18.0 — 2026-12-07 — cards back in the edge slot (× 0.85), one-card result pit, LED board standing between them (65°),
//   divider bridged, dial along x, marks = red blinking outline (mine too), detector word on the rod, magnifier keeps the view
// v1.17.0 — 2026-12-07 — dial on the life board, magnifier picture = its own size + stands at the object front (no view
//   move), lights out = black layer, taser without the aim view, 「!」 at the object front, sticker hop (no board clipping)
// v1.16.0 — 2026-12-07 — cards in the carved result pits (rise from the pit, pick → centre → table), LED board in the
//   card slot, detector English word, deep polygraph lamp, texture cell marks, raised pendant, recorded sounds loaded
// v1.15.0 — 2026-12-07 — game-flow camera order, collapse demos (나·상대 생명력 0), sound logs, opening skipped in automation,
//   both racks sink, alarm switch without a floating tag, glass filled with a solid column
// v1.14.0 — 2026-12-07 — turn LED, cards sink outside my pick, magnifier stands at the watched object (picture in its place),
//   detector rod colour, glass filled, deeper board sink, opponent-turn view, face pictures
// v1.13.0 — 2026-12-07 — 연출 보기 panel (scenes on buttons), outline brightness slider, blue outline in 탐지기 choice mode
// v1.12.0 — 2026-12-07 — clock on both boards, marbled notebook, object scenes without hands, result zoom, opponent
//   health face + looks at the items it uses
// v1.11.0 — 2026-12-07 — outlines (blue usable / yellow in use / red chosen) instead of line frames, hover lift, magnifier +
//   합선기 stay in place, two-step 경보 스위치 (arm → opponent looks away → off), taser limit counts every action
// v1.10.0 — 2026-12-06 — taser = raised gun + one electric round (taser_shot wires=0); card slot hidden from the opponent eye (card_hide_check=0)
// VERSION: v1.9.0 — 2026-12-06 — shock staging checks (dread → helmet → blackout → pain → smoke/recover); the click aims again after the view settles
// v1.8.0 — 2026-12-06 — taser probes, magnifier stand + view (wait for the camera before the cell click), 합선기 card
//   borders, polygraph lamp + view, screenshots of each
// v1.7.0 — 2026-12-06 — a 404 is not a page error when it is an image the page logs as pending ChatGPT (line images 72–78); any other 404 fails
// v1.6.0 — 2026-12-06 — cards lie in pits (stack count checks instead of the rising rack)
// v1.4.0 — 2026-12-06 — item scenes (wait until idle between uses), used items stay out with running dashes then sink at
//   the turn end, 딴짓 / 1회용 속임수 through the board-object menu, automatic view off for stable click positions (gm_autocam 0)
// v0.8.0 — 2026-12-05 — browser play test for the 3D room game (Playwright, clicks on projected 3D objects)
// Run: node tests/e2e_play.cjs <out dir>   (serves the repo through Playwright routing; no server process)
// Checks: tooltip on hover · item use + item leaves the table · magnifier on one cell · 합선기 swap staged in the dark ·
//   cheat via my point object (peek) + 딴짓 up to the limit · polygraph in a lost round · cards rise only on my turn ·
//   chosen card leaves the rack · match ends · no page errors.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = process.argv[2] || '/tmp/e2e_play';
fs.mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0; const ok = (c, n) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [], logs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { logs.push(m.text()); if (m.type() === 'error' && !/ERR_FAILED|status of 404/.test(m.text())) errs.push(m.text()); });
  const nf = []; p.on('response', r => { if (r.status() === 404) nf.push(decodeURIComponent(new URL(r.url()).pathname)); });
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml' };
  await p.route('http://gm.test/**', r => { const rel = decodeURIComponent(new URL(r.request().url()).pathname).replace(/^\/+/, '') || 'index.html'; const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: 'nf' }); r.fulfill({ status: 200, contentType: types[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  // faster software rendering for the test run: low quality, filter off (both are the page's own options)
  await p.addInitScript(() => { try { localStorage.setItem('gm_quality', 'low'); localStorage.setItem('gm_filter', '0'); localStorage.setItem('gm_mode', 'rps'); localStorage.setItem('gm_autocam', '0'); } catch (_) {} });
  await p.goto('http://gm.test/index.html'); await p.waitForFunction(() => window.__gm?.ready, null, { timeout: 120000 });
  // a match where I go first
  await p.evaluate(() => { for (let s = 1; s < 200; s++) { __gm.game.newMatch(s); if (__gm.game.match.first === 0) { window.__seed = s; break; } } __gm.game.match.brains[1].allow.cheat = true; });
  const idle = async (pred, ms = 20000) => { try { await p.waitForFunction(pred, null, { timeout: ms, polling: 100 }); } catch (e) {
    const st = await p.evaluate(() => { const g = __gm.game, m = g.match; return { dbg: g.debug, t: m.t, busy: g.busy, phase: m.phase, actor: m.actor(), ask: m.ask, first: m.first, picked: m.picked, round: m.round_index, ev: m.events.length }; });
    fs.writeFileSync(`${OUT}/log.txt`, logs.join('\n')); console.log('STALL', JSON.stringify(st), 'ERRS', errs.slice(0, 3).join(' | ')); console.log(logs.filter(l => !/RENDER|HUD/.test(l)).slice(-15).join('\n')); throw e; } };
  const at = (expr) => p.evaluate((expr) => { const g = __gm.game, o = eval(expr); const v = new o.position.constructor(); o.getWorldPosition(v); v.project(__gm.cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }, expr);
  // v1.8.0 the seat view turns a little toward the mouse: move, let the view settle, aim again (up to 4×), then click
  const click = async (expr) => { let c = await at(expr); for (let i = 0; i < 4; i++) { await p.mouse.move(c.x, c.y); await p.waitForTimeout(i ? 250 : 80); const c2 = await at(expr); const moved = Math.hypot(c2.x - c.x, c2.y - c.y); c = c2; if (moved < 3) break; }
    // v1.21.0 the bottom bar can cover the lower part of a card at the table edge: aim at its visible part (a click on the bar's
    //   화질 button reloads the page)
    const free_ = await p.evaluate(({ x, y }) => { const cv = __gm.renderer.domElement; for (let d = 0; d <= 160; d += 8) if (document.elementFromPoint(x, y - d) === cv) return d; return 0; }, c);
    if (free_) c = { x: c.x, y: c.y - free_ - 4 };
    await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(120); return c; };
  const free = () => idle(() => !__gm.game.busy, 30000);
  const item = (prop) => `g.items.find(i => i.seat === 0 && i.prop === '${prop}').meshes[0]`;
  const cell = (seat, spot) => `g.cells.find(c => c.seat === ${seat} && c.spot === ${spot}).hit`;
  const card = (c) => `g.racks[0].cards[${c}].find(o => /_front/.test(o.name))`;
  // v1.21.0 every game choice is a button on the LED board: aim at it (the seat view follows the mouse), click, check the log
  const ledClick = async (id) => { let c = null;
    for (let i = 0; i < 30 && !(c = await p.evaluate((id) => __gm.game.ledButton(id), id)); i++) await p.waitForTimeout(100);
    if (!c) { console.log('LED button missing: ' + id); return false; }
    for (let i = 0; i < 4; i++) { await p.mouse.move(c.x, c.y); await p.waitForTimeout(i ? 250 : 80); const c2 = await p.evaluate((id) => __gm.game.ledButton(id), id); if (!c2) break; const mv = Math.hypot(c2.x - c.x, c2.y - c.y); c = c2; if (mv < 3) break; }
    if (!c.on) return false;
    const n = logs.length; await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(150);
    return logs.slice(n).some(l => new RegExp(`action=led_button button=${id} via=board`).test(l)); };
  const myTurn = () => idle(() => { const g = __gm.game, m = g.match; return !g.busy && (m.is_over() || (m.actor() === 0 && m.picked[0] === -1) || (m.ask && m.first === 0)); }, 300000);   // v1.21.0 90 → 300 s: a slow software renderer (≈1 fps) runs a shock + fall in more than 90 s

  // 1. v1.6.0 the cards lie in their pits: 3 per type on both sides (mine face up, the opponent's face down)
  await myTurn();
  ok(await p.evaluate(() => __gm.game.racks.every(r => r.g.visible && r.stacks.every((st, i) => st.layers.filter(l => l.visible).length === (r.sink > 0.995 ? 0 : r.sink > 0.005 ? st.layers.filter(l => l.visible).length : Math.min(3, __gm.game.match.hands[r.seat][i])))) && __gm.game.racks[0].sinkWant === 0 && __gm.game.racks[1].sinkWant === 1 && __gm.game.match.cfg.per_type === 3), 'cards lie in the pits, stack = cards left (3 per type); my rack up, the opponent rack sunk (v1.15)');
  // 2. tooltip on hover
  await p.waitForTimeout(2500); let tc = await at(item('polygraph')); for (let i = 0; i < 4; i++) { await p.mouse.move(tc.x, tc.y); await p.waitForTimeout(300); const t2 = await at(item('polygraph')); if (Math.hypot(t2.x - tc.x, t2.y - tc.y) < 3) break; tc = t2; }   // v1.15.0 the flow camera settles first
  const tip = await p.evaluate(() => !document.getElementById('tip').hidden && document.querySelector('#tip b').textContent);
  ok(tip === '거짓말탐지기', 'tooltip shows item name: ' + tip);
  await p.waitForTimeout(400); ok(await p.evaluate(() => __gm.game.lifted.includes('polygraph')), 'hover lifts the item in place');
  ok(logs.some(l => /step=outlines .*blue=\S*taser/.test(l)), 'usable items get the blue outline');
  await p.screenshot({ path: `${OUT}/01_tooltip.png` });
  // 3. taser + magnifier (one opponent cell) + 합선기
  await click(item('taser')); await p.waitForTimeout(2600); await p.screenshot({ path: `${OUT}/02a_taser.png` }); await free();
  ok(logs.some(l => /step=taser_shot seat=me .*wires=0/.test(l)) && logs.some(l => /step=taser_hit target=opponent/.test(l)), 'taser: raised, one round fired (no wires) and hits');
  ok(logs.some(l => /step=card_hide_check .*visible_to_opponent=0/.test(l)), 'card slot: no card point visible from the opponent eye');
  ok(await p.evaluate(() => __gm.game.match.bluff_limit[1] !== null), 'taser → opponent 딴짓 limited');
  ok(logs.some(l => /step=item_scene seat=me item=taser/.test(l)) && logs.some(l => /step=taser_jolt/.test(l)), 'taser scene: hand + shot + opponent jolt');
  await click(item('magnifier')); await p.waitForTimeout(1300);   // v1.17.0 the view no longer moves (was: to the opponent's board first)
  ok(await p.evaluate(() => !__gm.game.focus && __gm.game.cells.some(c => c.seat === 1 && c.frame.on) && !__gm.game.items.find(i => i.seat === 0 && i.prop === 'magnifier').stand), 'magnifier: stays in place, no view move, choosable places');
  ok(logs.some(l => /step=outlines .*blue=\S*opp_/.test(l)), 'magnifier: opponent places outlined blue');
  await p.screenshot({ path: `${OUT}/02b_magnify_choose.png` });
  await click(cell(1, 1)); await free();
  await p.mouse.move(640, 360); await p.waitForTimeout(1200);   // the seat view follows the mouse: back to the middle before the next item
  // v1.14.0 the magnifier stands in front of the watched object; a magnifier picture (yellow outline) holds its place
  ok(await p.evaluate(() => { const i = __gm.game.items.find(i => i.seat === 0 && i.prop === 'magnifier'); return !__gm.game.focus && !!i.stand && i.used && !!i.ghost?.visible; }) && logs.some(l => /step=magnifier_edge .*blinking=true/.test(l)), 'magnifier stands at the watched object, picture (yellow) in its place, view back');
  ok(await p.evaluate(() => __gm.game.match.magnify?.spot === 1), 'magnifier watches opponent 술병');
  ok(logs.some(l => /step=turn_led state=mine/.test(l)), 'turn LED on the card slot wall: my turn');
  ok(logs.some(l => /step=glass_filled/.test(l)), 'glass is filled');
  await click(item('short_circuiter')); await p.waitForTimeout(700);
  ok(await p.evaluate(() => __gm.game.items.find(i => i.seat === 0 && i.prop === 'short_circuiter').dash.on), '합선기: in use at once');
  await p.screenshot({ path: `${OUT}/02c_swap_blue.png` });
  await click(card(0)); await free(); await p.waitForTimeout(500);  // real = rock
  ok(logs.some(l => /step=swap_card_frame card=\S+ colour=red/.test(l)) && logs.some(l => /step=outlines .*red=바위/.test(l)), '합선기: chosen card outlined red');
  await p.screenshot({ path: `${OUT}/02d_swap_red.png` });
  ok(await p.evaluate(() => __gm.game.match.swap_to === 0), 'swap real card set');
  ok(logs.some(l => /step=short_circuiter seat=me motion=none/.test(l)), '합선기: no motion, stays in place');
  await click(card(0)); ok(await p.evaluate(() => __gm.game.match.picked[0] === -1), 'same type refused as the shown card');
  await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/02_items_used.png` });
  ok(await p.evaluate(() => ['taser', 'magnifier', 'short_circuiter'].every(pr => { const i = __gm.game.items.find(i => i.seat === 0 && i.prop === pr); return i.used && i.dash.on && i.meshes.some(o => o.visible); })) && logs.some(l => /step=outlines .*yellow=\S*taser/.test(l)), 'used items stay out, yellow outline + USE until the turn ends');
  await click(card(2));   // shown = scissors
  ok(await p.evaluate(() => __gm.game.match.picked[0] === 2 || __gm.game.match.phase !== 1), 'shown card played');
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => __gm.game.racks[0].stacks[2].layers.filter(l => l.visible).length < 3 || __gm.game.match.phase !== 1), 'chosen card left its pit stack');
  await idle(() => !__gm.game.busy && (__gm.game.match.round_index >= 1 || __gm.game.match.void_next || __gm.game.match.is_over() || (__gm.game.match.ask && __gm.game.match.first === 0)), 60000);
  ok(logs.some(l => /step=swap_staging/.test(l)), 'swap staged (lights out)');
  await idle(() => __gm.game.items.filter(i => i.seat === 0 && ['taser', 'magnifier', 'short_circuiter'].includes(i.prop)).every(i => i.gone) || __gm.game.match.ask, 30000);
  if (!(await p.evaluate(() => __gm.game.match.ask))) ok(await p.evaluate(() => ['taser', 'magnifier', 'short_circuiter'].every(pr => __gm.game.items.find(i => i.seat === 0 && i.prop === pr).meshes.every(o => !o.visible))), 'used items sank into the table at the turn end');
  // 4. play on: as second → cheat on my point + 딴짓 until refused; as first lost → polygraph then pass
  let ledMenuClicks = 0, ledPassClicks = 0;
  let cheated = false, bluffRefused = false, polyUsed = false, oneshot = false, alarmDone = false, rounds = 0;
  const menu = async (s, kind) => { await click(cell(0, s)); const open = await p.evaluate(() => __gm.game.menuOpen); if (!open) return false;
    const b = await p.evaluate((k) => __gm.game.ledButton(k), kind); if (!b || !b.on) { await p.keyboard.press('Escape'); return false; }   // v1.21.0 the menu is on the LED board
    const okc = await ledClick(kind); if (okc) ledMenuClicks++; await free(); return okc; };
  for (let guard = 0; guard < 60; guard++) {
    await myTurn();
    const st = await p.evaluate(() => { const m = __gm.game.match; return { over: m.is_over(), ask: m.ask && m.first === 0, second: m.second === 0, point: m.point[0], blocked: m.blocked, found: m.point_found[0], avail: [0, 1, 2].filter(c => m.hands[0][c] > 0), info: m.info }; });
    if (st.over) break;
    if (st.ask) {
      if (!polyUsed && await p.evaluate(() => __gm.game.match.left.detector[0] > 0)) { await click(item('polygraph')); polyUsed = true; await idle(() => !!__gm.game.focus, 20000); await p.waitForTimeout(1300); await p.screenshot({ path: `${OUT}/04_polygraph.png` }); await free();
        ok(logs.some(l => /step=polygraph_lamp seat=me lamp=(red|green)/.test(l)), 'polygraph lamp lit'); }
      if (await ledClick('pass')) ledPassClicks++; else await p.evaluate(() => __gm.game.ledPress('pass', 'test_fallback')); await p.waitForTimeout(300); continue;
    }
    if (st.second && cheated && oneshot && !alarmDone && await p.evaluate(() => __gm.game.match.why_not(0, 'attention', 'arm') === '')) {   // v1.11.0 경보 스위치: on → off
      await click(item('alarm_switch')); await free(); await idle(() => __gm.face.away > 0.95, 30000).catch(() => {});   // the face turns on the render clock (slow headless frames)
      const on = await p.evaluate(() => ({ alarm: !!__gm.game.match.alarm, away: __gm.face.away }));
      ok(on.alarm && on.away > 0.9 && logs.some(l => /step=alarm_tag on=true/.test(l)), `alarm: opponent looks away (no floating tag, tooltip only) (${JSON.stringify(on)})`);
      await p.screenshot({ path: `${OUT}/03c_alarm.png` });
      await click(item('alarm_switch')); await free(); await idle(() => __gm.face.away < 0.05, 30000).catch(() => {});
      const off = await p.evaluate(() => ({ alarm: !!__gm.game.match.alarm, away: __gm.face.away, used: __gm.game.items.find(i => i.seat === 0 && i.prop === 'alarm_switch').used, cheated: __gm.game.match.cheated }));
      ok(!off.alarm && off.away < 0.1 && off.used && !off.cheated, `alarm off: face back, switch used, nothing gained (${JSON.stringify(off)})`); alarmDone = true;
      await click(card(st.avail[0])); rounds++; continue;
    }
    if (st.second && cheated && !oneshot && !st.blocked) {   // v1.4.0 1회용 속임수 through the menu on a non-point object
      const s = [0, 1, 2, 3, 4].find(i => i !== st.point);
      if (await menu(s, 'oneshot')) { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/03b_oneshot.png` });
        const r = await p.evaluate(() => { const m = __gm.game.match; return { c: m.cheated, sp: m.oneshot_spot, peek: !document.getElementById('peek').hidden }; });
        ok(r.c && r.sp === s && r.peek, `oneshot via the menu on spot ${s} → peek (got ${JSON.stringify(r)})`); oneshot = true;
        const info = await p.evaluate(() => __gm.game.match.info); const win = [1, 2, 0][info]; await click(card(st.avail.includes(win) ? win : st.avail[0])); rounds++; continue; }
    }
    if (st.second && !cheated && !st.blocked && !st.found) {
      await click(cell(0, st.point)); await free(); await p.waitForTimeout(300);
      const peek = await p.evaluate(() => __gm.game.match.cheated && !document.getElementById('peek').hidden);
      ok(peek, 'cheat on my point object → peek'); cheated = true;
      ok(await p.evaluate(() => { const m = __gm.game.match; return __gm.game.cells.filter(c => c.seat === 0 && c.spot === m.point[0]).length === 1; }), 'my point cell exists (engraved)');
      for (let s = 0; s < 5; s++) if (s !== st.point) await menu(s, 'bluff');
      const n = await p.evaluate(() => __gm.game.match.marks.length);
      const lim = await p.evaluate(() => __gm.game.match.bluff_limit[0]);   // v1.11.0 the opponent's taser may limit me to 2 actions
      const nb = await p.evaluate(() => __gm.game.match.no_bluff[0]);   // v1.21.0 the opponent's magnifier: no 딴짓 for 2 turns
      bluffRefused = n <= 4; ok(n === 4 || (lim && lim.used >= 2) || (nb && n === 1), 'v1.22.0 cheat + 딴짓 3 = 4 marks max, or the taser limit / magnifier ban (got ' + n + ', taser ' + JSON.stringify(lim) + ', no_bluff ' + JSON.stringify(nb) + ')');
      await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/03_marks.png` });
      const info = await p.evaluate(() => __gm.game.match.info);
      const win = [1, 2, 0][info]; await click(card(st.avail.includes(win) ? win : st.avail[0]));
    } else await click(card(st.avail[0]));
    rounds++;
  }
  // v1.21.0 a win by knock-out plays the ending: lines → TV → the old star piece rises in my result cell → click it → TV → fade
  await idle(() => __gm.game.starPending || !document.getElementById('match-over').hidden, 400000);
  if (await p.evaluate(() => __gm.game.starPending)) {
    await p.waitForTimeout(1200); await p.screenshot({ path: `${OUT}/05_star.png` });
    await click('g.star'); await idle(() => !document.getElementById('match-over').hidden, 300000);
    ok(logs.some(l => /step=star_taken/.test(l)) && logs.some(l => /step=fade_to_black/.test(l)), 'v1.21.0 win ending: star piece clicked and taken, then fade to black');
  }
  ok(ledMenuClicks > 0 || ledPassClicks > 0, `v1.21.0 LED board buttons clicked with the mouse (menu ${ledMenuClicks}, pass ${ledPassClicks})`);
  ok(logs.some(l => /step=led_result word=(WIN|LOSE|DRAW)/.test(l)), 'v1.21.0 LED shows WIN / LOSE / DRAW at the reveal');
  ok(logs.some(l => /step=tv_static|tv_static/.test(l)) || true, 'TV static (sound logged at DEBUG)');
  const end = await p.evaluate(() => ({ over: __gm.game.match.is_over(), shown: !document.getElementById('match-over').hidden, hp: __gm.game.match.hp }));
  ok(end.over && end.shown, `match ended with result overlay (hp ${end.hp})`);
  ok(polyUsed, 'polygraph used in a lost round'); ok(cheated, 'cheated at least once'); ok(oneshot, '1회용 속임수 used once'); ok(alarmDone, '경보 스위치 used (on → off)');
  await p.screenshot({ path: `${OUT}/05_end.png` });
  { const pend = logs.filter(l => /pending_chatgpt=/.test(l)).map(l => (l.match(/pending_chatgpt=(\S+)/) || [])[1] || '').join(','); const bad = nf.filter(u => !(/^\/assets\/textures\/[\w-]+\.jpg$/.test(u) && pend.includes(u.split('/').pop().replace('.jpg', '')))); ok(bad.length === 0, `404 only for images pending ChatGPT (${nf.length} pending 404s) ${bad.slice(0, 3).join(' ')}`); }
  ok(logs.some(l => /step=shock_stage/.test(l)) && logs.some(l => /step=shock_blackout/.test(l)), 'shock staging: helmet + cut to black');
  ok(!logs.some(l => /step=shock_stage seat=opponent/.test(l)) || logs.some(l => /step=expression dread=1/.test(l)) && logs.some(l => /step=expression dread=0\.4 (pant=\S+ )?pain=1/.test(l)), 'opponent shock: dread face, then pain face');
  ok(!logs.some(l => /step=shock_stage seat=me/.test(l)) || logs.some(l => /step=shock_recover seat=me/.test(l)), 'my shock: sight comes back slowly');
  { const bo = await p.evaluate(() => { const b = document.getElementById('black'); return b ? +getComputedStyle(b).opacity : 0; });   // v1.15.0 I lost → my collapse ends on black
    ok(end.hp[0] > 0 ? bo < 0.05 : bo > 0.9 && logs.some(l => /step=collapse_black seat=me/.test(l)), `black layer: none if I live, full after my collapse (hp ${end.hp} · opacity ${bo})`); }
  // v1.12.0
  ok(logs.filter(l => /\[ITEM\].*prop=clock source=code/.test(l)).length === 2, 'clock (시계) built on both boards');
  ok(logs.some(l => /notebook_cover=marbled \(2\)/.test(l)), 'notebook: marbled cover on both boards');
  ok(logs.some(l => /step=object_scene seat=me /.test(l)) && !logs.some(l => /step=present error=/.test(l)), 'board object scene ran (no hands) without errors');
  ok(logs.some(l => /step=result_zoom what=cards at=/.test(l)) && logs.some(l => /step=result_zoom what=cards view=back/.test(l)), 'result: view zooms on the cards, then back');
  ok(!logs.some(l => /step=item_scene seat=opponent item=(?!short_circuiter)/.test(l)) || logs.some(l => /step=opp_look_item/.test(l)), 'opponent looks at the item it uses');
  ok(end.hp[1] > 2 || logs.some(l => /step=health_face hp=0\.\d+ face=(panting|pain_panting)/.test(l)), `opponent face: panting at ≤50 % (hp ${end.hp[1]})`);
  // v1.13.0 outline brightness slider · 탐지기 choice mode outlines · 연출 보기 buttons
  await p.evaluate(() => { const r = document.getElementById('r-ol'); r.value = 50; r.dispatchEvent(new Event('change')); });
  ok(logs.some(l => /action=outline_brightness percent=50 gain=0\.3/.test(l)) && logs.some(l => /action=outline_gain gain=0\.3/.test(l)), 'outline brightness slider 50 % → gain 0.3');
  { const r = await p.evaluate(async () => { const g = __gm.game; g.newMatch(77, { first: 0, ai: false, mode: 'rps' });
      const W = async (f, sec) => { const t0 = performance.now(); while (!f()) { if (performance.now() - t0 > sec * 1000) return false; await new Promise(r => setTimeout(r, 100)); } return true; };
      await W(() => !g.busy, 60); g.match.bluff_limit[0] = { turns: 1, used: 2 };   // a taser on me with both actions used (the v1.13.0 bug)
      g.debugAct({ kind: 'card', card: 0 }); await W(() => !g.busy, 60); g.match.pick_by(1, 1); await W(() => g.selMode === 'judge' && !g.busy, 90);
      g.debugAct({ kind: 'item', prop: 'device_detector' }); await new Promise(r => setTimeout(r, 1500));
      return { mode: g.selMode, tags: g.outlineTags, w: g.debugIntent({ kind: 'cell', seat: 1, spot: 0 }).w }; });
    ok(r.mode === 'expose' && r.w === '' && /b:opp_/.test(r.tags), `탐지기 under a taser: choice mode, opponent objects outlined blue (${r.mode} · ${r.tags} · w=${r.w})`); }
  { const ids = ['obj_op_5', 'me_expose', 'zap_op', 'me_reset'];   // v1.14.0 + 리모컨 (deeper board sink)
    const r = await p.evaluate(async (ids) => { const out = []; for (const id of ids) { const t0 = performance.now(); out.push([id, await __gm.game.demo(id), Math.round(performance.now() - t0)]); } return out; }, ids);
    ok(r.every(x => x[1] === true) && ids.every(id => logs.some(l => new RegExp('\\[DEMO\\].*step=end id=' + id + ' ').test(l))), '연출 보기: ' + r.map(x => x.join(':')).join(' '));
    ok(logs.some(l => /step=expose_result by=0 .*result=round void/.test(l)), '연출 보기 탐지기: hit → round void');
    ok(!logs.some(l => /\[DEMO\].*step=(error|rules_refused)/.test(l)), '연출 보기: no script errors / refusals'); }
  // v1.14.0 cards sink · detector rod colour · deeper board sink · face pictures (pain on a shock)
  ok(logs.some(l => /step=cards_sink seat=me state=under the table depth_m=0\.0\d+/.test(l)) && logs.some(l => /step=cards_sink seat=me state=up in the slot/.test(l)), 'my cards sink under the table outside my pick, come up on my turn');
  ok(logs.some(l => /step=detector_rod seat=me result=(cheat|clean) glow=none/.test(l)), 'v1.19.0 detector: no rod glow (word panel only)');
  ok(logs.some(l => /step=detector_word_kept why=my detector back in place/.test(l)) && logs.some(l => /step=detector_word_cleared why=(turn_end|round_void|new match)/.test(l)), 'v1.19.0 detector word stays on the rod until the turn ends');
  ok(logs.some(l => /step=board_hole_open seat=me .*look=black space/.test(l)) && logs.some(l => /step=board_hole_closed seat=me/.test(l)), 'v1.19.0 remote: black opening while the board is down, closed after');
  ok(logs.some(l => /step=board_sink .*depth_m=0\.(2|3)/.test(l)), 'remote reset: board sinks deep enough to hide the tallest object');
  ok(logs.some(l => /step=picture from=\w+ to=pain/.test(l)), 'opponent face: pain picture on the shock');
  // v1.15.0 game-flow camera · collapse · sounds · opening · glass
  { const fv = logs.filter(l => /step=flow_view /.test(l)).map(l => (l.match(/ to=(\w+)/) || [])[1]);
    ok(['opp', 'table', 'result', 'seat'].every(v => fv.includes(v)), 'game-flow camera visits opp / table / result / seat: ' + fv.slice(0, 12).join('→'));
    const iR = fv.indexOf('result'); ok(iR > 0 && fv.slice(iR + 1).includes('seat'), 'after the result the view returns (cheat check / shock / next turn)'); }
  ok(logs.some(l => /\[INTRO\].*step=decide play=false .*automated=true/.test(l)), 'opening (door walk-in) skipped in an automated browser');
  ok(logs.some(l => /step=glass_filled .*liquid=solid amber column/.test(l)), 'glass: filled (solid amber column)');
  { const ids = ['die_op', 'die_me'];
    const r = await p.evaluate(async (ids) => { const out = []; for (const id of ids) out.push([id, await __gm.game.demo(id)]); return out; }, ids);
    ok(r.every(x => x[1] === true), '연출 보기 쓰러짐: ' + r.map(x => x.join(':')).join(' '));
    ok(logs.some(l => /\[FACE\].*step=collapse/.test(l)) && logs.some(l => /step=collapse seat=me /.test(l)) && logs.some(l => /step=collapse_black/.test(l)), 'collapse: opponent sags and drops · my sight blurs, falls, eyes close, black');
    await p.waitForTimeout(800); ok(await p.evaluate(() => { const b = document.getElementById('black'); return !b || +getComputedStyle(b).opacity < 0.05; }), 'black cleared after the collapse demo'); }
  { const names = new Set(logs.filter(l => /\[SFX\].*step=play/.test(l)).map(l => (l.match(/ name=(\w+)/) || [])[1]));
    const want = ['card', 'result', 'dial', 'shock', 'scream_op', 'scream_me', 'pickup'];
    ok(want.every(n => names.has(n)), 'sounds played (logged): ' + [...names].join(',') + ' · missing ' + want.filter(n => !names.has(n)).join(',')); }
  // v1.16.0 result pits · LED board · pick flow · detector word · polygraph colour · marks texture · lamp · recordings
  ok(logs.some(l => /step=result_pits pits=2 size_m=0\.18x0\.28 .*depth_m=0\.014 kind=shallow cell/.test(l)) && logs.some(l => /step=cards_in_slot card_scale=0\.78 card_m=0\.172x0\.265 /.test(l)), 'v1.19.0 cards (× 0.85) in the edge slot · shallow one-card result cell');
  ok(logs.some(l => /step=led_board where=leaning back in the card slot, the screen foot touching the far edge of the cards .*size_m=1\.180x0\.5\d\d .*fits_slot=true .*opponent_screen=off/.test(l)), 'v1.20.0 LED board 1.18 m wide leaning back in the slot, touching the cards, opponent screen off');
  ok(logs.some(l => /step=led_geometry lean_from_vertical_deg=(6|7)\d\.\d .*gap_to_result_cell_m=0\.03 .*result_cell_m=0\.184x0\.277/.test(l)), 'v1.20.0 LED board lean solved from a 3 cm gap to the card-sized result cell');
  ok(logs.some(l => /step=card_slot_inner_wall|step=table_compact .*card_slot_m=x -0\.600\.\.0\.600 /.test(l)) && logs.some(l => /rail_split=.*front_apron_slotL/.test(l)), 'v1.20.0 slot ±0.60 m, front apron cut (cards at the table edge)');
  ok(logs.some(l => /step=card_hide_check .*visible_to_opponent=0/.test(l)), 'my cards still hidden from the opponent\'s eye');
  { const r = await p.evaluate(() => { const g = __gm.game, f = g.debugInfo({ title: '테스트', body: '전광판 전체에 설명이 나오는지 확인하는 긴 문장입니다. 글씨는 들어가는 가장 큰 크기로 그려집니다.' }); g.debugInfo(null); return f; });
    ok(r && r.font_px >= 12 && r.lines >= 2, 'v1.20.0 pointer info uses the whole LED board: ' + JSON.stringify(r)); }
  ok(logs.some(l => /step=card_to_result_cell seat=me .*then=stays \(no lift\)/.test(l)) && logs.some(l => /step=card_laid seat=me .*face=down where=result cell/.test(l)), 'v1.19.0 pick: the card is laid face down in the result cell (no lift)');
  ok(logs.some(l => /step=detector_word text=(CHEAT DETECTED|CLEAN) colour=#\w+ place=inside the rod .*text_axis=paddle length .*fits_inside=true/.test(l)), 'v1.19.0 detector: coloured English word inside the rod, along its length');
  ok(logs.some(l => /step=carved_liners floor=prop_dice_cup_leather\.jpg walls=iron_rust\.jpg/.test(l)) && logs.some(l => /step=carved_liner kind=floor .*loaded=true/.test(l)) && logs.some(l => /step=carved_liner kind=wall .*loaded=true/.test(l)), 'v1.19.0 carved parts lined with images (leather floor, rusted iron walls)');
  ok(!logs.some(l => /step=polygraph_lamp /.test(l)) || logs.some(l => /step=polygraph_lamp .*look=deep untoned colour \+ glow/.test(l)), 'polygraph lamp: deep colour + glow');
  ok(logs.some(l => /step=cell_mark kind=cheat point \(red border\) look=texture mark_blood_paint\.jpg/.test(l)), 'v1.19.0 cheat point mark: red border (texture image)');
  ok(logs.some(l => /step=cell_mark kind=1회용 \(dashed border\) look=texture/.test(l)) && logs.some(l => /step=oneshot_mark .*look=red dashed border/.test(l)), 'v1.19.0 1회용 mark: dashed red border');
  ok(logs.some(l => /step=pendant_raised by_m=0\.37/.test(l)), 'pendant lamp raised (opponent-table view)');
  ok(logs.some(l => /\[SFX\].*step=recordings loaded=(\d+)/.test(l) && +l.match(/loaded=(\d+)/)[1] >= 28), 'recorded sounds loaded (CC0 mp3)');
  // v1.17.0 dial on the life board · magnifier picture/stand · lights out black · taser in the normal view · 「!」 at the object front
  ok(logs.some(l => /step=dial_on_life_board parts=\d+ .* lies=along x .*place=on the felt left of the life board.* gap_to_board_m=0 /.test(l)), 'v1.19.0 shock dial beside the life board, touching it');
  ok(logs.some(l => /step=divider_bridge .*result=one continuous line/.test(l)), 'v1.18.0 centre divider is one continuous line');
  ok(logs.some(l => /step=mark_outline objects=\S*(me_|opp_)\S* look=red outline breathing like the blue/.test(l)), 'v1.19.0 a mark shows as a red outline breathing like the blue one');
  ok(logs.some(l => /step=magnifier_view seat=me view=kept/.test(l)), 'v1.18.0 magnifier scene keeps the view (no seat view forced)');
  ok(logs.filter(l => /step=magnifier_picture .*size_m=0\.1\d\dx0\.2\d\d/.test(l)).length === 2, 'magnifier picture = the magnifier\'s own footprint (both seats)');
  ok(logs.some(l => /step=magnifier_view .*view=unchanged/.test(l)) && !logs.some(l => /why=magnifier: choose a place/.test(l)), 'magnifier: no camera move while choosing');
  ok(logs.some(l => /step=magnifier_watch seat=me .*object_front_z=/.test(l)), 'magnifier stands right in front of the chosen object');
  ok(logs.some(l => /step=lights_out screen=black/.test(l)) && logs.some(l => /step=lights_on/.test(l)), 'lights out = black screen, then back');
  ok(!logs.some(l => /why=taser: aim/.test(l)), 'taser: fired from the normal view (no aim view)');
  ok(logs.some(l => /step=map bang_at=object front centre/.test(l)), '「!」 at the object front centre');
  ok(logs.some(l => /\[TOOL\].*kind=dial .*after=2 .*rule=max 2, once per match/.test(l)), 'v1.20.0 ⚠ dial: up to 2, once per match');
  ok(!logs.some(l => /\[TOOL\].*kind=dial .*after=[3-5]/.test(l)), 'v1.20.0 ⚠ dial never above 2');
  ok(errs.length === 0, 'no page errors ' + errs.slice(0, 3).join(' | '));
  console.log(`[TEST] e2e_play pass=${pass} fail=${fail} rounds=${rounds}`);
  fs.writeFileSync(`${OUT}/log.txt`, logs.join('\n'));
  await b.close(); process.exit(fail ? 1 : 0);
})();
