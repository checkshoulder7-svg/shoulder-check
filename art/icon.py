"""The app icon: Gander doing a shoulder check in front of a prairie sunset. Draws every size the website, iPhones and Android need.

    python3 art/icon.py          writes web-icons/ and apk/icons/
"""
import asyncio, os
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
CREAM = '#fff3e2'
DEFS = '''<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2f63"/><stop offset=".34" stop-color="#6d4685"/><stop offset=".62" stop-color="#d9656c"/><stop offset="1" stop-color="#ffb066"/></linearGradient>
<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4d6"/><stop offset="1" stop-color="#ffc875"/></linearGradient>
<radialGradient id="glow"><stop offset=".55" stop-color="#ffd890" stop-opacity=".55"/><stop offset="1" stop-color="#ff9f6b" stop-opacity="0"/></radialGradient>
<linearGradient id="nk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#171c36"/><stop offset=".72" stop-color="#1d2344"/><stop offset="1" stop-color="#39406e"/></linearGradient>
<linearGradient id="bd" x1="0" y1="776" x2="0" y2="1040" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7a5368"/><stop offset="1" stop-color="#43324f"/></linearGradient>
<linearGradient id="cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a4a"/><stop offset="1" stop-color="#f26a2e"/></linearGradient></defs>'''


def goose():
    # the neck and body run on past the bottom edge, because Android slides the goose around a little inside its frame
    o = '<path d="M-20 1500V1040C-10 900 120 792 330 776C520 762 720 800 800 1040V1500Z" fill="url(#bd)"/>'
    for d, f in (('M-20 1500V1040C10 930 130 846 300 832C430 822 540 850 590 930C600 960 596 1000 590 1040V1500Z', '#8d6272'), ('M60 1500V1040C100 950 210 892 340 890C440 890 520 920 552 984C560 1004 560 1022 558 1040V1500Z', '#6f4c64'), ('M200 1500V1040C230 984 300 952 380 954C440 956 490 980 512 1040V1500Z', '#553a57')):
        o += f'<path d="{d}" fill="{f}" stroke="#d99a86" stroke-width="9" stroke-opacity=".55"/>'
    o += '<path d="M905 1500V1040C944 868 914 668 830 520C790 448 764 372 706 300C640 220 520 204 446 262C414 288 372 322 284 356C256 367 250 398 280 408C352 424 420 424 462 440C540 462 584 506 604 574C628 658 596 742 560 820C536 880 528 960 536 1040V1500Z" fill="url(#nk)"/>'
    o += f'<path d="M640 300C690 356 690 450 622 488C566 474 520 446 462 440C516 420 560 366 640 300Z" fill="{CREAM}"/>'
    o += '<path d="M446 262C414 288 372 322 284 356C262 365 254 384 266 398C330 380 400 372 470 356C480 320 470 286 446 262Z" fill="#0d1126"/><path d="M430 290C400 316 360 338 318 354" stroke="#4a5183" stroke-width="12" stroke-linecap="round" fill="none"/>'
    o += f'<circle cx="526" cy="312" r="33" fill="{CREAM}"/><circle cx="512" cy="318" r="17" fill="#0d1126"/><path d="M488 306C500 280 548 272 566 300L562 312C540 296 512 298 490 316Z" fill="#1d2344"/>'
    return o + '<path d="M438 270C426 168 500 92 608 98C706 104 760 200 732 336C694 278 612 232 540 236C500 238 466 252 438 270Z" fill="url(#cap)"/><path d="M618 99C668 134 690 188 690 280" stroke="#d9531f" stroke-width="9" fill="none" opacity=".55"/><path d="M520 128C492 150 474 184 472 218" stroke="#ffc08a" stroke-width="13" stroke-linecap="round" fill="none" opacity=".75"/><path d="M476 224C418 212 322 230 276 280C270 298 290 306 312 302C372 292 424 284 470 262C486 252 490 232 476 224Z" fill="#d9531f"/><path d="M462 236C410 232 344 246 306 276" stroke="#f58a4e" stroke-width="10" stroke-linecap="round" fill="none"/><ellipse cx="610" cy="98" rx="22" ry="12" fill="#d9531f"/>'


SKY = '<rect x="-600" y="-600" width="2224" height="1500" fill="#2a2f63"/><rect x="-600" width="2224" height="1024" fill="url(#sky)"/><circle cx="560" cy="560" r="520" fill="url(#glow)"/><circle cx="560" cy="560" r="352" fill="url(#sun)"/><path d="M-600 734L0 736C160 716 330 722 512 730S880 716 1024 734L1624 730V1624H-600Z" fill="#8f4a62"/><path d="M-600 778L0 780C200 762 420 772 600 776S900 764 1024 778L1624 774V1624H-600Z" fill="#5c3a5c"/>'
HERO = (1.12, -60, -22)   # fills a square corner to corner
SAFE = (.94, 24, 70)      # keeps the goose inside a circle, for phones that cut icons to a shape


def put(at): k, x, y = at; return f'<g transform="translate({x} {y}) scale({k})">{goose()}</g>'
def svg(inner, size, box='0 0 1024 1024'): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="{box}">{DEFS}{inner}</svg>'


async def main():
    p = await async_playwright().start(); b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking']); g = await b.new_page()
    async def shot(html, size, out, clear=False):
        await g.set_viewport_size({'width': size, 'height': size}); await g.set_content(f'<style>*{{margin:0}}body{{background:transparent}}svg{{display:block}}</style>{html}'); await g.wait_for_timeout(80); await g.screenshot(path=ROOT + out, omit_background=clear)
    for name, size, at in (('apple-180', 180, HERO), ('icon-192', 192, HERO), ('icon-512', 512, HERO), ('mask-192', 192, SAFE), ('mask-512', 512, SAFE)):
        await shot(svg(SKY + put(at), size), size, f'web-icons/{name}.png')
    # Android's own icon is two layers, half again as big as what shows
    wide = '-256 -256 1536 1536'
    await shot(svg(SKY, 432, wide), 432, 'apk/icons/bg.png'); await shot(svg(put(SAFE), 432, wide), 432, 'apk/icons/fg.png', True)
    for n, s in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
        await shot(svg(f'<clipPath id="r"><rect x="43" y="43" width="938" height="938" rx="205"/></clipPath><g clip-path="url(#r)">{SKY}{put((1.04, -20, 26))}</g>', s), s, f'apk/icons/legacy-{n}.png', True)
    # how it looks on a phone: rounded square, circle, squircle, and small
    im = lambda inner, w, r: f'<div style="width:{w}px;height:{w}px;border-radius:{r};overflow:hidden;flex:none">{svg(inner, w)}</div>'
    await g.set_viewport_size({'width': 1100, 'height': 360}); await g.set_content('<body style="margin:0;background:#dfe3e6;display:flex;gap:24px;padding:24px;align-items:flex-end;box-sizing:border-box">' + im(SKY + put(HERO), 300, '22.5%') + im(SKY + put(SAFE), 300, '50%') + im(SKY + put(SAFE), 120, '32%') + im(SKY + put(HERO), 60, '22.5%') + im(SKY + put(SAFE), 60, '50%') + im(SKY + put(HERO), 40, '22.5%')); await g.screenshot(path=ROOT + 'shots/icons.png')
    await b.close(); await p.stop()
asyncio.run(main())
