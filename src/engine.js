// Nightopoly: the rules. No screen, no network. The same file runs on the phone that hosts a Wi-Fi game and on the server.
export const PROTO = 4 // goes up whenever the board or the rules change, so phones on different versions never share a game
// All money is in thousands: 20000 is $20M. Everything stays a multiple of 10, so it always prints cleanly.
export const START_CASH = 20000, PAYDAY = 2500, FEE = 500, MAXP = 6, TOP = 4, TOKENS = 15
export const LEVELS = ['Shops', 'Low-rise', 'Mid-rise', 'High-rise', 'Skyscraper']
export const money = n => { const a = Math.abs(Math.round(n)), m = n < 0 ? '\u2212$' : '$'; return a < 1000 ? m + a + 'K' : m + String(Math.round(a / 10) / 100) + 'M' }

const lot = (n, g, p, r, b) => ({ k: 'lot', n, g, p, r, b })
export const GROUPS = ['Northern lights', 'Thin air', 'Grand bazaars', 'Old stone', 'Canals', 'Fiesta', 'Big harbours', 'Bright lights']
// A square of 40: four corners and nine spaces a side. Every side holds two whole sets of three with something else between them, so a set never runs round a corner (the owner's rule).
// The first and last space on each side are never for sale, so every city has room for its buildings beside it.
export const BOARD = [
  { k: 'payday', n: 'Payday' },
  { k: 'news', n: 'Late news' },
  lot('Winnipeg', 0, 800, [50, 350, 1100, 2700, 4400], 700),
  lot('Oslo', 0, 800, [50, 350, 1100, 2700, 4400], 700),
  lot('Reykjavik', 0, 1000, [80, 450, 1350, 3300, 5300], 700),
  { k: 'hub', n: 'Night Train', p: 2400 },
  lot('La Paz', 1, 1100, [80, 450, 1300, 3000, 4900], 800),
  lot('Cusco', 1, 1100, [80, 450, 1300, 3000, 4900], 800),
  lot('Kathmandu', 1, 1300, [100, 520, 1500, 3400, 5500], 800),
  { k: 'mail', n: 'Postcard' },
  { k: 'customs', n: 'Customs' },
  { k: 'news', n: 'Late news' },
  lot('Marrakech', 2, 1500, [130, 700, 2000, 4500, 7000], 1000),
  lot('Mumbai', 2, 1500, [130, 700, 2000, 4500, 7000], 1000),
  lot('Istanbul', 2, 1700, [150, 800, 2250, 5000, 7800], 1000),
  { k: 'svc', n: 'Duty Free', p: 2000 },
  lot('Cairo', 3, 2000, [170, 950, 2700, 5900, 9000], 1200),
  lot('Athens', 3, 2000, [170, 950, 2700, 5900, 9000], 1200),
  lot('Rome', 3, 2300, [200, 1050, 3000, 6600, 10000], 1200),
  { k: 'mail', n: 'Postcard' },
  { k: 'layover', n: 'Layover' },
  { k: 'news', n: 'Late news' },
  lot('Venice', 4, 2500, [230, 1200, 3500, 7500, 11000], 1300),
  lot('Bangkok', 4, 2500, [230, 1200, 3500, 7500, 11000], 1300),
  lot('Amsterdam', 4, 2800, [250, 1350, 3900, 8200, 12000], 1300),
  { k: 'hub', n: 'Red-eye', p: 2400 },
  lot('Lisbon', 5, 3000, [280, 1500, 4400, 9000, 13000], 1500),
  lot('Havana', 5, 3000, [280, 1500, 4400, 9000, 13000], 1500),
  lot('Rio', 5, 3300, [300, 1700, 4900, 9800, 14000], 1500),
  { k: 'mail', n: 'Postcard' },
  { k: 'search', n: 'Random search' },
  { k: 'news', n: 'Late news' },
  lot('Cape Town', 6, 3600, [330, 1900, 5500, 10500, 15000], 1600),
  lot('Sydney', 6, 3600, [330, 1900, 5500, 10500, 15000], 1600),
  lot('Hong Kong', 6, 4000, [370, 2150, 6200, 12000, 17000], 1600),
  { k: 'hub', n: 'Last Ferry', p: 2400 },
  lot('Paris', 7, 4500, [450, 2500, 7200, 13300, 19000], 1800),
  lot('New York', 7, 4500, [450, 2500, 7200, 13300, 19000], 1800),
  lot('Tokyo', 7, 5500, [600, 3000, 8600, 16000, 22500], 1800),
  { k: 'tax', n: 'Property tax' }
]
export const N = BOARD.length, at = n => BOARD.findIndex(b => b.n === n), CUSTOMS = at('Customs'), LAYOVER = at('Layover')
export const owns = BOARD.map((b, i) => (b.p ? i : -1)).filter(i => i >= 0)
const members = GROUPS.map((_, g) => BOARD.map((b, i) => (b.g === g ? i : -1)).filter(i => i >= 0))
export const HUBS = BOARD.map((b, i) => (b.k === 'hub' ? i : -1)).filter(i => i >= 0)
export const DUTY = at('Duty Free'), HUB_RENT = [0, 350, 1000, 2700], DUTY_RENT = 100 // Duty Free charges this much for every dot on the dice
export const family = i => BOARD[i].k === 'lot' ? members[BOARD[i].g] : BOARD[i].k === 'hub' ? HUBS : [DUTY]

export const MAIL = [
  { x: 'Somebody in Lisbon finally pays you back.', cash: 1300 },
  { x: 'Your old arcade cabinet sells for silly money.', cash: 800 },
  { x: 'A film crew wants your rooftop for one night.', cash: 1200 },
  { x: 'You clean out the fountain at the mall. It\u2019s your mall, so it\u2019s fine.', cash: 600 },
  { x: 'Your synth record charts in exactly one country.', cash: 900 },
  { x: 'You sell the jet ski. Good riddance.', cash: 700 },
  { x: 'Your aunt tucks some cash in with the holiday photos.', cash: 500 },
  { x: 'The lobby floods. The nice lobby.', cash: -1500 },
  { x: 'All the neon needs new tubes. All of it.', cash: -1200 },
  { x: 'You fed the meter. In the wrong city.', cash: -500 },
  { x: 'The power bill arrives in a box.', cash: -800 },
  { x: 'Your karaoke night goes viral. Everyone pays you $250K.', each: 250 },
  { x: 'You grab the bill without looking. Pay everyone $200K.', each: -200 },
  { x: 'Every sign gets repainted. $300K for each level you\u2019ve built.', fix: 300 },
  { x: 'The elevators all want checking. $200K for each level you\u2019ve built.', fix: 200 },
  { x: 'You left your charger at the next stop. Go to the next train, plane or ferry.', hub: 1 },
  { x: 'You slept through your stop. Go back four spaces.', back: 4 },
  { x: 'The boss signs off early. Go to Payday.', to: 0 },
  { x: 'There is a live lobster in your carry-on. Straight to customs.', tow: 1 },
  { x: 'You know somebody at the front of the customs line. Keep this for later.', pass: 1 },
  { x: 'A friend swears Tokyo is better at night. Go and see.', to: at('Tokyo') },
  { x: 'Your cover band is booked in Rio. Go there.', to: at('Rio') },
  { x: 'Cheap seats to Cairo, leaving right now. Go there.', to: at('Cairo') },
  { x: 'Flight cancelled. Enjoy the layover.', to: LAYOVER }
]

// Late news changes the city for everybody. Most of it lands on whoever is doing best: full sets, tall buildings, big money. That is what keeps a game open (the owner asked, version 14).
// x: what it says. {g} the set, {c} the city, {p} the player.
export const NEWS = [
  { k: 'dark', x: 'The power is out all over {g}. No rent there for two rounds.' },
  { k: 'dark', x: 'A film crew has closed every street in {g}. No rent there for two rounds.' },
  { k: 'storm', x: 'A storm tears through {g}. Every building there loses a level.' },
  { k: 'storm', x: 'The builders in {g} used the cheap concrete. Every building there loses a level.' },
  { k: 'strike', x: 'Tenants are on strike. {p} can\u2019t collect rent for a whole round.' },
  { k: 'strike', x: '{p} is all over the papers. No rent for {p} for a whole round.' },
  { k: 'party', x: 'Everybody wants to go to {g}. Rent there is doubled for two rounds.' },
  { k: 'party', x: 'The song of the summer is about {g}. Rent there is doubled for two rounds.' },
  { k: 'check', x: 'Building inspectors, everywhere, all at once. $250K for every level you\u2019ve built.' },
  { k: 'grant', x: 'The bank bets on the underdog. {p} gets $3M.' },
  { k: 'grant', x: 'A rich stranger likes {p}\u2019s style. {p} gets $3M.' },
  { k: 'cheap', x: 'Cranes are going cheap. Building costs half for two rounds.' }
]
export const LEVY = 250, GRANT = 3000

export const ROUNDS = [15, 25, 40, 0], CASH = [15000, 20000, 30000]
// Rent has to be asked for. A visitor can't end their turn for this long after landing, so a landlord always has a fair chance.
export const GRACE = 2800 // how long a landlord always gets to notice, before the visitor may move on
export const TIMES = [0, 30, 60, 120] // seconds for a whole turn
export const defaults = () => ({ rounds: 0, /* to the end, unless the host changes it (the owner asked) */ auction: true, pot: false, timer: 0, day: false, /* all day: it waits for everybody, however long they take */ ask: true, cash: START_CASH })

function rnd(S) { // mulberry32, kept in the state so a saved game carries on the same way
  let t = (S.rng = (S.rng + 0x6d2b79f5) | 0)
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const die = S => 1 + Math.floor(rnd(S) * 6)
const shuffled = (S, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }

export function create(seed) {
  return { v: PROTO, phase: 'lobby', rng: seed | 0, opts: defaults(), players: [], host: null, turn: 0, step: 'roll', dice: null, dbl: 0, lots: {}, deck: [], auction: null, dues: [], claims: [], free: 0, trades: [], tid: 1, round: 1, pot: 0, news: [], paper: [], seq: 0, ev: [], evMs: 0, actAt: 0, log: [], bt: {} }
}
export const P = (S, id) => S.players.find(p => p.id === id)
export const cur = S => S.players[S.turn]
export const alive = S => S.players.filter(p => !p.out)
export const lotsOf = (S, id) => owns.filter(i => S.lots[i] && S.lots[i].o === id)
export const hasSet = (S, id, i) => family(i).every(j => S.lots[j] && S.lots[j].o === id)
export const countIn = (S, id, i) => family(i).filter(j => S.lots[j] && S.lots[j].o === id).length
export const mortValue = i => BOARD[i].p / 2
export const clearCost = i => Math.ceil(BOARD[i].p * .055) * 10
export const sellValue = i => BOARD[i].b / 2

// In a last-one-standing game rents climb after round 15 and paydays stop after round 30, so it always gets there.
export const climb = S => S.opts && !S.opts.rounds && S.round > 15 ? 1 + .5 * Math.ceil((S.round - 15) / 5) : 1
export const payday = S => !S.opts.rounds && S.round > 30 ? 0 : PAYDAY
export const newsOn = (S, i) => { const o = S.lots[i] && S.lots[i].o; return (S.news || []).filter(n => n.k === 'strike' ? n.who === o : n.g !== undefined && BOARD[i].g === n.g) } // what's in the news about a city right now
const swing = (S, i) => newsOn(S, i).reduce((m, n) => n.k === 'party' ? m * 2 : 0, 1)
export const rent = (S, i, sum) => Math.round(baseRent(S, i, sum) * climb(S) * swing(S, i) / 10) * 10
export const buildCost = (S, i) => (S.news || []).some(n => n.k === 'cheap') ? Math.round(BOARD[i].b / 20) * 10 : BOARD[i].b
function baseRent(S, i, sum) {
  const L = S.lots[i], b = BOARD[i]
  if (!L || L.m) return 0
  if (b.k === 'lot') return L.l ? b.r[L.l] : b.r[0] * (hasSet(S, L.o, i) ? 2 : 1)
  if (b.k === 'hub') return HUB_RENT[countIn(S, L.o, i)]
  return (sum || 7) * DUTY_RENT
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
const kin = (S, id, i) => family(i).filter(j => S.lots[j] && S.lots[j].o === id) // your own cities in this set
const built = (S, i) => kin(S, S.lots[i].o, i).some(j => S.lots[j].l)
// You can only build once you own the whole set, one step at a time all round it, and not while one of the three is mortgaged.
export const canBuild = (S, id, i) => {
  const L = S.lots[i]; return !!L && BOARD[i].k === 'lot' && L.o === id && !L.m && L.l < TOP && hasSet(S, id, i) && family(i).every(j => !S.lots[j].m && S.lots[j].l >= L.l)
}
export const canSell = (S, id, i) => { const L = S.lots[i]; return !!L && L.o === id && L.l > 0 && kin(S, id, i).every(j => S.lots[j].l <= L.l) }
export const canMort = (S, id, i) => { const L = S.lots[i]; return !!L && L.o === id && !L.m && !built(S, i) }
export const canTrade = (S, id, i) => { const L = S.lots[i]; return !!L && L.o === id && !built(S, i) }
// who the table is waiting for
export const waiting = S => S.phase !== 'play' ? null : S.auction ? null : S.dues.length ? S.dues[0].who : cur(S).id
const myTurn = (S, id) => cur(S).id === id && !S.auction && !S.dues.length

// how long the phones take to show each thing, so nobody's computer player runs ahead of the picture
const MS = { roll: 1650, card: 2700, pay: 650, buy: 900, tow: 2000, sold: 1300, out: 1700, climb: 1900, turn: 450, build: 450, deal: 800, news: 3600, slip: 1000, claim: 0, set: 1300 }
function ev(S, t, o) { S.ev.push({ t, ...o }); S.evMs += (MS[t] || 0) + (t === 'move' ? o.jump ? 1700 : Math.min(12, Math.abs(o.n)) * 128 + 420 : 0) }
function say(S, x, who) { S.log.push({ x, who }); if (S.log.length > 60) S.log.shift() }
const $ = money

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
const dutyFee = (S, p) => { const L = S.lots[DUTY]; owe(S, p.id, L && !L.m && L.o !== p.id ? L.o : null, FEE, 'the customs fee') }

function tow(S, p) {
  ev(S, 'tow', { who: p.id, from: p.pos }); p.pos = CUSTOMS; p.held = 1; S.dbl = 0; S.step = 'manage'
  say(S, `${p.name} gets held at customs`, p.id)
}
export const behind = (S, p) => S.round > 1 && alive(S).length > 1 && alive(S).every(q => q === p || worth(S, q.id) > worth(S, p.id)) // whoever is worth the least gets a double payday
function advance(S, p, n, jump) {
  const from = p.pos, to = ((from + n) % N + N) % N
  p.pos = to
  ev(S, 'move', { who: p.id, from, to, n, jump })
  if (n > 0 && from + n >= N && payday(S)) { const m = PAYDAY * (behind(S, p) ? 2 : 1); give(S, p.id, m, 'payday'); say(S, `${p.name} collects ${$(m)} on payday${m > PAYDAY ? ', double for being last' : ''}`, p.id) }
  land(S, p)
}
const goTo = (S, p, to) => advance(S, p, (to - p.pos + N) % N || N, true)
function land(S, p) {
  const i = p.pos, b = BOARD[i]
  if (b.p) {
    const L = S.lots[i]
    if (!L) { S.step = 'buy'; return }
    if (L.o !== p.id && !L.m) {
      const n = rent(S, i, S.dice[0] + S.dice[1]), o = P(S, L.o); if (!S.opts.ask || S.opts.day) return owe(S, p.id, L.o, n, `rent in ${b.n}`)
      S.claims.push({ id: S.tid++, who: p.id, to: L.o, i, n, wait: 500 + Math.floor(rnd(S) * 1800), miss: rnd(S) < (n >= 5000 ? .07 : n >= 1500 ? .14 : .24) }); ev(S, 'claim', { who: p.id, to: o.id, i, n }); say(S, `${p.name} lands on ${o.name}\u2019s ${b.n}`, p.id)
    }
  } else if (b.k === 'tax') owe(S, p.id, null, taxFor(S, p.id), 'property tax')
  else if (b.k === 'search') tow(S, p)
  else if (b.k === 'layover') { if (S.opts.pot && S.pot) { const n = S.pot; S.pot = 0; give(S, p.id, n, 'the pot'); say(S, `${p.name} picks up the pot, ${$(n)}`, p.id) } }
  else if (b.k === 'mail') mail(S, p)
  else if (b.k === 'news') news(S, p)
}
export function taxFor(S, id) { let n = 0; for (const i of lotsOf(S, id)) n += 250 + S.lots[i].l * 250; return Math.max(600, n) }
function mail(S, p) {
  if (!S.deck.length) S.deck = shuffled(S, MAIL.map((_, i) => i)).filter(i => !(MAIL[i].pass && S.players.some(q => q.passes)))
  const c = MAIL[S.deck.pop()]
  ev(S, 'card', { who: p.id, x: c.x, cash: c.cash })
  say(S, `${p.name} gets a postcard: ${c.x}`, p.id)
  if (c.cash > 0) give(S, p.id, c.cash, 'a postcard')
  else if (c.cash < 0) owe(S, p.id, null, -c.cash, 'a postcard')
  else if (c.each) for (const q of alive(S)) { if (q !== p) c.each > 0 ? owe(S, q.id, p.id, c.each, 'karaoke night') : owe(S, p.id, q.id, -c.each, 'the bill') }
  else if (c.fix) { let n = 0; for (const i of lotsOf(S, p.id)) n += S.lots[i].l; owe(S, p.id, null, n * c.fix, 'repairs') }
  else if (c.hub) { let n = 1; while (BOARD[(p.pos + n) % N].k !== 'hub') n++; advance(S, p, n, true) }
  else if (c.back) advance(S, p, -c.back)
  else if (c.to !== undefined) goTo(S, p, c.to)
  else if (c.tow) tow(S, p)
  else if (c.pass) p.passes++
}
function news(S, p) {
  const by = alive(S).map(q => [worth(S, q.id), q]).sort((a, b) => b[0] - a[0]), top = by[0][1], last = by[by.length - 1][1], roll = L => L[Math.floor(rnd(S) * L.length)], cities = GROUPS.map((_, g) => members[g])
  const levels = g => cities[g].reduce((n, i) => n + (S.lots[i] ? S.lots[i].l : 0), 0), whole = g => { const L = S.lots[cities[g][0]]; return L && hasSet(S, L.o, cities[g][0]) ? L.o : null }, busy = g => S.news.some(n => n.g === g), all = GROUPS.map((_, g) => g)
  for (let t = 0; t < NEWS.length * 2; t++) {
    if (!S.paper.length) S.paper = shuffled(S, NEWS.map((_, i) => i)); const c = NEWS[S.paper.pop()], o = { k: c.k }
    if (c.k === 'dark') { const L = all.filter(g => whole(g) && !busy(g)); if (!L.length) continue; o.g = L.sort((a, b) => rent(S, cities[b][2]) - rent(S, cities[a][2]))[rnd(S) < .6 ? 0 : Math.floor(rnd(S) * L.length)]; o.till = S.round + 2 }
    else if (c.k === 'storm') { const L = all.filter(g => levels(g)); if (!L.length) continue; o.g = L.sort((a, b) => levels(b) * BOARD[cities[b][0]].b - levels(a) * BOARD[cities[a][0]].b)[rnd(S) < .6 ? 0 : Math.floor(rnd(S) * L.length)]; for (const i of cities[o.g]) if (S.lots[i].l) S.lots[i].l-- }
    else if (c.k === 'strike') { if (!lotsOf(S, top.id).length || S.news.some(n => n.who === top.id) || S.round < 3) continue; o.who = top.id; o.till = S.round + 1 }
    else if (c.k === 'party') { const L = all.filter(g => !busy(g) && cities[g].some(i => S.lots[i] && !S.lots[i].m && S.lots[i].o !== top.id)); if (!L.length) continue; o.g = roll(L); o.till = S.round + 2 }
    else if (c.k === 'check') { if (!all.some(levels)) continue; for (const q of alive(S)) owe(S, q.id, null, lotsOf(S, q.id).reduce((n, i) => n + S.lots[i].l, 0) * LEVY, 'the inspectors') }
    else if (c.k === 'grant') { if (S.round < 3) continue; o.who = last.id }
    else { if (S.news.some(n => n.k === 'cheap')) continue; o.till = S.round + 2 }
    const x = c.x.replace('{g}', GROUPS[o.g]).replace(/\{p\}/g, o.who ? P(S, o.who).name : ''); if (o.till) S.news.push(o)
    ev(S, 'news', { ...o, x, by: p.id }); say(S, `Late news: ${x}`, p.id); if (c.k === 'grant') give(S, last.id, GRANT, 'being the underdog'); return
  }
}
function lapse(S) { // the turn is passing: whatever wasn't collected is lost
  for (const c of S.claims) { const p = P(S, c.who), o = P(S, c.to); if (p.out || o.out) continue; ev(S, 'slip', { who: p.id, to: o.id, i: c.i, n: c.n }); say(S, `${p.name} slips out of ${BOARD[c.i].n}. ${o.name} misses ${$(c.n)}`, p.id) } S.claims = []
}
function nextTurn(S) {
  if (checkOver(S)) return
  lapse(S)
  S.dbl = 0; S.dice = null; S.step = 'roll'
  let k = S.turn
  do { k++; if (k >= S.players.length) { k = 0; S.round++ } } while (S.players[k].out)
  if (k <= S.turn && climb(S) > 1 && S.round % 5 === 1) { say(S, `Everyone\u2019s rents are now \u00d7${climb(S)}`); ev(S, 'climb', { n: Math.round((climb(S) - 1) * 100), stop: S.round === 31 }) }
  if (S.opts.rounds && S.round > S.opts.rounds) { S.round = S.opts.rounds; return finish(S) }
  S.turn = k; S.news = S.news.filter(n => S.round <= n.till)
  ev(S, 'turn', { who: S.players[k].id })
}
function checkOver(S) { if (S.phase === 'play' && alive(S).length < 2) { finish(S); return true } return S.phase === 'over' }
function finish(S) {
  S.phase = 'over'; S.auction = null; S.dues = []; S.claims = []; S.trades = []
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
  S.trades = S.trades.filter(t => t.from !== p.id && t.to !== p.id); S.claims = S.claims.filter(c => c.who !== p.id && c.to !== p.id)
  ev(S, 'out', { who: p.id, to: c ? c.id : undefined }); say(S, c ? `${p.name} is out. ${c.name} takes everything` : `${p.name} is out`, p.id)
  if (checkOver(S)) return
  if (c && !c.out) gotSet(S, c.id, lots)
  settle(S)
  if (cur(S) === p) nextTurn(S)
}
// The last city of a set just changed hands. Building starts here, so everybody stops for a moment to see it.
function gotSet(S, id, lots) {
  for (const g of new Set(lots.filter(i => BOARD[i].k === 'lot' && hasSet(S, id, i)).map(i => BOARD[i].g))) { const f = owns.filter(j => BOARD[j].g === g && BOARD[j].k === 'lot'); ev(S, 'set', { who: id, g, m: f.some(j => S.lots[j].m) }); say(S, `${P(S, id).name} has all of ${GROUPS[g]}`, id) }
}
function sellLot(S, i, id, n) {
  const p = P(S, id); p.cash -= n; S.lots[i] = { o: id, l: 0, m: false }
  ev(S, 'buy', { who: id, i, n }); say(S, `${p.name} buys ${BOARD[i].n} for ${$(n)}`, id); gotSet(S, id, [i])
}
function afterMove(S, now) { settle(S); if (S.claims.length) { S.free = now + S.evMs + GRACE; for (const c of S.claims) c.due ??= now + S.evMs + c.wait } }
function hammer(S) {
  const a = S.auction; S.auction = null
  if (a.by) { ev(S, 'sold', { who: a.by, i: a.i, n: a.bid }); sellLot(S, a.i, a.by, a.bid) }
  else { ev(S, 'sold', { i: a.i }); say(S, `Nobody bids on ${BOARD[a.i].n}`) }
  rest(S)
}
const clean = s => String(s || '').replace(/[\u0000-\u001f<>&"'`\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim()
export { clean as cleanName }
const whole = n => Number.isInteger(n) && n >= 0 && n < 1e7
function side(S, id, s) {
  if (!s || !whole(s.cash) || !Array.isArray(s.lots) || s.lots.length > 30 || new Set(s.lots).size !== s.lots.length || !whole(s.pass || 0)) return 'That trade doesn\u2019t add up.'
  const p = P(S, id)
  if (s.cash > p.cash) return `${p.name} doesn\u2019t have that much cash.`
  if ((s.pass || 0) > p.passes) return `${p.name} has no customs pass.`
  if (!s.lots.every(i => canTrade(S, id, i))) return 'One of those can\u2019t be traded right now.'
}
export function tradeProblem(S, t) {
  const a = P(S, t.from), b = P(S, t.to)
  if (!a || !b || a === b || a.out || b.out) return 'That player isn\u2019t in the game.'
  const e = side(S, t.from, t.give) || side(S, t.to, t.get); if (e) return e
  if (!t.give.cash && !t.get.cash && !t.give.lots.length && !t.get.lots.length && !t.give.pass && !t.get.pass) return 'Put something in the trade first.'
}

export const BOTS = ['Marge', 'Doug', 'Pearl', 'Vern', 'Lois', 'Stan']
export function addPlayer(S, id, name, bot, want) {
  if (S.phase !== 'lobby') return 'The game has already started.'
  if (S.players.length >= MAXP) return 'This game is full.'
  let n = clean(name) || 'Player', k = 2
  const taken = x => S.players.some(p => p.name.toLowerCase() === x.toLowerCase())
  const base = n; while (taken(n)) n = base.slice(0, 10) + ' ' + k++
  const pick = (k, n, w) => { const used = S.players.map(p => p[k]); if (Number.isInteger(w) && w >= 0 && w < n && !used.includes(w)) return w; let c = 0; while (used.includes(c)) c++; return c }
  const c = pick('c', 6, want && want.c), tk = pick('tk', TOKENS, want && want.tk)
  S.players.push({ id, name: n, c, tk, bot: !!bot, cash: 0, pos: 0, held: 0, passes: 0, out: false, away: 0 })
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
    if (T === 'token' && whole(a.tk) && a.tk < TOKENS && !S.players.some(q => q.tk === a.tk)) { go(); p.tk = a.tk; return }
    if (T === 'name' && clean(a.name)) { const n = clean(a.name); if (S.players.some(q => q !== p && q.name.toLowerCase() === n.toLowerCase())) return 'Somebody already has that name.'; go(); p.name = n; return }
    if (!boss) return 'Only the person who set up the game can do that.'
    if (T === 'opts') {
      const o = a.o || {}; go()
      if (ROUNDS.includes(o.rounds)) S.opts.rounds = o.rounds
      if (CASH.includes(o.cash)) S.opts.cash = o.cash
      if (TIMES.includes(o.timer)) { S.opts.timer = o.timer; if (o.timer) S.opts.day = false }
      if (typeof o.day === 'boolean') { S.opts.day = o.day; if (o.day) S.opts.timer = 0 }
      for (const k of ['auction', 'pot', 'ask']) if (typeof o[k] === 'boolean') S.opts[k] = o[k]
      return
    }
    if (T === 'bot') { if (S.players.length >= MAXP) return 'Six players is the most.'; go(); const free = BOTS.filter(n => !S.players.some(q => q.name === n)); let k = 1; while (P(S, 'b' + k)) k++; return addPlayer(S, 'b' + k, free[0], true) }
    if (T === 'kick') { if (a.id === id || !P(S, a.id)) return 'Nobody to remove.'; go(); S.players = S.players.filter(q => q.id !== a.id); return }
    if (T === 'start') {
      if (S.players.length < 2) return 'You need at least two players.'
      go(); S.phase = 'play'; S.players = shuffled(S, S.players); S.players.forEach(q => { Object.assign(q, { cash: S.opts.cash, pos: 0, held: 0, passes: 0, out: false }); delete q.rank; delete q.worth })
      Object.assign(S, { turn: 0, step: 'roll', dice: null, dbl: 0, lots: {}, deck: [], auction: null, dues: [], claims: [], free: 0, trades: [], round: 1, pot: 0, news: [], paper: [], log: [], bt: {} })
      ev(S, 'turn', { who: S.players[0].id }); say(S, `${S.players[0].name} goes first`); return
    }
    return 'Not now.'
  }
  if (S.phase === 'over') {
    if (T === 'again') { if (id !== S.host) return 'Only the person who set up the game can do that.'; go(); S.phase = 'lobby'; S.players.forEach(q => { q.out = false; q.cash = 0; q.pos = 0; delete q.rank }); return }
    return 'The game is over.'
  }
  if (p.out) return 'You\u2019re out of this one.'

  if (T === 'collect') { // the landlord speaks up
    const c = S.claims.find(c => c.to === id && (a.id === undefined || c.id === a.id)); if (!c) return 'Too late. They\u2019ve gone.'; if (S.auction) return 'Wait for the auction to finish.'
    go(); S.claims = S.claims.filter(q => q !== c); owe(S, c.who, id, c.n, `rent in ${BOARD[c.i].n}`); settle(S); return
  }
  if (S.auction) {
    const x = S.auction
    if (T === 'bid') {
      if (x.no.includes(id)) return 'You\u2019ve dropped out of this one.'
      if (x.by === id) return 'You already have the high bid.'
      if (!whole(a.n) || a.n < x.bid + 50 || a.n < 100) return 'Somebody just went higher.'
      if (a.n > p.cash) return 'You don\u2019t have that much cash.'
      go(); x.bid = a.n; x.by = id; x.ends = Math.max(x.ends, now + 7000); ev(S, 'bid', { who: id, n: a.n })
      if (alive(S).every(q => q.id === id || x.no.includes(q.id) || q.cash < x.bid + 50)) hammer(S)
      return
    }
    if (T === 'nobid') {
      if (x.no.includes(id) || x.by === id) return 'Not now.'
      go(); x.no.push(id)
      if (alive(S).every(q => x.no.includes(q.id) || q.id === x.by || q.cash < x.bid + 50)) hammer(S)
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
    ev(S, 'deal', { who: id, to: f.id, a: t.give, b: t.get }); say(S, `${f.name} and ${p.name} make a trade`, f.id); gotSet(S, p.id, t.give.lots); gotSet(S, f.id, t.get.lots)
    S.trades = S.trades.filter(q => !tradeProblem(S, q)); S.claims = S.claims.filter(c => S.lots[c.i] && S.lots[c.i].o === c.to)
    return
  }

  const due = S.dues[0], short = due && due.who === id
  if (T === 'build' || T === 'sell' || T === 'mort' || T === 'clear') {
    if (!short && !myTurn(S, id)) return 'You can do that on your turn.'
    const i = a.i, L = S.lots[i]; if (!L || L.o !== id) return 'That isn\u2019t your city.'
    if (T === 'build') { if (short) return 'Pay what you owe first.'; if (BOARD[i].k === 'lot' && !hasSet(S, id, i)) return 'You need the whole set to build there.'; if (!canBuild(S, id, i)) return 'You can\u2019t build there yet.'; const n = buildCost(S, i); if (p.cash < n) return 'You can\u2019t afford that yet.'; go(); p.cash -= n; L.l++; ev(S, 'build', { who: id, i, l: L.l }); say(S, `${p.name} builds a ${LEVELS[L.l].toLowerCase()} in ${BOARD[i].n}`, id); return }
    if (T === 'sell') { if (!canSell(S, id, i)) return 'Sell from the tallest city in the set first.'; go(); p.cash += sellValue(i); L.l--; ev(S, 'build', { who: id, i, l: L.l }); return }
    if (T === 'mort') { if (!canMort(S, id, i)) return 'Sell the buildings in this set first.'; go(); L.m = true; p.cash += mortValue(i); ev(S, 'mort', { who: id, i }); return }
    if (!L.m) return 'That one isn\u2019t mortgaged.'; if (p.cash < clearCost(i)) return 'You can\u2019t afford that yet.'; if (short) return 'Pay what you owe first.'
    go(); L.m = false; p.cash -= clearCost(i); ev(S, 'mort', { who: id, i }); return
  }
  if (T === 'settle') { if (!short) return 'You don\u2019t owe anything.'; if (p.cash < due.n) return `You\u2019re still ${$(due.n - p.cash)} short.`; go(); settle(S); return }
  if (T === 'fold') { go(); fold(S, p, short ? due.to : null); return }

  if (!myTurn(S, id)) return 'It isn\u2019t your turn.'
  if (T === 'fee' || T === 'pass') {
    if (!p.held || S.step !== 'roll') return 'You\u2019re not at customs.'
    if (T === 'pass') { if (!p.passes) return 'You don\u2019t have a pass.'; go(); p.passes--; p.held = 0; say(S, `${p.name} makes a call and walks through customs`, id); return }
    if (p.cash < FEE) return 'You can\u2019t afford the fee. Try rolling a double.'
    go(); p.held = 0; dutyFee(S, p); settle(S); return
  }
  if (T === 'roll') {
    if (S.step !== 'roll') return 'You\u2019ve already rolled.'
    if (S.claims.length && now < S.free) return 'Not so fast. Give them a second to notice.' // after a double too: rolling again is slipping by
    go(); lapse(S); const d = S.dice = [die(S), die(S)], two = d[0] === d[1]
    ev(S, 'roll', { who: id, d })
    if (p.held) {
      S.step = 'manage'
      if (two) { p.held = 0; S.dbl = 0; say(S, `${p.name} rolls a double and gets through customs`, id) }
      else if (p.held >= 3) { p.held = 0; dutyFee(S, p) }
      else { p.held++; say(S, `${p.name} stays at customs`, id); return }
      advance(S, p, d[0] + d[1]); afterMove(S, now); return
    }
    if (!two) S.dbl = 0 // a plain roll ends the run of doubles, so nothing later in the turn can hand the dice back
    else if (++S.dbl >= 3) { say(S, `Three doubles in a row looks suspicious`, id); tow(S, p); return }
    S.step = two ? 'roll' : 'manage'
    advance(S, p, d[0] + d[1]); afterMove(S, now); return
  }
  if (T === 'buy' || T === 'skip') {
    const i = p.pos; if (S.step !== 'buy') return 'Nothing to buy here.'
    if (T === 'buy') { if (p.cash < BOARD[i].p) return 'You can\u2019t afford that yet.'; go(); sellLot(S, i, id, BOARD[i].p); rest(S) }
    else { go(); rest(S); if (S.opts.auction && !S.opts.day) { S.trades = []; ev(S, 'auction', { i }); S.auction = { i, bid: 0, by: null, no: [], ends: now + 14000 } } }
    return
  }
  if (T === 'end') {
    if (S.step !== 'manage') return S.step === 'roll' ? 'Roll first.' : 'Buy it or pass first.'
    if (S.claims.length && now < S.free) return 'Not so fast. Give them a second to notice.'
    go(); nextTurn(S); return
  }
  return 'Not now.'
}
const rest = S => { S.step = S.dbl > 0 && !cur(S).held ? 'roll' : 'manage' }
export const again = S => S.dbl > 0 && !cur(S).held
export function tick(S, now) { if (S.phase === 'play' && S.auction && now >= S.auction.ends) { S.ev = []; S.evMs = 0; S.seq++; S.actAt = now; hammer(S); return true } return false }

// ---- computer players ("the house" also uses this when somebody's phone drops) ----
const bonus = (S, id, i) => { const c = countIn(S, id, i), f = family(i), sum = f.reduce((n, j) => n + BOARD[j].p, 0); return f.length < 2 ? 0 : c === f.length ? sum * (BOARD[i].k === 'lot' ? .9 : .5) : c === f.length - 1 && f.length > 2 ? sum * .15 : 0 }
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
  const cash = mine.cash - theirs.cash + (mine.pass - theirs.pass) * 500
  return hold(c, id) - a0 + cash - .22 * Math.max(0, hold(c, o) - b0 - cash)
}
function threat(S, id) { let m = 0; for (const i of owns) { const L = S.lots[i]; if (L && L.o !== id) m = Math.max(m, rent(S, i)) } return m }
const wantUpTo = (S, id, i) => {
  const f = family(i), mine = countIn(S, id, i), rival = Math.max(0, ...S.players.filter(q => q.id !== id && !q.out).map(q => countIn(S, q.id, i)))
  return BOARD[i].p * (1 + (f.length < 2 ? 0 : (mine === f.length - 1 ? .9 : mine ? .25 : 0) + (rival === f.length - 1 ? .45 : 0)))
}
export function lateMove(S, id) { // the clock ran out: pay what's owed, otherwise roll if it hasn't been done, buy nothing, and end
  return S.dues.length ? houseMove(S, id, true) : cur(S).id !== id ? null : { t: S.step === 'buy' ? 'skip' : S.step === 'roll' ? 'roll' : 'end' }
}
export function houseMove(S, id, soft) { // soft: only standing in for a person, so no trades and no building sprees
  const p = P(S, id), cash = p.cash, safe = Math.min(6500, 1100 + threat(S, id) * .35)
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
    const late = threat(S, id) > 4000
    if (!late && p.held < 3) { if (p.passes) return { t: 'pass' }; if (cash > FEE + safe) return { t: 'fee' } }
    return { t: 'roll' }
  }
  if (S.step === 'roll') return { t: 'roll' }
  const mine = lotsOf(S, id)
  const m = mine.filter(i => S.lots[i].m && cash - clearCost(i) > safe + 1300).sort((a, b) => countIn(S, id, b) - countIn(S, id, a) || BOARD[b].p - BOARD[a].p)[0]
  if (m !== undefined) return { t: 'clear', i: m }
  const b = mine.filter(i => canBuild(S, id, i) && cash - buildCost(S, i) > safe + (soft ? 2700 : 0)).sort((x, y) => S.lots[x].l - S.lots[y].l || BOARD[y].p - BOARD[x].p)[0]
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
      const c = Math.round(BOARD[i].p * k / 100) * 100
      const t = { from: id, to: o.id, give: { cash: Math.max(0, c), lots: j === null ? [] : [j], pass: 0 }, get: { cash: Math.max(0, -c), lots: [i], pass: 0 } }
      if (p.cash - t.give.cash < 800 || tradeProblem(S, t)) continue
      const g = gain(S, t, id), h = gain(S, t, o.id)
      if (g > 330 && h > 200 && Math.min(g, h * 1.5) > top) { top = Math.min(g, h * 1.5); best = t }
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
      const max = Math.min(wantUpTo(S, p.id, x.i) * (.8 + ((S.seq * 7 + p.c * 13 + x.i) % 10) / 25), p.cash - Math.min(2000, 500 + threat(S, p.id) * .2))
      const step = x.bid < 800 ? 100 : x.bid < 2600 ? 200 : 300
      if (x.bid + step <= max && x.bid + step >= 100) return [p.id, { t: 'bid', n: x.bid + step }, 900 + ((S.seq * 37) % 900)]
      return [p.id, { t: 'nobid' }, 500]
    }
    return null
  }
  for (const t of S.trades) { const p = P(S, t.to); if (p.bot) return [p.id, { t: gain(S, t, p.id) > 130 && p.cash + t.give.cash - t.get.cash > 500 && !tradeProblem(S, t) ? 'yes' : 'no', id: t.id }, 1600] }
  return null
}
// Rent that a computer player spots, or that the house collects for somebody whose phone has dropped
export const spotted = S => S.phase === 'play' && !S.auction ? S.claims.filter(c => { const o = P(S, c.to); return o.away && !o.bot || o.bot && !c.miss }).sort((a, b) => a.due - b.due)[0] || null : null
// What everybody is allowed to see
// A saved game from the board before this one (36 spaces, up to version 12) carries on: everything keeps its place, by name.
const OLD36 = () => { const L = BOARD.map((_, i) => i).filter(i => BOARD[i].k !== 'news'); return L.length === 36 ? L : null }
export function upgrade(S) {
  if (!S || S.v !== 3) return S; const to = OLD36(), T = i => to[i], side = s => ({ ...s, lots: s.lots.map(T) })
  return { ...S, v: PROTO, news: [], paper: [], lots: Object.fromEntries(Object.entries(S.lots).map(([i, L]) => [T(+i), L])), players: S.players.map(p => ({ ...p, pos: T(p.pos) })), claims: (S.claims || []).map(c => ({ ...c, i: T(c.i) })), auction: S.auction && { ...S.auction, i: T(S.auction.i) }, trades: (S.trades || []).map(t => ({ ...t, give: side(t.give), get: side(t.get) })), ev: [], evMs: 0 }
}
export function view(S) { const { rng, deck, bt, paper, ...o } = S; o.claims = S.claims.map(({ id, who, to, i, n }) => ({ id, who, to, i, n })); return o }
