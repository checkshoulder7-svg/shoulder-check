// The lie of the land: where the spaces, plots, streets and towers go. Units are board units; the city floor is 8 x 8 around the middle.
import { BOARD, N } from './engine.js'
export const T = 1.55, HALF = 4, S = HALF + T / 2, DEEP = 1.5 // depth of a space, half of everything inside them, middle of a corner, depth of a property's lot
export const CORNERS = [0, 9, 18, 27]
export const spot = i => i === 0 ? [-S, S, T, T] : i < 9 ? [-S, 4.5 - i, T, 1] : i === 9 ? [-S, -S, T, T] : i < 18 ? [i - 13.5, -S, 1, T] : i === 18 ? [S, -S, T, T] : i < 27 ? [S, i - 22.5, T, 1] : i === 27 ? [S, S, T, T] : [31.5 - i, S, 1, T]
export const side = i => i > 0 && i < 9 ? 3 : i > 9 && i < 18 ? 2 : i > 18 && i < 27 ? 1 : i > 27 ? 0 : -1 // which edge a space is on: 0 is nearest at the start of a game, then 1 on the right, 2 far away, 3 on the left
// Every property's lot runs inward from its space. PLOT[i] is [x, z] with d (how deep), rot (which way it faces) and notch (the inner corner it gives up, -1 left or 1 right).
// The first property on each side stands in a corner, where there's only room for a square; where two deep lots would meet, both give up the bit in between and it becomes a garden.
export const PLOT = {}, GARDENS = []
{ const along = i => { const [x, z] = spot(i); return side(i) % 2 ? z : x }, has = i => BOARD[i].p && side(i) >= 0, OUT = [[0, 1], [1, 0], [0, -1], [-1, 0]]
  const at = (s, a) => { for (let i = 0; i < N; i++) if (side(i) === s && Math.abs(along(i) - a) < .01) return i }
  for (let i = 0; i < N; i++) { const s = side(i); if (s < 0) continue; const a = along(i), [ox, oz] = OUT[s], d = Math.abs(a) > 3 ? 1 : DEEP, r = HALF - d / 2, x = ox ? ox * r : a, z = oz ? oz * r : a
    if (!has(i)) { if (Math.abs(a) < 3) GARDENS.push([x, z, ox ? d : 1, oz ? d : 1]); continue }
    const p = PLOT[i] = [x, z]; p.d = d; p.rot = [0, Math.PI / 2, Math.PI, -Math.PI / 2][s]; p.notch = 0
    if (Math.abs(Math.abs(a) - 2.5) < .01) { const next = ox ? (a > 0 ? 0 : 2) : (a > 0 ? 1 : 3), j = at(next, ox ? ox * 2.5 : oz * 2.5); if (has(j)) { p.notch = Math.sign(a) * [1, -1, -1, 1][s]; if (i < j) GARDENS.push([Math.sign(x) * 2.75, Math.sign(z) * 2.75, .5, .5]) } } } }
// Downtown: a roundabout in the middle, an avenue out to each side, and four small quarters of towers. It is kept low and small so that the properties are what you see.
// The tallest stand at the corners of the roundabout and the rows along the avenues stay lower, so it can be seen from all four sides.
export const IN = 2.29, RIM = 2.395, ROUND = 1.0, PLAZA = .85, CUT = 1.585, AW = .08, MAIN = .17
const E = [[-IN, -CUT - AW / 2], [-CUT + AW / 2, -MAIN / 2], [MAIN / 2, CUT - AW / 2], [CUT + AW / 2, IN]]
export const BLOCKS = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) BLOCKS.push([E[i][0], E[j][0], E[i][1], E[j][1]])
export const roofline = (x, z) => Math.min(2.6, .8 + 1.7 * Math.max(0, 2.4 - Math.max(Math.abs(x), Math.abs(z)))) // how high the camera has to stay to clear it all
const rand = s => () => { s = (s * 16807 + 11) % 2147483647; return (s & 0xffff) / 65536 }
export const LOTS = (() => { // [x, z, width, depth, height, kind]
  const r = rand(7213), L = [], tall = ['round', 'crown', 'oct', 'step', 'taper', 'fins'], mid = ['step', 'box', 'slab', 'oct', 'round', 'crown', 'wedge', 'box'], low = ['box', 'step', 'box', 'wedge', 'box', 'slab', 'box'], n = [0, 3, 1]
  const put = (x, z, w, d, h, k) => { const c = h > 1.15 ? 0 : h > .7 ? 1 : 2, A = [tall, mid, low][c]; L.push([x, z, w, d, h, k || A[n[c]++ % A.length]]) }, f = (a, b) => a + r() * (b - a)
  for (const [a, b, h, k] of [[-1, -1, 2.0, 'deco'], [1, -1, 2.35, 'peak'], [-1, 1, 1.85, 'twist'], [1, 1, 1.7, 'taper']]) {
    put(1.23 * a, 1.23 * b, .54, .54, h, k); put(1.33 * a, .70 * b, .36, .40, f(.58, .82)); put(.70 * a, 1.33 * b, .40, .36, f(.58, .82)); put(1.37 * a, .275 * b, .29, .33, f(.36, .50), 'box'); put(.275 * a, 1.37 * b, .33, .29, f(.36, .50), 'box')
    for (const [u, w, lo, hi] of [[.325, .46, .52, .72], [.845, .50, .62, .88], [1.335, .40, .95, 1.25]]) { put(u * a, 1.955 * b, w, .60 - r() * .05, f(lo, hi)); put(1.955 * a, u * b, .60 - r() * .05, w, f(lo, hi)) }
    put(1.965 * a, 1.965 * b, .60, .60, f(.80, 1.02))
  } return L
})()
export const TREES = [[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([a, b]) => [[.84, .84], [.70, .97], [.97, .70]].map(([x, z]) => [x * a, z * b]))
