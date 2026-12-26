// After the game (version 16, the owner liked the idea): how much everybody was worth all the way through, one sentence on how it was won, and a few awards. Reads the finished game, keeps nothing itself.
import * as G from './engine.js'
const B = G.BOARD, $ = G.money, top = o => Object.entries(o || {}).sort((a, b) => b[1] - a[1])[0]
export function story(D, nm) { // nm: a player's name, or "You"
  const H = D.hist || [], w = D.players.findIndex(p => p.rank === 1), p = D.players[w]; if (w < 0 || H.length < 4) return ''
  const up = h => h.slice(1).filter(v => v > 0), at = h => up(h).filter(v => v > h[w + 1]).length + 1, me = nm(p), was = me === 'You' ? 'were' : 'was'; let from = H[H.length - 1][0], low = 0
  for (let k = H.length - 1; k > 0 && at(H[k]) === 1; k--) from = H[k][0]
  for (const h of H.slice(0, -1)) if (h[0] >= 3 && up(h).length > 2 && at(h) === up(h).length) low = h[0]
  if (!low && H[0][0] > 0 && from <= H[1][0]) return '' // a game that was already going when version 16 came: nobody wrote down how it began
  return low ? `${me} ${was} last in round ${low} and still won.` : from <= 3 ? `${me} ${was} in front nearly all the way.` : `${me} took the lead in round ${from} and never gave it back.`
}
export function awards(D, nm) { // [title, sentence, whose piece, or which city]
  const T = D.tally, P = id => G.P(D, id), out = [], you = p => nm(p) === 'You', was = p => you(p) ? 'were' : 'was', on = (id, f) => { const p = P(id); if (p) out.push(f(p)) }; if (!T) return out
  const b = T.bill; if (b && P(b.to)) on(b.who, p => { const k = D.players.indexOf(p) + 1, h = (D.hist || []).find(h => h[0] === b.r); return ['Biggest bill', `${nm(p)} owed ${you(P(b.to)) ? 'you' : nm(P(b.to))} ${$(b.n)} for ${B[b.i].n} in round ${b.r}${p.out && h && !h[k] ? ', and that was that' : ''}.`, p] })
  const d = T.deal; if (d && P(d.from)) on(d.who, p => ['Trade of the game', `${nm(p)} got ${B[d.i].n} from ${you(P(d.from)) ? 'you' : nm(P(d.from))} in round ${d.r}. It made ${$(d.n)} after that.`, p])
  const c = top(Object.fromEntries(Object.entries(T.rent || {}).filter(([i]) => !d || +i !== +d.i))); if (c && c[1]) out.push(['Best address', `${B[c[0]].n} brought in ${$(c[1])} in rent.`, null, +c[0]])
  const s = top(T.slid); if (s && s[1]) on(s[0], p => ['Slipperiest', `${nm(p)} slipped out of ${$(s[1])} in rent.`, p])
  const h = top(T.held); if (h && h[1] > 1) on(h[0], p => ['Frequent flyer', `${nm(p)} ${was(p)} held at customs ${h[1] === 2 ? 'twice' : h[1] + ' times'}.`, p])
  const f = top(T.saved); if (f && f[1]) on(f[0], p => ['Friends in high places', `Free stays saved ${you(p) ? 'you' : nm(p)} ${$(f[1])}.`, p])
  const e = top(T.ed); if (e && e[1] > 1) on(e[0], p => ['Front page', `${nm(p)} picked ${e[1]} headlines.`, p])
  return out
}
// The chart. One line each in the player's own colour, ending in their piece, because some of the six colours are close for some eyes. The city lights are under the winner's line.
export function chart(D, W, H, col, pic) {
  const h = D.hist, n = h.length, w = D.players.findIndex(p => p.rank === 1), L = 34, R = 32, T = 14, F = 22, r0 = h[0][0], r1 = h[n - 1][0], x = k => L + (W - L - R) * (h[k][0] - r0) / Math.max(1, r1 - r0), top = Math.max(1, ...h.flatMap(q => q.slice(1)))
  const step = [2500, 5000, 1e4, 2e4, 25e3, 5e4, 1e5, 2e5, 5e5, 1e6].find(s => top / s <= 4) || top, max = Math.max(top * 1.04, step), y = v => H - F - (H - F - T) * v / max, f = v => v.toFixed(1)
  const end = i => { const k = h.findIndex((q, j) => j && !q[i + 1]); return k < 0 ? n - 1 : k }, path = i => h.slice(0, end(i) + 1).map((q, k) => `${k ? 'L' : 'M'}${f(x(k))} ${f(y(q[i + 1]))}`).join('')
  let s = 7, win = ''; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let u = L + 3; u < W - R; u += 7) for (let v = T; v < H - F - 3; v += 8) if (rnd() < .3) win += `<rect x="${f(u)}" y="${f(v)}" width="2.2" height="3" opacity="${(.3 + rnd() * .6).toFixed(2)}"/>`
  const ticks = []; for (let v = 0; v <= max; v += step) ticks.push(v); const every = [2, 5, 10, 20, 50].find(q => (r1 - r0) / q <= 6) || 100, rounds = []; for (let r = Math.ceil(r0 / every) * every; r <= r1; r += every) if (r) rounds.push(r)
  // the pieces at the ends of the lines, moved apart where they would sit on each other
  const ends = D.players.map((p, i) => ({ p, i, x: x(end(i)) + (end(i) === n - 1 ? 17 : 0), y: y(h[end(i)][i + 1]) - (end(i) === n - 1 ? 0 : 13), at: [x(end(i)), y(h[end(i)][i + 1])] })).sort((a, b) => a.y - b.y); for (let t = 0; t < 40; t++) for (let a = 0; a < ends.length; a++) for (let b = a + 1; b < ends.length; b++) { const p = ends[a], q = ends[b]; if (Math.abs(p.x - q.x) > 22) continue; const o = 23 - Math.abs(q.y - p.y); if (o > 0) { p.y = Math.max(T - 4, p.y - o / 2); q.y = Math.min(H - F - 9, q.y + o / 2); if (23 - Math.abs(q.y - p.y) > .5) p.x < W - R ? (p.x -= 6) : (p.y -= 1) } }
  const svg = `<svg class="ch" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" tabindex="0" role="img" aria-label="What everybody was worth, round by round"><defs><clipPath id="chw"><path d="${path(w)}L${f(x(end(w)))} ${H - F}L${L} ${H - F}Z"/></clipPath></defs>
  ${ticks.map(v => `<path class="gr" d="M${L} ${f(y(v))}H${W - R}"/><text class="tk" x="${L - 6}" y="${f(y(v) + 4)}" text-anchor="end">${v ? G.money(v).replace('$', '') : '0'}</text>`).join('')}${rounds.map(r => `<text class="tk" x="${f(L + (W - L - R) * (r - r0) / Math.max(1, r1 - r0))}" y="${H - 7}" text-anchor="middle">${r}</text>`).join('')}
  <g clip-path="url(#chw)"><rect x="${L}" y="0" width="${W - L - R}" height="${H - F}" fill="${col(D.players[w])}" opacity=".09"/><g fill="#ffd08a" opacity=".55">${win}</g></g>
  <path class="cur" d="M0 ${T - 8}V${H - F}" hidden/>${D.players.map((p, i) => i).sort((a, b) => (a === w) - (b === w)).map(i => `<g class="ln" data-p="${D.players[i].id}"><path class="un" d="${path(i)}"/><path d="${path(i)}" stroke="${col(D.players[i])}" stroke-width="${i === w ? 2.6 : 2}"/><circle class="dt" r="4.5" fill="${col(D.players[i])}" hidden/></g>`).join('')}
  ${ends.map(e => `<g class="ln" data-p="${e.p.id}">${Math.hypot(e.x - 17 - e.at[0], e.y - e.at[1]) > 7 && e.p.out === false ? `<path class="lead" d="M${f(e.at[0] + 3)} ${f(e.at[1])}L${f(e.x - 11)} ${f(e.y)}"/>` : ''}${e.p.out ? `<path class="x" d="M${f(e.at[0] - 3.5)} ${f(e.at[1] - 3.5)}l7 7m0-7l-7 7" stroke="${col(e.p)}"/>` : ''}<image href="${pic(e.p)}" x="${f(e.x - 13)}" y="${f(e.y - 15)}" width="26" height="26"/></g>`).join('')}</svg>`
  return { svg, n, x, y, val: (k, i) => h[k][i + 1], round: k => h[k][0], alive: (k, i) => k <= end(i), near: px => { let b = 0; for (let k = 1; k < n; k++) if (Math.abs(x(k) - px) < Math.abs(x(b) - px)) b = k; return b } }
}
