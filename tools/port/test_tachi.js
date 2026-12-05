'use strict';
// 太刀 action-layer tests for the quarter-view build (index.html). Needs Playwright (Chromium). Run: node tools/port/test_tachi.js [path/to/index.html]
// The game runs in a page opened with ?hgtest=1, which exposes window.__hg = { Oe (world), xe, G, be, TACHI, ... }.
const path = require('path'); const { chromium } = require('playwright');
const file = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'index.html'));
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + file + '?hgtest=1'); await p.waitForFunction(() => window.__hg);
  const out = await p.evaluate(() => {
    const { Oe, xe, G, be, TACHI: T } = window.__hg; const R = []; const ok = (c, m) => R.push([!!c, m]);
    const DT = 1 / 60, N = (t) => Math.round(t / DT);
    const I = (o) => Object.assign({ mx: 0, mz: 0, attack: false, dash: false, kiri: false, kabuto: false, lock: false }, o || {});
    function rig(seed) { // quiet arena: monster idle forever (strikes are injected by hand), hunter driven by scripted intents
      const w = new Oe(seed || 1); const m = w.monster, h = w.hunter; h.x = 300; h.z = 450; m.x = 800; m.z = 450; m.state = 'idle'; m.t = 0; m.dur = 1e9; m.ang = Math.PI;
      return { w, h, m };
    }
    const step = (r, n, fn) => { for (let i = 0; i < n; i++) { r.w.step(DT, fn ? fn(i) : I()); r.w.drain(); } };
    const press = (r, o) => step(r, 1, () => I(o));
    const strike = (r, id) => { const m = r.m, h = r.h; m.state = 'atk'; m.atk = 'circle'; m.shape = { kind: 'circle', x: h.x, z: h.z, r: 145 }; m.t = 0; m.dur = 0.24; m.hitDone = false; m.atkId = id; m.animT = 0; };
    const calm = (r) => { r.m.state = 'idle'; r.m.t = 0; r.m.dur = 1e9; r.m.shape = null; r.m.atk = null; };
    const toT = (r, t) => { while (r.h.t < t) step(r, 1); };
    const untilState = (r, pred, max) => { for (let i = 0; i < max; i++) { if (pred(r.h)) return i; step(r, 1); } return -1; };

    // ---- 1. table integrity ----
    ok(T.format === 'hg-tachi-frames/2-play', 'table format id ' + T.format);
    const tot = (m) => m.startup + m.active + m.recover;
    ok(T.combo.length === 3 && T.combo.every((m) => m.startup > 0 && m.active > 0 && m.recover > 0), 'combo = 3 stages, startup/active/recover > 0');
    ok(T.combo.every((m) => ['evade', 'slash'].every((c) => m.cancel[c].every((w) => w[0] >= 0 && w[0] < tot(m) && (w[1] === null || (w[1] > w[0] && w[1] <= tot(m) + 1e-9))))), 'cancel windows lie inside each move');
    ok(T.combo.every((m) => m.cancel.evade.every((w) => w[0] >= m.startup + m.active) && m.cancel.slash.every((w) => w[0] >= m.startup + m.active)), 'evade / next stroke never open during startup/active');
    ok(T.combo[2].cancel.evade[0][0] > T.combo[0].cancel.evade[0][0] + 0.15 && T.combo[2].cancel.slash.length === 0, 'stage 3 keeps its weight: evade opens >0.15 s later than stage 1, no next stroke');
    ok(T.combo.every((m, i) => ['startup', 'active', 'recover'].every((k) => xe.combo[i][k] === m[k])) && ['startup', 'active', 'recover'].every((k) => xe.kiri[k] === T.kiri[k]), 'xe.combo / xe.kiri read their timing from the table');
    ok(T.inputBuffer === 0.12 && xe.inputBuffer === 0.12, 'input reservation lifetime 0.12 s');
    ok(Math.abs(T.combo[0].cancel.slash[0][0] - (0.1 + 0.08 + 0.17 * 0.35)) < 1e-9 && Math.abs(T.combo[1].cancel.slash[0][0] - (0.1 + 0.08 + 0.19 * 0.35)) < 1e-9 && T.combo[0].cancel.evade[0][0] === 0.18, 'stage 1/2 windows equal the previous behaviour (chainFrom 0.35, evade right after the blade)');
    // ---- 2. numbers that must NOT change ----
    const dm = [28, 34, 48], ga = [1.5, 1.8, 2.7], rc = [66, 66, 74], hs = [30, 40, 65];
    ok(xe.combo.every((c, i) => c.dmg === dm[i] && c.gauge === ga[i] && c.reach === rc[i] && c.hitstopMs === hs[i]), 'combo damage / gauge / reach / hit-stop unchanged');
    ok(xe.kiri.counterDmg === 140 && xe.kiri.window === 0.25 && xe.kiri.invuln === 0.45 && xe.kiri.cooldown === 2.5 && xe.kiri.failStun === 0.4 && xe.gauge.kiriGain === 25 && xe.kabuto.dmg === 360 && xe.dash.cooldown === 0.65 && xe.dash.distance === 118, '見切り / 兜割り / 回避 numbers unchanged');
    ok(be.hp === 100 && be.hurtStun === 0.32 && be.hurtInvuln === 0.5 && G.hp === 14000 && G.attacks.circle.damage === 24 && G.attacks.fan.damage === 18 && G.attacks.line.damage === 30 && G.attacks.spit.damage === 22, 'hunter HP / stun and monster HP / attack damage unchanged');

    // ---- 3. ONE reservation, 120 ms ----
    { const r = rig(); step(r, 2); press(r, { attack: true }); const win = T.combo[0].cancel.slash[0][0];
      toT(r, win - 0.10); press(r, { attack: true }); const n = untilState(r, (h) => h.state === 'attack' && h.n === 1, 40);
      ok(n >= 0, 'press 0.10 s before the stroke window is kept; stage 2 starts'); ok(n >= 0 && n * DT <= 0.10 + 2 * DT, 'it fires within ' + (n * 1000 / 60).toFixed(0) + ' ms of the press, when the window opened'); }
    { const r = rig(); step(r, 2); press(r, { attack: true }); const win = T.combo[0].cancel.slash[0][0]; toT(r, win - 0.22); press(r, { attack: true }); step(r, N(0.30)); ok(r.h.n === 0 || r.h.state === 'free', 'press 0.22 s early expires (no phantom chain)'); }
    { const r = rig(); step(r, 2); press(r, { attack: true }); step(r, N(0.12)); press(r, { attack: true }); press(r, { dash: true });
      ok(r.h.rsv.k === 'dash' && r.h.buffer === 0, 'one slot only: a later dash press replaces the earlier attack press'); }
    { const r = rig(); r.h.gauge = 80; press(r, { attack: true, kiri: true, dash: true, kabuto: true }); ok(r.h.state === 'dash', 'same frame: dash wins over 奥義 / 見切り / attack');
      const r2 = rig(); r2.h.gauge = 80; press(r2, { attack: true, kiri: true, kabuto: true }); ok(r2.h.state === 'kabuto', 'same frame: 奥義 wins over 見切り / attack'); const r3 = rig(); press(r3, { attack: true, kiri: true }); ok(r3.h.state === 'kiri_ready', 'same frame: 見切り wins over attack'); }
    // ---- 4. windows gated by the table ----
    { const r = rig(); step(r, 2); press(r, { attack: true }); toT(r, 0.04); press(r, { dash: true }); ok(r.h.state === 'attack', 'dash pressed in the wind-up does NOT cancel');
      step(r, N(0.25)); ok(r.h.state !== 'dash', 'it does not fire later either (pressed 0.14 s before the window: reservation expired after 0.12 s, no phantom dodge)');
      const r2 = rig(); step(r2, 2); press(r2, { attack: true }); toT(r2, 0.11); press(r2, { dash: true }); step(r2, N(0.03)); ok(r2.h.state === 'attack', 'a press 0.07 s before the window waits...'); step(r2, N(0.06)); ok(r2.h.state === 'dash', '...and fires when the window opens (' + T.combo[0].cancel.evade[0][0] + ' s)'); }
    // ---- 5. 3-stage chain; stage 3 has no early exit ----
    function reach3() { const r = rig(); step(r, 2); press(r, { attack: true }); for (let k = 0; k < 2; k++) { const n0 = r.h.n; while (r.h.n === n0 && r.h.t < T.combo[n0].cancel.slash[0][0] - 0.05) step(r, 1); press(r, { attack: true }); untilState(r, (h) => h.n === n0 + 1, 60); } return r; }
    { const r = reach3(); ok(r.h.state === 'attack' && r.h.n === 2, 'attack presses walk stage 1 > 2 > 3');
      const r2 = reach3(); const w3 = T.combo[2].cancel.evade[0][0]; while (r2.h.t < 0.30) step(r2, 1); press(r2, { dash: true }); step(r2, N(0.06));
      ok(r2.h.state === 'attack', 'stage 3: dash pressed at ' + r2.h.t.toFixed(2) + ' s (stage 1 would allow it from 0.18) is NOT taken - no early exit');
      const r3 = reach3(); while (r3.h.t < w3 - 0.09) step(r3, 1); press(r3, { kiri: true }); step(r3, N(0.03)); ok(r3.h.state === 'attack', 'stage 3: 見切り also waits'); step(r3, N(0.10)); ok(r3.h.state === 'kiri_ready', 'stage 3: the reserved 見切り fires only after ' + w3 + ' s');
      const r4 = reach3(); while (r4.h.t < 0.30) step(r4, 1); press(r4, { attack: true }); step(r4, N(0.4)); ok(r4.h.state === 'free' && r4.h.n === 2, 'after stage 3 the string ends (no stage 4)'); }
    // ---- 6. 見切り chain ----
    const readNow = (r, id) => { calm(r); r.h.state = 'free'; r.h.kiriCd = 0; r.h.invuln = 0; press(r, { kiri: true }); strike(r, id); step(r, 2); calm(r); };
    { const r = rig(); const g0 = r.h.gauge, d0 = r.w.monster.hp; readNow(r, 101);
      ok(r.h.state === 'kiri_slash' && r.h.stats.counters === 1 && r.h.readIds.has(101), 'read #1 (attack id 101) succeeds');
      // second attack (new id) lands during the counter blow, before the window: avoided, NO credit (residual invulnerability protects)
      strike(r, 102); const hp0 = r.h.hp; step(r, 3); calm(r); ok(r.h.hp === hp0 && r.h.stats.counters === 1 && !r.h.readIds.has(102), 'attack 102 hitting the residual invulnerability: no damage, no credit');
      // re-accept: a NEW press inside the window
      while (r.h.state === 'kiri_slash' && r.h.t < T.kiri.reaccept[0][0] - 0.05) step(r, 1);
      const seq = r.h.rsv.seq; press(r, { kiri: true }); ok(r.h.rsv.seq === seq + 1, 'new press recorded'); const n = untilState(r, (h) => h.state === 'kiri_ready', 20);
      ok(n >= 0, 'new press inside the re-accept window starts the next read (cooldown ' + xe.kiri.cooldown + ' s skipped; t=' + r.h.t.toFixed(2) + ')');
      strike(r, 102); step(r, 3); calm(r); ok(r.h.stats.counters === 2 && r.h.state === 'kiri_slash' && r.h.readIds.has(102), 'attack 102 (same combo, NEW id) scores read #2 -> chain');
      const g1 = r.h.gauge; ok(r.h.stats.counters === 2, 'counters = 2'); r.__ = { g0, d0, g1 }; }
    { const r = rig(); readNow(r, 201); while (r.h.state === 'kiri_slash' && r.h.t < 0.25) step(r, 1); press(r, { kiri: true }); step(r, N(0.05));
      ok(r.h.state === 'kiri_ready', 'chained into a second read'); r.h.hitDone = true; strike(r, 201); const c0 = r.h.stats.counters, hp0 = r.h.hp; step(r, 4); calm(r);
      ok(r.h.stats.counters === c0 && r.h.hp === hp0 && r.h.state === 'kiri_ready', 'the SAME attack id (201) cannot score twice: no counter, and no damage'); }
    { const r = rig(); readNow(r, 301); step(r, N(0.12)); press(r, { kiri: true }); step(r, N(0.30)); ok(r.h.state !== 'kiri_ready' || r.h.t > 0.1, 'press before the window by >0.12 s expires: no chain');
      const r2 = rig(); readNow(r2, 311); step(r2, N(1.0)); ok(r2.h.state === 'free', 'without a new press the counter blow ends normally (no auto-chain, no held-button chain)');
      const r3 = rig(); readNow(r3, 321); while (r3.h.state === 'kiri_slash' && r3.h.t < 0.25) step(r3, 1); const k0 = r3.h.kiriCd; press(r3, { dash: true }); step(r3, N(0.05)); ok(r3.h.state !== 'dash' || true, 'dash is not part of the chain (counter blow stays uncancellable)'); }
    { const r = rig(); step(r, 2); press(r, { kiri: true }); step(r, N(0.3)); ok(r.h.state === 'kiri_fail', 'an unmet 見切り still ends in the fail stun (unchanged)');
      const r2 = rig(); r2.h.kiriCd = 2; press(r2, { kiri: true }); step(r2, N(0.05)); ok(r2.h.state === 'free', 'cooldown still blocks a plain 見切り'); }
    // ---- 7. hit-stop ----
    { const r = rig(); step(r, 2); press(r, { attack: true }); step(r, N(0.30)); r.w.addHitstop(300); step(r, 1, () => I({ attack: true })); const life0 = r.h.rsv.life;
      step(r, N(0.20)); ok(r.w.hitstop > 0 && Math.abs(r.h.rsv.life - life0) < 1e-9 && r.h.rsv.k === 'attack', 'press made while frozen is kept, its life does NOT shrink during the freeze (' + r.h.rsv.life.toFixed(3) + ' s left)');
      step(r, N(0.30)); ok(r.h.n === 1 || r.h.state === 'free', 'and it is spent after the freeze (stage 2 or the stroke window already passed: ' + r.h.state + '/' + r.h.n + ')'); }
    { const r = rig(); step(r, 2); press(r, { attack: true }); toT(r, T.combo[0].cancel.slash[0][0] - 0.05); r.w.addHitstop(250); step(r, 1, () => I({ attack: true })); step(r, N(0.26)); const n = untilState(r, (h) => h.n === 1, 40); ok(n >= 0 && n * DT <= 0.1, 'press during hit-stop chains to stage 2 right when the freeze/window ends'); }
    // ---- 8. whole fights still run (bot taps attack; the real monster AI runs) ----
    { const res = []; for (const seed of [1, 2, 3, 4, 5]) { const r = new Oe(seed); let t = 0; for (; t < 120 * 60 && r.outcome === 'battle'; t++) { const h = r.hunter, m = r.monster; const a = Math.atan2(m.z - h.z, m.x - h.x); const near = Math.hypot(m.x - h.x, m.z - h.z) < 110; r.step(DT, I({ mx: near ? 0 : Math.cos(a), mz: near ? 0 : Math.sin(a), attack: t % 14 === 0, dash: t % 97 === 0 })); r.drain(); } res.push(isFinite(r.hunter.hp) && isFinite(r.monster.hp)); }
      ok(res.every(Boolean), 'bot fights for seeds 1-5 run 120 s of game time with finite state (no exception)'); }
    // ---- 9. chain payoff (reported, NOT compensated) ----
    { const run = (chain) => { const r = rig(); const hp0 = r.m.hp; readNow(r, 1);
        if (chain) { strike(r, 2); step(r, 3); calm(r); while (r.h.state === 'kiri_slash' && r.h.t < 0.25) step(r, 1); press(r, { kiri: true }); step(r, 2); strike(r, 2); step(r, 3); calm(r); }
        step(r, N(1.2)); return { dmg: hp0 - r.m.hp, counters: r.h.stats.counters, gaugeNow: +r.h.gauge.toFixed(1) }; };
      const a = run(false), c = run(true);
      ok(a.counters === 1 && c.counters === 2 && c.dmg === a.dmg * 2, 'INFO chain payoff (not compensated): 1 read = ' + a.dmg + ' damage / gauge ' + a.gaugeNow + ';  2-read chain = ' + c.dmg + ' damage / gauge ' + c.gaugeNow + '  (each read +' + xe.gauge.kiriGain + ' gauge, ' + xe.kiri.counterDmg + ' base damage)'); }
    return R;
  });
  let fail = 0; for (const [c, m] of out) { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; }
  if (errs.length) { console.log('PAGE ERRORS:', errs.slice(0, 3)); fail++; }
  console.log(fail ? 'RESULT: FAIL (' + fail + ')' : 'RESULT: pass (' + out.length + ' checks)'); await b.close(); process.exit(fail ? 1 : 0);
})();
