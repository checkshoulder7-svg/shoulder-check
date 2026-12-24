# "Send it to a friend" sends the install guide PDF: on both kinds of phone, on slow internet, offline, without file sharing, on a computer
import asyncio,re
from playwright.async_api import async_playwright
U='http://localhost:8123/shoulder-check/'
AND='Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Mobile Safari/537.36'
IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.1 Mobile/15E148 Safari/604.1'
MOCK="""(()=>{window.LOG=[];const mode='%s';let n=0;Object.defineProperty(navigator,'platform',{get:()=>'%s'});
navigator.canShare=d=>mode!=='nofile';navigator.share=async d=>{if(mode==='late'&&!n++){throw new DOMException('x','NotAllowedError')}const f=(d.files||[])[0];LOG.push({file:f&&f.name,type:f&&f.type,size:f&&f.size,head:f&&(await f.slice(0,5).text()),text:d.text,url:d.url})}})()"""
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
        for name,ua,plat,mode,wait in (('Android',AND,'Linux armv8l','ok',6500),('iPhone',IOS,'iPhone','ok',6500),('tapped at once',AND,'Linux armv8l','ok',300),('slow, needs a second tap',AND,'Linux armv8l','late',300),('no file sharing',AND,'Linux armv8l','nofile',6500),('computer',None,'Win32','pc',500)):
            c=await b.new_context(viewport={'width':393,'height':800},permissions=['clipboard-read','clipboard-write'],accept_downloads=True,**({'user_agent':ua,'has_touch':True} if ua else {}))
            if mode!='pc': await c.add_init_script(MOCK%(mode,plat))
            await c.add_init_script("try{localStorage.setItem('shoulder-check-1',JSON.stringify({v:1,tv:2,km:40,rounds:3,seen:{inst:1,gift:1}}))}catch(e){}")
            g=await c.new_page(); err=[]; g.on('pageerror',lambda e:err.append(str(e))); got=[]; g.on('download',lambda d:got.append(d.suggested_filename)); req=[]; g.on('request',lambda r:req.append(r.url) if '.pdf' in r.url else None)
            await g.goto(U); await g.wait_for_timeout(wait); s=g.locator('.send').first; await s.scroll_into_view_if_needed(); await s.click(); await g.wait_for_timeout(700)
            say=await s.inner_text()
            if mode=='late': await s.click(); await g.wait_for_timeout(400)
            log=await g.evaluate("window.LOG||[]"); print(f'{name}: button "{say}"',log or got,'| fetched',len(req),'| errors',err)
            if name=='Android':
                await g.reload(); await g.wait_for_timeout(1500); await c.set_offline(True); await g.reload(); await g.wait_for_timeout(1200); s=g.locator('.send').first; await s.click(); await g.wait_for_timeout(600); l=await g.evaluate("LOG"); print('   airplane mode:',l and l[0]['file'],l and l[0]['size'],'| fetched in all',len(req))
                await c.set_offline(False); await g.evaluate("document.querySelector('#hud button:last-child').click()"); await g.wait_for_timeout(500); await g.click('#snd'); await g.wait_for_timeout(500); print('   from Settings:',(await g.evaluate("LOG"))[-1]['file'])
            if mode=='pc': print('   copied:',await g.evaluate("navigator.clipboard.readText()"))
            await c.close()
        await b.close()
asyncio.run(m())
