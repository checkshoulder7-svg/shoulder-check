// The lie of the land: where the spaces, plots, streets and towers go. Units are board units; the city floor is 8 x 8 around the middle.
import { BOARD, N } from './engine.js'
export const T = 1.35, HALF = 4, S = HALF + T / 2 // depth of a space, half the city, middle of a corner
export const CORNERS = [0, 9, 18, 27]
export const spot = i => i === 0 ? [-S, S, T, T] : i < 9 ? [-S, 4.5 - i, T, 1] : i === 9 ? [-S, -S, T, T] : i < 18 ? [i - 13.5, -S, 1, T] : i === 18 ? [S, -S, T, T] : i < 27 ? [S, i - 22.5, T, 1] : i === 27 ? [S, S, T, T] : [31.5 - i, S, 1, T]
export const side = i => i > 0 && i < 9 ? 3 : i > 9 && i < 18 ? 2 : i > 18 && i < 27 ? 1 : i > 27 ? 0 : -1 // which edge a space is on: 0 is nearest at the start of a game, then 1 on the right, 2 far away, 3 on the left
export const PLOT = {}; for (let i = 0; i < N; i++) if (BOARD[i].p) { const [x, z] = spot(i), k = v => Math.max(-3.5, Math.min(3.5, v)); PLOT[i] = [k(x), k(z)] }
// Downtown: a roundabout in the middle, a wide avenue out to each side, and four quarters packed with towers.
// The tall ones stand at the corners of the roundabout and the rows along the avenues stay lower, so it can be seen from all four sides. The outermost row stays under 1.5, or it would lean over the plots when seen from straight above.
export const IN = 2.81, RIM = 2.925, ROUND = 1.10, PLAZA = .94, CUT = 1.62, AW = .125, MAIN = .19
const E = [[-IN, -CUT - AW / 2], [-CUT + AW / 2, -MAIN / 2], [MAIN / 2, CUT - AW / 2], [CUT + AW / 2, IN]]
export const BLOCKS = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) BLOCKS.push([E[i][0], E[j][0], E[i][1], E[j][1]])
export const roofline = (x, z) => Math.min(4.7, .9 + 2.5 * Math.max(0, 2.9 - Math.max(Math.abs(x), Math.abs(z)))) // how high the camera has to stay to clear it all
const rand = s => () => { s = (s * 16807 + 11) % 2147483647; return (s & 0xffff) / 65536 }
export const LOTS = (() => { // [x, z, width, depth, height, kind]
  const r = rand(7213), L = [], tall = ['round', 'crown', 'oct', 'fins', 'taper', 'step', 'twist', 'deco'], mid = ['step', 'box', 'slab', 'oct', 'round', 'crown', 'wedge', 'box'], low = ['box', 'step', 'box', 'wedge', 'box', 'slab', 'box'], n = [0, 3, 1]
  const put = (x, z, w, d, h, k) => { const c = h > 1.85 ? 0 : h > .95 ? 1 : 2, A = [tall, mid, low][c]; L.push([x, z, w, d, h, k || A[n[c]++ % A.length]]) }, f = (a, b) => a + r() * (b - a)
  // the four that stand over the roundabout, each its own shape
  const four = [[-1, -1, 3.75, 'deco'], [1, -1, 4.45, 'peak'], [-1, 1, 3.45, 'twist'], [1, 1, 3.15, 'taper']]
  for (const [a, b, h, k] of four) {
    const e = k === 'peak' ? .58 : .50; put(1.27 * a, 1.27 * b, e, e, h, k)
    put(1.385 * a, .72 * b, .32, .42, f(.70, .95)); put(.72 * a, 1.385 * b, .42, .32, f(.70, .95)); put(1.43 * a, .28 * b, .235, .33, f(.42, .60), 'box'); put(.28 * a, 1.43 * b, .33, .235, f(.42, .60), 'box')
    // the rows along each avenue: low by the avenue, taller toward the corner, and rising as they go out
    for (const [u, w, lo, hi] of [[.335, .455, 0, 1], [.825, .455, 1, 1], [1.315, .455, 2, 1]]) for (const [v, near] of [[1.96, 1], [2.53, 0]]) { const h = lo === 2 ? near ? f(2.05, 2.75) : f(1.20, 1.48) : near ? f(.80, 1.10) : f(1.05, 1.42); put(u * a, v * b, w - r() * .04, .53 - r() * .04, h); put(v * a, u * b, .53 - r() * .04, w - r() * .04, h * f(.86, 1.08)) }
    // the corner of the city
    put(1.965 * a, 1.965 * b, .53, .53, f(2.6, 3.25)); put(2.53 * a, 1.965 * b, .53, .53, f(1.25, 1.5)); put(1.965 * a, 2.53 * b, .53, .53, f(1.25, 1.5)); put(2.53 * a, 2.53 * b, .53, .53, f(.95, 1.25))
  } return L
})()
export const TREES = [[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([a, b]) => [[.93, .93], [.79, 1.06], [1.06, .79]].map(([x, z]) => [x * a, z * b]))
