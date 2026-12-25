// makes the small pages the pictures are taken from, with the game's own lettering
import fs from 'fs'
import { build } from 'esbuild'
const F = [['Big Shoulders', '100 900', '@fontsource-variable/big-shoulders/files/big-shoulders-latin-standard-normal.woff2'], ['Overpass Variable', '100 900', '@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2']]
const css = F.map(([n, w, f]) => `@font-face{font-family:'${n}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync('node_modules/' + f).toString('base64')}) format('woff2')}`).join('')
for (const n of process.argv.slice(2)) { await build({ entryPoints: [fs.existsSync(`art/${n}.js`) ? `art/${n}.js` : `tests/${n}.js`], bundle: true, format: 'esm', outfile: `out/${n}-test.js`, logLevel: 'warning' }); fs.writeFileSync(`out/${n}.html`, `<!DOCTYPE html><meta charset=utf-8><style>${css}html,body{margin:0;height:100%;background:#07080d}canvas#c{position:fixed;inset:0;width:100%;height:100%}</style><canvas id=c></canvas><script type=module src=${n}-test.js></script>`) }
