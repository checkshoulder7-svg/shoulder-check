# joins the source into site/. Every file the page loads gets its fingerprint in the name, so a phone can keep it for good
import hashlib,json,os,re,shutil,subprocess,sys
B=os.path.dirname(os.path.abspath(__file__))+'/'; S=B+'src/'; O=B+'out/'; r=lambda f:open(f,encoding='utf-8').read()
shutil.rmtree(O,ignore_errors=True); os.makedirs(O+'a')
js='{\n/* Notation glyphs: Bravura, SIL Open Font License 1.1 */\nconst GL='+r(S+'glyphs.json').strip()+';\n'+'\n'.join(r(S+f) for f in('engine.js','lessons.js','core.js','sound.js','draw.js','app.js'))+'\n}\n'
if '--plain' not in sys.argv:
    open('/tmp/guitar.in.js','w',encoding='utf-8').write(js)
    js=subprocess.run(['node','-e',"const e=require('esbuild');process.stdout.write(e.transformSync(require('fs').readFileSync('/tmp/guitar.in.js','utf8'),{minify:true,target:'es2020',charset:'utf8'}).code)"],capture_output=True,text=True,check=True,cwd=B).stdout
css=r(S+'style.css'); html=r(S+'index.html'); M={}
def put(path,data):
    b=data if isinstance(data,bytes) else data.encode(); h=hashlib.sha256(b).hexdigest()[:10]; n,e=os.path.splitext(os.path.basename(path)); q='/a/'+n+'.'+h+e; open(O+q[1:],'wb').write(b); M[path]=q; return q
for d in('t','f'):
    for f in sorted(os.listdir(B+'site/'+d)): put(f'/{d}/{f}',open(B+f'site/{d}/{f}','rb').read())
sub=lambda s:re.sub(r'/[tf]/[\w.-]+\.(?:webp|woff2)',lambda m:M[m[0]],s)
css=re.sub(r'\n\s*','\n',sub(css)); put('/style.css',css); put('/app.js',sub(js))
html=sub(html).replace('/style.css',M['/style.css']).replace('/app.js',M['/app.js']); open(O+'index.html','w',encoding='utf-8').write(html)
if os.path.isdir(B+'site/i'): shutil.copytree(B+'site/i',O+'i')
man={"name":"Guitar study path","short_name":"Guitar path","id":"/","start_url":"/","scope":"/","display":"standalone","background_color":"#3f1f13","theme_color":"#371a10","icons":[{"src":"/i/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"/i/icon-512.png","sizes":"512x512","type":"image/png"},{"src":"/i/mask-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}
open(O+'manifest.webmanifest','w').write(json.dumps(man))
fp=open(B+'apk/fingerprint.txt').read().strip(); os.makedirs(O+'.well-known'); open(O+'.well-known/assetlinks.json','w').write(json.dumps([{"relation":["delegate_permission/common.handle_all_urls"],"target":{"namespace":"android_app","package_name":"app.guitarpath.study","sha256_cert_fingerprints":[fp]}}]))
if os.path.exists(B+'apk/Guitar-path.apk'): shutil.copy(B+'apk/Guitar-path.apk',O+'Guitar-path.apk')
files=['/']+sorted(M.values())+['/manifest.webmanifest','/i/icon-192.png']; v=hashlib.sha256((html+''.join(files)).encode()).hexdigest()[:10]
open(O+'sw.js','w').write(r(S+'sw.js').replace('__V__',v).replace('"__FILES__"',json.dumps(files)))
# what the loader copies to Cloudflare, with fingerprints
T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json','.apk':'application/vnd.android.package-archive','.txt':'text/plain'}
L=[('/'+os.path.relpath(os.path.join(d,f),O),os.path.relpath(os.path.join(d,f),B)) for d,_,fs in os.walk(O) for f in sorted(fs)]+[('worker.js','server/guitar.js'),('headers.txt','server/headers.txt')]
E=[]
for n,src in sorted(L): b=open(B+src,'rb').read(); E.append({'name':n,'src':src,'type':T[os.path.splitext(n)[1]],'h':hashlib.sha256(b).hexdigest()[:32],'size':len(b)})
open(B+'deploy.json','w').write(json.dumps({'version':v,'files':E},indent=1))
t=sum(os.path.getsize(os.path.join(d,f)) for d,_,fs in os.walk(O) for f in fs); print('version',v,'| files',sum(len(f) for _,_,f in os.walk(O)),'|',t//1024,'KB | app.js',len(js)//1024,'KB | css',len(css)//1024,'KB')
