# the installed game on its very first open: does it say when it's saved, does it open with no internet, and does it leave the network alone then?
import asyncio
from playwright.async_api import async_playwright
from sheetw import D, sheet
U='http://localhost:8123/shoulder-check/'
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for name,app in (('installed',True),('in a Safari tab',False)):
            c=await b.new_context(viewport={'width':402,'height':812},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True)
            if app: await c.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
            g=await c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)[:300])); reqs=[]; c.on('request',lambda r:reqs.append(r.url.split('/')[-1]))
            await g.goto(U); await g.wait_for_timeout(1400); print(name,'| message:',await g.evaluate("(document.querySelector('.toast')||{}).textContent")); await g.screenshot(path=D+('sv1' if app else 'sv2')+'.png')
            await g.wait_for_timeout(5500); print('  gone after a while:',await g.evaluate("!document.querySelector('.toast')"))
            if app:
                await g.click('#h-set'); await g.wait_for_timeout(400); print('  settings says:',await g.evaluate("document.querySelector('.ver').innerText.replace('\\n',' / ')")); await g.screenshot(path=D+'sv3.png'); await g.evaluate("document.querySelector('.dlg [data-x]').click()")
            await c.set_offline(True); await g.close(); reqs.clear(); g=await c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)[:300])); await g.goto(U); await g.wait_for_timeout(2500)
            print('  no internet: opened',await g.evaluate("[document.title,navigator.onLine,!!document.querySelector('.hero')]"),'| asked the network for:',[r for r in reqs if r not in('',)]); await g.screenshot(path=D+('sv4' if app else 'sv5')+'.png')
            await g.click('#h-set'); await g.wait_for_timeout(300); await g.evaluate("document.querySelector('#cku').click()"); await g.wait_for_timeout(500); print('  check for a new version says:',await g.evaluate("document.querySelector('#cku').textContent"))
            await c.set_offline(False); await g.wait_for_timeout(1500); await g.evaluate("document.querySelector('.dlg [data-x]')&&document.querySelector('.dlg [data-x]').click()"); print('  back online, errors:',errs); await c.close()
        await b.close()
    sheet(['sv1','sv3','sv4','sv2'],'sv',900)
asyncio.run(m())
