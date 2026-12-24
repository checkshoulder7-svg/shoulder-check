import * as G from './engine.js'
import { SAYS } from './room.js'
import { store, online, newOnline, local, guest } from './net.js'
import * as R from './rtc.js'
import { COLORS, CNAMES, glyph, icon, spaceIcon, floors, die } from './art.js'
import { play, buzz, sound, wake } from './sound.js'
import qrcode from 'qrcode-generator'
import jsQR from 'jsqr'

const SERVER = window.CL_SERVER || __SERVER__, SITE = __SITE__
const app = document.getElementById('app'), $ = q => app.querySelector(q), $$ = q => [...app.querySelectorAll(q)]
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const m$ = n => (n < 0 ? '\u2212$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-CA')
const wait = ms => new Promise(r => setTimeout(r, ms))
const B = G.BOARD

let name = store.get('name', ''), screen = 'home', link = null, S = null, D = null, you = null, seats = false, skew = 0
let sheet = null, queue = [], busy = false, show = {}, picks = null, inv = null, cam = null, tellT, lost = 0, pend = false, seenOffer = 0

const me = () => D && G.P(D, you), col = p => COLORS[p.c]
const disc = (p, x = '') => `<span class="disc" style="--c:${col(p)};${x}">${esc([...p.name][0].toUpperCase())}</span>`
const nm = p => p.id === you ? 'You' : esc(p.name)
const verb = (p, a, b) => p.id === you ? `You ${a}` : `${esc(p.name)} ${b}`

function tell(x) { let t = document.getElementById('toast'); t.innerHTML = `<span role="status">${esc(x)}</span>`; clearTimeout(tellT); tellT = setTimeout(() => (t.innerHTML = ''), 2600 + x.length * 25) }
function put(el, html) { if (el && el._h !== html) { el._h = html; el.innerHTML = html } }

// ---------- home ----------
let trip
function home() {
  leaveCam(); screen = 'home'; S = D = null; you = null; sheet = null; queue = []; clearInterval(trip)
  const solo = store.get('solo'), last = store.get('last'), lan = store.get('lan')
  const again = [
    last && Date.now() - last.at < 6 * 864e5 ? ['re-online', `Back to game ${last.code}`] : null,
    lan && lan.S.phase === 'play' ? ['re-lan', 'Carry on hosting the Wi-Fi game'] : null,
    solo && solo.S.phase === 'play' ? ['re-solo', `Carry on against the computer, round ${solo.S.round}`] : null
  ].filter(Boolean)
  app.innerHTML = `<div class="page home"><div class="elbow"><h1>Corner<br>Lot</h1></div>
  <div class="stack">${again.map(a => `<button class="btn go" data-a="${a[0]}">${a[1]}</button>`).join('')}
  <div class="field"><label for="nm">Your name</label><input id="nm" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="${esc(name)}"></div>
  <button class="btn ${again.length ? '' : 'go'}" data-a="new">Start an online game</button>
  <button class="btn" data-a="join">Join with a code</button>
  <div class="row"><button class="btn sm" data-a="lan">Same Wi\u2011Fi, no internet</button><button class="btn sm" data-a="solo">Play the computer</button></div>
  <div class="row"><button class="btn sm quiet" data-a="rules">How to play</button>${installable() ? '<button class="btn sm quiet" data-a="install">Put it on your phone</button>' : ''}</div></div></div><div id="toast"></div>`
  elbow()
}
function elbow() {
  const box = $('.elbow'), W = box.clientWidth, H = box.clientHeight, g = 6, s = (W - g * 3) / 4
  const n = Math.max(3, Math.round((H - 14) / (s * 1.1 + g))), h = (H - 14 - g * (n - 1)) / n
  const T = []; for (let c = 0; c < 4; c++) T.push([c * (s + g), 14]); for (let r = 1; r < n; r++) T.push([3 * (s + g), 14 + r * (h + g)])
  const own = { 1: 1, 3: 0, 5: 3 }
  box.insertAdjacentHTML('afterbegin', T.map((t, i) => `<i class="et${own[i] !== undefined ? ' big' : ''}" style="left:${t[0]}px;top:${t[1]}px;width:${s}px;height:${h}px;--c:${COLORS[own[i] || 0]}"></i>`).join('') + `<span class="disc" style="--c:${COLORS[2]}">${esc((G.cleanName(name) || 'C')[0].toUpperCase())}</span>`)
  const d = box.querySelector('.disc'); let k = 0
  const at = i => { d.style.left = T[i][0] + s / 2 - 15 + 'px'; d.style.top = T[i][1] + h / 2 - 15 + 'px' }
  at(0); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) trip = setInterval(() => { if (screen !== 'home' || !d.isConnected) return clearInterval(trip); k = (k + 1) % T.length; if (!k) { d.style.transition = 'none'; at(0); d.offsetWidth; d.style.transition = '' } else at(k) }, 900)
}
const standalone = () => navigator.standalone || matchMedia('(display-mode:standalone)').matches || window.CL_APP || /CornerLotApp/.test(navigator.userAgent)
const installable = () => !standalone() && /^https?:/.test(location.protocol)
function needName(then) { const v = G.cleanName($('#nm') ? $('#nm').value : name); if (!v) { tell('Type your name first.'); $('#nm') && $('#nm').focus(); return } name = v; store.set('name', v); then() }

function page(title, html, back = 'home') { clearInterval(trip); app.innerHTML = `<div class="page"><div class="head"><button class="iconb" data-a="${back}" aria-label="Back">${icon('back')}</button><h2>${title}</h2></div>${html}</div><div id="toast"></div>` }
function joinPage(code = '') {
  screen = 'join'
  page('Join a game', `<div class="stack" style="margin-top:22px"><input id="cd" class="code" style="width:100%;outline:none;text-transform:uppercase" maxlength="4" placeholder="CODE" aria-label="Four-letter code" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" value="${code}">
  <p class="muted" style="line-height:1.4;margin-bottom:12px">The four letters are on your friend\u2019s screen.</p>
  ${name ? '' : '<div class="field"><label for="nm">Your name</label><input id="nm" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false"></div>'}
  <button class="btn go" data-a="join-go">Join</button></div>`)
  $(code && !name ? '#nm' : '#cd').focus()
}

// ---------- connecting ----------
const on = {
  up() { lost = 0; netBar() }, down(final) { lost = final ? 2 : 1; netBar() },
  msg(m) {
    if (m.t === 's') { skew = m.now - Date.now(); you = m.you; seats = !m.you; pend = false; S = m.s; if (link && link.kind === 'online') store.set('last', S.phase === 'over' ? undefined : { code: link.code, at: Date.now() }); arrive(m.s) }
    else if (m.t === 'err') { pend = false; tell(m.x); render() }
    else if (m.t === 'say') said(m)
    else if (m.t === 'none') { quit(); store.set('last', undefined); joinPage(); tell('No game has that code. Check the letters with your friend.') }
    else if (m.t === 'old') { quit(); home(); tell(m.newer ? 'There\u2019s a newer version of the game. Close it and open it again.' : 'This phone has a newer version than the game you\u2019re joining.'); if (m.newer && window.clUpdate) window.clUpdate() }
    else if (m.t === 'bye') { const k = link && link.kind; quit(k === 'guest'); home(); tell(m.x) }
  }
}
function netBar() { let n = document.getElementById('net'); if (!lost || screen === 'home') { n && n.remove(); return } if (!n) { n = document.createElement('div'); n.id = 'net'; app.append(n) } n.textContent = lost === 2 ? 'Lost the phone that\u2019s hosting' : 'Reconnecting\u2026' }
function quit(end) { if (link) { link.close(end); link = null } if (inv) { inv = null } lost = 0; netBar(); S = D = null; awake(false) }
function goOnline(code) { quit(); page('Joining ' + code, '<p class="muted" style="margin-top:22px">Finding the table\u2026</p>'); screen = 'wait'; link = online(SERVER, code, name, on) }
async function startOnline(b) {
  b.disabled = true; b.textContent = 'Setting up\u2026'
  try { goOnline(await newOnline(SERVER)) } catch (e) { b.disabled = false; b.textContent = 'Start an online game'; tell(navigator.onLine === false ? 'You\u2019re offline. Same Wi\u2011Fi and computer games still work.' : e.message.length < 60 && / /.test(e.message) && !/fetch|load/i.test(e.message) ? e.message : 'Couldn\u2019t reach the game server. Check your internet and try again.') }
}
function startLocal(kind, saved) { quit(); screen = 'wait'; link = local(kind, name, on, saved); if (kind === 'solo' && !saved) { setTimeout(() => { for (let i = 0; i < 3; i++) link.send({ t: 'a', a: { t: 'bot' } }) }, 0) } }
let lock
async function awake(v) { try { if (v && !lock && navigator.wakeLock && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => (lock = null)) } else if (!v && lock) { lock.release(); lock = null } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && link) awake(true) })
const go = a => { if (pend && a.t !== 'bid') return; if (link && link.send({ t: 'a', a })) { pend = true; setTimeout(() => (pend = false), 1500); return true } tell('Not connected right now. Hang on a second.') }

// ---------- what just happened ----------
function arrive(s) {
  awake(true)
  if (s.phase === 'lobby') { queue = []; D = s; picks = null; if (screen !== 'lan' && screen !== 'scan') lobby(); else lanCount(); return }
  if (screen !== 'game') { queue = []; if (screen === 'lan' || screen === 'scan') { leaveCam(); inv = null } D = clone(s); openGame(); if (s.phase === 'over') render(); return }
  queue.push(s); if (!busy) run()
}
const clone = s => JSON.parse(JSON.stringify(s))
async function run() {
  busy = true
  while (queue.length && screen === 'game') {
    const s = queue.shift(), quick = queue.length > 2 || document.visibilityState !== 'visible' || s.seq > D.seq + 1 || s.seq < D.seq
    if (!quick && s.seq === D.seq + 1) { show.play = s; for (const e of s.ev) { await step(e, s); if (screen !== 'game' || queue.length > 3) break } }
    if (screen !== 'game') break
    show = { last: show.last }; D = clone(s); offers(); render()
  }
  busy = false
}
function delta(id, n) {
  const el = $(`[data-p="${id}"]`); if (!el) return
  const d = document.createElement('span'); d.className = 'dl num' + (n < 0 ? ' neg' : ''); d.textContent = (n < 0 ? '\u2212' : '+') + '$' + Math.abs(n).toLocaleString('en-CA'); el.append(d); setTimeout(() => d.remove(), 1300)
}
async function step(e, s) {
  const p = e.who && G.P(D, e.who)
  if (e.t === 'turn') { D.turn = s.players.findIndex(q => q.id === e.who); D.step = 'roll'; D.dice = null; D.round = s.round; show = {}; render(); if (e.who === you) { play('turn'); buzz(30) } await wait(200) }
  else if (e.t === 'roll') { show = { rolling: 1, who: e.who }; render(); play('dice'); await wait(640); show = { dice: e.d, who: e.who, land: 1 }; render(); buzz(12); await wait(420) }
  else if (e.t === 'move') {
    const n = Math.min(12, Math.abs(e.n)), k = Math.abs(e.n) / n, d = Math.sign(e.n)
    for (let i = 1; i <= n; i++) { p.pos = ((e.from + Math.round(i * k) * d) % G.N + G.N) % G.N; tokens(); if (i % 2 || n < 5) play('step'); await wait(118) }
    show.at = e.to; render(); await wait(120)
  }
  else if (e.t === 'card') { show = { mail: e.x, who: e.who }; render(); play('card'); await wait(2200) }
  else if (e.t === 'pay') {
    if (e.from) { G.P(D, e.from).cash -= e.n; delta(e.from, -e.n) } if (e.to) { G.P(D, e.to).cash += e.n; delta(e.to, e.n) }
    if (e.from === you) { play('lose'); buzz(25) } else if (e.to === you) play('get')
    if (!show.mail) show.note = e.from && e.to ? `${verb(G.P(D, e.from), 'pay', 'pays')} ${e.to === you ? 'you' : esc(G.P(D, e.to).name)} <b>${m$(e.n)}</b> for ${esc(e.why)}.` : e.from ? `${verb(G.P(D, e.from), 'pay', 'pays')} <b>${m$(e.n)}</b> for ${esc(e.why)}.` : `${verb(G.P(D, e.to), 'collect', 'collects')} <b>${m$(e.n)}</b>${e.why === 'payday' ? ' on payday' : ''}.`
    cash(); stage(); await wait(480)
  }
  else if (e.t === 'tow') { play('tow'); show.note = `${verb(p, 'get', 'gets')} towed to the impound.`; stage(); await wait(350); p.pos = G.IMPOUND; p.held = 1; tokens(); await wait(500) }
  else if (e.t === 'auction') { play('card') }
  else if (e.t === 'bid') { play('bid') }
  else if (e.t === 'sold') { play('sold'); show = { sold: e }; D.auction = null; render(); await wait(1050) }
  else if (e.t === 'buy') { D.lots = { ...D.lots, [e.i]: s.lots[e.i] }; G.P(D, e.who).cash -= e.n; delta(e.who, -e.n); play('buy'); buzz(15); show = { note: `${verb(p, 'buy', 'buys')} <b>${B[e.i].n}</b> for ${m$(e.n)}.`, at: e.i }; D.step = s.step; render(); await wait(480) }
  else if (e.t === 'build') { play('build'); buzz(10); if (e.who !== you) show = { note: e.l > ((D.lots[e.i] || {}).l || 0) ? `${esc(p.name)} puts up a <b>${G.LEVELS[e.l].toLowerCase()}</b> on ${B[e.i].n}.` : `${esc(p.name)} sells a storey on ${B[e.i].n}.`, at: e.i } }
  else if (e.t === 'mort') { play('step'); if (e.who !== you) show = { note: `${esc(p.name)} ${s.lots[e.i].m ? 'mortgages' : 'pays off'} ${B[e.i].n}.` } }
  else if (e.t === 'deal') { play('deal'); buzz(20); const o = G.P(D, e.to); show = { note: `${nm(o)} and ${p.id === you ? 'you' : esc(p.name)} made a trade.` }; tell(`${o.id === you ? 'You' : o.name} and ${p.id === you ? 'you' : p.name} made a trade.`) }
  else if (e.t === 'nope') { if (e.to === you) tell(`${p.name} turned down your offer.`) }
  else if (e.t === 'offer') { if (e.who === you) tell(`Offer sent to ${G.P(D, e.to).name}.`); else if (e.to !== you) show = { note: `${esc(p.name)} makes ${esc(G.P(D, e.to).name)} an offer.` } }
  else if (e.t === 'out') { play('out'); buzz([40, 60, 80]); show = { note: `${verb(p, 'are', 'is')} out of money and out of the game.` }; render(); await wait(1400) }
  else if (e.t === 'climb') { show = { note: `Rents are now <b>${e.n}% higher</b>.${e.stop ? ' No more paydays either.' : ''}` }; stage(); await wait(1400) }
  else if (e.t === 'over') { play('win') }
}
function said(m) { const el = $(`[data-p="${m.who}"]`); if (!el) return; play('say'); el.querySelector('.bub')?.remove(); const b = document.createElement('span'); b.className = 'bub'; b.textContent = SAYS[m.n]; el.append(b); setTimeout(() => b.remove(), 2400) }

// ---------- lobby ----------
const kindName = () => link.kind === 'online' ? 'Online game' : link.kind === 'solo' ? 'Against the computer' : 'Wi\u2011Fi game'
const seg = (k, vals, cur, ro) => `<div class="seg${ro ? ' ro' : ''}" role="radiogroup">${vals.map(([v, t]) => `<button role="radio" aria-checked="${v === cur}" class="${v === cur ? 'on' : ''}" data-a="opt" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`
function lobby() {
  clearInterval(trip); const boss = you === D.host, mine = me(), o = D.opts, top = $('.page.lob') ? $('.page.lob').scrollTop : 0; screen = 'lobby'
  const used = D.players.map(p => p.c)
  app.innerHTML = `<div class="page lob"><div class="head"><button class="iconb" data-a="leave" aria-label="Leave">${icon('back')}</button><h2>${kindName()}</h2></div>
  ${link.kind === 'online' ? `<div class="code">${link.code}</div><p class="muted" style="line-height:1.4;margin-bottom:12px">Friends join with this code, or with your link.</p><button class="btn" data-a="share">Send the link</button>` : ''}
  ${link.kind === 'lan' ? `<button class="btn" style="margin-top:14px" data-a="lan-add" ${D.players.length > 5 ? 'disabled' : ''}>Add a friend\u2019s phone</button>` : ''}
  <div class="plist" style="margin-top:14px;margin-bottom:8px">${D.players.map(p => `<div class="pl">${disc(p, '--s:28px')}<span class="n">${esc(p.name)}</span>${p.away ? `<small>offline</small>` : p.id === you ? '<small>you</small>' : p.id === D.host ? '<small>set it up</small>' : p.bot ? '<small>computer</small>' : ''}${boss && p.id !== you ? `<button class="iconb" data-a="kick" data-id="${p.id}" aria-label="Remove ${esc(p.name)}">${icon('close')}</button>` : ''}</div>`).join('')}
  ${boss && D.players.length < 6 ? `<button class="btn sm quiet" data-a="bot">Add a computer player</button>` : ''}</div>
  ${mine ? `<div class="opt"><span>Your colour</span><div class="sw">${COLORS.map((c, i) => `<button data-a="color" data-c="${i}" class="${mine.c === i ? 'me' : ''}" ${used.includes(i) && mine.c !== i ? 'disabled' : ''} aria-label="${CNAMES[i]}"><i style="--c:${c}"></i></button>`).join('')}</div></div>` : ''}
  <div class="opt"><span>Length</span>${seg('rounds', [[15, 'Short'], [25, 'Medium'], [40, 'Long'], [0, 'To the end']], o.rounds, !boss)}<small>${o.rounds ? `${o.rounds} rounds, then whoever is worth the most wins.` : 'Last one standing. Rents climb after round 15 so it does end.'}</small></div>
  <div class="opt"><span>Starting cash</span>${seg('cash', [[1000, '$1,000'], [1500, '$1,500'], [2500, '$2,500']], o.cash, !boss)}</div>
  <div class="opt"><span>When someone passes on a lot</span>${seg('auction', [[true, 'Auction it'], [false, 'Leave it']], o.auction, !boss)}</div>
  <div class="opt"><span>Long weekend</span>${seg('pot', [[false, 'Just a rest'], [true, 'Wins the fines']], o.pot, !boss)}</div>
  ${link.kind === 'solo' ? '' : `<div class="opt"><span>Turn timer</span>${seg('timer', [[0, 'Off'], [60, '1 minute'], [120, '2 minutes']], o.timer, !boss)}</div>`}
  <div class="foot">${boss ? `<button class="btn go" data-a="start" ${D.players.length < 2 ? 'disabled' : ''}>${D.players.length < 2 ? 'Waiting for friends' : 'Start the game'}</button>` : seats ? '<p class="muted">This game is full.</p>' : `<p class="muted" style="text-align:center;padding:12px 0">${D.host ? esc(G.P(D, D.host).name) : 'Someone'} starts the game.</p>`}</div></div><div id="toast"></div>`
  $('.page.lob').scrollTop = top; netBar()
}
const inviteUrl = () => SITE + '?g=' + link.code
async function share() {
  const u = inviteUrl(), text = `Play Corner Lot with me. The code is ${link.code}.`
  if (navigator.share) { try { await navigator.share({ title: 'Corner Lot', text, url: u }); return } catch (e) { if (e.name === 'AbortError') return } }
  await copy(text + ' ' + u); tell('Link copied. Paste it to your friends.')
}
async function copy(t) { try { await navigator.clipboard.writeText(t); return } catch {} const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy') } catch {} a.remove() }

// ---------- same Wi-Fi ----------
function lanPage() { screen = 'lanhome'; page('Same Wi\u2011Fi, no internet', `<p style="line-height:1.45;margin:14px auto 20px" class="muted">One phone hosts and everyone else scans it. It works on any Wi\u2011Fi or a phone\u2019s hotspot, with no internet at all. Everyone needs the game on their phone first.</p><div class="stack"><button class="btn go" data-a="lan-host">Host on this phone</button><button class="btn" data-a="lan-join">Join a friend\u2019s phone</button></div>`) }
function qr(t) { const q = qrcode(0, 'L'); q.addData(t, 'Byte'); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return `<div class="qr"><svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" fill="#000" role="img" aria-label="Code to scan"><path d="${d}"/></svg></div>` }
async function openCam() { if (cam) return cam; if (!navigator.mediaDevices) throw 0; cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false }); return cam }
function leaveCam() { if (cam) { cam.getTracks().forEach(t => t.stop()); cam = null } }
async function lanAdd() { // the host's half: show a code, then scan the friend's
  screen = 'lan'; page('Add a friend\u2019s phone', '<p class="muted" style="margin-top:14px">Getting ready\u2026</p>', 'lan-back')
  try { await openCam() } catch {} // with the camera on, phones share the plain address that makes this quick
  const my = inv = await R.invite(); leaveCam(); if (screen !== 'lan' || inv !== my) return
  const room = link; let done = false
  my.end = R.attach(link, my); const was = my.ch.onopen
  my.ch.onopen = () => { done = true; was && was(); if (link !== room) return; if (screen === 'lan' || screen === 'scan') { leaveCam(); inv = null; play('deal'); buzz(20); lobby(); tell('They\u2019re in.') } }
  page('Add a friend\u2019s phone', `<ol class="steps" style="margin:10px auto"><li>On their phone: <b>Same Wi\u2011Fi</b>, then <b>Join a friend\u2019s phone</b>.</li><li>They scan this code.</li></ol>${qr(my.code)}<div class="stack" style="margin-top:14px"><button class="btn go" data-a="lan-scan">Now scan their phone</button><button class="btn sm quiet" data-a="copy-code">Copy the code as text instead</button></div>`, 'lan-back')
}
function lanCount() {}
async function scan(title, hint, back, got) {
  screen = 'scan'; page(title, `<p class="muted" style="margin:10px auto;line-height:1.4">${hint}</p><div class="cam"><video playsinline muted autoplay></video></div><div class="stack" style="margin-top:12px"><button class="btn sm quiet" data-a="paste-code">Paste a code instead</button></div>`, back)
  scan.got = got; const v = $('video')
  try { v.srcObject = await openCam(); await v.play() } catch { const c = $('.cam'); if (c) c.outerHTML = '<p style="margin:14px auto;line-height:1.45">The camera is blocked. Allow it for Corner Lot in your phone\u2019s settings, or send each other the code as text.</p>'; return }
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true })
  while (v.isConnected && screen === 'scan') {
    if (v.videoWidth) { const s = Math.min(v.videoWidth, v.videoHeight), k = Math.min(1, 720 / s); c.width = c.height = Math.round(s * k); x.drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, 0, 0, c.width, c.height); const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' }); if (r && R.kindOf(r.data) && await got(r.data)) return }
    await wait(90)
  }
}
const lanScan = () => scan('Scan their phone', 'Their phone now shows a code of its own. Point this one at it.', 'lan-back', async t => { if (!inv) return false; if (R.kindOf(t) !== 'a') return false; let ok; try { ok = await inv.answer(t) } catch { ok = false } if (!ok) return false; buzz(20); leaveCam(); page('Connecting\u2026', '<p class="muted" style="margin-top:14px;line-height:1.45">Keep both phones open. This takes a second or two.</p>', 'lan-back'); screen = 'lan'; const mine = inv; setTimeout(() => { if (inv === mine && screen === 'lan') { tell('That didn\u2019t connect. Check you\u2019re both on the same Wi\u2011Fi.'); lanAdd() } }, 20000); return true })
const lanJoin = () => scan('Join a friend\u2019s phone', 'Point this at the code on the phone that\u2019s hosting.', 'lan', async t => {
  if (R.kindOf(t) !== 'o') { if (R.kindOf(t)) tell('That\u2019s not the host\u2019s code.'); return false }
  const r = await R.reply(t).catch(() => null); if (!r) return false
  buzz(20); leaveCam(); screen = 'lan'; inv = r; r.end = () => r.pc.close(); page('Now show them this', `<p class="muted" style="margin:10px auto;line-height:1.4">On the hosting phone, tap <b>Now scan their phone</b> and point it here.</p>${qr(r.code)}<div class="stack" style="margin-top:14px"><button class="btn sm quiet" data-a="copy-code">Copy the code as text instead</button></div>`, 'lan')
  r.ch.then(ch => { if (inv !== r) return; quit(); play('deal'); screen = 'wait'; link = guest(ch, name, on) }); return true
})

// ---------- the board ----------
const cell = i => i < 8 ? [i, 0] : i < 18 ? [7, i - 7] : i < 26 ? [25 - i, 11] : [0, 36 - i]
function openGame() {
  clearInterval(trip); screen = 'game'; sheet = null; show = {}
  app.innerHTML = `<div id="game"><div id="board">${B.map((b, i) => { const [x, y] = cell(i); return `<button class="sp" data-a="space" data-i="${i}" style="grid-area:${y + 1}/${x + 1}"></button>` }).join('')}<div id="mid"><div class="bar"></div><div class="who"></div><div id="stage"></div><div class="mine"></div><div class="acts"></div></div><div id="tok"></div></div></div><div id="over"></div><div id="sh"></div><div id="toast"></div>`
  $('#tok').innerHTML = D.players.map(p => `<span class="tk" data-t="${p.id}">${disc(p)}</span>`).join('')
  $('#tok').className = 'set'; size(); offers(); render(); netBar(); setTimeout(() => $('#tok') && ($('#tok').className = ''), 60)
}
function size() {
  const g = $('#game'); if (!g) return; const cs = getComputedStyle(g), W = g.clientWidth - parseFloat(cs.paddingLeft) * 2, H = g.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
  let cw = (W - 14) / 8, ch = (H - 22) / 12; ch = Math.min(ch, cw * 1.42); cw = Math.min(cw, ch * 1.16)
  const b = $('#board'); b.style.setProperty('--cw', cw + 'px'); b.style.setProperty('--ch', ch + 'px'); b.style.setProperty('--bw', cw * 8 + 14 + 'px'); b.style.setProperty('--bh', ch * 12 + 22 + 'px'); size.cw = cw; size.ch = ch; tokens()
}
addEventListener('resize', () => { if (screen === 'game') size(); else if (screen === 'home' && document.activeElement?.tagName !== 'INPUT') home() })
function spaces() {
  for (const el of $$('.sp')) {
    const i = +el.dataset.i, b = B[i], L = D.lots[i], o = L && G.P(D, L.o); let h
    if (b.k === 'lot') h = `<span class="top">${glyph(b.g)}${L ? floors(L.l) : ''}</span><span class="nm">${b.n}</span><span class="pr">${!L ? m$(b.p) : L.m ? 'closed' : m$(G.rent(D, i))}</span>`
    else if (b.p) h = `<span class="top">${spaceIcon(b, i)}</span><span class="nm">${b.n.replace(' ', '<br>')}</span><span class="pr">${!L ? m$(b.p) : L.m ? 'closed' : b.k === 'svc' ? '\u00d7' + G.rent(D, i, 1) : m$(G.rent(D, i))}</span>`
    else h = spaceIcon(b, i) + `<span>${b.k === 'mail' ? '' : { ticket: 'Tickets', tax: 'Tax', weekend: 'Weekend' }[b.k] || b.n}</span>`
    put(el, h); el.className = `sp${b.k === 'lot' ? '' : b.p ? ' r' : ' x'}${L ? L.m ? ' mort' : ' own' : ''}${show.at === i ? ' hot' : ''}`
    if (o) el.style.setProperty('--c', col(o))
    el.setAttribute('aria-label', b.n + (o ? `, owned by ${o.name}` : b.p ? `, ${m$(b.p)}` : ''))
  }
}
function tokens() {
  if (!D || screen !== 'game') return; const at = {}
  for (const p of D.players) if (!p.out) (at[p.pos] ||= []).push(p)
  for (const p of D.players) {
    const el = $(`[data-t="${p.id}"]`); if (!el) continue; el.className = 'tk' + (p.out ? ' gone' : '') + (G.cur(D).id === p.id ? ' now' : ''); if (p.out) continue
    const [x, y] = cell(p.pos), g = at[p.pos], k = g.indexOf(p), n = g.length, r = n > 1 ? size.cw * .2 : 0, a = k / n * Math.PI * 2 + .8, px = B[p.pos].p ? size.cw * .2 : 0, py = B[p.pos].p ? size.ch * .2 : 0
    el.style.transform = `translate(${x * (size.cw + 2) + Math.cos(a) * r + px}px,${y * (size.ch + 2) + Math.sin(a) * r + py}px)`; el.style.zIndex = G.cur(D).id === p.id ? 3 : 1
  }
}
const flags = p => (p.held ? icon('impound') : '') + (p.passes ? icon('pass') : '') + (p.away ? icon('off') : p.bot ? icon('bot') : '')
function cash() {
  const k = Math.max(0, D.players.findIndex(p => p.id === you)), others = [...D.players.slice(k), ...D.players.slice(0, k)].filter(p => p.id !== you)
  let w = $('.who'); const ids = others.map(p => p.id).join()
  if (w._ids !== ids) { w._ids = ids; w.innerHTML = others.map(p => `<button class="pr1" data-a="player" data-id="${p.id}" data-p="${p.id}"><span class="z" style="display:contents"></span></button>`).join('') }
  for (const p of others) { const el = w.querySelector(`[data-p="${p.id}"]`); el.className = 'pr1' + (p.out ? ' out' : G.cur(D).id === p.id && D.phase === 'play' ? ' now' : ''); put(el.firstChild, `${disc(p)}<span class="n">${esc(p.name)}</span>${flags(p)}<b class="num">${m$(p.cash)}</b>`) }
  const m = me(), el = $('.mine'); if (!m) { put(el, ''); return }
  if (!el.dataset.p) { el.dataset.p = you; el.innerHTML = '<span class="z" style="display:contents"></span>' } put(el.firstChild, `${disc(m)}<span class="c num">${m.out ? 'Out' : m$(m.cash)}</span>${flags({ ...m, away: 0, bot: 0 })}`)
}
function render() {
  if (screen !== 'game' || !D) return
  put($('.bar'), `<span>Round ${D.round}${D.opts.rounds ? ' of ' + D.opts.rounds : ''}${G.climb(D) > 1 ? `, rents up ${Math.round((G.climb(D) - 1) * 100)}%` : ''}</span>${you && link.kind !== 'solo' ? `<button class="iconb" data-a="saymenu" aria-label="Say something">${icon('chat')}</button>` : ''}<button class="iconb" data-a="menu" aria-label="Menu">${icon('more')}</button>`)
  spaces(); tokens(); cash(); stage(); if (sheet) drawSheet(); if (D.phase === 'over' && !busyOver()) over()
}
const busyOver = () => !!show.play
function rentTable(i) {
  const b = B[i], L = D.lots[i], up = G.climb(D), r = n => m$(Math.round(n * up)), set = L && G.hasSet(D, L.o, i), row = (t, v, on) => `<span class="${on ? 'on' : ''}">${t}</span><b class="num">${v}</b>`
  if (b.k === 'lot') return `<div class="rents">${row('Rent', r(b.r[0]), L && !L.l && !set)}${row('With all three', r(b.r[0] * 2), L && !L.l && set)}${G.LEVELS.slice(1).map((n, k) => row(n, r(b.r[k + 1]), L && L.l === k + 1)).join('')}</div>`
  const c = L ? G.countIn(D, L.o, i) : 0
  if (b.k === 'rink') return `<div class="rents">${[25, 75, 200].map((v, k) => row(['One rink', 'Two rinks', 'All three'][k], r(v), c === k + 1)).join('')}</div>`
  return `<div class="rents">${row('Rent', `${5 * up}\u00d7 the roll`, c === 1)}${row('With both', `${12 * up}\u00d7 the roll`, c === 2)}</div>${i === 10 ? '<p style="font-size:14px">Also collects everyone\u2019s impound fees.</p>' : ''}`
}
const btn = (a, t, c = '', x = '') => `<button class="btn ${c}" data-a="${a}" ${x}>${t}</button>`
const canDo = () => { const m = me(); return G.lotsOf(D, you).some(i => G.canBuild(D, you, i) && m.cash >= B[i].b) }
function stage() {
  const m = me(), c = G.cur(D), mine = c.id === you && m && !m.out, i = c.pos, b = B[i]; let h = '', a = '', low = m && !m.out && D.phase === 'play' ? `<div class="row">${btn('lots', 'My lots', 'sm')}${btn('trade', 'Trade', 'sm', D.auction ? 'disabled' : '')}</div>` : ''
  const due = D.dues[0], dice = d => `<div class="dice">${die(d[0], show.land ? 'land' : '')}${die(d[1], show.land ? 'land' : '')}</div>`
  if (show.rolling) h = `<div class="dice">${die(5, 'roll')}${die(2, 'roll')}</div>`
  else if (show.mail) h = `<p>${G.P(D, show.who).id === you ? 'You open the mail' : esc(G.P(D, show.who).name) + ' opens the mail'}</p><div class="mail">${esc(show.mail)}</div>`
  else if (show.sold) h = show.sold.who ? `<h3>Sold to ${show.sold.who === you ? 'you' : esc(G.P(D, show.sold.who).name)}</h3><p>${B[show.sold.i].n} goes for <b>${m$(show.sold.n)}</b>.</p>` : `<h3>No bids</h3><p>Nobody wants ${B[show.sold.i].n} today.</p>`
  else if (show.dice) h = dice(show.dice) + (show.note ? `<p style="text-align:center">${show.note}</p>` : '')
  else if (show.play) h = show.note ? `<p>${show.note}</p>` : $('#stage')._h || ''
  else if (D.phase === 'over') h = '<h3>Game over</h3>'
  else if (D.auction) {
    const x = D.auction, w = x.by && G.P(D, x.by), out = !m || m.out || x.no.includes(you)
    h = `<p>Auction</p><h3>${B[x.i].n}</h3><div class="bidn num">${x.bid ? m$(x.bid) : 'No bids'}</div><p>${w ? (w.id === you ? 'You have the high bid.' : `${esc(w.name)} has the high bid.`) : `Usually ${m$(B[x.i].p)}.`}</p><div class="time"><i></i></div>`
    if (!out) { const base = Math.max(x.bid, 0), ch = [10, 25, 100].map(n => base + n); a = `<div class="row">${ch.map(n => btn('bid', m$(n), 'go num', `data-n="${n}" ${n > m.cash || x.by === you ? 'disabled' : ''}`)).join('')}</div>${btn('nobid', x.by === you ? 'You\u2019re leading' : 'Drop out', 'sm', x.by === you ? 'disabled' : '')}` } else if (m && !m.out) a = btn('', 'You dropped out', 'sm', 'disabled')
    low = ''
  }
  else if (due) {
    const w = G.P(D, due.who), to = due.to && G.P(D, due.to)
    if (w.id === you) { const short = due.n - m.cash; h = `<h3>You owe ${m$(due.n)}</h3><p>${to ? `To ${esc(to.name)}, for ${esc(due.why)}.` : `For ${esc(due.why)}.`}</p><p class="${short > 0 ? 'bad' : ''}">${short > 0 ? `You\u2019re ${m$(short)} short. ${G.raisable(D, you) >= short ? 'Mortgage lots or sell buildings to cover it.' : 'Even selling everything won\u2019t cover it, unless somebody trades with you.'}` : 'You have enough now.'}</p>`; a = short > 0 ? btn('lots', 'Raise the money', 'go') : btn('settle', `Pay ${m$(due.n)}`, 'go'); low = `<div class="row">${btn('trade', 'Trade', 'sm')}${btn('fold', 'Give up', 'sm')}</div>` }
    else h = `<p>${esc(w.name)} owes <b>${m$(due.n)}</b> and is finding the money.</p>`
  }
  else if (mine && D.step === 'buy') { h = `<h3>${b.n}</h3><p>${b.k === 'lot' ? G.GROUPS[b.g] : b.k === 'rink' ? 'One of three rinks' : 'Service'}</p>${rentTable(i)}`; const ok = m.cash >= b.p; a = btn('buy', ok ? `Buy for ${m$(b.p)}` : `Costs ${m$(b.p)}`, 'go num', ok ? '' : 'disabled') + (ok ? '' : ''); low = `<div class="row">${btn('skip', D.opts.auction ? 'Auction it' : 'Pass', 'sm')}${btn('lots', 'My lots', 'sm')}</div>` }
  else if (mine && D.step === 'roll' && m.held) { h = `<h3>In the impound</h3><p>${m.held >= 3 ? 'Last try. Roll a double, or the $50 fee is due.' : 'Roll a double to drive out, or pay the $50 fee.'}</p>`; a = btn('roll', 'Try for a double', 'go') + `<div class="row">${btn('fee', 'Pay $50', 'sm', m.cash < 50 ? 'disabled' : '')}${m.passes ? btn('pass', 'Use pass', 'sm') : ''}</div>` }
  else if (mine && D.step === 'roll') { h = (D.dbl ? `<h3>Double. Go again.</h3>` : '<h3>Your turn</h3>') + (show.note || show.last ? `<p>${show.note || show.last}</p>` : ''); a = btn('roll', D.dbl ? 'Roll again' : 'Roll', 'go') }
  else if (mine) { h = (D.dice ? `<div class="dice sm">${die(D.dice[0])}${die(D.dice[1])}</div>` : '') + `<h3>${b.n}</h3>` + (show.last ? `<p>${show.last}</p>` : `<p>${restText(b, i)}</p>`) + (canDo() ? '<p>You can build. Open <b>My lots</b>.</p>' : ''); a = btn('end', 'End turn', 'go') }
  else { h = (D.dice ? `<div class="dice sm">${die(D.dice[0])}${die(D.dice[1])}</div>` : '') + `<p>${show.last || ''}</p><p><b>${esc(c.name)}</b> ${c.away ? 'has dropped off. The house plays for them if they don\u2019t come back.' : D.step === 'roll' ? 'is up.' : D.step === 'buy' ? `is looking at ${b.n}.` : 'is finishing up.'}</p>` }
  if (show.note) show.last = show.note
  if (show.play && !D.auction) { a = ''; }
  put($('#stage'), h)
  if (!m && seats && D.phase === 'play') { a = btn('seats', 'Take a seat', 'go'); low = '' }
  const act = a + low; const A = $('.acts'); if (show.play && !show.sold) { $$('.acts [data-a]').forEach(x => { if (!['lots', 'trade'].includes(x.dataset.a)) x.disabled = true }) ; A._h = null } else put(A, act)
  clock()
}
const restText = (b, i) => ({ impound: 'Just visiting.', weekend: 'Nothing to do. Enjoy it.', payday: 'Right on payday.' }[b.k] || (D.lots[i] && D.lots[i].o === you ? 'Your own place.' : D.lots[i] && D.lots[i].m ? 'Mortgaged, so no rent.' : b.p && !D.lots[i] ? 'Still for sale.' : ''))
let clk; function clock() { clearInterval(clk); if (!D.auction) return; const f = () => { const el = $('.time i'); if (!el || !D.auction) return clearInterval(clk); el.style.transform = `scaleX(${Math.max(0, Math.min(1, (D.auction.ends - Date.now() - skew) / 14000))})` }; f(); clk = setInterval(f, 60) }

function over() {
  const o = $('#over'); if (o.innerHTML || !D) return
  const L = D.players.slice().sort((a, b) => a.rank - b.rank), w = L[0]; sheet = null; put($('#sh'), '')
  o.innerHTML = `<div class="page end" style="background:var(--g);z-index:15"><h1>${w.id === you ? 'You win' : esc(w.name) + ' wins'}</h1><p class="muted">${D.opts.rounds && L[1] && !L[1].out ? `Worth the most after ${D.round} rounds.` : `Last one standing in round ${D.round}.`}</p>
  <div class="plist">${L.map((p, i) => `<div class="pl${i ? '' : ' first'}" style="--c:${col(p)}">${i ? disc(p, '--s:28px') : ''}<span class="n">${esc(p.name)}</span><small class="num" style="font-size:16px;font-weight:700;padding-right:12px">${p.out ? 'broke' : m$(p.worth)}</small></div>`).join('')}</div>
  <div class="stack" style="margin-top:auto">${you === D.host ? btn('again', 'Play again', 'go') : `<p class="muted" style="text-align:center">${D.host ? esc(G.P(D, D.host).name) : 'The host'} can start another one.</p>`}${btn('look', 'Look at the board')}${btn('leave-now', 'Leave', 'quiet')}</div></div>`
}

// ---------- sheets ----------
let shAt = null
function open(s) { sheet = s; shAt = null; drawSheet() }
function shut() { sheet = null; const h = $('#sh'); if (h) put(h, '') }
function offers() { const t = D && D.trades.find(t => t.to === you); if (t && t.id > seenOffer && D.phase === 'play') { seenOffer = t.id; play('turn'); buzz(30); if (screen === 'game') open({ k: 'offer', id: t.id }) } }
const tag = i => { const L = D.lots[i], b = B[i], o = G.P(D, L.o); return `<span class="tag${L.m ? ' m' : ''}" style="--c:${col(o)}">${b.k === 'lot' ? glyph(b.g) : spaceIcon(b, i)}</span>` }
const wrap = (t, body, fixed = '') => `<div id="shade" class="${shAt === sheet.k + (sheet.i ?? sheet.id ?? '') ? 'still' : ''}" data-a="shade"><div class="sheet" role="dialog" aria-label="${t.replace(/<[^>]*>/g, '')}"><header><h2>${t}</h2><button class="iconb" data-a="shut" aria-label="Close">${icon('close')}</button></header><div class="in"${fixed ? ' style="padding-bottom:6px"' : ''}>${body}</div>${fixed ? `<div class="fixed">${fixed}</div>` : ''}</div></div>`
const sideTxt = s => { const L = []; if (s.cash) L.push(`<div class="num">${m$(s.cash)}</div>`); for (const i of s.lots) L.push(`<div>${tag(i).replace('class="tag', 'style2 class="tag').replace('style2 ', '')}<span>${B[i].n}</span></div>`); if (s.pass) L.push(`<div>${icon('pass')} Impound pass</div>`); return L.join('') || '<div class="muted">Nothing</div>' }
const setNote = (id, t) => { const f = t.lots.map(i => i), c = { lots: { ...D.lots } }; for (const i of f) c.lots[i] = { ...c.lots[i], o: id }; const k = [...new Set(f.filter(i => G.family(i).every(j => c.lots[j] && c.lots[j].o === id)).map(i => B[i].k === 'lot' ? G.GROUPS[B[i].g] : B[i].k === 'rink' ? 'the rinks' : 'the services'))]; return k.join(' and ') }
function drawSheet() {
  const s = sheet, m = me(); let h = ''; if (!s) return
  if (s.k === 'space') {
    const i = s.i, b = B[i], L = D.lots[i], o = L && G.P(D, L.o)
    if (!b.p) { const T = { payday: 'Passing here or landing here pays $200.', mail: 'Open the mail. It might be good news.', ticket: `Costs ${m$(G.TICKET)}.`, tax: m ? `$20 a lot and $20 a storey, $50 at least. Yours is ${m$(G.taxFor(D, you))} right now.` : '$20 a lot and $20 a storey, $50 at least.', impound: 'Landing here is just a visit. If you get towed you wait here until you roll a double or pay the $50 fee.', weekend: D.opts.pot ? `Whoever lands here takes the fines. There\u2019s ${m$(D.pot)} in it.` : 'Nothing happens here. Enjoy it.', towed: 'Straight to the impound. No payday on the way.' }; h = wrap(b.n, `<p>${T[b.k]}</p>`) }
    else {
      const own = o && o.id === you, act = own ? lotBtns(i, 1) : ''
      h = wrap(b.n, `<p class="muted">${b.k === 'lot' ? G.GROUPS[b.g] + '. ' : ''}${o ? `${own ? 'You own' : esc(o.name) + ' owns'} it${L.m ? ', mortgaged' : ''}.` : `For sale at ${m$(b.p)}.`}</p>${rentTable(i).replace(/font-size:14px/, '')}${b.k === 'lot' ? `<p class="muted">Each storey costs ${m$(b.b)}. ${G.family(i).filter(j => j !== i).map(j => B[j].n).join(' and ')} complete the set.</p>` : ''}`, act || (o && !own && m && !m.out && !D.auction && G.canTrade(D, o.id, i) ? btn('trade-for', 'Offer a trade for it', 'go', `data-i="${i}"`) : ''))
    }
  }
  if (s.k === 'player') { const p = G.P(D, s.id), L = G.lotsOf(D, p.id); h = wrap(esc(p.name), `<p class="muted">${p.out ? 'Out of the game.' : `${m$(p.cash)} in cash, worth ${m$(G.worth(D, p.id))} in all.${p.away ? ' Offline right now.' : p.bot ? ` Played by the ${p.was ? 'house' : 'computer'}.` : ''}`}</p>${L.length ? `<div>${L.map(i => lotRow(i)).join('')}</div>` : p.out ? '' : '<p>No lots yet.</p>'}`, m && !m.out && !p.out && !D.auction ? btn('trade-with', 'Offer a trade', 'go', `data-id="${p.id}"`) : '') }
  if (s.k === 'lots') {
    const L = G.lotsOf(D, you), due = D.dues[0] && D.dues[0].who === you ? D.dues[0] : null
    h = wrap('My lots', `${due ? `<p class="${m.cash < due.n ? 'bad' : ''}">${m.cash < due.n ? `You need ${m$(due.n - m.cash)} more.` : 'That\u2019s enough to cover it.'}</p>` : `<p class="muted">${m$(m.cash)} in cash, worth ${m$(G.worth(D, you))} in all.</p>`}${L.length ? `<div>${L.map(i => lotRow(i, 1)).join('')}</div><p class="muted" style="font-size:14px">Own all three in a set to build. Build evenly, and sell for half. A mortgage pays half the price and stops the rent.</p>` : '<p>Nothing yet. Land on something grey and buy it.</p>'}`, due && m.cash >= due.n ? btn('settle', `Pay ${m$(due.n)}`, 'go') : '')
  }
  if (s.k === 'trade') h = tradeSheet()
  if (s.k === 'offer') { const t = D.trades.find(t => t.id === s.id); if (!t) { shut(); return } const f = G.P(D, t.from), n1 = setNote(you, t.give), n2 = setNote(f.id, t.get), bad = G.tradeProblem(D, t); h = wrap(`${esc(f.name)} wants to trade`, `<div class="deal"><h4>You get</h4>${sideTxt(t.give)}</div><div class="deal"><h4>You give</h4>${sideTxt(t.get)}</div>${n1 ? `<p>This gives you all of ${n1}.</p>` : ''}${n2 ? `<p>This gives ${esc(f.name)} all of ${n2}.</p>` : ''}${bad ? `<p class="bad">${bad}</p>` : ''}`, `<div class="row">${btn('no', 'No thanks', '', `data-id="${t.id}"`)}${btn('yes', 'Take it', 'go', `data-id="${t.id}" ${bad ? 'disabled' : ''}`)}</div>${btn('counter', 'Make a different offer', 'sm quiet', `data-id="${t.id}"`)}`) }
  if (s.k === 'say') h = wrap('Say something', `<div class="chips" style="padding-bottom:6px">${SAYS.map((x, n) => `<button class="chip" style="padding:0 15px" data-a="say" data-n="${n}">${x}</button>`).join('')}</div>`)
  if (s.k === 'menu') h = wrap('Menu', `${link.kind === 'online' ? `<p class="muted">Game code <b style="color:var(--w)">${link.code}</b></p>` : ''}<div class="stack">${link.kind === 'online' ? btn('share', 'Send the link') : ''}${link.kind === 'lan' ? btn('lan-add', 'Reconnect a phone') : ''}${btn('log', 'What\u2019s happened so far')}${btn('rules', 'How to play')}${btn('sound', sound.on ? 'Turn sound off' : 'Turn sound on')}${btn('leave', 'Leave the game')}</div>`)
  if (s.k === 'log') h = wrap('What\u2019s happened', `<div class="logl">${D.log.slice().reverse().map(l => { const p = l.who && G.P(D, l.who); return `<div>${p ? disc(p) : '<span class="disc" style="--c:var(--t2)"></span>'}<span>${esc(l.x)}</span></div>` }).join('')}</div>`)
  if (s.k === 'rules') h = wrap('How to play', RULES)
  if (s.k === 'seats') h = wrap('Take a seat', `<p class="muted">Playing from a different phone? Pick your old seat. You can also take over from the computer.</p><div class="stack">${D.players.filter(p => !p.out && (p.bot || p.away)).map(p => btn('sit', `${disc(p, '--s:26px')} ${esc(p.name)}`, '', `data-id="${p.id}"`)).join('') || '<p>Every seat has somebody in it right now.</p>'}</div>`)
  if (s.k === 'sure') h = wrap(s.t, `<p>${s.x}</p>`, `<div class="row">${btn('shut', s.no)}${btn(s.a, s.yes, 'go')}</div>`)
  let el = $('#sh'); if (!el) { el = document.createElement('div'); el.id = 'sh'; app.append(el) }
  const old = el.querySelector('.in'), y = old ? old.scrollTop : 0; put(el, h); shAt = s.k + (s.i ?? s.id ?? ''); const n = el.querySelector('.in'); if (n && y) n.scrollTop = y
}
function lotRow(i, edit) { const L = D.lots[i], b = B[i]; return `<div class="lr">${tag(i)}<span class="d">${b.n}<small class="num">${L.m ? 'Mortgaged' : (L.l ? G.LEVELS[L.l] + ', rent ' : 'Rent ') + (b.k === 'svc' ? G.rent(D, i, 1) + '\u00d7 the roll' : m$(G.rent(D, i)))}</small></span>${edit ? lotBtns(i) : ''}</div>` }
function lotBtns(i, big) {
  const L = D.lots[i], b = B[i], m = me(), due = D.dues[0] && D.dues[0].who === you, ok = due || (G.cur(D).id === you && !D.dues.length && !D.auction), out = []
  const k = (a, t, on, go) => big ? btn(a, t, go ? 'go' : '', `data-i="${i}" ${on && ok ? '' : 'disabled'}`) : `<button class="mini num${go && on && ok ? ' go' : ''}" data-a="${a}" data-i="${i}" ${on && ok ? '' : 'disabled'}>${t}</button>`
  if (L.m) out.push(k('clear', big ? `Pay it off for ${m$(G.clearCost(i))}` : `Pay off<br>${m$(G.clearCost(i))}`, m.cash >= G.clearCost(i) && !due, !due))
  else {
    if (L.l) out.push(k('sell', big ? `Sell a storey for ${m$(G.sellValue(i))}` : `Sell<br>${m$(G.sellValue(i))}`, G.canSell(D, you, i)))
    else out.push(k('mort', big ? `Mortgage for ${m$(G.mortValue(i))}` : `Mortgage<br>${m$(G.mortValue(i))}`, G.canMort(D, you, i)))
    if (b.k === 'lot' && G.hasSet(D, you, i) && L.l < G.TOP) out.push(k('build', big ? `Build for ${m$(b.b)}` : `Build<br>${m$(b.b)}`, G.canBuild(D, you, i) && m.cash >= b.b && !due, 1))
  }
  return big ? `<div class="row">${out.join('')}</div>${ok ? '' : '<p class="muted" style="text-align:center;font-size:14px">You can do this on your turn.</p>'}` : out.join('')
}
function startTrade(to, lot) { picks = { to, give: { cash: 0, lots: [], pass: 0 }, get: { cash: 0, lots: lot !== undefined ? [lot] : [], pass: 0 } }; open({ k: 'trade' }) }
function tradeSheet() {
  const t = picks, m = me(), all = D.players.filter(p => p.id !== you && !p.out)
  if (!t.to || !all.some(p => p.id === t.to)) return wrap('Trade with\u2026', `<div class="stack" style="padding-bottom:6px">${all.map(p => btn('t-who', `${disc(p, '--s:26px')} ${esc(p.name)}`, '', `data-id="${p.id}"`)).join('')}</div>`)
  const o = G.P(D, t.to), side = (k, p, title) => {
    const L = G.lotsOf(D, p.id), s = t[k]; s.lots = s.lots.filter(i => G.canTrade(D, p.id, i)); s.cash = Math.min(s.cash, p.cash)
    return `<div class="sec">${title}</div><div class="cash">${[-100, -10].map(n => `<button data-a="t-cash" data-k="${k}" data-n="${n}" ${s.cash ? '' : 'disabled'}>\u2212${-n}</button>`).join('')}<b class="num">${m$(s.cash)}</b>${[10, 100].map(n => `<button data-a="t-cash" data-k="${k}" data-n="${n}" ${s.cash < p.cash ? '' : 'disabled'}>+${n}</button>`).join('')}</div><div class="chips">${L.map(i => `<button class="chip${s.lots.includes(i) ? ' on' : ''}" data-a="t-lot" data-k="${k}" data-i="${i}" ${G.canTrade(D, p.id, i) ? '' : 'disabled style="opacity:.35"'}>${B[i].k === 'lot' ? glyph(B[i].g) : `<span style="display:grid;width:16px;overflow:hidden">${spaceIcon(B[i], i).replace('class="ic ', 'width="16" height="16" class="')}</span>`}${B[i].n}</button>`).join('') || `<span class="muted" style="font-size:15px">No lots to trade.</span>`}${p.passes ? `<button class="chip${s.pass ? ' on' : ''}" data-a="t-pass" data-k="${k}">Impound pass</button>` : ''}</div>`
  }
  const e = G.tradeProblem(D, { from: you, to: t.to, give: t.give, get: t.get }), n1 = setNote(you, t.get), n2 = setNote(o.id, t.give)
  return wrap(`Trade with ${esc(o.name)}`, side('get', o, 'You get') + side('give', m, 'You give') + (n1 ? `<p class="muted">You\u2019d own all of ${n1}.</p>` : '') + (n2 ? `<p class="muted">${esc(o.name)} would own all of ${n2}.</p>` : ''), btn('t-send', 'Send the offer', 'go', e || D.auction ? 'disabled' : ''))
}
const RULES = `<div class="steps"><p><b>The idea.</b> Go around the block, buy what you land on, and charge the others rent. Grey is for sale. Colour shows whose it is.</p><p><b>Sets.</b> Lots with the same mark go together. Own all three and the rent doubles, and you can build: duplex, walk\u2011up, mid\u2011rise, tower.</p><p><b>Auctions.</b> Don\u2019t want it? It goes to the highest bidder, and you can bid too.</p><p><b>Rinks and services.</b> Rinks pay more the more you own. Services charge by the dice. The Towing Co. also keeps every impound fee.</p><p><b>Getting towed.</b> Three doubles in a row, a bad letter, or the Towed corner sends you to the impound. Roll a double or pay $50 to leave.</p><p><b>Trades.</b> Offer anyone lots and cash at any time, even when it isn\u2019t your turn.</p><p><b>Running short.</b> Mortgage lots and sell buildings to cover it. If you can\u2019t, you\u2019re out and whoever you owe takes the lot.</p><p><b>Winning.</b> Last one standing, or whoever is worth the most when the rounds run out.</p></div>`

// ---------- taps ----------
const A = {
  home, new: b => needName(() => startOnline(b)), join: () => { const v = G.cleanName($('#nm').value); if (v) { name = v; store.set('name', v) } joinPage() }, rules: () => { sheet = { k: 'rules' }; shAt = null; drawSheet() },
  'join-go'() { const c = $('#cd').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 4) return tell('The code is four letters.'); needName(() => goOnline(c)) },
  're-online'() { needName(() => goOnline(store.get('last').code)) }, 're-solo'() { startLocal('solo', store.get('solo')) }, 're-lan'() { startLocal('lan', store.get('lan')) },
  solo: () => needName(() => startLocal('solo')), lan: () => { leaveCam(); if (inv) { inv.end && inv.end(); inv = null } if (screen !== 'home') return lanPage(); needName(lanPage) }, 'lan-host': () => startLocal('lan'), 'lan-join': lanJoin,
  'lan-add': lanAdd, 'lan-scan': lanScan, 'lan-back'() { leaveCam(); if (inv) { inv.end && inv.end(); inv = null } if (!S) return home(); if (S.phase === 'lobby') { D = S; lobby() } else { D = clone(S); openGame() } },
  async 'copy-code'() { await copy(inv.code); tell('Copied. Send it to the other phone.') }, async 'paste-code'() { let t = ''; try { t = await navigator.clipboard.readText() } catch {} if (!R.kindOf(t)) t = prompt('Paste the code here') || ''; if (R.kindOf(t)) { if (!await scan.got(t)) tell('That code didn\u2019t work.') } else if (t) tell('That isn\u2019t a Corner Lot code.') },
  install: () => { if (window.clInstall && window.clInstall()) return; const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); sheet = { k: 'inst' }; const el = document.createElement('div'); el.id = 'sh'; $('#sh')?.remove(); app.append(el); put(el, wrap('Put it on your phone', ios ? '<ol class="steps"><li>Open this page in <b>Safari</b>.</li><li>Tap <b>Share</b>, then <b>Add to Home Screen</b>.</li><li>Open Corner Lot from its new icon. After that it works with no internet too.</li></ol>' : '<ol class="steps"><li>Open your browser\u2019s menu.</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Open Corner Lot from its new icon. After that it works with no internet too.</li></ol>', !ios && __APK__ ? `<a class="btn" style="color:inherit;text-decoration:none" href="${__APK__}" download>Get the Android app file instead</a>` : '')) },
  share, color: b => go({ t: 'color', c: +b.dataset.c }), kick: b => go({ t: 'kick', id: b.dataset.id }), bot: () => go({ t: 'bot' }), start: () => go({ t: 'start' }),
  opt: b => { let v = b.dataset.v; v = v === 'true' ? true : v === 'false' ? false : +v; go({ t: 'opts', o: { [b.dataset.k]: v } }) },
  leave() { if (screen === 'lobby' && link.kind === 'solo') return A['leave-now'](); open({ k: 'sure', t: 'Leave the game?', x: link.kind === 'solo' ? 'It\u2019s saved. You can carry on from the home screen.' : link.kind === 'lan' && link.room ? 'This phone is hosting, so the game stops for everyone. It\u2019s saved here if you want to carry on.' : screen === 'lobby' ? 'You can come back with the same code.' : link.kind === 'online' ? 'The computer plays your turns until you come back.' : 'The computer plays your turns from here.', no: 'Stay', yes: 'Leave', a: 'leave-now' }) },
  'leave-now'() { const k = link && link.kind, ph = S && S.phase; if (k === 'online' || k === 'guest') { const l = link; l.send({ t: 'leave' }); if (ph !== 'play') store.set('last', undefined) } const end = ph !== 'play'; quit(end); if (end && (k === 'solo' || k === 'lan')) store.set(k, undefined); home() },
  space: b => open({ k: 'space', i: +b.dataset.i }), player: b => open({ k: 'player', id: b.dataset.id }), lots: () => open({ k: 'lots' }), menu: () => open({ k: 'menu' }), log: () => open({ k: 'log' }), saymenu: () => open({ k: 'say' }), seats: () => open({ k: 'seats' }), sit: b => { link.send({ t: 'sit', id: b.dataset.id, name }); shut() },
  say: b => { link.send({ t: 'say', n: +b.dataset.n }); shut() }, sound: () => { sound.set(!sound.on); drawSheet() }, shut, look: () => { $('#over').innerHTML = '<div style="position:absolute;right:14px;bottom:calc(env(safe-area-inset-bottom) + 14px);left:14px;z-index:15;display:grid"><button class="btn go" data-a="standings">Back to the standings</button></div>' }, standings: () => { $('#over').innerHTML = ''; over() }, again: () => go({ t: 'again' }),
  roll: () => go({ t: 'roll' }), buy: () => go({ t: 'buy' }), skip: () => go({ t: 'skip' }), end: () => go({ t: 'end' }), fee: () => go({ t: 'fee' }), pass: () => go({ t: 'pass' }), settle: () => { shut(); go({ t: 'settle' }) }, bid: b => go({ t: 'bid', n: +b.dataset.n }), nobid: () => go({ t: 'nobid' }),
  fold: () => open({ k: 'sure', t: 'Give up?', x: 'You\u2019re out, and whoever you owe takes your lots.', no: 'Keep trying', yes: 'Give up', a: 'fold-now' }), 'fold-now': () => { shut(); go({ t: 'fold' }) },
  build: b => go({ t: 'build', i: +b.dataset.i }), sell: b => go({ t: 'sell', i: +b.dataset.i }), mort: b => go({ t: 'mort', i: +b.dataset.i }), clear: b => go({ t: 'clear', i: +b.dataset.i }),
  trade: () => { const o = D.players.filter(p => p.id !== you && !p.out); startTrade(o.length === 1 ? o[0].id : null) }, 'trade-with': b => startTrade(b.dataset.id), 'trade-for': b => startTrade(D.lots[b.dataset.i].o, +b.dataset.i), 't-who': b => { picks.to = b.dataset.id; drawSheet() },
  't-cash': b => { const s = picks[b.dataset.k], p = b.dataset.k === 'give' ? me() : G.P(D, picks.to); s.cash = Math.max(0, Math.min(p.cash, s.cash + +b.dataset.n)); if (s.cash) picks[b.dataset.k === 'give' ? 'get' : 'give'].cash = 0; drawSheet() },
  't-lot': b => { const s = picks[b.dataset.k], i = +b.dataset.i; s.lots = s.lots.includes(i) ? s.lots.filter(j => j !== i) : [...s.lots, i]; drawSheet() }, 't-pass': b => { const s = picks[b.dataset.k]; s.pass = s.pass ? 0 : 1; drawSheet() },
  't-send': () => { if (go({ t: 'offer', to: picks.to, give: picks.give, get: picks.get })) shut() },
  yes: b => { go({ t: 'yes', id: +b.dataset.id }); shut() }, no: b => { go({ t: 'no', id: +b.dataset.id }); shut() }, counter: b => { const t = D.trades.find(t => t.id === +b.dataset.id); if (!t) return shut(); picks = { to: t.from, give: clone(t.get), get: clone(t.give) }; go({ t: 'no', id: t.id }); open({ k: 'trade' }) }
}
app.addEventListener('click', e => { wake(); const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a; if (a === 'shade') { if (e.target === b) shut(); return } if (A[a]) A[a](b, e) })
app.addEventListener('input', e => { if (e.target.id === 'nm') { const v = G.cleanName(e.target.value); if (v) { name = v; store.set('name', v) } const d = $('.elbow .disc'); if (d) d.textContent = (v || 'C')[0].toUpperCase() } if (e.target.id === 'cd') e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '') })
app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.target.blur(); if (screen === 'join') A['join-go']() } })
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) shut() })
window.clBack = () => { if (sheet) { shut(); return true } if (screen === 'home') return false; if (screen === 'game' || screen === 'lobby') { A.leave(); return true } if (screen === 'lan' || (screen === 'scan' && S)) { A['lan-back'](); return true } home(); return true }
window.clIdle = () => screen === 'home' && !sheet
const q = new URLSearchParams(location.search).get('g'); if (q) history.replaceState(null, '', location.pathname)
home(); if (q && /^[A-Za-z]{4}$/.test(q)) { const c = q.toUpperCase(); if (name) goOnline(c); else joinPage(c) }
if (window.CL_TEST) window.__cl = { get D() { return D }, get S() { return S }, get you() { return you }, get link() { return link }, get screen() { return screen }, set(s) { S = s; D = clone(s); render() }, A, get inv() { return inv }, get busy() { return busy }, open, get scan() { return scan }, R }
