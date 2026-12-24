// The pieces, the buildings and the dice. All original shapes made from simple parts.
import { TorusGeometry, CircleGeometry, Quaternion, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { LOTS, LOW, TREES } from './plan.js'
import { Geo, M, rgb, FLAT, WIN, OWN, GLOW, SHINE, SHOWN, EDGE, ROOF, LEAF } from './geo.js'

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

// ---- the city ----
const rand = s => () => { s = (s * 16807 + 11) % 2147483647; return (s & 0xffff) / 65536 }
const WALL = ['#37404f', '#4a3f3c', '#4a453b', '#38435a', '#4b3b42', '#38494a', '#423d54'].map(rgb), TOP = ['#4a5565', '#5d4e49', '#5c5647', '#4a5874', '#5e4a53', '#495e5e', '#544e6c'].map(rgb)
const PAD = rgb('#1b1d28'), PATH = rgb('#343644'), LAWN = rgb('#1b2c29'), LAMP = rgb('#ffcf8f'), DOOR = rgb('#f2b777'), STONE = rgb('#4c4b57')
const dome = (g, x, y, z, r, h, k = ROOF, c = W) => g.with(M(x, y, z), () => g.turn([[0, r * .92], [h * .16, r * 1.08], [h * .36, r * 1.1], [h * .55, r * .86], [h * .72, r * .45], [h * .86, r * .16], [h, 1e-5]], 12, c, k))
const tree = (g, x, z, h = .2, c = 0) => { const L = [rgb('#24453c'), rgb('#2c4d3b'), rgb('#1f3d3d'), rgb('#3a4a34')][c % 4]; g.rod([x, 0, z], [x, h * .45, z], h * .05, rgb('#3a2c2c'), FLAT, 5); g.turn([[h * .30, 1e-5], [h * .40, h * .30], [h * .62, h * .36], [h * .86, h * .22], [h, 1e-5]].map(([y, r]) => [y, r, r, x, z]), 7, L, LEAF) }
const TOWER = [ // one shape for each set of cities; all sit on y and return their top
  (g, w, h, y, s, c, r) => { g.box(0, y, 0, w, h * .62, w, c, WIN, s, r, ROOF); g.prism(0, y + h * .62, 0, w * 1.04, h * .38, w * 1.04, r, ROOF, s); g.prism(w * .36, y + h * .3, w * .3, w * .5, h * .34, w * .6, r, ROOF, s); return y + h },
  (g, w, h, y, s, c, r) => { const q = w * .56; g.turn([[y, q], [y + h * .74, q * .9]], 8, c, WIN, s, true, .3927); for (const t of [.3, .55, .74]) g.turn([[y + h * t, q], [y + h * t, q * 1.2], [y + h * t + .035, q * 1.2], [y + h * t + .035, q * .8]], 12, W, OWN); g.turn([[y + h * .74, q * .62], [y + h * .84, q * .6]], 8, c, WIN, s, true); dome(g, 0, y + h * .84, 0, q * .66, h * .3, ROOF, r); return y + h * 1.12 },
  (g, w, h, y, s, c, r) => { const T = [1.08, .84, .62, .42]; let t = y; T.forEach((k, i) => { const e = h * [.3, .26, .22, .1][i]; g.box(0, t, 0, w * k, e, w * k, c, WIN, s + i * 9, r, ROOF); t += e }); for (const x of [-1, -.33, .33, 1]) for (const z of [-1, 1]) g.box(x * w * .15, t, z * w * .15, .026, h * .1, .026, W, OWN); t += h * .1; g.prism(0, t, 0, w * .46, h * .1, w * .46, r, ROOF, s); return t + h * .1 },
  (g, w, h, y, s, c, r) => { const a = w * .46; g.box(-a * .52, y, 0, a, h * .84, w * .8, c, WIN, s, r, ROOF); for (let i = 0; i < 4; i++) g.box(-a * .52, y + h * .84 + i * .055, 0, a * (1 - (i + 1) * .22), .055, w * .8, r, ROOF); g.box(a * .54, y, .02, a, h * .6, w * .72, c, WIN, s + 20, r, ROOF); g.prism(a * .54, y + h * .6, .02, a * 1.05, h * .17, w * .76, r, ROOF); return y + h * .84 + .22 },
  (g, w, h, y, s, c, r) => { const n = Math.max(3, Math.round(h / .27)), e = h / n; for (let i = 0; i < n; i++) g.with(M(0, y + i * e, 0, 0, i * .27 + s, 0), () => { const k = w * (1 - i * .4 / n); g.box(0, 0, 0, k, e * .88, k, c, WIN, s + i * 5, r, ROOF); g.frame(0, e * .82, 0, k * 1.06, e * .1, k * 1.06, W, OWN, .03) }); return y + h },
  (g, w, h, y, s, c, r) => { const R = []; for (let i = 0; i <= 12; i++) { const t = i / 12, k = Math.sqrt(Math.max(0, 1 - t ** 2.6)); R.push([y + h * t, Math.max(.004, w * .58 * k), Math.max(.004, w * .36 * (.35 + .65 * k)), -w * .22 * t * t]) } g.turn(R, 18, c, WIN, s); g.loft(R.map(q => [q[3] + q[1], q[0], 0, .017]), 6, W, OWN); g.loft(R.map(q => [q[3] - q[1], q[0], 0, .017]), 6, W, OWN); return y + h },
  (g, w, h, y, s, c, r) => { let t = y;[[1.02, .44], [.76, .26], [.5, .18]].forEach(([k, e], i) => { g.box(0, t, 0, w * k, h * e, w * k, c, WIN, s + i * 7, r, ROOF); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.box(a * w * k * .505, t, b * w * k * .505, .03, h * e * 1.04, .03, W, OWN); t += h * e }); g.pyr(0, t, 0, w * .44, h * .24, w * .44, r, ROOF); return t + h * .24 }
]
const CAR = ['#5a6072', '#6b5148', '#3f5560', '#74705f'].map(rgb), EARTH = rgb('#1c1e25'), TAR = rgb('#1f212b')
const car = (g, x, z, a, n) => g.with(M(x, .034, z, 0, a, 0), () => { g.box(0, .006, 0, .040, .020, .082, CAR[n % 4], SHINE); g.box(0, .024, -.004, .034, .014, .044, rgb('#1a1c26'), SHINE) })
const roofbits = (g, x, y, z, w, d, t, n) => { if (n % 3 !== 1) g.box(x - w * .18, y, z - d * .16, w * .28, .035, d * .26, t, EDGE); if (n % 2) g.box(x + w * .22, y, z + d * .18, w * .18, .024, d * .18, STONE, EDGE); if (n % 4 === 2) g.turn([[y, .028], [y + .055, .028], [y + .068, 1e-5]].map(([a, b]) => [a, b, b, x + w * .2, z - d * .2]), 8, STONE, EDGE) }
// an ordinary city building, with a roof line that suits its set
const block = (g, set, x, z, w, d, h, s) => {
  const c = WALL[set], t = TOP[set], y = .034, n = Math.abs(Math.round(s)) + set
  if (set === 3 && h < .6) { const k = Math.max(1, Math.round(w / .115)), q = w / k; for (let i = 0; i < k; i++) { const e = h * [1, .84, .94, .78][(i + n) % 4], X = x - w / 2 + q * (i + .5); g.box(X, y, z, q * .97, e, d, c, WIN, s + i * 5, t, ROOF); g.box(X, y + e, z, q * .62, .035, d, t, ROOF); g.box(X, y + e + .035, z, q * .30, .025, d, t, ROOF) } return } // canal houses, shoulder to shoulder
  if (set === 0 && h < .6) { g.box(x, y, z, w, h * .78, d, c, WIN, s, t, ROOF); w > d ? g.with(M(x, y + h * .78, z, 0, Math.PI / 2, 0), () => g.prism(0, 0, 0, d * 1.03, h * .22 + .05, w * 1.02, t, ROOF)) : g.prism(x, y + h * .78, z, w * 1.03, h * .22 + .05, d * 1.02, t, ROOF); return } // long snow roofs
  if (set === 4 && h > .16) { const a = h * .58; g.box(x, y, z, w, a, d, c, WIN, s, t, ROOF); g.box(x - w * .10, y + a, z - d * .10, w * .76, h - a, d * .76, c, WIN, s + 4, t, ROOF); g.box(x + w * .34, y + a, z + d * .18, w * .24, .016, d * .5, W, OWN); return } // terraces
  g.box(x, y, z, w, h, d, c, WIN, s, t, ROOF)
  if (set === 1 && n % 2) dome(g, x, y + h, z, Math.min(w, d) * .30, Math.min(w, d) * .52, ROOF, t)
  else if (set === 2) { g.box(x, y + h, z, w * 1.05, .022, d * 1.05, t, ROOF); if (h < .5 && n % 2) g.pyr(x, y + h + .022, z, w * .95, .07, d * .95, t, ROOF) }
  else if (set === 6) { if (h > .22) g.box(x + w * .5, y + h * .25, z + d * .5, .022, h * .72, .022, W, OWN); if (n % 3 === 0) g.box(x, y + h + .05, z + d * .3, w * .56, .075, .014, rgb('#c9905e'), GLOW); roofbits(g, x, y + h, z, w, d, t, n) }
  else roofbits(g, x, y + h, z, w, d, t, n)
}
// How a plot fills in: -1 nobody owns it, 0 to .99 bought (more goes up as you own more of the set), then the four building steps.
export const heightOf = l => l < 0 ? .12 : l < 1 ? .22 : [0, .42, .84, 1.35, 2.05][l]
const FILL = {
  0: [[[-.27, -.29, .30, .24, .13], [.07, -.30, .26, .22, .17]], [[.34, -.18, .20, .42, .14]], [[-.34, .10, .18, .34, .16], [.10, .32, .34, .18, .12]]],
  1: [[-.29, -.28, .32, .32, .30], [.05, -.30, .30, .28, .40], [.345, -.25, .22, .38, .28], [-.33, .10, .24, .36, .25], [.335, .16, .24, .34, .33], [-.12, .345, .38, .20, .22]],
  2: [[-.29, -.27, .32, .34, .66], [.10, -.28, .38, .32, .82], [.35, .10, .21, .36, .48], [-.31, .16, .28, .42, .44], [.05, .32, .32, .24, .34]],
  3: [[-.34, -.29, .21, .30, .62], [-.34, .20, .22, .46, .46], [.34, .31, .22, .24, .40], [0, .36, .34, .16, .22]],
  4: [[-.36, .30, .18, .24, .62], [.36, .31, .18, .22, .78], [-.37, -.34, .16, .20, .46]]
}
export function district(set, l, seed) { // everything on one city's plot
  const g = new Geo(), r = rand(seed * 977 + 5), c = WALL[set], t = TOP[set], s = seed * 3, put = L => L.forEach(([x, z, w, d, h], i) => block(g, set, x, z, w, d, h * (.92 + r() * .16), s + i * 7)), green = P => P.forEach(([x, z], i) => tree(g, x, z, .15 + r() * .07, seed + i))
  g.box(0, 0, 0, .93, .034, .93, PATH, EDGE)
  if (l < 0) { // an empty lot: a car park, a scrap of green, or a fenced yard
    const k = seed % 3; g.box(0, .028, 0, .82, .010, .82, k === 1 ? LAWN : k ? EARTH : TAR, FLAT)
    if (k === 0) { for (let i = 0; i < 6; i++) for (const z of [-.28, .28]) g.box(-.33 + i * .132, .039, z, .008, .002, .20, rgb('#565a66'), FLAT); [[0, -.28], [2, -.28], [3, .28], [4, -.28]].slice(0, 2 + seed % 3).forEach(([a, z], i) => car(g, -.264 + a * .132, z, 0, seed + i)); green([[.38, 0], [-.38, .02]]) }
    else if (k === 1) { green([[-.28, -.26], [.05, -.30], [.30, -.20], [-.32, .12], [.28, .24], [-.08, .30]]); g.box(0, .036, .02, .82, .004, .06, PATH, FLAT); g.box(.10, .036, 0, .06, .004, .82, PATH, FLAT) }
    else { for (const a of [-1, 1]) { for (let i = 0; i < 6; i++) { g.box(a * .40, .034, -.40 + i * .16, .010, .070, .010, STONE, FLAT); g.box(-.40 + i * .16, .034, a * .40, .010, .070, .010, STONE, FLAT) } g.box(a * .40, .086, 0, .006, .006, .80, STONE, FLAT); if (a < 0) g.box(0, .086, a * .40, .80, .006, .006, STONE, FLAT) } g.box(-.16, .036, -.18, .26, .075, .11, rgb('#4a3f3c'), EDGE); g.box(.14, .036, -.10, .11, .075, .24, rgb('#36464f'), EDGE); car(g, .05, .22, 1.2, seed); green([[-.28, .26]]) }
    return g.build()
  }
  if (l < 1) { const n = Math.round(l * 3) + 1; g.box(0, .028, .06, .60, .010, .50, TAR, FLAT); FILL[0].slice(0, n).forEach(put); g.box(-.27, .10, -.155, .30, .012, .05, W, OWN); g.box(.07, .11, -.175, .26, .012, .05, W, OWN); for (const x of [-.33, -.21, .02, .14]) g.box(x, .040, x < 0 ? -.168 : -.188, .07, .055, .010, DOOR, GLOW); car(g, -.08, .10, .1, seed); if (n < 3) { car(g, .10, .12, 0, seed + 1); green([[-.36, .34], [-.12, .36], [.14, .37]]) } if (n < 2) green([[.36, -.30], [.38, -.04]]); green([[.36, .34]]); return g.build() }
  if (l < 3) { put(FILL[l]); green(l === 1 ? [[0, .02], [.10, .12], [-.10, .08]] : [[.02, .08], [.14, .10]]); return g.build() }
  put(FILL[l]); const h = l === 3 ? 1.12 : 1.72, w = l === 3 ? .42 : .50, x = l === 3 ? .06 : 0, z = l === 3 ? -.10 : -.05; g.box(x, .034, z, w * 1.36, .13, w * 1.30, c, WIN, s, t, ROOF); g.frame(x, .15, z, w * 1.39, .022, w * 1.33, W, OWN, .025); let e = 0; g.with(M(x, 0, z), () => { e = TOWER[set](g, w, h, .164, s, c, t) }); for (const q of [-.12, .12]) g.box(x + q, .040, z + w * .652, .10, .085, .012, DOOR, GLOW)
  if (l === 4) { g.rod([x, e - .06, z], [x, e + .20, z], .011, STONE, FLAT, 6); g.ball(x, e + .21, z, .022, rgb('#e8694a'), GLOW, 7); green([[-.14, .40], [0, .41], [.14, .40]]) } return g.build()
}
export function kiosk(i) { // the station, the shop, the airfield, the power plant and the pier
  const g = new Geo(), w = rgb('#3b4052'), r = rgb('#525a72'), dark = rgb('#23242f'); g.box(0, 0, 0, .93, .034, .93, PATH, EDGE)
  if (i === 5) { for (const z of [-.30, .30]) g.box(0, .034, z, .94, .012, .10, dark, FLAT); for (let a = -4; a < 5; a++) for (const z of [-.30, .30]) g.box(a * .1, .044, z, .03, .006, .13, STONE, FLAT); g.box(0, .034, 0, .66, .17, .34, w, WIN, 3, r, ROOF); const V = [], n = 12; for (let a = 0; a <= n; a++) { const t = a / n * Math.PI; V.push([Math.cos(t) * .25, .20 + Math.sin(t) * .21]) } for (let a = 0; a < n; a++) g.quad([-.36, V[a][1], V[a][0]], [.36, V[a][1], V[a][0]], [.36, V[a + 1][1], V[a + 1][0]], [-.36, V[a + 1][1], V[a + 1][0]], a % 3 === 1 ? rgb('#7d6550') : r, a % 3 === 1 ? FLAT : ROOF); for (const s of [1, -1]) for (let a = 1; a < n; a++) s > 0 ? g.tri([.355, .20, .25], [.355, V[a + 1][1], V[a + 1][0]], [.355, V[a][1], V[a][0]], LAMP, GLOW) : g.tri([-.355, .20, .25], [-.355, V[a][1], V[a][0]], [-.355, V[a + 1][1], V[a + 1][0]], LAMP, GLOW); for (const q of [-.22, 0, .22]) g.box(q, .04, .172, .10, .11, .012, DOOR, GLOW); for (const [x, c] of [[-.26, W], [.02, W], [.30, W]]) { g.box(x, .05, .30, .25, .10, .10, W, OWN); g.box(x, .088, .352, .19, .035, .004, LAMP, GLOW) } }
  else if (i === 10) { g.box(0, .034, -.04, .74, .20, .62, w, WIN, 5, r, ROOF); g.box(0, .034, .275, .50, .13, .02, LAMP, GLOW); g.box(0, .17, .32, .78, .025, .14, W, OWN); g.box(0, .234, -.06, .48, .14, .40, w, WIN, 8, r, ROOF); g.with(M(0, .55, -.06, 0, .785, 0), () => { g.turn([[-.17, 1e-5], [.04, .17], [.11, .11], [.11, 1e-5]], 6, W, OWN, 0, true) }); g.rod([0, .37, -.06], [0, .40, -.06], .02, STONE, FLAT, 6) }
  else if (i === 14) { g.box(0, .034, .22, .92, .008, .30, dark, FLAT); for (let a = -3; a < 4; a++) g.box(a * .13, .043, .22, .06, .004, .016, LAMP, GLOW); g.box(-.10, .034, -.24, .66, .15, .28, w, WIN, 4, r, ROOF); g.turn([[.034, .055], [.42, .045]].map(([y, q]) => [y, q, q, .33, -.24]), 10, w, EDGE); g.turn([[.42, .05], [.46, .10], [.53, .10], [.53, .05]].map(([y, q]) => [y, q, q, .33, -.24]), 12, DOOR, GLOW); g.turn([[.53, .115], [.555, .115], [.58, 1e-5]].map(([y, q]) => [y, q, q, .33, -.24]), 12, W, OWN); g.with(M(-.08, .085, .20, 0, .5, 0), () => { g.loft([[-.24, .01, 0, .008], [-.18, 0, 0, .032], [.12, 0, 0, .034], [.20, .01, 0, .012]].map(([z, y, , a]) => [0, y, z, a]), 8, rgb('#c9cbd8'), SHINE); for (const s of [1, -1]) { const A = [s * .02, 0, .06], B = [s * .24, .01, -.06], C = [s * .24, .01, -.10], D = [s * .02, 0, -.05]; g.quad(A, B, C, D, W, OWN); g.quad(D, C, B, A, W, OWN) } g.tri([0, .02, -.14], [0, .13, -.23], [0, .02, -.23], W, OWN, 0, 1) }) }
  else if (i === 24) { g.box(-.12, .034, .20, .62, .17, .36, w, WIN, 2, r, ROOF); for (const [x, z] of [[-.22, -.20], [.20, -.20]]) { g.turn([[.034, .19], [.16, .155], [.34, .125], [.46, .14]].map(([y, q]) => [y, q, q, x, z]), 18, rgb('#5a5d6c'), EDGE); g.turn([[.44, .143], [.475, .143], [.475, .11], [.40, .10]].map(([y, q]) => [y, q, q, x, z]), 18, W, OWN) } g.with(M(.33, .034, .22), () => { g.rod([0, 0, 0], [0, .40, 0], .014, STONE, FLAT, 5); for (const y of [.24, .34]) g.box(0, y, 0, .20, .012, .012, STONE, FLAT) }); g.with(M(-.12, .32, .30), () => { g.tri([.03, .11, 0], [-.07, -.02, 0], [.01, -.02, 0], W, OWN); g.tri([-.03, -.12, 0], [.07, .02, 0], [-.01, .02, 0], W, OWN) }) }
  else { g.box(0, .034, .16, .92, .006, .58, rgb('#152334'), FLAT); g.box(-.14, .034, -.32, .56, .15, .22, w, WIN, 6, r, ROOF); g.box(.30, .034, -.10, .10, .035, .50, STONE, EDGE); for (const z of [-.02, .12]) g.rod([.30, .06, z], [.30, .20, z], .008, STONE, FLAT, 5); g.with(M(-.08, .035, .20, 0, .12, 0), () => { g.loft([[-.34, .05, 0, .02, .03], [-.24, .045, 0, .10, .045], [.16, .045, 0, .11, .045], [.34, .06, 0, .02, .03]].map(([x, y, z, a, b]) => [x, y, z, b, a]), 8, rgb('#3a3f52'), SHINE); g.box(-.02, .085, 0, .42, .07, .15, rgb('#c9c3bd'), WIN, 1, rgb('#c9c3bd'), FLAT); g.box(-.05, .155, 0, .26, .055, .12, rgb('#c9c3bd'), WIN, 3, rgb('#a9a4a6'), FLAT); g.box(-.10, .21, 0, .07, .10, .07, W, OWN) }) }
  return g.build()
}
const N1 = ['#363a46', '#3e3a42', '#343c42', '#443e3e', '#383b4a', '#3d4144'].map(rgb), N2 = ['#4a4f5d', '#524d57', '#475157', '#575150', '#4c5063', '#51565a'].map(rgb)
export function downtown() {
  const g = new Geo(), r = rand(91)
  LOTS.forEach(([x, z, w, d, h, k], n) => g.with(M(x, .016, z), () => {
    const c = N1[(n * 5 + 1) % 6], t = N2[(n * 5 + 1) % 6], s = n * 13 + 2, bits = (y, a, b) => { g.box(a * .22, y, -b * .2, a * .26, .05, b * .3, t, EDGE); if (r() > .45) g.turn([[y, .035], [y + .07, .035], [y + .085, 1e-5]].map(([q, e]) => [q, e, e, -a * .22, b * .2]), 8, STONE, EDGE); if (r() > .6) g.box(-a * .2, y, -b * .25, a * .16, .03, b * .16, STONE, EDGE) }
    if (k === 'stadium') { const E = (q, y) => [y, w / 2 * q, d / 2 * q]; g.turn([E(1, 0), E(1.02, .12), E(1.0, .20), E(.84, .205)], 30, (i, j) => i === 0 ? c : t, i => i === 0 ? WIN : EDGE, 3); g.turn([E(.84, .205), E(.60, .05)], 30, rgb('#3a4152'), EDGE); g.turn([E(.60, .05), [.05, 1e-5, 1e-5]], 30, rgb('#2c5340'), FLAT); g.box(0, .052, 0, .008, .004, d * .5, rgb('#8fa89a'), FLAT); g.add(new TorusGeometry(.06, .005, 5, 18), rgb('#8fa89a'), FLAT, M(0, .054, 0, Math.PI / 2)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.rod([a * w * .40, .1, b * d * .40], [a * w * .42, .36, b * d * .42], .008, STONE, FLAT, 5); g.box(a * w * .42, .35, b * d * .42, .08, .035, .02, rgb('#ffe9c4'), GLOW) } return }
    if (k === 0) { g.box(0, 0, 0, w, h, d, c, WIN, s, t, EDGE); g.frame(0, h, 0, w, .025, d, t, EDGE, .025); bits(h, w, d) }
    if (k === 1) { g.box(0, 0, 0, w, h * .55, d, c, WIN, s, t, EDGE); g.box(-w * .05, h * .55, -d * .05, w * .76, h * .28, d * .76, c, WIN, s + 3, t, EDGE); g.box(-w * .05, h * .83, -d * .05, w * .5, h * .17, d * .5, c, WIN, s + 5, t, EDGE) }
    if (k === 2) { const q = w * .5; g.turn([[0, q], [h, q]], 20, c, WIN, s); g.turn([[h, q], [h + .02, q * .96], [h + .02, 1e-5]], 20, t, EDGE); if (h > .8) { g.turn([[h + .02, q * .55], [h + .12, q * .5], [h + .12, 1e-5]], 16, t, EDGE) } else { g.turn([[h + .021, .115], [h + .026, .115], [h + .026, .095], [h + .021, .095]], 24, rgb('#8d93a6'), FLAT); g.box(0, h + .021, 0, .012, .004, .09, rgb('#8d93a6'), FLAT) } }
    if (k === 3) { g.box(-w * .25, 0, 0, w * .46, h, d, c, WIN, s, t, EDGE); g.box(w * .26, 0, .01, w * .44, h * .78, d * .92, t, WIN, s + 9, t, EDGE); g.box(-w * .25, h, 0, w * .2, .06, d * .4, STONE, EDGE) }
    if (k === 4) { g.box(0, 0, 0, w, h * .9, d, c, WIN, s, t, EDGE); g.with(M(0, h * .9, 0), () => { g.quad([-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, h * .1 + .09, -d / 2], [-w / 2, h * .1 + .09, -d / 2], t, EDGE); g.tri([w / 2, 0, d / 2], [w / 2, 0, -d / 2], [w / 2, h * .1 + .09, -d / 2], c, FLAT); g.tri([-w / 2, 0, -d / 2], [-w / 2, 0, d / 2], [-w / 2, h * .1 + .09, -d / 2], c, FLAT); g.quad([w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], [-w / 2, h * .1 + .09, -d / 2], [w / 2, h * .1 + .09, -d / 2], c, FLAT) }) }
    if (k === 5) { let y = 0; for (const [q, e] of [[1.06, .42], [.84, .28], [.60, .18], [.36, .06]]) { g.box(0, y, 0, w * q, h * e, d * q, c, WIN, s + y * 10, t, EDGE); y += h * e } g.pyr(0, y, 0, w * .36, .12, d * .36, t, EDGE); g.rod([0, y + .06, 0], [0, y + .36, 0], .009, STONE, FLAT, 5); g.ball(0, y + .37, 0, .020, rgb('#ff6a4a'), GLOW, 7) }
    if (k === 6) { g.turn([[0, w * .56], [h, w * .52]], 6, c, WIN, s, true); g.turn([[h, w * .52], [h + .14, 1e-5]], 6, t, EDGE, 0, true) }
  }))
  LOW.forEach(([x, z, w, d, h], n) => g.with(M(0, -.018, 0), () => { const c = N1[(n * 5 + 2) % 6], t = N2[(n * 5 + 2) % 6]; g.box(x, .034, z, w, h, d, c, WIN, n * 11 + 3, t, EDGE); g.frame(x, .034 + h, z, w, .014, d, t, EDGE, .018); roofbits(g, x, .034 + h, z, w, d, t, n) }))
  // the big wheel on the river bank
  g.with(M(2.32, .02, 1.04, 0, -.35, 0), () => { for (const s of [-1, 1]) for (const e of [-1, 1]) g.rod([s * .13, 0, e * .05], [0, .34, e * .02], .009, STONE, FLAT, 5); for (const z of [-.02, .02]) g.add(new TorusGeometry(.26, .006, 5, 30), rgb('#a57e62'), GLOW, M(0, .34, z)); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; if (i < 6) g.rod([Math.cos(a) * .26, .34 + Math.sin(a) * .26, 0], [-Math.cos(a) * .26, .34 - Math.sin(a) * .26, 0], .003, STONE, FLAT, 4); g.ball(Math.cos(a) * .28, .32 + Math.sin(a) * .28, 0, .020, i % 2 ? LAMP : rgb('#c98055'), GLOW, 6) } })
  // bridges
  for (const [x, z, a, l] of [[2.72, -1.32, Math.PI / 2, .56], [1.93, 0, 0, .60], [0, 1.86, Math.PI / 2, .56], [-2.72, 2.25, Math.PI / 2, .50]]) g.with(M(x, .014, z, 0, a, 0), () => { const w = Math.abs(x) > 2.5 ? .19 : .13; g.box(0, 0, 0, l, .014, w * 2, rgb('#262833'), FLAT); for (const s of [-1, 1]) { g.box(0, .0, s * w, l, .05, .022, STONE, EDGE); for (const e of [-.44, 0, .44]) g.ball(e * l, .072, s * w, .013, LAMP, GLOW, 6) } })
  return g.build()
}
export function trees() { const g = new Geo(), r = rand(77); TREES.forEach(([x, z], i) => g.with(M(0, .016, 0), () => tree(g, x + (r() - .5) * .04, z + (r() - .5) * .04, .17 + r() * .11, i * 3))); return g.build() }

// ---- dice ----
const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }
const FACE = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] }
export function dieShape() { const g = new Geo(); g.add(new RoundedBoxGeometry(1, 1, 1, 5, .17), rgb('#e9e2dc'), SHINE); for (const n in FACE) { const v = new Vector3(...FACE[n]), q = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), v); for (const [a, b] of PIP[n]) { const p = new Vector3(a * .245, b * .245, .502).applyQuaternion(q); g.with(M().compose(p, q, new Vector3(1, 1, 1)), () => g.add(new CircleGeometry(+n === 1 ? .15 : .105, 20), +n === 1 ? rgb('#b8472f') : rgb('#23223a'), GLOW)) } } return g.build() }
export const dieTurn = (n, yaw) => new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw).multiply(new Quaternion().setFromUnitVectors(new Vector3(...FACE[n]), new Vector3(0, 1, 0)))
