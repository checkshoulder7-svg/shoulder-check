// run once from a temporary Worker: sends a real notification through Mozilla's own service and opens it at the other end
import { send, publicKey, clean } from '../server/push.js'
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), un = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), te = new TextEncoder()
const cat = (...a) => new Uint8Array(a.flatMap(x => [...x]))
async function hk(salt, ikm, info, n) { const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, n * 8)) }
export default { async fetch() {
  const log = []; try {
    const jwk = JSON.stringify(await crypto.subtle.exportKey('jwk', (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])).privateKey))
    const me = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), pub = new Uint8Array(await crypto.subtle.exportKey('raw', me.publicKey)), auth = crypto.getRandomValues(new Uint8Array(16))
    const r = await fetch('https://push.services.mozilla.com/', { headers: { upgrade: 'websocket', 'sec-websocket-protocol': 'push-notification' } }), ws = r.webSocket; if (!ws) return new Response('no socket ' + r.status); ws.accept()
    const q = [], w = []; ws.addEventListener('message', e => { const m = JSON.parse(e.data); w.length ? w.shift()(m) : q.push(m) }); const next = () => q.length ? q.shift() : Promise.race([new Promise(r => w.push(r)), new Promise((_, x) => setTimeout(() => x(new Error('nothing came')), 12000))])
    ws.send(JSON.stringify({ messageType: 'hello', use_webpush: true, broadcasts: {} })); log.push('hello ' + (await next()).status)
    ws.send(JSON.stringify({ messageType: 'register', channelID: crypto.randomUUID(), key: publicKey(jwk) })); const g = await next(); log.push('register ' + g.status)
    const sub = clean({ e: g.pushEndpoint, p: b64(pub), a: b64(auth) }); log.push('address accepted ' + !!sub)
    log.push('sent ' + await send(jwk, sub, { t: 'It\u2019s your turn, Bob', b: 'Round 3.', c: 'ABCD' }, 86400)); const n = await next(), d = un(n.data), salt = d.slice(0, 16), kl = d[20], as = d.slice(21, 21 + kl)
    const sh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', as, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, me.privateKey, 256)), ikm = await hk(auth, sh, cat(te.encode('WebPush: info\0'), pub, as), 32)
    const k = await crypto.subtle.importKey('raw', await hk(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['decrypt']), o = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: await hk(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12) }, k, d.slice(21 + kl)))
    log.push('arrived ' + new TextDecoder().decode(o.slice(0, -1))); ws.send(JSON.stringify({ messageType: 'unregister', channelID: n.channelID })); const other = JSON.stringify(await crypto.subtle.exportKey('jwk', (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])).privateKey)); log.push('with somebody else\u2019s key: ' + await send(other, sub, { t: 'x' }, 60)); await new Promise(r => setTimeout(r, 1500)); log.push('after leaving: ' + await send(jwk, sub, { t: 'x' }, 60)); ws.close()
  } catch (e) { log.push('ERROR ' + e.stack) } return new Response(log.join('\n')) } }
