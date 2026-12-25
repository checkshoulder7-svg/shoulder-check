// One table: who is sitting where, whose phone has dropped, and when the house has to step in.
// io = { conns(): [conn], save(data), wake(ms|null) }   conn = { id, send(obj), close(), setId(pid) }
import * as G from './engine.js'

const GONE = 25000 // how long the table waits for a dropped phone on its turn
export const SAYS = ['Nice one', 'Ouch', 'Pay up', 'Deal?', 'No chance', 'Your turn!']

export class Room {
  constructor(io, data, seed) { this.io = io; if (data && data.S.v !== G.PROTO) data = null; this.S = data ? data.S : G.create(seed); this.keys = data ? data.keys : {}; this.nid = data ? data.nid : 1 }
  data() { return { S: this.S, keys: this.keys, nid: this.nid } }
  here(pid) { return this.io.conns().some(c => c.id === pid) }
  packet(pid, now, knows = G.TOKENS) { // a phone that hasn't updated yet knows fewer pieces: it is shown one it has
    const s = G.view(this.S); return { t: 's', s: s.players.some(p => p.tk >= knows) ? { ...s, players: s.players.map(p => p.tk < knows ? p : { ...p, tk: p.tk % knows }) } : s, you: pid || null, now }
  }
  all(now) { this.io.save(this.data()); for (const c of this.io.conns()) if (c.hi) c.send(this.packet(c.id, now, c.hi === true ? 8 : c.hi)); this.plan(now) }
  message(c, m, now) {
    if (!m || typeof m !== 'object') return
    const S = this.S
    if (m.t === 'hi') {
      if (m.v !== G.PROTO) return c.send({ t: 'old', newer: m.v < G.PROTO })
      const key = String(m.k || '').slice(0, 40); if (key.length < 8) return
      let pid = this.keys[key]; c.hi = m.p > 8 ? m.p | 0 : 8; c.key = key
      if (pid && !G.P(S, pid)) pid = null
      if (!pid && S.phase === 'lobby') {
        const id = 'p' + this.nid, e = G.addPlayer(S, id, m.name, false, m.w)
        if (!e) { this.nid++; pid = this.keys[key] = id }
      }
      if (pid) this.seat(c, pid)
      else { c.setId(null); c.send({ ...this.packet(null, now, c.hi), seats: true }) }
      return this.all(now)
    }
    if (!c.hi) return
    if (m.t === 'sit') { // a friend back on a different phone, or somebody taking over from the computer
      const p = G.P(S, m.id); if (c.id || !p || p.out || S.phase !== 'play' || this.here(p.id)) return c.send({ t: 'err', x: 'That seat is taken.' })
      if (p.bot && !p.was) p.name = this.freeName(m.name, p) ; else if (p.was) p.name = this.freeName(m.name, p)
      for (const k in this.keys) if (this.keys[k] === p.id) delete this.keys[k]
      this.keys[c.key] = p.id; this.seat(c, p.id); return this.all(now)
    }
    if (!c.id) return
    if (m.t === 'say') { if (!(m.n >= 0 && m.n < SAYS.length) || now - (c.said || 0) < 700) return; c.said = now; for (const o of this.io.conns()) if (o.hi) o.send({ t: 'say', who: c.id, n: m.n | 0 }); return }
    if (m.t === 'leave') { const pid = c.id; c.setId(null); this.left(pid, now); c.close(); return this.all(now) }
    if (m.t === 'a') {
      const e = G.act(S, c.id, m.a || {}, now)
      if (e) { c.send({ t: 'err', x: e }); return }
      if (m.a.t === 'kick') for (const o of this.io.conns()) if (o.id === m.a.id) { o.send({ t: 'bye', x: 'You were removed from the game.' }); o.setId(null); o.close() }
      this.all(now)
    }
  }
  freeName(n, p) { n = G.cleanName(n) || p.name; return this.S.players.some(q => q !== p && q.name.toLowerCase() === n.toLowerCase()) ? p.name : n }
  seat(c, pid) {
    for (const o of this.io.conns()) if (o !== c && o.id === pid) { o.send({ t: 'bye', x: 'You opened this game somewhere else.', quiet: true }); o.setId(null); o.close() }
    c.setId(pid); const p = G.P(this.S, pid); p.away = 0; if (p.was || p.bot) { p.bot = false; p.was = false }
    const h = G.P(this.S, this.S.host); if (!h || h.bot || !this.here(h.id)) this.S.host = pid
  }
  closed(pid, now) { if (!pid || this.here(pid)) return; const p = G.P(this.S, pid); if (p) p.away = now; this.newHost(pid); this.all(now) }
  left(pid) {
    const S = this.S, p = G.P(S, pid); if (!p) return
    if (S.phase === 'lobby') { S.players = S.players.filter(q => q !== p); for (const k in this.keys) if (this.keys[k] === pid) delete this.keys[k] }
    else { p.bot = true; p.was = true; p.away = 0 }
    this.newHost(pid)
  }
  newHost(pid) { if (this.S.host !== pid) return; const q = this.S.players.find(q => q.id !== pid && !q.bot && this.here(q.id)); if (q) this.S.host = q.id; else if (!G.P(this.S, pid)) this.S.host = null }
  // what the house should do next, and when
  due(now) {
    const S = this.S
    if (S.phase !== 'play' || !this.io.conns().some(c => c.id)) return null
    const t0 = S.actAt + S.evMs, L = []
    if (S.auction) L.push([S.auction.ends, () => G.tick(S, Math.max(this.now, S.auction.ends))])
    const a = G.answers(S, now)
    if (a) L.push([t0 + a[2], () => G.act(S, a[0], a[1], this.now)])
    const c = G.spotted(S); if (c) L.push([c.due, () => G.act(S, c.to, { t: 'collect', id: c.id }, this.now)])
    const w = G.waiting(S), p = w && G.P(S, w)
    if (p) {
      const play = soft => () => { const m = G.houseMove(S, w, soft); let e = m && G.act(S, w, m, this.now); if (e) e = G.act(S, w, { t: 'end' }, this.now); if (e && S.dues.length) G.act(S, w, { t: 'fold' }, this.now) }
      const stay = S.claims.length && S.step === 'manage' && !S.dues.length ? S.free + 350 + (S.seq * 137) % 1300 : 0 // hang around long enough for a landlord to notice
      // a computer player holds off while somebody reads its offer
      const asked = S.trades.some(t => t.from === w && !G.P(S, t.to).bot && !G.P(S, t.to).away)
      if (p.bot) L.push([Math.max(stay, t0 + (asked ? 15000 : S.step === 'manage' ? 500 : 900)), () => { if (asked) S.trades = S.trades.filter(t => t.from !== w); play(false)() }])
      else if (p.away) L.push([Math.max(p.away + GONE, t0 + 1200, stay), play(true)])
      else if (S.opts.timer) L.push([Math.max(t0 + S.opts.timer * 1000, stay), play(true)])
    }
    return L.sort((x, y) => x[0] - y[0])[0] || null
  }
  plan(now) { const d = this.due(now); this.io.wake(d ? Math.max(0, d[0] - now) : null) }
  tick(now) {
    const d = this.due(now); if (!d) return
    if (d[0] > now + 5) return this.plan(now)
    this.now = now; d[1](); this.all(now)
  }
}
