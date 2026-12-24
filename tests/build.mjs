// Houses and hotels: every rule, step by step, then what each way of building does to a real game.
import * as G from '../src/engine.js'
import assert from 'assert'
const W = ['Winnipeg', 'Oslo', 'Reykjavik'].map(G.at) // Winnipeg, Oslo, Reykjavik
const game = (build, lots, pos = 0) => { const S = G.create(3); G.addPlayer(S, 'a', 'Ana'); G.addPlayer(S, 'b', 'Bo'); G.act(S, 'a', { t: 'opts', o: { build } }, 0); G.act(S, 'a', { t: 'start' }, 0); S.players.sort((x, y) => x.id < y.id ? -1 : 1); S.turn = 0; for (const [i, o, l = 0, m = false] of lots) S.lots[i] = { o, l, m }; G.P(S, 'a').pos = pos; S.step = 'manage'; return S }
const B = (S, i, who = 'a') => G.act(S, who, { t: 'build', i }, 1), X = (S, i, who = 'a') => G.act(S, who, { t: 'sell', i }, 1), lv = S => W.map(i => (S.lots[i] || {}).l), cash = S => G.P(S, 'a').cash
{ // the whole set
  let S = game('set', W.slice(0, 2).map(i => [i, 'a'])); assert.match(B(S, 1), /can’t build/, 'two of three is not enough')
  S = game('set', W.map(i => [i, 'a'])); const c0 = cash(S); assert.equal(G.rent(S, 1), 100, 'full set doubles the plain rent')
  assert.equal(B(S, 1), undefined); assert.equal(cash(S), c0 - 700); assert.match(B(S, 1), /can’t build/, 'must build evenly'); assert.equal(B(S, 3), undefined); assert.equal(B(S, 4), undefined); assert.equal(B(S, 1), undefined); assert.deepEqual(lv(S), [2, 1, 1])
  const seen = [G.rent(S, 1)]; for (let n = 0; n < 6; n++) for (const i of W) if (G.canBuild(S, 'a', i)) { assert.equal(B(S, i), undefined); break } assert.deepEqual(lv(S), [4, 3, 3]); for (const i of [3, 4]) B(S, i); assert.deepEqual(lv(S), [4, 4, 4]); assert.match(B(S, 1), /can’t build/, 'a hotel is the top'); seen.push(G.rent(S, 1)); assert.deepEqual(seen, [1100, 4400]); assert.equal(cash(S), c0 - 12 * 700)
  assert.match(G.act(S, 'a', { t: 'mort', i: 1 }, 1), /Sell the buildings/); assert.ok(!G.canTrade(S, 'a', 1)); assert.equal(X(S, 1), undefined); assert.match(X(S, 1), /tallest/); assert.equal(cash(S), c0 - 12 * 700 + 350, 'half back')
  for (let n = 0; n < 40; n++) for (const i of W) if (G.canSell(S, 'a', i)) X(S, i); assert.deepEqual(lv(S), [0, 0, 0]); assert.equal(cash(S), c0 - 12 * 350); assert.equal(G.act(S, 'a', { t: 'mort', i: 1 }, 1), undefined); assert.match(B(S, 3), /can’t build/, 'not while one of the set is mortgaged'); assert.equal(G.rent(S, 1), 0)
  S = game('set', W.map(i => [i, 'a'])); G.P(S, 'a').cash = 690; assert.match(B(S, 1), /afford/); assert.match(B(S, 1, 'b'), /your turn/); S.turn = 1; assert.match(B(S, 1), /your turn/)
}
{ // two are enough to start
  let S = game('pair', [[1, 'a'], [3, 'a'], [4, 'b']]); assert.equal(B(S, 1), undefined); assert.match(B(S, 1), /can’t build/); assert.equal(B(S, 3), undefined); assert.equal(B(S, 1), undefined); assert.equal(B(S, 3), undefined); assert.match(B(S, 1), /can’t build/, 'stops at two without the set'); assert.deepEqual(lv(S), [2, 2, 0]); assert.ok(G.canTrade(S, 'b', 4), 'the third one can still change hands'); assert.ok(!G.canTrade(S, 'a', 1)); S.turn = 1; assert.match(B(S, 4, 'b'), /can’t build/)
  S.turn = 0; assert.equal(G.act(S, 'a', { t: 'offer', to: 'b', give: { cash: 1000, lots: [], pass: 0 }, get: { cash: 0, lots: [4], pass: 0 } }, 1), undefined); assert.equal(G.act(S, 'b', { t: 'yes', id: S.trades[0].id }, 2), undefined); assert.match(B(S, 1), /can’t build/, 'the new one has to catch up'); assert.equal(B(S, 4), undefined); assert.equal(B(S, 4), undefined); assert.equal(B(S, 1), undefined, 'then up to the hotel')
}
{ // one step each time you stop there
  let S = game('land', [[1, 'a'], [3, 'b']]); assert.match(B(S, 1), /can’t build/); S.step = 'roll'; G.P(S, 'a').pos = 34; let n = 0; for (S.rng = 1; ; S.rng++) { const c = JSON.parse(JSON.stringify(S)); G.act(c, 'a', { t: 'roll' }, 1); if (G.P(c, 'a').pos === 1 && c.dice[0] !== c.dice[1]) { S = c; break } if (++n > 5000) throw 0 }
  assert.equal(B(S, 1), undefined); assert.match(B(S, 1), /can’t build/, 'one a visit'); assert.deepEqual(lv(S).slice(0, 1), [1]); assert.equal(X(S, 1), undefined)
}
console.log('building rules fine')
// ---- in real games ----
const M = +process.argv[2] || 200
for (const [np, rounds] of [[2, 25], [4, 25], [4, 0]]) for (const build of G.BUILD) {
  let any = 0, first = [], steps = 0, hotels = 0, big = 0, len = [], outs = 0, mins = []
  for (let g = 0; g < M; g++) {
    const S = G.create(g * 7919 + np); G.addPlayer(S, 'h', 'Host'); S.players[0].bot = true; for (let i = 1; i < np; i++) G.act(S, 'h', { t: 'bot' }, 0); G.act(S, 'h', { t: 'opts', o: { rounds, build } }, 0); G.act(S, 'h', { t: 'start' }, 0)
    let now = 0, k = 0, f = 0
    while (S.phase === 'play' && k++ < 20000 && S.round < 400) { const a = G.answers(S, now), c = G.spotted(S); if (c) { now = Math.max(now, c.due); G.act(S, c.to, { t: 'collect', id: c.id }, now) } else if (a) { now += a[2]; G.act(S, a[0], a[1], now) } else if (S.auction) { now = S.auction.ends; G.tick(S, now) } else { const w = G.waiting(S), m = G.houseMove(S, w); now += 900; if (m.t === 'end' && S.claims.length) now = Math.max(now, S.free); G.act(S, w, m, now) } now += S.evMs
      for (const e of S.ev) if (e.t === 'build' && G.act) { const L = S.lots[e.i]; if (L && L.l === e.l) { steps++; if (e.l === 4) hotels++; f ||= S.round } if (0) big++ } for (const e of S.ev) if (e.t === 'pay' && e.why && e.why.startsWith('rent') && e.n >= 5000) big++ }
    if (f) { any++; first.push(f) } len.push(S.round); mins.push(now / 60000); outs += S.players.filter(p => p.out).length
  }
  const med = a => a.sort((x, y) => x - y)[a.length >> 1]; console.log(`${np} players, ${rounds || 'no'} round limit, ${build.padEnd(4)}: anyone builds in ${(any / M * 100).toFixed(0)}% of games, first in round ${med(first)}, ${(steps / M).toFixed(1)} steps and ${(hotels / M).toFixed(1)} hotels a game, ${(big / M).toFixed(1)} rents of $5M+, ends round ${med(len)}, ${(outs / M).toFixed(1)} knocked out`)
}
