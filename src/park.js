/* Parking, seen from above, in metres. The curb is x = 0 and the street runs up the screen.
   Two lots share one engine: a parallel space like the one on MPI's road test, and angle stalls from the Driver's Handbook, chapter 8.
   Each has two halves: getting in, then getting out. */
const CAR = { wb: 2.55, ro: .85, fo: .85, hw: .86, max: 35 * Math.PI / 180 }; /* a compact car, 4.25 m x 1.72 m */
const carPts = p => { const s = Math.sin(p.a), c = Math.cos(p.a), at = (r, f) => [p.x + r * c + f * s, p.y - r * s + f * c]; return { fl: at(-CAR.hw, CAR.wb + CAR.fo), fr: at(CAR.hw, CAR.wb + CAR.fo), rr: at(CAR.hw, -CAR.ro), rl: at(-CAR.hw, -CAR.ro), wf: at(CAR.hw, CAR.wb), wr: at(CAR.hw, 0), at }; };
/* x, y is the middle of the back axle; a is the heading, 0 = up the street */
const parkStep = (p, dt) => { p.x += p.v * Math.sin(p.a) * dt; p.y += p.v * Math.cos(p.a) * dt; p.a += p.v / CAR.wb * Math.tan(p.st) * dt; };
const inCar = (p, x, y, m = 0) => { const dx = x - p.x, dy = y - p.y, s = Math.sin(p.a), c = Math.cos(p.a), r = dx * c - dy * s, f = dx * s + dy * c; return Math.abs(r) <= CAR.hw + m && f >= -CAR.ro - m && f <= CAR.wb + CAR.fo + m; };
const edges = p => { const q = carPts(p), L = []; [['fl', 'fr'], ['fr', 'rr'], ['rr', 'rl'], ['rl', 'fl']].forEach(([a, b]) => { for (let i = 0; i < 10; i++) L.push([q[a][0] + (q[b][0] - q[a][0]) * i / 10, q[a][1] + (q[b][1] - q[a][1]) * i / 10]); }); return L; };
const curbHit = p => { const q = carPts(p), m = Math.max(q.wf[0], q.wr[0], q.at(-CAR.hw, CAR.wb)[0]); return m > .13 ? 'over' : m > 0 ? 'touch' : ''; };

/* --- the parallel space: 1.85 m x 7.5 m, from y = 0 to 7.5 --- */
const parkSim = () => ({ x: -3.71, y: 8, a: 0, st: 0, v: 0 });
const POLES = [[-1.85, 7.5], [-.08, 7.5], [-1.85, 0], [-.08, 0]];
const parkHit = p => { for (const [x, y] of POLES) if (inCar(p, x, y, .05)) return 'pole'; for (const [x, y] of edges(p)) if (x > -1.85 && x < .3 && (y > 7.56 && y < 12 || y < -.06 && y > -4.5)) return 'through'; return curbHit(p); };
const parkGrade = p => { const q = carPts(p), f = -q.fr[0], r = -q.rr[0], ys = [q.fl[1], q.fr[1], q.rl[1], q.rr[1]], inside = Math.min(...ys) > 0 && Math.max(...ys) < 7.5; return { f, r, inside, ok: inside && f <= .46 && r <= .46 }; };

/* --- the angle stalls: 45 degrees, 2.7 m wide, 4.3 m deep from the curb. Yours meets the curb from y = 0 to 3.82 --- */
const STALL = { w: 2.7, d: 4.3, step: 2.7 * Math.SQRT2, a: Math.PI / 4 }, LANEX = -6.62, MIDX = -9.3;
/* where a point is in your stall: t across it from the middle (right is +), u along it (0 at the curb, minus toward the street) */
const inStall = ([x, y]) => { const dy = y - STALL.step / 2; return { t: (x - dy) * Math.SQRT1_2, u: (x + dy) * Math.SQRT1_2 }; };
const NEAR = [[1, '#5aa6ee', '#2f6fae', 4.5, 1.8], [-1, '#c9d2ea', '#8f9abb', 4.9, 1.9], [2, '#86dba0', '#3f9a68', 4.4, 1.78], [-2, '#ffbf69', '#c98420', 4.5, 1.8]].map(([i, col, dk, L, W]) => ({ t: -i * STALL.w, u: i * STALL.w - .25 - L / 2, L, W, col, dk })); /* parked beside you, in the same t and u */
const angleSim = () => ({ x: LANEX, y: -9.9, a: 0, st: 0, v: 0 });
const angleHit = p => {
  for (const b of NEAR) { for (const e of edges(p)) { const s = inStall(e); if (Math.abs(s.t - b.t) < b.W / 2 && Math.abs(s.u - b.u) < b.L / 2) return 'car'; } for (const i of [-1, 1]) for (const j of [-1, 0, 1]) { const t = b.t + i * b.W / 2, u = b.u + j * b.L / 2; if (inCar(p, (t + u) * Math.SQRT1_2, STALL.step / 2 + (u - t) * Math.SQRT1_2)) return 'car'; } }
  const q = carPts(p); if (Math.min(q.fl[0], q.rl[0], q.fr[0], q.rr[0]) < MIDX) return 'mid'; if (p.y > 5 || p.y < -14) return 'gone'; return curbHit(p);
};
const angleGrade = p => { const q = carPts(p), s = ['fl', 'rl', 'fr', 'rr'].map(k => inStall(q[k])), l = STALL.w / 2 + Math.min(...s.map(x => x.t)), r = STALL.w / 2 - Math.max(...s.map(x => x.t)), back = Math.min(q.rl[0], q.rr[0]) + STALL.d; return { l, r, back, ok: l > 0 && r > 0 && back > 0 }; };

const cm = x => Math.round(Math.max(0, x) * 100), deg = p => p.a * 180 / Math.PI;
const LOTS = {
  park: {
    n: 'Parallel park', sim: parkSim, hit: parkHit, grade: parkGrade, clock: 240, maxMoves: 3, ends: 1, aria: 'The parking space from above',
    intro: ['The space is the size MPI uses: 1.85 m wide and 7.5 m long. Finish with both ends within 46 cm of the curb.', 'Signal right before you back in, and left before you leave. Forgetting either one is an error.', 'Hit a pole or climb the curb and it\'s over. Touching the curb is fine.'], test: 'Like the test: 3 tries, 4 minutes',
    start: ['"Park behind the front car."', 'You have 3 tries or 4 minutes. Signal and look around first.'],
    sig: { in: ['R', 'You didn\'t signal right before parking'], out: ['L', 'You didn\'t signal left before leaving the curb'] }, look: { in: 'You didn\'t look before backing up', out: 'You didn\'t shoulder check before leaving the curb' },
    done: g => g.ok ? [1, `Front ${cm(g.f)} cm, back ${cm(g.r)} cm.`] : !g.inside ? [0, 'You\'re not between the poles.', ''] : [0, `"Too far from the curb." Front ${cm(g.f)} cm, back ${cm(g.r)} cm.`, 'Both ends must be 46 cm or less.'],
    leave: 'Get ready to pull out, then press Forward.', left: 'You signalled, checked and pulled out.',
    hits: { pole: ['You hit a pole.', 1], through: ['You drove where the other car would be.', 1], over: ['You drove over the curb.', 1] },
    view: (w, h) => { const K = Math.min(h / 17.2, w / 9.6); return [K, w * .5 + 2.6 * K, h * .5 + 4.55 * K]; },
    steps: [
      { t: 'Signal right.', s: 'It tells the drivers behind you that you\'re parking.', k: '[data-g="R"]', ok: z => z.sig === 'R' },
      { t: 'Look around before you move.', s: 'Mirrors, both shoulders and the back window.', k: '#lk', ok: z => z.looked },
      { t: 'Turn the wheel full right.', s: 'Then hold Reverse until you\'re at 45 degrees.', w: 1, d: -1, ok: z => deg(z.p) <= -45 },
      { t: '45 degrees. Straighten the wheel.', s: 'Hold Reverse until your front bumper clears the front car.', w: 0, d: -1, ok: z => z.set && (z.q.fl[1] + z.q.fr[1]) / 2 < 7.32 },
      { t: 'Bumper\'s clear. Turn full left.', s: 'Hold Reverse until you\'re straight.', w: -1, d: -1, ok: z => deg(z.p) >= -1, snap: 0 },
      { t: 'You\'re straight.', s: 'Straighten the wheel, then press Done to measure.', w: 0, k: '#pd', ok: () => false },
      { t: 'Parked! Now get ready to leave.', s: 'Signal left.', k: '[data-g="L"]', ok: z => z.sig === 'L' },
      { t: 'Look over your left shoulder.', s: 'The mirrors don\'t show everything.', k: '#lk', ok: z => z.looked },
      { t: 'It\'s clear.', s: 'Press Forward to pull out.', d: 1, ok: () => false }],
  },
  angle: {
    n: 'Angle park', sim: angleSim, hit: angleHit, grade: angleGrade, aria: 'The angle stalls from above',
    intro: ['You\'ll find angle stalls in parking lots and on wide main streets. Pull in between the lines, then back out into the lane.', 'It isn\'t one of the exercises MPI lists for the road test. These steps are from the Driver\'s Handbook.'], test: 'On my own: 3 tries',
    start: ['"Take the empty stall on the right."', 'Signal and check for traffic first.'],
    sig: { in: ['R', 'You didn\'t signal right before parking'] }, look: { in: 'You didn\'t check for traffic before parking', out: 'You didn\'t look before backing out' },
    done: g => g.ok ? [1, `${cm(g.l)} cm left, ${cm(g.r)} cm right.`] : g.l <= 0 || g.r <= 0 ? [0, `You're over the line on your ${g.l < g.r ? 'left' : 'right'}.`, 'Back up a little and straighten out next time.'] : [0, 'Your back end is sticking out of the stall.', 'Pull all the way in.'],
    leave: 'Now back out into the lane. Check all around first.', left: 'Straight in the lane, and nobody hit.',
    hits: { car: ['You hit a parked car.', 0], mid: ['You crossed into the other lane.', 0], gone: ['You drove past the stall.', 0], over: ['You drove up on the sidewalk.', 0] },
    view: (w, h) => { const K = Math.min(h / 16.6, w / 11.9); return [K, w * .5 + 3.75 * K, h * .5 - 3.05 * K]; },
    steps: [
      { t: 'Signal right and slow down.', s: 'It tells the drivers behind you that you\'re parking.', k: '[data-g="R"]', ok: z => z.sig === 'R' },
      { t: 'Check for traffic.', s: 'In front of you and behind you.', k: '#lk', ok: z => z.looked },
      { t: 'Hold Forward up to the stall.', s: 'Stay about one car width from the parked cars.', w: 0, d: 1, ok: z => z.p.y >= -6.2 },
      { t: 'Front end\'s even with the stall.', s: 'Turn full right, hold Forward and aim for the middle.', w: 1, d: 1, ok: z => deg(z.p) >= 45, snap: STALL.a },
      { t: 'You\'re lined up. Straighten the wheel.', s: 'Hold Forward until you\'re all the way in.', w: 0, d: 1, ok: z => z.set && inStall(z.q.fr).u > -.4 },
      { t: 'You\'re in.', s: 'Press Done to measure.', k: '#pd', ok: () => false },
      { t: 'Parked! Look before backing out.', s: 'Check both shoulders and behind.', k: '#lk', ok: z => z.looked },
      { t: 'Back straight out, slowly.', s: 'Hold Reverse until your front clears the car on your left.', w: 0, d: -1, ok: z => inStall([z.p.x, z.p.y]).u < -6.5 },
      { t: 'Front\'s clear. Turn full right.', s: 'Hold Reverse until you\'re straight in the lane.', w: 1, d: -1, ok: () => false }],
  },
};

async function park(host, cfg, alive, ui) {
  const LOT = LOTS[cfg.lot || 'park'], par = LOT === LOTS.park, OUT = 6; /* steps from OUT on are for leaving */
  let mode = cfg.exam ? 'test' : null; if (!mode) mode = await new Promise(r => { openOvl(`<div class="dlg" role="dialog" aria-label="${LOT.n}"><h2>${LOT.n}</h2>${LOT.intro.map(t => `<p>${t}</p>`).join('')}<button class="btn full" id="pa">Show me how</button><button class="btn w full" id="pb">${LOT.test}</button></div>`, { stay: 1 }); $('#pa').onclick = () => { tap(); closeOvl(true); r('learn'); }; $('#pb').onclick = () => { tap(); closeOvl(true); r('test'); }; }); if (!alive()) return null;
  host.innerHTML = `${sayBar().replace('class="say"', 'class="say sm3"')}<div class="area"><canvas aria-label="${LOT.aria}"></canvas></div><div class="ctl"><div class="keys sigs"><button class="key" data-g="L" aria-label="Signal left" aria-pressed="false">${KIC.L}Signal</button><button class="key" id="lk">Look around</button><button class="key" data-g="R" aria-label="Signal right" aria-pressed="false">Signal${KIC.R}</button></div><div class="wheelbox"><div><svg class="swheel" viewBox="-100 -100 200 200" role="slider" aria-label="Steering wheel" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0" tabindex="0"><g class="sw2"><circle r="84" fill="none" stroke="#0c1022" stroke-width="27"/><circle r="84" fill="none" stroke="${gfill('#4a5379')}" stroke-width="23"/><circle r="91" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="2.500"/><path d="M-30 -78A84 84 0 0 1 30 -78" stroke="#ffbf69" stroke-width="22" fill="none"/><path d="M-32 -84A91 91 0 0 1 32 -84" stroke="#fff" stroke-opacity=".5" stroke-width="2.500" fill="none"/><path d="M-74 9Q-30 -8 0 -8T74 9M0 0V74" stroke="#0c1022" stroke-width="22" fill="none"/><path d="M-74 9Q-30 -8 0 -8T74 9M0 0V74" stroke="#4a5379" stroke-width="17" fill="none"/><path d="M-70 4Q-30 -13 0 -13T70 4" stroke="#fff" stroke-opacity=".18" stroke-width="2.500" fill="none"/><circle r="29" fill="${gfill('#59638f')}" stroke="#0c1022" stroke-width="3"/><path d="M-16 -13Q0 -24 16 -13" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round" fill="none"/></g></svg><div class="keys" style="margin-top:9px"><button class="key qs" data-q="-1" style="min-height:46px">Full left</button><button class="key qs" data-q="0" style="min-height:46px">Straight</button><button class="key qs" data-q="1" style="min-height:46px">Full right</button></div></div><div class="pedals"><button class="key pedal" data-d="1">Forward</button><button class="key pedal" data-d="-1">Reverse</button><button class="btn sm" id="pd">Done</button></div></div></div>`;
  const say = sayer(host), cv = $('canvas', host), c = cv.getContext('2d'), wh = $('.swheel', host), sg = $('.sw2', host), pd = $('#pd', host), learn = mode === 'learn';
  let p = LOT.sim(), phase = 'in', sig = '', want = 0, wst = 0, moves = 0, dir = 0, looked = false, moved = false, tryN = 1, left = LOT.clock || 0, over = false, touched = false, last = performance.now(), T = 0, trail = [], meas = null, car2 = null, errs = [], step = 0, shown = -1, raf = 0, beep = 0, tick = 0, saved = null;
  const wheelTo = k => { wst = clamp(k, -1, 1); }, showW = () => { sg.setAttribute('transform', `rotate(${(p.st / CAR.max * 430).toFixed(1)})`); wh.setAttribute('aria-valuenow', Math.round(p.st / CAR.max * 100)); };
  const setSig = k => { sig = k; tick = 0; $$('[data-g]', host).forEach(b => { b.classList.toggle('on', b.dataset.g === k); b.setAttribute('aria-pressed', b.dataset.g === k); }); };
  const err = l => { const n = l.filter(e => !errs.includes(e)); errs.push(...n); if (n.length && cfg.onErr) cfg.onErr(n); say(l.join('. ') + '.', learn ? '' : l.length > 1 ? `That's ${l.length} errors.` : 'That\'s an error.', 'honk'); Snd.play('bump'); buzz([30, 30, 30]); };
  /* what should have happened before the first move of each half */
  const ready = () => { const l = [], g = LOT.sig[phase]; if (g && sig !== g[0]) l.push(g[1]); if (!looked) l.push(LOT.look[phase]); if (l.length) err(l); return !l.length; };

  /* the lesson */
  const wheelSet = L => L.w === undefined || Math.abs(p.st - L.w * CAR.max) < .03 && wst === L.w;
  const hint = () => { if (!learn) return; const L = LOT.steps[step], b = over ? '' : !wheelSet(L) ? `[data-q="${L.w}"]` : L.k || `[data-d="${L.d}"]`; if (hint.l === b + step) return; hint.l = b + step; $$('.nudge', host).forEach(e => e.classList.remove('nudge')); if (b) $(b, host).classList.add('nudge'); };
  const show = () => { shown = step; say(LOT.steps[step].t, LOT.steps[step].s, step > 1 ? 'yes' : ''); hint(); };
  const coach = () => { if (!learn || over) return; const L = LOT.steps[step]; if (shown !== step) { Snd.play('pick'); show(); } if (L.ok({ p, q: carPts(p), sig, looked, set: wheelSet(L) })) { if (L.d) { p.v = 0; want = 0; Snd.play('clunk'); buzz(20); } else Snd.play('pick'); if (L.snap !== undefined) p.a = L.snap; step++; show(); } hint(); };

  /* the wheel, the pedals and the signals */
  const ptr = e => { const b = wh.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); }; let ga = null; wh.onpointerdown = e => { Snd.init(); ga = ptr(e); try { wh.setPointerCapture(e.pointerId); } catch (x) {} }; wh.onpointermove = e => { if (ga === null) return; const a = ptr(e); let k = a - ga; if (k > Math.PI) k -= 2 * Math.PI; if (k < -Math.PI) k += 2 * Math.PI; ga = a; wheelTo(wst + k * 180 / Math.PI / 430); p.st = wst * CAR.max; }; wh.onpointerup = wh.onpointercancel = () => ga = null; $$('.qs', host).forEach(b => b.onclick = () => { Snd.init(); Snd.play('clunk'); buzz(8); wheelTo(+b.dataset.q); });
  const press = d => {
    if (over) return; if (learn) { const L = LOT.steps[step]; if (L.d !== d || !wheelSet(L)) { Snd.play('bump'); buzz(20); if (L.d === d) say(L.t, 'Set the wheel before you roll.'); else if (L.d) say(d > 0 ? 'Reverse for this part.' : 'Forward for this part.', L.s); else say(L.t, L.s); return; } }
    if (phase === 'out' && par) { if (d < 0) { say('You\'re leaving now.', 'Signal, check and press Forward.'); Snd.play('bump'); return; } const good = ready(); over = true; hint(); setTimeout(() => finish(good), good ? 0 : 2300); return; } want = d; };
  $$('.pedal', host).forEach(b => { const d = +b.dataset.d, dn = e => { e.preventDefault(); Snd.init(); b.classList.add('on'); press(d); try { b.setPointerCapture(e.pointerId); } catch (x) {} }, up = () => { b.classList.remove('on'); if (want === d) want = 0; }; b.onpointerdown = dn; b.onpointerup = b.onpointercancel = b.onlostpointercapture = up; b.oncontextmenu = e => e.preventDefault(); b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) press(d); } }; b.onkeyup = () => { if (want === d) want = 0; }; });
  const signal = k => { if (over) return; Snd.init(); Snd.play('clunk'); buzz(8); setSig(sig === k ? '' : k); coach(); }; $$('[data-g]', host).forEach(b => b.onclick = () => signal(b.dataset.g));
  const kd = e => { if (!ovl.hidden) return; const k = e.key; if (k === 'ArrowUp') { if (!e.repeat) press(1); e.preventDefault(); } else if (k === 'ArrowDown') { if (!e.repeat) press(-1); e.preventDefault(); } else if (k === 'ArrowLeft') { wheelTo(wst - .12); e.preventDefault(); } else if (k === 'ArrowRight') { wheelTo(wst + .12); e.preventDefault(); } else if (k === 'q') signal('L'); else if (k === 'e') signal('R'); }, ku = e => { if (e.key === 'ArrowUp' && want === 1 || e.key === 'ArrowDown' && want === -1) want = 0; }; addEventListener('keydown', kd); addEventListener('keyup', ku);
  $('#lk', host).onclick = () => { looked = true; $('#lk', host).classList.add('on'); Snd.play('whoosh'); buzz(8); coach(); };

  const clear = () => { want = 0; dir = 0; moves = 0; looked = moved = over = touched = false; trail = []; meas = null; car2 = null; shown = -1; hint.l = ''; setSig(''); $('#lk', host).classList.remove('on'); pd.disabled = phase === 'out'; };
  const reset = () => { if (phase === 'out') { p = { ...saved }; wst = 0; clear(); step = OUT; } else { p = LOT.sim(); p.x += (Math.random() - .5) * .12; p.y += (Math.random() - .5) * (learn ? .12 : .22); wst = 0; clear(); step = 0; } if (!learn && par && phase === 'in' && Math.random() < .6) car2 = { x: -6.35, y: -26, t: 4 + Math.random() * 6 }; if (!learn && !par && phase === 'out' && Math.random() < .75) car2 = { x: LANEX, y: -30, t: 1.9 }; };
  let over_; const out = new Promise(r => over_ = r);
  const tries = () => { if (!learn && !LOT.clock) ui.num(`Try ${tryN} of 3`); };
  const parked = g => { phase = 'out'; p.v = 0; p.st = 0; saved = { ...p }; reset(); meas = g; Snd.play('fanfare'); buzz([30, 50, 30]); const m = LOT.done(g)[1]; if (learn) { shown = step; const L = LOT.steps[step]; say(L.t, `${m} ${L.s}`, 'yes'); hint(); } else { if (LOT.clock) ui.num(''); say(`Parked! ${m}`, LOT.leave, 'yes'); } };
  const finish = async (good = true) => { over = true; want = 0; p.v = 0; hint(); if (!alive()) return; if (good) say(errs.length ? 'Done.' : 'That\'s how it\'s done.', LOT.left, 'yes'); Snd.play('fanfare'); buzz([30, 50, 30]); FX.rain(); await wait(1700); over_({ ok: true, tryN, errs, mode }); };
  const fail = async (msg, sub, fatal) => { if (over) return; over = true; want = 0; p.v = 0; if (phase === 'in') meas = LOT.grade(p); say(msg, fatal ? 'On the test, that\'s an automatic fail.' : sub, 'honk'); hint(); Snd.play(fatal || sub === 'x' ? 'crash' : 'wrong'); buzz([60, 50, 80]); await wait(2300); if (!alive()) return; if (!learn && (fatal || tryN >= 3)) return over_({ ok: false, why: fatal ? msg.replace(/\.$/, '') : phase === 'in' ? 'Three tries and still not in' : 'Three tries and still not out', tryN, errs, mode }); tryN++; reset(); if (!learn) { say('"Try again."', `Try ${tryN} of 3`); tries(); if (LOT.clock) ui.num(''); } };
  pd.onclick = () => { if (over || phase === 'out') return; tap(); const g = LOT.grade(p), [ok, msg, sub] = LOT.done(g); if (ok) parked(g); else fail(msg, sub || (!learn && tryN < 3 ? 'Try again.' : '')); };

  /* the picture */
  const CARP = 'M-6 -35H6Q18 -35 18 -23V23Q18 35 6 35H-6Q-18 35 -18 23V-23Q-18 -35 -6 -35Z', GLASS = 'M-13 -13Q0 -21 13 -13L11 -2H-11ZM-11 18H11L13 25Q0 30 -13 25Z';
  const draw = () => {
    const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = b.width, h = b.height; if (!w) return; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const [K, ox, oy] = LOT.view(w, h), X = x => ox + x * K, Y = y => oy - y * K; c.setTransform(d, 0, 0, d, 0, 0);
    { const gg = c.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, '#28415a'); gg.addColorStop(1, FIELD); c.fillStyle = gg; } c.fillRect(0, 0, w, h); c.fillStyle = WALK; c.fillRect(X(0), 0, 2.2 * K, h); c.fillStyle = '#474f79'; for (let y = Y(-8) % (1.5 * K); y < h; y += 1.5 * K) c.fillRect(X(.22), y, 1.98 * K, 1.2); c.fillStyle = '#aab3d4'; c.fillRect(X(0), 0, .22 * K, h);
    { const gr = c.createLinearGradient(0, 0, X(0), 0); gr.addColorStop(0, '#454e78'); gr.addColorStop(.75, TAR); gr.addColorStop(1, '#2f3659'); c.fillStyle = gr; } c.fillRect(0, 0, X(0), h); c.fillStyle = '#0d173040'; c.fillRect(X(0) - 3, 0, 3, h); c.strokeStyle = LANE; c.lineWidth = .13 * K; c.setLineDash([1.6 * K, 1.2 * K]); c.beginPath(); const mx = X(par ? -8.4 : MIDX); c.moveTo(mx, 0); c.lineTo(mx, h); c.stroke(); c.setLineDash([]);
    for (let y = -14; y < 16; y += 4.4) { const ty = Y(y), tx = X(3.4); c.fillStyle = '#0d173030'; c.beginPath(); c.arc(tx + 5, ty + 7, 1.08 * K, 0, 7); c.fill(); const gt = c.createRadialGradient(tx - .4 * K, ty - .45 * K, .1 * K, tx, ty, 1.1 * K); gt.addColorStop(0, '#5b968a'); gt.addColorStop(.45, '#2f6660'); gt.addColorStop(1, '#1b4246'); c.fillStyle = gt; c.beginPath(); for (let a = 0; a < 9; a++) { const q = a / 9 * 6.2832; c.moveTo(tx, ty); c.arc(tx + Math.cos(q) * .68 * K, ty + Math.sin(q) * .68 * K, .42 * K, 0, 7); } c.arc(tx, ty, .82 * K, 0, 7); c.fill(); }
    const lit = sig && T * 1.45 % 1 < .52;
    const veh = (x, y, a, col, dk, L = 4.5, W = 1.8, me = false) => {
      c.save(); c.translate(X(x) + 3, Y(y) + 5); c.rotate(a); c.scale(K * W / 38, K * L / 72); c.fillStyle = '#0003'; c.fill(path(CARP)); c.restore(); c.save(); c.translate(X(x), Y(y)); c.rotate(a);
      if (me || col === '#ff7a1f') { const bm = c.createLinearGradient(0, -3.4 * K, 0, -8 * K); bm.addColorStop(0, '#ffeec740'); bm.addColorStop(1, '#ffeec700'); c.fillStyle = bm; [-.55, .55].forEach(q => { c.beginPath(); c.moveTo((q - .3) * K, -2 * K); c.lineTo((q + .3) * K, -2 * K); c.lineTo((q * 1.7 + 1) * K, -8 * K); c.lineTo((q * 1.7 - 1) * K, -8 * K); c.fill(); }); }
      if (me) [[-CAR.hw + .12, CAR.wb / 2], [CAR.hw - .12, CAR.wb / 2]].forEach(([r, f]) => { c.save(); c.translate(r * K, -f * K); c.rotate(p.st); c.fillStyle = INK; c.fillRect(-.13 * K, -.36 * K, .26 * K, .72 * K); c.restore(); });
      c.scale(K * W / 38, K * L / 72); sh(c, CARP, col, 4); sh(c, GLASS, PANE, 3); sh(c, 'M-10 2H10V14H-10Z', dk, 0); sh(c, 'M-13 -31H-7M7 -31H13', null, 5, me || col === '#ff7a1f' ? '#fff0c0' : '#aab3d4'); sh(c, 'M-13 31H-7M7 31H13', null, 5, me && want < 0 ? '#fff' : me ? '#ff4b3e' : '#a53a3f'); sh(c, 'M-18 -14H-22M18 -14H22', null, 5);
      if (me && lit) { const s = sig === 'L' ? -1 : 1; for (const y of [-29, 29]) { const gl = c.createRadialGradient(17 * s, y, 1, 17 * s, y, 20); gl.addColorStop(0, '#ffb52ee0'); gl.addColorStop(.35, '#ff9d1f70'); gl.addColorStop(1, '#ff9d1f00'); c.fillStyle = gl; c.fillRect(17 * s - 20, y - 20, 40, 40); c.fillStyle = '#ffd35a'; c.beginPath(); c.arc(16 * s, y, 4.6, 0, 7); c.fill(); } } c.restore(); };
    if (par) {
      c.fillStyle = '#ffffff24'; c.fillRect(X(-1.85), Y(7.5), 1.85 * K, 7.5 * K); c.strokeStyle = '#ffffffb0'; c.lineWidth = 2.5; c.setLineDash([9, 7]); c.strokeRect(X(-1.85), Y(7.5), 1.85 * K, 7.5 * K); c.setLineDash([]);
      [[9.75, '#5aa6ee'], [-2.25, '#86dba0']].forEach(([y, col]) => { c.save(); c.translate(X(-.98), Y(y)); c.scale(K * 1.75 / 38, K * 4.4 / 72); c.globalAlpha = .5; sh(c, CARP, col, 4); sh(c, GLASS, PANE, 3); c.restore(); });
    } else {
      const s0 = STALL.step; c.fillStyle = '#ffffff1c'; c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(0), Y(s0)); c.lineTo(X(-STALL.d), Y(s0 - STALL.d)); c.lineTo(X(-STALL.d), Y(-STALL.d)); c.fill(); c.strokeStyle = PAINT; c.lineWidth = .13 * K; c.lineCap = 'butt'; c.beginPath(); for (let i = -4; i < 6; i++) { c.moveTo(X(0), Y(i * s0)); c.lineTo(X(-STALL.d), Y(i * s0 - STALL.d)); } c.stroke();
      for (const n of [...NEAR, { ...NEAR[0], t: -3 * STALL.w, u: 3 * STALL.w - 2.5 }, { ...NEAR[2], t: 3 * STALL.w, u: -3 * STALL.w - 2.5 }]) veh((n.t + n.u) * Math.SQRT1_2, s0 / 2 + (n.u - n.t) * Math.SQRT1_2, STALL.a, n.col, n.dk, n.L, n.W);
    }
    if (trail.length > 1) { c.strokeStyle = '#ffffff70'; c.lineWidth = 3; [0, 2].forEach(k => { c.beginPath(); trail.forEach((q, i) => i ? c.lineTo(X(q[k]), Y(q[k + 1])) : c.moveTo(X(q[k]), Y(q[k + 1]))); c.stroke(); }); }
    const go = learn && !over && (LOT.steps[step].d || 0); if (go) { const g = { ...p, v: go }; c.strokeStyle = AMBER; c.lineWidth = 3.5; c.setLineDash([3, 8]); c.lineCap = 'round'; const A = [], B = []; for (let i = 0; i < 46; i++) { const q = carPts(g), r = g.v > 0 ? ['fl', 'fr'] : ['rl', 'rr']; A.push(q[r[0]]); B.push(q[r[1]]); parkStep(g, .1); } [A, B].forEach(l => { c.beginPath(); l.forEach((q, i) => i ? c.lineTo(X(q[0]), Y(q[1])) : c.moveTo(X(q[0]), Y(q[1]))); c.stroke(); }); c.setLineDash([]); }
    if (car2 && car2.on) veh(car2.x, car2.y, 0, '#ff7a1f', '#d95d0e'); const mid = CAR.wb / 2; veh(p.x + Math.sin(p.a) * mid, p.y + Math.cos(p.a) * mid, p.a, '#ee5a50', '#a5303a', 4.25, 1.72, true);
    if (par) POLES.forEach(([x, y]) => { c.fillStyle = '#0003'; c.beginPath(); c.arc(X(x) + 2, Y(y) + 3, .17 * K + 2, 0, 7); c.fill(); { const R = Math.max(5.5, .16 * K), gp = c.createRadialGradient(X(x) - R * .4, Y(y) - R * .4, 0, X(x), Y(y), R); gp.addColorStop(0, '#ffb07a'); gp.addColorStop(.6, '#ff7a1f'); gp.addColorStop(1, '#c94c0a'); c.fillStyle = gp; c.beginPath(); c.arc(X(x), Y(y), R, 0, 7); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(X(x), Y(y), 2, 0, 7); c.fill(); });
    if (meas && par) { const q = carPts(p); [['fr', meas.f], ['rr', meas.r]].forEach(([k, v2]) => { const y = Y(q[k][1]), ok = v2 <= .46; c.strokeStyle = ok ? '#7fd0c0' : '#ff7f73'; c.lineWidth = 5; c.beginPath(); c.moveTo(X(q[k][0]), y); c.lineTo(X(0), y); c.stroke(); const s = `${cm(v2)} cm`; c.font = '700 16px UI,sans-serif'; const tw = c.measureText(s).width + 16; c.fillStyle = CREAM; c.save(); c.shadowColor = '#0d204a59'; c.shadowBlur = 8; c.shadowOffsetY = 2; c.beginPath(); c.roundRect ? c.roundRect(X(0) + 12, y - 15, tw, 28, 9) : c.rect(X(0) + 12, y - 15, tw, 28); c.fill(); c.restore(); c.fillStyle = ok ? '#14594f' : '#9c2126'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s, X(0) + 20, y); }); }
  };

  /* what happens as the car rolls */
  const roll = dt => {
    const d = Math.sign(p.v); if (!moved) { moved = true; if (!learn) ready(); looked = true; }
    if (d !== dir) { if (!(dir === 0 && d === 1)) { moves++; if (LOT.maxMoves && !learn && phase === 'in') { ui.num(`Move ${Math.min(LOT.maxMoves, moves)} of ${LOT.maxMoves}`); if (moves > LOT.maxMoves) fail(`That's more than ${LOT.maxMoves} moves.`, tryN < 3 ? 'Back, forward, back is one try.' : ''); } } dir = d; }
    parkStep(p, dt); if (Math.floor(T * 8) !== beep) { beep = Math.floor(T * 8); const q = carPts(p); trail.push([q.wr[0], q.wr[1], q.rl[0], q.rl[1]]); if (trail.length > 160) trail.shift(); if (p.v < 0 && beep % 5 === 0) Snd.play('tick', 0); }
  };
  const loop = n => {
    if (!alive()) return; const dt = clamp((n - last) / 1000, 0, .05); last = n; T += dt;
    if (ovl.hidden) {
      if (sig && !over) { const k = Math.floor(T * 2.9); if (k !== tick) { if (tick) Snd.play('relay', k % 2); tick = k; } }
      p.st += clamp(wst * CAR.max - p.st, -1.5 * dt, 1.5 * dt); p.v += clamp(want * (learn ? .72 : .82) * (touched ? .35 : 1) - p.v, -4 * dt, 3 * dt); if (Math.abs(p.v) < .01 && !want) p.v = 0;
      if (!over && Math.abs(p.v) > .04) {
        roll(dt); const hit = LOT.hit(p), H = LOT.hits[hit]; if (H) fail(H[0], !learn && tryN < 3 ? 'Try again.' : '', H[1] && !learn); else if (hit === 'touch') { if (!touched) { touched = true; Snd.play('bump'); buzz(30); say('That\'s the curb.', par ? 'Touching it is allowed. Don\'t climb it.' : 'That\'s far enough.'); } } else touched = false; coach();
        if (!par && phase === 'out' && !over) { const q = carPts(p); if (Math.abs(deg(p)) < (learn ? 1 : 4) && Math.max(q.fr[0], q.rr[0]) < -STALL.d - .1) finish(); }
      } else if (learn && !over) coach();
      if (car2 && !over) { /* other traffic: it always has the right-of-way */
        if (moved) car2.t -= dt; if (!car2.w && car2.t < 1.6 && moved) { car2.w = true; say('A car is coming.', 'Stop and let it go by.', 'honk'); Snd.play('honk', 1); }
        if (car2.t <= 0 && car2.w) { car2.on = true; car2.y += 10 * dt; const q = carPts(p), near = car2.y > (par ? -6 : -13) && car2.y < (par ? 15 : 4); if (near) { if (Math.abs(p.v) > .12) car2.bad = (car2.bad || 0) + dt; if (car2.bad > .35) fail('You kept moving as a car passed.', 'Stop until it\'s gone by.', par); else if (!par && Math.min(q.rl[0], q.rr[0]) < LANEX + 1.05) fail('You backed into the path of a car.', 'Stop as soon as you see it.'); } if (car2 && car2.y > 17) { car2 = null; say('All clear.', 'Look around and keep going.'); Snd.play('pick'); } } }
      if (LOT.clock && !learn && !over && phase === 'in') { left -= dt; if (moves === 0) ui.num(`${Math.floor(Math.max(0, left) / 60)}:${String(Math.floor(Math.max(0, left) % 60)).padStart(2, '0')}`); if (left <= 0) { over = true; say('Four minutes are up.', 'You didn\'t get it in time.', 'honk'); Snd.play('fail'); setTimeout(() => over_({ ok: false, why: 'Ran out of time', tryN, errs, mode }), 2000); } }
    } showW(); hint(); draw(); raf = requestAnimationFrame(loop);
  };
  reset(); tries(); cv.__park = () => p; cv.__at = () => ({ phase, step, sig, looked, over, tryN, errs, car2 }); if (learn) coach(); else say(...LOT.start); raf = requestAnimationFrame(loop); const r = await out; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); return r;
}
