// The buildings on the plots, and the dice. The pieces are in charms.js.
import { CircleGeometry, Quaternion, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { KIND } from './city.js'
import { BOARD } from './engine.js'
import { GARDENS, CUTOFF } from './plan.js'
import { soil, hues, mix } from './faces.js'
import { Geo, M, rgb, FLAT, WIN, GLOW, SHINE, EDGE, ROOF, LEAF, SOIL } from './geo.js'

// ---- the plots ----
const rand = s => () => { s = (s * 16807 + 11) % 2147483647; return (s & 0xffff) / 65536 }
const WALL = ['#2f3644', '#382f3a', '#3a302f', '#363229', '#2d3547', '#3a322c', '#2f3a3a', '#34303f'].map(rgb), TOP = ['#3d4656', '#473d49', '#493e3c', '#454036', '#3b4559', '#494038', '#3d4a4a', '#433e52'].map(rgb)
const PATH = rgb('#262833'), LAMP = rgb('#d9a86c'), DOOR = rgb('#c99a66'), STONE = rgb('#44444f'), EARTH = rgb('#14161d'), LAWN = rgb('#10181a')
const tree = (g, x, z, h = .2, c = 0) => { const L = [rgb('#2b5148'), rgb('#355840'), rgb('#264948')][c % 3]; g.rod([x, 0, z], [x, h * .45, z], h * .05, rgb('#2c2425'), FLAT, 5); g.turn([[h * .30, 1e-5], [h * .40, h * .30], [h * .62, h * .36], [h * .86, h * .22], [h, 1e-5]].map(([y, r]) => [y, r, r, x, z]), 7, L, LEAF) }
// How a lot fills in: -1 nobody owns it, 0 to .99 bought (more goes up as you own more of the set), then the four building steps.
export const heightOf = l => l < 0 ? .12 : l < 1 ? .20 : [0, .40, .74, 1.24, 1.80][l]
// [across, in or out (out is toward the space), width, depth, height]: on a full lot, on one with its inner right corner sliced off, and on the shallow ones in the corners
const FILL = {
  long: { 0: [[[-.24, .36, .36, .30, .15], [.23, .34, .36, .34, .19]], [[-.25, -.04, .34, .32, .16], [.24, -.08, .34, .30, .13]], [[-.22, -.40, .38, .26, .17], [.25, -.40, .32, .26, .14]]],
    1: [[-.28, .38, .32, .30, .32], [.08, .40, .30, .26, .42], [.355, .35, .19, .34, .28], [-.28, 0, .32, .36, .38], [.10, .02, .32, .36, .30], [.365, -.05, .17, .34, .38], [-.22, -.40, .42, .28, .42], [.24, -.40, .40, .26, .30]],
    2: [[-.25, .36, .38, .34, .58], [.22, .38, .42, .30, .76], [-.29, -.04, .30, .36, .68], [.14, -.02, .44, .34, .52], [-.22, -.42, .44, .24, .50], [.27, -.41, .34, .26, .74]],
    3: [[-.36, .47, .17, .16, .46], [.36, .47, .18, .16, .36], [-.24, -.42, .38, .24, .60], [.24, -.42, .36, .24, .46]], 4: [[-.37, .485, .15, .13, .42], [.365, .485, .17, .13, .54], [-.25, -.445, .36, .20, .74], [.25, -.445, .34, .20, .60]] },
  cut: { 0: [[[-.24, .36, .36, .30, .15], [.23, .36, .36, .30, .19]], [[-.26, -.02, .34, .30, .16]], [[-.34, -.38, .20, .28, .14], [.10, .06, .24, .20, .13]]],
    1: [[-.28, .38, .32, .30, .32], [.08, .40, .30, .26, .42], [.355, .36, .19, .30, .28], [-.29, 0, .30, .36, .38], [.04, .07, .26, .28, .30], [-.34, -.38, .20, .30, .42]],
    2: [[-.25, .36, .38, .34, .58], [.22, .38, .42, .30, .76], [-.28, -.04, .32, .36, .68], [.06, .07, .26, .26, .52], [-.35, -.39, .18, .28, .50]],
    3: [[.34, .42, .18, .20, .46], [-.36, -.36, .18, .30, .58], [-.14, -.24, .18, .13, .40]], 4: [[.33, .45, .20, .17, .58], [-.36, -.38, .17, .28, .74], [.34, .24, .17, .13, .42]] },
  short: { 0: [[[-.28, 0, .28, .28, .15]], [[.06, 0, .28, .30, .19]], [[.34, 0, .18, .28, .13]]], 1: [[-.32, 0, .24, .34, .32], [-.05, 0, .24, .34, .42], [.175, 0, .16, .34, .30], [.365, 0, .16, .34, .38]],
    2: [[-.30, 0, .28, .36, .60], [.02, 0, .28, .36, .76], [.32, 0, .24, .36, .54]], 3: [[-.35, 0, .20, .34, .50], [.35, 0, .20, .34, .62]], 4: [[-.36, 0, .18, .34, .66], [.36, 0, .18, .34, .80]] }
}
const TOWER = { long: [[0, .08, .50, 1.02], [0, .06, .55, 1.56]], cut: [[-.12, .17, .44, 1.02], [-.14, .17, .46, 1.56]], short: [[0, 0, .34, .94], [0, 0, .34, 1.40]] } // [across, in or out, width, height] of the big one on high-rise and skyscraper lots
const GREEN = { long: [[[-.27, .30], [.29, -.10], [-.20, -.38]], [[.28, .34], [-.28, .02], [.22, -.36]], [[-.05, .34], [.28, .04], [-.28, -.24]]], cut: [[[-.27, .32], [.24, .30], [-.30, -.30]]], short: [[[-.27, .04], [.31, -.03]], [[.24, .05], [-.08, -.04]]] }
const TALL = ['step', 'fins', 'round', 'deco', 'slab', 'twist', 'taper', 'crown'] // the shape each set of cities builds up to
// the land itself: a thin slab, the same colour as the space it belongs to. The number tells the shader which edges have a neighbour and need no line.
const land = (g, p, col) => { const hw = .465, hd = (p.d - .07) / 2, H = .030, dark = col.map(v => v * .5), sheet = (x, z, x1, z1, m) => { g.box((x + x1) / 2, 0, (z + z1) / 2, x1 - x, H, z1 - z, dark, SOIL, 15, col, SOIL); const q = g.f.length; for (let k = 1; k <= 4; k++) g.f[q - k * 4 + 3] = m }
  if (!p.cut) return sheet(-hw, -hd, hw, hd, 0)
  const c = p.cut, k = .5 - (-p.d / 2 + CUTOFF) - .07, cz = hw - k, cx = k - hd, R = (a, b) => c > 0 ? [a, b] : [-b, -a] // the slanted edge runs along z = x - k, with half a street taken off
  { const [a, b] = R(-hw, hw); sheet(a, cz, b, hd, 8) } { const [a, b] = R(-hw, cx); sheet(a, -hd, b, cz, 4 | (c > 0 ? 2 : 1)) }
  const P = [[cx, cz], [hw, cz], [cx, -hd]].map(([x, z]) => [c * x, H, z]), far = (hw - cx) / Math.SQRT2, n = P.map(([x, y, z], i) => g.v(x, y, z, 0, 1, 0, col, i ? 0 : far, 9, 99, 99, SOIL, 14)); c > 0 ? g.i.push(n[0], n[1], n[2]) : g.i.push(n[0], n[2], n[1]); const [, A, B] = P; c > 0 ? g.quad([B[0], 0, B[2]], [A[0], 0, A[2]], A, B, dark, SOIL, 15) : g.quad([A[0], 0, A[2]], [B[0], 0, B[2]], B, A, dark, SOIL, 15)
}
const kindOf = p => p.d < 1 ? 'short' : p.cut ? 'cut' : 'long'
export function district(set, l, seed, p) { // everything on one city's lot
  const g = new Geo(), r = rand(seed * 977 + 5), c = WALL[set], t = TOP[set], s = seed * 3, kind = kindOf(p), F = FILL[kind], m = p.cut < 0 ? -1 : 1, green = P => P.forEach(([x, z], i) => tree(g, x * m, z, .13 + r() * .06, seed + i))
  const put = L => L.forEach(([x, z, w, d, h], i) => { x *= m; h *= .92 + r() * .16; const q = h > .36 && (i + seed) % 3 === 0; g.box(x, .030, z, w, q ? h * .66 : h, d, c, WIN, s + i * 5, t, ROOF); if (q) g.box(x - w * .10, .030 + h * .66, z - d * .10, w * .72, h * .34, d * .72, c, WIN, s + i * 5 + 2, t, ROOF) })
  land(g, p, rgb(soil(seed)))
  if (l < 0) { green(GREEN[kind][seed % GREEN[kind].length]); return g.build() } // an empty lot, waiting
  if (l < 1) { const n = Math.round(l * 3) + 1; F[0].slice(0, n).forEach(put); if (n === 1 && kind !== 'short') green(kind === 'long' ? [[-.20, -.06], [.31, -.34], [-.22, -.42]] : [[-.28, -.10], [-.34, -.40]]); return g.build() }
  put(F[l]); if (l < 3) return g.build()
  const [x, z, w, h] = TOWER[kind][l - 3], X = x * m, deep = Math.min(w * 1.24, p.d - .08); g.box(X, .030, z, w * 1.30, .11, deep, c, WIN, s, t, ROOF); g.with(M(X, .14, z), () => KIND[TALL[set]](g, w, w, h, c, t, s, ROOF)); g.box(X, .036, z + deep / 2 + .004, .16, .05, .008, DOOR, GLOW); return g.build()
}
export function gardens() { const g = new Geo(), r = rand(41); GARDENS.forEach(([x, z, w, d], k) => { g.box(x, .014, z, w - .07, .024, d - .07, LAWN, SOIL, 15); const n = Math.round(w * d * 7); for (let i = 0; i < n; i++) tree(g, x + (r() - .5) * (w - .3), z + (r() - .5) * (d - .3), .12 + r() * .09, i + k) }); return g.build() }
export function kiosk(i, p) { // the station, the shop, the airfield and the pier
  const n = BOARD[i].n, g = new Geo(), w = rgb('#3b4052'), r = rgb('#525a72'), dark = rgb('#23242f'), trim = rgb(mix(hues(i)[2], '#0f1119', .30)), long = p.d > 1; land(g, p, rgb(soil(i)))
  if (long) { [[-.23, -.47, .40, .15, .13], [.24, -.47, .34, .15, .10]].forEach(([x, z, a, b, h], n) => g.box(x, .030, z, a, h, b, w, WIN, i + n * 3, r, ROOF)) } else { [[-.35, .02, .18, .28, .14], [.36, -.02, .17, .30, .18]].forEach(([x, z, a, b, h], n) => g.box(x, .030, z, a, h, b, w, WIN, i + n * 3, r, ROOF)) }
  g.with(long ? M(0, 0, .10) : M(0, .014, 0, 0, 0, 0, .52), () => {
  if (n === 'Night Train') { for (const z of [-.30, .30]) g.box(0, .034, z, .94, .012, .10, dark, FLAT); for (let a = -4; a < 5; a++) for (const z of [-.30, .30]) g.box(a * .1, .044, z, .03, .006, .13, STONE, FLAT); g.box(0, .034, 0, .66, .17, .34, w, WIN, 3, r, ROOF); const V = [], q = 12; for (let a = 0; a <= q; a++) { const t = a / q * Math.PI; V.push([Math.cos(t) * .25, .20 + Math.sin(t) * .21]) } for (let a = 0; a < q; a++) g.quad([-.36, V[a][1], V[a][0]], [.36, V[a][1], V[a][0]], [.36, V[a + 1][1], V[a + 1][0]], [-.36, V[a + 1][1], V[a + 1][0]], a % 3 === 1 ? rgb('#7d6550') : r, a % 3 === 1 ? FLAT : ROOF); for (const s of [1, -1]) for (let a = 1; a < q; a++) s > 0 ? g.tri([.355, .20, .25], [.355, V[a + 1][1], V[a + 1][0]], [.355, V[a][1], V[a][0]], LAMP, GLOW) : g.tri([-.355, .20, .25], [-.355, V[a][1], V[a][0]], [-.355, V[a + 1][1], V[a + 1][0]], LAMP, GLOW); for (const q of [-.22, 0, .22]) g.box(q, .04, .172, .10, .11, .012, DOOR, GLOW); for (const [x, c] of [[-.26, trim], [.02, trim], [.30, trim]]) { g.box(x, .05, .30, .25, .10, .10, trim, SHINE); g.box(x, .088, .352, .19, .035, .004, LAMP, GLOW) } }
  else if (n === 'Duty Free') { g.box(0, .034, -.04, .74, .20, .62, w, WIN, 5, r, ROOF); g.box(0, .034, .275, .50, .13, .02, LAMP, GLOW); g.box(0, .17, .32, .78, .025, .14, trim, SHINE); g.box(0, .234, -.06, .48, .14, .40, w, WIN, 8, r, ROOF); g.with(M(0, .55, -.06, 0, .785, 0), () => { g.turn([[-.17, 1e-5], [.04, .17], [.11, .11], [.11, 1e-5]], 6, trim, SHINE, 0, true) }); g.rod([0, .37, -.06], [0, .40, -.06], .02, STONE, FLAT, 6) }
  else if (n === 'Red-eye') { g.box(0, .034, .22, .92, .008, .30, dark, FLAT); for (let a = -3; a < 4; a++) g.box(a * .13, .043, .22, .06, .004, .016, LAMP, GLOW); g.box(-.10, .034, -.24, .66, .15, .28, w, WIN, 4, r, ROOF); g.turn([[.034, .055], [.42, .045]].map(([y, q]) => [y, q, q, .33, -.24]), 10, w, EDGE); g.turn([[.42, .05], [.46, .10], [.53, .10], [.53, .05]].map(([y, q]) => [y, q, q, .33, -.24]), 12, DOOR, GLOW); g.turn([[.53, .115], [.555, .115], [.58, 1e-5]].map(([y, q]) => [y, q, q, .33, -.24]), 12, trim, SHINE); g.with(M(-.08, .085, .20, 0, .5, 0), () => { g.loft([[-.24, .01, 0, .008], [-.18, 0, 0, .032], [.12, 0, 0, .034], [.20, .01, 0, .012]].map(([z, y, , a]) => [0, y, z, a]), 8, rgb('#c9cbd8'), SHINE); for (const s of [1, -1]) { const A = [s * .02, 0, .06], B = [s * .24, .01, -.06], C = [s * .24, .01, -.10], D = [s * .02, 0, -.05]; g.quad(A, B, C, D, trim, SHINE); g.quad(D, C, B, A, trim, SHINE) } g.tri([0, .02, -.14], [0, .13, -.23], [0, .02, -.23], trim, SHINE, 0, 1) }) }
  else { g.box(0, .034, .16, .92, .006, .58, rgb('#152334'), FLAT); g.box(-.14, .034, -.32, .56, .15, .22, w, WIN, 6, r, ROOF); g.box(.30, .034, -.10, .10, .035, .50, STONE, EDGE); for (const z of [-.02, .12]) g.rod([.30, .06, z], [.30, .20, z], .008, STONE, FLAT, 5); g.with(M(-.08, .035, .20, 0, .12, 0), () => { g.loft([[-.34, .05, 0, .02, .03], [-.24, .045, 0, .10, .045], [.16, .045, 0, .11, .045], [.34, .06, 0, .02, .03]].map(([x, y, z, a, b]) => [x, y, z, b, a]), 8, rgb('#3a3f52'), SHINE); g.box(-.02, .085, 0, .42, .07, .15, rgb('#c9c3bd'), WIN, 1, rgb('#c9c3bd'), FLAT); g.box(-.05, .155, 0, .26, .055, .12, rgb('#c9c3bd'), WIN, 3, rgb('#a9a4a6'), FLAT); g.box(-.10, .21, 0, .07, .10, .07, trim, SHINE) }) }
  })
  return g.build()
}
// ---- dice ----
const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }
const FACE = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] }
export function dieShape() { const g = new Geo(); g.add(new RoundedBoxGeometry(1, 1, 1, 5, .17), rgb('#2f3341'), SHINE); for (const n in FACE) { const v = new Vector3(...FACE[n]), q = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), v); for (const [a, b] of PIP[n]) { const p = new Vector3(a * .245, b * .245, .502).applyQuaternion(q); g.with(M().compose(p, q, new Vector3(1, 1, 1)), () => g.add(new CircleGeometry(+n === 1 ? .15 : .105, 20), +n === 1 ? rgb('#f08a5c') : rgb('#ffcf92'), GLOW)) } } return g.build() }
export const dieFace = (n, axis, k) => { const a = new Vector3(...axis); return new Quaternion().setFromAxisAngle(a, k * Math.PI / 2).multiply(new Quaternion().setFromUnitVectors(new Vector3(...FACE[n]), a)) } // turns the numbers round inside the cube until n is on the given side
export const dieTurn = (n, yaw) => new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw).multiply(new Quaternion().setFromUnitVectors(new Vector3(...FACE[n]), new Vector3(0, 1, 0)))
