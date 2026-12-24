/* State, saving, helpers, question picking and rewards. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const fmt = n => Math.round(n).toLocaleString('en-CA');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const hid = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const dayNo = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);

const BOXAT = 8; /* stars for a tin toolbox */
/* ---- saving ---- */
const KEY = 'shoulder-check-1';
const fresh = () => ({ v: 1, tv: 2, nuts: 0, km: 0, streak: 0, last: 0, heater: 0, q: {}, recent: [], mocks: {}, best: {}, own: { rust: 1 }, tops: {}, car: 'rust', top: '', flag: '', stars: 0, box: { tin: 0, chrome: 0, gold: 0 }, stop: 0, goals: { d: 0, l: [] }, set: { sfx: true, music: true, buzz: true }, track: '', seen: {}, right: 0, rounds: 0, wk: { n: 0, km: 0, p: null, o: 0 }, bd: null });
/* A save can come from a code someone else sent, so every value is rebuilt as the type it should be. */
const merge = o => { const f = fresh(); if (!o || typeof o !== 'object' || o.v !== 1) return f; const num = (v, max = 1e8) => Math.max(0, Math.min(max, Math.floor(Number(v)) || 0)), ob = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, id = k => /^[\w:.-]{1,40}$/.test(k), has = (t, k) => Object.prototype.hasOwnProperty.call(t, k);
  for (const k of ['nuts', 'km', 'streak', 'last', 'right', 'rounds']) f[k] = num(o[k]); f.heater = num(o.heater, 2); f.stars = num(o.stars, BOXAT - 1); f.stop = num(o.stop, STOPS.length - 1); if (o.tv !== 2) Object.assign(f, oldTrip(f.km));
  for (const [k, r] of Object.entries(ob(o.q)).slice(0, 3000)) if (id(k) && Array.isArray(r)) f.q[k] = r.slice(0, 6).map(x => num(x, 1e14)); if (Array.isArray(o.recent)) f.recent = o.recent.filter(x => typeof x === 'string' && id(x)).slice(-200);
  for (const [k, l] of Object.entries(ob(o.mocks))) if (has(TRACKS, k) && Array.isArray(l)) f.mocks[k] = l.slice(-20).map(m => ({ s: num(ob(m).s, 100), p: ob(m).p ? 1 : 0, d: num(ob(m).d) })); for (const [k, n] of Object.entries(ob(o.best)).slice(0, 60)) if (id(k)) f.best[k] = num(n); for (const [k, n] of Object.entries(ob(o.seen)).slice(0, 60)) if (id(k)) f.seen[k] = num(n);
  for (const k in ob(o.own)) if (has(VEHICLES, k) && o.own[k]) f.own[k] = 1; for (const k in ob(o.tops)) if (has(TOPPERS, k) && o.tops[k]) f.tops[k] = 1; for (const k in f.box) f.box[k] = num(ob(o.box)[k], 999); for (const k in f.set) f.set[k] = ob(o.set)[k] !== false;
  for (let i = 1; i <= f.stop; i++) reach(f, i); /* a town's gift is there for everyone who has been, even if it was added later */
  if (f.own[o.car]) f.car = o.car; for (const id of [o.flag, o.top]) if (f.tops[id]) f[isFlag(id) ? 'flag' : 'top'] = id; /* before version 9 one topper did both jobs */ if (typeof o.track === 'string' && has(TRACKS, o.track)) f.track = o.track;
  const w = ob(o.wk), b = ob(o.bd), tx = (x, r) => typeof x === 'string' && r.test(x); f.wk = { n: num(w.n, 1e5), km: num(w.km), p: Array.isArray(w.p) ? [num(w.p[0], 1e5), num(w.p[1])] : null, o: Math.max(-2, Math.min(2, Math.round(Number(w.o)) || 0)) };
  if (tx(b.id, /^[a-z0-9]{6,16}$/) && tx(b.key, /^[a-z0-9]{16,40}$/)) f.bd = { id: b.id, key: b.key, name: String(b.name || '').replace(/[<>&"]/g, '').slice(0, 16), rank: num(b.rank), wk: num(b.wk, 1e5), won: ob(b.won).box ? { rank: num(b.won.rank), of: num(b.won.of), km: num(b.won.km), box: has(f.box, b.won.box) ? b.won.box : 'tin' } : null };
  const g = ob(o.goals); if (Array.isArray(g.l) && g.l.length === 3 && g.l.every(x => has(GOALS, ob(x).k))) f.goals = { d: num(g.d), l: g.l.map(x => ({ k: x.k, n: GOALS[x.k].n, g: num(x.g, GOALS[x.k].n), c: x.c ? 1 : 0 })), all: g.all ? 1 : 0 }; return f; };
let S0 = fresh(), canStore = false;
let saveT = 0;
const save = () => { clearTimeout(saveT); saveT = setTimeout(flush, 250); };
const flush = () => { if (canStore) try { localStorage.setItem(KEY, JSON.stringify(S0)); } catch (e) { canStore = false; } };
const toCode = () => { const c = { ...S0, recent: [], q: Object.entries(S0.q).map(([k, r]) => `${k}.${r[0]}${r[2] ? 1 : 0}`).join(' ') }; return 'SC1-' + btoa(unescape(encodeURIComponent(JSON.stringify(c)))); };
const fromCode = s => { try { const m = String(s).trim().match(/^SC1-([A-Za-z0-9+/=\s]+)$/); if (!m) return null; const o = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s+/g, ''))))); if (o && typeof o.q === 'string') { const q = {}; o.q.split(' ').forEach(x => { const p = x.match(/^([\w:.-]{1,40})\.(\d)(\d)$/); if (p) q[p[1]] = [Math.min(3, +p[2]), 1, +p[3], dayNo() - 1]; }); o.q = q; } return o && o.v === 1 ? merge(o) : null; } catch (e) { return null; } };
const buzz = p => { if (S0.set.buzz && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };

/* ---- what you can study ---- */
const TRACKS = {
  c5: { n: 'Car', s: 'Class 5 knowledge test', col: '#ffc42e', d: '#f08c00', art: () => vehSvg('rust'), mock: 1 },
  sign: { n: 'Road signs', s: 'All 107 of them', fs: 'Every sign in the handbook', col: '#56cf78', d: '#178f4c', art: () => `<span class="signfan">${['wDeer', 'stop', 'rNoLeft'].map(k => signSvg(k)).join('')}</span>`, mock: 1 },
  road: { n: 'Road test', s: 'Warm-up drills', fs: 'Warm up before the real drive', col: '#ff9a4d', d: '#e4571b', art: () => goose('mini') },
  m6: { n: 'Motorcycle', s: 'Class 6', fs: 'Class 6 knowledge test', col: '#a98bff', d: '#6b3fd6', art: () => vehSvg('moto'), mock: 1 },
  c4: { n: 'Ambulance', s: 'Class 4', full: 'Ambulance and small bus', fs: 'Class 4 knowledge test', col: '#ff8286', d: '#d42f49', art: () => vehSvg('amb'), mock: 1, pro: '4' },
  c3: { n: 'Big truck', s: 'Class 3', fs: 'Class 3 knowledge test', col: '#c9a27a', d: '#8a5a38', art: () => vehSvg('dump'), mock: 1, pro: '3' },
  c2: { n: 'Bus', s: 'Class 2', fs: 'Class 2 knowledge test', col: '#5cc4ff', d: '#1b84d8', art: () => vehSvg('bus'), mock: 1, pro: '2' },
  c1: { n: 'Semi', s: 'Class 1', fs: 'Class 1 knowledge test', col: '#7f9dff', d: '#3a53d0', art: () => vehSvg('semi'), mock: 1, pro: '1' },
  air: { n: 'Air brakes', s: 'Endorsement', fs: 'Air brake endorsement test', col: '#4fd2c0', d: '#0f8f86', art: () => gaugeSvg(), mock: 1 },
};
const gaugeSvg = () => `<svg class="agauge" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="#0f1427"/><circle cx="60" cy="60" r="52" fill="none" stroke="#59638f" stroke-width="5"/><path d="M27 84A41 41 0 0 1 21 49" stroke="#ff7f73" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M45 22A41 41 0 0 1 99 49" stroke="#7fd0c0" stroke-width="8" fill="none" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M60 28V35" stroke="${CREAM}" stroke-width="3" stroke-linecap="round" transform="rotate(${-126 + i * 42} 60 60)"/>`).join('')}<text x="60" y="92" text-anchor="middle" font-family="UI,sans-serif" font-weight="700" font-size="16" fill="#adb6d6">psi</text><path d="M56 62L60 24 64 62Z" fill="#ff8a5c" transform="rotate(34 60 60)"/><circle cx="60" cy="60" r="8" fill="${CREAM}"/></svg>`;
const Q = {}; /* id -> question */
const POOL = {}, TOPICS = {};
{
  const add = (tr, q) => { Q[q.id] = q; (POOL[tr] = POOL[tr] || []).push(q); };
  for (const k in BANK) for (const t of BANK[k]) for (const r of t.rows) {
    const q = { id: hid(t.topic + '|' + r[0]), topic: t.topic, tn: t.name, ref: t.ref, q: r[0], a: r[1], e: r[2], ...(r[3] || {}) };
    if (Q[q.id]) throw new Error('Two questions share an id: ' + r[0]);
    if (k === 'pro') ['1', '2', '3', '4'].forEach(c => { if (!t.c || t.c.includes(c)) add('c' + c, q); }); else add(k, q);
  }
  const CAT = { warn: 'Warning signs', reg: 'Signs you must obey', con: 'Construction signs', guide: 'Guide and information signs' };
  const CATE = { warn: 'Yellow warning signs tell you what\'s coming so you can slow down in time.', reg: 'White, black and red signs tell you the law. You must obey them.', con: 'Orange signs mean road work. Slow down and watch for workers.', guide: 'Guide signs help you find your way.' };
  for (const id in SIGNS) { const g = SIGNS[id], q = { id: 's.' + id, sg: id, topic: 'sg-' + g.k, tn: CAT[g.k], ref: 'Driver\'s Handbook, ch. 4', e: g.tip || CATE[g.k] }; if (g.pro) { q.ref = 'Professional Driver\'s Manual, p. 72 to 76'; ['c1', 'c3'].forEach(c => add(c, q)); } else { add('sign', q); POOL.c5.push(q); } }
  for (const tr in POOL) { const m = new Map(); POOL[tr].forEach(q => { const k = q.sg && tr !== 'sign' ? 'signs' : q.topic; if (!m.has(k)) m.set(k, { k, n: k === 'signs' ? (tr === 'c5' ? 'Road signs' : 'Truck signs') : q.tn, l: [] }); m.get(k).l.push(q); }); TOPICS[tr] = [...m.values()]; }
}
const wrongFor = id => { const g = SIGNS[id]; const own = (g.d || []).filter(Boolean), near = (g.near || []).filter(k => SIGNS[k]).map(k => SIGNS[k].n); let l = shuffle([...own, ...near].filter(n => n !== g.n)); if (own.length >= 3) l = shuffle(own); l = [...new Set(l)]; const same = shuffle(Object.keys(SIGNS).filter(k => k !== id && SIGNS[k].k === g.k && !SIGNS[k].pro).map(k => SIGNS[k].n)); while (l.length < 3) { const n = same.pop(); if (!l.includes(n) && n !== g.n) l.push(n); } return l.slice(0, 3); };
/* turn a stored question into one with shuffled choices */
const ask = (q, o = {}) => {
  if (!q.sg) return { q, text: q.q, opts: shuffle(q.a.map((t, i) => ({ t, ok: i === 0 }))), e: q.e };
  const g = SIGNS[q.sg];
  if (g.q) return { q, text: g.q, sign: q.sg, opts: shuffle([{ t: g.a, ok: true }, ...g.dq.map(t => ({ t }))]), e: q.e };
  const near = (g.near || []).filter(k => SIGNS[k] && !SIGNS[k].text);
  if (near.length >= 3 && !o.mean && Math.random() < (lvl(q.id) ? .45 : .22)) return { q, text: `Which sign means "${cap(g.n)}"?`, find: 1, opts: shuffle([{ sg: q.sg, ok: true }, ...shuffle(near).slice(0, 3).map(k => ({ sg: k }))]), e: q.e };
  return { q, text: 'What does this sign mean?', sign: q.sg, opts: shuffle([{ t: cap(g.n), ok: true }, ...wrongFor(q.sg).map(t => ({ t: cap(t) }))]), e: q.e };
};
/* ---- learning: every question has a level from 0 to 3 ---- */
const lvl = id => (S0.q[id] || [0])[0];
const missed = q => { const r = S0.q[q.id]; return r && r[0] === 0 && r[2] > 0; };
const mark = (id, ok) => { const r = S0.q[id] || [0, 0, 0, 0]; r[0] = ok ? Math.min(3, r[0] + 1) : 0; r[1]++; if (!ok) r[2]++; r[3] = dayNo(); S0.q[id] = r; if (ok) S0.right++; save(); };
const ready = l => { if (!l.length) return 0; let s = 0; l.forEach(q => { const v = lvl(q.id); s += v >= 2 ? 1 : v === 1 ? .7 : 0; }); return s / l.length; };
const weakOf = tr => (POOL[tr] || []).filter(missed);
const pickSet = (list, n, o = {}) => {
  const rec = new Set(S0.recent), today = dayNo(), out = [], used = new Set(); const take = (l, k) => { for (const q of l) { if (out.length >= n || k <= 0) break; if (used.has(q.id)) continue; used.add(q.id); out.push(q); k--; } };
  const old = shuffle(list).filter(q => !rec.has(q.id));
  if (!o.even) { take(old.filter(missed), Math.ceil(n * .3)); take(old.filter(q => { const r = S0.q[q.id]; return r && r[0] > 0 && r[0] < 3 && r[3] < today; }), Math.ceil(n * .2)); }
  const spread = l => { const by = {}; l.forEach(q => { const k = q.sg ? 'signs' : q.topic; (by[k] = by[k] || []).push(q); }); const r = [], g = shuffle(Object.values(by)); for (let i = 0; g.some(x => x[i]); i++) shuffle(g).forEach(x => x[i] && r.push(x[i])); return r; };
  take(spread(old.filter(q => !S0.q[q.id])), n); take(spread(old).sort((a, b) => lvl(a.id) - lvl(b.id)), n); take(shuffle(list), n);
  S0.recent = [...out.map(q => q.id), ...S0.recent].slice(0, Math.min(40, Math.floor(list.length * .4))); return shuffle(out);
};

/* ---- the road trip ---- */
/* Real towns, in real driving order, with distances close to the highway signs. The last leg is by train.
   One right answer is worth one kilometre, or two once you're on a long streak, so the whole trip takes weeks. */
const STOPS = [
  { n: 'Winnipeg', km: 0, th: 'canola', say: 'Everything starts at Portage and Main.' },
  { n: 'The Perimeter', km: 12, th: 'canola', box: 'tin', say: 'You made it out of the city. That\'s the hard part.' },
  { n: 'Selkirk', km: 35, th: 'lake', box: 'tin', say: 'Chuck the giant catfish says hi.' },
  { n: 'Gimli', km: 95, th: 'lake', box: 'tin', nuts: 20, say: 'Pull over. Get pickerel. Wave at the Viking.' },
  { n: 'Lundar', km: 170, th: 'park', box: 'chrome', nuts: 30, say: 'A giant statue of a goose. Finally, some respect.' },
  { n: 'Portage la Prairie', km: 350, th: 'wheat', box: 'chrome', say: 'Home of the world\'s largest Coke can. Not a drink holder.' },
  { n: 'Gladstone', km: 415, th: 'canola', box: 'tin', nuts: 25, say: 'Happy Rock. Glad stone. Get it?' },
  { n: 'Neepawa', km: 468, th: 'canola', box: 'tin', nuts: 25, say: 'Smell the lilies. Then check your mirrors.' },
  { n: 'Brandon', km: 545, th: 'wheat', box: 'chrome', nuts: 40, say: 'Watch for combines in fall.' },
  { n: 'Minnedosa', km: 598, th: 'park', box: 'tin', nuts: 25, say: 'That\'s a real valley. Use a lower gear.' },
  { n: 'Riding Mountain', km: 642, th: 'park', box: 'chrome', say: 'Bison have the right-of-way. All of it.' },
  { n: 'Dauphin', km: 698, th: 'wheat', box: 'chrome', nuts: 40, say: 'Perogies count as fuel.' },
  { n: 'Swan River', km: 882, th: 'dusk', box: 'chrome', nuts: 60, say: 'Deer hour. Slow down.' },
  { n: 'The Pas', km: 1110, th: 'winter', box: 'gold', say: 'Plug in your block heater.' },
  { n: 'Flin Flon', km: 1244, th: 'winter', box: 'chrome', nuts: 60, say: 'Hills! Actual hills!' },
  { n: 'Snow Lake', km: 1434, th: 'winter', box: 'chrome', nuts: 80, say: 'The name is a warning.' },
  { n: 'Thompson', km: 1664, th: 'winter', box: 'gold', nuts: 100, say: 'Last big gas station for a very long time.' },
  { n: 'Split Lake', km: 1809, th: 'north', box: 'chrome', nuts: 80, say: 'Gravel. Leave more room.' },
  { n: 'Gillam', km: 1960, th: 'north', box: 'gold', say: 'The road ends here. Load your car on the train.' },
  { n: 'Churchill', km: 2256, th: 'north', box: 'gold', say: 'You took the train. Everyone does. Watch for bears.' },
];
/* some towns give away a vehicle, cargo or a flag. `at` in the art files says which, and nothing else ever hands those out */
const GIFT = {}; for (const [k, T] of [['car', VEHICLES], ['top', TOPPERS]]) for (const id in T) if (T[id].at) { STOPS.find(p => p.n === T[id].at)[k] = id; GIFT[id] = T[id].at; }
const gifts = p => [p.car && VEHICLES[p.car].n, p.top && TOPPERS[p.top].n].filter(Boolean);
/* reached a town: everything it gives goes into the save */
const reach = (s, i) => { const p = STOPS[i]; if (p.car) s.own[p.car] = 1; if (p.top) s.tops[p.top] = 1; return p; };
const arrive = () => { const l = []; while (S0.stop < STOPS.length - 1 && S0.km >= STOPS[S0.stop + 1].km) { const p = reach(S0, ++S0.stop); if (p.box) S0.box[p.box]++; if (p.nuts) S0.nuts += p.nuts; l.push(p); } return l; };
const kmFor = combo => combo >= 8 ? 2 : 1;
/* km driven this week, for the leaderboard. Weeks start on Monday, Manitoba time, like the server's. */
const weekNo = () => { let d; try { const p = {}; for (const x of new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Winnipeg', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())) p[x.type] = x.value; d = Date.UTC(+p.year, p.month - 1, +p.day) / 864e5; } catch (e) { d = dayNo(); } return Math.floor((d + 3) / 7) + (S0.wk.o || 0); };
const thisWeek = (n = weekNo()) => { const w = S0.wk; if (n !== w.n) S0.wk = { n, km: 0, p: n > w.n && w.n && w.km ? [w.n, w.km] : null, o: w.o }; return S0.wk; };
const drive = km => { S0.km += km; thisWeek().km += km; };
/* The first version of the trip was 8,000 km and much faster. Anyone partway along it keeps the town they'd reached. */
const OLDKM = [0, 250, 600, 1100, 1700, 2400, 3200, 4200, 5300, 6600, 8000], OLDTOWN = ['Winnipeg', 'Portage la Prairie', 'Brandon', 'Gimli', 'Riding Mountain', 'Dauphin', 'Swan River', 'The Pas', 'Flin Flon', 'Thompson', 'Churchill'];
const oldTrip = km => { let i = 0; while (i < 10 && km >= OLDKM[i + 1]) i++; const at = k => STOPS.findIndex(p => p.n === OLDTOWN[k]); let far = 0; for (let k = 0; k <= i; k++) far = Math.max(far, at(k)); return { km: STOPS[far].km, stop: far }; };
const here = () => { let i = 0; while (i < STOPS.length - 1 && S0.km >= STOPS[i + 1].km) i++; return i; };
const themeNow = () => STOPS[here()].th;

/* ---- rewards ---- */
const RAR = ['Common', 'Rare', 'Epic', 'Legendary'], RCOL = ['#7edb8b', '#59b7ff', '#c08bff', '#ffcb14'];
const PRICE = { car: [400, 1200, 3000, 7000], top: [200, 550, 1300, 3000] };
const gear = () => [S0.top, S0.flag].filter(Boolean).join('+');
const owned = (k, id) => k === 'car' ? !!S0.own[id] : !!S0.tops[id];
const lootOf = (k, r) => Object.keys(k === 'car' ? VEHICLES : TOPPERS).filter(id => (k === 'car' ? VEHICLES : TOPPERS)[id].r === r && !owned(k, id) && !GIFT[id]);
const give = (k, id) => { if (k === 'car') S0.own[id] = 1; else S0.tops[id] = 1; save(); };
const rollBox = tier => {
  const base = { tin: [10, 22], chrome: [28, 50], gold: [80, 130] }[tier], out = [{ k: 'nuts', n: base[0] + rnd(base[1] - base[0]) }];
  const odds = { tin: [[0, .26], [1, .04]], chrome: [[0, .24], [1, .24], [2, .05]], gold: [[1, .4], [2, .4], [3, .1]] }[tier]; let r = Math.random(), rar = -1; for (const [k, p] of odds) { if (r < p) { rar = k; break; } r -= p; } if (rar < 0 && !S0.seen.box1) rar = 0; S0.seen.box1 = 1; /* the first box always has something in it */
  if (rar >= 0) { for (const d of [0, 1, -1, 2, -2, 3, -3]) { const q = rar + d; if (q < 0 || q > 3) continue; const c = [...lootOf('car', q).map(id => ({ k: 'car', id, r: q })), ...lootOf('top', q).map(id => ({ k: 'top', id, r: q }))]; if (c.length) { out.push(pick(c)); break; } } if (out.length < 2) out.push({ k: 'nuts', n: 40 * (rar + 1), extra: 1 }); }
  return out;
};
/* daily goals */
const GOALN = 15;
const GOALS = {
  right: { t: n => `Get ${n} answers right`, n: 20 }, combo: { t: n => `Get ${n} right in a row`, n: 8, max: 1 }, rounds: { t: n => `Finish ${n} rounds`, n: 3 },
  blitz: { t: () => 'Play a sign blitz', n: 1 }, fix: { t: n => `Fix ${n} weak spots`, n: 4, if: () => Object.values(S0.q).filter(r => !r[0] && r[2]).length >= 4 }, drill: { t: () => 'Finish a road test drill', n: 1 },
  haul: { t: n => `Reach ${n} on a long haul`, n: 12, max: 1 }, perfect: { t: () => 'Finish a round with no mistakes', n: 1 }, signs: { t: n => `Name ${n} signs`, n: 10 }, mock: { t: () => 'Take a practice test', n: 1, if: () => S0.right > 60 },
};
const goalsNow = () => { const d = dayNo(); if (S0.goals.d !== d) { const seedless = shuffle(Object.keys(GOALS).filter(k => k !== 'right' && (!GOALS[k].if || GOALS[k].if()))).slice(0, 2); S0.goals = { d, l: ['right', ...seedless].map(k => ({ k, n: GOALS[k].n, g: 0, c: 0 })), all: 0 }; save(); } return S0.goals; };
const goalHit = (k, v = 1) => { const g = goalsNow().l.find(x => x.k === k); if (!g || g.g >= g.n) return; g.g = Math.min(g.n, GOALS[k].max ? Math.max(g.g, v) : g.g + v); if (g.g >= g.n) { S0.nuts += GOALN; g.c = 1; fresh_.push(GOALS[k].t(g.n)); if (S0.goals.l.every(x => x.g >= x.n) && !S0.goals.all) { S0.goals.all = 1; S0.box.chrome++; } } save(); };
let fresh_ = []; /* goals finished since the last results screen */
const streakTick = () => { const d = dayNo(); if (S0.last === d) return null; const gap = d - S0.last; let used = false; if (S0.last && gap === 2 && S0.heater > 0) { S0.heater--; used = true; S0.streak++; } else S0.streak = gap === 1 ? S0.streak + 1 : 1; S0.last = d; save(); return { n: S0.streak, used }; };
const streakNow = () => { const gap = dayNo() - S0.last; return gap <= 1 || (gap === 2 && S0.heater > 0) ? S0.streak : 0; };
/* load the save once everything above exists */
try { const raw = localStorage.getItem(KEY); localStorage.setItem(KEY + '-t', '1'); localStorage.removeItem(KEY + '-t'); canStore = true; if (raw) S0 = merge(JSON.parse(raw)); } catch (e) { /* storage is blocked here, so progress lasts until the page closes */ }
/* the first time a new version opens, Gander says what changed */
let news = ''; try { const k = 'shoulder-check-ver', was = +localStorage.getItem(k) || (S0.rounds ? 1 : 0); if (was && was < VER.n) news = VER.news; localStorage.setItem(k, VER.n); } catch (e) { /* no storage, no news */ }
