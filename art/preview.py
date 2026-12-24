from playwright.sync_api import sync_playwright
import base64
f=base64.b64encode(open('node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2','rb').read()).decode()
own={1:'#54b4ff',4:'#ffcf3f',6:'#ff7a45',8:'#3fce93'}
T=[(i*171+6,24) for i in range(7)]+[(6*171+6,24+k*200) for k in (1,2)]
h='<style>@font-face{font-family:S;font-weight:400 900;src:url(data:font/woff2;base64,'+f+')}body{margin:0;width:1200px;height:630px;background:#1d1f22;position:relative;overflow:hidden;font-family:S;color:#f4f2ec}i{position:absolute;width:159px;height:186px;border-radius:20px}h1{position:absolute;left:48px;bottom:104px;margin:0;font-size:170px;line-height:.86;font-weight:800;letter-spacing:-.05em}p{position:absolute;left:54px;bottom:42px;margin:0;font-size:32px;color:#a6a9af}</style>'+''.join(f'<i style="left:{x}px;top:{y}px;background:{own.get(k,"#2c2f34")}"></i>' for k,(x,y) in enumerate(T))+'<h1>Corner<br>Lot</h1><p>Buy the block. Charge your friends rent.</p>'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(viewport={'width':1200,'height':630}); g.set_content(h); g.wait_for_timeout(300); g.screenshot(path='art/out/preview.png'); b.close()
