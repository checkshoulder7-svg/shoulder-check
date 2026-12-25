// The soundtrack: a slow, soft jazz trio that makes itself up as it goes. No recording, so nothing to download and nobody else's music. Electric piano, upright bass, brushes, and now and then a few notes of vibraphone.
import { store } from './net.js'
const hz = m => 440 * 2 ** ((m - 69) / 12), BEAT = 60 / 74, SWING = .64
// Chords by bar: [bass note, piano notes, notes a melody can lean on]. Written so each hand hardly moves from one chord to the next.
const Q = {
  F: [41, [52, 55, 57, 60], [69, 72, 76, 79]], Fa: [45, [52, 55, 57, 60], [67, 72, 76, 81]], Dm: [38, [53, 57, 60, 64], [69, 72, 76, 77]], Gm: [43, [53, 57, 58, 62], [70, 74, 77, 81]], C: [36, [52, 57, 58, 62], [69, 74, 76, 82]], Cs: [36, [53, 57, 58, 62], [70, 74, 77, 79]], Am: [45, [55, 59, 60, 64], [67, 72, 76, 79]],
  D7: [38, [54, 57, 60, 63], [69, 72, 75, 78]], Bb: [46, [53, 57, 60, 62], [69, 72, 74, 77]], Bbm: [46, [53, 55, 58, 61], [70, 73, 77, 79]], Eb: [39, [53, 55, 58, 61], [70, 73, 77, 79]], A7: [45, [55, 58, 61, 65], [67, 70, 73, 77]], G: [43, [53, 57, 59, 64], [71, 74, 76, 81]]
}
const A = [['F'], ['Dm'], ['Gm'], ['C'], ['Am'], ['D7'], ['Gm'], ['Cs', 'C']], B = [['Bb'], ['Bbm', 'Eb'], ['Fa'], ['D7'], ['Gm'], ['A7'], ['Dm', 'G'], ['Cs', 'C']], END = [['F'], ['Dm'], ['Gm'], ['C'], ['Am'], ['D7'], ['Gm', 'C'], ['F']]
const TUNE = [...A, ...A, ...B, ...END], SCALE = [0, 2, 4, 5, 7, 9, 11]

export function band(ac, out, rnd = Math.random) { // plays into `out`; bar(n, t) writes one bar starting at time t
  const pick = a => a[Math.floor(rnd() * a.length)], near = v => v * (.82 + rnd() * .36)
  const dry = ac.createGain(), wet = ac.createGain(), hall = ac.createConvolver(), warm = ac.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 5200; dry.connect(warm); hall.connect(warm); wet.connect(hall); warm.connect(out)
  { const n = Math.floor(ac.sampleRate * 1.5), b = ac.createBuffer(1, n, ac.sampleRate); for (let c = 0; c < 1; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const u = i / n; l += ((rnd() * 2 - 1) - l) * (.42 - .30 * u); d[i] = l * (1 - u) ** 2.6 * Math.min(1, i / 700) } } hall.buffer = b }
  const lane = (g, send, x) => { const n = ac.createGain(); n.gain.value = g; let e = n; if (x && ac.createStereoPanner) { e = ac.createStereoPanner(); e.pan.value = x; n.connect(e) } e.connect(dry); const s = ac.createGain(); s.gain.value = send; e.connect(s); s.connect(wet); return n }
  const piano = lane(1.05, .32, -.18), vibes = lane(.62, .55, .26), bass = lane(.40, .05, 0), kit = lane(1.75, .20, .12)
  const soft = ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 1900; soft.Q.value = .4; soft.connect(piano); const low = ac.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 760; low.connect(bass)
  const noise = (() => { const n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = rnd() * 2 - 1; return b })()
  const osc = (to, type, f, t, end, v, a, d, slide) => { // one partial: up in `a` seconds, fading over `d`, let go at `end`
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(slide ? f * slide : f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f, t + .06); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, t + a, d / 3); g.gain.setTargetAtTime(0, Math.max(end, t + a + .01), .09); o.connect(g); g.connect(to); o.start(t); o.stop(Math.min(end + .7, t + a + d * 1.6)); return o
  }
  const keys = (m, t, len, v) => { const f = hz(m); osc(soft, 'sine', f, t, t + len, v, .010, 3.2); osc(soft, 'sine', f * 2.003, t, t + len, v * .20, .006, 1.3); osc(soft, 'sine', f * 6.99, t, t + Math.min(len, .3), v * .05, .002, .16) }
  const bar_ = (m, t, len, v) => { const f = hz(m), o = osc(vibes, 'sine', f, t, t + len, v, .006, 2.4), w = ac.createOscillator(), wg = ac.createGain(); w.frequency.value = 4.6; wg.gain.value = f * .0022; w.connect(wg); wg.connect(o.frequency); w.start(t); w.stop(t + len + .7); osc(vibes, 'sine', f * 3.98, t, t + .5, v * .10, .003, .30) }
  const pluck = (m, t, len, v) => { const f = hz(m); osc(low, 'triangle', f, t, t + len, v, .012, 1.5, .985); osc(low, 'sine', f, t, t + len, v * .65, .014, 1.9, .985); osc(low, 'sine', f * 2, t, t + len, v * .42, .008, .9); osc(low, 'sine', f * 3, t, t + .5, v * .16, .004, .30) } // the upper partials are what a phone's little speaker can actually play
  const brush = (t, len, v, f, q = .7, a = .02) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0005, t + len); s.connect(b); b.connect(g); g.connect(kit); s.start(t, rnd() * .8); s.stop(t + len + .02) }
  let last = 74, rest = 2, key = 0
  const at = (t, beat) => t + (Math.floor(beat) + (beat % 1 === .5 ? SWING : beat % 1)) * BEAT + (rnd() - .5) * .012
  const phrase = (t, spans) => { // a few notes that wander by step and come to rest on a note of the chord
    const long = pick([[0, .5, 1, 2], [.5, 1, 1.5, 2.5], [1, 1.5, 2], [0, 1.5, 2], [2, 2.5, 3], [0, .5, 1, 1.5, 2, 2.5]]); let up = last > 78 ? -1 : last < 68 ? 1 : pick([1, -1])
    long.forEach((b, i) => {
      const tones = spans[spans.length > 1 && b >= 2 ? 1 : 0][2], end = i === long.length - 1; let m = last
      if (end || i === 0) m = tones.reduce((a, c) => Math.abs(c - last - up * 2) < Math.abs(a - last - up * 2) ? c : a); else { m += up; for (let k = 0; k < 4 && !SCALE.includes((m - 5 + 120) % 12); k++) m += up; if (rnd() < .22) up = -up }
      m = Math.max(64, Math.min(84, m)); last = m; bar_(m + key, at(t, b), end ? BEAT * 2.4 : ((long[i + 1] || b + 1) - b) * BEAT * .95, near(end ? .20 : .16))
    })
  }
  return function bar(n, t) {
    const i = n % TUNE.length, chorus = Math.floor(n / TUNE.length), spans = TUNE[i].map(c => Q[c]), two = spans.length > 1, next = Q[TUNE[(i + 1) % TUNE.length][0]]; if (i === 0) key = [0, -2, 3, 0, -4][chorus % 5]
    spans.forEach(([b, v], s) => {
      const t0 = at(t, s * 2), len = (two ? 1.9 : 3.7) * BEAT; v.forEach((m, k) => keys(m + key, t0 + .010 + k * (.012 + rnd() * .010), len, near(.115 - k * .008)))
      if (!two && rnd() < .55) { const p = pick([1.5, 2.5, 2.5, 3.5]), top = v.slice(1); top.forEach((m, k) => keys(m + key, at(t, p) + k * .009, BEAT * (p > 3 ? .9 : 1.1), near(.060))) }
      pluck(b + key, t0, (two ? 1.8 : 1.9) * BEAT, near(.40))
    })
    if (!two) { const b = spans[0][0]; pluck((rnd() < .7 ? b + (b > 42 ? -5 : 7) : b + (b > 43 ? 0 : 12)) + key, at(t, 2), BEAT * (rnd() < .5 ? 1 : 1.9), near(.32)); if (rnd() < .45) pluck(next[0] + pick([-1, 1]) + key, at(t, 3), BEAT * .9, near(.26)) }
    if (n > 1) { for (const b of [1, 3]) brush(at(t, b), .34, near(.075), 2600, .6, .05); for (const b of [0, 1, 1.5, 2, 3, 3.5]) if (b % 1 === 0 || rnd() < .72) brush(at(t, b), .10 + (b % 2 ? 0 : .06), near(b % 1 ? .020 : .032), 7600, 1.1, .003); if (i % 8 === 7 && rnd() < .6) brush(at(t, 3.5), .5, .05, 5200, .5, .16) }
    if (n >= 4 && --rest <= 0) { phrase(t, spans); rest = rnd() < .45 ? 1 : pick([2, 2, 3, 4]) }
  }
}

// ---- playing it ----
let ac = null, vol, timer, on = store.get('music', true), going = false, bar, n = 0, when = 0
const LEVEL = .30
const feed = () => { while (when < ac.currentTime + 1.6) { bar(n++, when); when += BEAT * 4 } }
const show = () => document.visibilityState === 'visible'
export const music = {
  get on() { return on },
  set(v) { on = v; store.set('music', v); v ? music.start() : music.stop() },
  start() { // only works after a tap, which is when it is called
    if (!on || window.CL_STILL) return
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' }); try { if (navigator.audioSession) navigator.audioSession.type = 'ambient' } catch {} vol = ac.createGain(); vol.gain.value = 0; vol.connect(ac.destination); bar = band(ac, vol); document.addEventListener('visibilitychange', () => { if (!going) return; show() ? ac.resume() : ac.suspend() }) } // quiet the moment you switch away, and it carries on where it was
      if (ac.state !== 'running') ac.resume(); if (going) return
      going = true; when = Math.max(when, ac.currentTime + .25); vol.gain.cancelScheduledValues(ac.currentTime); vol.gain.setTargetAtTime(LEVEL, ac.currentTime + .1, 1.1); feed(); clearInterval(timer); timer = setInterval(feed, 350)
    } catch {}
  },
  stop() { if (!ac || !going) return; going = false; clearInterval(timer); vol.gain.cancelScheduledValues(ac.currentTime); vol.gain.setTargetAtTime(0, ac.currentTime, .16) }
}
