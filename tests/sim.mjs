import * as G from '../src/engine.js'
const M=+process.argv[2]||400, rule=process.argv[3]||'set'
for (const [np,rounds] of [[2,0],[3,0],[4,0],[6,0],[4,25],[4,15]]) {
 let rs=[],out0=0,acts=0,trades=0,seat=Array(6).fill(0),long=0,sec=[],outs=0,caught=0,slipped=0,ow=Array(36).fill(0),wn=Array(36).fill(0)
 for(let g=0;g<M;g++){ const S=G.create(g*7919+np); G.addPlayer(S,'h','Host'); S.players[0].bot=true
  for(let i=1;i<np;i++) G.act(S,'h',{t:'bot'},0); G.act(S,'h',{t:'opts',o:{rounds,build:rule}},0); G.act(S,'h',{t:'start'},0)
  const first=S.players.map(p=>p.id); let now=0,k=0
  const total=()=>S.players.reduce((n,p)=>n+p.cash,0)
  while(S.phase==='play'&&k<20000&&S.round<400){ k++; const a=G.answers(S,now); let e
   const c=G.spotted(S)
   if(c){now=Math.max(now,c.due);e=G.act(S,c.to,{t:'collect',id:c.id},now);if(e)throw new Error(e);caught++}
   else if(a){now+=a[2]; e=G.act(S,a[0],a[1],now); if(a[1].t==='yes'&&!e)trades++}
   else if(S.auction){now=S.auction.ends;G.tick(S,now)}
   else {const w=G.waiting(S);const m=G.houseMove(S,w); now+=900; if(m.t==='end'&&S.claims.length)now=Math.max(now,S.free); e=G.act(S,w,m,now); if(e&&m.t!=='offer') throw new Error(np+' '+JSON.stringify(m)+e)}
   now+=S.evMs; slipped+=S.ev.filter(x=>x.t==='slip').length
   for(const p of S.players){ if(p.cash<0||!Number.isInteger(p.cash)) throw new Error('cash '+p.cash) }
   for(const i of G.owns){const L=S.lots[i]; if(L){ if(G.P(S,L.o).out) throw new Error('ghost owner'); if(L.l&&(L.m||(rule==='set'&&!G.hasSet(S,L.o,i))||(rule==='pair'&&!G.hasSet(S,L.o,i)&&(G.countIn(S,L.o,i)<2||L.l>2)))) throw new Error('bad build'); if(L.l&&(rule==='set'||rule==='pair'&&!G.hasSet(S,L.o,i))) for(const j of G.family(i)) if(S.lots[j]&&S.lots[j].o===L.o&&Math.abs(S.lots[j].l-L.l)>1) throw new Error('uneven')}}
  }
  if(S.phase!=='over') long++; else {const w=S.players.find(p=>p.rank===1); seat[first.indexOf(w.id)]++; for(const i of G.lotsOf(S,w.id)) wn[i]++ }
  rs.push(S.round); sec.push(now/60000); outs+=S.players.filter(p=>p.out).length; acts+=k }
 rs.sort((a,b)=>a-b); sec.sort((a,b)=>a-b)
 console.log(`${np}p cap ${rounds}: rounds med ${rs[M>>1]} p90 ${rs[M*.9|0]} | unfinished ${long} | bot minutes med ${sec[M>>1].toFixed(0)} | outs/game ${(outs/M).toFixed(1)} trades ${(trades/M).toFixed(1)} | seat wins ${seat.slice(0,np)} | rent missed ${(100*slipped/(slipped+caught)).toFixed(0)}%`)
 if(np==4&&!rounds) console.log(' winner holds:',G.GROUPS.map((g,k)=>g+' '+(G.BOARD.map((b,i)=>b.g===k?wn[i]:0).reduce((a,b)=>a+b)/3/M*100|0)+'%').join(', '))
}
