// Notifications, sent straight from this server to the phone maker's own delivery service (Google, Apple, Mozilla or Microsoft), encrypted so that only the phone can read them (RFC 8291 and 8292).
const te = new TextEncoder(), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), join = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length } return o }
const EC = { name: 'ECDH', namedCurve: 'P-256' }, SIGN = { name: 'ECDSA', namedCurve: 'P-256' }
export const publicKey = jwk => { const k = JSON.parse(jwk); return b64(join(new Uint8Array([4]), un64(k.x), un64(k.y))) }
const HOSTS = /^(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|([\w-]+\.)*push\.apple\.com|([\w-]+\.)+notify\.windows\.com)$/ // nowhere else, whatever a phone claims its address is
export function clean(s, also) {
  try { const u = new URL(s.e); if (!(u.protocol === 'https:' && HOSTS.test(u.hostname)) && !(also && s.e.startsWith(also)) || s.e.length > 1200 || un64(s.p).length !== 65 || un64(s.a).length !== 16) return null; return { e: u.href, p: s.p, a: s.a } } catch { return null }
}
async function hkdf(salt, ikm, info, n) { const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, n * 8)) }
export async function seal(sub, text) {
  const ua = un64(sub.p), me = await crypto.subtle.generateKey(EC, true, ['deriveBits']), pub = new Uint8Array(await crypto.subtle.exportKey('raw', me.publicKey)), salt = crypto.getRandomValues(new Uint8Array(16))
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, EC, false, []) }, me.privateKey, 256)), ikm = await hkdf(un64(sub.a), shared, join(te.encode('WebPush: info\0'), ua, pub), 32)
  const key = await crypto.subtle.importKey('raw', await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']), iv = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12)
  return join(salt, new Uint8Array([0, 0, 16, 0, 65]), pub, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, join(te.encode(text), new Uint8Array([2])))))
}
export async function token(jwk, aud, now = Date.now()) {
  const { kty, crv, x, y, d } = JSON.parse(jwk), k = await crypto.subtle.importKey('jwk', { kty, crv, x, y, d }, SIGN, false, ['sign']), t = b64(te.encode('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(te.encode(JSON.stringify({ aud, exp: Math.floor(now / 1000) + 43200, sub: 'https://corner-lot.shoulder-check.workers.dev/' })))
  return t + '.' + b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, te.encode(t)))
}
// how it went: 'ok', 'gone' when that phone no longer wants them, or the status it answered with
export async function send(jwk, sub, msg, ttl) {
  const r = await fetch(sub.e, { method: 'POST', redirect: 'manual', headers: { authorization: `vapid t=${await token(jwk, new URL(sub.e).origin)}, k=${publicKey(jwk)}`, 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: String(ttl), urgency: 'high' }, body: await seal(sub, JSON.stringify(msg)) })
  return r.ok ? 'ok' : r.status === 404 || r.status === 410 ? 'gone' : r.status
}
