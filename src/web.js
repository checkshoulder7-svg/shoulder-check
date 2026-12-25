// Works offline after the first visit, and swaps in a new version when nobody is in the middle of a game.
(function () {
  var deferred, fresh = false
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e })
  window.clInstall = function () { if (!deferred) return false; deferred.prompt(); deferred = null; return true }
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return
  var had = !!navigator.serviceWorker.controller, reg, asked = 0
  function swap() { if (fresh && window.clIdle && clIdle() && document.activeElement.tagName !== 'INPUT') location.reload() }
  navigator.serviceWorker.addEventListener('controllerchange', function () { if (had) { fresh = true; swap() } had = true })
  // Asks for a new version every time the game is opened, comes back into view or returns to its opening screen. Browsers don't reliably look by themselves.
  window.clUpdate = function (now) { if (!reg || (!now && Date.now() - asked < 8000)) return; asked = Date.now(); reg.update().catch(function () {}) }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { clUpdate(); swap() } })
  addEventListener('load', function () { navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (r) { reg = r; clUpdate() }).catch(function () {}) })
  setInterval(function () { if (document.visibilityState === 'visible' && window.clIdle && clIdle() && Date.now() - asked > 120000) clUpdate(); swap() }, 4000)
})()
