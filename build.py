"""Builds the game.
  out/index.html  one self-contained page (Android app, claude.ai page, single-file copy)
  out/test.html   the same page with its insides exposed for scripted tests
  site/           the website version: installs on phones, works offline, updates itself
Set SITE_URL (https://.../shoulder-check/) when it's known, so links show a picture when they're sent."""
import base64, hashlib, json, os, re, shutil, subprocess, sys
R = os.path.dirname(os.path.abspath(__file__)) + '/'; S = R + 'src/'; F = R + 'fonts/node_modules/'
rd = lambda f: open(S + f, encoding='utf-8').read()
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
VER = json.loads(rd('version.json')); SITE_URL = os.environ.get('SITE_URL', '').strip()
fonts = f"@font-face{{font-family:Display;src:url(data:font/woff2;base64,{b64(F + '@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2')}) format('woff2');font-display:block}}\n@font-face{{font-family:Overpass;src:url(data:font/woff2;base64,{b64(F + '@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2')}) format('woff2');font-weight:100 900;font-display:block}}\n"
PARTS = ['signs.js', 'bank_c5.js', 'bank_m6.js', 'bank_air.js', 'bank_pro.js', 'bank_road.js', 'soft.js', 'art.js', 'scene.js', 'audio.js', 'core.js', 'fx.js', 'pics.js', 'views.js', 'mock.js', 'drills.js', 'boot.js']
def script(web):
    p = PARTS[:-1] + (['web.js'] if web else []) + PARTS[-1:]
    s = f"const VER = {json.dumps(VER)};\n" + '\n'.join(f"/* ==== {f} ==== */\n{rd(f)}" for f in p); assert '</script' not in s.lower(); return s
def styles(web):
    c = rd('style.css') + rd('ink.css') + (rd('web.css') if web else '')
    # vh fallback for phone browsers that don't know dvh
    c = re.sub(r'(?<=[{;])((?!--)[a-z-]+):([^;{}]*\ddvh[^;{}]*)', lambda m: f"{m[1]}:{m[2].replace('dvh', 'vh')};{m[1]}:{m[2]}", c)
    return c + '\n@supports not (height:1dvh){.rst{--z:clamp(62px,11.5vh,96px)}}'
DESC = 'An unofficial study game for Manitoba driving tests.'
def page(web, build=''):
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
<html lang="en-CA"{f' data-build="{build}"' if web else ''}>
<head>
<title>Shoulder Check: Manitoba driving quiz</title>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="{'#259fe8' if web else '#3fb6f2'}">
<meta name="description" content="{DESC}">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Shoulder Check">
{icon}
{head}<style>
{fonts}{styles(web)}
.flash{{animation:blink2 1s steps(1) infinite}}@keyframes blink2{{50%{{opacity:0}}}}
</style>
</head>
<body>
{'<div id="sbar" aria-hidden="true"></div>' if web else ''}<div id="hud"></div>
<div id="view"></div>
<nav id="nav" aria-label="Main"></nav>
<div id="ovl" hidden></div>
<canvas id="fx" aria-hidden="true"></canvas>
<noscript><p style="padding:24px;font:18px sans-serif">This game needs JavaScript. Open {'it' if web else 'the file'} in Chrome, Safari, Edge or Firefox.</p></noscript>
<script>
{{
{script(web)}
}}
</script>
</body>
</html>
"""
def expose(html):
    t = html.replace("  go('home');\n};", "  go('home'); window.__t={get S(){return S0},get cur(){return cur},Q,POOL,SIGNS,TOPICS,TRACKS,go,Snd,FX,parkSim,parkStep,parkHit,parkGrade,carPts,CAR,ask,THEMES,STOPS,rollBox,VEHICLES,TOPPERS,GOALS,goalsNow,toCode,fromCode,FIRST,sideView,first,TASKS,ORDER,COUPLE,pickSet,dayNo,streakTick,streakNow,save,flush,ready,VER,PROP,ICON,Scene};\n};"); assert t != html; return t
def put(path, text): os.makedirs(os.path.dirname(path), exist_ok=True); open(path, 'w', encoding='utf-8').write(text)
def site(out, web_html, hook=lambda h: h):
    """Writes one copy of the website. The build stamp is a fingerprint of everything in it, so any change makes a new version."""
    os.makedirs(out + 'icons', exist_ok=True)
    for f in os.listdir(R + 'web-icons'): shutil.copy(R + 'web-icons/' + f, out + 'icons/' + f)
    man = json.dumps({'name': 'Shoulder Check: Manitoba driving quiz', 'short_name': 'Shoulder Check', 'description': DESC, 'lang': 'en-CA', 'start_url': './', 'scope': './', 'display': 'standalone', 'display_override': ['fullscreen', 'standalone'], 'background_color': '#259fe8', 'theme_color': '#259fe8', 'categories': ['education', 'games'],
        'icons': [{'src': f'icons/icon-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png'} for n in (192, 512)] + [{'src': f'icons/mask-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png', 'purpose': 'maskable'} for n in (192, 512)],
        'screenshots': [{'src': f'icons/shot-{i}.jpg', 'sizes': '780x1688', 'type': 'image/jpeg', 'form_factor': 'narrow', 'label': t} for i, t in ((1, 'Pick what to study'), (2, 'Every answer explained'), (3, 'Road test drills')) if os.path.exists(R + f'web-icons/shot-{i}.jpg')]}, indent=1)
    rest = ['manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-180.png']
    h = hashlib.sha256(); [h.update(x) for x in [hook(web_html).encode(), man.encode(), rd('sw.js').encode()] + [open(out + r, 'rb').read() for r in rest if r.startswith('icons/')]]; v = h.hexdigest()[:12]
    put(out + 'index.html', hook(web_html).replace('data-build=""', f'data-build="{v}"')); put(out + 'manifest.webmanifest', man)
    put(out + 'sw.js', rd('sw.js').replace('@V@', v).replace('@REST@', json.dumps(rest)))
    lic = '\n\n'.join(open(F + p + '/LICENSE', encoding='utf-8').read().strip() for p in ('@fontsource/lilita-one', '@fontsource-variable/overpass')); put(out + 'licences.txt', 'Shoulder Check uses two fonts, Lilita One and Overpass, under the licences below.\n\n' + lic + '\n'); put(out + '.nojekyll', ''); return v
if __name__ == '__main__':
    html = page(False); put(R + 'out/index.html', html); put(R + 'out/test.html', expose(html)); print('single page', round(len(html.encode()) / 1024), 'KB')
    for w in (False, True):
        put(R + 'all.js', '{\n' + script(w) + '\n}'); r = subprocess.run(['node', '--check', R + 'all.js'], capture_output=True, text=True); print('website' if w else 'page', 'script:', r.stderr[:1500] or 'ok')
    if os.path.isdir(R + 'web-icons'):
        w = page(True); print('website version', VER['n'], 'build', site(R + 'site/', w), '| test copy', site(R + 'out/site/', w, expose))
