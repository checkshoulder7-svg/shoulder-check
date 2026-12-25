import { FACE, LINE, picture } from '../src/says.js'
document.body.style.cssText = 'margin:0;background:#0d0e15;color:#cfc9d4;font:15px "Overpass Variable"'
const row = (L, s) => `<div style="display:flex;gap:8px;padding:8px">${L.map((x, i) => `<span style="width:${s + 10}px;height:${s + 10}px;border-radius:12px;background:#191b26;display:grid;place-items:center"><img src="${picture(L, i)}" width=${s} height=${s}></span>`).join('')}</div>`
document.body.innerHTML = row(FACE, 104).replace('display:flex', 'display:flex;flex-wrap:wrap;width:860px') + row(FACE, 38) + row(FACE, 28) + row(LINE, 92) + row(LINE, 26); document.title = 'ok'
