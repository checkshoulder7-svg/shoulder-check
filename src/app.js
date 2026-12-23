/* Only in the Android file: looks on the website for a newer version of the game and keeps it on the phone. The small loader at the end of the page starts the newest one it has, so the file itself never needs to be downloaded again. */
const KEEP = 'shoulder-check-app', SITE = '@SITE@';
const UP = { last: 0, opened: performance.now(), touched: false,
  ready() { try { return parseInt(localStorage.getItem(KEEP), 10) > VER.n; } catch (e) { return false; } },
  go() { flush(); location.reload(); },
  async check(asked) {
    if (navigator.onLine === false) return 'off'; if (UP.ready()) { if (asked) UP.go(); return 'new'; } if (!asked && Date.now() - UP.last < 6e4) return ''; UP.last = Date.now();
    try {
      const v = await (await fetch(SITE + 'version.json?' + Date.now(), { cache: 'no-store' })).json(); if (!(v.n > VER.n) || localStorage.getItem(KEEP + '-bad') === String(v.n)) return 'same';
      const r = await fetch(SITE + 'app.html?v=' + v.n, { cache: 'no-store' }), t = await r.text(); if (!r.ok || !t.includes(`data-n="${v.n}"`) || !/<\/html>\s*$/.test(t)) return 'off';
      localStorage.setItem(KEEP, v.n + '\n' + t);
    } catch (e) { return 'off'; }
    /* a version that arrives as you open the game goes in right away. Later than that, it waits for you. */
    if (asked || (cur === 'home' && ovl.hidden && !UP.touched && performance.now() - UP.opened < 15000)) UP.go(); else if (cur === 'home') WEB.home(view); return 'new';
  } };
WEB.home = v => { $$('.upd', v).forEach(x => x.remove()); if (!UP.ready()) return; const r = el('<div class="nosave upd"><p>There\'s a new version of the game.</p><button class="btn sm">Update</button></div>'); $('.btn', r).onclick = () => { tap(); UP.go(); }; $('.fields h1', v).before(r); };
WEB.set = () => '<button class="btn w full sm" id="cku">Check for a new version</button>';
WEB.setOn = () => { const b = $('#cku', ovl); b.onclick = async () => { tap(); b.disabled = true; b.textContent = 'Checking'; const r = await UP.check(true); if (b.isConnected) b.textContent = r === 'new' ? 'Getting the new version' : r === 'same' ? 'You have the newest version' : 'Can\'t check right now'; }; };
addEventListener('pointerdown', () => { UP.touched = true; }, true);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { UP.opened = performance.now(); UP.touched = false; UP.check(); } }); addEventListener('online', () => UP.check()); setTimeout(() => UP.check(), 400);
