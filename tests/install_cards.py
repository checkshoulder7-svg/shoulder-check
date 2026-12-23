import asyncio, json, sys
from playwright.async_api import async_playwright
U='http://localhost:8123/shoulder-check/'
IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/%s Mobile/15E148 Safari/604.1'
UAS={'ios27':IOS%'27.1','ios26':IOS%'26.4','ios18':IOS%'18.6','ipad':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15','crios':'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/149.0.7100.50 Mobile/15E148 Safari/604.1','insta':'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 390.0.0.28.85','droid':'Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Mobile Safari/537.36','droidfb':'Mozilla/5.0 (Linux; Android 16; SM-S931W; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/149.0.0.0 Mobile Safari/537.36 [FB_IAB/Orca-Android;FBAV/520.0;]'}
async def main():
    p=await async_playwright().start(); b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    for k,ua in UAS.items():
        w,h=(820,1180) if k=='ipad' else (393,759)
        c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1,has_touch=True,is_mobile=True,user_agent=ua,service_workers='block')
        await c.add_init_script("Object.defineProperty(navigator,'platform',{get:()=>%s});"%json.dumps('MacIntel' if k=='ipad' else 'iPhone' if 'iPhone' in ua else 'Linux armv8l'))
        g=await c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)[:300])); g.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' else None)
        await g.goto(U); await g.wait_for_timeout(2100); await g.screenshot(path=f'shots/w_{k}.png')
        if k in('ios27','droid'):
            if k=='droid':
                await g.evaluate("(()=>{const e=new Event('beforeinstallprompt');e.prompt=()=>{window.__p=1};e.userChoice=new Promise(r=>setTimeout(()=>r({outcome:'accepted'}),300));dispatchEvent(e)})()"); await g.wait_for_timeout(500); await g.screenshot(path='shots/w_droid2.png'); await g.click('#igo'); await g.wait_for_timeout(700); await g.screenshot(path='shots/w_droid3.png'); print('prompt called',await g.evaluate('window.__p'))
            await g.click('.dlg [data-x]'); await g.wait_for_timeout(500); await g.screenshot(path=f'shots/w_{k}_home.png'); await g.evaluate('scrollTo(0,99999)'); await g.wait_for_timeout(300); await g.screenshot(path=f'shots/w_{k}_foot.png'); await g.click('#h-set'); await g.wait_for_timeout(500); await g.screenshot(path=f'shots/w_{k}_set.png')
        print(k,'errors:',errs)
        await c.close()
    await b.close(); await p.stop()
asyncio.run(main())
