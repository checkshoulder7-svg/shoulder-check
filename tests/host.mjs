// going offline never changes who is host; leaving on purpose does
import { Room } from '../src/room.js'; import * as G from '../src/engine.js'
const ok = (n, v) => { console.log(v ? 'ok  ' : 'BAD ', n); if (!v) process.exitCode = 1 }
let cs = [], now = 1000; const r = new Room({ conns: () => cs, save() {}, wake() {} }, null, 5), S = r.S, join = (n, k) => { const c = { id: null, send() {}, close() {}, setId(i) { this.id = i } }; cs.push(c); r.message(c, { t: 'hi', v: G.PROTO, p: 14, k: k.repeat(10), name: n }, now); return c }, drop = c => { cs = cs.filter(x => x !== c); r.closed(c.id, now += 1000) }
let a = join('Ann', 'a'), b = join('Bob', 'b'); const A = a.id, B = b.id
drop(a); ok('offline before the game starts: still the host', S.host === A); drop(b); b = join('Bob', 'b'); ok('somebody else coming back does not take it', S.host === A); a = join('Ann', 'a'); ok('back, still the host', S.host === A)
r.message(a, { t: 'a', a: { t: 'start' } }, now); r.message(a, { t: 'away' }, now); ok('minimized: still the host', S.host === A); drop(a); drop(b); b = join('Bob', 'b'); ok('offline in the middle of a game: still the host', S.host === A && S.phase === 'play'); r.tick(now += 4e5); ok('even when the house plays for them', S.host === A)
a = join('Ann', 'a'); r.message(a, { t: 'leave' }, now); ok('leaving on purpose passes it on', S.host === B); a = join('Ann', 'a'); ok('and coming back does not snatch it away again', S.host === B)
