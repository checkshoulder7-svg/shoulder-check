// "It's your turn": asking the phone for permission, and handing the table this phone's address for notifications
import { store } from './net.js'
const can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && /^https?:$/.test(location.protocol) && !/CornerLotApp/.test(navigator.userAgent)
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
async function address(server) { // where notifications for this phone go. Made once and kept, or made afresh if the server's key has changed
  const reg = await navigator.serviceWorker.ready, k = (await (await fetch(server + '/push', { cache: 'no-store' })).json()).k; if (!k) throw 0
  let s = await reg.pushManager.getSubscription(); if (s && s.options && s.options.applicationServerKey && b64(s.options.applicationServerKey) !== k) { await s.unsubscribe(); s = null }
  s ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: un64(k) }); return { e: s.endpoint, p: b64(s.getKey('p256dh')), a: b64(s.getKey('auth')) }
}
export const notify = {
  can, get on() { return can && Notification.permission === 'granted' && store.get('push', false) }, get blocked() { return can && Notification.permission === 'denied' },
  async start(server) { // 'on', 'blocked', 'no' or 'failed'. Has to be called from a tap
    const p = await Notification.requestPermission(); if (p !== 'granted') return p === 'denied' ? 'blocked' : 'no'
    try { const a = await address(server); store.set('push', true); return { on: a } } catch { return 'failed' }
  },
  async stop() { store.set('push', false); try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s) await s.unsubscribe() } catch {} },
  async mine(server) { if (!notify.on) return null; try { return await address(server) } catch { return null } },
  async clear() { if (can) try { for (const n of await (await navigator.serviceWorker.ready).getNotifications()) n.close() } catch {} } // they've come: the reminders can go
}
