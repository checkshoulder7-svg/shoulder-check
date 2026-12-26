// a phone still on version 9 (it knows eight pieces) sharing a game with one that has the chessmen
import * as G from '../src/engine.js'
import { Room } from '../src/room.js'
import fs from 'fs'
const cs = [], conn = () => { const c = { id: null, got: [], send(o) { this.got.push(o) }, close() {}, setId(i) { this.id = i } }; cs.push(c); return c }
const r = new Room({ conns: () => cs, save() {}, wake() {} }, null, 5), a = conn(), b = conn(), last = c => [...c.got].reverse().find(m => m.t === 's').s, ok = (n, v) => { console.log(v ? 'ok  ' : 'BAD ', n); if (!v) process.exitCode = 1 }
r.message(a, { t: 'hi', v: G.PROTO, p: 16, k: 'aaaaaaaaaa', name: 'New', w: { c: 0, tk: 12 } }, 1); r.message(b, { t: 'hi', v: G.PROTO, k: 'bbbbbbbbbb', name: 'Old', w: { c: 1, tk: 2 } }, 2)
ok('the new phone sees a knight', last(a).players[0].tk === 12); ok('the older one sees a piece it has', last(b).players[0].tk === 4 && last(b).players[1].tk === 2); ok('the game itself keeps the knight', r.S.players[0].tk === 12); ok('to the end unless changed', r.S.opts.rounds === 0)
r.message(a, { t: 'a', a: { t: 'token', tk: 14 } }, 3); ok('the boot can be picked', r.S.players[0].tk === 14); r.message(a, { t: 'a', a: { t: 'token', tk: 15 } }, 4); ok('the tractor too', r.S.players[0].tk === 15); r.message(a, { t: 'a', a: { t: 'token', tk: 16 } }, 4); ok('and nothing past it', r.S.players[0].tk === 15)
r.message(a, { t: 'a', a: { t: 'start' } }, 5); ok('the game starts for both', last(a).phase === 'play' && last(b).phase === 'play' && last(b).players.every(p => p.tk < 8))
// every list that goes by piece number is as long as the list of pieces
const { make, SIDE, TOKEN_NAMES } = await import('../src/charms.js'), { SHADE } = await import('../src/shade.js'), src = f => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), list = (f, n) => eval(src(f).match(new RegExp('const ' + n + ' = (\\[.*?\\])'))[1])
for (const [n, l] of [['names', TOKEN_NAMES], ['the way they stand', SIDE], ['sizes', list('charms.js', 'FIT')], ['which have a front', list('world.js', 'GOES')], ['letters for phones without 3D', list('flat.js', 'MARKS')], ['shading', SHADE]]) ok(`${G.TOKENS} pieces: ${n}`, l.length === G.TOKENS && l.every(v => v !== undefined && v !== ''))
ok('no two share a name or a letter', new Set(TOKEN_NAMES).size === G.TOKENS && new Set(list('flat.js', 'MARKS')).size === G.TOKENS)
for (let i = 0; i < G.TOKENS; i++) { const g = make(i), n = g.attributes.position.count; if (SHADE[i].length !== n || [...g.attributes.position.array, ...g.attributes.normal.array].some(v => !Number.isFinite(v))) ok(`${TOKEN_NAMES[i]}: a clean shape with a shade for every corner`, false, n) } ok('every shape is clean, with a shade for every corner', true)
