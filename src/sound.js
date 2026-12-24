import { store } from './net.js'
let ac, on = store.get('sound', true)
export const sound = { get on() { return on }, set(v) { on = v; store.set('sound', v) } }
const ctx = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac } catch { return null } }
export const wake = () => { if (on) ctx() }
function note(f, t, d, v = .12, type = 'sine', to) { const a = ctx(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), n = a.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.0008, n + d); o.connect(g).connect(a.destination); o.start(n); o.stop(n + d + .02) }
function tap(t, v = .2, f = 2200) { const a = ctx(); if (!a) return; const n = a.currentTime + t, b = a.createBuffer(1, a.sampleRate * .03, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(); q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 2; g.gain.value = v; s.buffer = b; s.connect(q).connect(g).connect(a.destination); s.start(n) }
const S = {
  dice: () => [0, .06, .13, .43, .47, .72, .76, .90, .98].forEach((t, i) => tap(t, .62 - i * .05, 1500 + (i % 3) * 520)), fly: () => { note(180, 0, 1.1, .07, 'triangle', 520); note(520, .75, .6, .05, 'triangle', 200) }, coin: () => { note(1180, 0, .09, .05); note(1570, .06, .12, .05) },
  step: k => { tap(0, .2, 700); if (k) note(230 * 1.0595 ** Math.min(14, k), 0, .09, .06, 'triangle') }, get: () => { note(660, 0, .12); note(990, .07, .2) }, lose: () => { note(330, 0, .14, .1); note(247, .08, .22, .1) },
  buy: () => { tap(0, .5, 500); note(392, .02, .25, .1, 'triangle') }, build: () => { tap(0, .5, 700); tap(.09, .5, 900) }, card: () => tap(0, .35, 3200),
  bid: () => note(587, 0, .09, .1, 'triangle'), sold: () => { tap(0, .7, 400); tap(.16, .8, 350) }, tow: () => note(300, 0, .5, .1, 'sawtooth', 110), turn: () => { note(523, 0, .12, .1); note(784, .1, .2, .1) },
  deal: () => { note(523, 0, .15); note(659, .08, .15); note(784, .16, .25) }, win: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .12, .4, .12, 'triangle')), out: () => { note(294, 0, .3); note(220, .2, .3); note(165, .4, .5) }, say: () => note(880, 0, .06, .06)
}
export const play = (n, k) => { if (on && S[n]) S[n](k) }
export const buzz = p => { if (on && navigator.vibrate) try { navigator.vibrate(p) } catch {} }
