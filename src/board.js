/* The leaderboard. The server (server/worker.js) gets a driver's picked name, vehicle and km, and nothing at all from anyone who hasn't joined. */
const API = '@API@', BKEEP = 'shoulder-check-board', BGONE = 'shoulder-check-bye';
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
const post = async (path, b) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { return await (await fetch(API + path, { method: 'POST', body: JSON.stringify(b), signal: c.signal })).json(); } finally { clearTimeout(t); } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const drivers = n => `${fmt(n)} ${n === 1 ? 'driver' : 'drivers'}`;
const WHYNOT = { rude: 'Nice try. Pick another name.', taken: 'Someone already has that name.', mine: 'That one\'s spoken for. Pick another.', chars: 'Use letters, numbers and spaces.', short: 'Use at least two letters.', long: 'Keep it to 14 characters.', digits: 'That\'s a lot of numbers. Use four or fewer.', busy: 'Too fast. Wait a moment, then try again.' };
const NONET = 'Can\'t reach the leaderboard right now. Check your internet and try again.';
Object.assign(BOARD, {
  on: true, tab: 'week', at: 0, going: null, d: store(BKEEP), ok: true,
  me: () => S0.bd && { id: S0.bd.id, key: S0.bd.key },
  mine: () => { const w = thisWeek(); return { ...BOARD.me(), km: S0.km, wk: w.n, wkm: w.km, ...(w.p ? { prev: { wk: w.p[0], km: w.p[1] } } : {}), car: S0.car, top: S0.top || S0.flag }; },
  /* what came back from the server: the boards, and sometimes news about this driver */
  take(r) {
    const old = BOARD.d && BOARD.d.wk === r.wk ? BOARD.d.week : null; BOARD.d = r; BOARD.at = Date.now(); BOARD.ok = true; store(BKEEP, { ...r, key: undefined, at: BOARD.at }); if (r.wk !== weekNo()) { S0.wk.o = Math.max(-2, Math.min(2, r.wk - (weekNo() - (S0.wk.o || 0)))); thisWeek(); }
    const b = S0.bd; if (!b || !r.id) return; if (b.name !== r.name && r.down) b.down = 1; b.name = r.name; if (!r.down) b.down = 0;
    if (r.last && r.last.km >= 10) { const { rank, of } = r.last, box = of >= 3 ? rank === 1 ? 'gold' : rank <= 3 ? 'chrome' : rank <= Math.ceil(of / 2) ? 'tin' : '' : of === 2 && rank === 1 ? 'tin' : ''; if (box) { S0.box[box]++; b.won = { ...r.last, box }; } }
    const now = r.week.rank || 0, was = b.wk === r.wk ? b.rank : 0; BOARD.moved = was && now ? was - now : 0;
    /* ahead of you now, and not ahead of you last time */
    const by = BOARD.moved === -1 && old ? r.week.top.filter(x => x.id !== r.id && x.km > r.week.km && !old.top.some(y => y.id === x.id && y.km > old.km)) : []; BOARD.by = by.length === 1 ? by[0].name : ''; b.rank = now; b.wk = r.wk; save();
  },
  /* sends what's been driven and brings back the boards. Null means it couldn't get through. */
  sync() {
    return BOARD.going = BOARD.going || (async () => {
      try {
        const bye = store(BGONE); if (bye) { await post('leave', bye); store(BGONE, null); }
        let r = S0.bd ? await post('sync', BOARD.mine()) : await post('look', {}); if (r.err === 'gone') { S0.bd = null; save(); r = await post('look', {}); }
        if (!r.ok) throw new Error(r.err); BOARD.take(r); return r;
      } catch (e) { BOARD.ok = false; return null; } finally { BOARD.going = null; }
    })();
  },
  /* one line about where you stand */
  line(b = BOARD.d && BOARD.d.week) {
    if (!b || !b.rank) return ''; const two = b.top[1]; if (b.rank === 1) return b.n > 1 && two && two.km < b.km ? `You're 1st this week, ${fmt(b.km - two.km)} km ahead of ${esc(two.name)}.` : 'You\'re 1st this week.';
    return `You're ${ord(b.rank)} this week${b.up ? `, ${fmt(b.up.km - b.km)} km behind ${esc(b.up.name)}` : ''}.`;
  },
  /* front page: last week's prize, or who went past while you were away */
  home(v) {
    const b = S0.bd; if (!b) return; const hi = () => cur === 'home' && ovl.hidden;
    const news = () => { if (!hi()) return; if (b.won) { const w = b.won; b.won = null; flush(); drawHud(); drawNav('home'); Snd.play('fanfare'); FX.rain(); openOvl(`<div class="dlg won" role="dialog" aria-label="Last week's result">${ICON.cup(w.rank)}<h2>You finished ${ord(w.rank)} last week</h2><p>${fmt(w.km)} km, out of ${drivers(w.of)}. Gander left you a ${w.box} toolbox.</p><button class="btn full" id="wo">Open it</button><button class="btn w full" data-x>Later</button></div>`); $('#wo', ovl).onclick = () => { tap(); unbox(w.box, () => go('home', null, { keep: 1 })); }; return; }
      const m = BOARD.moved; BOARD.moved = 0; if (m < 0) { const s = $('.bub', view); if (s) { s.textContent = m === -1 ? `${BOARD.by || 'Somebody'} passed you. Rude.` : `${-m} drivers passed you. Rude.`; } BOARD.dot = true; drawNav('home'); } };
    if (Date.now() - BOARD.at < 45e3) { setTimeout(news, 500); return; } setTimeout(() => BOARD.sync().then(r => r && news()), 700);
  },
  /* after a round: how it changed things */
  async round(host, alive) {
    if (!S0.bd) return; const was = S0.bd.wk === thisWeek().n ? S0.bd.rank : 0, r = await BOARD.sync(); if (!r || !alive() || !r.week.rank) return; const up = was && r.week.rank < was, l = BOARD.line();
    BOARD.moved = 0; const x = el(`<button class="got lb">${ICON.cup(r.week.rank)}<span>${up ? `<b>You passed ${drivers(was - r.week.rank)}!</b> ` : ''}${l}</span></button>`); x.onclick = () => { tap(); go('board'); }; host.append(x); Snd.play(up ? 'fanfare' : 'item', 1); if (up) FX.burst(innerWidth / 2, innerHeight * .6, { n: 24, v: 420 });
  },
  bye() { const m = BOARD.me(); if (!m) return; S0.bd = null; BOARD.d = null; store(BKEEP, null); store(BGONE, m); BOARD.sync(); },
});
/* ---- picking a name: you type it onto a licence plate ---- */
const namer = done => {
  const b = S0.bd, first = !b;
  openOvl(`<div class="dlg namer" role="dialog" aria-label="Your driver name"><h2>${first ? 'Pick a driver name' : b.down ? 'Pick a new name' : 'Change your name'}</h2><p>${b && b.down ? 'Other drivers reported your last name, so it came down. Your km are safe.' : 'Everyone who plays can see it, along with your vehicle and your km. Don\'t use your full name.'}</p><form><label class="plt"><small>Shoulder Check</small><input id="nm" maxlength="14" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Your name" aria-label="Driver name" aria-describedby="ne" value="${b && !b.down ? esc(b.name) : ''}"></label><p id="ne" role="status"></p><button class="btn full" id="ng">${first ? 'Join the leaderboard' : 'Save'}</button></form><button class="btn w full" data-x>${first ? 'Not now' : 'Never mind'}</button></div>`);
  const i = $('#nm', ovl), e = $('#ne', ovl), g = $('#ng', ovl), t = g.textContent, say = x => { e.textContent = x; Snd.play('bump'); buzz([30, 40, 30]); const p = $('.plt', ovl); p.classList.remove('no'); void p.offsetWidth; p.classList.add('no'); };
  i.oninput = () => { e.textContent = ''; }; setTimeout(() => { if (i.isConnected) i.focus(); }, 80);
  $('form', ovl).onsubmit = async ev => {
    ev.preventDefault(); const n = i.value.trim(); if (!n) { say('Type a name first.'); return; } if (b && n === b.name) { closeOvl(); return; } Snd.init(); g.disabled = true; g.textContent = 'Checking'; let r; try { r = first ? await post('join', { ...BOARD.mine(), name: n }) : await post('name', { ...BOARD.me(), name: n }); } catch (x) { r = null; }
    if (!i.isConnected) { if (r && r.ok && first) { S0.bd = { id: r.id, key: r.key, name: r.name }; BOARD.take(r); flush(); } return; } g.disabled = false; g.textContent = t; if (!r || !r.ok) { say(r && WHYNOT[r.err] || NONET); return; }
    if (first) S0.bd = { id: r.id, key: r.key, name: r.name }; BOARD.take(r); flush(); i.blur(); closeOvl(true); Snd.play('fanfare'); FX.rain(); done && done();
  };
};
/* ---- the screen ---- */
const lbRow = (x, rank, mine) => `<button class="lr ${mine ? 'mine' : ''}" data-id="${esc(x.id)}"><span class="rk">${fmt(rank)}</span>${vehSvg(VEHICLES[x.car] ? x.car : 'rust')}<b>${esc(x.name)}</b><em>${fmt(x.km)} km</em></button>`;
const podium = (l, mine) => `<div class="pod">${[1, 0, 2].map(i => { const x = l[i]; return `<div class="ps p${i + 1}">${x ? `<button data-id="${esc(x.id)}" class="${x.id === mine ? 'mine' : ''}" aria-label="${ord(i + 1)}, ${esc(x.name)}, ${fmt(x.km)} km">${vehSvg(VEHICLES[x.car] ? x.car : 'rust', TOPPERS[x.top] ? x.top : '')}<span class="pb"><i>${i + 1}</i><b>${esc(x.name)}</b><em>${fmt(x.km)} km</em></span></button>` : `<div class="pb none"><i>${i + 1}</i><b>Open spot</b></div>`}</div>`; }).join('')}</div>`;
Views.board = v => {
  const my = token, alive = () => token === my; BOARD.dot = false; let asked = false;
  v.innerHTML = '<main class="bd"><header class="bhead"><h1 data-focus tabindex="-1">Leaderboard</h1><p id="bs"></p></header><div class="seg" role="tablist"><button role="tab" data-t="week">This week</button><button role="tab" data-t="ever">All time</button></div><div id="bb"></div></main>';
  const find = id => { for (const k of [BOARD.tab]) for (const l of [BOARD.d[k].top, BOARD.d[k].near || []]) { const x = l.find(y => y.id === id); if (x) return x; } return null; };
  const card = id => { const x = find(id), me = S0.bd && id === S0.bd.id; if (!x) return; tap(); if (me) { namer(draw); return; }
    openOvl(`<div class="dlg who" role="dialog" aria-label="${esc(x.name)}">${vehSvg(VEHICLES[x.car] ? x.car : 'rust', TOPPERS[x.top] ? x.top : '')}<h2>${esc(x.name)}</h2><p>${fmt(x.km)} km ${BOARD.tab === 'week' ? 'this week' : 'in all'}. Drives the ${VEHICLES[x.car] ? VEHICLES[x.car].n : 'Rust Bucket'}.</p><button class="btn full" data-x>Close</button>${S0.bd ? '<button class="lk" id="rp">Report this name</button>' : ''}</div>`);
    if ($('#rp', ovl)) $('#rp', ovl).onclick = async () => { tap(); const b = $('#rp', ovl); b.disabled = true; try { const r = await post('report', { ...BOARD.me(), who: id }); b.outerHTML = r.ok ? '<p class="thx">Thanks. If the name is bad, it comes down.</p>' : `<p class="thx">${NONET}</p>`; } catch (e) { b.outerHTML = `<p class="thx">${NONET}</p>`; } }; };
  const draw = () => {
    if (!alive()) return; const d = BOARD.d, b = d && d[BOARD.tab], me = S0.bd, box = $('#bb', v); $$('.seg button', v).forEach(x => x.setAttribute('aria-selected', x.dataset.t === BOARD.tab)); drawNav('board');
    $('#bs', v).textContent = !d ? '' : BOARD.tab === 'week' ? d.left === 1 ? 'Last day. It starts over at midnight.' : `${d.left} days left. It starts over on Monday.` : 'Every km since they left Winnipeg.';
    const off = asked && !BOARD.ok ? `<p class="bnote">${d ? `Can't get the newest scores right now. These are from ${new Date(BOARD.at || d.at).toLocaleString('en-CA', { weekday: 'short', hour: 'numeric', minute: '2-digit' }).replace(/\.$/, '')}.` : NONET}${me ? ' Your km still count, and go up when you\'re back online.' : ''}<button class="lk" id="ba">Try again</button></p>` : '';
    const join = me && !me.down ? '' : `<section class="panel joinp"><h2>${me ? 'Pick a new name' : 'Get on the board'}</h2><p>${me ? 'Other drivers reported your last name, so it came down. Your km are safe.' : 'Every right answer is a km. Pick a driver name to put yours up.'}</p><button class="btn full" id="bj">Pick a name</button></section>`;
    if (!d) { box.innerHTML = (off || '<p class="bnote">Getting the scores</p>') + join; } else {
      const rank = i => { let r = i; while (r > 0 && b.top[r - 1].km === b.top[i].km) r--; return r + 1; }, mid = me && me.id, near = b.near ? `<p class="gap" aria-hidden="true"></p>${b.near.map(x => lbRow(x, 0, x.id === mid)).join('')}` : '';
      box.innerHTML = off + podium(b.top, mid) + (me && me.down ? join : '') + (me ? '' : join) + (b.rank && BOARD.tab === 'week' ? `<p class="stand">${BOARD.line(b)}</p>` : me && !b.rank && BOARD.tab === 'week' ? '<p class="stand">You haven\'t driven yet this week. One right answer puts you on the board.</p>' : '') + `<div class="rows">${b.top.slice(3).map((x, i) => lbRow(x, rank(i + 3), x.id === mid)).join('')}${near}</div>${me ? `<p class="note">You drive as <b>${esc(me.name)}</b>.<br><button id="bn">Change my name</button> <button id="bl">Leave the leaderboard</button></p>` : ''}`;
      /* neighbours further down: count out from your own rank */
      if (b.near) { const rs = $$('.rows .gap~.lr', v), at = b.near.findIndex(x => x.id === mid); rs.forEach((r, i) => { let k = b.rank + (i - at); if (b.near[i].km === b.km) k = b.rank; $('.rk', r).textContent = fmt(k); }); }
    }
    $$('[data-id]', box).forEach(x => x.onclick = () => card(x.dataset.id)); const on = (id, f) => { const x = $(id, v); if (x) x.onclick = () => { tap(); f(); }; };
    on('#bj', () => namer(draw)); on('#bn', () => namer(draw)); on('#ba', () => { asked = false; draw(); load(); });
    on('#bl', () => { openOvl('<div class="dlg" role="dialog" aria-label="Leave the leaderboard?"><h2>Leave the leaderboard?</h2><p>Your name and km come off the board. Everything else in the game stays.</p><button class="btn full" data-x>Stay</button><button class="btn r full" id="ly">Leave</button></div>'); $('#ly', ovl).onclick = async () => { tap(); const b2 = $('#ly', ovl); b2.disabled = true; let ok = false; try { ok = (await post('leave', BOARD.me())).ok; } catch (e) {} if (!ok) { b2.textContent = 'Can\'t do that offline'; return; } S0.bd = null; flush(); closeOvl(true); await BOARD.sync(); draw(); }; });
  };
  /* the quiet refresh leaves the page alone unless something changed, so it never pulls a button out from under a thumb */
  const face = () => JSON.stringify([BOARD.ok, BOARD.d && { ...BOARD.d, at: 0 }, S0.bd && [S0.bd.name, S0.bd.down]]), load = async () => { const was = asked && face(); await BOARD.sync(); asked = true; if (was !== face()) draw(); };
  $$('.seg button', v).forEach(x => x.onclick = () => { tap(); BOARD.tab = x.dataset.t; draw(); }); draw(); load(); const t = setInterval(() => { if (!document.hidden && ovl.hidden) load(); }, 45e3); return () => clearInterval(t);
};
/* keep up without being asked: when the game opens, comes back, or finds internet again */
const catchUp = () => { if (S0.bd && !document.hidden && Date.now() - BOARD.at > 6e4 && !['play', 'mock', 'drill'].includes(cur)) BOARD.sync().then(r => { if (r && cur === 'home') BOARD.home(view); }); };
document.addEventListener('visibilitychange', catchUp); addEventListener('online', catchUp);
