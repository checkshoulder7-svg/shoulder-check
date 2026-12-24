/* Every sound is made on the spot with the Web Audio API, so the game works offline with no audio files. */
const Snd = (() => {
  let ctx = null, master, sfx, mus, noiseBuf, on = { sfx: true, music: true }, playing = false, timer = 0, step = 0, nextT = 0, level = 0, tempo = 108;
  /* iPhones report 'interrupted' after a call or a locked screen, so anything that isn't running gets started again */
  const wake = () => { if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {}); };
  const init = () => {
    if (ctx) return wake();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    build(ctx); wake();
  };
  const build = c => {
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 14; comp.ratio.value = 6; comp.attack.value = .002; comp.release.value = .16; const post = c.createGain(); post.gain.value = 1.26; comp.connect(post).connect(c.destination);
    master = c.createGain(); master.gain.value = 1.15; master.connect(comp);
    sfx = c.createGain(); sfx.gain.value = 1; sfx.connect(master);
    mus = c.createGain(); mus.gain.value = 0; mus.connect(master);
    noiseBuf = c.createBuffer(1, c.sampleRate * 1.5, c.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  const env = (g, t, a, peak, d, end = .0001) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(end, t + a + d); };
  const tone = (f, t, d, o = {}) => {
    const c = ctx, os = c.createOscillator(), g = c.createGain(); os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || d));
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg).connect(os.frequency); l.start(t); l.stop(t + d + .1); }
    env(g, t, o.a || .005, o.v || .2, d); let n = os;
    if (o.lp || o.bp) { const f2 = c.createBiquadFilter(); f2.type = o.bp ? 'bandpass' : 'lowpass'; f2.frequency.setValueAtTime(o.lp || o.bp, t); if (o.lpTo) f2.frequency.exponentialRampToValueAtTime(o.lpTo, t + d); f2.Q.value = o.q || .8; n.connect(f2); n = f2; }
    n.connect(g).connect(o.out || sfx); os.start(t); os.stop(t + d + (o.a || .005) + .05);
  };
  const hold = (f, t, d, o = {}) => { /* steady note with a clean start and stop, for horns */
    const c = ctx, os = c.createOscillator(), g = c.createGain(), v = o.v || .12; os.type = o.type || 'sawtooth'; os.frequency.setValueAtTime(f * (o.scoop || 1), t); os.frequency.exponentialRampToValueAtTime(f, t + .06);
    if (o.end) os.frequency.exponentialRampToValueAtTime(f * o.end, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .02); g.gain.setValueAtTime(v, t + d - .05); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.lp || 1800; lp.Q.value = o.q || 1; os.connect(lp).connect(g).connect(o.out || sfx); os.start(t); os.stop(t + d + .05);
  };
  const noise = (t, d, o = {}) => {
    const c = ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t); f.Q.value = o.q || 1;
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d); env(g, t, o.a || .003, o.v || .2, d); s.connect(f).connect(g).connect(o.out || sfx); s.start(t, Math.random()); s.stop(t + d + .1);
  };
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  const PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const honkOnce = (t, p = 1, v = .5) => { /* goose */
    [[330, 1], [660, .5], [990, .3]].forEach(([f, k]) => tone(f * p, t, .17, { type: 'sawtooth', to: f * p * .78, v: v * k * 2.4, bp: 820 * p, q: 1.6, a: .014, vib: [38, 14] }));
    tone(1240 * p, t, .12, { type: 'square', to: 950 * p, v: v * .16, lp: 2600, a: .01 }); noise(t, .08, { f: 1500, v: v * .7, q: 1.5 });
  };
  const HORN = {
    sick: t => { hold(310, t, .18, { v: .16, lp: 900 }); hold(290, t + .24, .5, { v: .16, lp: 800, end: .55 }); },
    polite: t => { hold(440, t, .12, { v: .1 }); hold(554, t, .12, { v: .1 }); hold(440, t + .18, .14, { v: .1 }); hold(554, t + .18, .14, { v: .1 }); },
    dad: t => [0, .16, .4].forEach((k, i) => { hold(370, t + k, i === 2 ? .34 : .11, { v: .12 }); hold(466, t + k, i === 2 ? .34 : .11, { v: .12 }); }),
    truck: t => { hold(311, t, .55, { v: .14, lp: 1500 }); hold(392, t, .55, { v: .14, lp: 1500 }); },
    moped: t => { hold(830, t, .1, { v: .13, type: 'square', lp: 2600 }); hold(830, t + .15, .1, { v: .13, type: 'square', lp: 2600 }); },
    bus: t => { hold(233, t, .7, { v: .15, lp: 1100 }); hold(294, t, .7, { v: .15, lp: 1100 }); },
    siren: t => { const o = { type: 'triangle', v: .3, a: .04 }; tone(560, t, .45, { ...o, to: 1180 }); tone(1180, t + .42, .5, { ...o, to: 560 }); },
    moto: t => { for (let i = 0; i < 12; i++) { tone(74 + i * 2, t + i * .055, .06, { to: 46, v: .6, type: 'sawtooth', lp: 500 }); noise(t + i * .055, .05, { f: 260 + i * 9, v: .8, q: 1.5, type: 'lowpass' }); } hold(520, t + .2, .3, { v: .09 }); },
    air: t => [185, 233, 277].forEach(f => hold(f, t, .85, { v: .13, lp: 1300, scoop: .9 })),
    train: t => { [277, 330, 415, 554].forEach(f => { hold(f, t, .5, { v: .09, lp: 1700, scoop: .94 }); hold(f, t + .62, .9, { v: .09, lp: 1700, scoop: .94, end: .97 }); }); },
    organ: t => [[60, 0], [64, .14], [67, .28], [72, .42], [67, .62], [72, .76]].forEach(([n, k]) => { tone(N(n), t + k, .2, { type: 'triangle', v: .2, a: .01 }); tone(N(n + 12), t + k, .2, { v: .08, a: .01 }); }),
    dixie: t => [[72, 0], [76, .12], [79, .24], [76, .36], [81, .48], [79, .66]].forEach(([n, k]) => hold(N(n), t + k, k > .6 ? .4 : .1, { v: .1, type: 'square', lp: 2200 })),
    bison: t => { hold(92, t, .9, { v: .34, lp: 420, q: 4, scoop: .7, end: .72 }); noise(t, .8, { f: 200, v: .3, q: 1, a: .1 }); },
    bell: t => [[79, 0], [84, .16], [79, .32], [84, .48]].forEach(([n, k]) => { tone(N(n + 12), t + k, .5, { v: .16, a: .002 }); tone(N(n + 24), t + k, .22, { v: .06, a: .002 }); }),
    viking: t => { hold(147, t, .4, { v: .2, lp: 760, scoop: .8 }); hold(196, t + .42, 1, { v: .22, lp: 860, scoop: .75, end: .9 }); hold(98, t + .42, 1, { v: .14, lp: 420 }); },
    buzz: t => { for (let i = 0; i < 16; i++) tone(130 + 60 * Math.sin(i / 15 * Math.PI), t + i * .05, .06, { v: .42, type: 'sawtooth', lp: 900 }); },
    prop: t => { for (let i = 0; i < 20; i++) { const g = t + i * (.085 - i * .002); tone(92 + i * 2, g, .05, { to: 70, v: .42, type: 'sawtooth', lp: 480 }); noise(g, .035, { f: 340, v: .5, q: 1, type: 'lowpass' }); } },
    ufo: t => tone(520, t, 1.3, { v: .2, to: 1240, vib: [7, 60], a: .12 }),
  };
  const api = {
    init, on,
    set(k, v) { on[k] = v; if (k === 'music') { v ? api.music(true) : api.music(false); } },
    play(name, ...a) { if (!ctx || !on.sfx || ctx.state === 'closed') return; try { S[name](ctx.currentTime + .01, ...a); } catch (e) { /* a missed sound never stops the game */ } },
    horn(k) { if (!ctx || !on.sfx) return; try { (HORN[k] || HORN.polite)(ctx.currentTime + .01); } catch (e) {} },
    music(go) {
      if (!ctx) return; const t = ctx.currentTime; mus.gain.cancelScheduledValues(t); mus.gain.setTargetAtTime(go && on.music ? .3 : 0, t, .25);
      if (go && on.music && !playing) { playing = true; step = 0; nextT = t + .1; timer = setInterval(tick, 60); }
      if (!go && playing) { playing = false; clearInterval(timer); }
    },
    intensity(n) { level = n; }, setTempo(b) { tempo = b; },
    suspend() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }, resume() { wake(); },
    /* used only by the build check: renders a sound or the music loop to samples */
    async render(kind, sec, ...a) { const live = [ctx, master, sfx, mus, noiseBuf]; const oc = new OfflineAudioContext(1, 44100 * sec, 44100); ctx = oc; build(oc); if (kind === 'music') { mus.gain.value = .3; step = 0; nextT = .05; level = a[0] || 0; while (nextT < sec) note(); } else if (kind === 'horn') HORN[a[0]](.02); else S[kind](.02, ...a); if (kind === 'music' && a[1]) (S[a[1]] || HORN[a[1]])(2.2, a[2]); const b = await oc.startRendering(); [ctx, master, sfx, mus, noiseBuf] = live; return b.getChannelData(0); },
  };
  const S = {
    tap: t => { tone(520, t, .08, { to: 300, v: .4, type: 'triangle' }); noise(t, .02, { f: 3200, v: .2 }); },
    back: t => tone(380, t, .09, { to: 240, v: .38, type: 'triangle' }),
    pick: t => { tone(700, t, .07, { to: 940, v: .38, type: 'triangle' }); },
    right: (t, n = 0) => { const b = 72 + PENT[Math.min(n, 10)]; [[b, 0, .26], [b + 4, .07, .22], [b + 7, .14, .3]].forEach(([k, d, v]) => { tone(N(k), t + d, .3, { v, type: 'triangle', a: .004 }); tone(N(k + 12), t + d, .22, { v: v * .35 }); }); noise(t, .05, { f: 6000, v: .05 }); },
    wrong: t => { tone(170, t, .24, { to: 74, v: .5, type: 'triangle' }); noise(t, .1, { f: 500, v: .3, q: .8 }); honkOnce(t + .16, .95, .5); },
    honk: (t, n = 2) => { for (let i = 0; i < n; i++) honkOnce(t + i * .24, 1 + (i % 2) * .08, .55); },
    skid: t => { noise(t, .38, { f: 2100, to: 1500, v: .9, q: 7, a: .03 }); noise(t + .02, .34, { f: 1350, to: 1000, v: .7, q: 7, a: .03 }); },
    rev: t => { tone(68, t, .55, { to: 165, type: 'sawtooth', v: .2, lp: 420, lpTo: 900, a: .05 }); tone(136, t, .5, { to: 330, type: 'square', v: .06, lp: 700, a: .05 }); },
    boost: t => { noise(t, .3, { f: 700, to: 2600, v: .3, q: 1.2, a: .06 }); tone(90, t, .32, { to: 200, type: 'sawtooth', v: .26, lp: 700, a: .03 }); },
    coin: (t, i = 0) => { const f = 1245 * Math.pow(2, (i % 6) / 24); tone(f, t, .05, { v: .17, type: 'square', lp: 5000 }); tone(f * 1.335, t + .045, .18, { v: .17, type: 'square', lp: 5000 }); },
    count: (t, i = 0) => tone(600 + i * 12, t, .035, { v: .15, type: 'square', lp: 3000 }),
    slam: (t, i = 0) => { tone(150, t, .22, { to: 46, v: .6 }); noise(t, .09, { f: 1800, v: .3, q: .6 }); [0, 4, 7].forEach(k => tone(N(67 + i * 5 + k), t + .02, .4, { v: .12, type: 'triangle' })); },
    whoosh: t => noise(t, .28, { f: 500, to: 3200, v: .6, q: 1, a: .09 }),
    combo: (t, n = 3) => { const r = 60 + Math.min(12, n); [0, 4, 7, 12].forEach((k, i) => tone(N(r + 12 + k), t + i * .045, .22, { v: .16, type: 'square', lp: 3400 })); },
    lost: t => [67, 63, 60].forEach((n, i) => tone(N(n), t + i * .12, .24, { v: .2, type: 'triangle' })),
    tick: (t, hi) => tone(hi ? 1500 : 1000, t, .045, { v: .2, type: 'square', lp: 4000 }),
    relay: (t, k) => { noise(t, .025, { f: k ? 3000 : 2100, v: 1.5, q: 3 }); tone(k ? 900 : 640, t, .02, { v: .14, type: 'triangle' }); },
    rattle: t => { for (let i = 0; i < 5; i++) { noise(t + i * .045, .035, { f: 3800 + Math.random() * 2500, v: .2, q: 5 }); tone(1600 + Math.random() * 1200, t + i * .045, .04, { v: .05, type: 'square' }); } tone(120, t, .1, { to: 80, v: .3 }); },
    latch: t => { noise(t, .03, { f: 2600, v: 1, q: 2.5 }); noise(t + .09, .04, { f: 1900, v: 1, q: 2.5 }); },
    open: (t, r = 0) => { noise(t, .5, { f: 400, to: 5200, v: .22, q: .8, a: .2 }); const ch = [[60, 64, 67, 72], [62, 66, 69, 74], [64, 68, 71, 76, 80], [60, 64, 67, 72, 76, 79, 84]][r]; ch.forEach((n, i) => { tone(N(n + 12), t + .18 + i * .06, 1 + r * .3, { v: .15, type: 'triangle', a: .006 }); tone(N(n + 24), t + .18 + i * .06, .6, { v: .05 }); }); tone(60, t + .16, .5, { to: 40, v: .5 }); },
    item: (t, r = 0) => { tone(N(76 + r * 3), t, .12, { v: .16, type: 'square', lp: 3600 }); tone(N(83 + r * 3), t + .07, .28, { v: .16, type: 'square', lp: 3600 }); },
    fanfare: t => [[67, 0, .1], [67, .11, .1], [67, .22, .1], [72, .33, .26], [70, .6, .12], [72, .73, .6]].forEach(([n, k, d]) => { [0, 4, 7].forEach(j => hold(N(n + j), t + k, d, { v: .075, lp: 2400 })); }),
    fail: t => [[64, 0], [63, .2], [62, .4], [61, .6]].forEach(([n, k], i) => hold(N(n - 12), t + k, i === 3 ? .7 : .17, { v: .13, lp: 900 + i * 60, end: i === 3 ? .92 : 1 })),
    bump: t => { tone(110, t, .16, { to: 50, v: .6 }); noise(t, .06, { f: 700, v: .35 }); },
    crash: t => { noise(t, .5, { f: 900, to: 250, v: .7, q: .5 }); tone(90, t, .3, { to: 36, v: .7 }); noise(t + .08, .3, { f: 4200, v: .2, q: 3 }); },
    flat: t => { noise(t, .5, { f: 1600, to: 400, v: .7, q: 1.5 }); tone(200, t, .12, { to: 90, v: .6 }); },
    buy: t => { [0, .06, .12].forEach((k, i) => S.coin(t + k, i)); S.latch(t + .24); },
    clunk: t => { noise(t, .04, { f: 900, v: .35, q: 2 }); tone(140, t, .07, { to: 90, v: .3 }); },
  };
  /* music: 8 bars, a rolling two-step with a plucked lead. level adds parts as your streak grows */
  const CH = [[48, 52, 55], [43, 50, 55], [45, 52, 57], [41, 48, 53], [48, 52, 55], [43, 50, 55], [41, 48, 53], [43, 50, 55]];
  const LEAD = [[0, 76], [3, 79], [4, 81], [6, 79], [8, 76], [10, 74], [12, 72], null, [0, 74], [3, 76], [4, 74], [6, 71], [8, 74], [12, 79], null, [0, 76], [2, 77], [4, 76], [6, 72], [8, 69], [10, 72], [12, 76], null, [0, 77], [3, 76], [6, 74], [8, 72], [10, 69], [12, 72], null,
    [0, 76], [3, 79], [4, 84], [6, 81], [8, 79], [10, 76], [12, 79], null, [0, 74], [2, 76], [4, 79], [6, 76], [8, 74], [12, 71], null, [0, 72], [3, 74], [4, 77], [6, 76], [8, 74], [10, 72], [12, 69], null, [0, 71], [4, 74], [8, 79], [10, 77], [12, 74], null];
  const BARS = []; { let b = []; LEAD.forEach(x => { if (x) b.push(x); else { BARS.push(b); b = []; } }); }
  const pluck = (f, t, v, d = .28) => { tone(f, t, d, { type: 'triangle', v, a: .003, lp: 2600, out: mus }); tone(f * 2, t, d * .45, { v: v * .28, a: .002, out: mus }); };
  const note = () => {
    const s = step % 16, bar = Math.floor(step / 16) % 8, ch = CH[bar], t = nextT, sw = s % 2 ? .012 : 0;
    if (s === 0 || s === 8) tone(N(ch[s ? 1 : 0] - (s ? 12 : 0)), t, .3, { type: 'triangle', v: .5, a: .006, lp: 700, out: mus });
    if (s === 6 && bar % 2) tone(N(ch[0]), t, .14, { type: 'triangle', v: .34, lp: 700, out: mus });
    if (s % 8 === 4) ch.forEach((n, i) => pluck(N(n + 12), t + i * .012, .11, .16));
    if (s % 4 === 2) pluck(N(ch[(s >> 2) % 3] + 24), t, .075, .14);
    if (s === 0 || s === 8) tone(120, t, .12, { to: 48, v: .42, out: mus });
    if (s === 4 || s === 12) noise(t, .07, { f: 1900, v: .13, q: .7, out: mus });
    if (s % 2 === 0) noise(t + sw, .025, { f: 7800, v: level > 0 ? .06 : .032, q: 1, type: 'highpass', out: mus });
    if (level > 1 && s % 2) noise(t + sw, .018, { f: 9000, v: .035, q: 1, type: 'highpass', out: mus });
    const loop = Math.floor(step / 128) % 2;
    if (loop || level > 0) { const l = BARS[bar].find(x => x[0] === s); if (l) pluck(N(l[1]), t, .2, .3); }
    nextT += 60 / tempo / 4; step++;
  };
  const tick = () => { if (!ctx || ctx.state !== 'running') return; if (nextT < ctx.currentTime - .3) nextT = ctx.currentTime + .05; while (nextT < ctx.currentTime + .22) note(); };
  return api;
})();
