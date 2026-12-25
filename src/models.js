// The pieces, the buildings and the dice. All original shapes made from simple parts.
import { TorusGeometry, CircleGeometry, Quaternion, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { KIND } from './city.js'
import { GARDENS, CUTOFF } from './plan.js'
import { soil } from './faces.js'
import { Geo, M, rgb, FLAT, WIN, OWN, GLOW, SHINE, SHOWN, EDGE, ROOF, LEAF, SOIL } from './geo.js'

const CREAM = rgb('#fff4e4'), INK = rgb('#2a1650'), GOLD = rgb('#ffc24b'), AQUA = rgb('#7af3ff'), PINK = rgb('#ff5fa2'), CORAL = rgb('#ff8a6a'), PLUM = rgb('#1c1836'), W = [1, 1, 1]
export const TOKEN_NAMES = ['Paper plane', 'Balloon', 'Rocket', 'Planet', 'Cassette', 'Flamingo', 'Dolphin', 'Palm tree']

const puck = g => { g.turn([[0, 1e-5], [0, .28], [.012, .305], [.055, .305], [.075, .285], [.075, .235]], 30, W, SHOWN); g.turn([[.075, .235], [.062, .228], [.062, 1e-5]], 30, PLUM, SHINE) }
export function palm(g, x, y, z, h, lean, leaf, lk, trunk, tk = SHINE, turn = 0) {
  g.with(M(x, y, z, 0, turn, 0), () => {
    const P = []; for (let i = 0; i <= 7; i++) { const t = i / 7; P.push([lean * h * t * t, h * t, 0, h * (.062 - .026 * t) * (i % 2 ? 1 : 1.13)]) } g.loft(P, 7, trunk, tk)
    const tx = lean * h, r = h * .52
    for (let j = 0; j < 8; j++) g.with(M(tx, h, 0, 0, j / 8 * Math.PI * 2 + .2, 0), () => { const L = [[0, 0, .02], [r * .28, .07 * h, .10], [r * .62, .03 * h, .115], [r * .9, -.11 * h, .075], [r * 1.05, -.27 * h, .008]].map(q => [q[0], q[1], q[2] * h * 1.05]); for (let i = 0; i < 4; i++) { const [a, b, c] = L[i], [d, e, f] = L[i + 1], dr = c * .45, dq = f * .45; g.quad([a, b - dr, c], [d, e - dq, f], [d, e, 0], [a, b, 0], leaf, lk); g.quad([a, b, 0], [d, e, 0], [d, e - dq, -f], [a, b - dr, -c], leaf, lk) } })
  })
}
const TOKENS = [
  g => { // paper plane, always about to leave
    g.with(M(0, .06, .02, -.12, 0, 0), () => { const N = [0, .30, .42], L = [-.36, .50, -.30], R = [.36, .50, -.30], a = [-.045, .47, -.30], b = [.045, .47, -.30], K = [0, .22, -.28]
      g.tri(N, a, L, CREAM, SHINE, 0, 1); g.tri(N, R, b, CREAM, SHINE, 0, 1); g.tri(N, K, a, W, SHOWN, 0, 1); g.tri(N, b, K, W, SHOWN, 0, 1)
      const e = t => [L[0] + (a[0] - L[0]) * t, L[1] + (a[1] - L[1]) * t + .004, L[2]], q = t => [R[0] + (b[0] - R[0]) * t, R[1] + (b[1] - R[1]) * t + .004, R[2]]; g.tri(N, e(.5), e(0), W, SHOWN, 0, 1); g.tri(N, q(0), q(.5), W, SHOWN, 0, 1) })
    for (const [x, z, r] of [[.02, -.02, .05], [-.09, -.1, .035], [.1, -.13, .03]]) g.ball(x, .1, z, r, CREAM, SHINE, 9, .7)
  },
  g => { // hot-air balloon
    const R = [[.30, .055], [.36, .10], [.44, .165], [.53, .222], [.62, .245], [.71, .235], [.79, .19], [.85, .11], [.875, 1e-5]]; g.turn(R, 24, (i, j) => (j >> 1) % 2 ? CREAM : W, 0 || ((i, j) => (j >> 1) % 2 ? SHINE : SHOWN))
    g.turn([[.285, .05], [.285, .062], [.305, .062], [.305, .05]], 16, GOLD, SHINE); g.box(0, .1, 0, .12, .1, .12, rgb('#c9793f'), SHINE); g.box(0, .19, 0, .14, .022, .14, GOLD, SHINE)
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.rod([x * .055, .2, z * .055], [x * .045, .3, z * .045], .006, CREAM, SHINE, 5); g.ball(0, .235, 0, .022, rgb('#ffe27a'), GLOW, 8)
  },
  g => { // rocket
    g.with(M(0, .08, 0, .1, 0, -.16), () => { g.turn([[.1, .055], [.13, .085], [.2, .118], [.32, .142], [.44, .138], [.55, .112], [.56, .11], [.66, .072], [.74, .03], [.77, 1e-5]], 20, (i, j) => CREAM, i => i > 5 || i === 1 ? SHOWN : SHINE)
      g.turn([[.06, .05], [.1, .072], [.1, .04]], 14, INK, SHINE); g.turn([[-.05, 1e-5], [.0, .035], [.06, .045]], 10, rgb('#ffb347'), GLOW); g.turn([[-.01, 1e-5], [.03, .02], [.061, .03]], 8, rgb('#fff3c4'), GLOW)
      g.add(new TorusGeometry(.046, .012, 8, 18), GOLD, SHINE, M(0, .42, .137)); g.ball(0, .42, .124, .043, AQUA, SHINE, 12)
      for (let i = 0; i < 3; i++) g.with(M(0, 0, 0, 0, i * 2.0944 + .5236, 0), () => { const F = [[.10, .3], [.24, .14], [.245, .02], [.075, .13]]; for (const s of [1, -1]) { const p = F.map(([x, y]) => [x, y, s * .013]); s > 0 ? g.quad(p[3], p[2], p[1], p[0], W, SHOWN) : g.quad(p[0], p[1], p[2], p[3], W, SHOWN) } for (let e = 0; e < 3; e++) g.quad([...F[e], .013], [...F[e], -.013], [...F[e + 1], -.013], [...F[e + 1], .013], W, SHOWN) }) })
  },
  g => { // ringed planet
    g.rod([0, .06, 0], [0, .3, 0], .012, GOLD); const R = [], n = 14; for (let i = 0; i <= n; i++) { const t = -Math.PI / 2 + i / n * Math.PI; R.push([Math.sin(t) * .205, Math.max(1e-5, Math.cos(t) * .205)]) }
    g.with(M(0, .46, 0, .34, 0, -.36), () => { g.turn(R, 26, i => i === 5 || i === 9 ? CREAM : W, i => i === 5 || i === 9 ? SHINE : SHOWN); for (const [a, b, c] of [[.265, .315, GOLD], [.328, .39, CREAM]]) g.turn([[-.009, a], [-.009, b], [.009, b], [.009, a], [-.009, a]], 40, c, SHINE, 0, false) })
    g.ball(.3, .68, .05, .032, GOLD, GLOW, 8)
  },
  g => { // cassette
    g.with(M(0, .275, 0, -.16, 0, 0), () => { g.add(new RoundedBoxGeometry(.62, .4, .11, 3, .035), W, SHOWN); g.box(0, -.09, 0, .5, .24, .122, CREAM, SHINE); [[rgb('#ff5fa2'), .1], [rgb('#ff9a4a'), .072], [rgb('#ffd35a'), .044]].forEach(([c, y]) => g.box(0, y, 0, .5, .02, .126, c, SHINE)); g.box(0, -.062, 0, .3, .094, .128, INK, SHINE)
      for (const x of [-.1, .1]) { g.add(new TorusGeometry(.03, .009, 6, 14), CREAM, SHINE, M(x, -.015, .066)); for (let i = 0; i < 3; i++) g.with(M(x, -.015, .067, 0, 0, i * 2.094), () => g.box(0, .012, 0, .008, .018, .008, CREAM, SHINE)) }
      g.box(0, -.2, 0, .34, .066, .136, INK, SHINE); for (const x of [-.1, 0, .1]) g.ball(x, -.168, .069, .012, GOLD, SHINE, 6) })
  },
  g => { // flamingo
    const leg = rgb('#ff9a7a'); g.rod([.045, .06, 0], [.045, .36, .0], .011, leg); g.rod([-.045, .36, 0], [-.05, .23, .11], .011, leg); g.rod([-.05, .23, .11], [-.05, .2, -.06], .010, leg); g.box(.045, .06, .025, .05, .012, .07, leg, SHINE)
    g.with(M(0, .43, -.02, -.2, 0, 0), () => { g.ball(0, 0, 0, .15, W, SHOWN, 16, .86, 1.3); g.with(M(0, .04, -.2, .5, 0, 0), () => g.turn([[0, 1e-5], [.0, .05], [.1, .055], [.17, 1e-5]].map(([y, r]) => [y, r, r * .6]), 10, W, SHOWN)) }); for (const s of [1, -1]) g.ball(s * .125, .45, -.05, .085, CREAM, SHINE, 10, .75, 1.7)
    g.loft([[0, .45, .13, .062], [0, .52, .205, .05], [0, .62, .215, .041], [0, .70, .155, .036], [0, .79, .125, .034], [0, .855, .165, .037], [0, .865, .205, .042]], 10, W, SHOWN); g.ball(0, .865, .205, .054, W, SHOWN, 12); g.loft([[0, .862, .245, .03, .024], [0, .845, .285, .026, .022], [0, .805, .312, .017, .016]], 8, i => i < 1 ? CREAM : i < 2 ? CREAM : INK, SHINE); g.ball(0, .80, .312, .016, INK, SHINE, 7); for (const s of [1, -1]) g.ball(s * .045, .885, .225, .011, INK, SHINE, 6)
  },
  g => { // dolphin, mid-leap
    const S = [[-.40, .22, .013, .011], [-.33, .33, .030, .028], [-.23, .445, .056, .060], [-.10, .53, .084, .094], [.05, .56, .098, .108], [.18, .52, .090, .098], [.27, .45, .066, .070], [.325, .385, .036, .034], [.385, .325, .024, .022], [.435, .275, .011, .011]]
    g.loft(S.map(([z, y, a, b]) => [0, y + .02, z, a, b]), 16, (i, t) => t > .56 && t < .94 && i > 1 ? CREAM : W, SHOWN); g.loft(S.slice(2, 9).map(([z, y, a, b]) => [0, y + .006, z + .004, a * .86, b * .97]), 14, CREAM, SHINE)
    const fin = (A, B, C, D) => { g.quad(A, B, C, D, W, SHOWN); g.quad(D, C, B, A, W, SHOWN) }; fin([0, .645, .04], [0, .63, -.08], [0, .755, -.12], [0, .745, -.085]); for (const s of [1, -1]) { fin([s * .085, .5, .14], [s * .08, .49, .05], [s * .23, .39, .02], [s * .22, .4, .06]); fin([0, .24, -.40], [0, .29, -.35], [s * .16, .23, -.44], [s * .14, .2, -.5]) ; g.ball(s * .060, .487, .262, .013, INK, SHINE, 6) }
    for (let i = 0; i < 7; i++) { const t = i / 7 * 6.283; g.ball(Math.cos(t) * .13, .07, Math.sin(t) * .13 - .05, .022 + (i % 3) * .010, rgb('#8fc4dc'), SHINE, 7, .8) }
  },
  g => { g.ball(0, .055, 0, .22, rgb('#ffdf9c'), SHINE, 18, .42); palm(g, -.05, .1, 0, .56, .22, W, SHOWN, rgb('#c98a5a')); for (const [x, y, z] of [[.09, .625, .05], [.04, .62, -.05], [.12, .63, -.03]]) g.ball(x, y, z, .034, GOLD, SHINE, 8); g.ball(.12, .115, .1, .03, CORAL, SHINE, 7, .6) }
]
export const token = i => { const g = new Geo(); puck(g); TOKENS[i](g); return g.build() }

// ---- the plots ----
const rand = s => () => { s = (s * 16807 + 11) % 2147483647; return (s & 0xffff) / 65536 }
const WALL = ['#2f3644', '#39332f', '#363229', '#2d3547', '#37303a', '#2f3a3a', '#34303f'].map(rgb), TOP = ['#3d4656', '#474039', '#454036', '#3b4559', '#463d49', '#3d4a4a', '#433e52'].map(rgb)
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
const TALL = ['step', 'round', 'deco', 'slab', 'twist', 'taper', 'crown'] // the shape each set of cities builds up to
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
export function kiosk(i, p) { // the station, the shop, the airfield, the power plant and the pier
  const g = new Geo(), w = rgb('#3b4052'), r = rgb('#525a72'), dark = rgb('#23242f'), long = p.d > 1; land(g, p, rgb(soil(i)))
  if (long) { [[-.23, -.47, .40, .15, .13], [.24, -.47, .34, .15, .10]].forEach(([x, z, a, b, h], n) => g.box(x, .030, z, a, h, b, w, WIN, i + n * 3, r, ROOF)) } else { [[-.35, .02, .18, .28, .14], [.36, -.02, .17, .30, .18]].forEach(([x, z, a, b, h], n) => g.box(x, .030, z, a, h, b, w, WIN, i + n * 3, r, ROOF)) }
  g.with(long ? M(0, 0, .10) : M(0, .014, 0, 0, 0, 0, .52), () => {
  if (i === 5) { for (const z of [-.30, .30]) g.box(0, .034, z, .94, .012, .10, dark, FLAT); for (let a = -4; a < 5; a++) for (const z of [-.30, .30]) g.box(a * .1, .044, z, .03, .006, .13, STONE, FLAT); g.box(0, .034, 0, .66, .17, .34, w, WIN, 3, r, ROOF); const V = [], n = 12; for (let a = 0; a <= n; a++) { const t = a / n * Math.PI; V.push([Math.cos(t) * .25, .20 + Math.sin(t) * .21]) } for (let a = 0; a < n; a++) g.quad([-.36, V[a][1], V[a][0]], [.36, V[a][1], V[a][0]], [.36, V[a + 1][1], V[a + 1][0]], [-.36, V[a + 1][1], V[a + 1][0]], a % 3 === 1 ? rgb('#7d6550') : r, a % 3 === 1 ? FLAT : ROOF); for (const s of [1, -1]) for (let a = 1; a < n; a++) s > 0 ? g.tri([.355, .20, .25], [.355, V[a + 1][1], V[a + 1][0]], [.355, V[a][1], V[a][0]], LAMP, GLOW) : g.tri([-.355, .20, .25], [-.355, V[a][1], V[a][0]], [-.355, V[a + 1][1], V[a + 1][0]], LAMP, GLOW); for (const q of [-.22, 0, .22]) g.box(q, .04, .172, .10, .11, .012, DOOR, GLOW); for (const [x, c] of [[-.26, W], [.02, W], [.30, W]]) { g.box(x, .05, .30, .25, .10, .10, W, OWN); g.box(x, .088, .352, .19, .035, .004, LAMP, GLOW) } }
  else if (i === 10) { g.box(0, .034, -.04, .74, .20, .62, w, WIN, 5, r, ROOF); g.box(0, .034, .275, .50, .13, .02, LAMP, GLOW); g.box(0, .17, .32, .78, .025, .14, W, OWN); g.box(0, .234, -.06, .48, .14, .40, w, WIN, 8, r, ROOF); g.with(M(0, .55, -.06, 0, .785, 0), () => { g.turn([[-.17, 1e-5], [.04, .17], [.11, .11], [.11, 1e-5]], 6, W, OWN, 0, true) }); g.rod([0, .37, -.06], [0, .40, -.06], .02, STONE, FLAT, 6) }
  else if (i === 14) { g.box(0, .034, .22, .92, .008, .30, dark, FLAT); for (let a = -3; a < 4; a++) g.box(a * .13, .043, .22, .06, .004, .016, LAMP, GLOW); g.box(-.10, .034, -.24, .66, .15, .28, w, WIN, 4, r, ROOF); g.turn([[.034, .055], [.42, .045]].map(([y, q]) => [y, q, q, .33, -.24]), 10, w, EDGE); g.turn([[.42, .05], [.46, .10], [.53, .10], [.53, .05]].map(([y, q]) => [y, q, q, .33, -.24]), 12, DOOR, GLOW); g.turn([[.53, .115], [.555, .115], [.58, 1e-5]].map(([y, q]) => [y, q, q, .33, -.24]), 12, W, OWN); g.with(M(-.08, .085, .20, 0, .5, 0), () => { g.loft([[-.24, .01, 0, .008], [-.18, 0, 0, .032], [.12, 0, 0, .034], [.20, .01, 0, .012]].map(([z, y, , a]) => [0, y, z, a]), 8, rgb('#c9cbd8'), SHINE); for (const s of [1, -1]) { const A = [s * .02, 0, .06], B = [s * .24, .01, -.06], C = [s * .24, .01, -.10], D = [s * .02, 0, -.05]; g.quad(A, B, C, D, W, OWN); g.quad(D, C, B, A, W, OWN) } g.tri([0, .02, -.14], [0, .13, -.23], [0, .02, -.23], W, OWN, 0, 1) }) }
  else if (i === 24) { g.box(-.12, .034, .20, .62, .17, .36, w, WIN, 2, r, ROOF); for (const [x, z] of [[-.22, -.20], [.20, -.20]]) { g.turn([[.034, .19], [.16, .155], [.34, .125], [.46, .14]].map(([y, q]) => [y, q, q, x, z]), 18, rgb('#5a5d6c'), EDGE); g.turn([[.44, .143], [.475, .143], [.475, .11], [.40, .10]].map(([y, q]) => [y, q, q, x, z]), 18, W, OWN) } g.with(M(.33, .034, .22), () => { g.rod([0, 0, 0], [0, .40, 0], .014, STONE, FLAT, 5); for (const y of [.24, .34]) g.box(0, y, 0, .20, .012, .012, STONE, FLAT) }); g.with(M(-.12, .32, .30), () => { g.tri([.03, .11, 0], [-.07, -.02, 0], [.01, -.02, 0], W, OWN); g.tri([-.03, -.12, 0], [.07, .02, 0], [-.01, .02, 0], W, OWN) }) }
  else { g.box(0, .034, .16, .92, .006, .58, rgb('#152334'), FLAT); g.box(-.14, .034, -.32, .56, .15, .22, w, WIN, 6, r, ROOF); g.box(.30, .034, -.10, .10, .035, .50, STONE, EDGE); for (const z of [-.02, .12]) g.rod([.30, .06, z], [.30, .20, z], .008, STONE, FLAT, 5); g.with(M(-.08, .035, .20, 0, .12, 0), () => { g.loft([[-.34, .05, 0, .02, .03], [-.24, .045, 0, .10, .045], [.16, .045, 0, .11, .045], [.34, .06, 0, .02, .03]].map(([x, y, z, a, b]) => [x, y, z, b, a]), 8, rgb('#3a3f52'), SHINE); g.box(-.02, .085, 0, .42, .07, .15, rgb('#c9c3bd'), WIN, 1, rgb('#c9c3bd'), FLAT); g.box(-.05, .155, 0, .26, .055, .12, rgb('#c9c3bd'), WIN, 3, rgb('#a9a4a6'), FLAT); g.box(-.10, .21, 0, .07, .10, .07, W, OWN) }) }
  })
  return g.build()
}
// ---- dice ----
const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }
const FACE = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] }
export function dieShape() { const g = new Geo(); g.add(new RoundedBoxGeometry(1, 1, 1, 5, .17), rgb('#2f3341'), SHINE); for (const n in FACE) { const v = new Vector3(...FACE[n]), q = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), v); for (const [a, b] of PIP[n]) { const p = new Vector3(a * .245, b * .245, .502).applyQuaternion(q); g.with(M().compose(p, q, new Vector3(1, 1, 1)), () => g.add(new CircleGeometry(+n === 1 ? .15 : .105, 20), +n === 1 ? rgb('#f08a5c') : rgb('#ffcf92'), GLOW)) } } return g.build() }
export const dieTurn = (n, yaw) => new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw).multiply(new Quaternion().setFromUnitVectors(new Vector3(...FACE[n]), new Vector3(0, 1, 0)))
