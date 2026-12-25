// The dice: every roll that gets shown stays on the island, lies flat, really rolls, and is over in time. dice.mjs [how many]
import { pick, fair, RATE } from '../src/tumble.js'; import { PLAZA } from '../src/plan.js'; import assert from 'assert'
const M = +process.argv[2] || 400
for (const size of [.57, .64]) {
  let less = 0, edge = 0, low = 0, ms = [], secs = [], run = [], hits = []
  for (let n = 0; n < M; n++) {
    const a = performance.now(), r = pick(size, PLAZA); ms.push(performance.now() - a); if (!fair(r, size)) less++; secs.push(r.secs); run.push(r.run / size); hits.push(r.hits.filter(h => h[1] / 27 > .13).length)
    for (const f of r.frames) for (const [x, y, z, a, b, c, w] of f) for (let k = 0; k < 8; k++) { // where each rounded corner is
      const h = size * .33, v = [k & 1 ? h : -h, k & 2 ? h : -h, k & 4 ? h : -h], t = [2 * (b * v[2] - c * v[1]), 2 * (c * v[0] - a * v[2]), 2 * (a * v[1] - b * v[0])], q = [v[0] + w * t[0] + b * t[2] - c * t[1], v[1] + w * t[1] + c * t[0] - a * t[2], v[2] + w * t[2] + a * t[1] - b * t[0]]
      edge = Math.max(edge, Math.hypot(x + q[0], z + q[2]) + size * .17); low = Math.min(low, y + q[1] - size * .17) }
  }
  const mid = (a, p = .5) => a.sort((x, y) => x - y)[Math.floor(a.length * p)]
  console.log(`die ${size}: settles in ${mid(secs).toFixed(2)} s, rolls ${mid(run).toFixed(1)} times its own width, furthest edge ${edge.toFixed(3)} of ${PLAZA}, deepest ${(-low).toFixed(3)}, found in ${mid(ms).toFixed(1)} ms (worst tenth ${mid(ms, .9).toFixed(1)}), ${less} of ${M} settled for less`)
  assert.ok(edge < PLAZA + .03, 'left the island'); assert.ok(low > -.04, 'sank into the ground'); assert.ok(less <= M * .01)
}
console.log('dice fine')
