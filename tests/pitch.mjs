// written notes, scales and chords against an independent music library
import fs from 'node:fs'; import { Note, Scale, Chord } from 'tonal'
const S=new URL('../src/',import.meta.url).pathname,r=f=>fs.readFileSync(S+f,'utf8'),core=r('core.js'),code=r('engine.js')+r('lessons.js')+"const OPN=[40,45,50,55,59,64];"+r('draw.js')
const X=new Function('GL','matchMedia',code+';return{stM,sclOf,SC,CH,shapeOf,LIBQ,runOf,names,SIG}')(JSON.parse(r('glyphs.json')),()=>({}))
let n=0,bad=[];const sh='FCGDAEB',fl='BEADGCF',LT='EFGABCD'
for(let sig=-7;sig<=7;sig++)for(let p=-5;p<=14;p++){const i=((p%7)+7)%7,l=LT[i],oct=4+Math.floor((p+2)/7),a=sig>0&&sh.slice(0,sig).includes(l)?'#':sig<0&&fl.slice(0,-sig).includes(l)?'b':'';n++;if(Note.midi(l+a+oct)-12!==X.stM(p,sig))bad.push([p,sig,l+a+oct,X.stM(p,sig)])}
const asc=x=>x.replace(/♯/g,'#').replace(/♭/g,'b').replace(/𝄪/gu,'##').replace(/𝄫/gu,'bb'),MP={'Major':'major','Natural minor':'minor','Dorian':'dorian','Phrygian':'phrygian','Lydian':'lydian','Mixolydian':'mixolydian','Locrian':'locrian','Harmonic minor':'harmonic minor','Melodic minor':'melodic minor','Major pentatonic':'major pentatonic','Minor pentatonic':'minor pentatonic','Blues':'minor blues','Whole tone':'whole tone'}
for(const k of['C','G','D','A','E','B','F♯','D♭','A♭','E♭','B♭','F'])for(const s in MP){const a=X.sclOf(k,X.SC[s]).slice(2).split(',').map(Number),t=Scale.get(asc(k)+' '+MP[s]).notes.map(Note.chroma);n++;if(a.length!==t.length+1||a.slice(0,-1).some((m,i)=>m%12!==t[i])||a.at(-1)-a[0]!==12||a[0]<40||a.at(-1)>66||a.some((m,i)=>i&&m<=a[i-1]))bad.push([k,s,a,t])}
console.log(n,'checked,',bad.length,'wrong',JSON.stringify(bad.slice(0,4)))
