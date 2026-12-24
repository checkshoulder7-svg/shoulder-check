// the same plot at every stage, from the side and from overhead, for a few cities
import { makeWorld } from '../src/world.js'
import * as G from '../src/engine.js'
window.CL_STILL = 1
await Promise.all(['700 40px Rubik', '800 40px Rubik', '600 40px Rubik', '500 30px Rubik', "40px 'Dela Gothic One'"].map(f => document.fonts.load(f)))
const q0 = new URLSearchParams(location.search), rows = (q0.get('c') || 'Sydney:0,Tokyo:4').split(',').map(t => t.split(':')), W = 1290, gap = 14, L = 28, cw = (W - 2 * L - 2 * gap) / 3 | 0, ch = 330, sheet = document.getElementById('o'), x = sheet.getContext('2d'), steps = ['For sale', 'Bought', 'Low-rise', 'Mid-rise', 'High-rise', 'Skyscraper']
const RH = 74 + 2 * (ch + 58); sheet.width = W; sheet.height = 24 + rows.length * (RH + 10); x.fillStyle = '#0a0b12'; x.fillRect(0, 0, W, sheet.height); let y = 24
for (const [name, col, top] of rows) {
  const cv = document.createElement('canvas'); cv.style.cssText = `position:fixed;left:0;top:0;width:${cw}px;height:${ch}px`; document.body.append(cv)
  const w = makeWorld(cv, {}), S = G.create(11); G.addPlayer(S, 'a', 'You', false); G.act(S, 'a', { t: 'bot' }, 0); G.act(S, 'a', { t: 'start' }, 0); S.players.forEach(p => { p.pos = 9; p.c = p.id === 'a' ? +col : +col ? 0 : 1 }); const i = G.at(name); w.W.dpr = 2; w.resize(); w.mode('play', true)
  x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#ece7f2'; x.font = "38px 'Dela Gothic One'"; x.fillText(name + (top ? ', from overhead' : ''), L, y + 30)
  steps.forEach((t, k) => {
    S.lots = {}; if (k > 0) for (const j of G.family(i)) if (j === i || k > 1) S.lots[j] = { o: 'a', l: Math.max(0, j === i ? k - 1 : k - 2), m: false }
    w.sync(S, true); if (top) w.setTop(1, true); else w.look(i, 2.3); for (let n = 0; n < 140; n++) w.step(1 / 30); if (!top) { const [a, b] = w.plot(i); Object.assign(w.view, { x: a, y: .74, z: b, s: 1.40, p: .60, f: 30, ox: 0, oy: 0 }); w.peek() } else { const [a, b] = w.plot(i); w.view.x = a; w.view.z = b + (Math.abs(b) > 3.4 ? Math.sign(b) * .55 : 0); w.view.s = 1.25; w.view.f = 26; w.peek() } w.draw()
    const X = L + (k % 3) * (cw + gap), Y = y + 64 + (k / 3 | 0) * (ch + 58); x.save(); x.beginPath(); x.roundRect(X, Y, cw, ch, 20); x.clip(); x.drawImage(cv, X, Y, cw, ch); x.restore(); x.fillStyle = '#b9b3c6'; x.font = '600 28px Rubik'; x.textAlign = 'center'; x.fillText(t, X + cw / 2, Y + ch + 26)
  }); w.stop(); cv.remove(); y += RH + 10
}
document.title = 'ok'
