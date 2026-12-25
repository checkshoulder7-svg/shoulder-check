// The pieces: eight little objects and six chessmen, cast in silver, each on a dark foot. The metal does the talking. The player's colour is only an accent, but a lit one:
// a slim ring in the foot, and one small detail on each object. All original, all made from simple parts.
import { TorusGeometry, ExtrudeGeometry, Shape, Vector3 } from 'three'
import { Geo, M, rgb, SHINE, GLOW, METAL, LIT } from './geo.js'
import { SHADE } from './shade.js'
const PEWTER = rgb('#cfd0d5'), STEEL = rgb('#adb1bb'), DARK = rgb('#43444c'), FOOT = rgb('#4b4e5a'), INK = rgb('#0f1016'), STONE = rgb('#7d818e'), SILVER = rgb('#b9bcc5'), GRIP = rgb('#22232b'), W = [1, 1, 1], PI = Math.PI, K = METAL

// ---- parts. They share their corners, so a piece stays light ----
// (read by number, not unpacked with [y, r, ...]: Safari's engine sometimes trips over unpacking with defaults once it has sped this loop up)
const lathe = (g, R, seg, c = PEWTER, k = K) => { // like turning on a lathe. rings: [height, radius, other radius?, middle x?, middle z?]
  const base = g.p.length / 3; R.forEach((e, i) => { const y = e[0], r = e[1], q = e[2] === undefined ? r : e[2], cx = e[3] || 0, cz = e[4] || 0, p = R[Math.max(0, i - 1)], n = R[Math.min(R.length - 1, i + 1)], dy = n[0] - p[0], dr = n[1] - p[1], l = Math.hypot(dy, dr) || 1; for (let j = 0; j < seg; j++) { const t = j / seg * 2 * PI, s = Math.sin(t), e = Math.cos(t); g.v(cx + s * r, y, cz + e * q, s * dy / l, -dr / l, e * dy / l, c, 9, 9, 99, 99, k, 0) } })
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < seg; j++) { const a = base + i * seg + j, b = base + i * seg + (j + 1) % seg; g.i.push(a, b, b + seg, a, b + seg, a + seg) }
}
const ball = (g, x, y, z, r, c = PEWTER, k = K, seg = 10, sy = 1, sz = 1, n = 6) => g.with(M(x, y, z), () => lathe(g, Array.from({ length: n + 1 }, (_, i) => { const t = -PI / 2 + i / n * PI; return [Math.sin(t) * r * sy, Math.max(1e-5, Math.cos(t) * r), Math.max(1e-5, Math.cos(t) * r * sz)] }), seg, c, k))
const rod = (g, A, B, r, c = PEWTER, k = K, seg = 7, r2 = r) => { const d = new Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), l = d.length(), m = M(), q = m.clone(); d.normalize(); q.makeRotationAxis(Math.abs(d.y) > .99999 ? new Vector3(1, 0, 0) : new Vector3(d.z, 0, -d.x).normalize(), Math.acos(Math.max(-1, Math.min(1, d.y)))); q.setPosition(...A); g.with(q, () => lathe(g, [[0, 1e-5], [0, r], [l, r2], [l, 1e-5]], seg, c, k)) }
const cube = (g, x, y, z, w, h, d, r = .012, c = PEWTER, k = K, rx = 0, ry = 0, rz = 0) => g.with(M(x, y, z, rx, ry, rz), () => { // a box with its edges taken off
  const H = [w / 2, h / 2, d / 2], q = Math.min(r, ...H.map(v => v * .96)), id = {}, I = (a, S) => id[a + '|' + S]
  for (let a = 0; a < 3; a++) for (const s of [1, -1]) for (const u of [1, -1]) for (const v of [1, -1]) { const S = [0, 0, 0], N = [0, 0, 0]; S[a] = N[a] = s; S[(a + 1) % 3] = u; S[(a + 2) % 3] = v; id[a + '|' + S] = g.v(...S.map((e, i) => e * (i === a ? H[i] : H[i] - q)), ...N, c, 9, 9, 99, 99, k, 0) }
  for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, e = (a + 2) % 3, at = (o, p, q, r) => { const S = [0, 0, 0]; S[a] = p; S[b] = q; S[e] = r; return I(o, S) }; for (const s of [1, -1]) { const [A, B, C, D] = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([u, v]) => at(a, s, u, v)); g.i.push(A, B, C, A, C, D); for (const t of [1, -1]) { const A0 = at(b, -1, s, t), A1 = at(b, 1, s, t), B1 = at(e, 1, s, t), B0 = at(e, -1, s, t); g.i.push(A0, A1, B1, A0, B1, B0) } } }
  for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) g.i.push(I(0, [x, y, z]), I(1, [x, y, z]), I(2, [x, y, z]))
})
// a smooth surface through a grid of points. wrap: the rows close on themselves
const skin = (g, P, c, k, { wrap = false, flip = false } = {}) => { // flip: the other side is the outside
  const n = P.length, m = P[0].length, V = a => new Vector3(...a), base = g.p.length / 3, a = new Vector3(), b = new Vector3()
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const L = P[i][wrap ? (j - 1 + m) % m : Math.max(0, j - 1)], R = P[i][wrap ? (j + 1) % m : Math.min(m - 1, j + 1)], D = P[Math.max(0, i - 1)][j], U = P[Math.min(n - 1, i + 1)][j]; a.copy(V(R)).sub(V(L)); b.copy(V(U)).sub(V(D)); a.cross(b); if (a.lengthSq() < 1e-14) a.set(0, 1, 0); a.normalize(); if (flip) a.negate(); g.v(...P[i][j], a.x, a.y, a.z, typeof c === 'function' ? c(i, j) : c, 9, 9, 99, 99, typeof k === 'function' ? k(i, j) : k, 0)
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < (wrap ? m : m - 1); j++) { const q = base + i * m + j, w = base + i * m + (j + 1) % m, e = q + m, r = w + m; flip ? g.i.push(q, e, w, w, e, r) : g.i.push(q, w, e, w, r, e) }
}
// afterwards, turn round any triangle whose corners run against its own surface
const tidy = g => { const p = g.p, n = g.n, x = g.i; for (let t = 0; t < x.length; t += 3) { const a = x[t] * 3, b = x[t + 1] * 3, c = x[t + 2] * 3, u = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], w = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]], N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (N[0] * (n[a] + n[b] + n[c]) + N[1] * (n[a + 1] + n[b + 1] + n[c + 1]) + N[2] * (n[a + 2] + n[b + 2] + n[c + 2]) < 0) { const q = x[t + 1]; x[t + 1] = x[t + 2]; x[t + 2] = q } } }
const ring = (g, x, y, z, R, r, c = PEWTER, k = K, rx = 0, ry = 0, rz = 0, seg = 26) => g.add(new TorusGeometry(R, r, 7, seg), c, k, M(x, y, z, rx, ry, rz))
const disc = (g, x, y, z, r, t, c = PEWTER, k = K, rx = 0, ry = 0, rz = 0, seg = 22) => g.with(M(x, y, z, rx, ry, rz), () => lathe(g, [[-t / 2, 1e-5], [-t / 2, r * .90], [-t * .28, r], [t * .28, r], [t / 2, r * .90], [t / 2, 1e-5]], seg, c, k)) // a coin with soft edges, lying flat unless turned
const plate = (g, shape, depth, bevel, m, c = PEWTER, k = K, seg = 2, curve = 8) => { const e = new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: curve }); e.translate(0, 0, -depth / 2); g.add(e, c, k, m) }
const poly = (...p) => { const s = new Shape(); s.moveTo(...p[0]); for (const q of p.slice(1)) s.lineTo(...q); s.closePath(); return s }

// the foot everything stands on: dark metal, and the player's ring, lit, where it can be seen from above
const foot = g => { lathe(g, [[0, 1e-5], [0, .296], [.008, .310], [.048, .312], [.064, .308], [.075, .297], [.078, .290]], 48, FOOT); lathe(g, [[.078, .290], [.0835, .284], [.0835, .250], [.078, .244]], 48, W, LIT); lathe(g, [[.078, .244], [.081, .238], [.081, .1], [.081, 1e-5]], 40, FOOT) }

// what every chessman stands on, the stem that rises from it, and the collar under the head
const base = g => lathe(g, [[.080, .212], [.092, .218], [.106, .218], [.118, .208], [.124, .190], [.130, .184], [.142, .186], [.154, .178], [.166, .158], [.178, .150], [.186, .148]].map(([y, r]) => [y, r * .94]), 40, STONE)
const stem = (g, top, r) => { base(g); const n = 10; lathe(g, Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [.186 + (top - .186) * t, r + (.133 - r) * Math.pow(1 - t, 2.4)] }), 32, STONE) }
const collar = (g, y, r) => { lathe(g, [[y - .012, r * .60], [y - .004, r * .92], [y + .004, r], [y + .012, r], [y + .019, r * .92], [y + .026, r * .66], [y + .036, r * .60]], 32) }

const wide = (g, fn, k = 1.17) => g.with(M(0, 0, 0, 0, 0, 0, k, 1, k), fn) // the heads are fuller than on a real board, because here you look down on them

const CHARMS = [
  g => { // a night taxi
    g.with(M(0, .082, 0), () => {
      const b = new Shape(); b.moveTo(-.300, .070); b.lineTo(-.322, .100); b.quadraticCurveTo(-.330, .178, -.262, .194); b.lineTo(-.205, .202); b.lineTo(.110, .214); b.lineTo(.262, .198); b.quadraticCurveTo(.318, .186, .322, .120); b.lineTo(.312, .070); b.lineTo(.300, .070); b.absarc(.212, .070, .088, 0, PI, false); b.lineTo(-.124, .070); b.absarc(-.212, .070, .088, 0, PI, false); b.closePath()
      plate(g, b, .186, .020, M(0, 0, 0, 0, -PI / 2, 0)); const c = new Shape(); c.moveTo(-.238, .196); c.quadraticCurveTo(-.236, .318, -.186, .344); c.quadraticCurveTo(-.150, .360, -.080, .360); c.lineTo(.010, .358); c.quadraticCurveTo(.054, .354, .066, .326); c.lineTo(.108, .210); c.closePath(); plate(g, c, .154, .022, M(0, 0, 0, 0, -PI / 2, 0))
      for (const s of [1, -1]) { // windows, wings, running board, stripe in the player's colour
        for (const p of [[[-.206, .224], [-.204, .296], [-.170, .326], [-.092, .334], [-.092, .224]], [[-.070, .224], [-.070, .334], [.018, .332], [.040, .318], [.074, .224]]]) plate(g, poly(...p), .004, .003, M(s * .1005, 0, 0, 0, -PI / 2, 0), INK, SHINE, 1)
        for (const z of [.212, -.212]) { g.with(M(s * .108, .078, z), () => { const P = []; for (let i = 0; i <= 12; i++) { const a = -.10 + i / 12 * (PI + .20), R = []; for (let j = 0; j <= 6; j++) { const e = j / 6 * PI, w = Math.sin(e) * .034, q = .092 + Math.sin(e) * .022; R.push([s * (Math.cos(e) * -.040 + .006), Math.sin(a) * q, Math.cos(a) * q * 1.06]) } P.push(R) } skin(g, P, PEWTER, K, { flip: s < 0 }) })
          disc(g, s * .108, .072, z, .070, .050, DARK, K, 0, 0, PI / 2, 24); disc(g, s * .136, .072, z, .040, .018, PEWTER, K, 0, 0, PI / 2, 18) }
        cube(g, s * .126, .082, 0, .030, .014, .250, .006, STEEL); cube(g, s * .1155, .160, 0, .010, .014, .330, .004, PEWTER); g.with(M(s * .094, .186, .286, PI / 2), () => { lathe(g, [[-.050, 1e-5], [-.030, .020], [.000, .030], [.022, .032], [.026, .027]], 16, PEWTER, K); lathe(g, [[.022, .027], [.030, .018], [.032, 1e-5]], 14, rgb('#ffe7b0'), GLOW) }); ball(g, s * .092, .150, -.316, .015, rgb('#d9573f'), GLOW, 8)
        rod(g, [s * .118, .230, .070], [s * .140, .240, .070], .004, PEWTER, K, 5); ball(g, s * .144, .243, .070, .012, PEWTER, K, 8) }
      cube(g, 0, .140, .322, .112, .086, .020, .012, STEEL); for (let i = -3; i <= 3; i++) cube(g, i * .014, .140, .333, .0045, .070, .008, .002, PEWTER); cube(g, 0, .216, .19, .016, .012, .19, .005, PEWTER); ball(g, 0, .222, .290, .011, PEWTER, K, 8); for (const z of [.352, -.344]) { rod(g, [-.112, .088, z], [.112, .088, z], .0125, PEWTER, K, 10); for (const s of [1, -1]) ball(g, s * .112, .088, z, .0125, PEWTER, K, 10) }
      cube(g, 0, .274, .1100, .146, .092, .008, .003, INK, SHINE, -.345); cube(g, 0, .288, -.2570, .116, .062, .010, .003, INK, SHINE, .07)
      cube(g, 0, .402, -.050, .118, .044, .050, .014, W, LIT); cube(g, 0, .380, -.050, .128, .010, .056, .004, PEWTER) })
  },
  g => { // a sailing boat
    g.with(M(0, .078, 0), () => {
      const N = 16, sec = i => { const t = i / N, z = -.285 + .60 * t, w = .112 * Math.pow(Math.sin(PI * Math.min(1, .16 + .84 * t)), .62) * (t > .97 ? .25 : 1), top = .160 + .075 * Math.pow(Math.abs(t - .38) / .62, 2.2), bot = .030 + .105 * Math.pow(Math.max(0, t - .55) / .45, 2.4) + .030 * Math.pow(Math.max(0, .25 - t) / .25, 2); return { z, w: Math.max(.004, w), top, bot } }
      const H = [], D = [], E = [[], []]; for (let i = 0; i <= N; i++) { const s = sec(i), R = []; for (let j = 0; j <= 12; j++) { const a = j / 12 * PI; R.push([Math.cos(a) * s.w * (1 - .10 * Math.sin(a)), s.top - (s.top - s.bot) * Math.pow(Math.sin(a), .72), s.z]) } H.push(R); D.push([1, .5, 0, -.5, -1].map(x => [x * s.w * .90, s.top - .016 + .004 * (1 - x * x), s.z])); E[0].push([s.w, s.top, s.z, .0085, .0075]); E[1].push([-s.w, s.top, s.z, .0085, .0075]) }
      skin(g, H, PEWTER, K, { flip: true }); skin(g, D, STEEL, K); for (const e of E) g.loft(e, 8, PEWTER, K); const st = sec(0); plate(g, (() => { const s = new Shape(); s.moveTo(-st.w, st.top); for (let j = 0; j <= 10; j++) { const a = PI - j / 10 * PI; s.lineTo(Math.cos(a) * st.w * (1 - .10 * Math.sin(a)), st.top - (st.top - st.bot) * Math.pow(Math.sin(a), .72)) } s.closePath(); return s })(), .004, .002, M(0, 0, st.z - .002), PEWTER)
      cube(g, 0, .186, -.135, .092, .052, .150, .014, PEWTER); cube(g, 0, .216, -.135, .104, .010, .165, .004, STEEL); rod(g, [0, .14, .045], [0, .800, .045], .0115, PEWTER, K, 10, .007); rod(g, [0, .243, .045], [0, .236, -.275], .0085, PEWTER, K, 8); ball(g, 0, .236, -.275, .011, PEWTER, K, 8)
      const sail = (f, c = PEWTER) => { const A = [], n = 9, m = 7; for (let i = 0; i <= n; i++) A.push(Array.from({ length: m + 1 }, (_, j) => f(i / n, j / m))); skin(g, A, c, K); skin(g, A.map(r => r.map(([x, y, z]) => [x - .007, y, z])), c, K, { flip: true }) }
      sail((u, v) => { const c = .300 * Math.pow(1 - u, .86) + .012, y = .262 + .510 * u; return [Math.sin(PI * Math.pow(v, .8)) * (1 - u * .8) * .062, y - .012 * Math.sin(PI * v) * (1 - u), .036 - c * v] }); sail((u, v) => { const zf = .300 - .245 * u, za = .062 + .000 * u, y = .235 + .455 * u; return [Math.sin(PI * v) * (1 - u) * .058, y - v * .015 * (1 - u), zf + (za - zf) * v * (1 - u * .15)] }, STEEL)
      for (const u of [.25, .5, .74]) { const c = .300 * Math.pow(1 - u, .86) + .012, y = .262 + .510 * u; for (const o of [.0065, -.0135]) g.loft(Array.from({ length: 9 }, (_, j) => { const v = j / 8 * .96; return [Math.sin(PI * Math.pow(v, .8)) * (1 - u * .8) * .062 + o, y - .012 * Math.sin(PI * v) * (1 - u), .036 - c * v, .0028] }), 5, STEEL, K) }
      { const A = [], n = 8; for (let i = 0; i <= n; i++) A.push([0, 1].map(j => [Math.sin(i / n * 5) * .016, .800 - j * .078 * (1 - i / n) - i / n * .022, .040 - i / n * .190])); skin(g, A, W, LIT); skin(g, A, W, LIT, { flip: true }) } // the pennant
      ball(g, 0, .803, .045, .012, PEWTER, K, 8)
      rod(g, [.0, .235, .318], [0, .205, .230], .006, PEWTER, K, 6)
      { const A = [], n = 22, m = 60; for (let i = 0; i <= n; i++) { const r = .206 * i / n; A.push(Array.from({ length: m }, (_, j) => { const a = j / m * 2 * PI, x = Math.sin(a) * r, z = Math.cos(a) * r, e = Math.min(1, (1 - i / n) * 5); return [x, .006 + e * (.022 + .017 * Math.sin(z * 34 + Math.sin(x * 15) * 1.1) + .008 * Math.sin(x * 38 - z * 17)), z] })) } skin(g, A, STEEL, K, { wrap: true, flip: true }) } }) // a choppy little sea
  },
  g => { // a propeller plane, just off the ground
    lathe(g, [[.080, .062], [.092, .060], [.108, .034], [.130, .018], [.200, .0125], [.440, .0110]], 14, STEEL, K)
    g.with(M(0, .520, 0, -.20, 0, .16), () => {
      g.loft([[0, 0, .335, .020], [0, 0, .328, .048], [0, 0, .300, .066], [0, 0, .235, .074], [0, .002, .120, .076], [0, .004, .000, .070], [0, .008, -.130, .052], [0, .014, -.250, .031], [0, .022, -.325, .015], [0, .024, -.338, .004]].map(([x, y, z, r]) => [x, y, z, r, r * 1.10]), 20, PEWTER, K)
      ring(g, 0, 0, .300, .066, .0085, STEEL); ring(g, 0, .001, .200, .0755, .0045, STEEL); disc(g, 0, 0, .331, .050, .02, DARK, K, PI / 2, 0, 0, 18)
      for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; ball(g, Math.cos(a) * .040, Math.sin(a) * .040, .338, .0095, STEEL, K, 6) } // the engine
      const wing = (x0, y, z, span, chord, thick, n = 14) => { for (const s of [1, -1]) { const P = []; for (let i = 0; i <= n; i++) { const t = i / n, c = chord * Math.sqrt(Math.max(.002, 1 - Math.pow(t, 2.6))), h = thick * Math.sqrt(Math.max(.01, 1 - t * .86)), R = []; for (let j = 0; j < 18; j++) { const a = j / 18 * 2 * PI, q = Math.cos(a); R.push([s * (x0 + span * t), y + t * span * .10 + Math.sin(a) * h * (q > 0 ? 1 : 1 + q * .45), z + q * c * .5 - c * .10 * t]) } P.push(R) } skin(g, P, PEWTER, K, { wrap: true, flip: s > 0 }) } }
      wing(0, -.030, .110, .390, .176, .0155); wing(0, .026, -.275, .152, .092, .0085, 8)
      { const s = new Shape(); s.moveTo(-.345, .020); s.quadraticCurveTo(-.375, .135, -.335, .165); s.quadraticCurveTo(-.290, .170, -.262, .105); s.quadraticCurveTo(-.235, .055, -.175, .040); s.closePath(); plate(g, s, .008, .006, M(0, 0, 0, 0, -PI / 2, 0)) }
      for (const s of [1, -1]) { g.with(M(s * .240, .0085, .098, 0, 0, s * .100), () => lathe(g, [[-.004, .056], [.0035, .053], [.0055, .046], [.0055, 1e-5]], 22, W, LIT)); rod(g, [s * .075, -.040, .165], [s * .098, -.138, .185], .0075, STEEL, K, 7); disc(g, s * .102, -.146, .186, .036, .024, DARK, K, 0, 0, PI / 2, 18); disc(g, s * .114, -.146, .186, .016, .008, PEWTER, K, 0, 0, PI / 2, 12) }
      g.with(M(0, .070, .020), () => ball(g, 0, 0, 0, .046, INK, SHINE, 14, .92, 1.75)); ring(g, 0, .068, .042, .046, .004, PEWTER); ring(g, 0, .066, -.012, .046, .004, PEWTER)
      g.with(M(0, 0, .352, 0, 0, .5), () => { g.with(M(0, 0, 0, PI / 2), () => lathe(g, [[-.012, .024], [.004, .023], [.022, .014], [.032, 1e-5]], 16, PEWTER, K)); for (const s of [1, -1]) g.with(M(0, s * .098, .002, 0, s * .5, 0), () => ball(g, 0, 0, 0, .023, PEWTER, K, 12, 4.0, .30)) }) })
  },
  g => { // an old door key, propped on a stand
   cube(g, 0, .150, -.085, .060, .150, .034, .010, STEEL, K, -.35); cube(g, 0, .100, -.03, .150, .040, .190, .014, STEEL)
   g.with(M(0, .020, .285, -.92), () => {
    lathe(g, [[.098, 1e-5], [.100, .016], [.112, .026], [.128, .030], [.140, .024], [.470, .0235], [.476, .034], [.486, .037], [.496, .034], [.500, .027], [.516, .026], [.520, .040], [.532, .044], [.544, .040], [.548, .028], [.566, .024], [.610, .0235], [.618, .031], [.630, .031], [.640, .024], [.664, .022]], 22, PEWTER, K)
    for (const [x, y] of [[-.086, .686], [.086, .686], [0, .784]]) { ring(g, x, y, 0, .064, .0205); ring(g, x, y, 0, .064, .0055, STEEL, K, 0, 0, 0, 30) } ball(g, -.158, .686, 0, .020, PEWTER, K, 10); ball(g, .158, .686, 0, .020, PEWTER, K, 10); ball(g, 0, .866, 0, .022, PEWTER, K, 10)
    for (const s of [1, -1]) { ring(g, 0, .700, s * .010, .038, .008, STEEL); g.with(M(0, .700, s * .012, s * PI / 2), () => lathe(g, [[0, .038], [.012, .034], [.022, .020], [.025, 1e-5]], 20, W, LIT)) }
    for (const [x, y, w, h, d] of [[.082, .178, .122, .036, .030], [.066, .209, .090, .034, .026], [.088, .246, .134, .042, .030], [.060, .280, .076, .034, .026], [.078, .309, .112, .030, .030]]) cube(g, x, y, 0, w, h, d, .006); cube(g, .132, .246, 0, .030, .085, .030, .007) })
  },
  g => { // a stovetop coffee pot
    const F = (R, c = PEWTER) => { for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < 8; j++) { const [y, r] = R[i], [Y, q] = R[i + 1], a0 = (j / 8 + 1 / 16) * 2 * PI, a1 = a0 + PI / 4, am = a0 + PI / 8, l = Math.hypot(Y - y, q - r) || 1, ny = -(q - r) / l, nr = (Y - y) / l, pt = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r], nn = (a, u) => { const b = am + (a - am) * .62; return [Math.sin(b) * nr, ny + u, Math.cos(b) * nr] }, o = Math.abs(Y - y) > .05 ? .16 : 0, V = [[a0, r, y, -o], [a1, r, y, -o], [a1, q, Y, o], [a0, q, Y, o]].map(([a, r, y, u]) => g.v(...pt(a, r, y), ...nn(a, u), c, 9, 9, 99, 99, K, 0)); g.i.push(V[0], V[1], V[2], V[0], V[2], V[3]) } }; F([[.080, 1e-5], [.080, .134], [.094, .152], [.112, .152], [.286, .124], [.300, .118]]); lathe(g, [[.292, .112], [.294, .126], [.302, .134], [.332, .134], [.340, .126], [.342, .110]], 30, STEEL, K); for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; rod(g, [Math.sin(a) * .134, .302, Math.cos(a) * .134], [Math.sin(a) * .134, .332, Math.cos(a) * .134], .0038, PEWTER, K, 5) }
    F([[.340, .108], [.352, .110], [.560, .150], [.574, .156], [.590, .156], [.594, .150]]); F([[.594, .148], [.604, .146], [.650, .052], [.656, .026]], STEEL); lathe(g, [[.650, .018], [.668, .012], [.674, .022], [.686, .032], [.704, .032], [.720, .020], [.725, 1e-5]], 16, W, LIT)
    { const A = [0, .470, .136], b = .056; g.tri([-b, .588, .128], [0, .470, .128], [0, .592, .226], PEWTER, K, 0); g.tri([0, .470, .128], [b, .588, .128], [0, .592, .226], PEWTER, K, 0); g.tri([-b, .588, .128], [0, .592, .226], [b, .588, .128], STEEL, K, 0) } // the lip
    cube(g, 0, .566, -.172, .034, .040, .060, .008, STEEL); g.loft([[0, .574, -.176, .024, .019], [0, .590, -.226, .027, .021], [0, .576, -.270, .029, .023], [0, .530, -.288, .030, .024], [0, .462, -.280, .030, .024], [0, .392, -.262, .028, .022], [0, .334, -.244, .024, .019], [0, .318, -.240, .013, .010]], 14, GRIP, SHINE); ball(g, 0, .319, -.240, .015, GRIP, SHINE, 10)
    g.with(M(.120, .205, .050, 0, 0, 0), () => disc(g, .020, 0, 0, .020, .022, STEEL, K, 0, 0, PI / 2, 12)); ring(g, 0, .604, -.150, .012, .006, STEEL, K, 0, PI / 2)
  },
  g => { // a gramophone
    cube(g, 0, .096, 0, .440, .030, .440, .010, STEEL); cube(g, 0, .164, 0, .385, .118, .385, .014); cube(g, 0, .226, 0, .420, .020, .420, .008, STEEL)
    for (const [x, z, r] of [[0, .1945, 0], [0, -.1945, 0], [.1945, 0, PI / 2], [-.1945, 0, PI / 2]]) { cube(g, x, .164, z, .270, .066, .006, .003, DARK, K, 0, r); } for (const x of [-1, 1]) for (const z of [-1, 1]) { lathe(g, [[.108, .021], [.114, .024], [.120, .019], [.206, .019], [.212, .024], [.218, .021]].map(([y, r]) => [y, r, r, x * .190, z * .190]), 12, PEWTER, K) }
    disc(g, 0, .245, .030, .158, .018, STEEL); lathe(g, [[.254, .150], [.2585, .148], [.2585, .060]].map(([y, r]) => [y, r, r, 0, .030]), 34, INK, SHINE); for (const r of [.128, .104, .080]) ring(g, 0, .2585, .030, r, .0016, DARK, SHINE, PI / 2, 0, 0, 34); lathe(g, [[.2585, .062], [.261, .060], [.261, 1e-5]].map(([y, r]) => [y, r, r, 0, .030]), 24, W, LIT); ball(g, 0, .263, .030, .009, PEWTER, K, 8)
    lathe(g, [[.236, .036], [.246, .034], [.256, .024]].map(([y, r]) => [y, r, r, 0, -.165]), 16, STEEL, K); g.loft([[0, .240, -.165, .021], [0, .330, -.172, .021], [0, .410, -.176, .022], [0, .465, -.166, .023], [0, .505, -.138, .025], [0, .530, -.100, .028], [0, .546, -.062, .031]], 14, PEWTER, K); ring(g, 0, .410, -.176, .0235, .006, STEEL, K, PI / 2)
    g.with(M(0, .538, -.080, 1.02), () => { const P = [], Q = [], n = 11, m = 54; for (let i = 0; i <= n; i++) { const t = i / n, y = t * .330 - Math.pow(t, 7) * .030, r = .029 + .030 * t + .185 * Math.pow(t, 3.3), A = [], B = []; for (let j = 0; j < m; j++) { const a = j / m * 2 * PI, f = Math.abs(Math.sin(a * 4.5 + .0)), e = r * (1 + .085 * Math.pow(t, 2.2) * (Math.pow(f, .55) - .5)); A.push([Math.sin(a) * e, y - .016 * Math.pow(t, 5) * (1 - f), Math.cos(a) * e]); B.push([Math.sin(a) * (e - .006), y - .016 * Math.pow(t, 5) * (1 - f) + .002, Math.cos(a) * (e - .006)]) } P.push(A); Q.push(B) } skin(g, P, PEWTER, K, { wrap: true }); skin(g, Q, STEEL, K, { wrap: true, flip: true })
      g.loft(Array.from({ length: m + 1 }, (_, j) => { const p = P[n][j % m]; return [p[0], p[1] + .001, p[2], .0062] }), 6, PEWTER, K) })
    rod(g, [.0, .400, -.150], [.0, .300, -.020], .0085, STEEL, K, 8); ball(g, 0, .300, -.020, .020, PEWTER, K, 12, .8); rod(g, [0, .296, -.018], [0, .262, -.012], .004, STEEL, K, 6); rod(g, [.190, .164, -.02], [.250, .164, -.02], .010, STEEL, K, 9); rod(g, [.250, .164, -.02], [.250, .222, .024], .0085, PEWTER, K, 9); rod(g, [.250, .222, .024], [.300, .222, .024], .010, GRIP, SHINE, 9); ball(g, .300, .222, .024, .013, GRIP, SHINE, 9)
  },
  g => { // a saxophone, leaning back on its stand
   rod(g, [-.055, .085, -.215], [-.060, .335, -.150], .011, STEEL, K, 9); rod(g, [-.135, .092, -.215], [.025, .092, -.215], .011, STEEL, K, 9); rod(g, [-.100, .335, -.150], [-.020, .335, -.150], .011, STEEL, K, 9); for (const x of [-.100, -.020]) ball(g, x, .335, -.150, .017, STEEL, K, 9)
   g.with(M(.010, .040, .150, -.62), () => {
    const B = [[-.232, .790, .010], [-.205, .806, .0135], [-.165, .826, .0145], [-.128, .836, .0155], [-.094, .828, .0170], [-.074, .802, .0185], [-.069, .760, .0205], [-.068, .700, .0235], [-.066, .600, .0290], [-.063, .500, .0345], [-.059, .400, .0405], [-.053, .310, .0460], [-.036, .232, .0510], [.002, .180, .0550], [.056, .168, .0590], [.108, .198, .0630], [.138, .256, .0670], [.152, .320, .0730], [.163, .380, .0830], [.174, .430, .1000], [.183, .466, .1230], [.189, .486, .1480], [.192, .492, .1600]].map(([x, y, r]) => [x, y, 0, r])
    const lp = (P, f, k = K, c = PEWTER) => { // like loft, but for a path that bends in the plane facing you
      const n = 24, R = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; return Array.from({ length: n }, (_, j) => { const q = j / n * 2 * PI, r = p[3]; return [p[0] - ty * Math.cos(q) * r, p[1] + tx * Math.cos(q) * r, p[2] + Math.sin(q) * r] }) }); skin(g, R, c, k, { wrap: true, flip: f }) }
    lp(B, false); lp(B.slice(16).map(([x, y, z, r], i) => [x, y + .001, z, r - .007]), true, K, STEEL); { const e = B[B.length - 1], d = B[B.length - 3], a = Math.atan2(e[0] - d[0], e[1] - d[1]); g.with(M(e[0], e[1], 0, 0, 0, -a), () => ring(g, 0, 0, 0, .160, .0075, PEWTER, K, PI / 2)); g.with(M(.150, .315, 0, 0, 0, -.18), () => { lathe(g, [[0, .064], [.004, 1e-5]], 20, DARK, K) }) }
    for (const [x, y, r, a] of [[-.069, .755, .0225, 0], [-.0635, .515, .0365, .03], [-.053, .312, .0490, .10], [.140, .262, .0705, -.25]]) g.with(M(x, y, 0, 0, 0, a), () => ring(g, 0, 0, 0, r, .0070, STEEL, K, PI / 2)); rod(g, [-.232, .790, 0], [-.262, .770, 0], .0100, INK, SHINE, 10, .0060); ring(g, -.212, .801, 0, .0145, .0050, STEEL, K, 0, 1.15)
    for (const [x, y, r] of [[-.068, .690, .016], [-.067, .640, .017], [-.065, .590, .018], [-.063, .470, .021], [-.061, .418, .022], [-.057, .364, .024]]) { const z = .024 + (.70 - y) * .062; g.with(M(x, y, z, PI / 2), () => { lathe(g, [[0, r * .55], [.010, r], [.016, r], [.020, r * .8], [.018, 1e-5]], 16, STEEL, K); lathe(g, [[.016, r * .66], [.023, r * .62], [.029, r * .36], [.031, 1e-5]], 12, W, LIT) }) }
    for (const [x, y, r] of [[.150, .300, .030], [.112, .200, .027]]) g.with(M(x, y, .066, PI / 2), () => { lathe(g, [[0, r * .55], [.010, r], [.016, r], [.022, r * .85], [.018, 1e-5]], 18, STEEL, K) }); rod(g, [-.026, .735, .022], [-.012, .300, .052], .0052, PEWTER, K, 7); rod(g, [-.102, .700, .012], [-.106, .330, .034], .0045, PEWTER, K, 7); for (const y of [.70, .60, .50, .40, .32]) ball(g, -.026 + (.735 - y) * .032, y, .022 + (.735 - y) * .069, .0085, STEEL, K, 7)
    g.loft([[-.020, .440, .0, .0055], [.030, .446, 0, .0055], [.085, .430, 0, .0055], [.092, .425, 0, .0055]], 6, STEEL, K)
    })
   lathe(g, [[.080, .100], [.090, .098], [.104, .080], [.125, .072], [.135, .062], [.137, 1e-5]].map(([y, r]) => [y, r, r, .045, .055]), 22, STEEL, K)
  },
  g => { // an open umbrella
    const n = 9, m = 64, P = [], Q = []; for (let i = 0; i <= n; i++) { const t = i / n, A = [], B = []; for (let j = 0; j < m; j++) { const a = j / m * 2 * PI, u = (a * 8 / (2 * PI)) % 1, s = 4 * u * (1 - u), w = Math.pow(t, 1.5), r = .368 * Math.sin(t * 1.36) / Math.sin(1.36) * (1 - .060 * s * w), y = .800 - .235 * (1 - Math.cos(t * 1.36)) / (1 - Math.cos(1.36)) - .010 * s * Math.sin(t * PI) + .030 * s * Math.pow(t, 4); A.push([Math.sin(a) * r, y, Math.cos(a) * r]); B.push([Math.sin(a) * r * .985, y - .008, Math.cos(a) * r * .985]) } P.push(A); Q.push(B) }
    skin(g, P, PEWTER, K, { wrap: true, flip: true }); skin(g, Q, STEEL, K, { wrap: true }); g.loft(Array.from({ length: m + 1 }, (_, j) => { const e = P[n][j % m]; return [e[0] * 1.004, e[1] - .002, e[2] * 1.004, .0098] }), 7, W, LIT) // the trim along the edge
    for (let q = 0; q < 8; q++) { const j = q * m / 8; g.loft(P.map(r => [r[j][0] * 1.002, r[j][1] + .003, r[j][2] * 1.002, .0048]), 6, PEWTER, K); const e = P[n][j]; ball(g, e[0] * 1.012, e[1] - .002, e[2] * 1.012, .0105, PEWTER, K, 8); rod(g, [0, .560, 0], [e[0] * .56, .716, e[2] * .56], .0035, STEEL, K, 5) }
    lathe(g, [[.120, .0115], [.560, .0115], [.560, .020], [.590, .020], [.592, .0115], [.800, .0115]], 12, STEEL, K); lathe(g, [[.796, .030], [.806, .028], [.812, .014], [.850, .009], [.874, 1e-5]], 14, PEWTER, K); g.loft([[0, .235, 0, .017], [0, .180, 0, .0185], [.004, .142, 0, .0185], [.024, .112, 0, .0185], [.056, .100, 0, .0185], [.088, .112, 0, .0185], [.104, .140, 0, .0180], [.106, .166, 0, .0165], [.106, .174, 0, .006]].map(([x, y, z, r]) => [z, y, x, r]), 12, GRIP, SHINE); ring(g, 0, .236, 0, .0165, .006, PEWTER, K, PI / 2)
    lathe(g, [[.080, .070], [.086, .068], [.096, .050], [.100, 1e-5]].map(([y, r]) => [y, r, r, 0, .045]), 18, STEEL, K)
  },
  // the chess men: the same silver, the same foot, and one lit detail each
  g => { g.with(M(0, .006, 0, 0, 0, 0, 1, .925, 1), () => { // king
    stem(g, .520, .064); wide(g, () => { collar(g, .528, .104)
    lathe(g, [[.560, .070], [.590, .074], [.650, .096], [.700, .116], [.712, .117], [.720, .110]], 32); lathe(g, [[.718, .1105], [.722, .1135], [.734, .1135], [.738, .1100]], 32, W, LIT); lathe(g, [[.738, .108], [.748, .100], [.770, .066], [.784, .030], [.790, .022], [.800, .020]], 32)
    const s = new Shape(); s.moveTo(-.013, 0); for (const [x, y] of [[-.022, -.052], [.022, -.052], [.013, -.013], [.052, -.024], [.052, .024], [.013, .013], [.024, .056], [-.024, .056], [-.013, .013], [-.052, .024], [-.052, -.024], [-.013, -.013]]) s.lineTo(x, y); s.closePath(); plate(g, s, .020, .005, M(0, .850, 0)) }) }) },
  g => { // queen
    stem(g, .500, .060); wide(g, () => { collar(g, .508, .098)
    const n = 7, m = 72, R = [[.540, .064], [.570, .068], [.620, .086], [.670, .112], [.704, .128], [.722, .133], [.716, .118], [.690, .100]], P = R.map(([y, r], i) => Array.from({ length: m }, (_, j) => { const a = j / m * 2 * PI, w = [0, 0, 0, .1, .55, 1, 1, .2][i], c = Math.pow(Math.abs(Math.cos(a * 4.5)), .8); return [Math.sin(a) * r, y + w * (c * .046 - .020), Math.cos(a) * r] }))
    skin(g, P, PEWTER, K, { wrap: true }); lathe(g, [[.690, .101], [.704, .096], [.728, .072], [.744, .036], [.750, .020]], 28, STEEL); ball(g, 0, .772, 0, .032, W, LIT, 16, 1, 1, 9) }) },
  g => { // rook
    stem(g, .455, .090); wide(g, () => { collar(g, .462, .118)
    lathe(g, [[.492, .098], [.520, .108], [.548, .132], [.556, .142], [.566, .145], [.612, .145], [.612, .100], [.604, .098]], 42); lathe(g, [[.600, .100], [.606, .098], [.606, 1e-5]], 30, W, LIT)
    for (let q = 0; q < 6; q++) { const P = [], c = q / 6 * 2 * PI, w = .335, S = [[.606, .1455], [.668, .1455], [.674, .141], [.674, .103], [.668, .0985], [.606, .0985]], at = (y, r, a) => [Math.sin(a) * r, y, Math.cos(a) * r]
      for (let i = 0; i < 5; i++) { const [y, r] = S[i], [Y, R] = S[i + 1]; for (let j = 0; j < 4; j++) { const a = c - w + j / 2 * w, b = a + w / 2; g.quad(at(y, r, a), at(y, r, b), at(Y, R, b), at(Y, R, a), PEWTER, K) } }
      for (const s of [1, -1]) { const a = c + s * w, F = [at(.606, .1455, a), at(.606, .0985, a), at(.674, .0985, a), at(.674, .1455, a)]; s > 0 ? g.quad(F[0], F[1], F[2], F[3], PEWTER, K) : g.quad(F[1], F[0], F[3], F[2], PEWTER, K) } } }) },
  g => { // bishop
    stem(g, .470, .056); wide(g, () => { collar(g, .478, .094)
    const E = [[.508, .056], [.522, .060], [.545, .080], [.575, .097], [.605, .102], [.640, .095], [.680, .074], [.715, .046], [.738, .024], [.748, .016]]; lathe(g, E, 34)
    g.with(M(0, .652, .048, .80), () => lathe(g, [[-.011, 1e-5], [-.011, .0795], [-.008, .0815], [.008, .0815], [.011, .0795], [.011, 1e-5]], 34, W, LIT)); ball(g, 0, .764, 0, .025, PEWTER, K, 14) }) },
  g => { // knight: carved the old way, a heavy jaw, a square muzzle and a cut mane
    base(g); lathe(g, [[.176, .141], [.184, .145], [.192, .145], [.198, .140]], 40, W, LIT); lathe(g, [[.198, .140], [.204, .130], [.206, .110], [.206, 1e-5]], 36, STONE)
    const F = [[.112, .190], [.138, .238], [.146, .292], [.130, .346], [.100, .392], [.072, .430], [.060, .462], [.078, .462], [.104, .442], [.130, .426], [.150, .404], [.174, .378], [.204, .368], [.230, .382]], B = [[-.114, .190], [-.144, .252], [-.162, .330], [-.164, .412], [-.148, .496], [-.116, .572], [-.070, .636], [-.016, .676], [.036, .682], [.082, .652], [.124, .598], [.166, .538], [.208, .482], [.240, .430]]
    const along = (L, t) => { const x = t * (L.length - 1), i = Math.min(L.length - 2, x | 0), f = x - i, p = L[Math.max(0, i - 1)], q = L[i], r = L[i + 1], s = L[Math.min(L.length - 1, i + 2)]; return [0, 1].map(k => .5 * (2 * q[k] + (r[k] - p[k]) * f + (2 * p[k] - 5 * q[k] + 4 * r[k] - s[k]) * f * f + (3 * q[k] - p[k] - 3 * r[k] + s[k]) * f * f * f)) }
    const T = [.112, .106, .100, .094, .088, .084, .083, .085, .084, .078, .069, .062, .060, .056], n = 66, m = 22, P = [], step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, spot = (z, y, a, b, r, q = r, c = 0) => { const u = (z - a) * Math.cos(c) + (y - b) * Math.sin(c), w = -(z - a) * Math.sin(c) + (y - b) * Math.cos(c); return Math.exp(-((u / r) ** 2) - (w / q) ** 2) }
    for (let i = 0; i <= n; i++) {
      const t = i / n, f = along(F, t), b = along(B, t), x = t * 13, k = Math.min(12, x | 0), w = (T[k] + (T[k + 1] - T[k]) * (x - k)) * Math.pow(Math.max(0, 1 - Math.pow(t, 26)), .5), mane = step(.01, .07, t) * step(.61, .55, t)
      P.push(Array.from({ length: m + 1 }, (_, j) => {
        const v = .5 - .5 * Math.cos(j / m * PI), o = Math.pow(Math.max(0, 1 - (2 * v - 1) ** 2), .46), cut = Math.abs(Math.sin((t * 13.5 + v * 4.2) * PI)), e = mane * step(.80, .99, v) * (.006 + .009 * Math.pow(cut, .8)), l = Math.hypot(b[0] - f[0], b[1] - f[1]), z = f[0] + (b[0] - f[0]) * (v + e / l), y = f[1] + (b[1] - f[1]) * (v + e / l)
        const lock = mane * step(.60, .67, v) * (.10 + .20 * Math.pow(cut, .5)) - mane * .10 * spot(v, 0, .590, 0, .035, 1) // the mane stands a little proud of the neck, cut into locks
        const cheek = .17 * step(.078, .060, Math.hypot(z - .082, y - .530)), brow = .16 * spot(z, y, .088, .632, .034, .014, -.95), hollow = -.14 * spot(z, y, .150, .508, .050, .022, -.92), nose = .20 * spot(z, y, .214, .432, .026, .020, -.6), mouth = -.16 * spot(z, y, .212, .397, .034, .0065, .12)
        return [w * o * (1 + lock + cheek + brow + hollow + nose + mouth), y, z] }))
    }
    const out = (z, y) => { let d = 9, x = 0; for (const R of P) for (const q of R) { const e = Math.hypot(q[2] - z, q[1] - y); if (e < d) { d = e; x = q[0] } } return x } // how wide the horse is there
    for (const s of [1, -1]) { skin(g, P.map(R => R.map(([x, y, z]) => [s * x, y, z])), SILVER, K, { flip: s < 0 })
      g.with(M(s * (out(.100, .606) - .002), .606, .100, .92, 0, 0, .55, 1, 1), () => ball(g, 0, 0, 0, .0125, INK, SHINE, 12, .52, 1.5)); g.with(M(s * (out(.100, .615) - .003), .6150, .101, .82, 0, 0, .50, 1, 1), () => ball(g, 0, 0, 0, .0165, SILVER, K, 12, .42, 1.75)); g.with(M(s * (out(.219, .438) - .002), .438, .219, .7), () => ball(g, 0, 0, 0, .0062, DARK, K, 8, .7, 1.8))
      g.with(M(s * .034, .660, .004, .16, 0, s * -.10), () => lathe(g, [[-.012, .021, .026], [.022, .023, .025], [.052, .016, .018], [.076, .005, .006], [.080, 1e-5, 1e-5]], 14, SILVER)) } },
  g => { // pawn
    stem(g, .400, .056); wide(g, () => { collar(g, .408, .094); lathe(g, [[.4385, .060], [.4425, .072], [.4505, .072], [.4545, .060]], 28, W, LIT); ball(g, 0, .548, 0, .108, PEWTER, K, 32, 1, 1, 16) }) }
]
export const TOKEN_NAMES = ['Taxi', 'Sailing boat', 'Plane', 'Door key', 'Coffee pot', 'Gramophone', 'Saxophone', 'Umbrella', 'King', 'Queen', 'Rook', 'Bishop', 'Knight', 'Pawn']
export const SIDE = [-.82, -1.10, -.72, -.30, -1.05, -.42, 0, .75, 0, 0, .3, 1.15, -.95, 0] // the way each one looks best
export const make = i => { const g = new Geo(); foot(g); CHARMS[i](g); tidy(g); return g.build() }
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
export const token = i => { const g = make(i), f = g.attributes.f.array, s = SHADE[i] || ''; if (s.length === f.length / 4) for (let k = 0; k < s.length; k++) f[k * 4 + 3] = A64.indexOf(s[k]) / 63; return g } // the darkness in the creases is worked out once, by art/shade.mjs, because it takes a while
