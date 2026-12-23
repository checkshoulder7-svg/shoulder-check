import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
import asyncio
from playwright.async_api import async_playwright
async def m():
    p=await async_playwright().start(); b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    g=await b.new_page(viewport={'width':432,'height':432}); await g.goto('file://' + ROOT + 'out/test.html'); await g.wait_for_timeout(600)
    goose=await g.evaluate("document.querySelector('.hero .gander').outerHTML")
    import re; inner='<defs>'+await g.evaluate("document.querySelector('#gdefs').innerHTML")+'</defs>'+re.sub(r'^<svg[^>]*>|</svg>$','',goose)
    css=await g.evaluate("[...document.querySelectorAll('style')].map(s=>s.textContent).join('').match(/\\.gander[^{}]*\\{[^}]*\\}/g).join('')")
    rays=''.join(f'<path d="M216 216L{216+500*__import__("math").cos(a/16*6.28318):.0f} {216+500*__import__("math").sin(a/16*6.28318):.0f}L{216+500*__import__("math").cos((a+.5)/16*6.28318):.0f} {216+500*__import__("math").sin((a+.5)/16*6.28318):.0f}Z" fill="#ffe27a"/>' for a in range(16))
    bg=f'<svg xmlns="http://www.w3.org/2000/svg" width="432" height="432" viewBox="0 0 432 432"><rect width="432" height="432" fill="#ffcb14"/>{rays}</svg>'
    fg=f'<svg xmlns="http://www.w3.org/2000/svg" width="432" height="432" viewBox="0 0 432 432"><g transform="translate(-41 92) scale(1.98)">{inner}</g></svg>'
    async def shot(html,size,out,transparent=True,vb=None):
        await g.set_viewport_size({'width':size,'height':size}); await g.set_content(f'<style>*{{margin:0}}body{{background:transparent}}svg{{display:block}}</style>{html}'); await g.wait_for_timeout(80); await g.screenshot(path=out,omit_background=transparent)
    D=ROOT + 'apk/icons/'
    await shot(fg,432,D+'fg.png'); await shot(bg,432,D+'bg.png',False)
    # legacy + preview: centre 288 of the 432 canvas, rounded square with ink outline
    def legacy(s,shape): 
        clip='<rect x="6" y="6" width="276" height="276" rx="62"/>' if shape=='sq' else '<circle cx="144" cy="144" r="138"/>'
        strip=lambda x: re.sub(r'^<svg[^>]*>|</svg>$','',x)
        return f'<svg xmlns="http://www.w3.org/2000/svg" width="{s}" height="{s}" viewBox="0 0 288 288"><defs><clipPath id="c">{clip}</clipPath></defs><g clip-path="url(#c)"><g transform="translate(-72 -72)">{strip(bg)}{strip(fg)}</g></g><g fill="none" stroke="#222b3a" stroke-width="12">{clip}</g></svg>'
    for n,s in (('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)): await shot(legacy(s,'sq'),s,D+f'legacy-{n}.png')
    await shot(legacy(512,'sq'),512,D+'preview-sq.png'); await shot(legacy(512,'ci'),512,D+'preview-ci.png')
    await b.close(); await p.stop()
asyncio.run(m())
