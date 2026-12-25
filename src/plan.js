// The lie of the land: where the spaces, plots, streets and towers go. Units are board units; the city floor is 8 x 8 around the middle.
import { BOARD, N } from './engine.js'
export const T = 1.35, HALF = 4, S = HALF + T / 2 // depth of a space, half the city, middle of a corner
export const CORNERS = [0, 9, 18, 27]
export const spot = i => i === 0 ? [-S, S, T, T] : i < 9 ? [-S, 4.5 - i, T, 1] : i === 9 ? [-S, -S, T, T] : i < 18 ? [i - 13.5, -S, 1, T] : i === 18 ? [S, -S, T, T] : i < 27 ? [S, i - 22.5, T, 1] : i === 27 ? [S, S, T, T] : [31.5 - i, S, 1, T]
export const side = i => i > 0 && i < 9 ? 3 : i > 9 && i < 18 ? 2 : i > 18 && i < 27 ? 1 : i > 27 ? 0 : -1 // which edge a space is on: 0 is nearest at the start of a game, then 1 on the right, 2 far away, 3 on the left
export const PLOT = {}; for (let i = 0; i < N; i++) if (BOARD[i].p) { const [x, z] = spot(i), k = v => Math.max(-3.5, Math.min(3.5, v)); PLOT[i] = [k(x), k(z)] }
// Downtown fills everything inside the plots: five blocks by five, with narrow avenues between and one street all the way round.
export const IN = 2.81, RIM = 2.925, AX = [-1.67, -.57, .55, 1.62], AZ = [-1.60, -.55, .57, 1.68], AW = .125
// How tall it may get at a place. It steps up to the middle, so from any side the far spaces can still be seen over it.
export const cap = (x, z) => .84 + 1.56 * Math.max(0, 2.6 - Math.max(Math.abs(x), Math.abs(z)))
const rand = s => () => { s = (s * 16807 + 11) % 2147483647; return (s & 0xffff) / 65536 }
const cut = (a, k) => [k ? a[k - 1] + AW / 2 : -IN, k < 4 ? a[k] - AW / 2 : IN]
export const BLOCKS = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const [a, b] = cut(AX, i), [c, d] = cut(AZ, j); BLOCKS.push([a, c, b, d]) }
export const PARK = 8 // the one block left green
// 4 four towers, 6 slim ones in two rows, L one big and two small, t one alone, w a pair, T the tallest of all, p the park
const MAP = ['64L46', 'LwtLp', '4LTt4', '6t4wL', 'L6L46'].join('')
export const LOTS = (() => { // [x, z, width, depth, height, kind]
  const r = rand(7213), L = [], tall = ['deco', 'taper', 'twist', 'round', 'crown', 'oct', 'fins', 'step'], mid = ['step', 'box', 'slab', 'oct', 'round', 'crown', 'wedge', 'box'], low = ['box', 'step', 'box', 'wedge', 'box', 'slab', 'box'], n = [0, 3, 1]
  const put = (x, z, w, d, f, k) => { const h = cap(x, z) * f, c = h > 1.75 ? 0 : h > .95 ? 1 : 2, A = [tall, mid, low][c]; L.push([x, z, w, d, h, k || A[n[c]++ % A.length]]) }
  BLOCKS.forEach(([a, c, b, d], q) => {
    const m = MAP[q], w = b - a, e = d - c, x = u => a + w * u, z = v => c + e * v, g = .030, j = () => (r() - .5) * .02, f = (lo, hi) => lo + r() * (hi - lo)
    if (m === '4') for (const v of [.25, .75]) for (const u of [.25, .75]) put(x(u) + j(), z(v) + j(), w / 2 - g - r() * .05, e / 2 - g - r() * .05, f(.62, 1))
    if (m === '6') { const across = w > e; for (const v of [.25, .75]) for (const u of [1 / 6, .5, 5 / 6]) put(x(across ? u : v), z(across ? v : u), (across ? w / 3 : w / 2) - g - r() * .03, (across ? e / 2 : e / 3) - g - r() * .03, f(.46, .98)) }
    if (m === 'L') { const s = r() > .5 ? 1 : 0, k = v => s ? 1 - v : v; put(x(k(.31)), z(.5), w * .60 - g, e * .66 - g, f(.88, 1)); put(x(k(.81)), z(.25), w * .37 - g, e * .5 - g, f(.5, .8)); put(x(k(.81)), z(.75), w * .37 - g, e * .5 - g, f(.55, .9)); put(x(k(.31)), z(.91), w * .60 - g, e * .15, .22, 'box'); put(x(k(.31)), z(.09), w * .60 - g, e * .15, .26, 'box') }
    if (m === 't') { put(x(.5), z(.5), w * .60, e * .60, f(.92, 1.02)); for (const [u, v, k, l] of [[.09, .5, .16, 1], [.91, .5, .16, 1], [.5, .09, .60, .16], [.5, .91, .60, .16]]) put(x(u), z(v), w * k - .02, e * l - .02, f(.14, .24), 'box') }
    if (m === 'w') { L.push([x(.5), z(.5), w, e, cap(x(.5), z(.5)) * .96, 'twins']) }
    if (m === 'T') L.push([x(.5), z(.5), w, e, cap(0, 0), 'peak'])
    if (m === 'p') L.push([x(.5), z(.5), w, e, .16, 'park'])
  }); return L
})()
