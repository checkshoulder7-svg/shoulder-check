const fs=require('fs');const d=__dirname+'/../src/';
const src=['bank_c5.js','bank_m6.js','bank_air.js','bank_pro.js','bank_road.js'].map(f=>fs.readFileSync(d+f,'utf8')).join('\n');
const code=src.replace(/const bank = [^\n]*\n/,'const bank=(track,topic,name,ref,rows,o={})=>(BANK[track]=BANK[track]||[]).push({topic,name,ref,rows,...o});\n');
eval(code+';globalThis.B=BANK');
const mode=process.argv[2]||'sum';let T=0;
for(const k in B){let n=0,long=0,short=0;for(const t of B[k])for(const r of t.rows){n++;const L=r[1].map(x=>x.length);const s=[...L].slice(1).sort((a,b)=>b-a)[0];
 if(L[0]>s)long++; if(L[0]<Math.min(...L.slice(1)))short++;
 if(mode==='list'&&(!process.argv[3]||process.argv[3]===k)&&L[0]>s*1.18&&L[0]-s>3)console.log(k+'/'+t.topic+' | '+r[0]+'\n     '+r[1].join('  //  '))}
 T+=n;console.log(k,n,'longest-right',(100*long/n).toFixed(0)+'%','shortest-right',(100*short/n).toFixed(0)+'%')}
console.log('TOTAL',T);
