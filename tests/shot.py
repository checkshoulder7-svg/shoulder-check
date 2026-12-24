import sys
from playwright.sync_api import sync_playwright
url,out,w,h=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); s=float(sys.argv[5]) if len(sys.argv)>5 else 1
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=s); g.on('console',lambda m:print(m.type,m.text[:400])); g.on('pageerror',lambda e:print('ERR',e)); g.goto('http://localhost:8123/'+url); g.wait_for_function("document.title==='ok'",timeout=60000); g.screenshot(path=out); b.close()
