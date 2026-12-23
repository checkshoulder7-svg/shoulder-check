"""Home Screen icons for the website version, drawn from the game's own goose. iPhones round the corners themselves, so these are full squares."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
import asyncio, math, re
from playwright.async_api import async_playwright
O=ROOT + 'web-icons/'
async def m():
    p=await async_playwright().start(); b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    g=await b.new_page(viewport={'width':432,'height':432}); await g.goto('file://' + ROOT + 'out/test.html'); await g.wait_for_timeout(600)
    inner='<defs>'+await g.evaluate("document.querySelector('#gdefs').innerHTML")+'</defs>'+re.sub(r'^<svg[^>]*>|</svg>$','',await g.evaluate("document.querySelector('.hero .gander').outerHTML"))
    at=lambda a:(f'{216+500*math.cos(a/16*2*math.pi):.0f}',f'{216+500*math.sin(a/16*2*math.pi):.0f}')
    rays=''.join('<path d="M216 216L%s %sL%s %sZ" fill="#ffe27a"/>'%(*at(a),*at(a+.5)) for a in range(16))
    art=f'<rect x="-60" y="-60" width="552" height="552" fill="#ffcb14"/>{rays}<g transform="translate(-41 92) scale(1.98)">{inner}</g>'
    for name,size,k in (('apple-180',180,296),('icon-192',192,296),('icon-512',512,296),('mask-192',192,338),('mask-512',512,338)):
        o=(432-k)/2; await g.set_viewport_size({'width':size,'height':size}); await g.set_content(f'<style>*{{margin:0}}svg{{display:block}}</style><svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="{o} {o} {k} {k}">{art}</svg>'); await g.wait_for_timeout(80); await g.screenshot(path=O+name+'.png')
    await b.close(); await p.stop()
asyncio.run(m())
