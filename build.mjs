// node build.mjs            -> site/ (the real website)     node build.mjs test -> out/ (for the checks)
import { build } from 'esbuild'
import fs from 'fs'
import { createHash } from 'crypto'
const test = process.argv[2] === 'test', V = JSON.parse(fs.readFileSync('src/version.json'))
const SITE = V.site, SERVER = V.server, out = test ? 'out' : 'site'
fs.mkdirSync(out, { recursive: true })
const js = (await build({ entryPoints: ['src/main.js'], bundle: true, minify: !test, format: 'iife', target: 'es2022', write: false, define: { __N__: JSON.stringify(V.n), __SERVER__: JSON.stringify(SERVER), __SITE__: JSON.stringify(SITE), __APK__: JSON.stringify(V.apk ? 'Nightopoly.apk' : '') } })).outputFiles[0].text
const face = (n, w, f) => `@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync('node_modules/' + f).toString('base64')}) format("woff2")}`
// phones whose browser is a little older can't mix colours, so each mix gets a plain colour in front of it
const plain = s => s.replace(/([a-z-]+):([^;{}]*color-mix\([^;{}]*)(?=[;}])/g, (m, k, v) => `${k}:${v.replace(/color-mix\(in srgb,\s*var\(--\w+\) \d+%,\s*(#\w+|transparent)\)/g, (_, b) => b === 'transparent' ? 'rgba(190,196,222,.16)' : '#1b1d28')};${m}`)
const css = face('Overpass Variable', '100 900', '@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2') + face('Big Shoulders', '100 900', '@fontsource-variable/big-shoulders/files/big-shoulders-latin-standard-normal.woff2') + plain((await build({ entryPoints: ['src/style.css'], minify: true, write: false })).outputFiles[0].text)
const web = fs.readFileSync('src/web.js', 'utf8')
const head = `<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Nightopoly"><meta property="og:title" content="Nightopoly"><meta property="og:description" content="Buy the world. Charge your friends rent."><meta property="og:image" content="${SITE}preview.png"><meta name="twitter:card" content="summary_large_image">`
let h = fs.readFileSync('src/index.html', 'utf8')
const put = (a, b) => { h = h.split(a).join(b) }
put('<!--HEAD-->', (test ? '<script>window.CL_TEST=1;window.CL_SERVER=new URLSearchParams(location.search).get("server")||localStorage.getItem("srv")||undefined;if(window.CL_SERVER)localStorage.setItem("srv",window.CL_SERVER)</script>' : '') + head); put('/*CSS*/', css); put('/*JS*/', js.replace(/<\/script/g, '<\\/script')); put('<!--TAIL-->', `<script>${web}</script>`)
fs.writeFileSync(out + '/index.html', h)
const id = createHash('sha256').update(h).digest('hex').slice(0, 12)
fs.writeFileSync(out + '/sw.js', fs.readFileSync('src/sw.js', 'utf8').replace('__ID__', id))
fs.writeFileSync(out + '/manifest.webmanifest', JSON.stringify({ name: 'Nightopoly', short_name: 'Nightopoly', description: 'A property trading game for 2 to 6 friends.', start_url: './', scope: './', id: './', display: 'standalone', display_override: ['fullscreen', 'standalone'], orientation: 'any', background_color: '#07080d', theme_color: '#07080d', categories: ['games'], icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }))
fs.writeFileSync(out + '/.nojekyll', ''); fs.writeFileSync(out + '/version.json', JSON.stringify({ n: V.n, id }))
for (const f of fs.existsSync('art/out') ? fs.readdirSync('art/out') : []) if (!f.startsWith('apk-')) fs.copyFileSync('art/out/' + f, out + '/' + f)
if (!test) { const w = (await build({ entryPoints: ['server/worker.js'], bundle: true, minify: true, format: 'esm', external: ['cloudflare:workers'], write: false })).outputFiles[0].text; fs.mkdirSync('server/out', { recursive: true }); fs.writeFileSync('server/out/worker.js', w); fs.writeFileSync('server/out/pushreal.js', (await build({ entryPoints: ['tests/pushreal.js'], bundle: true, minify: true, format: 'esm', write: false })).outputFiles[0].text); console.log('server', w.length) }
console.log(out, (h.length / 1024 | 0) + ' KB', id)
