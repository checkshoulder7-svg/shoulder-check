// How early is a game decided? Whole games between equal computer players: how often whoever leads after round N goes on to win. lead.mjs GAMES PLAYERS [ROUNDS] [sets]
// "sets": as after a first lap with a lot of trading: everybody starts with one whole set, the other cities are dealt out, and $8M each
import * as G from '../src/engine.js'
const M = +process.argv[2] || 400, np = +process.argv[3] || 4, rounds = +process.argv[4] || 0, deal = process.argv[5] === 'sets', byGroup = G.GROUPS.map(() => [0, 0]), AT = [1, 2, 3, 5, 8, 12, 16, 20, 25]
const lead = {}, len = []; let firstSet = 0, sets = 0, changes = 0, comeback = 0, unfinished = 0, setAt = [], ev = {}, late = 0, hit = 0
for (let g = 0; g < M; g++) {
  const S = G.create(g * 7919 + np); G.addPlayer(S, 'h', 'Host'); S.players[0].bot = true; for (let i = 1; i < np; i++) G.act(S, 'h', { t: 'bot' }, 0); G.act(S, 'h', { t: 'opts', o: { rounds } }, 0); G.act(S, 'h', { t: 'start' }, 0)
  const got = {}; if (deal) { let z = g * 31 + 7; const rnd = n => (z = (z * 48271) % 2147483647) % n, sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]] } return a }, gs = sh(G.GROUPS.map((_, i) => i)), ids = S.players.map(p => p.id); ids.forEach((id, i) => { got[id] = gs[i] })
    for (const i of G.owns) { const b = G.BOARD[i], w = b.k === 'lot' ? gs.indexOf(b.g) : -1; S.lots[i] = { o: w >= 0 && w < np ? ids[w] : ids[rnd(np)], l: 0, m: false } } for (let q = np; q < 8; q++) { const f = G.owns.filter(i => G.BOARD[i].g === gs[q] && G.BOARD[i].k === 'lot'); if (new Set(f.map(i => S.lots[i].o)).size === 1) S.lots[f[0]].o = ids[(ids.indexOf(S.lots[f[0]].o) + 1) % np] } for (const p of S.players) p.cash = 8000 }
  let now = 0, k = 0, r = 1, top = null, fs = null; const at = {}, low = {}
  const rank = () => G.alive(S).map(p => [G.worth(S, p.id), p.id]).sort((a, b) => b[0] - a[0])
  while (S.phase === 'play' && k++ < 40000 && S.round < 400) {
    const a = G.answers(S, now), c = G.spotted(S)
    if (c) { now = Math.max(now, c.due); G.act(S, c.to, { t: 'collect', id: c.id }, now) } else if (a) { now += a[2]; G.act(S, a[0], a[1], now) } else if (S.auction) { now = S.auction.ends; G.tick(S, now) } else { const w = G.waiting(S), m = G.houseMove(S, w); now += 900; if ((m.t === 'end' || m.t === 'roll') && S.claims.length) now = Math.max(now, S.free); const e = G.act(S, w, m, now); if (e && m.t !== 'offer') throw new Error(JSON.stringify(m) + e) } now += S.evMs
    for (const e of S.ev) { if (e.t === 'news') { ev[e.k] = (ev[e.k] || 0) + 1 } if (e.t === 'set' && !fs) { fs = e.who; setAt.push(S.round) } }
    if (S.round !== r && S.phase === 'play') { const R = rank(); if (AT.includes(r)) { at[r] = R[0][1]; low[r] = R[R.length - 1][1] } if (top && R[0][1] !== top) changes++; top = R[0][1]; r = S.round }
  }
  if (S.phase !== 'over') { unfinished++; continue } const w = S.players.find(p => p.rank === 1).id; len.push(S.round); for (const id in got) { byGroup[got[id]][1]++; if (id === w) byGroup[got[id]][0]++ } if (fs) { sets++; if (fs === w) firstSet++ }
  for (const q in at) { const L = lead[q] ||= [0, 0, 0]; L[1]++; if (at[q] === w) L[0]++; if (low[q] === w) L[2]++ }
}
len.sort((a, b) => a - b); setAt.sort((a, b) => a - b); const pc = (a, b) => (100 * a / b).toFixed(0) + '%'
console.log(`${np} players, ${rounds || 'to the end'}: length ${len[len.length >> 1]} rounds (90% by ${len[len.length * .9 | 0]}), unfinished ${unfinished}, the lead changes ${(changes / M).toFixed(1)} times, first set in round ${setAt[setAt.length >> 1]}, whoever got it wins ${pc(firstSet, sets)}`)
console.log('  leader after round N wins: ' + Object.keys(lead).map(q => `${q}: ${pc(lead[q][0], lead[q][1])}`).join('  ')); console.log('  whoever is last then wins: ' + Object.keys(lead).map(q => `${q}: ${pc(lead[q][2], lead[q][1])}`).join('  ')); if (deal) console.log('  wins with each set: ' + byGroup.map((b, i) => `${G.GROUPS[i]} ${pc(...b)}`).join(', ')); if (Object.keys(ev).length) console.log('  news a game: ' + Object.entries(ev).map(([k, n]) => `${k} ${(n / M).toFixed(1)}`).join(', '))
