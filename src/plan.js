// The lie of the land: where the spaces, plots, streets and towers go. Units are board units; the city floor is 8 x 8 around the middle.
import { BOARD, N } from './engine.js'
// A property is a long strip running in from the edge. First its space, two units long: the name and price on the outer half, the picture on the inner half, where pieces stand.
// Then its lot, where the buildings go. Every other space is only as deep as a corner.
export const T = 1.5, HALF = 4, S = HALF + T / 2, EXT = .5, DEEP = 1.2 // how deep a corner is, half of everything inside the corners, middle of a corner, how much further in a property's space reaches, how deep its lot is
export const CORNERS = [0, 9, 18, 27]
export const side = i => i > 0 && i < 9 ? 3 : i > 9 && i < 18 ? 2 : i > 18 && i < 27 ? 1 : i > 27 ? 0 : -1 // which edge a space is on: 0 is nearest at the start of a game, then 1 on the right, 2 far away, 3 on the left
export const OUT = [[0, 1], [1, 0], [0, -1], [-1, 0]] // the way out from the middle, for each edge
const along = i => i < 9 ? 4.5 - i : i < 18 ? i - 13.5 : i < 27 ? i - 22.5 : 31.5 - i, reach = i => BOARD[i].p ? EXT : 0
const put = (i, r, a = along(i)) => { const [x, z] = OUT[side(i)]; return x ? [x * r, a] : [a, z * r] }
export const spot = i => { const c = CORNERS.indexOf(i); if (c >= 0) return [c < 2 ? -S : S, c % 3 ? -S : S, T, T]; const e = reach(i), d = T + e, [x, z] = put(i, HALF + (T - e) / 2); return side(i) % 2 ? [x, z, d, 1] : [x, z, 1, d] } // [x, z, width, depth] of a space
export const stand = i => CORNERS.includes(i) ? spot(i).slice(0, 2) : put(i, BOARD[i].p ? HALF - EXT + .5 : HALF + .62) // where a piece on its own stands: on the picture
// PLOT[i] is a lot: [x, z] with d (how deep), rot (which way it faces) and cut. The first property on each side stands in a corner, where there's only room for a shallow one.
// Where lots from two sides would run into each other they meet on the diagonal, like blocks either side of a slanted street: cut is -1 or 1 for the inner corner that is sliced off.
export const PLOT = {}, GARDENS = [], CUTOFF = HALF - 1 - (HALF - EXT - DEEP)
for (let i = 0; i < N; i++) { const s = side(i); if (s < 0) continue; const a = along(i), far = Math.abs(a) > 3
  if (!BOARD[i].p) { if (!far) { const near = Math.abs(a) > 2, d = near ? 1 : EXT + DEEP, [x, z] = put(i, HALF - d / 2); GARDENS.push([x, z, s % 2 ? d : 1, s % 2 ? 1 : d]) } continue }
  const d = far ? 1 - EXT : DEEP, p = PLOT[i] = put(i, HALF - EXT - d / 2); p.d = d; p.rot = [0, Math.PI / 2, Math.PI, -Math.PI / 2][s]; p.cut = 0
  if (Math.abs(a) > 2 && !far) { const [ox] = OUT[s], next = ox ? (a > 0 ? 0 : 2) : (a > 0 ? 1 : 3); for (let j = 0; j < N; j++) if (side(j) === next && Math.abs(Math.abs(along(j)) - 2.5) < .01 && Math.sign(along(j)) === (ox || OUT[s][1]) && BOARD[j].p) p.cut = Math.sign(a) * [1, -1, -1, 1][s] } }
// Downtown: a roundabout in the middle, an avenue out to each side, and four small quarters of towers. It is kept low and small so that the properties are what you see.
// The tallest stand at the corners of the roundabout and the rows along the avenues stay lower, so it can be seen from all four sides.
const K = .905 // everything downtown is drawn up at full size and then shrunk to fit
// The island is where the dice land and it has to hold two of them rolling, so the roundabout keeps its own size: island, kerb, road, pavement.
export const PLAZA = .95, ROUND = 1.0875, ROAD = 1.19, PAVE = 1.265
export const IN = 2.29 * K, RIM = 2.395 * K, CUT = 1.585 * K, AW = .08 * K, MAIN = .17 * K
const E = [[-IN, -CUT - AW / 2], [-CUT + AW / 2, -MAIN / 2], [MAIN / 2, CUT - AW / 2], [CUT + AW / 2, IN]]
export const BLOCKS = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) BLOCKS.push([E[i][0], E[j][0], E[i][1], E[j][1]])
export const roofline = (x, z) => Math.min(2.2, .75 + 1.7 * Math.max(0, 2.2 - Math.max(Math.abs(x), Math.abs(z)))) // how high the camera has to stay to clear it all
const rand = s => () => { s = (s * 16807 + 11) % 2147483647; return (s & 0xffff) / 65536 }
export const LOTS = (() => { // [x, z, width, depth, height, kind]
  const r = rand(7213), L = [], tall = ['round', 'crown', 'oct', 'step', 'taper', 'fins'], mid = ['step', 'box', 'slab', 'oct', 'round', 'crown', 'wedge', 'box'], low = ['box', 'step', 'box', 'wedge', 'box', 'slab', 'box'], n = [0, 3, 1]
  const put = (x, z, w, d, h, k) => { const c = h > 1.15 ? 0 : h > .7 ? 1 : 2, A = [tall, mid, low][c]; L.push([x, z, w, d, h, k || A[n[c]++ % A.length]]) }, f = (a, b) => a + r() * (b - a)
  for (const [a, b, h, k] of [[-1, -1, 2.0, 'deco'], [1, -1, 2.35, 'peak'], [-1, 1, 1.85, 'twist'], [1, 1, 1.7, 'taper']]) {
    put(1.27 * a, 1.27 * b, .52, .52, h, k); put(1.412 * a, .724 * b, .2265, .3425, f(.58, .82)); put(.724 * a, 1.412 * b, .3425, .2265, f(.58, .82)); r(); r() // nothing stands beside the avenues here, only trees
    for (const [u, w, lo, hi] of [[.325, .46, .52, .72], [.845, .50, .62, .88], [1.335, .40, .95, 1.25]]) { put(u * a, 1.955 * b, w, .60 - r() * .05, f(lo, hi)); put(1.955 * a, u * b, .60 - r() * .05, w, f(lo, hi)) }
    put(1.965 * a, 1.965 * b, .60, .60, f(.80, 1.02))
  } return L.map(([x, z, w, d, h, k]) => [x * K, z * K, w * K, d * K, h * .84, k])
})()
export const TREES = [[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([a, b]) => [[1.01, .745], [1.30, .19], [1.285, .375]].flatMap(([x, z]) => [[x * a, z * b], [z * a, x * b]]))
