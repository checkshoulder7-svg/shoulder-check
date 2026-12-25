// The board and the buildings: every rule, step by step, then what they do to a real game.
import * as G from '../src/engine.js'
import assert from 'assert'
{ // eight sets of three, each on one side of the board and side by side
  const side = i => i % 10 ? Math.floor(i / 10) : -1, B = G.BOARD; assert.equal(B.length, 40); assert.equal(G.GROUPS.length, 8)
  G.GROUPS.forEach((n, g) => { const f = B.map((b, i) => b.g === g ? i : -1).filter(i => i >= 0); assert.equal(f.length, 3, n + ' has three cities'); assert.ok(side(f[0]) >= 0 && f.every(i => side(i) === side(f[0])), n + ' is on one side'); assert.ok(f[1] === f[0] + 1 && f[2] === f[0] + 2, n + ' is side by side'); assert.deepEqual(G.family(f[0]), f) })
  for (let s = 0; s < 4; s++) { const row = B.slice(s * 10 + 1, s * 10 + 10); assert.equal(new Set(row.filter(b => b.k === 'lot').map(b => b.g)).size, 2, 'two sets on each side'); assert.ok(!row[0].p && !row[8].p, 'the first and last space on each side are never for sale') }
  for (const c of G.MAIL) if (c.to !== undefined) assert.ok(c.to >= 0 && c.to < 40, c.x); console.log('board fine: 8 sets of 3, two to a side')
}
const W = ['Winnipeg', 'Oslo', 'Reykjavik'].map(G.at), [a1, a2, a3] = W
const game = (lots, pos = 0) => { const S = G.create(3); G.addPlayer(S, 'a', 'Ana'); G.addPlayer(S, 'b', 'Bo'); G.act(S, 'a', { t: 'start' }, 0); S.players.sort((x, y) => x.id < y.id ? -1 : 1); S.turn = 0; for (const [i, o, l = 0, m = false] of lots) S.lots[i] = { o, l, m }; G.P(S, 'a').pos = pos; S.step = 'manage'; return S }
const B = (S, i, who = 'a') => G.act(S, who, { t: 'build', i }, 1), X = (S, i, who = 'a') => G.act(S, who, { t: 'sell', i }, 1), lv = S => W.map(i => (S.lots[i] || {}).l), cash = S => G.P(S, 'a').cash
{
  let S = game([[a1, 'a']]); assert.match(B(S, a1), /whole set/, 'one of three is not enough')
  S = game([[a1, 'a'], [a2, 'a']]); assert.match(B(S, a1), /whole set/, 'two of three is not enough'); assert.ok(!G.canBuild(S, 'a', a1)); assert.equal(cash(S), G.START_CASH, 'and nothing was paid')
  S = game([[a1, 'a'], [a2, 'a'], [a3, 'b']]); assert.match(B(S, a2), /whole set/, 'not while somebody else has the third')
  S = JSON.parse(JSON.stringify(S)); S.opts.build = 'pair'; assert.match(B(S, a1), /whole set/, 'an old setting changes nothing'); G.act(S, 'a', { t: 'opts', o: { build: 'land' } }, 0); assert.match(B(S, a1), /whole set/)
  assert.equal(G.act(S, 'a', { t: 'offer', to: 'b', give: { cash: 1000, lots: [], pass: 0 }, get: { cash: 0, lots: [a3], pass: 0 } }, 1), undefined); assert.equal(G.act(S, 'b', { t: 'yes', id: S.trades[0].id }, 2), undefined); assert.equal(B(S, a1), undefined, 'trading for the third opens it up')
  S = game(W.map(i => [i, 'a'])); const c0 = cash(S); assert.equal(G.rent(S, a1), 100, 'full set doubles the plain rent')
  assert.equal(B(S, a1), undefined); assert.equal(cash(S), c0 - 700); assert.match(B(S, a1), /can’t build/, 'must build evenly'); assert.equal(B(S, a2), undefined); assert.equal(B(S, a3), undefined); assert.equal(B(S, a1), undefined); assert.deepEqual(lv(S), [2, 1, 1])
  const seen = [G.rent(S, a1)]; for (let n = 0; n < 6; n++) for (const i of W) if (G.canBuild(S, 'a', i)) { assert.equal(B(S, i), undefined); break } assert.deepEqual(lv(S), [4, 3, 3]); for (const i of [a2, a3]) B(S, i); assert.deepEqual(lv(S), [4, 4, 4]); assert.match(B(S, a1), /can’t build/, 'a skyscraper is the top'); seen.push(G.rent(S, a1)); assert.deepEqual(seen, [1100, 4400]); assert.equal(cash(S), c0 - 12 * 700)
  assert.match(G.act(S, 'a', { t: 'mort', i: a1 }, 1), /Sell the buildings/); assert.ok(!G.canTrade(S, 'a', a1)); assert.equal(X(S, a1), undefined); assert.match(X(S, a1), /tallest/); assert.equal(cash(S), c0 - 12 * 700 + 350, 'half back')
  for (let n = 0; n < 40; n++) for (const i of W) if (G.canSell(S, 'a', i)) X(S, i); assert.deepEqual(lv(S), [0, 0, 0]); assert.equal(cash(S), c0 - 12 * 350); assert.equal(G.act(S, 'a', { t: 'mort', i: a1 }, 1), undefined); assert.match(B(S, a2), /can’t build/, 'not while one of the set is mortgaged'); assert.equal(G.rent(S, a1), 0)
  S = game(W.map(i => [i, 'a'])); G.P(S, 'a').cash = 690; assert.match(B(S, a1), /afford/); assert.match(B(S, a1, 'b'), /your turn/); S.turn = 1; assert.match(B(S, a1), /your turn/)
}
{ // Duty Free: a flat price for every dot, and the customs fee
  const d = G.DUTY, S = game([[d, 'b']], d - 7); assert.equal(G.rent(S, d, 7), 700); assert.equal(G.rent(S, d, 1), 100); assert.match(B(game([[d, 'a']]), d), /can’t build/); assert.equal(G.family(d).length, 1)
}
console.log('building rules fine')
// ---- in real games ----
const M = +process.argv[2] || 200
for (const [np, rounds] of [[2, 25], [3, 25], [4, 15], [4, 25], [4, 0], [6, 25]]) {
  let any = 0, first = [], steps = 0, hotels = 0, big = 0, len = [], outs = 0, mins = [], sets = 0, trades = 0
  for (let g = 0; g < M; g++) {
    const S = G.create(g * 7919 + np); G.addPlayer(S, 'h', 'Host'); S.players[0].bot = true; for (let i = 1; i < np; i++) G.act(S, 'h', { t: 'bot' }, 0); G.act(S, 'h', { t: 'opts', o: { rounds } }, 0); G.act(S, 'h', { t: 'start' }, 0)
    let now = 0, k = 0, f = 0
    while (S.phase === 'play' && k++ < 20000 && S.round < 400) { const a = G.answers(S, now), c = G.spotted(S); if (c) { now = Math.max(now, c.due); G.act(S, c.to, { t: 'collect', id: c.id }, now) } else if (a) { now += a[2]; G.act(S, a[0], a[1], now) } else if (S.auction) { now = S.auction.ends; G.tick(S, now) } else { const w = G.waiting(S), m = G.houseMove(S, w); now += 900; if ((m.t === 'end' || m.t === 'roll') && S.claims.length) now = Math.max(now, S.free); G.act(S, w, m, now) } now += S.evMs
      for (const e of S.ev) { if (e.t === 'build') { const L = S.lots[e.i]; if (L && L.l === e.l) { steps++; if (e.l === 4) hotels++; f ||= S.round } } if (e.t === 'pay' && e.why && e.why.startsWith('rent') && e.n >= 5000) big++; if (e.t === 'deal') trades++ }
      for (const i of G.owns) { const L = S.lots[i]; if (L && L.l && !G.hasSet(S, L.o, i)) throw new Error('built without the set') } }
    if (f) { any++; first.push(f) } len.push(S.round); mins.push(now / 60000); outs += S.players.filter(p => p.out).length; for (let q = 0; q < 8; q++) { const i = G.BOARD.findIndex(b => b.g === q), L = S.lots[i]; if (L && G.hasSet(S, L.o, i)) sets++ }
  }
  const med = a => a.sort((x, y) => x - y)[a.length >> 1]; console.log(`${np} players, ${rounds || 'no'} round limit: anyone builds in ${(any / M * 100).toFixed(0)}% of games, first in round ${med(first)}, ${(steps / M).toFixed(1)} steps and ${(hotels / M).toFixed(1)} skyscrapers a game, ${(sets / M).toFixed(1)} sets complete at the end, ${(trades / M).toFixed(1)} trades, ${(big / M).toFixed(1)} rents of $5M+, ends round ${med(len)}, ${(outs / M).toFixed(1)} knocked out`)
}
