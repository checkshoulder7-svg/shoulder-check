import { store } from './net.js'
let ac, on = store.get('sound', true)
export const sound = { get on() { return on }, set(v) { on = v; store.set('sound', v) } }
const ctx = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); return ac } catch { return null } }
export const wake = () => { if (on) ctx() }
function note(f, t, d, v = .12, type = 'sine', to) { const a = ctx(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), n = a.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.0008, n + d); o.connect(g).connect(a.destination); o.start(n); o.stop(n + d + .02) }
function tap(t, v = .2, f = 2200) { const a = ctx(); if (!a) return; const n = a.currentTime + t, b = a.createBuffer(1, a.sampleRate * .03, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(); q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 2; g.gain.value = v; s.buffer = b; s.connect(q).connect(g).connect(a.destination); s.start(n) }
// A soft, low knock, like something small and heavy landing on felt.
function knock(t, v, f) {
  const a = ctx(); if (!a) return; const n = a.currentTime + t, soft = a.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 1300; soft.Q.value = .3; soft.connect(a.destination)
  for (const [type, k, l, d, to] of [['sine', 1, 1, .11, .58], ['triangle', 2.1, .26, .045, .75]]) { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f * k, n); o.frequency.exponentialRampToValueAtTime(f * k * to, n + d); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v * l, n + .003); g.gain.exponentialRampToValueAtTime(.0006, n + d); o.connect(g).connect(soft); o.start(n); o.stop(n + d + .02) }
  const b = a.createBuffer(1, a.sampleRate * .018, a.sampleRate), e = b.getChannelData(0); for (let i = 0; i < e.length; i++) e[i] = (Math.random() * 2 - 1) * (1 - i / e.length) ** 2; const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = v * .45; s.connect(g).connect(soft); s.start(n)
}
const S = {
  dice: (hits, far) => { // the two landings, then only the bigger bounces, well apart. hits: [seconds, how hard from 0 to 1, which die, or 2 when they touch]
    let last = -1, n = 0; for (const [t, j, i] of hits || [[.26, 1, 0], [.31, .95, 1], [.50, .3, 0], [.66, .2, 1]]) { if (n > 4 || j < (n < 2 ? .5 : .13) || t - last < (n < 2 ? .028 : .085)) continue; knock(t, (far ? .15 : .27) * j ** .7, [330, 386, 470][i] * (1 + n * .03)); last = t; n++ }
  },
  fly: () => { note(180, 0, 1.1, .07, 'triangle', 520); note(520, .75, .6, .05, 'triangle', 200) }, coin: () => { note(1180, 0, .09, .05); note(1570, .06, .12, .05) },
  offer: () => { knock(0, .55, 210); knock(.17, .5, 210) }, // somebody at the door. Not the sound of your turn, or people reach for Roll
  step: k => { tap(0, .2, 700); if (k) note(230 * 1.0595 ** Math.min(14, k), 0, .09, .06, 'triangle') }, get: () => { note(660, 0, .12); note(990, .07, .2) }, lose: () => { note(330, 0, .14, .1); note(247, .08, .22, .1) },
  buy: () => { tap(0, .5, 500); note(392, .02, .25, .1, 'triangle') }, build: () => { tap(0, .5, 700); tap(.09, .5, 900) }, card: () => tap(0, .35, 3200),
  bid: () => note(587, 0, .09, .1, 'triangle'), sold: () => { tap(0, .7, 400); tap(.16, .8, 350) }, tow: () => note(300, 0, .5, .1, 'sawtooth', 110), turn: () => { note(523, 0, .12, .1); note(784, .1, .2, .1) },
  // fireworks: one going up, and one opening: a thud in the distance, then a crackle
  rise: () => note(300 + Math.random() * 80, 0, .62, .012, 'sine', 820),
  bang: near => {
    const a = ctx(); if (!a) return; const n = a.currentTime + .05, v = near ? .30 : .17, k = Math.random() * .3 + .85
    note(74 * k, .05, .55, v, 'sine', 34); note(128 * k, .05, .16, v * .5, 'triangle', 52)
    const b = a.createBuffer(1, a.sampleRate * .5, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; q.type = 'lowpass'; q.frequency.setValueAtTime(900, n); q.frequency.exponentialRampToValueAtTime(140, n + .45); g.gain.value = v * .9; s.connect(q).connect(g).connect(a.destination); s.start(n)
    for (let i = 0; i < 9; i++) tap(.35 + Math.random() * .8, .035 + Math.random() * .04, 2600 + Math.random() * 2600)
  },
  deal: () => { note(523, 0, .15); note(659, .08, .15); note(784, .16, .25) }, win: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .12, .4, .12, 'triangle')), out: () => { note(294, 0, .3); note(220, .2, .3); note(165, .4, .5) }, say: () => note(880, 0, .06, .06)
}
export const play = (n, ...a) => { if (on && S[n]) S[n](...a) }
// Vibration has its own switch (the owner asked). Until version 19 it went with the sounds, so whoever had those off keeps it off until they say otherwise. iPhones can't do it at all, and there the switch isn't shown
let shake = store.get('buzz'); if (shake === undefined) store.set('buzz', shake = on)
export const haptic = { can: !!navigator.vibrate && matchMedia('(any-pointer:coarse)').matches, get on() { return shake }, set(v) { shake = v; store.set('buzz', v) } }
export const buzz = p => { if (shake && navigator.vibrate) try { navigator.vibrate(p) } catch {} }
