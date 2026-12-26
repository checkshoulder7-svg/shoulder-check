// One table: who is sitting where, whose phone has dropped, and when the computer has to step in.
// A player is: here, away (away is since when; min: they switched to another app), away with the computer covering for them (auto), or gone, with the computer in their seat (bot, and was: a person sat there before).
// io = { conns(): [conn], save(data), wake(ms|null) }   conn = { id, send(obj), close(), setId(pid) }
import * as G from './engine.js'

const READ = 700, GONE = 45000, STEP = 120000, NUDGE = 20000, HALF = 432e5 // how long the table waits on somebody's turn: their connection dropped, or they switched to another app. After NUDGE the others can say "don't wait"
export const SAYS = ['Nice one', 'Ouch', 'Pay up', 'Deal?', 'No chance', 'Your turn!', 'Lucky!', 'Good game', 'Laughing', 'Crying', 'Angry', 'Cool', 'Fire', 'Watching', 'Hmm', 'Out cold', 'Money', 'Party', 'Thumbs up', 'Thumbs down', 'Love', 'Poop'], FACES = 8 // up to FACES a sentence, after that a face alone. The pictures are in says.js, in the same order. Versions before 12 know only the first six

// Who a friend is from one game to the next, for counting wins: made from their phone's own key, which itself is never shown to anybody
const tag = k => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of 'nightopoly' + k) { const n = c.charCodeAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677) } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36) }
export class Room {
  constructor(io, data, seed) { this.io = io; if (data) data = { ...data, S: G.upgrade(data.S) }; if (data && data.S.v !== G.PROTO) data = null; // a game from version 12 or before moves to the bigger board
    this.S = data ? data.S : G.create(seed); this.keys = data ? data.keys : {}; this.nid = data ? data.nid : 1; this.subs = data && data.subs || {}; this.pinged = data && data.pinged || {} }
  data() { return { S: this.S, keys: this.keys, nid: this.nid, subs: this.subs, pinged: this.pinged } }
  here(pid) { return this.io.conns().some(c => c.id === pid) }
  packet(pid, now, knows = G.TOKENS) { // a phone that hasn't updated yet knows fewer pieces: it is shown one it has
    const s = G.view(this.S, pid), used = new Set(s.players.map(p => p.tk)), other = tk => { for (let i = 0; i < knows; i++) { const k = (tk + i) % knows; if (!used.has(k)) { used.add(k); return k } } return tk % knows }
    return { t: 's', s: s.players.some(p => p.tk >= knows) ? { ...s, players: s.players.map(p => p.tk < knows ? p : { ...p, tk: other(p.tk) }) } : s, you: pid || null, now }
  }
  all(now) { this.clock(now); this.ping(); this.io.save(this.data()); for (const c of this.io.conns()) if (c.hi) c.send(this.packet(c.id, now, c.hi === true ? 8 : c.hi)); this.plan(now) }
  message(c, m, now) {
    if (!m || typeof m !== 'object') return
    const S = this.S
    if (m.t === 'hi') {
      if (m.v !== G.PROTO) return c.send({ t: 'old', newer: m.v < G.PROTO })
      const key = String(m.k || '').slice(0, 40); if (key.length < 8) return
      let pid = this.keys[key]; c.hi = m.p > 8 ? m.p | 0 : 8; c.key = key; if (m.f) c.faces = true
      if (pid && !G.P(S, pid)) pid = null
      if (!pid && S.phase === 'lobby') {
        const id = 'p' + this.nid, e = G.addPlayer(S, id, m.name, false, m.w)
        if (!e) { this.nid++; pid = this.keys[key] = id }
      }
      if (pid) { const p = G.P(S, pid), back = S.phase === 'play' && p.was && !p.out; this.seat(c, pid); if (back) this.note(`${p.name} is back and plays on.`, pid) }
      else { c.setId(null); c.send({ ...this.packet(null, now, c.hi), seats: true }) }
      return this.all(now)
    }
    if (!c.hi) return
    if (m.t === 'sit') { // somebody who came in later. (The owner: "it should clearly show when the computer is playing for a player so it doesn't look like you're stealing someone's seat")
      const p = G.P(S, m.id), no = x => c.send({ t: 'err', x }); if (c.id || !p || p.out || S.phase !== 'play') return no('That seat isn\u2019t free any more.')
      if (p.bot) { // the computer plays here, so it's free for anybody. If a person sat here before, they left it on purpose
        const was = p.name; for (const k in this.keys) if (this.keys[k] === p.id) delete this.keys[k]
        delete this.subs[p.id]; delete p.bell; p.name = this.freeName(m.name, p); this.keys[c.key] = p.id; this.seat(c, p.id)
        this.note(p.name === was ? `A friend takes over ${was} from the computer.` : `${p.name} takes over from the computer, in ${was}\u2019s place.`, p.id)
      } else { // somebody's own seat, and they are only away: just for themselves, on another phone. Their own phone keeps its key to it, so nobody can take it from them for good
        if (!p.away) return no(`${p.name} is playing right now.`); if (m.me !== true) return no(`${p.name} is only away. That seat is kept for them.`)
        this.keys[c.key] = p.id; this.seat(c, p.id)
      }
      return this.all(now)
    }
    if (!c.id) return
    if (m.t === 'away') { const p = G.P(S, c.id); if (!p || p.min) return; p.min = true; p.away = now; return this.all(now) } // switched to another app, or locked the phone
    this.returned(c)
    if (m.t === 'push') { // where this player's notifications go, or null for none. Never shown to anybody else
      const s = m.s && this.io.address ? this.io.address(m.s) : null, p = G.P(S, c.id); if (s) { this.subs[c.id] = s; p.bell = true } else { delete this.subs[c.id]; delete p.bell } return this.all(now)
    }
    if (m.t === 'here') return this.all(now)
    if (m.t === 'nudge') { const p = G.P(S, m.id); if (p && p.away && now - (S.opts.day ? Math.max(p.away, S.actAt) : p.away) >= (S.opts.day ? HALF : NUDGE) && G.waiting(S) === p.id && p.id !== c.id) { p.skip = this.turnKey(); this.all(now) } return }
    if (m.t === 'say') { if (!(m.n >= 0 && m.n < SAYS.length) || now - (c.said || 0) < 700) return; c.said = now; for (const o of this.io.conns()) if (o.hi && (m.n < 6 || o.faces)) o.send({ t: 'say', who: c.id, n: m.n | 0 }); return }
    if (m.t === 'leave') { const pid = c.id; c.setId(null); this.left(pid, now); c.close(); return this.all(now) }
    if (m.t === 'a') {
      const q = m.a && (m.a.t === 'yes' || m.a.t === 'no') && S.trades.find(t => t.id === m.a.id && t.to === c.id); if (q && now - q.at < READ) return c.send({ t: 'err', x: 'That offer only just came in. Have a look at it first.' }) // nobody reads that fast: it was a tap meant for something else (phones from before version 23 open offers right under the thumb)
      const e = G.act(S, c.id, m.a || {}, now)
      if (e) { c.send({ t: 'err', x: e }); return }
      if (m.a.t === 'kick') for (const o of this.io.conns()) if (o.id === m.a.id) { o.send({ t: 'bye', x: 'You were removed from the game.' }); o.setId(null); o.close() }
      this.all(now)
    }
  }
  freeName(n, p) { n = G.cleanName(n) || p.name; return this.S.players.some(q => q !== p && q.name.toLowerCase() === n.toLowerCase()) ? p.name : n }
  // Notifications: your turn, a bill, an offer, or the end of the game, but only to somebody who isn't looking, and once each
  ping() {
    const S = this.S; if (!this.io.push) return
    const tell = (id, key, t, b) => { const p = G.P(S, id), L = this.pinged[id] ||= []; if (L.includes(key)) return; L.push(key); if (L.length > 12) L.shift(); if (p.away && this.subs[id]) this.io.push(this.subs[id], { t, b }, () => { delete this.subs[id]; delete p.bell }) }
    if (S.phase === 'over') { const w = S.players.find(p => p.rank === 1); for (const p of S.players) if (!p.bot) tell(p.id, 'over', w ? `${w.name} wins` : 'The game is over', 'See how everybody did.'); return }
    if (S.phase !== 'play') { this.pinged = {}; return }
    const w = G.waiting(S), p = w && G.P(S, w), d = S.dues[0]
    if (p && !p.bot) d ? tell(w, 'due' + this.turnKey() + d.n, d.to ? `You owe ${G.P(S, d.to).name} ${G.money(d.n)}` : `You owe ${G.money(d.n)}`, 'Open the game to find the money.') : tell(w, 'turn' + this.turnKey(), `It\u2019s your turn, ${p.name}`, S.opts.day ? `Round ${S.round}. Take it whenever you like.` : `Round ${S.round}. The others are waiting.`)
    for (const t of S.trades) { const o = G.P(S, t.to); if (o && !o.bot) tell(t.to, 'trade' + t.id, `${G.P(S, t.from).name} offers you a trade`, 'Open the game to see it.') }
  }
  note(x, who) { // something happened to a seat. Everybody else is told, and it stays in "So far" for whoever wasn't looking
    const L = this.S.log; L.push({ x, who }); if (L.length > 60) L.shift(); for (const c of this.io.conns()) if (c.hi && c.id !== who) c.send({ t: 'note', x })
  }
  cover(p) { // the computer steps in for somebody who is away
    if (this.S.opts.day) this.note(`The computer plays this turn for ${p.name}.`, p.id); else if (!p.auto) { p.auto = true; this.note(`The computer plays for ${p.name} until they\u2019re back.`, p.id) }
  }
  turnKey() { return this.S.round + ':' + this.S.turn }
  returned(c) { const p = G.P(this.S, c.id); if (!p) return; if (p.missed) { c.send({ t: 'missed', n: p.missed }); delete p.missed } p.away = 0; delete p.min; delete p.skip; if (p.auto) { delete p.auto; this.note(`${p.name} is back.`, p.id) } }
  seat(c, pid) {
    for (const o of this.io.conns()) if (o !== c && o.id === pid) { o.send({ t: 'bye', x: 'This seat is being played on another phone now.', quiet: true }); o.setId(null); o.close() }
    c.setId(pid); const p = G.P(this.S, pid); p.f = tag(c.key); this.returned(c); if (p.was || p.bot) { p.bot = false; p.was = false }
    const h = G.P(this.S, this.S.host); if (!h || h.bot) this.S.host = pid // being offline doesn't cost anybody the host's seat (the owner asked), only leaving on purpose does
  }
  closed(pid, now) { if (!pid || this.here(pid)) return; const p = G.P(this.S, pid); if (p) p.away ||= now; this.all(now) }
  left(pid) {
    const S = this.S, p = G.P(S, pid); if (!p) return
    if (S.phase === 'lobby') { S.players = S.players.filter(q => q !== p); delete this.subs[pid]; for (const k in this.keys) if (this.keys[k] === pid) delete this.keys[k] }
    else { p.bot = true; p.was = true; p.away = 0; delete p.auto; delete p.min; if (!p.out && S.phase === 'play') this.note(`${p.name} left. The computer plays for them now.`, pid) }
    this.newHost(pid)
  }
  newHost(pid) { if (this.S.host !== pid) return; const q = this.S.players.find(q => q.id !== pid && !q.bot && this.here(q.id)); if (q) this.S.host = q.id; else if (!G.P(this.S, pid)) this.S.host = null }
  // The turn timer: one clock for the whole turn, so doing small things doesn't buy more time. It waits while dice and pieces are moving, and during an auction.
  // A double gives a fresh one, and so does a bill to find the money for.
  clock(now) {
    const S = this.S, T = S.opts.timer * 1000, w = G.waiting(S), p = w && G.P(S, w), c = S.clk
    if (!T || S.phase !== 'play') { delete S.clk; return }
    if (S.auction || G.held(S)) { if (c && c.left === undefined) c.left = Math.max(0, c.at - now); return }
    if (!p || p.bot) { delete S.clk; return }
    const key = [w, S.round, S.dbl, S.dues.length ? S.dues[0].n + S.dues[0].why : ''].join()
    if (!c || c.key !== key) S.clk = { who: w, key, at: now + S.evMs + T, seq: S.seq }
    else if (c.left !== undefined) { c.at = now + S.evMs + Math.max(c.left, 8000); delete c.left; c.seq = S.seq }
    else if (c.seq !== S.seq) { c.at += S.evMs; c.seq = S.seq }
  }
  // what the computer should do next, and when
  due(now) {
    const S = this.S
    if (S.phase !== 'play' || !S.opts.day && !this.io.conns().some(c => c.id)) return null // with nobody there it stops, except that computers finish their turns in an all-day game
    const t0 = S.actAt + S.evMs, L = []
    if (S.auction) L.push([S.auction.ends, () => G.tick(S, Math.max(this.now, S.auction.ends))])
    if (G.held(S)) { const e = G.P(S, S.desk.who), at = e.bot || e.away ? Math.min(S.desk.ends, t0 + 600) : S.desk.ends; L.push([at, () => { S.desk.ends = Math.min(S.desk.ends, this.now); G.tick(S, this.now) }]) } // everybody is waiting for a headline, but not for somebody who has gone
    const a = G.answers(S, now)
    if (a) L.push([t0 + a[2], () => G.act(S, a[0], a[1], this.now)])
    const c = G.spotted(S); if (c) L.push([c.due, () => G.act(S, c.to, { t: 'collect', id: c.id }, this.now)])
    const w = G.waiting(S), p = w && G.P(S, w)
    if (p) {
      const play = (soft, late) => () => { const m = late ? G.lateMove(S, w) : G.houseMove(S, w, soft); if (p.away && !p.bot && (!S.opts.day || m && m.t === 'roll')) this.cover(p); if (p.away && !p.bot && m && m.t === 'roll') p.missed = (p.missed || 0) + 1; let e = m && G.act(S, w, m, this.now); if (e) e = G.act(S, w, { t: 'end' }, this.now); if (e && S.dues.length) G.act(S, w, { t: 'fold' }, this.now) }
      const stay = S.claims.length && S.step !== 'buy' && !S.dues.length ? S.free + 350 + (S.seq * 137) % 1300 : 0 // hang around long enough for a landlord to notice
      // a computer player holds off while somebody reads its offer
      const asked = S.trades.some(t => t.from === w && !t.late && !G.P(S, t.to).bot && !G.P(S, t.to).away) // only for a moment: the offer waits in a bar and stays open until its next turn, so nobody has to hurry and nobody has to wait
      if (p.bot) L.push([Math.max(stay, t0 + (asked ? 4000 : S.step === 'manage' ? 500 : 900)), () => { for (const t of S.trades) if (t.from === w) t.late = true; play(false)() }])
      else if (S.opts.day) { if (p.skip === this.turnKey()) L.push([Math.max(t0 + 1200, stay), play(true)]) } // nobody is ever hurried
      else if (p.away) L.push([Math.max(p.skip === this.turnKey() ? 0 : Math.min(p.away + (p.min ? STEP : GONE), S.clk ? S.clk.at : 1 / 0), t0 + 1200, stay), play(true)])
      else if (S.opts.timer) L.push([Math.max(S.clk ? S.clk.at : t0 + S.opts.timer * 1000, t0 + 900, stay), play(true, true)])
    }
    return L.sort((x, y) => x[0] - y[0])[0] || null
  }
  plan(now) { const d = this.due(now); this.io.wake(d ? Math.max(0, d[0] - now) : null) }
  shift(ms) { // the phone holding the table was asleep: nobody loses the time it slept
    const S = this.S; S.actAt += ms; S.free += ms; if (S.auction) S.auction.ends += ms; if (S.desk && S.desk.ends) S.desk.ends += ms; if (S.clk && S.clk.left === undefined) S.clk.at += ms; for (const c of S.claims || []) c.due += ms; for (const p of S.players) if (p.away) p.away += ms
  }
  tick(now) {
    const d = this.due(now); if (!d) return
    if (d[0] > now + 5) return this.plan(now)
    this.now = now; d[1](); this.all(now)
  }
}
