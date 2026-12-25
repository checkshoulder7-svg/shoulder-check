// Filling the whole screen, and getting it back. Phones forget: coming back from the recent apps can leave the bars showing, or a strip beside the camera.
const D = document, UA = navigator.userAgent, root = D.documentElement, app = /CornerLotApp/.test(UA), droid = /Android/.test(UA)
const el = () => D.fullscreenElement || D.webkitFullscreenElement, mode = m => matchMedia(`(display-mode: ${m})`).matches
const typing = () => { const a = D.activeElement; return !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName) }
const cut = () => !typing() && (screen.height - innerHeight > 6 || screen.width - innerWidth > 6) // the page is meant to have it all, but something is being kept back
let want = droid && !app, seen = 0, tried = false, told = () => {}
export const isFull = () => app || !!el() || mode('fullscreen')
export const canFull = () => !app && !!(D.fullscreenEnabled || D.webkitFullscreenEnabled) && (!!el() || !mode('fullscreen') || cut())
const ask = () => { const f = root.requestFullscreen || root.webkitRequestFullscreen; try { const p = f.call(root, { navigationUI: 'hide' }); if (p && p.catch) return p.catch(() => {}) } catch {} return Promise.resolve() }
export const fill = () => { if (!canFull()) return; if (!el()) return ask(); if (cut()) { seen = Date.now(); const p = (D.exitFullscreen || D.webkitExitFullscreen).call(D); return Promise.resolve(p).catch(() => {}).then(ask) } }
export const setFull = v => { want = v; if (v) return fill(); if (el()) return (D.exitFullscreen || D.webkitExitFullscreen).call(D) }
export function keepFull(start, changed) { // start: true or false if the player has chosen, otherwise undefined
  if (typeof start === 'boolean') want = start && !app; told = changed || told
  // a browser only allows this right after a tap, so the first tap does it, and so does the first one after coming back
  addEventListener('click', e => {
    if (!want || !canFull() || e.target.closest && e.target.closest('input,[data-a=full]')) return
    if (!isFull()) fill(); else if (cut() && !tried) { tried = true; fill() } // some phones never hand over the strip by the camera, so ask once each time, not at every tap
  }, true)
  for (const t of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(t, () => { if (!el() && D.visibilityState === 'visible' && Date.now() - seen > 1800) want = false; settle(); told() }) // somebody stepped out on purpose: leave it, the menu turns it back on
  const back = () => { if (D.visibilityState !== 'visible') return; seen = Date.now(); tried = false; if (droid && isFull()) nudge(); settle() }
  D.addEventListener('visibilitychange', back); addEventListener('pageshow', e => { if (e.persisted) back() }); addEventListener('orientationchange', settle)
}
// Asking for the area around the camera again gives Android a reason to work the whole screen out afresh.
const tag = D.querySelector('meta[name=viewport]'), cover = tag ? tag.content : ''; let busy = 0
const nudge = () => { if (!tag || busy) return; busy = 1; setTimeout(() => { tag.content = cover.replace('viewport-fit=cover', 'viewport-fit=auto'); setTimeout(() => { tag.content = cover; busy = 0; settle() }, 60) }, 250) }
// The size can arrive late, so look a few times.
const settle = () => { for (const ms of [0, 120, 450, 1100]) setTimeout(() => dispatchEvent(new Event('resize')), ms) }
