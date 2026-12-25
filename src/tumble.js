// Two dice dropped into the island in the middle of the roundabout. The whole fall is worked out before it is shown,
// so the numbers can be chosen, the dice never leave the island, and each sound comes exactly when a die lands.
// Lengths are board units and the ground is at 0. A die is a cube with rounded corners: a little ball in each corner that can touch the ground, the kerb and the other die.
const DT = 1 / 300, EVERY = 3, G = 70, MU = .40, BOUNCE = .50, ROUNDED = .17, MOST = 420, ITER = 6
export const RATE = 1 / (DT * EVERY) // pictures kept for each second
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const axes = (q, o) => { const x = q[0], y = q[1], z = q[2], w = q[3]; o[0][0] = 1 - 2 * (y * y + z * z); o[0][1] = 2 * (x * y + z * w); o[0][2] = 2 * (x * z - y * w); o[1][0] = 2 * (x * y - z * w); o[1][1] = 1 - 2 * (x * x + z * z); o[1][2] = 2 * (y * z + x * w); o[2][0] = 2 * (x * z + y * w); o[2][1] = 2 * (y * z - x * w); o[2][2] = 1 - 2 * (x * x + y * y); return o } // which way the cube's own x, y and z point

// One try. size: the length of an edge. reach: how far out the kerb is.
export function drop(size, reach, rnd = Math.random) {
  const half = size / 2, ball = ROUNDED * size, arm = half - ball, inv = 6 / (size * size), frames = [], hits = [], th = rnd() * 6.283, way = rnd() < .5 ? 1 : -1, last = [-99, -99, -99], u = [0, 0, 0]
  const D = [0, 1].map(i => { // they start above opposite sides of the island, one a little higher, spinning so that they roll the same way round it once they land
    const a = th + i * Math.PI + (rnd() - .5) * .5, r = reach * (.34 + rnd() * .10), tx = -Math.sin(a) * way, tz = Math.cos(a) * way, sp = .7 + rnd() * .8, spin = 18 + rnd() * 8, q = [rnd() - .5, rnd() - .5, rnd() - .5, rnd() - .5], l = Math.hypot(...q); for (let k = 0; k < 4; k++) q[k] /= l
    return { i, p: [Math.cos(a) * r, 3.5 + i * 1.0, Math.sin(a) * r], q, v: [tx * sp, -2 - rnd(), tz * sp], w: [tz * spin + (rnd() - .5) * 8, (rnd() - .5) * 8, -tx * spin + (rnd() - .5) * 8], ax: axes(q, [[0, 0, 0], [0, 0, 0], [0, 0, 0]]), c: Array.from({ length: 8 }, () => [0, 0, 0]) }
  })
  const push = (d, r, x, y, z, s) => { const v = d.v, w = d.w; v[0] += x * s; v[1] += y * s; v[2] += z * s; s *= inv; w[0] += (r[1] * z - r[2] * y) * s; w[1] += (r[2] * x - r[0] * z) * s; w[2] += (r[0] * y - r[1] * x) * s }
  const meet = c => { const v = c.A.v, w = c.A.w, r = c.a; u[0] = v[0] + w[1] * r[2] - w[2] * r[1]; u[1] = v[1] + w[2] * r[0] - w[0] * r[2]; u[2] = v[2] + w[0] * r[1] - w[1] * r[0]; if (c.B) { const v = c.B.v, w = c.B.w, r = c.b; u[0] -= v[0] + w[1] * r[2] - w[2] * r[1]; u[1] -= v[1] + w[2] * r[0] - w[0] * r[2]; u[2] -= v[2] + w[0] * r[1] - w[1] * r[0] } } // how fast the two surfaces are moving against each other, into u
  let still = 0, n = 0, high = 0, C; const run = [0, 0], landed = [false, false]
  const touch = (A, B, x, y, z, px, py, pz, deep, kind) => {
    const a = [px - A.p[0], py - A.p[1], pz - A.p[2]], b = B && [px - B.p[0], py - B.p[1], pz - B.p[2]], c = { A, B, n: [x, y, z], a, b, deep, kind, want: 0, k: 1, jn: 0, t: [0, 0, 0] }, arm2 = r => { const e = r[1] * z - r[2] * y, f = r[2] * x - r[0] * z, g = r[0] * y - r[1] * x; return inv * (e * e + f * f + g * g) }
    c.k = 1 + arm2(a) + (B ? 1 + arm2(b) : 0); meet(c); const un = u[0] * x + u[1] * y + u[2] * z; if (un < -1.2) c.want = -un * BOUNCE; C.push(c)
  }
  const seen = d => { // what is shown: exactly on the ground and inside the kerb, even in the split second of a hard landing
    let up = 0, out = 0, ox = 0, oz = 0; for (let i = 0; i < 8; i++) { const sx = i & 1 ? arm : -arm, sy = i & 2 ? arm : -arm, sz = i & 4 ? arm : -arm, X = d.ax[0], Y = d.ax[1], Z = d.ax[2], x = d.p[0] + X[0] * sx + Y[0] * sy + Z[0] * sz, y = d.p[1] + X[1] * sx + Y[1] * sy + Z[1] * sz, z = d.p[2] + X[2] * sx + Y[2] * sy + Z[2] * sz, f = Math.hypot(x, z); up = Math.max(up, ball - y); if (f + ball - reach > out) { out = f + ball - reach; ox = x / f; oz = z / f } }
    return [d.p[0] - ox * out, d.p[1] + up, d.p[2] - oz * out, ...d.q]
  }
  for (; n < MOST; n++) {
    C = []
    for (const d of D) {
      const p = d.p, v = d.v; v[1] -= G * DT; if (Math.hypot(v[0], v[2]) > .4) { v[0] -= p[0] * 10 * DT; v[2] -= p[2] * 10 * DT } // as far as the dice know, the island is a shallow bowl
      for (let i = 0; i < 8; i++) { const sx = i & 1 ? arm : -arm, sy = i & 2 ? arm : -arm, sz = i & 4 ? arm : -arm, X = d.ax[0], Y = d.ax[1], Z = d.ax[2], c = d.c[i]; for (let k = 0; k < 3; k++) c[k] = p[k] + X[k] * sx + Y[k] * sy + Z[k] * sz
        if (c[1] < ball) touch(d, null, 0, 1, 0, c[0], c[1] - ball, c[2], ball - c[1], 0)
        const f = Math.hypot(c[0], c[2]); if (f + ball > reach) { high = Math.max(high, p[1]); touch(d, null, -c[0] / f, 0, -c[2] / f, c[0] * (1 + ball / f), c[1], c[2] * (1 + ball / f), f + ball - reach, 1) } }
    }
    if (Math.hypot(D[0].p[0] - D[1].p[0], D[0].p[1] - D[1].p[1], D[0].p[2] - D[1].p[2]) < size * 1.75) for (let s = 0; s < 2; s++) { const A = D[s], B = D[1 - s], l = [0, 0, 0], g = [0, 0, 0]; for (const c of A.c) { // the corners of one against the faces of the other
      let off = false; for (let k = 0; k < 3; k++) { const x = B.ax[k]; l[k] = (c[0] - B.p[0]) * x[0] + (c[1] - B.p[1]) * x[1] + (c[2] - B.p[2]) * x[2]; if (Math.abs(l[k]) > half + ball) off = true } if (off) continue
      for (let k = 0; k < 3; k++) g[k] = l[k] - Math.max(-half, Math.min(half, l[k])); let f = Math.hypot(g[0], g[1], g[2]), deep
      if (f > 1e-6) { if (f > ball) continue; deep = ball - f } else { let b = 0; for (let k = 1; k < 3; k++) if (Math.abs(l[k]) > Math.abs(l[b])) b = k; g[b] = Math.sign(l[b]) || 1; f = 1; deep = half - Math.abs(l[b]) + ball }
      const x = (B.ax[0][0] * g[0] + B.ax[1][0] * g[1] + B.ax[2][0] * g[2]) / f, y = (B.ax[0][1] * g[0] + B.ax[1][1] * g[1] + B.ax[2][1] * g[2]) / f, z = (B.ax[0][2] * g[0] + B.ax[1][2] * g[1] + B.ax[2][2] * g[2]) / f; touch(A, B, x, y, z, c[0] - x * ball, c[1] - y * ball, c[2] - z * ball, deep, 2) } }
    for (let it = 0; it < ITER; it++) for (const c of C) {
      meet(c); const m = c.n, t = c.t, un = u[0] * m[0] + u[1] * m[1] + u[2] * m[2], j = Math.max(0, c.jn + (c.want - un) / c.k), dj = j - c.jn; c.jn = j; push(c.A, c.a, m[0], m[1], m[2], dj); if (c.B) push(c.B, c.b, m[0], m[1], m[2], -dj)
      const q = c.k + 1; let x = t[0] - (u[0] - m[0] * un) / q, y = t[1] - (u[1] - m[1] * un) / q, z = t[2] - (u[2] - m[2] * un) / q; const l = Math.hypot(x, y, z), cap = MU * j; if (l > cap) { const s = cap / l; x *= s; y *= s; z *= s } push(c.A, c.a, x - t[0], y - t[1], z - t[2], 1); if (c.B) push(c.B, c.b, x - t[0], y - t[1], z - t[2], -1); t[0] = x; t[1] = y; t[2] = z
    }
    const hard = [0, 0, 0], down = [false, false]; for (const c of C) { hard[c.kind === 2 ? 2 : c.A.i] += c.jn; if (c.kind === 0) down[c.A.i] = true; const f = Math.max(0, c.deep - .0015) * (c.B ? .12 : .24); for (let k = 0; k < 3; k++) { c.A.p[k] += c.n[k] * f; if (c.B) c.B.p[k] -= c.n[k] * f } }
    for (let i = 0; i < 3; i++) if (hard[i] > 1.2 && n - last[i] > 12) { hits.push([n * DT, hard[i], i]); last[i] = n }
    let live = 0
    for (const d of D) {
      const z = down[d.i] ? 1 - 1.3 * DT : 1, q = d.q, v = d.v, w = d.w; for (let k = 0; k < 3; k++) { w[k] *= z; if (k !== 1) v[k] *= z; d.p[k] += v[k] * DT } if (down[d.i]) landed[d.i] = true; if (landed[d.i]) run[d.i] += Math.hypot(v[0], v[2]) * DT
      const [x, y, s, r] = q, e = .5 * DT; q[0] = x + e * (w[0] * r + w[1] * s - w[2] * y); q[1] = y + e * (w[1] * r + w[2] * x - w[0] * s); q[2] = s + e * (w[2] * r + w[0] * y - w[1] * x); q[3] = r + e * (-w[0] * x - w[1] * y - w[2] * s); const l = Math.hypot(q[0], q[1], q[2], q[3]); for (let k = 0; k < 4; k++) q[k] /= l
      axes(q, d.ax); live = Math.max(live, Math.hypot(v[0], v[1], v[2]), Math.hypot(w[0], w[1], w[2]) * half)
    }
    if (n % EVERY === 0) frames.push(D.map(seen))
    still = live < .30 ? still + 1 : 0; if (still > 11) break
  }
  const up = D.map(d => { let b = 0; for (let k = 1; k < 3; k++) if (Math.abs(d.ax[k][1]) > Math.abs(d.ax[b][1])) b = k; const y = d.ax[b][1]; return { axis: b, sign: Math.sign(y), flat: Math.abs(y) } }) // which face ended up on top, and whether it lies flat
  const [a, b] = frames[frames.length - 1]; return { frames, hits, up, secs: (frames.length - 1) / RATE, done: still > 11, high, run: Math.min(...run), gap: Math.hypot(a[0] - b[0], a[2] - b[2]), off: Math.hypot(a[0] + b[0], a[2] + b[2]) / 2 }
}
// Worth showing: both really roll, lie flat, end side by side near the middle with air between them, all within about a second, and neither is thrown back by the kerb in mid-air.
export const fair = (r, size) => r.done && r.secs > .76 && r.secs < 1.12 && r.run > size * 1.25 && r.up.every(u => u.flat > .9994) && r.gap > size * 1.18 && r.off < size * .55 && r.high < size * 1.35
export function pick(size, reach, tries = 40) { let best, top = -1; for (let i = 0; i < tries; i++) { const r = drop(size, reach); if (fair(r, size)) return r; const s = (r.done ? 2 : 0) + r.up[0].flat + r.up[1].flat + Math.min(1, r.gap / size) - Math.abs(r.secs - .9); if (s > top) { top = s; best = r } } return best }
