// VERSION: v1.16.0 — 2026-12-07 — result pits closed by their lids in dice mode
// v1.15.0 — 2026-12-07 — game-flow camera: clicks and the cup hover aim again until the view settles
// v1.12.0 — 2026-12-07 — result zoom on the dice
//  v1.7.0 — 2026-12-06 — same 404 rule as e2e_play (pending ChatGPT images only)
// v1.5.0 — 2026-12-06 — cheat wait 20 → 45 s: the hand now picks the object up and puts it back before the peek (≈3 s at 60 fps,
//   7 s in headless at 4 fps)
// v1.4.0 — 2026-12-06 — waits for the 합선기 hand scene before rolling; automatic view off (stable click positions)
// v1.0.0 — 2026-12-06 — browser play test for 블라인드 다이스 in the 3D room (Playwright)
// Run: node tests/e2e_dice.cjs <out dir>
// Checks: dice mode on, racks stay down, my cup click rolls (dice hidden under the cup), left display blank before the result and
//   showing the dice during it, cheat peek shows dice, 합선기 fake choice + lights-out staging, match ends, no page errors.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = process.argv[2] || '/tmp/e2e_dice';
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
  await p.addInitScript(() => { try { localStorage.setItem('gm_quality', 'low'); localStorage.setItem('gm_filter', '0'); localStorage.removeItem('gm_mode'); localStorage.setItem('gm_autocam', '0'); } catch (_) {} });
  await p.goto('http://gm.test/index.html'); await p.waitForFunction(() => window.__gm?.ready, null, { timeout: 120000 });
  ok(await p.evaluate(() => __gm.game.mode === 'dice' && __gm.game.match.mode === 'dice'), 'dice mode is the default');
  ok((await p.textContent('#b-mode')).includes('블라인드 다이스'), 'mode button shows 블라인드 다이스');
  // a match where I go first, AI allowed to cheat
  await p.evaluate(() => { for (let s = 1; s < 200; s++) { __gm.game.newMatch(s); if (__gm.game.match.first === 0) break; } __gm.game.match.brains[1].allow.cheat = true; });
  const idle = async (pred, ms = 60000) => { try { await p.waitForFunction(pred, null, { timeout: ms, polling: 100 }); } catch (e) {
    const st = await p.evaluate(() => { const g = __gm.game, m = g.match; return { dbg: g.debug, phase: m.phase, actor: m.actor(), ask: m.ask, first: m.first, round: m.round_index }; });
    fs.writeFileSync(`${OUT}/log.txt`, logs.join('\n')); console.log('STALL', JSON.stringify(st)); throw e; } };
  const at = (expr) => p.evaluate((expr) => { const g = __gm.game, o = eval(expr); const v = new o.position.constructor(); o.getWorldPosition(v); v.project(__gm.cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }, expr);
  // v1.15.0 the game-flow camera moves between views: aim again until the target stops moving (same as e2e_play)
  const click = async (expr) => { let c = await at(expr); for (let i = 0; i < 4; i++) { await p.mouse.move(c.x, c.y); await p.waitForTimeout(i ? 250 : 80); const c2 = await at(expr); const moved = Math.hypot(c2.x - c.x, c2.y - c.y); c = c2; if (moved < 3) break; }
    // v1.21.0 the bottom bar can cover the lower part of a card at the table edge: aim at its visible part (a click on the bar's
    //   화질 button reloads the page)
    const free_ = await p.evaluate(({ x, y }) => { const cv = __gm.renderer.domElement; for (let d = 0; d <= 160; d += 8) if (document.elementFromPoint(x, y - d) === cv) return d; return 0; }, c);
    if (free_) c = { x: c.x, y: c.y - free_ - 4 };
    await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(120); return c; };
  const myCup = `g.cups[0].cup.children[0]`, item = (prop) => `g.items.find(i => i.seat === 0 && i.prop === '${prop}').meshes[0]`, cell = (seat, spot) => `g.cells.find(c => c.seat === ${seat} && c.spot === ${spot}).hit`;
  // v1.21.0 every game choice is a button on the LED board: aim at it (the seat view follows the mouse), click, check the log
  const ledClick = async (id) => { let c = null;
    for (let i = 0; i < 30 && !(c = await p.evaluate((id) => __gm.game.ledButton(id), id)); i++) await p.waitForTimeout(100);
    if (!c) { console.log('LED button missing: ' + id); return false; }
    for (let i = 0; i < 4; i++) { await p.mouse.move(c.x, c.y); await p.waitForTimeout(i ? 250 : 80); const c2 = await p.evaluate((id) => __gm.game.ledButton(id), id); if (!c2) break; const mv = Math.hypot(c2.x - c.x, c2.y - c.y); c = c2; if (mv < 3) break; }
    if (!c.on) return false;
    const n = logs.length; await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(150);
    return logs.slice(n).some(l => new RegExp(`action=led_button button=${id} via=board`).test(l)); };
  const myTurn = () => idle(() => { const g = __gm.game, m = g.match; return !g.busy && (m.is_over() || (m.actor() === 0 && m.picked[0] === -1) || (m.judgeOpen[0])); }, 150000);   // v1.5.0 the opponent picks things up by hand now (≈3 s each at 60 fps, far longer headless)
  await myTurn();
  ok(await p.evaluate(() => __gm.game.racks.every(r => !r.g.visible) && __gm.game.cups.every(c => c.holder.visible)), 'cards stay down, cups on the result spots');
  ok(await p.evaluate(() => __gm.game.racks.every(r => !r.pit || (r.pit.lid && r.pit.lid.visible))), 'v1.16.0 dice: the carved result pits are closed by their felt lids (cups stand on them)');
  // tooltip on my cup
  await p.waitForTimeout(2500); let c0 = await at(myCup); for (let i = 0; i < 4; i++) { await p.mouse.move(c0.x, c0.y); await p.waitForTimeout(300); const c1 = await at(myCup); if (Math.hypot(c1.x - c0.x, c1.y - c0.y) < 3) break; c0 = c1; } await p.waitForTimeout(400);
  ok((await p.textContent('#tip b')) === '내 주사위 통', 'tooltip on my cup');
  // Select any eye in the table picker before rolling.
  const choicesVisible = () => __gm.scene.getObjectByName('player_dice_choices')?.visible;
  const die = eye => `__gm.scene.getObjectByName('choice_die_${eye}')`;
  await click(item('short_circuiter'));
  await idle(choicesVisible);
  ok(await p.evaluate(() => __gm.scene.getObjectByName('player_dice_choices').children.length === 6), 'six dice in the card slot');
  await click(die(4));
  ok(await p.evaluate(() => __gm.game.match.swap_to === 4), 'the chosen eye 4 is set');
  await idle(() => !__gm.game.busy, 30000);
  await click(myCup);
  ok(await p.evaluate(() => __gm.game.match.picked[0] && __gm.game.match.picked[0].dice), 'my cup click rolled');
  ok(await p.evaluate(() => __gm.game.debug.disp === 'blank'), 'left display blank before the result');
  await idle(() => { const g = __gm.game; return !g.busy && (g.match.round_index >= 1 || g.match.is_over() || (g.match.judgeOpen[0])); });
  ok(logs.some(l => /step=swap_staging mode=dice/.test(l)), 'swap staged (lights out, real dice back)');
  ok(logs.some(l => /step=dice_reveal .*display=on/.test(l)), 'left display showed the dice at the result');
  await p.screenshot({ path: `${OUT}/01_reveal.png` });
  // play on: as second → cheat (peek dice) ; after losing → pass
  let cheated = false, rounds = 0;
  for (let guard = 0; guard < 60; guard++) {
    await myTurn();
    const st = await p.evaluate(() => { const m = __gm.game.match; return { over: m.is_over(), ask: m.judgeOpen[0], second: m.second === 0, point: m.point[0], blocked: m.blocked, found: m.point_found[0] }; });
    if (process.env.E2E_DEBUG) console.log('LOOP', guard, JSON.stringify(st), '|', logs.filter(l => /\[GAME\]|led_button/.test(l)).slice(-3).map(l => l.slice(26, 150)).join(' || '));   // v1.21.0 debug: where a stuck loop sits
    if (st.over) break;
    if (st.ask) { if (!(await ledClick('pass'))) await p.evaluate(() => __gm.game.ledPress('pass', 'test_fallback')); await p.waitForTimeout(300); continue; }
    if (st.second && !cheated && !st.blocked && !st.found) {
      await click(cell(0, st.point)); await idle(() => !__gm.game.busy, 45000);   // v1.5.0 the hand picks the object up and puts it back first (slow headless frames)
      await idle(choicesVisible);
      ok(await p.evaluate(() => {
        const g = __gm.game;
        return g.match.cheated && g.ledUi.peekEye === g.match.picked[1]?.dice[0];
      }), 'cheat shows the opponent die face on the main board');
      await p.screenshot({ path: `${OUT}/02_peek.png` }); cheated = true;
    }
    if (await p.evaluate(choicesVisible)) {
      await click(die(5));
      ok(await p.evaluate(() => __gm.game.match.picked[0] === -1), 'selecting an eye leaves the cup unrolled');
      await click(myCup);
      ok(await p.evaluate(() => __gm.game.match.picked[0]?.dice[0] === 5), 'rolling the cup uses the selected eye');
    }
    else await click(myCup);
    rounds++;
    if (rounds === 2) { await idle(() => { const g = __gm.game; return g.debug.disp === 'dice'; }, 60000).catch(() => {}); await p.screenshot({ path: `${OUT}/03_result.png` }); }
  }
  await idle(() => __gm.game.match.is_over() && !__gm.game.busy, 120000);
  ok(!(await p.isHidden('#match-over')), 'match ended with result overlay');
  ok(cheated, 'cheated at least once');
  { const pend = logs.filter(l => /pending_chatgpt=/.test(l)).map(l => (l.match(/pending_chatgpt=(\S+)/) || [])[1] || '').join(','); const bad = nf.filter(u => !(/^\/assets\/textures\/[\w-]+\.jpg$/.test(u) && pend.includes(u.split('/').pop().replace('.jpg', '')))); ok(bad.length === 0, `404 only for images pending ChatGPT (${nf.length} pending 404s) ${bad.slice(0, 3).join(' ')}`); }
  ok(logs.some(l => /step=result_zoom what=dice at=/.test(l)) && logs.some(l => /step=result_zoom what=dice view=back/.test(l)), 'v1.12.0 result: view zooms on the dice, then back');
  ok(errs.length === 0, 'no page errors ' + errs.slice(0, 3).join(' | '));
  fs.writeFileSync(`${OUT}/log.txt`, logs.join('\n'));
  console.log(`[TEST] e2e_dice pass=${pass} fail=${fail} rounds=${rounds}`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
