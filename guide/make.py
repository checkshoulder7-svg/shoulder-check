import asyncio, segno, base64
from playwright.async_api import async_playwright
b=lambda f:base64.b64encode(open(f,'rb').read()).decode()
URL='https://checkshoulder7-svg.github.io/shoulder-check/'; APK=URL+'Shoulder-Check.apk'
QR=segno.make(URL,error='m').svg_inline(scale=4,omitsize=True,border=2,dark='#141a33',light='#fff')
ICON='data:image/png;base64,'+b('live/shoulder-check/icons/icon-512.png'); HERO='data:image/jpeg;base64,'+b('live/shoulder-check/icons/preview.jpg'); INST='data:image/png;base64,'+b('c_inst.png')
N='web/fonts/node_modules/'; import glob
FD=glob.glob(N+'@fontsource/red-hat-display/files/*.woff2')[0]; FT=glob.glob(N+'@fontsource-variable/red-hat-text/files/*wght*.woff2')[0]
G={'share':'<path d="M12 15V3.5M7.8 7.5L12 3.3 16.2 7.5M8 10.5H5.5V20.5H18.5V10.5H16"/>','lines':'<path d="M4 7.5H20M4 12H20M4 16.5H13"/>','dots':'<path d="M5.5 12H5.6M12 12H12.1M18.5 12H18.6" stroke-width="4"/>','vdots':'<path d="M12 5.5V5.6M12 12V12.1M12 18.5V18.6" stroke-width="4"/>','more':'<path d="M6 9.5L12 15.5 18 9.5"/>','plus':'<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M12 8.5V15.5M8.5 12H15.5"/>'}
K='#1b2144'
def g(k,x,y,s=20): return f'<svg x="{x}" y="{y}" width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="{K}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">{G[k]}</svg>'
def il(k): return f'<span class="gl"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">{G[k]}</svg></span>'
def T(x,y,t,s=11,w=500,c=K,a='start'): return f'<text x="{x}" y="{y}" font-size="{s}" font-weight="{w}" fill="{c}" text-anchor="{a}">{t}</text>'
n=[0]
def goose(x,y,s):
    n[0]+=1; return f'<svg x="{x}" y="{y}" width="{s}" height="{s}" viewBox="0 0 100 100"><clipPath id="c{n[0]}"><rect width="100" height="100" rx="22"/></clipPath><image href="{ICON}" width="100" height="100" clip-path="url(#c{n[0]})"/></svg>'
def ring(x,y,w,h,r=12): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="none" stroke="#e8562a" stroke-width="3"/>'
def pic(s): return f'<svg class="pic" viewBox="0 0 170 112"><rect width="170" height="112" rx="14" fill="#e4e2f0"/>{s}</svg>'
W=lambda x,y,w,h,r=14:f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="#fff"/>'
def opener(app): return pic(W(12,12,132,44)+T(24,31,'Try this driving quiz!',10.5)+T(24,47,'https://...',10.5,600,'#2f56c4')+W(10,68,150,32,16)+T(85,88,f'Open in {app}',10.5,700,a='middle')+ring(10,68,150,32,16))
home=lambda:pic(''.join(f'<rect x="{x}" y="{y}" width="28" height="28" rx="7" fill="#fff" opacity=".75"/>' for x,y in((16,14),(53,14),(127,14),(16,70),(53,70),(90,70),(127,70)))+goose(86,10,36)+T(104,60,'Shoulder Check',7.5,600,a='middle')+ring(82,6,44,44,12))
i2=pic(W(10,10,112,50,12)+g('share',18,15,18)+T(44,28,'Share',11,700)+T(44,50,'Add Bookmark',10,500,'#6d7191')+W(10,68,150,32,16)+g('lines',17,74)+T(95,88,'the web address',10,500,'#555a7c','middle')+ring(13,70,28,28,14)+ring(13,12,74,24,9))
i3=pic(W(10,10,150,92)+''.join(f'<circle cx="{x}" cy="32" r="13" fill="#eceaf5"/>' for x in(32,66,100,137))+g('more',128,23,18)+T(137,56,'View More',8,700,a='middle')+g('plus',20,71)+T(47,85,'Add to Home Screen',10.5,700)+ring(110,14,54,48,10)+ring(14,67,142,28,9))
i4=pic(W(10,10,150,92)+'<rect x="116" y="16" width="37" height="22" rx="11" fill="#0a7cff"/>'+T(134.5,31,'Add',10.5,700,'#fff','middle')+goose(19,17,30)+T(56,30,'Shoulder',9,700)+T(56,41,'Check',9,700)+'<path d="M18 62H152" stroke="#dfddec"/>'+T(18,84,'Open as Web App',9.5)+'<rect x="121" y="71" width="32" height="19" rx="9.5" fill="#34c759"/><circle cx="143.5" cy="80.5" r="7.8" fill="#fff"/>'+ring(112,12,45,30,14))
a2=pic(f'<clipPath id="ci"><rect x="6" y="5" width="158" height="102" rx="10"/></clipPath><g clip-path="url(#ci)"><rect width="170" height="112" fill="#1f2650"/><image href="{INST}" x="6" y="3" width="158" height="106.2"/></g>'+ring(12,74,146,31,10))
a3=pic(W(10,14,150,84)+T(22,34,'Install app',11.5,700)+goose(21,43,24)+T(53,59,'Shoulder Check',10,600)+T(98,88,'Cancel',10,600,'#555a7c','end')+T(145,88,'Install',10,700,'#2f56c4','end')+ring(106,72,46,23,11))
def steps(L): return ''.join(f'<section class="st">{p}<div><h2><i>{k+1}</i><span>{h}</span></h2><p>{t}</p></div></section>' for k,(p,h,t) in enumerate(L))
IOS=steps([(opener('Safari'),'Open the link in Safari',f'<a href="{URL}">Tap here to open the game.</a> If it opens inside Messenger or Instagram, copy the link and paste it into <b>Safari</b>.'),
(i2,'Tap the menu, then Share',f'Tap {il("lines")} beside the web address. On iOS 26 it’s {il("dots")}. Then tap {il("share")} <b>Share</b>.'),
(i3,'Find Add to Home Screen',f'Tap {il("more")} <b>View More</b>, then {il("plus")} <b>Add to Home Screen</b>. Scroll down if you don’t see it.'),
(i4,'Tap Add','Leave <b>Open as Web App</b> switched on. Tap <b>Add</b> at the top.'),
(home(),'Open the goose','Do this while you’re still online. When it says <b>Saved</b>, it works in airplane mode.')])
AND=steps([(opener('Chrome'),'Open the link in Chrome',f'<a href="{URL}">Tap here to open the game.</a> If it opens inside another app, copy the link and paste it into <b>Chrome</b>.'),
(a2,'Tap Install',f'See steps instead of a button? Tap {il("vdots")} in Chrome, then <b>Install app</b> or <b>Add to Home screen</b>.'),
(a3,'Tap Install again','Chrome asks if you’re sure. It can take a few seconds to finish.'),
(home(),'Open the goose','Do this while you’re still online. Not on your Home screen? Swipe up and look in your apps.')])
head=lambda t,s:f'<header>{f"<svg width=58 height=58>{goose(0,0,58)}</svg>"}<div><h1>{t}</h1><p>{s}</p></div></header>'
CSS=f'''@font-face{{font-family:D;src:url(data:font/woff2;base64,{b(FD)})}}@font-face{{font-family:X;src:url(data:font/woff2;base64,{b(FT)});font-weight:300 700}}
@page{{size:5.5in 8.5in;margin:0}}*{{box-sizing:border-box;margin:0}}body{{font:500 12pt/1.42 X,sans-serif;color:{K};-webkit-print-color-adjust:exact}}svg text{{font-family:X}}a{{color:#2546a8;font-weight:700}}
.pg{{width:5.5in;height:8.5in;break-after:page;display:flex;flex-direction:column;overflow:hidden;background:#fff}}.pg:last-child{{break-after:auto}}
header{{background:linear-gradient(100deg,#141a33 35%,#5a3a66 75%,#d9775a);color:#fff3e0;display:flex;gap:16px;align-items:center;padding:20px 36px}}header svg{{flex:none}}h1{{font:20pt/1.12 D;letter-spacing:-.01em}}header p{{font-size:11.5pt;margin-top:3px}}
.in{{flex:1;padding:20px 36px 24px;display:flex;flex-direction:column;justify-content:space-between}}
.st{{display:grid;grid-template-columns:162px 1fr;gap:20px;align-items:center}}.pic{{width:100%;display:block}}h2{{font:14pt/1.2 D;display:flex;gap:9px;margin-bottom:5px}}h2 i{{flex:none;font:700 11.5pt X;width:25px;height:25px;border-radius:50%;background:#ffb85c;display:grid;place-items:center}}h2 span{{padding-top:1px}}
.gl{{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:6px;background:#39447f;vertical-align:-6px}}.gl svg{{width:16px;height:16px}}
.file{{background:#fff0d9;border-radius:14px;padding:14px 18px;font-size:11pt}}.file h2{{font-size:12.5pt}}
.cover{{background:#141a33;color:#fff3e0}}.cover .hero{{width:100%;display:block}}.cover .in{{padding-top:26px;justify-content:space-between}}.lead{{font-size:14.5pt;line-height:1.4}}
.go{{display:flex;gap:20px;align-items:center}}.go svg{{width:128px;height:128px;flex:none;border-radius:10px}}.btn{{display:inline-block;background:#ffb85c;color:#141a33;font:14pt/1 D;text-decoration:none;border-radius:12px;padding:14px 20px}}.go p{{margin-top:9px;font-size:11pt}}.url{{color:#ffd9a3;font-size:9.5pt;white-space:nowrap}}
.pick{{display:grid;grid-template-columns:1fr 1fr;gap:12px}}.pick a{{background:#262f5c;color:#fff3e0;text-decoration:none;border-radius:14px;padding:14px 18px;font:14pt/1.2 D}}.pick small{{display:block;font:500 11pt/1.3 X;color:#d3d4ea;margin-top:3px}}
.foot{{font-size:9.5pt;line-height:1.4}}.cover .foot{{color:#c3c5de}}
.help{{justify-content:flex-start;gap:13px}}.help h3{{font:14pt/1.2 D;margin:2px 0 0}}.help .file h3{{margin-bottom:6px}}.help p{{font-size:11.5pt}}'''
H=f'''<!DOCTYPE html><html lang="en-CA"><head><meta charset="utf-8"><title>Shoulder Check: put it on your phone</title><style>{CSS}</style></head><body>
<div class="pg cover"><img class="hero" src="{HERO}" alt="Shoulder Check, a Manitoba driving quiz. A goose in an orange cap drives into the sunset and asks: Could you pass?"><div class="in"><p class="lead">A free study game for Manitoba driving tests. Put it on your phone and it works like any other app, even without internet.</p>
<div class="go">{QR}<div><a class="btn" href="{URL}">Open Shoulder Check</a><p>Or point a phone camera at the code.</p><a class="url" href="{URL}">{URL[8:]}</a></div></div>
<div class="pick"><a href="#ios">iPhone<small>Steps on page 2</small></a><a href="#and">Android<small>Steps on page 3</small></a></div>
<p class="foot">Shoulder Check is an unofficial study game. It isn’t made or approved by Manitoba Public Insurance. Always go by MPI’s own handbooks.</p></div></div>
<div class="pg" id="ios">{head('Put it on your iPhone','No App Store needed. About a minute.')}<div class="in">{IOS}</div></div>
<div class="pg" id="and">{head('Put it on your Android','No Play Store needed. About a minute.')}<div class="in">{AND}<div class="file"><h2>Already have the app file?</h2><p>If someone sent you an older one, <a href="{APK}">download the newest</a> and install it over top. Your progress stays, and it updates itself from then on. Android may ask you to allow installs from Chrome. You can turn that off again afterwards.</p></div></div></div>
<div class="pg">{head('Good to know','Updates, the leaderboard and quick fixes')}<div class="in help">
<p><b>Updates come by themselves.</b> Open the game while you’re online and it gets the newest version. Your progress stays.</p>
<div class="file"><h3>Get on the leaderboard</h3><p>Tap <b>Leaderboard</b>, then <b>Pick a name</b>. Every right answer is a km, and it starts over every Monday. Everyone who plays can see your driver name, vehicle and km, so don’t use your full name. You don’t have to join to play.</p></div>
<h3>If something goes wrong</h3>
<p><b>iPhone: you already see {il("share")}.</b> Tap it and skip the menu. On older iPhones it’s at the bottom of Safari.</p>
<p><b>The install buttons are missing.</b> You’re probably inside another app, like Messenger. Copy the link into Safari or Chrome.</p>
<p><b>There’s no sound.</b> Turn up the volume. On iPhone, turn off silent mode too.</p>
<p><b>Your progress is missing.</b> The browser and the iPhone icon save separately, so always play from the goose. To bring progress over, open the game’s settings in Safari and tap <b>Move progress to another phone</b>.</p>
</div></div></body></html>'''
OUT='Shoulder Check Install Guide.pdf'
async def m():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']); q=await br.new_page(); await q.set_content(H); await q.evaluate('document.fonts.ready')
        print(await q.evaluate("[...document.querySelectorAll('.pg')].map(e=>{const i=e.querySelector('.in');return [e.scrollHeight,i.scrollHeight-i.clientHeight]})"))
        await q.pdf(path=OUT,prefer_css_page_size=True,print_background=True,tagged=True); await br.close()
asyncio.run(m())
import subprocess, cv2; from pypdf import PdfReader; from PIL import Image
subprocess.run(['pdftoppm','-r','90','-png',OUT,'v'],stderr=subprocess.DEVNULL)
I=[Image.open(f'v-{i}.png') for i in range(1,5)]; w,h=I[0].size; s=Image.new('RGB',(w*4+48,h),'#888'); [s.paste(i,(k*(w+16),0)) for k,i in enumerate(I)]; s.save('s.png')
r=PdfReader(OUT); print(len(r.pages),'QR',cv2.QRCodeDetector().detectAndDecode(cv2.imread('v-1.png'))[0])
print(set(o.get_object().get('/A',{}).get('/URI') for p in r.pages for o in p.get('/Annots',[]) or []))
