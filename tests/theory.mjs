import fs from 'fs';
import {Scale,Chord,Key,Note,Interval} from 'tonal';
const D=new URL('../src/',import.meta.url).pathname;
const src=fs.readFileSync(D+'engine.js','utf8')+'\n'+fs.readFileSync(D+'lessons.js','utf8')+'\nreturn {G,LES,SECT,SC,CH,LIBQ,MODES,build,names,pcOf,shapeOf,at,PC,SIG,FORM,MIDI,INT,clean,ALLR,Q7,MF}';
const E=new Function(src)();
const {G,LES,SC,CH,LIBQ,MODES,build,names,pcOf,shapeOf,at,PC,SIG,INT}=E;
const T=n=>n.replace(/♯/g,'#').replace(/♭/g,'b').replace(/𝄪/g,'##').replace(/𝄫/g,'bb');
const U=n=>n.replace(/##/g,'𝄪').replace(/#/g,'♯').replace(/bb/g,'𝄫').replace(/b/g,'♭');
let bad=0;const err=(...a)=>{if(bad++<40)console.log('BAD',...a)};
// 1. scales & chords vs tonal
const sm={'Major':'major','Natural minor':'minor','Major pentatonic':'major pentatonic','Minor pentatonic':'minor pentatonic','Blues':'minor blues','Dorian':'dorian','Phrygian':'phrygian','Lydian':'lydian','Mixolydian':'mixolydian','Locrian':'locrian','Harmonic minor':'harmonic minor','Melodic minor':'melodic minor'};
const roots=['C','G','D','A','E','B','F♯','F','B♭','E♭','A♭','D♭','C♯'];
let n=0;
for(const r of roots)for(const s in sm){const a=names(r,SC[s]).map(T).join(),b=Scale.get(T(r)+' '+sm[s]).notes.join();n++;if(a!==b)err('scale',r,s,a,b)}
for(const [s,t] of [['Whole tone','whole tone'],['Diminished','diminished'],['Chromatic','chromatic']])for(const r of roots){const a=[...new Set(names(r,SC[s]).map(pcOf))].sort().join(),b=Scale.get(T(r)+' '+t).notes.map(x=>Note.chroma(x)).sort().join();n++;if(a!==b)err('sym',r,s,a,b)}
const cm={'':'M','m':'m','5':'5','7':'7','m7':'m7','maj7':'maj7','sus2':'sus2','sus4':'sus4','6':'6','m6':'m6','dim':'dim','m7♭5':'m7b5','dim7':'dim7','aug':'aug','add9':'Madd9','9':'9','maj9':'maj9','m9':'m9','7sus4':'7sus4'};
for(const r of roots)for(const q in CH){const c=Chord.get(T(r)+cm[q]);if(c.empty){err('no chord',q);continue}const a=names(r,CH[q][1]).map(T).sort().join(),b=[...c.notes].sort().join();n++;if(a!==b)err('chord',r+q,a,b)}
for(const k in SIG){const m=Key.majorKey(T(k));n++;if(m.alteration!==SIG[k])err('sig',k,m.alteration,SIG[k])}
console.log('scale/chord/key spellings compared:',n);
// 2. every library shape spells its chord
let sh=0;for(const q of LIBQ)for(const p of PC){const s=shapeOf(p,q),f=build(p,CH[q][1]).map(x=>x.pc),got=[...new Set(s.f.map((x,i)=>x==null?null:at(i,x)).filter(x=>x!=null))];sh++;const extra=got.filter(x=>!f.includes(x)),miss=f.filter(x=>!got.includes(x));if(extra.length||miss.some(x=>x!==(pcOf(p)+7)%12))err('shape',p+q,s.f.join('-'),'extra',extra.map(x=>PC[x]),'missing',miss.map(x=>PC[x]));
 const low=s.f.findIndex(x=>x!=null);if(at(low,s.f[low])!==pcOf(p))err('bass not root',p+q,s.f.join('-'));const fr=s.f.filter(x=>x>0);if(fr.length&&Math.max(...fr)-Math.min(...fr)>4)err('stretch',p+q,s.f.join('-'));if(s.f.some(x=>x!=null&&(x<0||x>16)))err('range',p+q,s.f.join('-'))}
console.log('chord shapes checked:',sh);
// 3. generators: structure + answers re-derived with tonal
const IV={'minor 2nd':'2m','major 2nd':'2M','minor 3rd':'3m','major 3rd':'3M','perfect 4th':'4P','tritone':'5d','perfect 5th':'5P','minor 6th':'6m','major 6th':'6M','minor 7th':'7m','major 7th':'7M','octave':'8P'};
const ch=x=>Note.chroma(T(x.split('/')[0]));
const oracle={
 half:(q,a)=>{const m=q.match(/a (half|whole) step (above|below) (.+)\?/);const d=(m[1]=='half'?1:2)*(m[2]=='above'?1:-1);return (ch(m[3])+d+12)%12===ch(a)},
 degree:(q,a)=>{const m=q.match(/key of (\S+), which note is (\d)/);return Key.majorKey(T(m[1])).scale[m[2]-1]===T(a)},
 number:(q,a)=>{const m=q.match(/key of (\S+), which number is (\S+)\?/);return Key.majorKey(T(m[1])).scale[a-1]===T(m[2])},
 p145:(q,a)=>{const k=q.match(/key of (\S+)\?/)[1],s=Key.majorKey(T(k)).scale;return [s[0],s[3],s[4]].join(', ')===T(a)},
 fifth:(q,a)=>{const m=q.match(/5th (above|below) (\S+)\?/);return Note.pitchClass(Note.transpose(T(m[2]),m[1]=='above'?'5P':'-5P'))===T(a)},
 intNote:(q,a)=>{const m=q.match(/is an? (.+) above (\S+)\?/);return Note.transpose(T(m[2]),IV[m[1]])===T(a)},
 intName:(q,a)=>{const m=q.match(/From (\S+) up to (\S+) is/);return Note.transpose(T(m[1]),IV[a])===T(m[2])},
 relMin:(q,a)=>{const m=q.match(/relative (minor|major) of (\S+) /);return m[1]=='minor'?Key.majorKey(T(m[2])).minorRelative+'m'===T(a):Key.minorKey(T(m[2])).relativeMajor===T(a)},
 diaChord:(q,a)=>{const m=q.match(/key of (\S+), what’s the (\S+) chord/);const i=['I','ii','iii','IV','V','vi','vii°'].indexOf(m[2]);return Key.majorKey(T(m[1])).triads[i]===T(a)},
 diaNum:(q,a)=>{const m=q.match(/key of (\S+), which number is (\S+)\?/);const i=['I','ii','iii','IV','V','vi','vii°'].indexOf(a);return Key.majorKey(T(m[1])).triads[i]===T(m[2])},
 parent:(q,a)=>{const m=q.match(/^(\S+) (\w+) uses/);return Scale.get(T(m[1])+' '+m[2].toLowerCase()).notes.sort().join()===Scale.get(T(a)+' major').notes.sort().join()},
 modeOver:(q,a)=>{const m=q.match(/in (\S+) major/);return Scale.get(T(a.split(' ')[0])+' '+a.split(' ')[1].toLowerCase()).notes.sort().join()===Scale.get(T(m[1])+' major').notes.sort().join()},
 target:(q,a)=>{const c=q.match(/changes to (\S+)\. /)[1];return Chord.get(T(c)).notes[1]===T(a)},
 pentRel:(q,a)=>{const m=q.match(/^(\S+) (minor|major) pent/);return Scale.get(T(m[1])+' '+m[2]+' pentatonic').notes.sort().join()===Scale.get(T(a)+' '+(m[2]=='minor'?'major':'minor')+' pentatonic').notes.sort().join()},
 minChord:(q,a)=>{const m=q.match(/In (\S+) natural minor, what’s the (\S+) chord/);const i=['i','ii°','♭III','iv','v','♭VI','♭VII'].indexOf(m[2]);const k=Key.minorKey(T(m[1])).natural;return (k.triads||k.chords)[i].replace(/^([A-G][#b]*)(m?).*$/,'$1$2')===T(a)},
 harmRaise:(q,a)=>{const r=q.match(/turn (\S+) natural/)[1];return Scale.get(T(r)+' minor').notes[6]===T(a)},
 harmV:(q,a)=>{const r=q.match(/In (\S+) minor/)[1];return Scale.get(T(r)+' harmonic minor').notes[4]===T(a)},
 fits:(q,a)=>{const m=q.match(/does (\S+) (\w+) sit/);const s=Scale.get(T(m[1])+' '+m[2].toLowerCase()).notes;return Chord.get(T(a)).notes.every(x=>s.includes(x))},
 home:(q,a)=>{const m=q.match(/: (.+)\. What/)[1].split(' – ');const s=Scale.get(T(a.split(' ')[0])+' '+a.split(' ')[1].toLowerCase()).notes;return m.every(c=>Chord.get(T(c)+(/m$/.test(c)?'':'M')).notes.every(x=>s.includes(x)))},
 triType:(q,a)=>{const ns=q.split(' is which')[0].split(' – ').map(T);const t={Major:'M',Minor:'m',Diminished:'dim',Augmented:'aug'}[a];return Chord.get(ns[0]+t).notes.join()===ns.join()},
 secDom:(q,a)=>{const t=q.match(/toward (\S+)\?/)[1].replace('m','');return Note.transpose(T(t),'5P')+'7'===T(a)},
 relSub:(q,a)=>{const k=q.match(/for (\S+) major/)[1];return Key.majorKey(T(k)).minorRelative+'m'===T(a)},
 pivot:(q,a)=>{const m=q.match(/both (\S+) major and (\S+) major/);return [m[1],m[2]].every(k=>Key.majorKey(T(k)).triads.includes(T(a)))},
 circle:(q,a)=>{const m=q.match(/step (\w+) from (\S+)\?/);return Note.chroma(Note.transpose(T(m[2]),m[1]=='clockwise'?'5P':'4P'))===Note.chroma(T(a))},
 bend:(q,a)=>{const m=q.match(/\((\S+)\) up a (half|whole)/);return (ch(m[1])+(m[2]=='half'?1:2))%12===ch(a)},
 bar12:(q,a)=>{const m=q.match(/in (\S+)\. Which chord is bar (\d+)/);const s=Key.majorKey(T(m[1])).scale;const b=[0,0,0,0,3,3,0,0,4,3,0][m[2]-1];return s[b]+'7'===T(a)},
 invBass:(q,a)=>{const m=q.match(/bottom of (\S+) in (\d)/);return Chord.get(T(m[1])+(/m$/.test(m[1])?'':'M')).notes[+m[2]]===T(a)},
 movable:(q,a)=>{const m=q.match(/^(\w) form.*fret (\d+)\./);return (Note.chroma(m[1])+ +m[2])%12===Note.chroma(T(a).replace(/m?7?$/,''))},
 formFret:(q,a)=>{const m=q.match(/want (\S+) using the (\w) form/);return (Note.chroma(m[2])+ +a.split(' ')[1])%12===Note.chroma(T(m[1]).replace(/m?7?$/,''))},
 keySig:(q,a,x)=>Key.majorKey(T(a)).alteration===x.fig.sig,
 keyCount:(q,a)=>{const k=q.match(/of (\S+) major/)[1],n=Key.majorKey(T(k)).alteration;return n===0?/^No/.test(a):a.startsWith(Math.abs(n)+(n>0?' sharp':' flat'))},
 staffNote:(q,a,x)=>'CDEFGAB'[(((x.fig.n[0]+2)%7)+7)%7]===a,
 tab:(q,a,x)=>ch(a)===at(x.fig.s,x.fig.f), noteAt:(q,a,x)=>ch(a)===at(x.fig.dots[0][0],x.fig.dots[0][1]),
 boxKey:(q,a)=>{const m=q.match(/string (\d), fret (\d+)/);return ch(a)===at(6-m[1],+m[2])},
 harm:(q,a)=>{const m=q.match(/string (\d) .*fret (\d+)/);return ch(a)===(at(6-m[1],0)+(m[2]=='7'?7:0))%12},
 invName:(q,a)=>{const m=q.match(/^(\S+) is played (.+), lowest/);const c=Chord.get(T(m[1])+(/^[A-G][♯♭]?$/.test(m[1])?'M':'')).notes;return c.indexOf(T(m[2].split(' – ')[0]))===['Root position','1st inversion','2nd inversion','3rd inversion'].indexOf(a)},
 chordName:(q,a,x)=>{const s=shapeOf(x.fig.r,x.fig.q);const c=Chord.get(T(a)+(/^[A-G]$/.test(a)?'M':'')).notes.map(z=>Note.chroma(z));return s.f.every((f,i)=>f==null||c.includes(at(i,f)))},
 barre:(q,a,x)=>{const c=Chord.get(T(a)+(/^[A-G][♯♭]?$/.test(a)?'M':'')).notes.map(z=>Note.chroma(z));return x.fig.fr.every((f,i)=>f==null||c.includes(at(i,f)))},
 intNeck:(q,a,x)=>{const [p,r]=x.fig.dots;return E.MIDI[r[0]]+r[1]-E.MIDI[p[0]]-p[1]===Interval.semitones(IV[a])},
 prog:(q,a)=>{const m=q.match(/Play (.+) in the key of (\S+)\?/)||q.match(/Play (.+) in the key of (\S+)\. /);const t=Key.majorKey(T(m[2].replace('.',''))).triads,I=['I','ii','iii','IV','V','vi','vii°'];return m[1].split(' – ').map(x=>t[I.indexOf(x)]).join(' – ')===T(a)},
 symOut:(q,a)=>{const m=q.match(/in the (\S+) (whole tone|diminished)/);return !Scale.get(T(m[1])+' '+m[2]).notes.map(x=>Note.chroma(x)).includes(ch(a))}
};
let total=0,checked=0;const used={};
for(const [li,l] of LES.entries()){
  if(!/^[\w-]{11}$/.test(l.id))err('id',li+1);
  for(const c of l.c)if(c.length!==2||!c[0]||!c[1])err('card',li+1,c);
  for(const q of l.q){if(q.length!==4||q[2].length!==3||new Set([q[1],...q[2]]).size!==4)err('static',li+1,q[0])}
  for(const [g,w,a] of l.g){used[g]=1;if(!G[g]){err('no gen',g);continue}
    for(let i=0;i<500;i++){let x;try{x=G[g](...(a||[]))}catch(e){err('throw',li+1,g,e.message);break}total++;
      const J=JSON.stringify(x);if(/undefined|NaN|null\b(?![,\]])/.test(J.replace(/"fr":\[[^\]]*\]/,'')))err('undef',g,J.slice(0,200));
      if(!x.why||!x.q)err('noq',g);
      if(x.t=='mc'){if(new Set(x.o).size!==x.o.length||x.a<0||x.o.length<3)err('opts',g,x.q,x.o);
        const r=x.o[x.a];const note=/^[A-G][♯♭]?(\/[A-G][♯♭])?$/;if(note.test(r)&&x.o.every(o=>note.test(o))&&!['staffNote','enh'].includes(g)){const cs=x.o.map(ch);if(cs.filter(c=>c===ch(r)).length>1)err('enharmonic twin',g,x.q,x.o,r)}
        if(g!=='strum'&&x.o.length<4)err('few opts',g,x.q,x.o);
        if(oracle[g]){checked++;if(!oracle[g](x.q,r,x))err('WRONG',g,x.q,'=>',r)}}
      else if(x.t=='tap'){if(!x.need.length)err('need',g);for(const c of x.need){const[s,f]=c.split('-').map(Number);if(s<0||s>5||f<x.fig.a||f>x.fig.b)err('cell',g,c)}}
      else if(x.t=='pick'){if(!x.n.length||x.n.some(p=>p<0||p>11)||new Set(x.n).size!==x.n.length)err('pick',g,x.n)}
      else if(x.t=='order'){}
    }}}
console.log('questions generated:',total,'answers re-derived with tonal:',checked);
console.log('unused makers:',Object.keys(G).filter(g=>!used[g]).join(', ')||'none');
console.log('lessons',LES.length,'cards',LES.reduce((a,l)=>a+l.c.length,0),'fixed questions',LES.reduce((a,l)=>a+l.q.length+(l.x||[]).length,0));
console.log(bad?('PROBLEMS: '+bad):'ALL OK');
