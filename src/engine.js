// Nightopoly: the rules. No screen, no network. The same file runs on the phone that hosts a Wi-Fi game and on the server.
export const PROTO = 5 // goes up whenever the board or the rules change, so phones on different versions never share a game
// All money is in thousands: 20000 is $20M. Everything stays a multiple of 10, so it always prints cleanly.
export const START_CASH = 20000, PAYDAY = 2500, FEE = 500, MAXP = 6, TOP = 4, TOKENS = 16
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
export const DESK = 14000 // how long somebody who is out has to pick the headline

export const ROUNDS = [15, 25, 40, 0], CASH = [15000, 20000, 30000]
// Rent has to be asked for. A visitor can't end their turn for this long after landing, so a landlord always has a fair chance.
export const GRACE = 2800 // how long a landlord always gets to notice, before the visitor may move on
export const TIMES = [0, 30, 60, 120] // seconds for a whole turn
export const defaults = () => ({ rounds: 0, /* to the end, unless the host changes it (the owner asked) */ auction: true, pot: false, timer: 0, day: false, /* all day: it waits for everybody, however long they take */ ask: true, desk: true, /* whoever is out runs the news (the owner: "make it an option, some people don't like it"). Games from before version 22 don't say, and have it */ cash: START_CASH })

function rnd(S) { // mulberry32, kept in the state so a saved game carries on the same way
  let t = (S.rng = (S.rng + 0x6d2b79f5) | 0)
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const die = S => 1 + Math.floor(rnd(S) * 6)
const shuffled = (S, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }

// What the recap at the end is made of: every round's standings (`hist`), and a few running totals (`tally`)
const blank = () => ({ rent: {}, bill: null, slid: {}, held: {}, via: {}, deal: null, saved: {}, ed: {} })
const fresh = () => ({ turn: 0, step: 'roll', dice: null, dbl: 0, lots: {}, deck: [], auction: null, dues: [], claims: [], free: 0, trades: [], round: 1, pot: 0, news: [], paper: [], desk: null, ed: null, stays: [], hist: [], tally: blank(), log: [], bt: {} })
export const create = seed => ({ v: PROTO, phase: 'lobby', rng: seed | 0, opts: defaults(), players: [], host: null, tid: 1, seq: 0, ev: [], evMs: 0, actAt: 0, began: 0, ...fresh() })
export const P = (S, id) => S.players.find(p => p.id === id)
export const cur = S => S.players[S.turn]
export const alive = S => S.players.filter(p => !p.out)
export const lotsOf = (S, id) => owns.filter(i => S.lots[i] && S.lots[i].o === id)
export const hasSet = (S, id, i) => family(i).every(j => S.lots[j] && S.lots[j].o === id)
export const countIn = (S, id, i) => family(i).filter(j => S.lots[j] && S.lots[j].o === id).length
export const mortValue = i => BOARD[i].p / 2
export const clearCost = i => Math.ceil(BOARD[i].p * .055) * 10
export const sellValue = i => BOARD[i].b / 2

// In a last-one-standing game rents climb after round 15, and that is what ends it. Paydays only stop after round 60, for the rare game that won't end.
// Until version 16 they stopped after round 30. The owner's friends took it for a bug, and in simulations it made no difference: four players finish around round 33 either way.
export const LASTPAY = 60
export const climb = S => S.opts && !S.opts.rounds && S.round > 15 ? 1 + .5 * Math.ceil((S.round - 15) / 5) : 1
export const payday = S => !S.opts.rounds && S.round > LASTPAY ? 0 : PAYDAY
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
export const held = S => !!(S.desk && S.desk.by) // everybody is waiting for a headline
export const waiting = S => S.phase !== 'play' || S.auction || held(S) ? null : S.dues.length ? S.dues[0].who : cur(S).id
const myTurn = (S, id) => cur(S).id === id && !S.auction && !held(S) && !S.dues.length

// how long the phones take to show each thing, so nobody's computer player runs ahead of the picture
const MS = { roll: 1650, card: 2700, pay: 650, buy: 900, tow: 2000, sold: 1300, out: 1700, climb: 1900, turn: 450, build: 450, deal: 800, news: 3600, slip: 1000, claim: 0, set: 1300, stay: 1400, desk: 700 }
function ev(S, t, o) { S.ev.push({ t, ...o }); S.evMs += (MS[t] || 0) + (t === 'move' ? o.jump ? 1700 : Math.min(12, Math.abs(o.n)) * 128 + 420 : 0) }
function say(S, x, who) { S.log.push({ x, who }); if (S.log.length > 60) S.log.shift() }
const $ = money

function give(S, id, n, why) { const p = P(S, id); p.cash += n; ev(S, 'pay', { to: id, n, why }) }
const add = (o, k, n) => { o[k] = (o[k] || 0) + n }
const mark = S => { const h = S.hist; h.push([S.round, ...S.players.map(p => p.out ? 0 : worth(S, p.id))]); if (h.length > 160) S.hist = h.filter((_, i) => i % 2 === 0 || i === h.length - 1) }
function bill(S, who, to, i, n) { // somebody asked for rent, and it counts whether or not they can pay it
  const T = S.tally; add(T.rent, i, n); if (!T.bill || n > T.bill.n) T.bill = { who, to, i, n, r: S.round }; if (T.via[i] && T.via[i].who === to) T.via[i].n += n
}
const bank = (S, i) => { const T = S.tally, v = T.via[i]; delete T.via[i]; if (v && v.n > (T.deal ? T.deal.n : 0)) T.deal = { ...v, i } } // a city that once changed hands in a trade moves on: was that the trade of the game so far?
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
  add(S.tally.held, p.id, 1); ev(S, 'tow', { who: p.id, from: p.pos }); p.pos = CUSTOMS; p.held = 1; S.dbl = 0; S.step = 'manage'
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
      const n = rent(S, i, S.dice[0] + S.dice[1]), o = P(S, L.o); if (!n) return say(S, `${p.name} lands in ${b.n}, where nobody can ask for rent right now`, p.id)
      const s = S.stays.find(s => s.to === p.id && s.c.includes(i))
      if (s) { s.n--; add(S.tally.saved, p.id, n); ev(S, 'stay', { who: p.id, to: o.id, i, n, left: s.n }); say(S, `${p.name} stays free in ${b.n}${s.n ? `, ${s.n} left` : ''}`, p.id); tidy(S); return }
      if (!S.opts.ask || S.opts.day) { bill(S, p.id, L.o, i, n); return owe(S, p.id, L.o, n, `rent in ${b.n}`) }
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
// The news. The computer prints a story whenever somebody lands on Late news. Once a person is out of the game they run the news desk instead (the owner liked the idea of giving them something to do):
// there are always two headlines on it, and they pick one whenever they like. It goes to print when the next round starts, or when somebody lands on Late news, whichever comes first.
// Nobody waits for them, except when somebody has just landed there and nothing is picked yet. Several take turns, whoever went out first begins. In an all-day game the computer does it all.
const BRAKE = ['dark', 'storm', 'strike', 'grant'], HEAT = ['party', 'check', 'cheap'] // one of each on the desk: slow somebody down, or turn up the heat. Once only two are left it's all heat, or the longest games would get longer still (tests/desk.mjs)
const editors = S => S.opts.day || S.opts.desk === false ? [] : S.players.filter(q => q.out && !q.bot && !q.away).sort((a, b) => b.rank - a.rank)
function openDesk(S) {
  const E = editors(S), d = S.desk; if (d) S.paper.unshift(...d.a.map(o => o.j)); S.desk = null; if (!E.length || S.phase !== 'play') return
  const calm = alive(S).length === 2 ? BRAKE : [], a = draw(S, calm), b = a && (draw(S, calm.length ? [...calm, a.k] : BRAKE.includes(a.k) ? BRAKE : HEAT, [a.j]) || draw(S, [...calm, a.k], [a.j])); if (!b) { if (a) S.paper.push(a.j); return }
  const e = E[(E.findIndex(q => q.id === S.ed) + 1) % E.length]; S.ed = e.id; S.desk = { who: e.id, a: [a, b], n: -1 }
}
function news(S, p) {
  const d = S.desk, e = d && P(S, d.who); if (d && d.n < 0 && !e.bot && !e.away) { d.by = p.id; ev(S, 'desk', { who: d.who, by: p.id }); return } // everybody waits a moment for the headline
  press(S, p.id)
}
function press(S, by, early) { // to print: what's picked on the desk, if it can still happen, or else the computer's next story. early: a round is just starting
  const d = S.desk, o = d && [d.a[d.n], d.a[1 - d.n], d.a[0]].find(o => o && can(S, o)), x = o || draw(S); if (d) { S.paper.unshift(...d.a.filter(q => q !== o).map(q => q.j)); S.desk = null }
  if (x) print(S, x, by, o && d.n >= 0 ? d.who : undefined, early); openDesk(S)
}
function can(S, o) { // could this story still happen?
  const c = o.g === undefined ? [] : members[o.g].filter(i => S.lots[i]), busy = S.news.some(n => o.g !== undefined && n.g === o.g || o.who && n.who === o.who || o.k === 'cheap' && n.k === 'cheap'), up = c.some(i => S.lots[i].l), q = o.who && P(S, o.who)
  return o.k === 'dark' ? c.length === 3 && hasSet(S, S.lots[c[0]].o, c[0]) && !busy : o.k === 'storm' ? up : o.k === 'party' ? c.some(i => !S.lots[i].m) && !busy : o.k === 'strike' ? !q.out && !busy : o.k === 'grant' ? !q.out : o.k === 'check' ? owns.some(i => S.lots[i] && S.lots[i].l) : !busy
}
export const headline = (S, n) => n.x || NEWS.find(c => c.k === n.k).x.replace('{g}', GROUPS[n.g]).replace(/\{p\}/g, n.who ? P(S, n.who).name : '') // news from before version 16 didn't keep its words
export const brief = x => x.replace('for two rounds', 'this round').replace('for a whole round', 'this round') // an edition at the start of a round is about that round only. With one every round, anything longer would pile up and drag the game out
function print(S, o, by, ed, early) {
  const { k, g, who } = o, x = early ? brief(o.x) : o.x, till = o.span && (early ? S.round : S.round + o.span)
  if (k === 'storm') for (const i of members[g]) if (S.lots[i] && S.lots[i].l) S.lots[i].l--
  if (k === 'check') for (const q of alive(S)) owe(S, q.id, null, lotsOf(S, q.id).reduce((n, i) => n + S.lots[i].l, 0) * LEVY, 'the inspectors')
  if (till) S.news.push({ k, g, who, till, x, ed }); if (ed) add(S.tally.ed, ed, 1); ev(S, 'news', { k, g, who, till, x, by, ed }); say(S, `Late news: ${x}`, by || ed)
  if (k === 'grant') give(S, who, GRANT, 'being the underdog')
}
function draw(S, not = [], out = S.desk ? S.desk.a.map(o => o.j) : []) { // the next story that can happen right now, and whom it hits. Nothing happens until it's printed. not: kinds to leave out, out: stories that are on the desk already
  const by = alive(S).map(q => [worth(S, q.id), q]).sort((a, b) => b[0] - a[0]), top = by[0][1], last = by[by.length - 1][1], roll = L => L[Math.floor(rnd(S) * L.length)], cities = GROUPS.map((_, g) => members[g])
  const levels = g => cities[g].reduce((n, i) => n + (S.lots[i] ? S.lots[i].l : 0), 0), whole = g => { const L = S.lots[cities[g][0]]; return L && hasSet(S, L.o, cities[g][0]) ? L.o : null }, busy = g => S.news.some(n => n.g === g), all = GROUPS.map((_, g) => g), back = []
  for (let t = 0; t < NEWS.length * 2; t++) {
    if (!S.paper.length) S.paper = shuffled(S, NEWS.map((_, i) => i).filter(i => !back.includes(i) && !out.includes(i))); const j = S.paper.pop(), c = NEWS[j], o = { j, k: c.k }; if (j === undefined) break; if (not.includes(c.k)) { back.push(j); continue }
    if (c.k === 'dark') { const L = all.filter(g => whole(g) && !busy(g)); if (!L.length) continue; o.g = L.sort((a, b) => rent(S, cities[b][2]) - rent(S, cities[a][2]))[rnd(S) < .6 ? 0 : Math.floor(rnd(S) * L.length)]; o.span = 2 }
    else if (c.k === 'storm') { const L = all.filter(g => levels(g)); if (!L.length) continue; o.g = L.sort((a, b) => levels(b) * BOARD[cities[b][0]].b - levels(a) * BOARD[cities[a][0]].b)[rnd(S) < .6 ? 0 : Math.floor(rnd(S) * L.length)] }
    else if (c.k === 'strike') { if (!lotsOf(S, top.id).length || S.news.some(n => n.who === top.id) || S.round < 3) continue; o.who = top.id; o.span = 1 }
    else if (c.k === 'party') { const L = all.filter(g => !busy(g) && cities[g].some(i => S.lots[i] && !S.lots[i].m && (by.length === 2 || S.lots[i].o !== top.id))); if (!L.length) continue; o.g = roll(L); o.span = 2 }
    else if (c.k === 'check') { if (!all.some(levels)) continue }
    else if (c.k === 'grant') { if (S.round < 3) continue; o.who = last.id }
    else { if (S.news.some(n => n.k === 'cheap')) continue; o.span = 2 }
    o.x = c.x.replace('{g}', GROUPS[o.g]).replace(/\{p\}/g, o.who ? P(S, o.who).name : ''); S.paper.unshift(...back); return o
  }
  S.paper.unshift(...back); return null
}
function lapse(S) { // the turn is passing: whatever wasn't collected is lost
  for (const c of S.claims) { const p = P(S, c.who), o = P(S, c.to); if (p.out || o.out) continue; add(S.tally.slid, p.id, c.n); ev(S, 'slip', { who: p.id, to: o.id, i: c.i, n: c.n }); say(S, `${p.name} slips out of ${BOARD[c.i].n}. ${o.name} misses ${$(c.n)}`, p.id) } S.claims = []
}
function nextTurn(S) {
  if (checkOver(S)) return
  lapse(S)
  S.dbl = 0; S.dice = null; S.step = 'roll'
  let k = S.turn
  let begin = false; do { k++; if (k >= S.players.length) { k = 0; begin = true; mark(S); S.round++ } } while (S.players[k].out)
  if (k <= S.turn && climb(S) > 1 && S.round % 5 === 1) { say(S, `Everyone\u2019s rents are now \u00d7${climb(S)}`); const stop = S.round === LASTPAY + 1; if (stop) say(S, 'No more paydays from here on'); ev(S, 'climb', { n: Math.round((climb(S) - 1) * 100), stop }) }
  if (S.opts.rounds && S.round > S.opts.rounds) { S.round = S.opts.rounds; return finish(S) }
  S.news = S.news.filter(n => S.round <= n.till)
  if (begin && editors(S).length) { if (S.desk && S.desk.n >= 0) press(S, null, true); else openDesk(S) } // a new round, a new edition
  S.turn = k; if (S.players[k].bot) prune(S, t => t.late && t.from === S.players[k].id, true) // a computer takes back what nobody answered when its next turn comes
  else prune(S, t => t.from === S.players[k].id && S.round - (t.r ??= S.round) >= 2, 'late') // and a person's offer runs out after two rounds, or somebody could say yes to one that's long forgotten
  ev(S, 'turn', { who: S.players[k].id }); settle(S)
}
function checkOver(S) { if (S.phase === 'play' && alive(S).length < 2) { finish(S); return true } return S.phase === 'over' }
function finish(S) {
  S.phase = 'over'; S.auction = null; S.desk = null; S.dues = []; S.claims = []; S.trades = []; const h = S.hist[S.hist.length - 1]; if (h && h[0] >= S.round) S.hist.pop(); mark(S); for (const i in S.tally.via) bank(S, i)
  const left = alive(S).sort((a, b) => worth(S, b.id) - worth(S, a.id))
  left.forEach((p, i) => { p.rank = i + 1; p.worth = worth(S, p.id) })
  ev(S, 'over', { who: left[0].id }); say(S, `${left[0].name} wins`, left[0].id)
}
function fold(S, p, to) {
  const c = to && P(S, to), lots = lotsOf(S, p.id)
  for (const i of lots) { const L = S.lots[i]; p.cash += L.l * (L.l ? sellValue(i) : 0); L.l = 0 }
  for (const i of lots) { bank(S, i); if (c && !c.out) S.lots[i].o = c.id; else delete S.lots[i] }
  if (c && !c.out) { c.cash += p.cash; c.passes += p.passes }
  p.rank = alive(S).length; p.cash = 0; p.passes = 0; p.out = true; p.worth = 0
  S.dues = S.dues.filter(d => d.who !== p.id).map(d => d.to === p.id ? { ...d, to: null } : d)
  S.trades = S.trades.filter(t => t.from !== p.id && t.to !== p.id); S.claims = S.claims.filter(c => c.who !== p.id && c.to !== p.id)
  tidy(S); ev(S, 'out', { who: p.id, to: c ? c.id : undefined }); say(S, c ? `${p.name} is out. ${c.name} takes everything` : `${p.name} is out`, p.id)
  if (checkOver(S)) return
  if (c && !c.out) gotSet(S, c.id, lots)
  if (!S.desk) openDesk(S)
  settle(S)
  if (cur(S) === p) nextTurn(S)
}
// The last city of a set just changed hands. Building starts here, so everybody stops for a moment to see it.
function gotSet(S, id, lots) {
  for (const g of new Set(lots.filter(i => BOARD[i].k === 'lot' && hasSet(S, id, i)).map(i => BOARD[i].g))) { const f = owns.filter(j => BOARD[j].g === g && BOARD[j].k === 'lot'); ev(S, 'set', { who: id, g, m: f.some(j => S.lots[j].m) }); say(S, `${P(S, id).name} has all of ${GROUPS[g]}`, id) }
}
function sellLot(S, i, id, n) {
  const p = P(S, id); p.cash -= n; S.lots[i] = { o: id, l: 0, m: false }; tidy(S)
  ev(S, 'buy', { who: id, i, n }); say(S, `${p.name} buys ${BOARD[i].n} for ${$(n)}`, id); gotSet(S, id, [i])
}
function afterMove(S, now) { settle(S); if (S.claims.length) { S.free = now + S.evMs + GRACE; for (const c of S.claims) c.due ??= now + S.evMs + c.wait } }
function hammer(S) {
  const a = S.auction; S.auction = null
  if (a.by) { ev(S, 'sold', { who: a.by, i: a.i, n: a.bid }); sellLot(S, a.i, a.by, a.bid) }
  else { ev(S, 'sold', { i: a.i }); say(S, `Nobody bids on ${BOARD[a.i].n}`) }
  rest(S)
}
// Free stays, promised in a trade: `to` lands n times on these cities and pays nothing. The promise goes with the city, whoever owns it next, and covers the rest of the set once the same person has it.
function tidy(S) {
  for (const s of S.stays) s.c = members[s.g].filter(i => { const L = S.lots[i]; return L && L.o !== s.to && (s.c.includes(i) || s.c.some(j => S.lots[j] && S.lots[j].o === L.o)) })
  S.stays = S.stays.filter(s => s.n > 0 && s.c.length && !P(S, s.to).out)
}
function promise(S, by, to, stay) {
  for (const k in stay || {}) { const g = +k, c = members[g].filter(i => S.lots[i] && S.lots[i].o === by), q = S.stays.find(s => s.to === to && s.g === g && s.c.some(i => c.includes(i))); if (q) q.n += stay[k]; else if (c.length) S.stays.push({ g, c, to, n: stay[k] }) }
}
export const staysOf = (S, id) => (S.stays || []).filter(s => s.to === id), staysAt = (S, i) => (S.stays || []).filter(s => s.c.includes(i))
export const MAXSTAY = 3
export const canPromise = (S, by, mine, theirs) => GROUPS.map((_, g) => g).filter(g => members[g].some(i => theirs.lots.includes(i) || S.lots[i] && S.lots[i].o === by && !mine.lots.includes(i))) // the sets somebody would own something in, once the trade is done
const clean = s => String(s || '').replace(/[\u0000-\u001f<>&"'`\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim()
export { clean as cleanName }
const whole = n => Number.isInteger(n) && n >= 0 && n < 1e7
function side(S, id, s) {
  if (!s || !whole(s.cash) || !Array.isArray(s.lots) || s.lots.length > 30 || new Set(s.lots).size !== s.lots.length || !whole(s.pass || 0)) return 'That trade doesn\u2019t add up.'
  const p = P(S, id)
  if (s.cash > p.cash) return `${p.name} doesn\u2019t have that much cash.`
  if ((s.pass || 0) > p.passes) return `${p.name} has no customs pass.`
  if (!s.lots.every(i => canTrade(S, id, i))) return 'One of those can\u2019t be traded right now.'
  if (s.stay !== undefined && (!s.stay || typeof s.stay !== 'object' || !Object.keys(s.stay).every(g => GROUPS[g] && whole(s.stay[g]) && s.stay[g] >= 1 && s.stay[g] <= MAXSTAY))) return 'That trade doesn\u2019t add up.'
}
// An offer is off for good once one of the cities in it belongs to somebody else. Both sides are told. Being short of money, or a building in the way, can pass, so those stay.
function prune(S, gone = t => P(S, t.from).out || P(S, t.to).out || t.give.lots.some(i => !S.lots[i] || S.lots[i].o !== t.from) || t.get.lots.some(i => !S.lots[i] || S.lots[i].o !== t.to), back) {
  if (S.phase === 'play') for (const t of S.trades.filter(gone)) { S.trades = S.trades.filter(q => q !== t); ev(S, 'void', { from: t.from, to: t.to, back }) }
}
const alike = (x, y) => { const k = s => JSON.stringify([s.cash || 0, [...s.lots].sort((a, b) => a - b), s.pass ? 1 : 0, Object.entries(s.stay || {}).filter(e => e[1]).sort()]); return k(x) === k(y) }
export function tradeProblem(S, t) {
  const a = P(S, t.from), b = P(S, t.to)
  if (!a || !b || a === b || a.out || b.out) return 'That player isn\u2019t in the game.'
  const e = side(S, t.from, t.give) || side(S, t.to, t.get); if (e) return e
  if (![t.give, t.get].some(s => s.cash || s.lots.length || s.pass || Object.keys(s.stay || {}).length)) return 'Put something in the trade first.'
  for (const [by, m, o] of [[a, t.give, t.get], [b, t.get, t.give]]) for (const g in m.stay || {}) if (!canPromise(S, by.id, m, o).includes(+g)) return `${by.name} wouldn\u2019t own anything in ${GROUPS[g]}.`
  const x = S.auction; if (x && x.by) for (const [p, m, o] of [[a, t.give, t.get], [b, t.get, t.give]]) if (p.id === x.by && p.cash - m.cash + o.cash < x.bid) return `${p.name} needs that money for the auction.`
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
export function act(S, id, a, now) { const e = move(S, id, a, now); if (!e) prune(S); if (!e && held(S) && !S.desk.ends) S.desk.ends = now + S.evMs + DESK; return e }
function move(S, id, a, now) {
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
      for (const k of ['auction', 'pot', 'ask', 'desk']) if (typeof o[k] === 'boolean') S.opts[k] = o[k]
      return
    }
    if (T === 'bot') { if (S.players.length >= MAXP) return 'Six players is the most.'; go(); const free = BOTS.filter(n => !S.players.some(q => q.name === n)); let k = 1; while (P(S, 'b' + k)) k++; return addPlayer(S, 'b' + k, free[0], true) }
    if (T === 'kick') { if (a.id === id || !P(S, a.id)) return 'Nobody to remove.'; go(); S.players = S.players.filter(q => q.id !== a.id); return }
    if (T === 'start') {
      if (S.players.length < 2) return 'You need at least two players.'
      go(); S.phase = 'play'; S.players = shuffled(S, S.players); S.players.forEach(q => { Object.assign(q, { cash: S.opts.cash, pos: 0, held: 0, passes: 0, out: false }); delete q.rank; delete q.worth })
      Object.assign(S, fresh(), { began: now }); S.hist.push([0, ...S.players.map(q => q.cash)])
      ev(S, 'turn', { who: S.players[0].id }); say(S, `${S.players[0].name} goes first`); return
    }
    return 'Not now.'
  }
  if (S.phase === 'over') {
    if (T === 'again') { if (id !== S.host) return 'Only the person who set up the game can do that.'; go(); S.phase = 'lobby'; S.players.forEach(q => { q.out = false; q.cash = 0; q.pos = 0; delete q.rank }); return }
    return 'The game is over.'
  }
  if (T === 'print') { // whoever runs the news desk has picked
    const d = S.desk; if (!d || d.who !== id) return 'Too late. It\u2019s already in print.'; if (a.n !== 0 && a.n !== 1) return 'Not now.'
    d.n = a.n; if (d.by) { go(); press(S, d.by); settle(S) } return // nobody is waiting: it goes out with the next edition, and they can still change their mind
  }
  if (p.out) return 'You\u2019re out of this one.'

  if (T === 'collect') { // the landlord speaks up
    const c = S.claims.find(c => c.to === id && (a.id === undefined || c.id === a.id)); if (!c) return 'Too late. They\u2019ve gone.'; if (S.auction) return 'Wait for the auction to finish.'
    go(); S.claims = S.claims.filter(q => q !== c); bill(S, c.who, id, c.i, c.n); owe(S, c.who, id, c.n, `rent in ${BOARD[c.i].n}`); settle(S); return
  }
  // Trades work at any time, also during an auction or while everybody waits for a headline. (The owner: "looks like sometimes trades don't go through". Until version 18 an auction threw every offer away and nobody was told.)
  if (T === 'offer') {
    const t = { from: id, to: a.to, give: a.give, get: a.get }, e = tradeProblem(S, t); if (e) return e
    const twin = [...S.trades, ...(S.nope && now - S.nope.at < 4000 ? [S.nope] : [])].find(q => q.from === a.to && q.to === id && alike(q.give, a.get) && alike(q.get, a.give)); if (twin) return S.trades.includes(twin) ? `${P(S, a.to).name} already offers you exactly that.` : 'You just turned exactly that down.' // nobody means to send somebody's own terms back to them. Phones from before version 23 did it when a thumb tapped twice
    const re = S.trades.find(q => q.id === a.re && q.from === a.to && q.to === id) // the offer this one answers: it's off the table the moment there's a different one, not before
    go(); S.trades = S.trades.filter(q => q.from !== id && q !== re); const pick = s => ({ cash: s.cash, lots: s.lots.slice(), pass: s.pass || 0, ...(Object.keys(s.stay || {}).length ? { stay: { ...s.stay } } : {}) })
    S.trades.push({ id: S.tid++, from: id, to: a.to, give: pick(a.give), get: pick(a.get), at: now, r: S.round, ...(re ? { re: true } : {}) }); ev(S, 'offer', { who: id, to: a.to }); return
  }
  if (T === 'yes' || T === 'no') {
    const t = S.trades.find(q => q.id === a.id); if (!t) return 'That offer is gone.'
    if (T === 'no') { if (t.to !== id && t.from !== id) return 'Not yours.'; go(); S.trades = S.trades.filter(q => q !== t); if (t.to === id) S.nope = { from: t.from, to: id, give: t.give, get: t.get, at: now }; ev(S, ...t.to === id ? ['nope', { who: id, to: t.from }] : ['void', { from: id, to: t.to, back: true }]); return }
    if (t.to !== id) return 'Not yours.'
    const e = tradeProblem(S, t); if (e) return e // it stays on the table: whoever is short may have the money again in a minute
    go(); S.trades = S.trades.filter(q => q !== t)
    const f = P(S, t.from)
    f.cash += t.get.cash - t.give.cash; p.cash += t.give.cash - t.get.cash
    f.passes += t.get.pass - t.give.pass; p.passes += t.give.pass - t.get.pass
    for (const [L, to, from] of [[t.give.lots, id, f.id], [t.get.lots, f.id, id]]) for (const i of L) { bank(S, i); S.tally.via[i] = { who: to, from, r: S.round, n: 0 }; S.lots[i].o = to }
    promise(S, f.id, id, t.give.stay); promise(S, id, f.id, t.get.stay); tidy(S)
    ev(S, 'deal', { who: id, to: f.id, a: t.give, b: t.get }); say(S, `${f.name} and ${p.name} make a trade`, f.id); gotSet(S, p.id, t.give.lots); gotSet(S, f.id, t.get.lots)
    S.claims = S.claims.filter(c => S.lots[c.i] && S.lots[c.i].o === c.to)
    return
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
  if (held(S)) return 'Wait for the headline.'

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
    else { go(); rest(S); if (S.opts.auction && !S.opts.day) { ev(S, 'auction', { i }); S.auction = { i, bid: 0, by: null, no: [], ends: now + 14000 } } }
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
export function tick(S, now) {
  const d = S.desk, a = S.auction; if (S.phase !== 'play' || !(a && now >= a.ends || d && d.by && now >= d.ends)) return false
  S.ev = []; S.evMs = 0; S.seq++; S.actAt = now; if (a) hammer(S); else { press(S, d.by); settle(S) } return true // nobody picked in time, so the computer does
}

// ---- computer players (also used when somebody's phone drops) ----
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
  const cash = mine.cash - theirs.cash + (mine.pass - theirs.pass) * 500 + .45 * comfort(S, c.lots, o, mine.stay) - .6 * comfort(S, c.lots, id, theirs.stay)
  return hold(c, id) - a0 + cash - .22 * Math.max(0, hold(c, o) - b0 - cash)
}
function comfort(S, lots, by, stay) { // roughly what free stays with somebody are worth: how often they'd come up in the rest of the game, times the rent there
  let w = 0; for (const g in stay || {}) {
    const c = members[g].filter(i => lots[i] && lots[i].o === by); if (!c.length) continue
    const m = Math.max(1, S.opts.rounds ? S.opts.rounds - S.round : 14) * 1.17 * c.length / N; let p = Math.exp(-m), sum = p, uses = 0; for (let k = 1; k <= stay[g]; k++) { uses += 1 - sum; p *= m / k; sum += p }
    w += uses * climb(S) * c.reduce((n, i) => n + BOARD[i].r[c.length === members[g].length ? Math.max(2, lots[i].l) : 0], 0) / c.length
  } return w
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
  if (!soft && !S.trades.some(t => t.from === id && !t.late) && S.round >= 3 && (S.bt[id] || 0) <= S.round - 2) { const o = dream(S, id); S.bt[id] = S.round; if (o) return o }
  return { t: 'end' }
}
function dream(S, id) { // look for one trade both sides would like
  const p = P(S, id); let best = null, top = 0
  for (const i of owns) {
    const L = S.lots[i]; if (!L || L.o === id || !canTrade(S, L.o, i) || countIn(S, id, i) !== family(i).length - 1) continue
    const o = P(S, L.o); if (o.out) continue
    const mine = [null, ...lotsOf(S, id).filter(j => canTrade(S, id, j) && family(j) !== family(i))], set = BOARD[i].k === 'lot' ? BOARD[i].g : -1
    for (const j of mine) for (const k of [-.8, -.4, 0, .4, .8, 1.3, 1.9, 2.5]) for (const f of set >= 0 && (j === null || k === 0) ? [0, 1, 2] : [0]) { // f: "and you stay free there"
      const c = Math.round(BOARD[i].p * k / 100) * 100
      const t = { from: id, to: o.id, give: { cash: Math.max(0, c), lots: j === null ? [] : [j], pass: 0, ...(f ? { stay: { [set]: f } } : {}) }, get: { cash: Math.max(0, -c), lots: [i], pass: 0 } }
      if (p.cash - t.give.cash < 800 || tradeProblem(S, t)) continue
      const g = gain(S, t, id), h = gain(S, t, o.id)
      if (g > 330 && h > 200 && Math.min(g, h * 1.5) > top) { top = Math.min(g, h * 1.5); best = t }
    }
  }
  return best && { t: 'offer', to: best.to, give: best.give, get: best.get }
}
export function answers(S, now) { // computer players' replies to offers and auctions: [id, move, wait in ms] or null
  if (S.phase !== 'play' || held(S)) return null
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
// Rent that a computer player spots, or that is collected for somebody whose phone has dropped
export const spotted = S => S.phase === 'play' && !S.auction ? S.claims.filter(c => { const o = P(S, c.to); return o.away && !o.bot || o.bot && !c.miss }).sort((a, b) => a.due - b.due)[0] || null : null
// What everybody is allowed to see
// A saved game from the board before this one (36 spaces, up to version 12) carries on: everything keeps its place, by name.
const OLD36 = () => { const L = BOARD.map((_, i) => i).filter(i => BOARD[i].k !== 'news'); return L.length === 36 ? L : null }
export function upgrade(S) {
  if (S && S.v === 3) S = board40(S); if (S && S.v === 4) S = { ...S, v: 5, desk: null, ed: null, stays: [], hist: S.phase === 'play' ? [[S.round - 1, ...S.players.map(p => p.out ? 0 : worth(S, p.id))]] : [], tally: blank(), began: S.actAt } // version 16: the news desk, free stays, the recap
  return S
}
function board40(S) {
  const to = OLD36(), T = i => to[i], side = s => ({ ...s, lots: s.lots.map(T) })
  return { ...S, v: 4, news: [], paper: [], lots: Object.fromEntries(Object.entries(S.lots).map(([i, L]) => [T(+i), L])), players: S.players.map(p => ({ ...p, pos: T(p.pos) })), claims: (S.claims || []).map(c => ({ ...c, i: T(c.i) })), auction: S.auction && { ...S.auction, i: T(S.auction.i) }, trades: (S.trades || []).map(t => ({ ...t, give: side(t.give), get: side(t.get) })), ev: [], evMs: 0 }
}
export function view(S, pid) { const { rng, deck, bt, paper, ed, hist, tally, nope, ...o } = S; if (S.phase === 'over') Object.assign(o, { hist, tally }); if (o.desk && o.desk.who !== pid) { const { a, n, ...d } = o.desk; o.desk = d } // only the person at the desk sees what's on it
  o.claims = S.claims.map(({ id, who, to, i, n }) => ({ id, who, to, i, n })); return o }
