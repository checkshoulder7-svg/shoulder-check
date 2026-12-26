// an all-day game: nobody is ever played for, computers go on when everyone has left, no auctions, no timer, and it can be moved on after half a day
import { Room } from '../src/room.js'; import * as G from '../src/engine.js'
const ok = (n, v, x = '') => { console.log(v ? 'ok  ' : 'BAD ', n, x); if (!v) process.exitCode = 1 }
let cs = [], wake = null; const r = new Room({ conns: () => cs, save() {}, wake: ms => { wake = ms } }, null, 5), join = (n, k) => { const c = { id: null, got: [], send(o) { this.got.push(o) }, close() {}, setId(i) { this.id = i } }; cs.push(c); r.message(c, { t: 'hi', v: G.PROTO, p: 14, k: k.repeat(10), name: n }, now); return c }; let now = 1000
const act = (c, m) => r.message(c, { t: 'a', a: m }, now), drop = c => { cs = cs.filter(x => x !== c); r.closed(c.id, now) }, S = r.S
let a = join('Ann', 'a'), b = join('Bob', 'b'); act(a, { t: 'bot' }); act(a, { t: 'opts', o: { timer: 60 } }); act(a, { t: 'opts', o: { day: true } }); ok('all day turns the timer off', S.opts.day && !S.opts.timer); act(a, { t: 'start' }); ok('no clock', !S.clk)
const run = (h, max = 4000) => { const end = now + h * 36e5; while (max-- && wake !== null && now + wake <= end) { now += Math.max(1, wake); r.tick(now) } now = end }
const human = () => !G.cur(S).bot
run(.1); ok('it stops at the first person', human()); const who = G.cur(S).id, seq = S.seq; drop(a); drop(b); run(30); ok('30 hours with nobody there: still their turn, nothing played', G.cur(S).id === who && S.seq === seq, G.cur(S).name)
const key = who === G.P(S, r.keys['a'.repeat(10)]).id ? 'a' : 'b', other = key === 'a' ? 'b' : 'a'; let c = join('x', key); ok('they come back to their own seat', c.id === who)
const turn = c => { let k = 0; while (G.cur(S).id === c.id && k++ < 60) { const m = G.lateMove(S, c.id); act(c, m.t === 'skip' ? { t: 'skip' } : m); now += 9000 } }
turn(c); ok('no auction when they pass on a city', !S.auction); ok('no rent left hanging', !S.claims.length); drop(c); run(5); ok('they left: the computers play on, then it waits for the next person', human() && G.cur(S).id !== who, G.cur(S).name)
c = join('x', key); const w = G.cur(S).id; r.message(c, { t: 'nudge', id: w }, now); run(.05); ok('no hurrying anyone after 5 hours', G.cur(S).id === w); drop(c); run(9); c = join('x', key); r.message(c, { t: 'nudge', id: w }, now); run(.05); ok('after half a day the others can play on without them', G.cur(S).id !== w)
