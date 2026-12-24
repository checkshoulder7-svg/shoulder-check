// node build.mjs            -> site/ (the real website)     node build.mjs test -> out/ (for the checks)
import { build } from 'esbuild'
import fs from 'fs'
import { createHash } from 'crypto'
const test = process.argv[2] === 'test', V = JSON.parse(fs.readFileSync('src/version.json'))
const SITE = V.site, SERVER = V.server, out = test ? 'out' : 'site'
fs.mkdirSync(out, { recursive: true })
const js = (await build({ entryPoints: ['src/main.js'], bundle: true, minify: !test, format: 'iife', target: 'es2021', write: false, define: { __SERVER__: JSON.stringify(SERVER), __SITE__: JSON.stringify(SITE), __APK__: JSON.stringify(V.apk ? 'Corner-Lot.apk' : '') } })).outputFiles[0].text
const font = fs.readFileSync('node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2').toString('base64')
const css = `@font-face{font-family:"Schibsted Grotesk Variable";font-weight:400 900;src:url(data:font/woff2;base64,${font}) format("woff2")}` + (await build({ entryPoints: ['src/style.css'], minify: true, write: false })).outputFiles[0].text
const web = fs.readFileSync('src/web.js', 'utf8')
const head = `<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png"><meta name="apple-mobile-web-app-title" content="Corner Lot"><meta property="og:title" content="Corner Lot"><meta property="og:description" content="Buy the block. Charge your friends rent."><meta property="og:image" content="${SITE}preview.png"><meta name="twitter:card" content="summary_large_image">`
let h = fs.readFileSync('src/index.html', 'utf8')
const put = (a, b) => { h = h.split(a).join(b) }
put('<!--HEAD-->', (test ? '<script>window.CL_TEST=1;window.CL_SERVER=new URLSearchParams(location.search).get("server")||localStorage.getItem("srv")||undefined;if(window.CL_SERVER)localStorage.setItem("srv",window.CL_SERVER)</script>' : '') + head); put('/*CSS*/', css); put('/*JS*/', js.replace(/<\/script/g, '<\\/script')); put('<!--TAIL-->', `<script>${web}</script>`)
fs.writeFileSync(out + '/index.html', h)
const id = createHash('sha256').update(h).digest('hex').slice(0, 12)
fs.writeFileSync(out + '/sw.js', fs.readFileSync('src/sw.js', 'utf8').replace('__ID__', id))
fs.writeFileSync(out + '/manifest.webmanifest', JSON.stringify({ name: 'Corner Lot', short_name: 'Corner Lot', description: 'A property trading game for 2 to 6 friends.', start_url: './', scope: './', id: './', display: 'standalone', orientation: 'portrait', background_color: '#1d1f22', theme_color: '#1d1f22', categories: ['games'], icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }))
fs.writeFileSync(out + '/.nojekyll', ''); fs.writeFileSync(out + '/version.json', JSON.stringify({ n: V.n, id }))
for (const f of fs.existsSync('art/out') ? fs.readdirSync('art/out') : []) if (!f.startsWith('apk-')) fs.copyFileSync('art/out/' + f, out + '/' + f)
if (!test) { const w = (await build({ entryPoints: ['server/worker.js'], bundle: true, minify: true, format: 'esm', external: ['cloudflare:workers'], write: false })).outputFiles[0].text; fs.mkdirSync('server/out', { recursive: true }); fs.writeFileSync('server/out/worker.js', w); console.log('server', w.length) }
console.log(out, (h.length / 1024 | 0) + ' KB', id)
