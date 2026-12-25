// A small mesh builder and the one shader nearly everything solid is drawn with.
import { BufferGeometry, Float32BufferAttribute, Matrix4, Matrix3, Vector3, Quaternion, Euler, Color, ShaderMaterial, DoubleSide } from 'three'

export const FLAT = 0, WIN = 1, OWN = 2, GLOW = 3, SHINE = 4, SHOWN = 5, EDGE = 6, ROOF = 7, LEAF = 8, BLINK = 9, SOIL = 10, METAL = 11, LIT = 13
export const rgb = h => { const c = parseInt(h.slice(1), 16); return [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255] }
export const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sy = s, sz = s) => new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz)), new Vector3(s, sy, sz))
const a = new Vector3(), b = new Vector3(), n = new Vector3()

export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.f = []; this.u = []; this.i = []; this.m = null }
  with(m, fn) { const o = this.m; this.m = o ? o.clone().multiply(m) : m; this.nm = new Matrix3().getNormalMatrix(this.m); fn(); this.m = o; this.nm = o && new Matrix3().getNormalMatrix(o); return this }
  v(x, y, z, nx, ny, nz, c, u, w, fw, fh, k, s) {
    a.set(x, y, z); b.set(nx, ny, nz); if (this.m) { a.applyMatrix4(this.m); b.applyMatrix3(this.nm).normalize() }
    this.p.push(a.x, a.y, a.z); this.n.push(b.x, b.y, b.z); this.c.push(c[0], c[1], c[2]); this.u.push(u, w); this.f.push(fw, fh, k, s); return this.p.length / 3 - 1
  }
  quad(A, B, C, D, c, k = 0, s = 0) { // counter-clockwise from outside; A to B is the width, A to D the height
    const ab = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], ad = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], w = Math.hypot(...ab), h = Math.hypot(...ad)
    n.set(ab[1] * ad[2] - ab[2] * ad[1], ab[2] * ad[0] - ab[0] * ad[2], ab[0] * ad[1] - ab[1] * ad[0]).normalize(); const N = [n.x, n.y, n.z]
    const q = [this.v(...A, ...N, c, 0, 0, w, h, k, s), this.v(...B, ...N, c, w, 0, w, h, k, s), this.v(...C, ...N, c, w, h, w, h, k, s), this.v(...D, ...N, c, 0, h, w, h, k, s)]
    this.i.push(q[0], q[1], q[2], q[0], q[2], q[3])
  }
  tri(A, B, C, c, k = 0, s = 0, both) {
    n.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]).cross(a.set(C[0] - A[0], C[1] - A[1], C[2] - A[2])).normalize(); const N = [n.x, n.y, n.z]
    const q = [A, B, C].map(P => this.v(...P, ...N, c, 9, 9, 99, 99, k, s)); this.i.push(...q); if (both) this.tri(A, C, B, c, k, s)
  }
  box(x, y, z, w, h, d, c, k = 0, s = 0, top = c, tk = k === WIN ? EDGE : k) { // y is the bottom
    const X = x - w / 2, Y = y, Z = z - d / 2, x1 = x + w / 2, y1 = y + h, z1 = z + d / 2
    this.quad([X, Y, z1], [x1, Y, z1], [x1, y1, z1], [X, y1, z1], c, k, s); this.quad([x1, Y, Z], [X, Y, Z], [X, y1, Z], [x1, y1, Z], c, k, s + 1)
    this.quad([x1, Y, z1], [x1, Y, Z], [x1, y1, Z], [x1, y1, z1], c, k, s + 2); this.quad([X, Y, Z], [X, Y, z1], [X, y1, z1], [X, y1, Z], c, k, s + 3)
    this.quad([X, y1, z1], [x1, y1, z1], [x1, y1, Z], [X, y1, Z], top, tk, s + 4); return this
  }
  frame(x, y, z, w, h, d, c, k, t = .03) { this.box(x, y, z + d / 2 - t / 2, w, h, t, c, k); this.box(x, y, z - d / 2 + t / 2, w, h, t, c, k); this.box(x - w / 2 + t / 2, y, z, t, h, d - t * 2, c, k); return this.box(x + w / 2 - t / 2, y, z, t, h, d - t * 2, c, k) }
  prism(x, y, z, w, h, d, c, k = 0, s = 0) { // a gable roof, ridge along z
    const X = x - w / 2, x1 = x + w / 2, Z = z - d / 2, z1 = z + d / 2, t = y + h
    this.quad([x1, y, z1], [x1, y, Z], [x, t, Z], [x, t, z1], c, k, s); this.quad([X, y, Z], [X, y, z1], [x, t, z1], [x, t, Z], c, k, s)
    this.tri([X, y, z1], [x1, y, z1], [x, t, z1], c, k, s); this.tri([x1, y, Z], [X, y, Z], [x, t, Z], c, k, s); return this
  }
  pyr(x, y, z, w, h, d, c, k = 0, s = 0) {
    const X = x - w / 2, x1 = x + w / 2, Z = z - d / 2, z1 = z + d / 2, T = [x, y + h, z]
    this.tri([X, y, z1], [x1, y, z1], T, c, k, s); this.tri([x1, y, z1], [x1, y, Z], T, c, k, s); this.tri([x1, y, Z], [X, y, Z], T, c, k, s); this.tri([X, y, Z], [X, y, z1], T, c, k, s); return this
  }
  // rings: [[y, rx, rz?, cx?, cz?]...] bottom to top. col is a colour or (i, j) => colour; flat keeps hard corners
  turn(rings, seg, col, k = 0, s = 0, flat = false, rot = 0) {
    const P = (i, j) => { const e = rings[i], y = e[0], r = e[1], q = e[2] === undefined ? r : e[2], cx = e[3] || 0, cz = e[4] || 0, t = j / seg * Math.PI * 2 + rot; return [cx + Math.sin(t) * r, y, cz + Math.cos(t) * q] }
    const nr = (i, t) => { const p = rings[Math.max(0, i - 1)], q = rings[Math.min(rings.length - 1, i + 1)], dy = q[0] - p[0], dr = q[1] - p[1], l = Math.hypot(dy, dr) || 1; return [Math.sin(t) * dy / l, -dr / l, Math.cos(t) * dy / l] }
    let h = 0
    for (let i = 0; i < rings.length - 1; i++) {
      const h1 = h + Math.hypot(rings[i + 1][0] - rings[i][0], rings[i + 1][1] - rings[i][1]), R = Math.max(rings[i][1], rings[i + 1][1])
      for (let j = 0; j < seg; j++) {
        const c = typeof col === 'function' ? col(i, j) : col, kk = Array.isArray(k) ? k[i] : typeof k === 'function' ? k(i, j) : k
        if (flat) { if (rings[i + 1][1] < 1e-4) this.tri(P(i, j), P(i, j + 1), P(i + 1, j), c, kk, s); else if (rings[i][1] < 1e-4) this.tri(P(i, j), P(i + 1, j + 1), P(i + 1, j), c, kk, s); else this.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), c, kk, s + j); continue }
        const t0 = j / seg * Math.PI * 2 + rot, t1 = (j + 1) / seg * Math.PI * 2 + rot, u0 = t0 * R, u1 = t1 * R, U = 7 * R, H = 99
        const q = [this.v(...P(i, j), ...nr(i, t0), c, u0, h, U, H, kk, s), this.v(...P(i, j + 1), ...nr(i, t1), c, u1, h, U, H, kk, s), this.v(...P(i + 1, j + 1), ...nr(i + 1, t1), c, u1, h1, U, H, kk, s), this.v(...P(i + 1, j), ...nr(i + 1, t0), c, u0, h1, U, H, kk, s)]
        this.i.push(q[0], q[1], q[2], q[0], q[2], q[3])
      }
      h = h1
    }
    return this
  }
  ball(x, y, z, r, c, k = SHINE, seg = 14, sy = 1, sz = 1) { const R = []; for (let i = 0; i <= 9; i++) { const t = -Math.PI / 2 + i / 9 * Math.PI; R.push([Math.sin(t) * r * sy, Math.max(1e-5, Math.cos(t) * r), Math.max(1e-5, Math.cos(t) * r * sz)]) } return this.with(M(x, y, z), () => this.turn(R, seg, c, k)) }
  rod(A, B, r, c, k = SHINE, seg = 7, r2 = r) { const d = new Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), l = d.length(), q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()); return this.with(new Matrix4().compose(new Vector3(...A), q, new Vector3(1, 1, 1)), () => this.turn([[0, 1e-5], [0, r], [l, r2], [l, 1e-5]], seg, c, k)) }
  // a tube with changing thickness along points [[x, y, z, rx, ry]]; col can be (i, angle01) => colour
  loft(pts, seg, col, k = SHINE) {
    const V = pts.map(p => new Vector3(p[0], p[1], p[2])), base = this.p.length / 3, side = new Vector3(), up = new Vector3(), t = new Vector3()
    const ring = pts.map((p, i) => { t.copy(V[Math.min(V.length - 1, i + 1)]).sub(V[Math.max(0, i - 1)]).normalize(); side.set(1, 0, 0).addScaledVector(t, -t.x).normalize(); up.crossVectors(t, side).normalize(); return { s: side.clone(), u: up.clone() } })
    pts.forEach((p, i) => { for (let j = 0; j <= seg; j++) { const g = j / seg * Math.PI * 2, c = Math.cos(g), z = Math.sin(g), { s, u } = ring[i], rx = p[3], ry = p[4] ?? p[3], q = V[i].clone().addScaledVector(s, c * rx).addScaledVector(u, z * ry), N = s.clone().multiplyScalar(c).addScaledVector(u, z); this.v(q.x, q.y, q.z, N.x, N.y, N.z, typeof col === 'function' ? col(i, j / seg) : col, 9, 9, 99, 99, k, 0) } })
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < seg; j++) { const q = base + i * (seg + 1) + j, w = q + seg + 1; this.i.push(q, w, w + 1, q, w + 1, q + 1) } return this
  }
  add(g, c, k = 0, m) { // take in a three.js shape
    const go = () => { const P = g.attributes.position, N = g.attributes.normal, o = this.p.length / 3; for (let i = 0; i < P.count; i++) this.v(P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), typeof c === 'function' ? c(P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i)) : c, 9, 9, 99, 99, k, 0); if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(o + g.index.getX(i)); else for (let i = 0; i < P.count; i++) this.i.push(o + i) }
    m ? this.with(m, go) : go(); return this
  }
  build() { const g = new BufferGeometry(), F = (n, a, s) => g.setAttribute(n, new Float32BufferAttribute(a, s)); F('position', this.p, 3); F('normal', this.n, 3); F('col', this.c, 3); F('uv', this.u, 2); F('f', this.f, 4); g.setIndex(this.i); return g }
}

export const U = { uTime: { value: 0 }, uRight: { value: new Vector3(1, 0, 0) }, uNight: { value: 1 } } // shared by everything
const VS = `
attribute vec3 col; attribute vec4 f; uniform float uGrow,uLift; varying vec3 vC,vN,vW; varying vec4 vF; varying vec2 vU; varying float vY;
void main(){ vec3 p=position; p.y*=uGrow; vY=p.y; vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; vC=col; vF=f; vU=uv; if(abs(normal.y)<.5&&f.y<90.){ vU.y*=uGrow; vF.y*=uGrow; } vec4 v=viewMatrix*w; v.xyz*=1.-uLift/max(length(v.xyz),2.); gl_Position=projectionMatrix*v; }` // uLift brings something forward without moving it on screen
const FS = `
precision highp float; uniform vec3 uOwn,uRight; uniform float uLit,uTime,uFade,uCity,uPop,uDeep,uHush,uKey; varying vec3 vC,vN,vW; varying vec4 vF; varying vec2 vU; varying float vY;
float h1(vec2 p){ return fract(sin(dot(p,vec2(41.31,289.17)))*43758.5453); }
void main(){
  int k=int(vF.z+.5); vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; float s=dot(N,uRight), up=max(N.y,0.);
  vec3 V=normalize(cameraPosition-vW), c=vC, o; if(k==2||k==5||k==13) c=uOwn;
  // the last light: a little ember from the left, a cool moon from the right, a dim sky above
  vec3 L=vec3(.30,.31,.37)+vec3(.60,.38,.28)*max(-s,0.)*.60+vec3(.27,.34,.48)*max(s,0.)*.55+vec3(.46,.47,.55)*up*.68;
  if(k==2){ o=mix(c*.07+vec3(.03,.03,.045),c*(.30+.16*up+.08*abs(s)),uLit); }
  else if(k==3){ o=c*.86; }
  else if(k==10){ // the land a property stands on: the colour of its space, whoever owns it, and a line round it. The number says which edges have no line
    int m=int(vF.w+.5); vec4 D=vec4(vU,vF.xy-vU); float d=9.; if((m&1)==0) d=min(d,D.x); if((m&2)==0) d=min(d,D.z); if((m&4)==0) d=min(d,D.y); if((m&8)==0) d=min(d,D.w); float a=fwidth(d)+1e-5;
    o=c; if(m<15) o=mix(o,c*1.35+.012,1.-smoothstep(.014,.014+a,d)); }
  else if(k==9){ o=c*(.22+.78*pow(.5+.5*sin(uTime*1.5+vW.x*7.+vW.z*5.),3.)); }
  else if(k==11){ // cast metal: it shows the night around it. Warm streets below, the last ember on the left, the moon on the right, and one big soft lamp overhead, a little in front
    vec3 Z=vec3(-uRight.z,0.,uRight.x), R=reflect(-V,N); float x=dot(R,uRight), y=R.y, z=dot(R,Z), ao=clamp(1.-vF.w,0.,1.), nv=max(dot(N,V),0.);
    vec3 e=mix(vec3(.150,.140,.145),vec3(.155,.170,.225),smoothstep(-.35,.45,y)); e+=vec3(.235,.240,.265)*max(z,0.); e+=vec3(.50,.41,.39)*exp(-pow((y-.22)*2.7,2.))*smoothstep(.25,-.9,z)*.62;
    e+=vec3(1.0,.64,.44)*smoothstep(.30,.98,-x)*exp(-pow(y-.10,2.)*5.)*.72;
    e+=vec3(.44,.60,1.0)*smoothstep(.20,.95,x)*exp(-pow(y-.15,2.)*5.)*.80;
    float lamp=smoothstep(.45,.88,dot(R,normalize(uRight*-.18+vec3(0.,.86,0.)+Z*.50))); e+=vec3(1.0,.965,.91)*lamp*1.02;
    e+=vec3(.95,.97,1.)*smoothstep(.075,.02,abs(x-.52))*smoothstep(-.05,.35,y)*smoothstep(.95,.6,y)*.75; // the edge of a tall window
    e+=vec3(.52,.36,.26)*smoothstep(-.10,-.85,y)*.42;
    float fr=pow(1.-nv,4.); vec3 f0=c; o=e*mix(f0,vec3(.95),fr*.55)+f0*L*.30+f0*uKey*vec3(1.,.96,.90)*(.12+.40*nv*nv);
    o=mix(o*vec3(.26,.23,.22),o,smoothstep(.10,.95,ao)); o/=1.+max(o-.76,0.)*.75; }
  else if(k==13){ // the player's colour, as a little lamp behind coloured glass
    float nv=max(dot(N,V),0.); o=c*(.70+.50*nv)+(c*.55+.45)*pow(nv,4.)*.26+.03; o*=mix(.72,1.,clamp(1.-vF.w,0.,1.)); }
  else if(k==4||k==5){
    vec3 L2=vec3(.36,.36,.47)+vec3(.72,.44,.34)*max(-s,0.)*.55+vec3(.24,.36,.62)*max(s,0.)*.50+vec3(.44,.45,.56)*up*.74;
    if(uKey>0.){ L2+=uKey*vec3(1.,.95,.88)*(.30+.70*max(dot(N,V),0.)); L2/=1.+max(L2-.70,0.)*.80; } // a piece carries its own lamp, held where you are, but never glares
    o=c*L2; vec3 H=normalize(normalize(-uRight*.45+vec3(0.,1.,0.)+V*.35)+V); o+=vec3(1.,.95,.90)*pow(max(dot(N,H),0.),40.)*.34*(1.-.85*smoothstep(.78,.96,V.y));
    o+=mix(vec3(.62,.36,.28),vec3(.24,.40,.72),s*.5+.5)*pow(1.-max(dot(N,V),0.),3.)*.30;
  } else {
    // a building somebody owns keeps its own dark stone; the owner shows in a breath of colour and a thin line round the roof
    vec3 w=c, own=mix(vec3(dot(uOwn,vec3(.35,.45,.20))),uOwn,.82); float mine=uLit*uCity; if(k==7) w=mix(c,own*.40,mine*.46); else if(k!=8) w=mix(c,own*.32,mine*.22);
    o=w*L*mix(1.42,1.02,step(.9,uDeep))*(1.+.06*min(uHush,1.))*mix(1.,.62,step(1.5,uHush)); o*=mix(.42,1.,smoothstep(0.,uDeep,vY)); o+=w*vec3(1.9,1.15,.62)*exp(-vY*2.5/uDeep)*.62*(1.-up);
    vec2 e=min(vU,vF.xy-vU); float d=min(e.x,e.y), a=fwidth(d)+1e-5;
    if(k==1){
      float sd=floor(vF.w*4.+.5)*.25, st=fract(sd*.6180), ch=h1(vec2(sd,3.7)); vec2 z=st<.32?vec2(.050,.048):st<.52?vec2(.165,.044):st<.76?vec2(.034,.060):vec2(.042,.038);
      vec2 g=vU/z, id=floor(g), q=fract(g), fw=fwidth(g); float lod=clamp(1.7-max(fw.x,fw.y)*1.8,0.,1.);
      // some towers are nearly dark, some stretches of floors are busy, and now and then a whole floor is on
      float pt=h1(vec2(floor(id.y/6.),sd+2.3)), den=clamp(mix(.12,.66,ch*.45+pt*.55)+step(.91,h1(vec2(id.y,sd)))*.34,0.,.92), on=step(1.-den,h1(id+sd*7.13));
      vec2 m=smoothstep(vec2(.16,.24),vec2(.16,.24)+fw,q)*(1.-smoothstep(vec2(.84,.78)-fw,vec2(.84,.78),q)); float in1=step(.012,e.x)*step(.012,e.y), mm=m.x*m.y;
      o=mix(o,o*.55,mm*in1*lod);
      vec3 warm=mix(vec3(.96,.64,.34),vec3(.93,.77,.55),h1(id*1.7+sd)); warm=mix(warm,vec3(.46,.61,.78),step(.89,h1(id*2.3+sd)));
      o=mix(o,warm*(.46+.50*h1(id+5.1))*max(0.,1.-.22*uHush)*(1.+.75*smoothstep(.12,.50,max(fw.x,fw.y))),mix(den*.32,on*mm,lod)*in1); // small and far away, the lights carry a little further
    }
    if(k!=8){ float l=1.-smoothstep(.006,.006+max(a,.004),d); vec3 r=o*1.45+.014; if(k==7){ l=max(l,(1.-smoothstep(.011,.011+a,d))*mine); r=mix(r,own*.66,mine*.9); } o=mix(o,r,l*.75); }
  }
  o+=(uOwn*.45+.18)*uPop;
  gl_FragColor=vec4(o,uFade);
}`
export const solid = (o = {}) => new ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: o.both ? DoubleSide : 0, transparent: !!o.clear, uniforms: { ...U, uOwn: { value: new Color(...rgb(o.own || '#8f7bff')) }, uLit: { value: o.lit ?? 1 }, uFade: { value: 1 }, uGrow: { value: 1 }, uCity: { value: o.city ?? 1 }, uPop: { value: 0 }, uDeep: { value: o.deep ?? .42 }, uHush: { value: 0 }, uKey: { value: o.key ?? 0 }, uLift: o.lift || { value: 0 } } })
