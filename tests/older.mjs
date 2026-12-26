// a phone still on version 9 (it knows eight pieces) sharing a game with one that has the chessmen
import * as G from '../src/engine.js'
import { Room } from '../src/room.js'
const cs = [], conn = () => { const c = { id: null, got: [], send(o) { this.got.push(o) }, close() {}, setId(i) { this.id = i } }; cs.push(c); return c }
const r = new Room({ conns: () => cs, save() {}, wake() {} }, null, 5), a = conn(), b = conn(), last = c => [...c.got].reverse().find(m => m.t === 's').s, ok = (n, v) => { console.log(v ? 'ok  ' : 'BAD ', n); if (!v) process.exitCode = 1 }
r.message(a, { t: 'hi', v: G.PROTO, p: 16, k: 'aaaaaaaaaa', name: 'New', w: { c: 0, tk: 12 } }, 1); r.message(b, { t: 'hi', v: G.PROTO, k: 'bbbbbbbbbb', name: 'Old', w: { c: 1, tk: 2 } }, 2)
ok('the new phone sees a knight', last(a).players[0].tk === 12); ok('the older one sees a piece it has', last(b).players[0].tk === 4 && last(b).players[1].tk === 2); ok('the game itself keeps the knight', r.S.players[0].tk === 12); ok('to the end unless changed', r.S.opts.rounds === 0)
r.message(a, { t: 'a', a: { t: 'token', tk: 14 } }, 3); ok('the boot can be picked', r.S.players[0].tk === 14); r.message(a, { t: 'a', a: { t: 'token', tk: 15 } }, 4); ok('the tractor too', r.S.players[0].tk === 15); r.message(a, { t: 'a', a: { t: 'token', tk: 16 } }, 4); ok('and nothing past it', r.S.players[0].tk === 15)
r.message(a, { t: 'a', a: { t: 'start' } }, 5); ok('the game starts for both', last(a).phase === 'play' && last(b).phase === 'play' && last(b).players.every(p => p.tk < 8))
