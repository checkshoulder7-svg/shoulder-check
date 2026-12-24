import { makeWorld } from '../src/world.js'
import * as G from '../src/engine.js'
window.CL_STILL = 1
await Promise.all(['700 40px Rubik', '800 40px Rubik', '600 40px Rubik', "40px 'Dela Gothic One'"].map(f => document.fonts.load(f)))
const cv = document.getElementById('c'), q = new URLSearchParams(location.search), np = +(q.get('p') || 4), busy = q.get('s') || 'mid'
const w = makeWorld(cv, {}), S = G.create(11); G.addPlayer(S, 'a', 'You', false); for (let i = 1; i < np; i++) G.act(S, 'a', { t: 'bot' }, 0); G.act(S, 'a', { t: 'start' }, 0)
const ids = S.players.map(p => p.id); let k = 0
if (busy === 'steps') { const o = { 28: [0, 1], 29: [0, 2], 30: [0, 3], 32: [2, 4], 33: [2, 3], 34: [2, 4], 25: [1, 2], 23: [1, 2], 22: [1, 1], 1: [3, 2], 3: [3, 1], 4: [3, 1] }; for (const i in o) S.lots[i] = { o: ids[o[i][0] % np], l: o[i][1], m: false } }
else if (busy === 'late') { const o = { 1: [0, 2], 3: [0, 3], 4: [0, 2], 5: [2, 0], 6: [3, 1], 7: [3, 1], 10: [1, 0], 11: [3, 2], 12: [1, 4], 13: [1, 3], 14: [2, 0], 15: [1, 3], 16: [2, 0], 19: [0, 0], 22: [2, 1], 23: [2, 2], 24: [3, 0], 25: [1, 0], 28: [3, 0], 29: [3, 0], 31: [1, 0], 32: [0, 4], 33: [0, 3], 34: [0, 4] }; for (const i in o) S.lots[i] = { o: ids[o[i][0] % np], l: o[i][1], m: false } }
else if (busy !== 'new') for (const i of G.owns) { if ((i * 7) % 5 === 0 && busy === 'mid') continue; const g = G.BOARD[i].g ?? 7; S.lots[i] = { o: ids[(g + (busy === 'mid' ? k++ : 0)) % np], l: busy === 'mid' ? 0 : G.BOARD[i].b ? (g * 2 + i) % 5 : 0, m: i === 22 } }
S.players.forEach((p, i) => { p.pos = busy === 'steps' ? [12, 13, 19, 20, 11, 27][i] : [27, 4, 15, 33, 11, 27][i] }); if (busy !== 'new') S.players[2].held = 0; if (np > 4) S.players[4].held = 1
const [t, b, l, r] = (q.get('in') || '120,190,0,0').split(',').map(Number); w.insets(l, t, r, b, true); w.mode(q.get('m') || 'play', true); w.sync(S, true); if (q.get('top')) w.setTop(+q.get('top'), true); if (q.get('tilt')) w.lean(+q.get('tilt')); if (q.get('look')) w.look(+q.get('look'), +(q.get('k') || 4.4)); if (q.get('f')) w.follow(ids[+q.get('f')]); if (q.get('d')) { w.plaza(); w.roll(q.get('d').split(',').map(Number)) } if (q.get('m') === 'over') { w.party(ids[0], S) }
const T = +(q.get('t') || 3); if (!q.get('tilt')) for (let i = 0; i < T * 30; i++) w.step(1 / 30); const t0 = performance.now(); w.draw(); w.draw(); window.w = w; window.S = S; document.title = 'ok'
if (q.get('tokens')) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;background:linear-gradient(#23243a,#4a3038);display:grid;grid-template-columns:repeat(4,1fr)'; for (let i = 0; i < 8; i++) { const m = new Image(); m.src = w.portrait(i, i % 6, 420); m.style.width = '100%'; d.append(m) } document.body.append(d) }
