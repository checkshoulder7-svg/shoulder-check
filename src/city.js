// Downtown: the towers nobody owns, packed in from edge to edge. Dark stone and glass, lit from inside, with a warm glow coming up from the streets.
import { TorusGeometry } from 'three'
import { LOTS } from './plan.js'
import { Geo, M, rgb, FLAT, WIN, GLOW, EDGE, LEAF, BLINK } from './geo.js'

const WALL = ['#2b303c', '#332f3a', '#2a323a', '#37322f', '#2e3142', '#313439', '#352f36'].map(rgb), TOP = ['#2a2f3a', '#312d37', '#293138', '#322e2c', '#2c2f3d', '#2f3237', '#322d33'].map(rgb)
const STONE = rgb('#484955'), AMBER = rgb('#c08650'), PALE = rgb('#8b7f78'), COOL = rgb('#5f7693'), RED = rgb('#d8583f'), LAWN = rgb('#16221f'), PATH = rgb('#2b2c37')
const rand = s => () => { s = (s * 16807 + 11) % 2147483647; return (s & 0xffff) / 65536 }
export const PEAK = [0, 0, 0] // the very top of the tallest tower, filled in below; the winner stands there

const crownline = (g, y, w, d, c) => g.frame(0, y, 0, w, .016, d, c, GLOW, .012)
const beacon = (g, x, y, z, l = .3) => { g.rod([x, y, z], [x, y + l, z], .007, STONE, FLAT, 5); g.ball(x, y + l + .01, z, .017, RED, BLINK, 6) }
export const KIND = { // each stands on the ground at the middle of its lot and returns the height of its roof
  box(g, w, d, h, c, t, s, K = EDGE) { g.box(0, 0, 0, w, h, d, c, WIN, s, t, K); return h },
  step(g, w, d, h, c, t, s, K = EDGE) { let y = 0; const q = s % 2 ? 1 : -1;[[1, .56], [.78, .27], [.56, .17]].forEach(([k, e], i) => { g.box(q * w * (1 - k) * .42, y, -d * (1 - k) * .42, w * k, h * e, d * k, c, WIN, s + i * 3, t, K); y += h * e }); return h },
  deco(g, w, d, h, c, t, s, K = EDGE) { let y = 0;[[1, .42], [.82, .25], [.64, .16], [.46, .11], [.28, .06]].forEach(([k, e], i) => { g.box(0, y, 0, w * k, h * e, d * k, c, WIN, s + i * 2, t, K); y += h * e }); g.pyr(0, h, 0, w * .28, .14, d * .28, t, K); beacon(g, 0, h + .10, 0, .34); return h },
  taper(g, w, d, h, c, t, s, K = EDGE) { const q = .7071; g.turn([[0, w * q, d * q], [h * .94, w * q * .56, d * q * .56]], 4, c, WIN, s, true, Math.PI / 4); g.box(0, h * .94, 0, w * .50, h * .06, d * .50, t, K); crownline(g, h * .945, w * .58, d * .58, PALE); beacon(g, w * .1, h, 0, .22); return h },
  twist(g, w, d, h, c, t, s, K = EDGE) { const n = Math.max(6, Math.round(h / .17)), e = h / n, k = Math.min(w, d) * .84; for (let i = 0; i < n; i++) g.with(M(0, i * e, 0, 0, i * .085 + s, 0), () => { const q = k * (1 - i / n * .22); g.box(0, 0, 0, q, e * .93, q, c, WIN, s + (i % 4), t, K) }); return h },
  round(g, w, d, h, c, t, s, K = EDGE) { const q = Math.min(w, d) * .49; g.turn([[0, q], [h * .90, q]], 22, c, WIN, s); g.turn([[h * .90, q], [h * .91, q * .80]], 22, t, K); g.turn([[h * .91, q * .80], [h, q * .80]], 22, c, WIN, s + 2); g.turn([[h, q * .80], [h + .012, q * .76], [h + .012, 1e-5]], 22, t, K); return h },
  oct(g, w, d, h, c, t, s, K = EDGE) { const q = Math.min(w, d) * .53; g.turn([[0, q], [h * .8, q]], 8, c, WIN, s, true, Math.PI / 8); g.turn([[h * .8, q], [h * .8 + .012, q * .74]], 8, t, K, 0, true, Math.PI / 8); g.turn([[h * .8, q * .74], [h, q * .70]], 8, c, WIN, s + 3, true, Math.PI / 8); g.turn([[h, q * .70], [h + q * .5, 1e-5]], 8, t, K, 0, true, Math.PI / 8); return h },
  slab(g, w, d, h, c, t, s, K = EDGE) { const a = s % 2; g.box(a ? -w * .16 : 0, 0, a ? 0 : -d * .16, a ? w * .60 : w, h, a ? d : d * .60, c, WIN, s, t, K); g.box(a ? w * .30 : 0, 0, a ? 0 : d * .30, a ? w * .34 : w * .8, h * .72, a ? d * .8 : d * .34, c, WIN, s + 5, t, K); return h },
  wedge(g, w, d, h, c, t, s, K = EDGE) { const e = h * .86, u = h; g.box(0, 0, 0, w, e, d, c, WIN, s, t, K); const X = w / 2, Z = d / 2; g.quad([-X, e, Z], [X, e, Z], [X, u, -Z], [-X, u, -Z], t, K); g.quad([X, e, -Z], [-X, e, -Z], [-X, u, -Z], [X, u, -Z], c, WIN, s + 1); g.tri([X, e, Z], [X, e, -Z], [X, u, -Z], c, FLAT); g.tri([-X, e, -Z], [-X, e, Z], [-X, u, -Z], c, FLAT); return h * .92 },
  crown(g, w, d, h, c, t, s, K = EDGE) { const a = h * .80; g.box(0, 0, 0, w, a, d, c, WIN, s, t, K); g.box(0, a, 0, w * .80, h * .14, d * .80, c, WIN, s + 2, t, K); g.box(0, a + h * .14, 0, w * .52, h * .06, d * .52, t, K); if (K === EDGE) crownline(g, a + h * .14, w * .80, d * .80, s % 2 ? AMBER : COOL); return h },
  fins(g, w, d, h, c, t, s, K = EDGE) { g.box(0, 0, 0, w * .92, h * .95, d * .92, c, WIN, s, t, K); for (const u of [-.46, -.155, .155, .46]) { for (const v of [-1, 1]) { g.box(u * w, 0, v * d * .47, .020, h, .030, t, K); g.box(v * w * .47, 0, u * d, .030, h, .020, t, K) } } return h * .95 },
  twins(g, w, d, h, c, t, s, K = EDGE) { for (const q of [-1, 1]) g.with(M(q * w * .255, 0, q * d * .10), () => { const e = q > 0 ? h : h * .90; g.box(0, 0, 0, w * .40, e, d * .52, c, WIN, s + q, t, K); g.box(0, e, 0, w * .26, h * .05, d * .34, c, WIN, s + 6, t, K); crownline(g, e, w * .40, d * .52, PALE); if (q > 0) beacon(g, 0, e + h * .05, 0, .24) }); for (const [y, e] of [[.50, .032], [.70, .028]]) { g.box(0, h * y, 0, w * .22, e, .09, t, K); g.box(0, h * y + .008, .046, w * .20, e * .45, .003, AMBER, GLOW) } g.box(-w * .26, 0, d * .40, w * .42, .20, d * .16, c, WIN, s + 8, t, K); g.box(w * .26, 0, -d * .38, w * .42, .17, d * .18, c, WIN, s + 9, t, K); return h },
  peak(g, w, d, h, c, t, s) { // the tallest: five steps, corners cut away, a lit ring under a flat round top
    let y = 0; const c1 = rgb('#2d313f'), t1 = rgb('#363a49'), a = Math.min(w, d);[[.86, .30], [.72, .26], [.58, .20], [.45, .13]].forEach(([k, e], i) => { const q = a * k; g.box(0, y, 0, q * .72, h * e, q, c1, WIN, s + i * 2, t1, EDGE); g.box(0, y, 0, q, h * e * .955, q * .72, c1, WIN, s + i * 2 + 1, t1, EDGE); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.box(u * q * .40, y, v * q * .40, .026, h * e * .90, .026, t1, EDGE); y += h * e })
    g.turn([[y, a * .17], [h * .975, a * .155]], 20, c1, WIN, s + 9); for (const q of [.956, .966, .976]) g.turn([[h * q, a * .172], [h * q, a * .192], [h * q + .010, a * .192], [h * q + .010, a * .172]], 28, AMBER, GLOW); g.turn([[h * .984, a * .175], [h * .988, a * .195], [h, a * .195], [h, 1e-5]], 28, t1, EDGE); g.add(new TorusGeometry(a * .12, .004, 5, 26), PALE, GLOW, M(0, h + .003, 0, Math.PI / 2)); for (const [u, v] of [[.42, .42], [-.42, -.42], [.42, -.42], [-.42, .42]]) g.box(u * w, 0, v * d, w * .13, .20 + (u > 0 ? .06 : 0), d * .13, c, WIN, s + 11, t, EDGE)
    return h },
  park(g, w, d) { g.box(0, 0, 0, w * .97, .020, d * .97, LAWN, FLAT); g.with(M(0, .021, 0), () => { for (const a of [.75, -.75]) g.with(M(0, 0, 0, 0, a, 0), () => g.box(0, 0, 0, .040, .002, d * 1.12, PATH, FLAT)); g.turn([[0, .17], [.004, .17], [.004, 1e-5]], 22, PATH, FLAT); g.turn([[.004, .10], [.020, .10], [.020, .085], [.010, .085], [.010, 1e-5]], 20, rgb('#33506a'), FLAT) }); return .02 }
}
export function downtown() {
  const g = new Geo(), r = rand(91)
  LOTS.forEach(([x, z, w, d, h, k], n) => g.with(M(x, .014, z), () => {
    const v = (n * 5 + 1) % 7, c = WALL[v], t = TOP[v], s = n * 3 + 2, y = KIND[k](g, w, d, h, c, t, s)
    if (k === 'peak') { PEAK[0] = x; PEAK[1] = y + .014; PEAK[2] = z }
    if (k === 'park') { for (let i = 0; i < 22; i++) { const a = (r() - .5) * w * .88, b = (r() - .5) * d * .88; if (Math.hypot(a, b) < .21 || Math.abs(Math.abs(a) - Math.abs(b)) < .035) continue; const q = .10 + r() * .07, L = [rgb('#1f3a33'), rgb('#26402f'), rgb('#1b3434')][i % 3]; g.turn([[q * .22, 1e-5], [q * .40, q * .32], [q * .64, q * .38], [q * .88, q * .22], [q, 1e-5]].map(([e, u]) => [e + .02, u, u, a, b]), 7, L, LEAF) } for (const a of [0, 1, 2, 3]) g.ball(Math.cos(a * 1.571) * .19, .075, Math.sin(a * 1.571) * .19, .010, AMBER, GLOW, 6) }
    if (k === 'box' || k === 'step' || k === 'slab') { // plant on the roof: just enough to look real from above
      const a = k === 'box' ? w : w * .5, b = k === 'box' ? d : d * .5, m = Math.min(a, b); if (m < .13) return; if (r() > .35) g.box(a * .16, y, -b * .16, a * .30, .030, b * .34, t, EDGE); if (r() > .62) g.box(-a * .22, y, b * .20, a * .20, .020, b * .22, STONE, EDGE); if (h > .8 && r() > .72) g.turn([[y, .030], [y + .012, .030], [y + .012, .024]].map(([e, q]) => [e, q, q, -a * .18, -b * .18]), 12, PALE, FLAT); if (h > 2.1) beacon(g, a * .16, y + .03, -b * .16, .16) }
  }))
  return g.build()
}
