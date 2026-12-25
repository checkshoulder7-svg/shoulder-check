import { Room } from './room.js'
import { PROTO, TOKENS } from './engine.js'
export const store = { get(k, d) { try { const v = localStorage.getItem('cl.' + k); return v === null ? d : JSON.parse(v) } catch { return d } }, set(k, v) { try { v === undefined ? localStorage.removeItem('cl.' + k) : localStorage.setItem('cl.' + k, JSON.stringify(v)) } catch {} } }
export const key = (() => { let k = store.get('key'); if (!k) { k = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''); store.set('key', k) } return k })()
const hi = name => ({ t: 'hi', v: PROTO, p: TOKENS, k: key, name, w: store.get('piece', undefined) })

// Every kind of game looks the same from the screens: link.send(obj), link.close(), and on({...}) for what comes back.
export function online(server, code, name, on) {
  let ws, dead = false, tries = 0, pinger, heard = 0, timer
  const open = () => {
    clearTimeout(timer); if (dead) return
    ws = new WebSocket(server.replace(/^http/, 'ws') + '/t/' + code); const me = ws
    ws.onopen = () => { tries = 0; heard = Date.now(); me.send(JSON.stringify(hi(name))) }
    ws.onmessage = e => { if (me !== ws) return; heard = Date.now(); if (e.data === 'pong') return; const m = JSON.parse(e.data); if (m.t === 'none' || m.t === 'old' || m.t === 'bye') dead = true; if (m.t === 's') on.up(); on.msg(m) }
    ws.onclose = () => { if (me !== ws || dead) return; on.down(); timer = setTimeout(open, Math.min(6000, 400 * 2 ** tries++)) }
  }
  pinger = setInterval(() => { if (!ws || ws.readyState !== 1) return; if (Date.now() - heard > 25000) { const w = ws; ws = null; try { w.close() } catch {} on.down(); open(); return } ws.send('ping') }, 9000)
  const back = () => { if (document.visibilityState === 'visible' && !dead && (!ws || ws.readyState > 1)) { tries = 0; open() } else if (document.visibilityState === 'visible' && ws && ws.readyState === 1) { heard = Math.min(heard, Date.now() - 19000); ws.send('ping') } }
  document.addEventListener('visibilitychange', back); addEventListener('online', back)
  open()
  return { kind: 'online', code, send: m => ws && ws.readyState === 1 ? (ws.send(JSON.stringify(m)), true) : false, close() { dead = true; clearInterval(pinger); clearTimeout(timer); document.removeEventListener('visibilitychange', back); removeEventListener('online', back); setTimeout(() => ws && ws.close(), 150) } }
}
export async function newOnline(server) {
  const r = await fetch(server + '/new', { method: 'POST' }); const j = await r.json(); if (!r.ok) throw new Error(j.x || 'busy'); return j.code
}
// The table lives on this phone: games against the computer, and Wi-Fi games this phone is hosting.
export function local(kind, name, on, saved) {
  const conns = []; let timer, dead = false
  const mk = send => { const c = { id: null, hi: false, send, close() { const i = conns.indexOf(c); if (i >= 0) conns.splice(i, 1); c.shut && c.shut() }, setId(i) { c.id = i } }; conns.push(c); return c }
  const room = new Room({
    conns: () => conns.slice(),
    save: d => { if (!dead) store.set(kind, d) },
    wake: ms => { clearTimeout(timer); if (ms !== null && !dead) timer = setTimeout(() => room.tick(Date.now()), ms) }
  }, saved, crypto.getRandomValues(new Int32Array(1))[0])
  if (saved) { room.S.actAt = Date.now(); room.S.free = 0; for (const c of room.S.claims || []) c.due = Date.now() + 1500; if (room.S.auction) room.S.auction.ends = Date.now() + 10000; for (const p of room.S.players) if (!p.bot) p.away = Date.now() }
  const me = mk(m => queueMicrotask(() => { if (!dead) on.msg(JSON.parse(JSON.stringify(m))) }))
  queueMicrotask(() => { on.up(); room.message(me, hi(name), Date.now()) })
  return {
    kind, room, send: m => { room.message(me, m, Date.now()); return true },
    guest(send, shut) { const c = mk(send); c.shut = shut; return { msg: m => room.message(c, m, Date.now()), gone: () => { const id = c.id, i = conns.indexOf(c); if (i < 0) return; conns.splice(i, 1); room.closed(id, Date.now()) } } },
    close(end) { dead = true; clearTimeout(timer); for (const c of conns.slice()) if (c !== me) { c.send({ t: 'bye', x: 'The phone hosting the game left.' }) } if (end) store.set(kind, undefined) }
  }
}
export function guest(chan, name, on) {
  chan.onmessage = e => { const m = JSON.parse(e.data); if (m.t === 'ping') return; if (m.t === 's') on.up(); on.msg(m) }
  chan.onclose = () => on.down(true)
  const go = () => chan.send(JSON.stringify(hi(name))); chan.readyState === 'open' ? go() : chan.onopen = go
  const beat = setInterval(() => { if (chan.readyState === 'open') chan.send('{"t":"ping"}') }, 4000)
  return { kind: 'guest', send: m => { if (chan.readyState !== 'open') return false; chan.send(JSON.stringify(m)); return true }, close() { clearInterval(beat); chan.onclose = null; setTimeout(() => chan.pc.close(), 200) } }
}
