/* start */
/* The phone's Back gesture: closes what's open, asks before leaving a round, then goes home. Returns false when there's nothing left to close. */
const scBack = () => {
  if (!ovl.hidden) { const b = $('[data-x],#no1,#eb', ovl); if (b) b.click(); else if ($('.unbox', ovl)) ovl.click(); else { closeOvl(true); if ($('#dq', view)) go('track', 'road'); } return true; }
  const b = $('#quit,#mq,#dq,#dn', view); if (b) { b.click(); return true; } if (cur !== 'home') { tap(); go('home'); return true; } flush(); return false;
};
const start = data => {
  if (data && data.s && !canStore) S0 = merge(data.s);
  softDefs(); view = $('#view'); hud = $('#hud'); nav = $('#nav'); ovl = $('#ovl'); FX.boot(); view.addEventListener('scroll', topEdge, { passive: true }); for (const k in S0.set) if (k !== 'buzz') Snd.on[k] = S0.set[k];
  addEventListener('keydown', e => { if (e.key === 'Escape' && !ovl.hidden && ovl.querySelector('[data-x]')) { e.stopPropagation(); closeOvl(); } if (e.key === 'Tab' && !ovl.hidden) { const f = $$('button:not([disabled]),textarea,[tabindex="0"]', ovl); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || !ovl.contains(document.activeElement))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && (document.activeElement === z || !ovl.contains(document.activeElement))) { e.preventDefault(); a.focus(); } } }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { flush(); Snd.suspend(); } else Snd.resume(); }); addEventListener('pagehide', flush);
  document.addEventListener('pointerdown', () => Snd.init(), { once: true, capture: true }); document.addEventListener('click', () => Snd.init(), true); document.addEventListener('touchstart', () => {}, { passive: true }); document.addEventListener('dblclick', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault()); /* iPhones nudge the page when the keyboard closes */ addEventListener('focusout', () => setTimeout(() => window.scrollTo(0, 0), 60));
  window.scBack = scBack; try { if (window.top === window) document.addEventListener('click', () => { history.pushState({ sc: 1 }, ''); addEventListener('popstate', () => { if (scBack()) history.pushState({ sc: 1 }, ''); else history.back(); }); }, { once: true }); } catch (e) { /* framed pages keep the browser's own Back */ }
  go('home'); if (window.scStarted) scStarted();
};
try { window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(() => ({ s: S0 })); } catch (e) {}
if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(start); else start(window.claude && window.claude.hot && window.claude.hot.data || {});
