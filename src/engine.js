// Corner Lot: the rules. No screen, no network. The same file runs on the phone that hosts a Wi-Fi game and on the server.
export const PROTO = 1
export const START_CASH = 1500, PAYDAY = 200, FEE = 50, TICKET = 75, MAXP = 6, TOP = 4
export const LEVELS = ['Empty lot', 'Duplex', 'Walk-up', 'Mid-rise', 'Tower']

const lot = (n, g, p, r, b) => ({ k: 'lot', n, g, p, r, b })
export const GROUPS = ['Edge of town', 'Rail yards', 'The trees', 'Old downtown', 'Waterfront', 'Theatre row', 'The heights']
export const BOARD = [
  { k: 'payday', n: 'Payday' },
  lot('Gravel', 0, 60, [4, 25, 80, 200, 330], 50),
  { k: 'mail', n: 'Mail' },
  lot('Culvert', 0, 60, [4, 25, 80, 200, 330], 50),
  lot('Slough', 0, 80, [6, 35, 100, 250, 400], 50),
  { k: 'rink', n: 'North Rink', p: 180 },
  { k: 'ticket', n: 'Parking tickets' },
  { k: 'impound', n: 'Impound' },
  lot('Depot', 1, 110, [9, 50, 140, 330, 520], 60),
  lot('Siding', 1, 110, [9, 50, 140, 330, 520], 60),
  { k: 'svc', n: 'Towing Co.', p: 150 },
  lot('Boxcar', 1, 130, [11, 60, 170, 380, 600], 60),
  lot('Birch', 2, 150, [13, 70, 200, 440, 680], 90),
  { k: 'mail', n: 'Mail' },
  lot('Spruce', 2, 150, [13, 70, 200, 440, 680], 90),
  lot('Willow', 2, 170, [15, 80, 230, 500, 760], 90),
  lot('Bakery', 3, 190, [17, 90, 260, 560, 830], 110),
  lot('Market', 3, 190, [17, 90, 260, 560, 830], 110),
  { k: 'weekend', n: 'Long weekend' },
  lot('Lantern', 3, 210, [19, 100, 290, 610, 900], 110),
  { k: 'rink', n: 'River Rink', p: 180 },
  lot('Pier', 4, 230, [21, 110, 320, 680, 980], 140),
  { k: 'mail', n: 'Mail' },
  lot('Harbour', 4, 230, [21, 110, 320, 680, 980], 140),
  lot('Beacon', 4, 250, [23, 125, 360, 740, 1060], 140),
  { k: 'towed', n: 'Towed' },
  lot('Gallery', 5, 270, [25, 135, 400, 800, 1140], 160),
  lot('Theatre', 5, 270, [25, 135, 400, 800, 1140], 160),
  { k: 'mail', n: 'Mail' },
  lot('Opera', 5, 300, [28, 155, 450, 890, 1260], 160),
  { k: 'svc', n: 'Snow Removal', p: 150 },
  { k: 'rink', n: 'South Rink', p: 180 },
  lot('Summit', 6, 340, [34, 175, 520, 1000, 1420], 200),
  lot('Skyline', 6, 340, [34, 175, 520, 1000, 1420], 200),
  { k: 'tax', n: 'Property tax' },
  lot('Aurora', 6, 400, [44, 210, 620, 1200, 1700], 200)
]
export const N = BOARD.length, IMPOUND = 7, WEEKEND = 18
export const owns = BOARD.map((b, i) => (b.p ? i : -1)).filter(i => i >= 0)
const members = GROUPS.map((_, g) => BOARD.map((b, i) => (b.g === g ? i : -1)).filter(i => i >= 0))
export const RINKS = BOARD.map((b, i) => (b.k === 'rink' ? i : -1)).filter(i => i >= 0)
export const SVCS = BOARD.map((b, i) => (b.k === 'svc' ? i : -1)).filter(i => i >= 0)
const TOWCO = SVCS[0]
export const family = i => BOARD[i].k === 'lot' ? members[BOARD[i].g] : BOARD[i].k === 'rink' ? RINKS : SVCS

export const MAIL = [
  { x: 'Tax refund. You check it twice and say nothing.', cash: 100 },
  { x: 'Garage sale. Somebody finally took the exercise bike.', cash: 60 },
  { x: 'You find a toonie in a snowbank. Then forty more.', cash: 80 },
  { x: 'Your aunt still puts cash in birthday cards.', cash: 50 },
  { x: 'A truckload of empties goes back to the depot.', cash: 40 },
  { x: 'Your chili wins the cook-off. Nobody asks about the recipe.', cash: 70 },
  { x: 'You sell the firewood you meant to burn.', cash: 90 },
  { x: 'The furnace quits. In January.', cash: -120 },
  { x: 'New tires, again.', cash: -100 },
  { x: 'A library book from grade six turns up.', cash: -40 },
  { x: 'The power bill for that one cold week.', cash: -60 },
  { x: 'You win the hockey pool. Everyone pays you $20.', each: 20 },
  { x: 'You said you\u2019d get the next round. Pay everyone $15.', each: -15 },
  { x: 'Spring thaw. Fix the foundations for $25 a storey.', fix: 25 },
  { x: 'New eavestroughs all around, $15 a storey.', fix: 15 },
  { x: 'Someone needs a lift to practice. Go to the next rink.', rink: 1 },
  { x: 'Wrong exit. Back up three spaces.', back: 3 },
  { x: 'The boss lets you off early. Go to Payday.', to: 0 },
  { x: 'You parked in front of a hydrant. Off to the impound.', tow: 1 },
  { x: 'You know a guy at the impound lot. Keep this for later.', pass: 1 },
  { x: 'Open house at Aurora. Go have a look.', to: 35 },
  { x: 'The last bus only goes as far as Depot.', to: 8 },
  { x: 'You promised someone supper at Harbour. Go there.', to: 23 },
  { x: 'It\u2019s Friday somewhere. Go to Long weekend.', to: 18 }
]

export const ROUNDS = [15, 25, 40, 0]
export const defaults = () => ({ rounds: 25, auction: true, pot: false, timer: 0, cash: START_CASH })

function rnd(S) { // mulberry32, kept in the state so a saved game carries on the same way
  let t = (S.rng = (S.rng + 0x6d2b79f5) | 0)
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const die = S => 1 + Math.floor(rnd(S) * 6)
const shuffled = (S, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }

export function create(seed) {
  return { v: PROTO, phase: 'lobby', rng: seed | 0, opts: defaults(), players: [], host: null, turn: 0, step: 'roll', dice: null, dbl: 0, lots: {}, deck: [], auction: null, dues: [], trades: [], tid: 1, round: 1, pot: 0, seq: 0, ev: [], evMs: 0, actAt: 0, log: [], bt: {} }
}
export const P = (S, id) => S.players.find(p => p.id === id)
export const cur = S => S.players[S.turn]
export const alive = S => S.players.filter(p => !p.out)
export const lotsOf = (S, id) => owns.filter(i => S.lots[i] && S.lots[i].o === id)
export const hasSet = (S, id, i) => family(i).every(j => S.lots[j] && S.lots[j].o === id)
export const countIn = (S, id, i) => family(i).filter(j => S.lots[j] && S.lots[j].o === id).length
export const mortValue = i => BOARD[i].p / 2
export const clearCost = i => Math.ceil(BOARD[i].p * .55)
export const sellValue = i => BOARD[i].b / 2

// In a last-one-standing game rents climb after round 15 and paydays stop after round 30, so it always gets there.
export const climb = S => S.opts && !S.opts.rounds && S.round > 15 ? 1 + .5 * Math.ceil((S.round - 15) / 5) : 1
export const payday = S => !S.opts.rounds && S.round > 30 ? 0 : PAYDAY
export const rent = (S, i, sum) => Math.round(baseRent(S, i, sum) * climb(S))
function baseRent(S, i, sum) {
  const L = S.lots[i], b = BOARD[i]
  if (!L || L.m) return 0
  if (b.k === 'lot') return L.l ? b.r[L.l] : b.r[0] * (hasSet(S, L.o, i) ? 2 : 1)
  if (b.k === 'rink') return [0, 25, 75, 200][countIn(S, L.o, i)]
  return (sum || 7) * (countIn(S, L.o, i) > 1 ? 12 : 5)
}
export function worth(S, id) {
  const p = P(S, id); let w = p.cash
  for (const i of lotsOf(S, id)) { const L = S.lots[i]; w += L.m ? BOARD[i].p / 2 : BOARD[i].p; if (L.l) w += L.l * BOARD[i].b }
  return w
}
export function raisable(S, id) {
  let w = 0
  for (const i of lotsOf(S, id)) { const L = S.lots[i]; if (!L.m) w += mortValue(i); if (L.l) w += L.l * sellValue(i) }
  return w
}
const built = (S, i) => family(i).some(j => S.lots[j] && S.lots[j].l)
export const canBuild = (S, id, i) => {
  const L = S.lots[i], b = BOARD[i]
  return !!L && b.k === 'lot' && L.o === id && L.l < TOP && hasSet(S, id, i) && family(i).every(j => !S.lots[j].m && S.lots[j].l >= L.l)
}
export const canSell = (S, id, i) => { const L = S.lots[i]; return !!L && L.o === id && L.l > 0 && family(i).every(j => S.lots[j].l <= L.l) }
export const canMort = (S, id, i) => { const L = S.lots[i]; return !!L && L.o === id && !L.m && !built(S, i) }
export const canTrade = (S, id, i) => { const L = S.lots[i]; return !!L && L.o === id && !built(S, i) }
// who the table is waiting for
export const waiting = S => S.phase !== 'play' ? null : S.auction ? null : S.dues.length ? S.dues[0].who : cur(S).id
const myTurn = (S, id) => cur(S).id === id && !S.auction && !S.dues.length

const MS = { roll: 1100, move: 0, card: 2300, pay: 500, buy: 500, tow: 900, sold: 1100, out: 1500, climb: 1500, over: 0, turn: 250 }
function ev(S, t, o) { S.ev.push({ t, ...o }); S.evMs += (MS[t] || 0) + (t === 'move' ? Math.min(12, Math.abs(o.n)) * 120 + 150 : 0) }
function say(S, x, who) { S.log.push({ x, who }); if (S.log.length > 60) S.log.shift() }
const $ = n => '$' + n.toLocaleString('en-CA')

function give(S, id, n, why) { const p = P(S, id); p.cash += n; ev(S, 'pay', { to: id, n, why }) }
function owe(S, who, to, n, why) { if (n > 0) S.dues.push({ who, to: to || null, n, why }) }
function settle(S) {
  while (S.dues.length) {
    const d = S.dues[0], p = P(S, d.who)
    if (p.out) { S.dues.shift(); continue }
    if (p.cash < d.n) { d.short = true; return }
    p.cash -= d.n
    const t = d.to && P(S, d.to)
    if (t && !t.out) t.cash += d.n
    else if (S.opts.pot) S.pot += d.n
    ev(S, 'pay', { from: d.who, to: t && !t.out ? d.to : undefined, n: d.n, why: d.why })
    say(S, t ? `${p.name} pays ${t.name} ${$(d.n)} for ${d.why}` : `${p.name} pays ${$(d.n)} for ${d.why}`, p.id)
    S.dues.shift()
  }
}
const towFee = (S, p) => { const L = S.lots[TOWCO]; owe(S, p.id, L && !L.m && L.o !== p.id ? L.o : null, FEE, 'the impound fee') }

function tow(S, p) {
  ev(S, 'tow', { who: p.id }); p.pos = IMPOUND; p.held = 1; S.dbl = 0; S.step = 'manage'
  say(S, `${p.name} gets towed`, p.id)
}
function advance(S, p, n, jump) {
  const from = p.pos, to = ((from + n) % N + N) % N
  p.pos = to
  ev(S, 'move', { who: p.id, from, to, n, jump })
  if (n > 0 && from + n >= N && payday(S)) { give(S, p.id, PAYDAY, 'payday'); say(S, `${p.name} collects ${$(PAYDAY)} on payday`, p.id) }
  land(S, p)
}
const goTo = (S, p, to) => advance(S, p, (to - p.pos + N) % N || N, true)
function land(S, p) {
  const i = p.pos, b = BOARD[i]
  if (b.p) {
    const L = S.lots[i]
    if (!L) { S.step = 'buy'; return }
    if (L.o !== p.id && !L.m) owe(S, p.id, L.o, rent(S, i, S.dice[0] + S.dice[1]), `rent at ${b.n}`)
  } else if (b.k === 'ticket') owe(S, p.id, null, TICKET, 'parking tickets')
  else if (b.k === 'tax') owe(S, p.id, null, taxFor(S, p.id), 'property tax')
  else if (b.k === 'towed') tow(S, p)
  else if (b.k === 'weekend') { if (S.opts.pot && S.pot) { const n = S.pot; S.pot = 0; give(S, p.id, n, 'the pot'); say(S, `${p.name} picks up the pot, ${$(n)}`, p.id) } }
  else if (b.k === 'mail') mail(S, p)
}
export function taxFor(S, id) { let n = 0; for (const i of lotsOf(S, id)) n += 20 + S.lots[i].l * 20; return Math.max(50, n) }
function mail(S, p) {
  if (!S.deck.length) S.deck = shuffled(S, MAIL.map((_, i) => i)).filter(i => !(MAIL[i].pass && S.players.some(q => q.passes)))
  const c = MAIL[S.deck.pop()]
  ev(S, 'card', { who: p.id, x: c.x, cash: c.cash })
  say(S, `${p.name} opens the mail: ${c.x}`, p.id)
  if (c.cash > 0) give(S, p.id, c.cash, 'mail')
  else if (c.cash < 0) owe(S, p.id, null, -c.cash, 'mail')
  else if (c.each) for (const q of alive(S)) { if (q !== p) c.each > 0 ? owe(S, q.id, p.id, c.each, 'the hockey pool') : owe(S, p.id, q.id, -c.each, 'the next round') }
  else if (c.fix) { let n = 0; for (const i of lotsOf(S, p.id)) n += S.lots[i].l; owe(S, p.id, null, n * c.fix, 'repairs') }
  else if (c.rink) { let n = 1; while (BOARD[(p.pos + n) % N].k !== 'rink') n++; advance(S, p, n, true) }
  else if (c.back) advance(S, p, -c.back)
  else if (c.to !== undefined) goTo(S, p, c.to)
  else if (c.tow) tow(S, p)
  else if (c.pass) p.passes++
}
function nextTurn(S) {
  if (checkOver(S)) return
  S.dbl = 0; S.dice = null; S.step = 'roll'
  let k = S.turn
  do { k++; if (k >= S.players.length) { k = 0; S.round++ } } while (S.players[k].out)
  if (k <= S.turn && climb(S) > 1 && S.round % 5 === 1) { say(S, `Rents are now ${Math.round((climb(S) - 1) * 100)}% higher`); ev(S, 'climb', { n: Math.round((climb(S) - 1) * 100), stop: S.round === 31 }) }
  if (S.opts.rounds && S.round > S.opts.rounds) { S.round = S.opts.rounds; return finish(S) }
  S.turn = k
  ev(S, 'turn', { who: S.players[k].id })
}
function checkOver(S) { if (S.phase === 'play' && alive(S).length < 2) { finish(S); return true } return S.phase === 'over' }
function finish(S) {
  S.phase = 'over'; S.auction = null; S.dues = []; S.trades = []
  const left = alive(S).sort((a, b) => worth(S, b.id) - worth(S, a.id))
  left.forEach((p, i) => { p.rank = i + 1; p.worth = worth(S, p.id) })
  ev(S, 'over', { who: left[0].id }); say(S, `${left[0].name} wins`, left[0].id)
}
function fold(S, p, to) {
  const c = to && P(S, to), lots = lotsOf(S, p.id)
  for (const i of lots) { const L = S.lots[i]; p.cash += L.l * (L.l ? sellValue(i) : 0); L.l = 0 }
  for (const i of lots) { if (c && !c.out) S.lots[i].o = c.id; else delete S.lots[i] }
  if (c && !c.out) { c.cash += p.cash; c.passes += p.passes }
  p.rank = alive(S).length; p.cash = 0; p.passes = 0; p.out = true; p.worth = 0
  S.dues = S.dues.filter(d => d.who !== p.id).map(d => d.to === p.id ? { ...d, to: null } : d)
  S.trades = S.trades.filter(t => t.from !== p.id && t.to !== p.id)
  ev(S, 'out', { who: p.id, to: c ? c.id : undefined }); say(S, c ? `${p.name} is out. ${c.name} takes everything` : `${p.name} is out`, p.id)
  if (checkOver(S)) return
  settle(S)
  if (cur(S) === p) nextTurn(S)
}
function sellLot(S, i, id, n) {
  const p = P(S, id); p.cash -= n; S.lots[i] = { o: id, l: 0, m: false }
  ev(S, 'buy', { who: id, i, n }); say(S, `${p.name} buys ${BOARD[i].n} for ${$(n)}`, id)
}
function afterMove(S) { settle(S) }
function hammer(S) {
  const a = S.auction; S.auction = null
  if (a.by) { ev(S, 'sold', { who: a.by, i: a.i, n: a.bid }); sellLot(S, a.i, a.by, a.bid) }
  else { ev(S, 'sold', { i: a.i }); say(S, `Nobody wants ${BOARD[a.i].n}`) }
  rest(S)
}
const clean = s => String(s || '').replace(/[\u0000-\u001f<>&"'`\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim()
export { clean as cleanName }
const whole = n => Number.isInteger(n) && n >= 0 && n < 1e7
function side(S, id, s) {
  if (!s || !whole(s.cash) || !Array.isArray(s.lots) || s.lots.length > 30 || new Set(s.lots).size !== s.lots.length || !whole(s.pass || 0)) return 'That trade doesn\u2019t add up.'
  const p = P(S, id)
  if (s.cash > p.cash) return `${p.name} doesn\u2019t have that much cash.`
  if ((s.pass || 0) > p.passes) return `${p.name} has no impound pass.`
  if (!s.lots.every(i => canTrade(S, id, i))) return 'One of those lots can\u2019t be traded right now.'
}
export function tradeProblem(S, t) {
  const a = P(S, t.from), b = P(S, t.to)
  if (!a || !b || a === b || a.out || b.out) return 'That player isn\u2019t in the game.'
  const e = side(S, t.from, t.give) || side(S, t.to, t.get); if (e) return e
  if (!t.give.cash && !t.get.cash && !t.give.lots.length && !t.get.lots.length && !t.give.pass && !t.get.pass) return 'Put something in the trade first.'
}

export const BOTS = ['Marge', 'Doug', 'Pearl', 'Vern', 'Lois', 'Stan']
export function addPlayer(S, id, name, bot) {
  if (S.phase !== 'lobby') return 'The game has already started.'
  if (S.players.length >= MAXP) return 'This game is full.'
  let n = clean(name) || 'Player', k = 2
  const taken = x => S.players.some(p => p.name.toLowerCase() === x.toLowerCase())
  const base = n; while (taken(n)) n = base.slice(0, 10) + ' ' + k++
  const used = S.players.map(p => p.c); let c = 0; while (used.includes(c)) c++
  S.players.push({ id, name: n, c, bot: !!bot, cash: 0, pos: 0, held: 0, passes: 0, out: false, away: 0 })
  if (!S.host && !bot) S.host = id
}

// One move. Returns a sentence when the move isn't allowed, and leaves the state alone in that case.
export function act(S, id, a, now) {
  const p = P(S, id), T = a && a.t
  if (!p) return 'You\u2019re watching this one.'
  const go = () => { S.ev = []; S.evMs = 0; S.seq++; S.actAt = now }
  if (S.phase === 'lobby') {
    const boss = id === S.host
    if (T === 'color' && whole(a.c) && a.c < 6 && !S.players.some(q => q.c === a.c)) { go(); p.c = a.c; return }
    if (T === 'name' && clean(a.name)) { const n = clean(a.name); if (S.players.some(q => q !== p && q.name.toLowerCase() === n.toLowerCase())) return 'Somebody already has that name.'; go(); p.name = n; return }
    if (!boss) return 'Only the person who set up the game can do that.'
    if (T === 'opts') {
      const o = a.o || {}; go()
      if (ROUNDS.includes(o.rounds)) S.opts.rounds = o.rounds
      if ([1000, 1500, 2500].includes(o.cash)) S.opts.cash = o.cash
      if ([0, 60, 120].includes(o.timer)) S.opts.timer = o.timer
      for (const k of ['auction', 'pot']) if (typeof o[k] === 'boolean') S.opts[k] = o[k]
      return
    }
    if (T === 'bot') { if (S.players.length >= MAXP) return 'Six players is the most.'; go(); const free = BOTS.filter(n => !S.players.some(q => q.name === n)); let k = 1; while (P(S, 'b' + k)) k++; return addPlayer(S, 'b' + k, free[0], true) }
    if (T === 'kick') { if (a.id === id || !P(S, a.id)) return 'Nobody to remove.'; go(); S.players = S.players.filter(q => q.id !== a.id); return }
    if (T === 'start') {
      if (S.players.length < 2) return 'You need at least two players.'
      go(); S.phase = 'play'; S.players = shuffled(S, S.players); S.players.forEach(q => { Object.assign(q, { cash: S.opts.cash, pos: 0, held: 0, passes: 0, out: false }); delete q.rank; delete q.worth })
      Object.assign(S, { turn: 0, step: 'roll', dice: null, dbl: 0, lots: {}, deck: [], auction: null, dues: [], trades: [], round: 1, pot: 0, log: [], bt: {} })
      ev(S, 'turn', { who: S.players[0].id }); say(S, `${S.players[0].name} goes first`); return
    }
    return 'Not now.'
  }
  if (S.phase === 'over') {
    if (T === 'again') { if (id !== S.host) return 'Only the person who set up the game can do that.'; go(); S.phase = 'lobby'; S.players.forEach(q => { q.out = false; q.cash = 0; q.pos = 0; delete q.rank }); return }
    return 'The game is over.'
  }
  if (p.out) return 'You\u2019re out of this one.'

  if (S.auction) {
    const x = S.auction
    if (T === 'bid') {
      if (x.no.includes(id)) return 'You\u2019ve dropped out of this one.'
      if (x.by === id) return 'You already have the high bid.'
      if (!whole(a.n) || a.n < x.bid + 5 || a.n < 10) return 'Somebody just went higher.'
      if (a.n > p.cash) return 'You don\u2019t have that much cash.'
      go(); x.bid = a.n; x.by = id; x.ends = Math.max(x.ends, now + 7000); ev(S, 'bid', { who: id, n: a.n })
      if (alive(S).every(q => q.id === id || x.no.includes(q.id) || q.cash < x.bid + 5)) hammer(S)
      return
    }
    if (T === 'nobid') {
      if (x.no.includes(id) || x.by === id) return 'Not now.'
      go(); x.no.push(id)
      if (alive(S).every(q => x.no.includes(q.id) || q.id === x.by || q.cash < x.bid + 5)) hammer(S)
      return
    }
    return 'Wait for the auction to finish.'
  }

  if (T === 'offer') {
    const t = { from: id, to: a.to, give: a.give, get: a.get }, e = tradeProblem(S, t); if (e) return e
    go(); S.trades = S.trades.filter(q => q.from !== id); const pick = s => ({ cash: s.cash, lots: s.lots.slice(), pass: s.pass || 0 })
    S.trades.push({ id: S.tid++, from: id, to: a.to, give: pick(a.give), get: pick(a.get), at: now }); ev(S, 'offer', { who: id, to: a.to }); return
  }
  if (T === 'yes' || T === 'no') {
    const t = S.trades.find(q => q.id === a.id); if (!t) return 'That offer is gone.'
    if (T === 'no') { if (t.to !== id && t.from !== id) return 'Not yours.'; go(); S.trades = S.trades.filter(q => q !== t); if (t.to === id) ev(S, 'nope', { who: id, to: t.from }); return }
    if (t.to !== id) return 'Not yours.'
    const e = tradeProblem(S, t); go(); S.trades = S.trades.filter(q => q !== t); if (e) return 'Things changed, so that offer no longer works.'
    const f = P(S, t.from)
    f.cash += t.get.cash - t.give.cash; p.cash += t.give.cash - t.get.cash
    f.passes += t.get.pass - t.give.pass; p.passes += t.give.pass - t.get.pass
    for (const i of t.give.lots) S.lots[i].o = id
    for (const i of t.get.lots) S.lots[i].o = f.id
    ev(S, 'deal', { who: id, to: f.id, a: t.give, b: t.get }); say(S, `${f.name} and ${p.name} make a trade`, f.id)
    S.trades = S.trades.filter(q => !tradeProblem(S, q))
    return
  }

  const due = S.dues[0], short = due && due.who === id
  if (T === 'build' || T === 'sell' || T === 'mort' || T === 'clear') {
    if (!short && !myTurn(S, id)) return 'You can do that on your turn.'
    const i = a.i, L = S.lots[i]; if (!L || L.o !== id) return 'That isn\u2019t your lot.'
    if (T === 'build') { if (short) return 'Pay what you owe first.'; if (!canBuild(S, id, i)) return 'You can\u2019t build there yet.'; if (p.cash < BOARD[i].b) return 'You can\u2019t afford that yet.'; go(); p.cash -= BOARD[i].b; L.l++; ev(S, 'build', { who: id, i, l: L.l }); say(S, `${p.name} puts up a ${LEVELS[L.l].toLowerCase()} on ${BOARD[i].n}`, id); return }
    if (T === 'sell') { if (!canSell(S, id, i)) return 'Sell from the tallest lot in the set first.'; go(); p.cash += sellValue(i); L.l--; ev(S, 'build', { who: id, i, l: L.l }); return }
    if (T === 'mort') { if (!canMort(S, id, i)) return 'Sell the buildings in this set first.'; go(); L.m = true; p.cash += mortValue(i); ev(S, 'mort', { who: id, i }); return }
    if (!L.m) return 'That lot isn\u2019t mortgaged.'; if (p.cash < clearCost(i)) return 'You can\u2019t afford that yet.'; if (short) return 'Pay what you owe first.'
    go(); L.m = false; p.cash -= clearCost(i); ev(S, 'mort', { who: id, i }); return
  }
  if (T === 'settle') { if (!short) return 'You don\u2019t owe anything.'; if (p.cash < due.n) return `You\u2019re still ${$(due.n - p.cash)} short.`; go(); settle(S); return }
  if (T === 'fold') { go(); fold(S, p, short ? due.to : null); return }

  if (!myTurn(S, id)) return 'It isn\u2019t your turn.'
  if (T === 'fee' || T === 'pass') {
    if (!p.held || S.step !== 'roll') return 'You\u2019re not in the impound.'
    if (T === 'pass') { if (!p.passes) return 'You don\u2019t have a pass.'; go(); p.passes--; p.held = 0; say(S, `${p.name} calls a guy and drives out`, id); return }
    if (p.cash < FEE) return 'You can\u2019t afford the fee. Try rolling a double.'
    go(); p.held = 0; towFee(S, p); settle(S); return
  }
  if (T === 'roll') {
    if (S.step !== 'roll') return 'You\u2019ve already rolled.'
    go(); const d = S.dice = [die(S), die(S)], two = d[0] === d[1]
    ev(S, 'roll', { who: id, d })
    if (p.held) {
      S.step = 'manage'
      if (two) { p.held = 0; S.dbl = 0; say(S, `${p.name} rolls a double and drives out`, id) }
      else if (p.held >= 3) { p.held = 0; towFee(S, p) }
      else { p.held++; say(S, `${p.name} stays in the impound`, id); return }
      advance(S, p, d[0] + d[1]); afterMove(S); return
    }
    if (!two) S.dbl = 0 // a plain roll ends the run of doubles, so nothing later in the turn can hand the dice back
    else if (++S.dbl >= 3) { say(S, `Three doubles is speeding`, id); tow(S, p); return }
    S.step = two ? 'roll' : 'manage'
    advance(S, p, d[0] + d[1]); afterMove(S); return
  }
  if (T === 'buy' || T === 'skip') {
    const i = p.pos; if (S.step !== 'buy') return 'Nothing to buy here.'
    if (T === 'buy') { if (p.cash < BOARD[i].p) return 'You can\u2019t afford that yet.'; go(); sellLot(S, i, id, BOARD[i].p); rest(S) }
    else { go(); rest(S); if (S.opts.auction) { S.trades = []; ev(S, 'auction', { i }); S.auction = { i, bid: 0, by: null, no: [], ends: now + 14000 } } }
    return
  }
  if (T === 'end') {
    if (S.step !== 'manage') return S.step === 'roll' ? 'Roll first.' : 'Buy it or pass first.'
    go(); nextTurn(S); return
  }
  return 'Not now.'
}
const rest = S => { S.step = S.dbl > 0 && !cur(S).held ? 'roll' : 'manage' }
export const again = S => S.dbl > 0 && !cur(S).held
export function tick(S, now) { if (S.phase === 'play' && S.auction && now >= S.auction.ends) { S.ev = []; S.evMs = 0; S.seq++; S.actAt = now; hammer(S); return true } return false }

// ---- computer players ("the house" also uses this when somebody's phone drops) ----
const bonus = (S, id, i) => { const c = countIn(S, id, i), f = family(i), sum = f.reduce((n, j) => n + BOARD[j].p, 0); return c === f.length ? sum * (BOARD[i].k === 'lot' ? .9 : .5) : c === f.length - 1 && f.length > 2 ? sum * .15 : 0 }
function hold(S, id) { // what a player's lots are worth to them
  let w = 0; const seen = new Set()
  for (const i of lotsOf(S, id)) { const L = S.lots[i]; w += L.m ? BOARD[i].p * .55 : BOARD[i].p + (L.l ? L.l * BOARD[i].b : 0); const k = family(i)[0]; if (!seen.has(k)) { seen.add(k); w += bonus(S, id, i) } }
  return w
}
function gain(S, t, id) { // what the trade is worth to id, minus a share of what it does for the other side
  const c = { players: S.players, lots: { ...S.lots } }, o = t.from === id ? t.to : t.from
  const a0 = hold(c, id), b0 = hold(c, o)
  for (const i of t.give.lots) c.lots[i] = { ...c.lots[i], o: t.to }
  for (const i of t.get.lots) c.lots[i] = { ...c.lots[i], o: t.from }
  const mine = t.from === id ? t.get : t.give, theirs = t.from === id ? t.give : t.get
  const cash = mine.cash - theirs.cash + (mine.pass - theirs.pass) * 40
  return hold(c, id) - a0 + cash - .22 * Math.max(0, hold(c, o) - b0 - cash)
}
function threat(S, id) { let m = 0; for (const i of owns) { const L = S.lots[i]; if (L && L.o !== id) m = Math.max(m, rent(S, i)) } return m }
const wantUpTo = (S, id, i) => {
  const f = family(i), mine = countIn(S, id, i), rival = Math.max(0, ...S.players.filter(q => q.id !== id && !q.out).map(q => countIn(S, q.id, i)))
  return BOARD[i].p * (1 + (mine === f.length - 1 ? .9 : mine ? .25 : 0) + (rival === f.length - 1 ? .45 : 0))
}
export function houseMove(S, id, soft) { // soft: only standing in for a person, so no trades and no building sprees
  const p = P(S, id), cash = p.cash, safe = Math.min(500, 80 + threat(S, id) * .35)
  if (S.dues.length && S.dues[0].who === id) {
    if (cash >= S.dues[0].n) return { t: 'settle' }
    const mine = lotsOf(S, id)
    const single = mine.filter(i => canMort(S, id, i)).sort((a, b) => (countIn(S, id, a) - countIn(S, id, b)) || BOARD[a].p - BOARD[b].p)[0]
    if (single !== undefined) return { t: 'mort', i: single }
    const s = mine.filter(i => canSell(S, id, i)).sort((a, b) => BOARD[a].b - BOARD[b].b)[0]
    return s !== undefined ? { t: 'sell', i: s } : { t: 'fold' }
  }
  if (cur(S).id !== id) return null
  if (S.step === 'buy') { const i = p.pos; return cash >= BOARD[i].p && (cash - BOARD[i].p >= safe * .6 || wantUpTo(S, id, i) > BOARD[i].p * 1.4) ? { t: 'buy' } : { t: 'skip' } }
  if (p.held && S.step === 'roll') {
    const late = threat(S, id) > 300
    if (!late && p.held < 3) { if (p.passes) return { t: 'pass' }; if (cash > FEE + safe) return { t: 'fee' } }
    return { t: 'roll' }
  }
  if (S.step === 'roll') return { t: 'roll' }
  const mine = lotsOf(S, id)
  const m = mine.filter(i => S.lots[i].m && cash - clearCost(i) > safe + 100).sort((a, b) => countIn(S, id, b) - countIn(S, id, a) || BOARD[b].p - BOARD[a].p)[0]
  if (m !== undefined) return { t: 'clear', i: m }
  const b = mine.filter(i => canBuild(S, id, i) && cash - BOARD[i].b > safe + (soft ? 200 : 0)).sort((x, y) => S.lots[x].l - S.lots[y].l || BOARD[y].p - BOARD[x].p)[0]
  if (b !== undefined) return { t: 'build', i: b }
  if (!soft && !S.trades.some(t => t.from === id) && S.round >= 3 && (S.bt[id] || 0) <= S.round - 2) { const o = dream(S, id); S.bt[id] = S.round; if (o) return o }
  return { t: 'end' }
}
function dream(S, id) { // look for one trade both sides would like
  const p = P(S, id); let best = null, top = 0
  for (const i of owns) {
    const L = S.lots[i]; if (!L || L.o === id || !canTrade(S, L.o, i) || countIn(S, id, i) !== family(i).length - 1) continue
    const o = P(S, L.o); if (o.out) continue
    const mine = [null, ...lotsOf(S, id).filter(j => canTrade(S, id, j) && family(j) !== family(i))]
    for (const j of mine) for (const k of [-.8, -.4, 0, .4, .8, 1.3, 1.9, 2.5]) {
      const c = Math.round(BOARD[i].p * k / 10) * 10
      const t = { from: id, to: o.id, give: { cash: Math.max(0, c), lots: j === null ? [] : [j], pass: 0 }, get: { cash: Math.max(0, -c), lots: [i], pass: 0 } }
      if (p.cash - t.give.cash < 60 || tradeProblem(S, t)) continue
      const g = gain(S, t, id), h = gain(S, t, o.id)
      if (g > 25 && h > 15 && Math.min(g, h * 1.5) > top) { top = Math.min(g, h * 1.5); best = t }
    }
  }
  return best && { t: 'offer', to: best.to, give: best.give, get: best.get }
}
export function answers(S, now) { // computer players' replies to offers and auctions: [id, move, wait in ms] or null
  if (S.phase !== 'play') return null
  if (S.auction) {
    const x = S.auction
    for (const p of alive(S)) {
      if (!p.bot || p.id === x.by || x.no.includes(p.id)) continue
      const max = Math.min(wantUpTo(S, p.id, x.i) * (.8 + ((S.seq * 7 + p.c * 13 + x.i) % 10) / 25), p.cash - Math.min(150, 40 + threat(S, p.id) * .2))
      const step = x.bid < 60 ? 10 : x.bid < 200 ? 20 : 25
      if (x.bid + step <= max && x.bid + step >= 10) return [p.id, { t: 'bid', n: x.bid + step }, 900 + ((S.seq * 37) % 900)]
      return [p.id, { t: 'nobid' }, 500]
    }
    return null
  }
  for (const t of S.trades) { const p = P(S, t.to); if (p.bot) return [p.id, { t: gain(S, t, p.id) > 10 && p.cash + t.give.cash - t.get.cash > 40 && !tradeProblem(S, t) ? 'yes' : 'no', id: t.id }, 1600] }
  return null
}
// What everybody is allowed to see
export function view(S) { const { rng, deck, bt, ...o } = S; return o }
