"""Builds the game.
  out/index.html  one self-contained page (claude.ai page, single-file copy)
  out/app.html    the page inside the Android file. It keeps itself up to date from the website
  out/test.html   the same page with its insides exposed for scripted tests
  site/           the website version: installs on phones, works offline, updates itself
Set SITE_URL (https://.../shoulder-check/) when it's known, so links show a picture when they're sent."""
import base64, hashlib, json, os, re, shutil, subprocess, sys
R = os.path.dirname(os.path.abspath(__file__)) + '/'; S = R + 'src/'; F = R + 'fonts/node_modules/'
rd = lambda f: open(S + f, encoding='utf-8').read()
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
VER = json.loads(rd('version.json')); SITE_URL = os.environ.get('SITE_URL', '').strip(); LIVE = 'https://checkshoulder7-svg.github.io/shoulder-check/'; SCORES = 'https://scores.shoulder-check.workers.dev/'
face = lambda name, path, weight: f"@font-face{{font-family:{name};src:url(data:font/woff2;base64,{b64(F + path)}) format('woff2');font-weight:{weight};font-display:block}}\n"
# Display is one heavy cut on purpose, whatever weight the CSS asks for. Overpass is only for road signs and licence plates.
fonts = face('Display', '@fontsource/red-hat-display/files/red-hat-display-latin-800-normal.woff2', '100 900') + face('UI', '@fontsource-variable/red-hat-text/files/red-hat-text-latin-wght-normal.woff2', '300 700') + face('Overpass', '@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2', '100 900')
PARTS = ['signs.js', 'bank_c5.js', 'bank_m6.js', 'bank_air.js', 'bank_pro.js', 'bank_road.js', 'soft.js', 'art.js', 'rear.js', 'garage.js', 'toppers.js', 'scene.js', 'marks.js', 'audio.js', 'core.js', 'fx.js', 'pics.js', 'views.js', 'mock.js', 'drills.js', 'park.js', 'boot.js']
# kind: 'page' (one file), 'web' (the website), 'app' (inside the Android file)
GUIDE = hashlib.sha256(open(R + 'guide/install-guide.pdf', 'rb').read()).hexdigest()[:8]
def script(kind):
    p = PARTS[:-1] + {'web': ['board.js', 'web.js'], 'app': ['board.js', 'app.js']}.get(kind, []) + PARTS[-1:]
    s = f"const VER = {json.dumps(VER)};\n" + '\n'.join(f"/* ==== {f} ==== */\n{rd(f)}" for f in p).replace('@SITE@', LIVE).replace('@API@', SCORES).replace('@GUIDE@', GUIDE); assert '</script' not in s.lower(); return s
def styles(kind):
    c = rd('style.css') + (rd('web.css') if kind == 'web' else '')
    # vh fallback for phone browsers that don't know dvh
    c = re.sub(r'(?<=[{;])((?!--)[a-z-]+):([^;{}]*\ddvh[^;{}]*)', lambda m: f"{m[1]}:{m[2].replace('dvh', 'vh')};{m[1]}:{m[2]}", c)
    return c + '\n@supports not (height:1dvh){.rst{--z:clamp(44px,8.2vh,68px)}}'
DESC = 'An unofficial study game for Manitoba driving tests.'
# Starts the newest copy of the game the phone has: the one in the file, or a newer one app.js fetched. If a fetched copy fails to start, the next start goes back to the one in the file.
LOADER = """(() => {
  const K = 'shoulder-check-app', own = @N@, $ = i => document.getElementById(i); let js = $('game').textContent;
  try {
    const raw = localStorage.getItem(K) || '', i = raw.indexOf('\\n'), v = parseInt(raw, 10) || 0;
    if (raw && v <= own) localStorage.removeItem(K);
    else if (raw && localStorage.getItem(K + '-try') === String(v)) { localStorage.setItem(K + '-bad', v); localStorage.removeItem(K); }
    else if (raw) { const d = new DOMParser().parseFromString(raw.slice(i + 1), 'text/html'), g = x => d.getElementById(x); js = g('game').textContent; localStorage.setItem(K + '-try', v); $('css').textContent = g('css').textContent; $('parts').innerHTML = g('parts').innerHTML; }
  } catch (e) { js = $('game').textContent; }
  window.scStarted = () => { try { localStorage.removeItem(K + '-try'); } catch (e) {} };
  const s = document.createElement('script'); s.textContent = js; document.body.append(s);
})();"""
def page(kind, build=''):
    web, app = kind == 'web', kind == 'app'
    icon = '<link rel="icon" href="icons/icon-192.png">' if web else '<link rel="icon" href="data:image/png;base64,' + b64(R + 'apk/icons/legacy-xhdpi.png') + '">'
    og = f'''<meta property="og:type" content="website">
<meta property="og:title" content="Shoulder Check: Manitoba driving quiz">
<meta property="og:description" content="Practice questions, road signs and road test drills, with a goose for an examiner. Free and unofficial.">
<meta property="og:url" content="{SITE_URL}">
<meta property="og:image" content="{SITE_URL}icons/preview.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
''' if web and SITE_URL else ''
    # no apple-mobile-web-app-status-bar-style on purpose: Apple's advice, and it keeps the clock readable on every screen
    head = f'''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" sizes="180x180" href="icons/apple-180.png">
{og}''' if web else '<meta name="claude:search" content="Shoulder Check is an unofficial study game for Manitoba driving tests. It has practice questions, timed practice tests and road signs for Class 5, motorcycle, Class 1 to 4 and air brakes, plus road test drills such as shoulder checks and parallel parking. You earn vehicles and drive a road trip to Churchill as you learn.">\n'
    return f"""<!DOCTYPE html>
<html lang="en-CA"{f' data-build="{build}"' if web else f' data-n="{VER["n"]}"' if app else ''}>
<head>
<title>Shoulder Check: Manitoba driving quiz</title>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0f1427">
<meta name="description" content="{DESC}">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Shoulder Check">
{icon}
{head}<style id="css">
{fonts}{styles(kind)}
.flash{{animation:blink2 1s steps(1) infinite}}@keyframes blink2{{50%{{opacity:0}}}}
</style>
</head>
<body>
{'<div id="parts" style="display:contents">' if app else ''}{'<div id="sbar" aria-hidden="true"></div>' if web else ''}<div id="hud"></div>
<div id="view"></div>
<nav id="nav" aria-label="Main"></nav>
<div id="ovl" hidden></div>
<canvas id="fx" aria-hidden="true"></canvas>
<noscript><p style="padding:24px;font:18px sans-serif">This game needs JavaScript. Open {'it' if web else 'the file'} in Chrome, Safari, Edge or Firefox.</p></noscript>{'</div>' if app else ''}
<script{' type="text/plain" id="game"' if app else ''}>
{{
{script(kind)}
}}
</script>{'<script>' + LOADER.replace('@N@', str(VER['n'])) + '</script>' if app else ''}
</body>
</html>
"""
def expose(html):
    t = html.replace("  go('home'); if (window.scStarted) scStarted();\n};", "  go('home'); window.__t={get S(){return S0},get cur(){return cur},Q,POOL,SIGNS,TOPICS,TRACKS,go,Snd,FX,parkSim,parkStep,LOTS,parkHit,parkGrade,carPts,CAR,angleSim,angleHit,angleGrade,ask,THEMES,STOPS,rollBox,BOARD,weekNo,thisWeek,drive,VEHICLES,TOPPERS,GOALS,goalsNow,toCode,fromCode,FIRST,sideView,first,TASKS,ORDER,COUPLE,pickSet,dayNo,streakTick,streakNow,save,flush,ready,VER,PROP,ICON,Scene,vehSvg,rearSvg,topperSvg,RCOL,GIFT,arrive,FIT,gear};\n};"); assert t != html; return t
def put(path, text): os.makedirs(os.path.dirname(path), exist_ok=True); open(path, 'w', encoding='utf-8').write(text)
def site(out, web_html, hook=lambda h: h):
    """Writes one copy of the website. The build stamp is a fingerprint of everything in it, so any change makes a new version."""
    os.makedirs(out + 'icons', exist_ok=True)
    for f in os.listdir(R + 'web-icons'): shutil.copy(R + 'web-icons/' + f, out + 'icons/' + f)
    shutil.copy(R + 'guide/install-guide.pdf', out + 'Shoulder-Check-Install-Guide.pdf') # what "Send it to a friend" sends
    man = json.dumps({'name': 'Shoulder Check: Manitoba driving quiz', 'short_name': 'Shoulder Check', 'description': DESC, 'lang': 'en-CA', 'start_url': './', 'scope': './', 'display': 'standalone', 'display_override': ['fullscreen', 'standalone'], 'background_color': '#141a30', 'theme_color': '#0f1427', 'categories': ['education', 'games'],
        'icons': [{'src': f'icons/icon-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png'} for n in (192, 512)] + [{'src': f'icons/mask-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png', 'purpose': 'maskable'} for n in (192, 512)],
        'screenshots': [{'src': f'icons/shot-{i}.jpg', 'sizes': '780x1688', 'type': 'image/jpeg', 'form_factor': 'narrow', 'label': t} for i, t in ((1, 'Pick what to study'), (2, 'Every answer explained'), (3, 'Drive to Churchill')) if os.path.exists(R + f'web-icons/shot-{i}.jpg')]}, indent=1)
    rest = ['manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-180.png']
    h = hashlib.sha256(); [h.update(x) for x in [hook(web_html).encode(), man.encode(), rd('sw.js').encode()] + [open(out + r, 'rb').read() for r in rest if r.startswith('icons/')]]; v = h.hexdigest()[:12]
    put(out + 'index.html', hook(web_html).replace('data-build=""', f'data-build="{v}"')); put(out + 'manifest.webmanifest', man)
    put(out + 'sw.js', rd('sw.js').replace('@V@', v).replace('@REST@', json.dumps(rest)))
    lic = '\n\n'.join(open(F + p + '/LICENSE', encoding='utf-8').read().strip() for p in ('@fontsource/red-hat-display', '@fontsource-variable/red-hat-text', '@fontsource-variable/overpass')); put(out + 'licences.txt', 'Shoulder Check uses three typefaces, Red Hat Display, Red Hat Text and Overpass, under the licences below.\n\n' + lic + '\n'); put(out + '.nojekyll', ''); put(out + 'version.json', json.dumps(VER)); put(out + 'app.html', page('app')); return v
if __name__ == '__main__':
    html = page('page'); put(R + 'out/index.html', html); put(R + 'out/test.html', expose(html)); put(R + 'out/app.html', page('app')); print('single page', round(len(html.encode()) / 1024), 'KB')
    for k in ('page', 'web', 'app'):
        put(R + 'all.js', '{\n' + script(k) + '\n}'); r = subprocess.run(['node', '--check', R + 'all.js'], capture_output=True, text=True); print(k, 'script:', r.stderr[:1500] or 'ok'); assert not r.returncode, 'the script does not parse'
    if os.path.isdir(R + 'web-icons'):
        w = page('web'); print('website version', VER['n'], 'build', site(R + 'site/', w), '| test copy', site(R + 'out/site/', w, expose))
