/* Only in the website version: putting the game on a phone, new versions, sending the link, and the colour behind the clock. */
const LINK = new URL('./', location.href).href, UA = navigator.userAgent;
const isPad = /iPad/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), isIOS = isPad || /iPhone|iPod/.test(UA), isDroid = /Android/.test(UA), isPhone = isIOS || isDroid;
const asApp = () => navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode: ${m})`).matches);
/* Messenger, Instagram and other apps open links in a small browser of their own that can't add anything to the phone */
const boxedIn = /FBAN|FBAV|FB_IAB|Instagram|Snapchat|TikTok|musical_ly|Bytedance|Line\/|LinkedInApp|Pinterest|Discord|GSA\//.test(UA) || (isDroid && /; wv\)/.test(UA)) || (isIOS && !asApp() && !/Safari\//.test(UA));
const GL = {
  share: '<path d="M12 15V3.500M7.800 7.500L12 3.300 16.200 7.500M8 10.500H5.500V20.500H18.500V10.500H16"/>', lines: '<path d="M4 7.500H20M4 12H20M4 16.500H13"/>', dots: '<path d="M5.500 12H5.600M12 12H12.100M18.500 12H18.600" stroke-width="4"/>',
  more: '<circle cx="12" cy="12" r="9"/><path d="M8 10.500L12 14.500 16 10.500"/>', plus: '<rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M12 8.500V15.500M8.500 12H15.500"/>', vdots: '<path d="M12 5.500V5.600M12 12V12.100M12 18.500V18.600" stroke-width="4"/>',
};
const gl = k => `<i class="gl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GL[k]}</svg></i>`;
/* ---- the colour behind the clock and battery: every screen starts from the same night blue at the top edge ---- */
WEB.view = () => { const c = ovl.hidden || $('.unbox', ovl) ? '#0f1427' : '#0a0d1c', m = $('meta[name=theme-color]'), s = $('#sbar'); if (m.content !== c) m.content = c; if (s) s.style.backgroundColor = c; };
/* ---- sending the link ---- */
const copyLink = async () => { try { await navigator.clipboard.writeText(LINK); return true; } catch (e) { const t = el(`<textarea readonly style="position:fixed;left:0;top:0;opacity:0">${LINK}</textarea>`); document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {} t.remove(); return ok; } };
/* "Send it to a friend" sends the install guide, a PDF with the link and the steps for both kinds of phone. A phone only opens its
   share menu right after a tap, so the file is fetched ahead of time. It's kept in a store of its own, so it downloads once. */
const GUIDE = LINK + 'Shoulder-Check-Install-Guide.pdf', GUIDEV = '@GUIDE@', GNAME = 'Shoulder Check Install Guide.pdf';
let guide = null, guideP = null;
const getGuide = () => guideP || (guideP = (async () => {
  const u = GUIDE + '?v=' + GUIDEV; let r = null, c = null; try { c = await caches.open('install-guide'); r = await c.match(u); } catch (e) {}
  if (!r) { r = await fetch(u); if (!r.ok) throw new Error('no guide'); if (c) try { for (const k of await c.keys()) await c.delete(k); await c.put(u, r.clone()); } catch (e) {} }
  return guide = new File([await r.blob()], GNAME, { type: 'application/pdf' });
})().catch(e => { guideP = null; throw e; }));
const canSendFile = f => { try { return !!(isPhone && navigator.share && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; } };
const PITCH = 'Could you pass the Manitoba driving test? Try this free quiz game. The PDF shows how to put it on your phone. ';
const sendIt = async b => {
  tap(); if (b.disabled) return; const t = b.dataset.t || (b.dataset.t = b.innerHTML), say = (x, ms = 2600) => { b.textContent = x; if (ms) setTimeout(() => { if (b.isConnected && b.textContent === x) b.innerHTML = t; }, ms); };
  if (!guide) { say('Getting the guide', 0); b.disabled = true; try { await Promise.race([getGuide(), new Promise((_, no) => setTimeout(no, 12000))]); } catch (e) {} b.disabled = false; b.innerHTML = t; }
  const gone = e => e && e.name === 'AbortError', late = e => e && e.name === 'NotAllowedError'; /* closed the menu; or the download took so long that the phone wants a new tap */
  if (guide && canSendFile(guide)) { try { await navigator.share({ files: [guide], title: 'Shoulder Check', text: PITCH + LINK }); return; } catch (e) { if (gone(e)) return; if (late(e)) return say('Ready. Tap to send', 9000); } }
  if (navigator.share && isPhone) { try { await navigator.share({ title: 'Shoulder Check', text: PITCH, url: guide ? GUIDE : LINK }); return; } catch (e) { if (gone(e)) return; if (late(e)) return say('Ready. Tap to send', 9000); } }
  if (guide) { const a = document.createElement('a'), u = URL.createObjectURL(guide); a.href = u; a.download = GNAME; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3e4); }
  const ok = await copyLink(); say(guide ? (ok ? 'Guide saved, link copied' : 'Guide saved') : ok ? 'Link copied' : LINK, 4000);
};
if (isPhone) setTimeout(() => { const c = navigator.connection; if (navigator.onLine !== false && !(c && c.saveData)) getGuide().catch(() => {}); }, 5000);
/* ---- putting it on the phone ---- */
let askInstall = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); askInstall = e; if ($('.inst', ovl)) installCard(); });
addEventListener('appinstalled', () => { askInstall = null; $$('.getapp').forEach(x => x.remove()); if ($('.inst', ovl)) { closeOvl(); } });
const installSteps = () => {
  if (isIOS) {
    const v = +(UA.match(/Version\/(\d+)/) || [0, 0])[1], chrome = /CriOS|EdgiOS|FxiOS|OPT\//.test(UA), late = v >= 26 || chrome;
    const see = `<small>Already see ${gl('share')}? Tap that instead.</small>`;
    const one = chrome ? `Tap ${gl('share')} in the address bar.` : isPad ? `Tap ${gl('share')} at the top of the screen.` : v >= 27 ? `Tap ${gl('lines')} beside the web address, then ${gl('share')} <b>Share</b>.${see}` : v === 26 ? `Tap ${gl('dots')} beside the web address, then ${gl('share')} <b>Share</b>.${see}` : `Tap ${gl('share')} at the bottom of the screen.`;
    return [one, late || isPad ? `Tap ${gl('more')} <b>View More</b>, then ${gl('plus')} <b>Add to Home Screen</b>.` : `Scroll down and tap ${gl('plus')} <b>Add to Home Screen</b>.`, 'Tap <b>Add</b>, then open the goose from your Home Screen while you\'re still online. When it says <b>Saved</b>, it works in airplane mode.'];
  }
  return [`Tap ${gl('vdots')} in your browser.`, 'Tap <b>Install app</b> or <b>Add to Home screen</b>.', 'Play from the goose on your Home screen.'];
};
const installCard = () => {
  const where = isPad ? 'iPad' : isIOS ? 'iPhone' : 'phone', started = S0.rounds > 0; S0.seen.inst = 1; save();
  const body = boxedIn ? `<p>You're inside another app right now, and it can't add games to your ${where}. Copy the link, then open it in ${isIOS ? 'Safari' : 'Chrome'}.</p><button class="btn full" id="icp">Copy the link</button>`
    : `<p>${isIOS ? 'Full screen and airplane mode only work from the Home Screen icon. It only takes a few taps.' : 'It gets its own icon, fills the screen and works without internet.'}</p>${askInstall ? '<button class="btn full" id="igo">Install</button>' : `<ol class="how">${installSteps().map(s => `<li><span>${s}</span></li>`).join('')}</ol>`}${started && isIOS ? '<button class="btn w full sm" id="ipc">Copy my progress to bring along</button>' : ''}`;
  openOvl(`<div class="dlg inst" role="dialog" aria-label="Put the game on your ${where}"><div class="itop"><img src="icons/icon-192.png" width="76" height="76" alt=""><h2>Put it on your ${where}</h2></div>${body}<button class="btn w full" data-x>${isIOS ? 'Play in the browser' : 'Play here for now'}</button></div>`);
  if ($('#igo', ovl)) $('#igo', ovl).onclick = async () => { tap(); const e = askInstall; if (!e) return; askInstall = null; e.prompt(); const r = await e.userChoice.catch(() => null); if (r && r.outcome === 'accepted') { $('.inst p', ovl) && ($('.inst p', ovl).textContent = 'Installing. Look for the goose on your Home screen.'); $('#igo', ovl) && $('#igo', ovl).remove(); } else installCard(); };
  if ($('#icp', ovl)) $('#icp', ovl).onclick = async () => { tap(); $('#icp', ovl).textContent = await copyLink() ? 'Link copied' : LINK; };
  if ($('#ipc', ovl)) $('#ipc', ovl).onclick = async () => { tap(); let ok = false; try { await navigator.clipboard.writeText(toCode()); ok = true; } catch (e) {} if (ok) $('#ipc', ovl).outerHTML = '<p class="ipn">Copied. In the installed game, open Settings, tap "Move progress" and paste it.</p>'; else mover(); };
};
WEB.home = v => {
  const f = $('.fields', v), h = $('h1', f);
  $$('.getapp,.upd,.send', f).forEach(x => x.remove());
  if (UP.w) { const r = el('<div class="nosave upd"><p>There\'s a new version of the game.</p><button class="btn sm">Update</button></div>'); $('.btn', r).onclick = () => { tap(); UP.go(); }; h.before(r); }
  else if (isPhone && !asApp()) { const r = el(`<div class="nosave getapp"><p>${isIOS ? 'Put it on your Home Screen for full screen and airplane mode.' : 'Put it on your phone and play without internet.'}</p><button class="btn sm">Get it</button></div>`); $('.btn', r).onclick = () => { tap(); installCard(); }; h.before(r); }
  const s = el('<button class="btn w full send">Send it to a friend</button>'); s.onclick = () => sendIt(s); $('.note', f).before(s);
};
WEB.set = () => `<button class="btn g full sm" id="snd">Send the game to a friend</button><button class="btn w full sm" id="cku">Check for a new version</button>`;
WEB.setOn = () => { const vr = $('.ver', ovl); if (vr) savedLine().then(t => { if (vr.isConnected) vr.innerHTML += `<br>${t}`; }); $('#snd', ovl).onclick = () => sendIt($('#snd', ovl)); const b = $('#cku', ovl); b.onclick = async () => { tap(); b.disabled = true; b.textContent = 'Checking'; const r = await UP.check(true); if (!b.isConnected) return; b.textContent = r === 'new' ? 'Getting the new version' : r === 'same' ? 'You have the newest version' : 'Can\'t check right now'; }; };
/* ---- new versions: sw.js keeps a full copy on the phone and fetches the next one in the background ---- */
const UP = { w: null, reg: null, last: 0, opened: performance.now(), touched: false, want: false,
  go() { flush(); const w = UP.w; if (!w) return; w.postMessage('go'); setTimeout(() => location.reload(), 3000); },
  /* a new version that arrives as you open the game goes in right away. Later than that, it waits for you. */
  offer(w) { UP.w = w; if (UP.want || (cur === 'home' && ovl.hidden && !UP.touched && performance.now() - UP.opened < 15000)) UP.go(); else if (cur === 'home') WEB.home(view); },
  watch(w) { if (!w) return; const f = () => { if (w.state === 'installed' && navigator.serviceWorker.controller) UP.offer(w); }; w.addEventListener('statechange', f); f(); },
  async check(asked) { const r = UP.reg; if (!r || navigator.onLine === false) return 'off'; if (!asked && Date.now() - UP.last < 6e4) return ''; UP.last = Date.now(); if (asked) UP.want = true; try { await r.update(); } catch (e) { UP.want = false; return 'off'; } if (UP.w) { UP.go(); return 'new'; } if (r.installing || r.waiting) return 'new'; UP.want = false; return 'same'; } };
addEventListener('pointerdown', () => { UP.touched = true; }, true);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { UP.opened = performance.now(); UP.touched = false; UP.check(); } }); addEventListener('online', () => UP.check());
/* ---- is the whole game on this phone yet? An installed iPhone game starts empty, so it says when it's safe to go offline. ---- */
const canSave = 'serviceWorker' in navigator && 'caches' in window && window.isSecureContext;
const isSaved = async () => { try { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active) && !!(await caches.match(LINK)); } catch (e) { return false; } };
const toast = (html, ms) => { $$('.toast').forEach(t => t.remove()); const t = el(`<div class="toast" role="status">${html}</div>`); document.body.append(t); if (ms) setTimeout(() => t.remove(), ms); return t; };
const savedLine = async () => canSave ? (await isSaved() ? 'Saved on this phone. Works in airplane mode.' : 'Still saving to this phone. Stay online a moment.') : 'This browser can\'t save the game for airplane mode.';
if (canSave) {
  const had = !!navigator.serviceWorker.controller; let once = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once) { once = true; flush(); location.reload(); } });
  const start = () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { UP.reg = r; UP.last = Date.now(); UP.watch(r.waiting); UP.watch(r.installing); r.addEventListener('updatefound', () => UP.watch(r.installing)); }).catch(() => {});
  if (had && navigator.onLine === false) { navigator.serviceWorker.getRegistration().then(r => { UP.reg = r || null; }).catch(() => {}); addEventListener('online', start, { once: true }); } else start();
  if (!had && (asApp() || isDroid)) {
    const wait1 = setTimeout(() => toast('Saving the game to this phone. Stay online a moment.'), 1500);
    navigator.serviceWorker.ready.then(async () => { clearTimeout(wait1); if (await isSaved()) toast(`${ICON.check}<span>Saved. It works in airplane mode now.</span>`, 6000); else $$('.toast').forEach(t => t.remove()); });
  }
}
if (navigator.storage && navigator.storage.persist) addEventListener('click', () => navigator.storage.persist().catch(() => {}), { once: true });
setTimeout(() => { if (isPhone && !asApp() && !S0.seen.inst && cur === 'home' && ovl.hidden) installCard(); }, 1300);
/* Installed on Android, coming back from the recent apps can leave a strip beside the camera. Asking for the whole screen again gives the browser a reason to redo it. */
if (isDroid) document.addEventListener('visibilitychange', () => { const m = $('meta[name=viewport]'); if (document.hidden || !m || !asApp()) return; const c = 'width=device-width,initial-scale=1,viewport-fit='; setTimeout(() => { m.content = c + 'auto'; setTimeout(() => { m.content = c + 'cover'; }, 60); }, 250); });
