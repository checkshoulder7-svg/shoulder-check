# node tests/bundle.mjs art/icon.js out/icon-test.js; node tests/serve.mjs out 8123 &; python3 art/make.py   -> art/out/
import re,base64,os
from playwright.sync_api import sync_playwright
h=open('out/world.html').read(); open('out/icon.html','w').write(re.sub(r'/world-test\.js','/icon-test.js',h)); os.makedirs('art/out',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':1300,'height':800}); g.on('pageerror',lambda e:print('ERR',e)); g.goto('http://localhost:8123/icon.html'); g.wait_for_function("document.title==='ok'",timeout=120000)
    for k,v in g.evaluate('window.out').items(): open(f'art/out/{k}.png','wb').write(base64.b64decode(v.split(',')[1]))
    b.close()
from PIL import Image
i=Image.open('art/out/preview.png').convert('RGB'); i.quantize(255,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.FLOYDSTEINBERG).save('art/out/preview.png') # small enough for every chat app to show
