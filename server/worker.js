// Nightopoly online: one Durable Object per game, reached by its four-letter code.
import { DurableObject } from 'cloudflare:workers'
import { Room } from '../src/room.js'
import { PROTO, upgrade } from '../src/engine.js'
import { clean, send, publicKey } from './push.js'

const ABC = 'BCDFGHJKLMNPQRSTVWXZ', KEEP = 7 * 864e5
const cors = { 'access-control-allow-origin': '*', 'cache-control': 'no-store' }

export class Table extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'))
    ctx.blockConcurrencyWhile(async () => { const d = await ctx.storage.get('room'); this.code = await ctx.storage.get('code'); if (d && d.S && upgrade(d.S).v === PROTO) this.open(d) }) // a game from an older version can't be carried on
  }
  open(d) {
    const wrap = ws => {
      const at = ws.deserializeAttachment() || {}, put = () => { try { ws.serializeAttachment(at) } catch {} }
      return { ws, get id() { return at.id }, get hi() { return at.hi }, set hi(v) { at.hi = v; put() }, get key() { return at.key }, set key(v) { at.key = v; put() }, get said() { return at.said }, set said(v) { at.said = v; put() }, get faces() { return at.faces }, set faces(v) { at.faces = v; put() },
        setId(id) { at.id = id; put() }, send(o) { try { ws.send(JSON.stringify(o)) } catch {} }, close() { at.shut = true; put(); try { ws.close(1000, 'bye') } catch {} }, get shut() { return at.shut } }
    }
    this.wrap = ws => (ws.cl ||= wrap(ws))
    this.room = new Room({
      conns: () => this.ctx.getWebSockets().filter(w => w !== this.closing && w.readyState === 1).map(this.wrap).filter(c => !c.shut),
      save: data => { this.ctx.storage.put('room', data) },
      wake: ms => { this.ctx.storage.setAlarm(ms === null ? Date.now() + KEEP : Date.now() + ms); this.idle = ms === null; this.ctx.storage.put('idle', ms === null) },
      address: s => clean(s, this.env.PUSH_TEST),
      push: (sub, msg, gone) => { if (this.env.VAPID) this.ctx.waitUntil(send(this.env.VAPID, sub, { ...msg, c: this.code }, 86400).then(r => { if (r === 'gone') gone(); else if (r !== 'ok') console.log('notification refused', r) }).catch(() => {})) }
    }, d.S ? d : null, d.seed)
  }
  async claim(code) { // true when this code was free and is now a new game
    if (this.room) return false
    this.code = code; await this.ctx.storage.put('code', code)
    this.open({ seed: crypto.getRandomValues(new Int32Array(1))[0] })
    await this.ctx.storage.put('room', this.room.data()); await this.ctx.storage.put('idle', true)
    await this.ctx.storage.setAlarm(Date.now() + 36e5) // nobody ever sat down
    return true
  }
  async fetch(req) {
    if (this.room && !this.code) { this.code = new URL(req.url).pathname.slice(3); this.ctx.storage.put('code', this.code) } // a game from before notifications
    const [mine, theirs] = Object.values(new WebSocketPair())
    if (!this.room) { theirs.accept(); theirs.send('{"t":"none"}'); theirs.close(1000, 'none'); return new Response(null, { status: 101, webSocket: mine }) }
    if (this.ctx.getWebSockets().length > 24) return new Response('full', { status: 429 })
    this.ctx.acceptWebSocket(theirs)
    return new Response(null, { status: 101, webSocket: mine })
  }
  webSocketMessage(ws, m) {
    if (typeof m !== 'string' || m.length > 4000 || !this.room) return
    let o; try { o = JSON.parse(m) } catch { return }
    this.room.message(this.wrap(ws), o, Date.now())
  }
  webSocketClose(ws) { const id = this.wrap?.(ws).id; this.closing = ws; try { ws.close(1000) } catch {} if (this.room) this.room.closed(id, Date.now()); this.closing = null }
  webSocketError(ws) { this.webSocketClose(ws) }
  async alarm() {
    if (!this.room) return
    if (await this.ctx.storage.get('idle') && !this.ctx.getWebSockets().length) { await this.ctx.storage.deleteAll(); this.room = null; return }
    if (await this.ctx.storage.get('idle')) return this.ctx.storage.setAlarm(Date.now() + KEEP)
    this.room.tick(Date.now())
  }
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url), m = u.pathname.match(/^\/t\/([A-Z]{4})$/)
    if (req.method === 'OPTIONS') return new Response(null, { headers: { ...cors, 'access-control-allow-methods': 'POST', 'access-control-max-age': '86400' } })
    if (u.pathname === '/new' && req.method === 'POST') {
      if (env.LIMIT && !(await env.LIMIT.limit({ key: req.headers.get('cf-connecting-ip') || 'x' })).success) return new Response('{"x":"Too many new games. Wait a minute."}', { status: 429, headers: cors })
      for (let i = 0; i < 8; i++) {
        const code = [...crypto.getRandomValues(new Uint8Array(4))].map(n => ABC[n % 20]).join('')
        if (await env.TABLE.getByName(code).claim(code)) return Response.json({ code }, { headers: cors })
      }
      return new Response('{"x":"No free codes. Try again."}', { status: 503, headers: cors })
    }
    if (u.pathname === '/push') return Response.json({ k: env.VAPID ? publicKey(env.VAPID) : null }, { headers: cors }) // the public half of the key notifications are signed with
    if (m && req.headers.get('upgrade') === 'websocket') return env.TABLE.getByName(m[1]).fetch(req)
    return new Response('Nightopoly game server', { headers: cors })
  }
}
