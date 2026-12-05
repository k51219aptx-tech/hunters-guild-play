'use strict';
// Roar integration checks for the quarter-view build. Needs Playwright + ffmpeg. Run: node tools/port/test_roar.js [path/to/index.html]
const fs = require('fs'), path = require('path'), cp = require('child_process'); const { chromium } = require('playwright');
const root = path.join(__dirname, '..', '..'), file = path.resolve(process.argv[2] || path.join(root, 'index.html')), mp3 = path.join(root, 'assets', 'wyvern_roar_cham_v1.mp3');
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + file + '?hgtest=1'); await p.waitForFunction(() => window.__hg);
  const r = await p.evaluate(async () => {
    const { ke, Oe, G, ROAR_SAMPLE_B64 } = window.__hg; const o = {};
    o.b64len = ROAR_SAMPLE_B64.length; o.b64 = ROAR_SAMPLE_B64;
    const a = new ke(); a.init(); await new Promise((res) => setTimeout(res, 600)); o.decoded = !!a.roarBuf; o.dur = a.roarBuf ? a.roarBuf.duration : 0;
    o.volume = a.volume; o.masterGain = a.master.gain.value;
    // spy: which nodes does play('roar') create, with what gain, connected where
    const ctx = a.ctx, made = { src: [], gain: [] }; const cs = ctx.createBufferSource.bind(ctx), cg = ctx.createGain.bind(ctx), co = ctx.createOscillator.bind(ctx); let osc = 0;
    ctx.createBufferSource = () => { const n = cs(); made.src.push(n); return n; }; ctx.createGain = () => { const n = cg(); made.gain.push(n); return n; }; ctx.createOscillator = () => { osc++; return co(); };
    a.play('roar'); o.srcUsed = made.src.some((s) => s.buffer === a.roarBuf); o.levelGain = made.gain[0] ? made.gain[0].gain.value : null; o.masterRestored = a.master.gain.value === o.masterGain; o.synthOsc = osc;
    // enrage uses the same sample: the world emits roar+enrage together; the game maps `roar` to play('roar') and `enrage` only switches the music
    const w = new Oe(1); w.monster.enragePending = true; w.monster.state = 'idle'; w.monster.t = 0; w.monster.dur = 0.1; w.step(1 / 60); const ev = w.drain().map((e) => e.t); o.events = ev;
    o.roarDur = G.enrage.roar;
    // fallback: without a decoded buffer the original synth is used (never silent)
    const keep = a.roarBuf; a.roarBuf = null; made.src.length = 0; osc = 0; a.play('roar'); o.fallbackSynth = osc > 0 && !made.src.some((s) => s.buffer === keep); a.roarBuf = keep;
    return o;
  });
  ok(errs.length === 0, 'no page errors');
  const buf = fs.readFileSync(mp3);
  ok(Buffer.from(r.b64, 'base64').equals(buf), 'build embeds the MP3 byte-for-byte (' + buf.length + ' bytes, base64 ' + r.b64len + ' chars) - single file, no external request');
  ok(!/wyvern_roar_cham_v1\.mp3/.test(fs.readFileSync(file, 'utf8').replace(/ROAR_SAMPLE_B64=`[^`]*`/, '')), 'index.html has no reference to the external mp3 file');
  ok(r.decoded && Math.abs(r.dur - 1.30) < 0.06, 'decoded in the browser, length ' + r.dur.toFixed(3) + ' s (expected ~1.30; container may add encoder padding)');
  const raw = cp.execFileSync('ffmpeg', ['-v', 'error', '-i', mp3, '-ac', '1', '-ar', '44100', '-f', 'f32le', '-'], { maxBuffer: 1 << 26 }); const x = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2); let last = 0, pk = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); pk = Math.max(pk, v); if (v > 0.003) last = i / 44100; }
  const earliest = r.roarDur + 0.35; ok(Math.abs(earliest - 1.45) < 1e-9, 'earliest next telegraph after a roar = ' + earliest.toFixed(2) + ' s (roar state ' + r.roarDur + ' + idle 0.35)');
  ok(last < earliest - 0.1, 'audible content ends at ' + last.toFixed(2) + ' s, >= 0.1 s before the earliest next telegraph');
  ok(pk > 0.1 && pk < 1.0, 'peak ' + pk.toFixed(3) + ' (audible, not clipped)');
  ok(r.srcUsed, "play('roar') plays the decoded sample"); ok(r.levelGain === 1, 'played at unity gain (roar has no LEVEL entry): ' + r.levelGain); ok(r.volume === 0.8 && r.masterGain === Math.fround(0.8) && r.masterRestored, 'volume setting untouched (volume ' + r.volume + ', master ' + r.masterGain + ')');
  ok(r.events.includes('roar') && r.events.includes('enrage'), 'enrage start emits roar + enrage together (' + r.events.join(',') + '): one sample serves both');
  ok(r.fallbackSynth, 'without a decoded buffer the original synth roar plays (never silent)');
  console.log(fail ? 'RESULT: FAIL (' + fail + ')' : 'RESULT: pass'); await b.close(); process.exit(fail ? 1 : 0);
})();
