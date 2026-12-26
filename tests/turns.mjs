// Nobody may ever roll without having earned it: one roll a turn, one more after each double, never a fourth.
import * as G from '../src/engine.js'
const M = +process.argv[2] || 300; let bad = 0, turns = 0, most = 0, extra = 0, why = {}
for (let g = 0; g < M; g++) {
  const np = 2 + g % 5, S = G.create(g * 7919 + 13); G.addPlayer(S, 'h', 'Host'); S.players[0].bot = g % 2 === 0
  for (let i = 1; i < np; i++) G.act(S, 'h', { t: 'bot' }, 0)
  G.act(S, 'h', { t: 'opts', o: { rounds: 25, auction: g % 3 > 0 } }, 0); G.act(S, 'h', { t: 'start' }, 0)
  let now = 0, who = G.cur(S).id, rolls = 0, last = null, k = 0
  const fail = x => { bad++; why[x] = (why[x] || 0) + 1 }
  while (S.phase === 'play' && k++ < 30000) {
    const a = G.answers(S, now), c = G.spotted(S); let id, m
    if (c) { now = Math.max(now, c.due); id = c.to; m = { t: 'collect', id: c.id } } else if (a) { [id, m] = a; now += a[2] } else if (S.auction) { now = S.auction.ends; G.tick(S, now); continue } else if (G.held(S)) { now = S.desk.ends; G.tick(S, now); continue } else { id = G.waiting(S); m = G.houseMove(S, id); now += 900; if ((m.t === 'end' || m.t === 'roll') && S.claims.length) { if (G.act(S, id, m, S.free - 1) === undefined) fail('left before anyone could notice'); now = Math.max(now, S.free) } }
    const held = G.P(S, id).held
    if (m.t === 'roll') {
      if (rolls && !(last && last[0] === last[1])) fail('rolled again without a double')
      if (rolls >= 3) fail('fourth roll')
    }
    const before = G.cur(S).id, e = G.act(S, id, m, now)
    if (e) { if (m.t !== 'offer') fail(m.t + ': ' + e); if (m.t === 'offer') G.act(S, id, { t: 'end' }, now) }
    if (m.t === 'roll' && !e) { rolls++; most = Math.max(most, rolls); if (rolls > 1) extra++; last = held ? null : S.ev.find(x => x.t === 'roll').d }
    if (m.t === 'end' && !e && S.phase === 'play' && G.alive(S).length > 1 && G.cur(S).id === before) fail('end turn kept the dice')
    if (G.cur(S).id !== who) { who = G.cur(S).id; rolls = 0; last = null; turns++ }
  }
}
console.log(bad ? 'BROKEN' : 'fine', JSON.stringify({ games: M, turns, most, extra, why })); process.exit(bad ? 1 : 0)
