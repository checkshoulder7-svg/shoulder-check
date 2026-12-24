// Works offline after the first visit, and swaps in a new version when nobody is in the middle of a game.
(function () {
  var deferred, fresh = false
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e })
  window.clInstall = function () { if (!deferred) return false; deferred.prompt(); deferred = null; return true }
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return
  var had = !!navigator.serviceWorker.controller
  function swap() { if (fresh && window.clIdle && clIdle() && document.activeElement.tagName !== 'INPUT') location.reload() }
  navigator.serviceWorker.addEventListener('controllerchange', function () { if (had) { fresh = true; swap() } had = true })
  addEventListener('load', function () { navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (r) { window.clUpdate = function () { r.update().catch(function () {}) }; document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { clUpdate(); swap() } }) }).catch(function () {}) })
  setInterval(swap, 4000)
})()
