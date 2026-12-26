// The 3D table: the last light after sunset, a square board, a city in the middle that lights up as it is bought, the pieces and the dice.
import { WebGLRenderer, Scene, PerspectiveCamera, Mesh, Group, PlaneGeometry, ShapeGeometry, ExtrudeGeometry, SphereGeometry, RingGeometry, BufferGeometry, BufferAttribute, Float32BufferAttribute, Shape, ShaderMaterial, CanvasTexture, Color, Vector2, Vector3, Vector4, Quaternion, Raycaster, Box3, InstancedMesh, InstancedBufferAttribute, InstancedBufferGeometry, CustomBlending, Matrix4, DoubleSide, AdditiveBlending, BackSide, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, WebGLRenderTarget, Points, LinearSRGBColorSpace } from 'three'
import { Geo, M, U, rgb, solid, OWN, SHINE, GLOW, FLAT } from './geo.js'
import { district, kiosk, gardens, dieShape, dieFace, heightOf } from './models.js'
import { drop, fair, pick as search, RATE } from './tumble.js'
import { downtown, PEAK } from './city.js'
import { token, SIDE } from './charms.js'
import { T, HALF, S as FAR, CORNERS, spot, stand, side, PLOT, GARDENS, OUT, EXT, RIM, ROUND, PLAZA, PAVE, CUT, LOTS, roofline } from './plan.js'
import * as F from './faces.js'
import { BOARD, N, money, rent, countIn, family, newsOn } from './engine.js'

const TOPY = .1, EDGE = HALF + T + .14, NIGHT = 0x06070c
export { spot }
const corner = i => CORNERS.includes(i)
const raw = c => { const t = new CanvasTexture(c); t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; return t }
const ease = { out: t => 1 - (1 - t) ** 3, io: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, back: t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, lin: t => t }
const V0 = `varying vec2 vU; varying vec3 vW; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`

export function makeWorld(cv, { tap, low, onView } = {}) {
  const gl = new WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', alpha: false }); gl.outputColorSpace = LinearSRGBColorSpace; gl.setClearColor(NIGHT); gl.autoClear = true
  const sc = new Scene(), cam = new PerspectiveCamera(28, 1, .3, 500), far = new Group(), board = new Group(); sc.add(far, board)
  const uFar = { value: new Vector2(0, -1) }, clock = { t: 0 }, tweens = new Set(), W = { w: 1, h: 1, dpr: 1 }
  let mode = 'home', dead = false, state = null
  const tw = (ms, fn, e = ease.out, wait = 0) => new Promise(ok => { const o = { t: -wait, ms, fn, e, ok }; tweens.add(o); if (!wait) fn(e(0)) })

  // ---- sky and sea ----
  const sky = new Mesh(new SphereGeometry(230, 32, 20), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { uFar, uTime: U.uTime, uSun: { value: new Vector2(.004, .070) } }, vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `
    precision highp float; varying vec3 vD; uniform vec2 uFar,uSun; uniform float uTime; float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54);}
    void main(){ vec3 d=normalize(vD); float y=d.y; vec3 f=vec3(uFar.x,0.,uFar.y); float az=.5+.5*dot(normalize(vec3(d.x,0.,d.z)),f); vec3 c=mix(vec3(.085,.070,.105),vec3(.30,.150,.112),pow(az,12.)); c=mix(c,vec3(.150,.078,.104),smoothstep(-.01,.075,y)); c=mix(c,vec3(.066,.057,.105),smoothstep(.03,.16,y)); c=mix(c,vec3(.030,.032,.062),smoothstep(.12,.36,y)); c=mix(c,vec3(.014,.016,.032),smoothstep(.3,.8,y));
      vec2 sd=vec2(atan(d.x,d.z),y)*vec2(38.,46.); vec2 id=floor(sd); float s=h(id); vec2 q=fract(sd)-.5-(vec2(h(id+7.1),h(id+3.7))-.5)*.6; float tw=.7+.3*sin(uTime*1.1+s*40.); c+=vec3(.62,.66,.80)*step(.82,s)*smoothstep(.09,.0,length(q))*tw*smoothstep(.12,.40,y)*(.2+s*.45);
      gl_FragColor=vec4(c,1.); }` })); sky.renderOrder = 6; sky.frustumCulled = false; sc.add(sky) // sky and sea go last, so nothing behind the board is ever worked out
  const sea = new Mesh(new PlaneGeometry(460, 460), new ShaderMaterial({ uniforms: { uFar, uTime: U.uTime }, vertexShader: V0, fragmentShader: `
    precision highp float; varying vec3 vW; uniform vec2 uFar; uniform float uTime;
    void main(){ vec2 p=vW.xz, q=vec2(p.x*uFar.y-p.y*uFar.x, dot(p,uFar)); float d=length(p);
      vec3 c=mix(vec3(.022,.026,.042),vec3(.030,.032,.054),smoothstep(-10.,16.,q.y)); c=mix(c,vec3(.056,.046,.080),smoothstep(12.,70.,q.y)); c=mix(c,vec3(.24,.115,.100),smoothstep(70.,220.,q.y));
      float w=sin(q.y*2.3+uTime*.55+sin(q.x*.35+uTime*.1)*1.4)*.5+.5; float wid=2.2+max(q.y,0.)*.15; float re=exp(-q.x*q.x/(wid*wid))*smoothstep(6.,46.,q.y); c+=vec3(.46,.22,.14)*re*(.05+.07*smoothstep(.15,1.,w)*(.6+.4*sin(q.x*.9+q.y*.23+uTime*.2)));
      vec2 b=abs(p)-vec2(EDGE); float bd=length(max(b,0.))+min(max(b.x,b.y),0.); c+=mix(vec3(.24,.135,.090),vec3(.075,.110,.190),smoothstep(-7.,7.,q.y*.6-q.x))*exp(-max(bd,0.)*.95)*.26; c*=mix(.30,1.,smoothstep(-.2,1.0,bd));
      gl_FragColor=vec4(c,1.); }`.replace('EDGE', EDGE.toFixed(2)) })); sea.rotation.x = -Math.PI / 2; sea.position.y = -.78; sea.renderOrder = 5; sc.add(sea)
  { // low dark hills all round the water, a few lights along the shore
    const P = [], C = [], I = [], n = 260, D = 152, h = a => 1.5 + 3.4 * (.5 + .5 * Math.sin(a * 5 + 1)) * (.5 + .5 * Math.sin(a * 13 + 2.2)) + 2.2 * (.5 + .5 * Math.sin(a * 29)) * (.5 + .5 * Math.sin(a * 7 + 4)) + .5 * Math.sin(a * 71) + .3 * Math.sin(a * 113 + 1)
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; P.push(Math.sin(a) * D, -.8, -Math.cos(a) * D, Math.sin(a) * D, Math.max(.6, h(a)), -Math.cos(a) * D); C.push(a * D, 0, a * D, 1); if (i < n) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3) }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(C, 2)); g.setIndex(I)
    far.add(new Mesh(g, new ShaderMaterial({ side: DoubleSide, uniforms: { uFar }, vertexShader: V0, fragmentShader: `varying vec3 vW; varying vec2 vU; uniform vec2 uFar; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} void main(){ float az=.5+.5*dot(normalize(vW.xz),uFar); vec3 c=mix(mix(vec3(.024,.025,.038),vec3(.070,.047,.060),pow(az,3.)),vec3(.026,.026,.042),smoothstep(0.,5.,vW.y)); vec2 q=vec2(vU.x/1.5,(vW.y+.8)/.8), i=floor(q); float on=step(.80,h(i))*step(i.y,1.5); c+=vec3(.70,.44,.24)*on*smoothstep(.20,.06,length((q-i-.5)*vec2(1.5,.8)))*.75; gl_FragColor=vec4(c,1.); }` })))
  }
  { const t = raw(F.cloud()); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3, d = 40 + i % 3 * 9; const m = new Mesh(new PlaneGeometry(1, .5), new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: t }, c: { value: new Color(...rgb(i % 2 ? '#262637' : '#2e2632')) }, o: { value: .24 } }, vertexShader: `varying vec2 vU; void main(){ vU=uv; vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.); m.xy+=position.xy*vec2(length(modelMatrix[0].xyz)); gl_Position=projectionMatrix*m; }`, fragmentShader: `uniform sampler2D map; uniform vec3 c; uniform float o; varying vec2 vU; void main(){ float a=texture2D(map,vU).a; gl_FragColor=vec4(c,a*o); }` })); m.position.set(Math.sin(a) * d, .2 + i % 2, -Math.cos(a) * d); m.scale.setScalar(20 + i % 4 * 3); m.frustumCulled = false; far.add(m) } }

  // ---- the board ----
  const rrect = (w, h, r) => { const s = new Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI); return s }
  { const g = new Geo(), e = new ExtrudeGeometry(rrect(EDGE * 2, EDGE * 2, .46), { depth: .46, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3, curveSegments: 10 }); g.add(e, rgb('#1b1d2a'), SHINE, M(0, -.53, 0, -Math.PI / 2)); board.add(new Mesh(g.build(), solid())) }
  const rim = new Mesh(new ExtrudeGeometry(rrect(EDGE * 2 + .16, EDGE * 2 + .16, .54), { depth: .05, bevelEnabled: false, curveSegments: 12 }), new ShaderMaterial({ uniforms: { uTime: U.uTime }, vertexShader: V0, fragmentShader: `varying vec3 vW; uniform float uTime; void main(){ float t=.5+.5*sin(vW.x*.36-vW.z*.30+uTime*.25); vec3 c=mix(vec3(.62,.33,.20),vec3(.24,.32,.56),smoothstep(.2,.8,t)); gl_FragColor=vec4(c*.40,1.); }` })); rim.rotation.x = -Math.PI / 2; rim.position.y = -.33; board.add(rim)
  const seam = new Mesh(new ShapeGeometry(rrect(EDGE * 2 - .12, EDGE * 2 - .12, .40), 8), new ShaderMaterial({ vertexShader: V0, fragmentShader: `void main(){ gl_FragColor=vec4(.052,.056,.080,1.); }` })); seam.rotation.x = -Math.PI / 2; seam.position.y = .002; board.add(seam)
  const floor = new Mesh(new PlaneGeometry(HALF * 2, HALF * 2), new ShaderMaterial({ uniforms: { map: { value: raw(F.ground()) }, uHit: { value: 0 } }, vertexShader: V0, fragmentShader: `precision highp float; uniform sampler2D map; uniform float uHit; varying vec2 vU; varying vec3 vW; void main(){ vec3 c=texture2D(map,vU).rgb; float r=length(vW.xz); c+=vec3(.90,.62,.36)*uHit*exp(-abs(r-(1.-uHit)*1.05)*11.)*.42*step(r,1.26); gl_FragColor=vec4(c,1.); }` })); floor.rotation.x = -Math.PI / 2; floor.position.y = .012; board.add(floor)

  const bodies = new Geo(), tiles = []
  const uShow = { value: 1 }, topMat = () => new ShaderMaterial({ uniforms: { map: { value: null }, uShow, uHot: { value: 0 }, uTime: U.uTime, uS: { value: new Vector2() } }, vertexShader: V0, fragmentShader: `precision highp float; uniform sampler2D map; uniform vec2 uS; uniform float uHot,uTime,uShow; varying vec2 vU; void main(){ vec4 t=texture2D(map,vU,-.35); vec3 c=mix(vec3(.045,.047,.070),t.rgb,t.a); vec2 e=min(vU,1.-vU)*uS; float d=min(e.x,e.y), a=fwidth(d); float p=.5+.5*sin(uTime*3.); c+=vec3(.90,.74,.52)*uHot*(.04+.05*p); c=mix(c,vec3(.92,.76,.52),uHot*(1.-smoothstep(.034,.034+a,d))); gl_FragColor=vec4(mix(vec3(.030,.032,.048),c,uShow),1.); }` })
  for (let i = 0; i < N; i++) {
    const [x, z, w, d] = spot(i), g = .035, a = w - g, b = d - g, c = F.hues(i); bodies.add(new ExtrudeGeometry(rrect(a - .05, b - .05, .07), { depth: .06, bevelEnabled: true, bevelSize: .025, bevelThickness: .02, bevelSegments: 2, curveSegments: 4 }), rgb(F.mix(c[0], c[1], .3)), SHINE, M(x, .018, z, -Math.PI / 2))
    const s = new ShapeGeometry(rrect(a - .012, b - .012, .085), 5), P = s.attributes.position, uv = s.attributes.uv; for (let k = 0; k < P.count; k++) uv.setXY(k, P.getX(k) / a + .5, P.getY(k) / b + .5)
    const m = new Mesh(s, topMat()); m.rotation.x = -Math.PI / 2; m.position.set(x, TOPY + .001, z); m.material.uniforms.uS.value.set(a, b); m.userData.i = i; board.add(m); tiles.push({ m, u: m.material.uniforms, key: '' })
  }
  board.add(new Mesh(bodies.build(), solid()))
  // Whose it is: one small tab on the rim beside the space, in the owner's colour, with a little of its light on the table below. The property itself always keeps its set's colour (the owner of the game asked for that)
  const uSlot = { value: Array.from({ length: N }, () => new Vector4(.3, .2, .6, 0)) }
  const slotMesh = (fill, fs, o = {}) => { const P = [], S = [], Q = [], I = []; fill((A, B, C, D, i, u = [0, 0, 1, 0, 1, 1, 0, 1]) => { const n = P.length / 3; P.push(...A, ...B, ...C, ...D); S.push(i, i, i, i); Q.push(...u); I.push(n, n + 1, n + 2, n, n + 2, n + 3) }); const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('slot', new Float32BufferAttribute(S, 1)); g.setAttribute('uv', new Float32BufferAttribute(Q, 2)); g.setIndex(I); const m = new Mesh(g, new ShaderMaterial({ uniforms: { uSlot }, vertexShader: `attribute float slot; uniform vec4 uSlot[${N}]; varying vec4 vS; varying vec2 vU; void main(){ vS=uSlot[int(slot+.5)]; vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `precision highp float; varying vec4 vS; varying vec2 vU; ${fs}`, side: DoubleSide, ...o })); m.frustumCulled = false; board.add(m); return m }
  const outer = i => OUT[side(i)]
  slotMesh(q => { for (let i = 0; i < N; i++) { if (!BOARD[i].p) continue; const [x, z] = spot(i), [a, b] = outer(i), cx = a ? a * (HALF + T + .070) : x, cz = b ? b * (HALF + T + .070) : z, hx = a ? .058 : .27, hz = b ? .058 : .27, y0 = .0, y1 = .165; const p = [[cx - hx, cz + hz], [cx + hx, cz + hz], [cx + hx, cz - hz], [cx - hx, cz - hz]]; for (let k = 0; k < 4; k++) { const [c, d] = p[k], [e, f] = p[(k + 1) % 4]; q([c, y0, d], [e, y0, f], [e, y1, f], [c, y1, d], i) } q(...p.map(([c, d]) => [c, y1, d]), i, [2, 2, 2, 2, 2, 2, 2, 2]) } }, `void main(){ float top=step(1.5,vU.x); gl_FragColor=vec4(mix(vec3(.060,.063,.088)*mix(.8,1.2,top),vS.rgb*mix(.55,.94,top),vS.w),1.); }`)
  const add = { transparent: true, depthWrite: false, blending: AdditiveBlending }
  slotMesh(q => { for (const k in PLOT) { const [x, z] = spot(+k), [a, b] = outer(+k), cx = a ? a * (HALF + T + .27) : x, cz = b ? b * (HALF + T + .27) : z; q([cx - .9, -.3, cz + .9], [cx + .9, -.3, cz + .9], [cx + .9, -.3, cz - .9], [cx - .9, -.3, cz - .9], +k) } }, `void main(){ float a=pow(max(1.-length(vU-.5)*2.,0.),1.5); gl_FragColor=vec4(vS.rgb*a*vS.w*.085,1.); }`, add)

  const plots = {}; for (const k in PLOT) { const [x, z] = PLOT[k], m = new Mesh(new BufferGeometry(), solid({ lit: 0, city: 0 })); m.position.set(x, .014, z); m.rotation.y = PLOT[k].rot; board.add(m); plots[k] = { m, u: m.material.uniforms, lv: null } }
  const stage = (i, S = state) => { const L = S && S.lots[i]; return !L ? -1 : L.l || (BOARD[i].k === 'lot' && !L.m ? (countIn(S, L.o, i) - 1) / 3 : 0) } // how far a plot has come: owning more of a set fills in all of its plots
  const develop = (i, now) => { const p = plots[i], a = p.lv, b = stage(i); if (!setPlot(i, b) || now || BOARD[i].k !== 'lot' || a === null) return false; const k = b > a ? Math.min(.9, heightOf(a) / heightOf(b)) : Math.min(2, heightOf(a) / heightOf(b)), u = p.u; tw(b > a ? 760 : 420, t => { u.uGrow.value = Math.max(.02, k + (1 - k) * t) }, b > a ? ease.back : ease.out); return true }
  const setPlot = (i, lv) => { i = +i; const p = plots[i]; if (p.lv === lv) return false; p.m.geometry.dispose(); p.m.geometry = BOARD[i].k === 'lot' ? district(BOARD[i].g, lv, i, PLOT[i]) : kiosk(i, PLOT[i]); p.lv = lv; return true }
  const city = new Mesh(downtown(), solid({ lit: 0, city: 0, deep: .95 })), cityU = city.material.uniforms; const SKY = 2.24, skyline = () => { const high = mode === 'home' ? 1 : 0; cityU.uGrow.value = 1 + (SKY - 1) * high; cityU.uHush.value = 1 - high; uShow.value = 1 - high * .97; city.scale.x = city.scale.z = 1 + .34 * high }; skyline() // on the board it keeps low and quiet; the home screen is the one place it stands tall, with the spaces in the dark so no lettering shows behind the menu. It goes from one to the other in the dark between two scenes, never while you look
  board.add(city); if (GARDENS.length) board.add(new Mesh(gardens(), solid({ lit: 0, city: 0 })))
  { // headlights and tail lights, up and down the avenues and round the roundabout
    const each = low ? 3 : 6, P = [], A = [], C = [], H = [], WARM = [.95, .76, .52], RED = [.80, .20, .13], lane = (x0, z0, x1, z1, many = each) => { const dx = Math.sign(z1 - z0) * .028, dz = -Math.sign(x1 - x0) * .028; for (const d of [1, -1]) for (let i = 0; i < many; i++) { const n = P.length / 3, r = Math.abs(Math.sin(n * 78.233) * 43758.5) % 1; P.push(0, 0, 0); d > 0 ? A.push(x0 - dx, z0 - dz, x1 - dx, z1 - dz) : A.push(x1 + dx, z1 + dz, x0 + dx, z0 + dz); H.push((i + r * .8) / many, (.022 + r * .016) * RIM * 2 / Math.hypot(x1 - x0, z1 - z0), 0); C.push(...(d > 0 ? WARM : RED)) } }
    for (const k of [-CUT, CUT, -RIM, RIM]) { lane(k, -RIM, k, RIM); lane(-RIM, k, RIM, k) } for (const k of [-1, 1]) { lane(0, k * ROUND, 0, k * RIM, each >> 1); lane(k * ROUND, 0, k * RIM, 0, each >> 1) }
    for (let i = 0; i < (low ? 8 : 14); i++) { P.push(0, 0, 0); A.push(ROUND + (i % 2 ? .035 : -.035), 0, 0, 0); H.push(i / 14 + (i % 3) * .013, .030 + (i % 2) * .004, 1); C.push(...(i % 3 ? WARM : RED)) }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('seg', new Float32BufferAttribute(A, 4)); g.setAttribute('col', new Float32BufferAttribute(C, 3)); g.setAttribute('ph', new Float32BufferAttribute(H, 3))
    var cars = new Points(g, new ShaderMaterial({ ...add, uniforms: { uTime: U.uTime, uPx: { value: 1 } }, vertexShader: `attribute vec4 seg; attribute vec3 col,ph; uniform float uTime,uPx; varying vec3 vC; void main(){ float t=fract(ph.x+uTime*ph.y); vC=col; vec2 p; if(ph.z>.5){ float a=-6.28318*t; p=vec2(cos(a),sin(a))*seg.x; } else { p=mix(seg.xy,seg.zw,t); vC*=smoothstep(0.,.03,t)*(1.-smoothstep(.97,1.,t)); } vec4 m=modelViewMatrix*vec4(p.x,.045,p.y,1.); gl_Position=projectionMatrix*m; gl_PointSize=max(uPx*.085/-m.z,1.6); }`, fragmentShader: `varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=pow(max(1.-d,0.),2.)*.55+step(d,.32)*.6; gl_FragColor=vec4(vC*a,1.); }` })); cars.frustumCulled = false; board.add(cars)
  }

  // ---- pieces ----
  const shapes = {}, pieces = {}, shadowT = (() => { const c = F.canvas(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return raw(c) })()
  const blob = s => { const m = new Mesh(new PlaneGeometry(s, s), new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: shadowT }, o: { value: .8 } }, vertexShader: V0, fragmentShader: `uniform sampler2D map; uniform float o; varying vec2 vU; void main(){ gl_FragColor=vec4(.02,.02,.04,texture2D(map,vU).a*o); }` })); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m }
  const shape = k => shapes[k] ||= token(k)
  // What makes a piece easy to find: polished metal against dark tiles, a thin dark edge all the way round it, a dark patch behind it so the city doesn't compete, and a ring of its own colour on the board. The ring breathes under whoever's turn it is.
  const WAYS = low ? 5 : 6, uPx = { value: new Vector2(.005, .005) }, uEdge = { value: 1.6 }, uLift = { value: 0 }, // seen from above, pieces are never hidden by a tower beside them
     around = new Float32Array(WAYS * 2).map((_, i) => (i % 2 ? Math.sin : Math.cos)((i >> 1) / WAYS * 2 * Math.PI)), rims = {}
  const rimOf = (k, g) => rims[k] ||= (() => { const q = new InstancedBufferGeometry(); q.index = g.index; q.setAttribute('position', g.attributes.position); q.setAttribute('dir', new InstancedBufferAttribute(around, 2)); q.instanceCount = WAYS; return q })()
  const rimMat = (hull, paint) => new ShaderMaterial({ side: DoubleSide, depthWrite: false, uniforms: { uPx, uEdge, uLift }, vertexShader: `${hull ? '' : 'attribute vec2 dir;'} uniform vec2 uPx; uniform float uEdge,uLift; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); m.xyz*=1.-(.10+uLift)/max(length(m.xyz),2.); gl_Position=projectionMatrix*m; ${hull ? 'vec2 d=(normalMatrix*normal).xy; d*=1.15/max(length(d),.35);' : 'vec2 d=dir;'} gl_Position.xy+=d*uPx*uEdge*gl_Position.w*${hull ? '.80' : '1.'}; }`, fragmentShader: `void main(){ gl_FragColor=vec4(${paint},1.); }` }), pale = rimMat(false, '.80,.75,.68'), dark = rimMat(true, '.020,.022,.034') // the dice get a pale edge. The silver pieces get a dark one, so the metal stays clean and still stands clear of a busy tile: one copy swollen outward, because they have many more corners than a die
  const hushMat = new ShaderMaterial({ depthWrite: false, blending: CustomBlending, uniforms: { o: { value: .7 } }, vertexShader: `varying vec2 vU; void main(){ vU=uv; vec4 m=modelViewMatrix*vec4(0.,.27,0.,1.); m.xyz*=1.-.10/max(length(m.xyz),.5); m.xy+=position.xy*length(modelMatrix[0].xyz); gl_Position=projectionMatrix*m; }`, fragmentShader: `varying vec2 vU; uniform float o; void main(){ float d=length(vU-.5)*2.; gl_FragColor=vec4(.018,.020,.034,o*smoothstep(1.,.35,d)); }` }), hushG = new PlaneGeometry(1.06, 1.06)
  const ringG = new PlaneGeometry(1.9, 1.9), ringMat = () => new ShaderMaterial({ ...add, uniforms: { c: { value: new Color(1, 1, 1) }, uTime: U.uTime, o: { value: .5 }, up: { value: 0 } }, vertexShader: V0, fragmentShader: `varying vec2 vU; uniform vec3 c; uniform float uTime,o,up; void main(){ float d=length(vU-.5)*1.9; float r=.350+up*(.016+.012*sin(uTime*3.)); float a=smoothstep(.022,.010,abs(d-r))*(.42+.44*up)+exp(-max(d-r,0.)*16.)*step(r-.02,d)*smoothstep(.56,.42,d)*(.12+.18*up); gl_FragColor=vec4(c*a*o,1.); }` })
  const cage = new Geo(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; cage.rod([Math.cos(a) * .36, 0, Math.sin(a) * .36], [Math.cos(a) * .36, .62, Math.sin(a) * .36], .012, [1, 1, 1], OWN, 5) } cage.turn([[.6, .35], [.6, .375], [.63, .375], [.63, .35]], 24, [1, 1, 1], OWN); cage.turn([[.29, .355], [.29, .37], [.31, .37], [.31, .355]], 24, [1, 1, 1], OWN); const cageG = cage.build()
  const sync = (p, now = true) => { // make sure this player has a piece on the table
    let o = pieces[p.id]; if (o && o.tk === p.tk && o.c === p.c) return o; const fresh = !o && !now
    if (o) board.remove(o.g); const g = new Group(), m = new Mesh(shape(p.tk), solid({ own: F.COLORS[p.c], both: true, key: .50, lift: uLift })), s = blob(1.15), k = new Mesh(cageG, solid({ own: '#c9554f', lift: uLift })), e = new Mesh(shape(p.tk), dark), h = new Mesh(hushG, hushMat), r = new Mesh(ringG, ringMat()); s.position.y = .006; r.position.y = .012; r.rotation.x = -Math.PI / 2; r.material.uniforms.c.value.setRGB(...rgb(F.COLORS[p.c])); h.frustumCulled = e.frustumCulled = false; k.visible = false; m.add(e); g.add(s, r, h, m, k); board.add(g)
    const [x, z] = o ? [o.x, o.z] : stand(p.pos); g.position.set(x, TOPY, z); if (fresh) tw(620, t => { const q = pieces[p.id]; if (q && !q.busy) q.y = (1 - t) * 3.2 }, ease.back).then(() => burst(x, .2, z, 12, [rgb(F.COLORS[p.c]), [1, 1, 1]], 1.6, 2.2, .7)); return pieces[p.id] = { ...(o || { at: p.pos, mv: 0, sw: 0 }), g, m, s, k, e, h, r, tk: p.tk, c: p.c, x, z, sc: o ? o.sc : .92 }
  }
  // Where a piece stands and how big it is depends only on the square and on how many share it, never on the camera. (Version 12 had them step toward the camera and shrink so they'd stay on their square. The owner: "messed up, they follow the camera, resize, they overlap even more", and it pulled them back for a moment after every move.)
  // They are small enough that from the usual views a piece is drawn over nothing but its own square, and stand far enough apart that nobody is on somebody else's foot.
  const SPOTS = { // [right, toward you] for one to six pieces, seen from the side the game starts on. On a corner they keep off its name
    side: [[[0, 0]], [[-.23, -.23], [.23, .23]], [[-.25, -.20], [.25, -.20], [0, .24]], [[-.26, -.26], [.26, -.26], [-.26, .26], [.26, .26]], [[-.29, -.29], [.29, -.29], [0, 0], [-.29, .29], [.29, .29]], [[-.32, -.20], [0, -.20], [.32, -.20], [-.32, .20], [0, .20], [.32, .20]]],
    big: [[[0, -.12]], [[-.32, -.26], [.32, -.04]], [[-.36, -.40], [.36, -.40], [0, 0]], [[-.36, -.43], [.36, -.43], [-.36, .01], [.36, .01]], [[-.45, -.42], [0, -.42], [.45, -.42], [-.23, .02], [.23, .02]], [[-.45, -.42], [0, -.42], [.45, -.42], [-.45, .02], [0, .02], [.45, .02]]]
  }, SIZES = { side: [.92, .78, .70, .65, .57, .51], big: [.92, .90, .80, .70, .66, .66] }
  const kind = at => corner(at) ? 'big' : 'side', on = at => (state ? state.players : []).map(p => pieces[p.id]).filter(o => o && o.at === at), sizeAt = (at, n) => SIZES[kind(at)][Math.min(6, n) - 1]
  const arrange = (at, now) => { // everybody on this square takes their own spot
    if (!(at >= 0)) return; const L = on(at), n = Math.min(6, L.length); if (!n || mode === 'over') return; const [x, z] = stand(at)
    L.forEach((o, i) => { const [a, b] = SPOTS[kind(at)][n - 1][i % n], X = x + a, Z = z + b, S = sizeAt(at, n), g = o.g.position, c = o.g.scale.x; o.x = X; o.z = Z; o.sc = S; if (o.busy) return // still on its way: that's where it will land
      if (now) { o.mv++; o.show = undefined; o.y = 0; g.set(X, TOPY, Z); return } const u = g.x, v = g.z, L = Math.hypot(X - u, Z - v); if (L + Math.abs(S - c) < .002) return
      const id = ++o.mv, far = L > .9 ? Math.min(1.6, .5 + L * .14) : 0; tw(far ? 460 : 240, t => { if (o.mv !== id) return; g.x = u + (X - u) * t; g.z = v + (Z - v) * t; if (far) o.y = Math.sin(Math.PI * t) * far; o.show = t < 1 ? c + (S - c) * t : undefined }, ease.io) }) }
  const settle = (who = state && state.players, now) => { if (mode === 'over' || !who) return; const at = new Set(); for (const p of who) if (!p.out) { const o = sync(p); if (o.busy) o.fix = p.pos; else o.at = p.pos; at.add(p.pos) } for (const i of at) arrange(i, now) }
  const GOES = [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1], round = a => a - Math.round(a / 6.28318531) * 6.28318531 // the ones with a front, which point where they're going: taxi, boat, plane, knight, boot, tractor

  // ---- dice, coins, confetti ----
  const dg = dieShape(), pairOf = (home, size) => [0, 1].map(() => { const m = new Mesh(dg, solid({ key: .30 })), s = blob(size), e = new Mesh(rimOf('die', dg), pale); e.frustumCulled = false; e.renderOrder = 40; m.renderOrder = 41; m.add(e); m.visible = s.visible = false; home.add(s, m); return { m, s } })
  const NEAR = .57, FARDIE = .64, stock = { [NEAR]: [], [FARDIE]: [] }; let DIE = NEAR; const dice = pairOf(board, 2.1), tray = new Scene(), trayCam = new PerspectiveCamera(26, 1, .5, 80), shown = pairOf(tray, 2.1); shown.forEach(o => { o.s.renderOrder = -1 }); let span = 5, perch = .5, onTray = false
  // When the roundabout can't be seen, the dice still land on it: its island comes up in the middle of the screen
  const lens = new Mesh(new PlaneGeometry(3.4, 3.4), new ShaderMaterial({ blending: CustomBlending, depthWrite: false, uniforms: { map: floor.material.uniforms.map, uHit: floor.material.uniforms.uHit, o: { value: 0 } }, vertexShader: V0, fragmentShader: `precision highp float; uniform sampler2D map; uniform float o,uHit; varying vec2 vU; void main(){ vec2 p=(vU-.5)*3.4; float r=length(p); vec3 c=texture2D(map,p/${(2 * HALF).toFixed(1)}+.5).rgb; c+=vec3(.90,.62,.36)*uHit*exp(-abs(r-(1.-uHit)*1.05)*11.)*.42; c=mix(c,vec3(.024,.026,.040),smoothstep(1.14,1.24,r)); gl_FragColor=vec4(c,smoothstep(1.70,1.22,r)*o); }` })); lens.rotation.x = -Math.PI / 2; lens.renderOrder = -2; lens.visible = false; tray.add(lens)
  const stockUp = () => { for (const s of [NEAR, FARDIE]) if (stock[s].length < 2) { const r = drop(s, PLAZA); if (fair(r, s)) stock[s].push(r); return } } // the next few rolls are worked out while nothing is moving, one try a frame. They don't know their numbers yet
  const seeTray = () => { const fw = Math.max(60, W.w - rect.l - rect.r), fh = Math.max(60, W.h - rect.t - rect.b), P = 1.08, D = span * W.h / (2 * Math.min(fw, fh * 1.2)) / Math.tan(13 * Math.PI / 180); trayCam.aspect = W.w / W.h; trayCam.position.set(0, Math.sin(P) * D, Math.cos(P) * D); trayCam.rotation.set(-P, 0, 0); trayCam.setViewOffset(W.w, W.h, W.w / 2 - (rect.l + fw / 2), W.h / 2 - (rect.t + fh * perch), W.w, W.h); trayCam.updateProjectionMatrix(); trayCam.updateMatrixWorld() }
  const nb = low ? 90 : 190, bits = new InstancedMesh(new PlaneGeometry(.11, .07), new ShaderMaterial({ side: DoubleSide, vertexShader: `attribute vec3 ic; varying vec3 vC; void main(){ vC=ic; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`, fragmentShader: `varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.); }` }), nb); bits.geometry.setAttribute('ic', new InstancedBufferAttribute(new Float32Array(nb * 3), 3)); bits.frustumCulled = false; bits.count = 0; board.add(bits); const live = []
  // ---- fireworks for the winner. Every spark is worked out on the graphics chip from where and when it started, so hundreds cost next to nothing ----
  const NF = low ? 3000 : 6400, fg = new BufferGeometry(), fa = { position: 3, vel: 3, col: 3, dat: 4 }, fx = {}; let fi = 0, fEnd = 0; for (const k in fa) { fx[k] = new Float32Array(NF * fa[k]); fg.setAttribute(k, new BufferAttribute(fx[k], fa[k])) }
  const fm = new ShaderMaterial({ ...add, uniforms: { t: { value: 0 }, px: { value: 1 } }, vertexShader: `attribute vec3 vel,col; attribute vec4 dat; uniform float t,px; varying vec4 vC; void main(){
    float a=t-dat.x, l=dat.y, u=a/max(l,.001); if(a<0.||u>=1.||l<=0.){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; vC=vec4(0.); return; }
    float k=2.3, e=(1.-exp(-k*a))/k; vec3 p=position+vel*e; p.y-=abs(dat.w)*(a-e)/k; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m;
    float tw=dat.w<0.?1.:mix(1.,step(.42,fract(sin(dot(vel.xy,vec2(12.9,78.2))+floor(t*16.)*3.7)*437.5)),smoothstep(.45,.75,u)); gl_PointSize=max(1.5,dat.z*(1.-u*.55)*px/max(-m.z,.1)); vC=vec4(mix(vec3(1.),col,smoothstep(0.,.12,u)*.35+.65),pow(1.-u,1.3)*tw); }`,
    fragmentShader: `varying vec4 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; float g=exp(-d*d*5.)*.75+smoothstep(.34,.0,d)*.8; gl_FragColor=vec4(vC.rgb*g*vC.a,1.); }` }), fire = new Points(fg, fm); fire.frustumCulled = false; fire.visible = false; fire.renderOrder = 15; sc.add(fire)
  let party = 0; const spark = (p, v, c, at, life, size, g) => { const i = fi; fi = (fi + 1) % NF; fx.position.set(p, i * 3); fx.vel.set(v, i * 3); fx.col.set(c, i * 3); fx.dat.set([at, life, size, g], i * 4); fEnd = Math.max(fEnd, at + life) }
  // kind: 0 a round one, 1 a golden willow that hangs and falls, 2 a ring with a heart in a second colour
  const shell = (P, R, c, c2, kind, bang) => {
    const t = fm.uniforms.t.value + .03, up = .62 + Math.random() * .16, t1 = t + up, side = (Math.random() - .5) * .7
    for (let j = 0; j < 16; j++) { const u = j / 15, h = (1 - u) * (1 - u) * 2.7; spark([P[0] + side * (1 - u), P[1] - h, P[2]], [(Math.random() - .5) * .12, -.25, (Math.random() - .5) * .12], [1, .72, .42], t + u * up, .34, .055, -.5) }
    spark(P, [0, 0, 0], c.map(v => v * .34 + .10), t1, .42, R * 1.8, -.01)
    const n = kind === 1 ? 96 : 124, e = low ? 2 : 4, tilt = Math.random() * 1.2 - .6
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, heart = kind === 2 && i % 4 === 0; let d = [Math.cos(a) * r, y, Math.sin(a) * r]; if (kind === 2 && !heart) { const b = i / n * 6.283; d = [Math.cos(b), Math.sin(b) * Math.sin(tilt), Math.sin(b) * Math.cos(tilt)] }
      const q = R * 2.3 * (heart ? .42 : kind === 1 ? .55 + Math.random() * .5 : .9 + Math.random() * .16), col = kind === 1 ? [1, .74, .40] : heart || kind === 0 && i % 5 === 0 ? c2 : c, life = kind === 1 ? 1.9 + Math.random() * .7 : 1.15 + Math.random() * .5
      for (let j = 0; j < e; j++) spark(P, d.map(v => v * q), col.map(v => v * (1 - j * .22)), t1 + j * .042, life, .115 - j * .020, kind === 1 ? 1.5 : .85)
    }
    for (const k in fa) fg.attributes[k].needsUpdate = true; if (bang) setTimeout(() => bang(1, R > 1), up * 1000), bang(0)
  }
  const burst = (x, y, z, n, cols, v = 3, up = 4, size = 1) => { for (let i = 0; i < n && live.length < nb; i++) { const a = Math.random() * 6.283, s = Math.random() * v; live.push({ p: new Vector3(x, y, z), v: new Vector3(Math.cos(a) * s, up * (.45 + Math.random() * .7), Math.sin(a) * s), r: new Vector3(Math.random(), Math.random(), Math.random()).normalize(), a: Math.random() * 6, w: 4 + Math.random() * 9, t: 0, l: .9 + Math.random() * .9, c: cols[i % cols.length], s: size * (.7 + Math.random() * .6) }) } }
  const coinG = new Geo(); coinG.turn([[-.03, 1e-5], [-.03, .12], [-.018, .135], [.018, .135], [.03, .12], [.03, 1e-5]], 18, rgb('#d9a748'), SHINE); const coins = new InstancedMesh(coinG.build(), solid({}), 24); { const v = coins.material.vertexShader; coins.material.vertexShader = v.replace('vec4 w=modelMatrix*vec4(p,1.)', 'vec4 w=modelMatrix*instanceMatrix*vec4(p,1.)').replace('mat3(modelMatrix)*normal', 'mat3(modelMatrix)*mat3(instanceMatrix)*normal') } coins.frustumCulled = false; coins.count = 0; board.add(coins); const flying = []

  // ---- camera ----
  // The seat is where the player has put the camera, and it stays there. Only their own move borrows the camera for a moment, and then hands it back.
  // Turning and tilting always pivot on the middle of the screen, and the middle of the screen is the middle of the board unless somebody has slid it on purpose.
  const UP = Math.PI / 2, LOW = .13, rad = Math.PI / 360, v3 = new Vector3(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
  const view = { x: 0, y: 0, z: 0, s: 9, p: 1, w: 0, f: 30, ox: 0, oy: 0 }, goal = { ...view }, rect = { l: 0, t: 0, r: 0, b: 0 }, seat = { x: 0, z: 0, k: 1, w: 0, p: 1 }, spin = { w: 0, p: 0 }, hand = { on: false, took: false, dp: 0 }
  let low3 = null, over = null, top = 0, focus = null, rate = 3.4, orbit = 0, quarter = 0, before = null, away = false
  const roof = (x, z) => { // how high the camera has to stay to clear the city under it
    const r = Math.max(Math.abs(x), Math.abs(z)); let h = r < 2.8 ? roofline(x, z) + .4 : 1.15 + (.42 - 1.15) * smooth(2.8, 6.6, r); for (const k in plots) if (plots[k].lv >= 3) { const d = Math.hypot(x - PLOT[k][0], z - PLOT[k][1]); if (d < 1.1) h = Math.max(h, (heightOf(plots[k].lv) + .55) * (1 - smooth(.5, 1.1, d))) } return h
  }
  const shoot = q => {
    const d = q.s / Math.tan(q.f * rad), at = p => [q.x + Math.sin(q.w) * Math.cos(p) * d, q.y + Math.sin(p) * d, q.z + Math.cos(q.w) * Math.cos(p) * d]; let p = clamp(q.p, .06, UP), c = at(p)
    if (mode === 'play' && c[1] < 5.4 && c[1] < roof(c[0], c[2])) { let a = p, b = UP; for (let i = 0; i < 12; i++) { const m = (a + b) / 2, e = at(m); e[1] < roof(e[0], e[2]) ? a = m : b = m } p = b; c = at(p) } // glide up over the rooftops instead of through them
    cam.fov = q.f; cam.aspect = W.w / W.h; cam.near = Math.max(.08, d * .02); cam.position.set(...c); cam.rotation.set(-p, q.w, 0, 'YXZ'); if (q.ox || q.oy) cam.setViewOffset(W.w, W.h, q.ox, q.oy, W.w, W.h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
  }
  const solve = () => { // the whole board, as big as the free part of the screen allows
    const fw = Math.max(60, W.w - rect.l - rect.r), fh = Math.max(60, W.h - rect.t - rect.b), q = { x: 0, y: 0, z: 0, s: 9, p: 1.15, w: 0, f: 30, ox: 0, oy: 0 }, box = [], m = mode; mode = ''
    const rx = HALF + T + (fh > fw ? .15 : .24), rz = EDGE + .1; for (const x of [-rx, rx]) for (const z of [-rz, rz]) box.push([x, .1, z], [x, z < 0 ? .1 : -.45, z]); box.push([PEAK[0], PEAK[1] + .2, PEAK[2]]); let bx
    for (let k = 0; k < 8; k++) { shoot(q); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of box) { v3.set(...p).project(cam); const X = (v3.x + 1) / 2 * W.w, Y = (1 - v3.y) / 2 * W.h; a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y) } q.s *= Math.max((c - a) / fw, (d - b) / fh); bx = [(a + c) / 2, (b + d) / 2] }
    mode = m; q.ox = bx[0] - (rect.l + fw / 2); q.oy = bx[1] - (rect.t + fh / 2); const was = low3 && low3.p; low3 = q; if (was === null || Math.abs(seat.p - was) < 1e-6) seat.p = q.p; if (before && Math.abs(before.p - was) < 1e-6) before.p = q.p
    const s = (HALF + T + (fh > fw ? .17 : .28)) * W.h / Math.min(fw, fh); over = { x: 0, y: 0, z: 0, s, p: UP, w: 0, f: Math.atan(s / 17) / rad, ox: W.w / 2 - (rect.l + fw / 2), oy: W.h / 2 - (rect.t + fh / 2) }
  }
  const level2 = (p, s, f) => { // how far the board and its towers sit above or below the middle at this tilt, so they can be kept in the middle of the free screen
    const d = s / Math.tan(f * rad), S1 = Math.sin(p), C1 = Math.cos(p); let a = 1e9, b = -1e9; for (const [y, z] of [[.1, EDGE], [-.4, EDGE], [.1, -EDGE], [PEAK[1], 0]]) { const v = -(y * C1 - z * S1) / (d - y * S1 - z * C1) / Math.tan(f * rad); a = Math.min(a, v); b = Math.max(b, v) } return (a + b) / 2 * W.h / 2
  }
  const framed = (q, o) => { // what is seen from a seat
    const t = clamp((q.p - low3.p) / (UP - low3.p), 0, 1), s = low3.s + (over.s - low3.s) * t; o.f = low3.f + (over.f - low3.f) * t; o.ox = over.ox; o.oy = over.oy + level2(q.p, s, o.f) * smooth(.45, .95, q.k) // up close it pivots on exactly what's in the middle
    o.s = s * q.k * (1 + .12 * Math.sin(2 * q.w) ** 2 * smooth(.6, 1, q.k)); o.y = q.p < low3.p ? (1 - (q.p - LOW) / (low3.p - LOW)) * 1.1 * (1 - smooth(.45, .95, q.k)) : 0; o.x = q.x; o.z = q.z; o.w = q.w; o.p = q.p; return o // a little further off while the corners swing past
  }
  const shift = fn => { const a = framed(seat, {}); fn(); const b = framed(seat, {}); if (focus && !top) { for (const n of ['x', 'z', 'w', 'p']) view[n] += b[n] - a[n] } else for (const n in b) view[n] += b[n] - a[n] } // move the seat and what's on screen together, so nothing lags behind the finger
  const snug = w => Math.round(w / UP) * UP, level = w => Math.round(w / (2 * Math.PI)) * 2 * Math.PI
  // The buildings keep their height whichever way the board is turned. (The far row used to duck so it wouldn't hide its own spaces. The owner: "stop the shrinking buildings in 3d".) It's the camera that gives way: close up on the far side it climbs until it can see over whatever stands in front
  const over3 = (x, z, p) => { let best = p; for (const i in plots) { const lv = plots[i].lv; if (lv < 2 || BOARD[i].k !== 'lot') continue; const [a, b] = outer(+i), back = -(a * Math.sin(seat.w) + b * Math.cos(seat.w)), [tx, tz] = spot(+i), off = Math.abs(a ? z - tz : x - tx), q = Math.atan2(heightOf(lv) + .12, .77); if (back > .3 && off < 1.3 && Math.abs(a ? x - tx : z - tz) < 2 && q > p) best = Math.max(best, p + (q - p) * (1 - smooth(.5, 1.3, off)) * smooth(.3, .9, back)) } return best }
  const near = (x, z, k = 5, p, y = .4) => { const fw = W.w - rect.l - rect.r, fh = W.h - rect.t - rect.b, f = -(x * Math.sin(seat.w) + z * Math.cos(seat.w)) / FAR; return { x, y, z, s: k * W.h / (2 * Math.min(fw, fh * 1.3)), p: clamp((p ?? over3(x, z, clamp(1.0 + f * .05, .95, 1.05))) + hand.dp, LOW, 1.45), w: seat.w, f: low3.f, ox: W.w / 2 - (rect.l + fw / 2), oy: W.h / 2 - (rect.t + fh / 2) } }
  const aim = () => {
    if (!low3) return; const tall = W.h > W.w, ox = W.w / 2 - (rect.l + (W.w - rect.l - rect.r) / 2), oy = W.h / 2 - (rect.t + (W.h - rect.t - rect.b) / 2), at = (d, f, o) => Object.assign(goal, { x: 0, y: 0, z: 0, w: 0, ox, oy, s: d * Math.tan(f * rad), f }, o)
    if (mode === 'home') { // the skyline stands between the name of the game and the buttons
      const h = PEAK[1] * SKY, hi = tall ? rect.t + 16 : Math.max(18, rect.t - W.h * .06), lo = tall ? W.h - rect.b + 46 : W.h - 6, u = Math.min((lo - hi) / h, (tall ? W.w : W.w - rect.r) / (tall ? 5 : 6.6)), mid = hi + (lo - hi - u * h) * .5 + u * h * .5, f = 42; at(W.h / (2 * u) / Math.tan(f * rad), f, { y: h / 2, p: .15, ox: tall ? 0 : W.w / 2 - (W.w - rect.r) / 2, oy: W.h / 2 - mid }) }
    else if (mode === 'lobby') { const [x, z] = spot(0); at(tall ? 8.8 : 7.4, 30, { x: x + .25, y: .42, z, p: .31, w: -.42 }) }
    else if (mode === 'over') { const fh = W.h - rect.t - rect.b, fw = W.w - rect.l - rect.r; at(3.1 * W.h / (2 * Math.min(fh, fw)) / Math.tan(34 * rad), 34, { x: PEAK[0], y: PEAK[1] + .25, z: PEAK[2], p: .34 }) }
    else if (top || !focus) framed(seat, goal)
    else if (focus.piece) { const o = pieces[focus.piece]; if (o) Object.assign(goal, near(o.g.position.x * .90, o.g.position.z * .90, focus.k)) }
    else Object.assign(goal, near(focus.x, focus.z, focus.k, focus.p, focus.y))
  }
  const strayed = () => mode === 'play' && !focus && (Math.abs(seat.x) + Math.abs(seat.z) > .06 || Math.abs(seat.k - 1) > .03 || Math.abs(seat.w - level(seat.w)) > .03 || !top && Math.abs(seat.p - low3.p) > .05)
  const tellView = () => { const v = !!strayed(); if (v !== away || tellView.top !== top) { away = v; tellView.top = top; onView && onView(!!top, away) } }
  const setTop = v => { // straight down, or back to wherever it was
    v = v ? 1 : 0; spin.w = spin.p = 0; if (v === top) return; if (v) { before = { ...seat }; focus = null; Object.assign(seat, { x: 0, z: 0, k: 1, w: snug(seat.w), p: UP }) } else { Object.assign(seat, before || { x: 0, z: 0, k: 1, p: low3.p }, { w: seat.w }); if (seat.p > 1.38) seat.p = low3.p; before = null } top = v; rate = 5
  }
  const recentre = () => { Object.assign(seat, { x: 0, z: 0, k: 1, w: level(seat.w), p: top ? UP : low3.p }); spin.w = spin.p = 0; focus = null; rate = 4 }
  const roam = k => 5 * clamp((1 - k) / .5, 0, 1) // the closer in, the further it can be slid; zooming back out brings the middle back to the middle
  const tidy = () => { const m = roam(seat.k); seat.x = clamp(seat.x, -m, m); seat.z = clamp(seat.z, -m, m) }
  const take = () => { // zooming or sliding during your own move: the camera is yours from here
    if (!focus || top) return; hand.took = true; Object.assign(seat, { x: view.x, z: view.z, w: view.w, p: view.p, k: 1 }); seat.k = clamp(view.s / framed(seat, {}).s, kMin(), 1.25); focus = null
  }
  const kMin = () => 1.5 / low3.s

  // ---- drawing ----
  let last = 0, spent = [], idle = 0
  const faces = () => { for (let i = 0; i < N; i++) { const t = tiles[i], [w, h] = F.tileSize(i); t.cv = F.canvas(w, h); t.tex = raw(t.cv); t.u.map.value = t.tex; t.key = '' } paint() }
  const face = i => { const b = BOARD[i], L = state && state.lots[i], o = L && state.players.find(p => p.id === L.o), t = tiles[i], st = { turn: quarter, up: side(i) === (quarter + 2) % 4, own: o && !L.m ? F.COLORS[o.c] : null, dim: !!(L && L.m), hot: L && !L.m ? newsOn(state, i).reduce((m, n) => n.k === 'party' ? m || 1 : -1, 0) : 0, text: b.p ? !L ? money(b.p) : L.m ? 'closed' : newsOn(state, i).some(n => n.k !== 'party') ? 'no rent' : b.k === 'svc' ? '\u00d7' + money(rent(state, i, 1)) : money(rent(state, i)) : b.k === 'layover' && state && state.opts.pot && state.pot ? money(state.pot) : '' }, k = JSON.stringify(st); if (t.key === k) return false; t.key = k; F.tileFace(t.cv, i, st); t.tex.needsUpdate = true; return true }
  const paint = () => { todo.length = 0; for (let i = 0; i < N; i++) face(i) }, todo = []
  const resize = () => { const r = cv.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height), change = !low3 || w > h !== W.w > W.h; W.w = w; W.h = h; gl.setPixelRatio(W.dpr); gl.setSize(w, h, false); uFar.value.set(0, -1); solve(); aim(); if (change) { const t = top; top = 0; before = null; recentre(); if (t) setTop(1); aim(); Object.assign(view, goal) } }
  const frame = now => {
    if (dead) return; requestAnimationFrame(frame); if (document.visibilityState !== 'visible' || W.off) { last = now; return }
    let dt = Math.min(.05, (now - last) / 1000); if (!api.busy() && now - last < 30) return; last = now; const t0 = performance.now(); step(dt); draw(); if (mode === 'play' && !tweens.size && !hand.on) stockUp(); if (spent.push(performance.now() - t0) > 50) spent.shift()
  }
  const q1 = new Quaternion(), q2 = new Quaternion(), m1 = new Matrix4(), s1 = new Vector3(), Y1 = new Vector3(0, 1, 0), Z1 = new Vector3(0, 0, 1)
  let lie = 0 // how far the pieces lean back to face you, see below
  const step = dt => {
    clock.t += dt; U.uTime.value = clock.t
    if (!hand.on && (spin.w || spin.p)) { const k = Math.exp(-dt * 6.5); orbitBy(spin.w * dt, spin.p * dt); spin.w *= k; spin.p *= k; if (Math.abs(spin.w) + Math.abs(spin.p) < .004) spin.w = spin.p = 0 } // it glides to a stop where you let go
    aim()
    for (const o of tweens) { o.t += dt * 1000; if (o.t < 0) continue; const k = Math.min(1, o.t / o.ms); o.fn(o.e(k)); if (k >= 1) { tweens.delete(o); o.ok() } }
    if (mode === 'home') goal.w += .16 + Math.sin(clock.t * .07) * .30; if (mode === 'over') { orbit += dt * .10; goal.w += orbit } else orbit = 0
    const k = 1 - Math.exp(-dt * rate); for (const n in view) view[n] += (goal[n] - view[n]) * k
    shoot(view); cars.material.uniforms.uPx.value = W.h * W.dpr / (2 * Math.tan(view.f * rad)); U.uRight.value.set(Math.cos(view.w), 0, -Math.sin(view.w)); if (mode === 'play') tellView()
    // which way round is it being looked at? turn the lettering to suit
    if (mode === 'play') { const q = view.w / UP, d = q - Math.round(q / 1) , near4 = ((Math.round(q) % 4) + 4) % 4; if (near4 !== quarter && Math.abs(d) < .40) { quarter = near4; todo.length = 0; for (let i = 0; i < N; i++) todo.push((i + quarter * N / 4) % N) } } else if (quarter) { quarter = 0; settle(undefined, true); paint() }
    for (let n = 0; todo.length && n < 4;) if (face(todo.shift())) n++
    const px = W.h / (2 * view.s), up = clamp((view.p - .8) / (UP - .8), 0, 1);
    const cur = state && state.phase === 'play' && state.players[state.turn], flat = mode === 'play' && top ? 1 : 0, FACING = .78; lie += (flat - lie) * (1 - Math.exp(-dt * 8)); if (Math.abs(flat - lie) < .003) lie = flat; const above = lie * lie * (3 - 2 * lie) // 1 in the view from straight above, and only there: it goes by which view you're in, never by the camera's angle
    for (const id in pieces) { const o = pieces[id], a = o.show ?? o.sc; o.g.scale.setScalar(a); o.m.position.y = (o.y || 0) / a; const s = o.sq || 0; o.m.scale.set(1 + s * .3, 1 - s * .32, 1 + s * .3)
      const rest = SIDE[o.tk] + (mode === 'play' || mode === 'over' ? 0 : view.w), aim = o.go !== undefined && GOES[o.tk] && !above ? o.go : rest; o.face = o.face === undefined ? aim : o.face + round(aim - o.face) * (1 - Math.exp(-dt * (o.busy ? 16 : 7))); o.sw += ((cur && cur.id === id && !o.busy ? 1 : 0) - o.sw) * (1 - Math.exp(-dt * 4)); const turn = o.face + Math.sin(clock.t * 1.6) * .16 * o.sw; o.m.quaternion.setFromAxisAngle(Y1, turn); o.k.quaternion.identity(); o.m.position.x = o.m.position.z = o.k.position.x = o.k.position.z = 0
      if (above) { // seen as if from halfway up, the head toward the top of the screen, and the same wherever on the board it stands
        const d = v3.copy(cam.position).sub(o.g.position).normalize(), u = s1.set(-Math.sin(view.w), 0, -Math.cos(view.w)); u.addScaledVector(d, -u.dot(d)).normalize(); const C = Math.cos(FACING), F = Math.sin(FACING)
        m1.makeBasis(new Vector3().crossVectors(u, d), new Vector3().copy(u).multiplyScalar(C).addScaledVector(d, F), new Vector3().copy(d).multiplyScalar(C).addScaledVector(u, -F)); q2.setFromRotationMatrix(m1); o.k.quaternion.slerp(q2, above); o.m.quaternion.slerp(q2.multiply(q1.setFromAxisAngle(Y1, turn)), above); for (const q of [o.m, o.k]) { q.position.x = -u.x * .19 * above; q.position.z = -u.z * .19 * above } }
      if (o.tilt) o.m.quaternion.multiply(q2.setFromAxisAngle(Z1, o.tilt)); o.s.material.uniforms.o.value = .8 * Math.max(.15, 1 - (o.y || 0) * .55) } // they stand on the board as they were put, straight up, and turning, tilting or zooming never turns them (the owner asked). Only straight from above, where all you'd see is the tops of their heads, they lean back in the middle of their ring and face you (the owner asked for that too)
    { // back to front, so an edge never shows through a piece that stands in front of it
      const L = Object.values(pieces); for (const o of L) o.far = above > .5 ? -(o.g.position.x * Math.sin(view.w) + o.g.position.z * Math.cos(view.w)) : o.g.position.distanceToSquared(cam.position); /* from above, whoever is lower on the screen is in front */ L.sort((a, b) => b.far - a.far); L.forEach((o, i) => { o.h.renderOrder = 20; o.e.renderOrder = 21 + i * 2; o.m.renderOrder = 22 + i * 2 }); uPx.value.set(2 / W.w, 2 / W.h); uEdge.value = clamp(.72 + px * .013, 1.1, 2.2); uLift.value = mode === 'play' ? 2.5 * Math.max(smooth(1.30, 1.50, view.p), 1 - smooth(46, 62, px)) : 0 /* with the whole board in view a tower never hides a piece either */; hushMat.uniforms.o.value = mode === 'play' ? .72 - .52 * Math.max(smooth(48, 80, px), up * .7) : 0 // up close they're big enough without it
     
      const cp = mode === 'play' && cur && pieces[cur.id], q = 1 - Math.exp(-dt * 6); for (const o of L) { const u = o.r.material.uniforms, me = o === cp ? 1 : 0; u.up.value += (me - u.up.value) * q; u.o.value = (mode === 'over' ? 0 : .55 + .45 * u.up.value) * Math.max(0, 1 - (o.y || 0) * .7) }
    }
    fm.uniforms.t.value += dt; fire.visible = fEnd > fm.uniforms.t.value; fm.uniforms.px.value = W.h * W.dpr / (2 * Math.tan(cam.fov * Math.PI / 360))
    let n = 0; const ic = bits.geometry.attributes.ic; for (let i = live.length - 1; i >= 0; i--) { const b = live[i]; b.t += dt; if (b.t > b.l || b.p.y < -.6) { live.splice(i, 1); continue } b.v.y -= 7.5 * dt; b.v.multiplyScalar(1 - dt * 1.1); b.p.addScaledVector(b.v, dt); b.a += b.w * dt; q1.setFromAxisAngle(b.r, b.a); const s = b.s * Math.min(1, (b.l - b.t) * 4); bits.setMatrixAt(n, m1.compose(b.p, q1, s1.set(s, s, s))); ic.setXYZ(n, ...b.c); n++ } bits.count = n; if (n) { bits.instanceMatrix.needsUpdate = true; ic.needsUpdate = true }
    n = 0; for (let i = flying.length - 1; i >= 0; i--) { const c = flying[i]; c.t += dt; if (c.t < 0) continue; const t = Math.min(1, c.t / c.l); if (t >= 1) { flying.splice(i, 1); continue } const e = t * t * (3 - 2 * t); v3.lerpVectors(c.a, c.b, e); v3.y += Math.sin(Math.PI * t) * c.h; q1.setFromAxisAngle(s1.set(.7, .1, .7).normalize(), c.t * 13); coins.setMatrixAt(n++, m1.compose(v3, q1, s1.setScalar(Math.min(1, 6 * t, 6 * (1 - t))))) } coins.count = n; if (n) coins.instanceMatrix.needsUpdate = true
  }
  const draw = () => { gl.render(sc, cam); if (!shown[0].m.visible && !lens.visible) return; const r = U.uRight.value, x = r.x, z = r.z; r.set(1, 0, 0); seeTray(); gl.autoClear = false; gl.clearDepth(); gl.render(tray, trayCam); gl.autoClear = true; r.set(x, 0, z) }
  const tune = () => { if (spent.length < 50) return; const m = spent.slice().sort((a, b) => a - b)[25]; if (m > 26 && W.dpr > 1) { W.dpr = Math.max(1, W.dpr - .35); spent = []; resize() } }

  // ---- hands ----
  // One finger turns and tilts it. Two fingers slide it, pinch to zoom and twist to turn. With a mouse: drag, drag with the right button, and the wheel.
  const TURN = .0034, TILT = .0030 // how far one pixel of finger goes, in radians
  const orbitBy = (dw, dp) => shift(() => { seat.w += dw; seat.p = clamp(seat.p + dp, LOW, UP); if (focus && !top) hand.dp = clamp(hand.dp + dp, -.6, .9) }) // during your own move this turns round your piece, and the board is back in the middle afterwards
  const ray = new Raycaster(), fingers = new Map(), nd = (x, y) => { const r = cv.getBoundingClientRect(); return new Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2) }; let still = true, two = null, last2 = 0, x0 = 0, y0 = 0, t0 = 0
  const pick = (x, y) => { // what's under a finger, or right beside it: a fingertip is wider than some of these
    shoot(view); const all = [...tiles.map(t => t.m), ...Object.keys(plots).map(k => plots[k].m).filter(m => m.geometry.index)], at = (a, b) => { ray.setFromCamera(nd(a, b), cam); const h = ray.intersectObjects(all, false)[0]; return !h || blocks.some(q => ray.ray.intersectBox(q, s1) && s1.distanceTo(ray.ray.origin) < h.distance) ? null : h.object.userData.i ?? +Object.keys(plots).find(k => plots[k].m === h.object) }
    let i = at(x, y); for (const r of [8, 15]) for (let a = 0; i === null && a < 8; a++) i = at(x + Math.cos(a * .785) * r, y + Math.sin(a * .785) * r); return i
  }
  const blocks = LOTS.map(([x, z, w, d, h]) => new Box3(new Vector3(x - w * .46, 0, z - d * .46), new Vector3(x + w * .46, h * .96, z + d * .46))) // the towers, as plain boxes: enough to know what they hide
  const ground = (x, y) => { ray.setFromCamera(nd(x, y), cam); const { origin: o, direction: d } = ray.ray, t = d.y < -.04 ? (.1 - o.y) / d.y : 40; return [o.x + d.x * t, o.z + d.z * t] }
  const slide = (x0, y0, x1, y1) => { shoot(view); const a = ground(x0, y0), b = ground(x1, y1), dx = clamp(a[0] - b[0], -3, 3), dz = clamp(a[1] - b[1], -3, 3); shift(() => { seat.x += dx; seat.z += dz; tidy() }) }
  const zoom = f => shift(() => { seat.k = clamp(seat.k * f, kMin(), 1.25); tidy() }) // always toward the middle, so a pinch never knocks it sideways
  const pair = () => { const [a, b] = [...fingers.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, a: Math.atan2(b[1] - a[1], b[0] - a[0]) } }
  const settle2 = () => { if (top) { if (seat.p < 1.42) { top = 0; before = null } else { shift(() => { seat.p = UP }); if (Math.abs(seat.w - snug(seat.w)) < .2) seat.w = snug(seat.w) } } else if (seat.p + spin.p * .13 > 1.42) { spin.p = spin.w = 0; const keep = { ...seat, p: low3.p }; top = 1; before = keep; seat.p = UP; if (Math.abs(seat.w - snug(seat.w)) < .45) seat.w = snug(seat.w); rate = 6 } tellView() } // near the top it clicks into the view from straight above
  cv.addEventListener('contextmenu', e => e.preventDefault())
  cv.addEventListener('pointerdown', e => { fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 1) { still = true; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp } else still = false; two = fingers.size === 2 ? { ...pair(), x1: 0, y1: 0, slid: false } : null; if (two) { two.x1 = two.x; two.y1 = two.y } hand.on = true; spin.w = spin.p = 0; try { cv.setPointerCapture(e.pointerId) } catch {} })
  cv.addEventListener('pointermove', e => {
    const p = fingers.get(e.pointerId); if (!p) return; if (still) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 11) return; still = false; p[0] = e.clientX; p[1] = e.clientY; last2 = e.timeStamp; return }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (mode !== 'play') return
    if (fingers.size === 2 && two) {
      take(); const n = pair(); let r = n.a - two.a; if (r > Math.PI) r -= 2 * Math.PI; if (r < -Math.PI) r += 2 * Math.PI
      if (!two.slid && Math.hypot(n.x - two.x1, n.y - two.y1) > 20) { two.slid = true; two.x = n.x; two.y = n.y } // the middle of a pinch always wanders a bit; only a real slide counts as one
      zoom((two.d / n.d) ** .85); shift(() => { seat.w += r * .9 }); if (two.slid) slide(two.x, two.y, n.x, n.y); Object.assign(two, { d: n.d, a: n.a, x: two.slid ? n.x : two.x, y: two.slid ? n.y : two.y }); return
    }
    if (fingers.size > 1) return; if (e.pointerType === 'mouse' && (e.buttons & 2 || e.shiftKey)) { take(); slide(e.clientX - dx, e.clientY - dy, e.clientX, e.clientY); return }
    orbitBy(-dx * TURN, dy * TILT); const dt = Math.max(4, e.timeStamp - last2) / 1000, m = Math.min(1, dt * 14); last2 = e.timeStamp; spin.w += (clamp(-dx * TURN / dt, -2.6, 2.6) - spin.w) * m; spin.p += (clamp(dy * TILT / dt, -1.6, 1.6) - spin.p) * m
  })
  const lift = e => {
    const had = fingers.delete(e.pointerId); two = null; if (fingers.size) { spin.w = spin.p = 0; return } hand.on = false
    if (had && still) { spin.w = spin.p = 0; if (e.type === 'pointerup' && e.timeStamp - t0 < 700 && tap) tap(pick(e.clientX, e.clientY)); return }
    if (e.timeStamp - last2 > 70) spin.w = spin.p = 0; if (mode === 'play') settle2()
  }
  cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('wheel', e => { e.preventDefault(); if (mode !== 'play') return; take(); zoom(1 + clamp(e.deltaY, -60, 60) * .0016) }, { passive: false })

  const slot = (i, o, L) => { const s = uSlot.value[i], c = o ? rgb(F.COLORS[o.c]) : null; if (c) { s.x = c[0]; s.y = c[1]; s.z = c[2] } return c }
  const power = (S, now) => { for (const k in plots) { const u = plots[k].u.uHush, a = u.value, b = newsOn(S, +k).some(n => n.k === 'dark') ? 4.5 : 0; if (a === b) continue; if (now) u.value = b; else tw(b ? 900 : 600, t => { u.value = b ? (t < .35 ? (Math.sin(t * 90) > 0 ? b : 0) : b) : a * (1 - t) }) } } // when the news puts a set's lights out they flicker first
  const light = (i, S, now) => { // colour a space for its owner
    const L = S.lots[i], o = L && S.players.find(p => p.id === L.o), c = slot(i, o), s = uSlot.value[i], to = o ? L.m ? .35 : 1 : 0, from = s.w, p = plots[i]; if (c && p) p.u.uOwn.value.setRGB(...c); const set = v => { s.w = v }
    if (now || Math.abs(from - to) < .01) set(to); else tw(520, t => set(from + (to - from) * t));
  }
  const openView = px => { // can somebody read dice on the roundabout from where they're looking?
    if (px < 23) return false; shoot(view); v3.set(0, .3, 0).project(cam); const x = (v3.x + 1) / 2 * W.w, y = (1 - v3.y) / 2 * W.h; if (x < rect.l + 34 || x > W.w - rect.r - 34 || y < rect.t + 24 || y > W.h - rect.b - 24) return false
    return [-.55, .55].every(a => { const p = new Vector3(a * Math.cos(view.w), .35, -a * Math.sin(view.w)), far = p.distanceTo(cam.position); ray.set(cam.position, p.sub(cam.position).normalize()); return !blocks.some(b => ray.ray.intersectBox(b, s1) && s1.distanceTo(cam.position) < far) })
  }
  const api = {
    el: cv, get top() { return !!top }, get away() { return away }, setTop(v, now) { setTop(v); if (now) { lie = top; aim(); Object.assign(view, goal) } }, recentre() { recentre(); tellView() },
    busy: () => tweens.size > 0 || live.length > 0 || flying.length > 0 || hand.on || spin.w || spin.p || todo.length > 0 || mode === 'home' || mode === 'over' || Math.abs(view.s - goal.s) / goal.s + Math.abs(view.p - goal.p) + Math.abs(view.w - goal.w) > .003 || Math.abs(view.x - goal.x) + Math.abs(view.z - goal.z) + Math.abs(view.y - goal.y) > .008,
    resize, step, draw, info: () => ({ tall: cityU.uGrow.value, calls: gl.info.render.calls, triangles: gl.info.render.triangles, textures: gl.info.memory.textures }), peek: () => shoot(view), plot: i => PLOT[i], spot, view, goal, cam, pieces, W, dice, shown, tune, pick, hand, seat, plots, get low() { return low3 }, get quarter() { return quarter }, get focus() { return focus },
    insets(l, t, r, b, now) { if (rect.l === l && rect.t === t && rect.r === r && rect.b === b) return; Object.assign(rect, { l, t, r, b }); if (low3) { solve(); aim(); if (now) Object.assign(view, goal) } },
    mode(m, now) { const was = mode; mode = m; if (m === 'home' !== (was === 'home')) { now = true; skyline(); if (cv.animate) cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }) } focus = null; hand.took = false; hand.dp = 0; rate = m === 'play' ? 2.8 : 2.2; if (m === 'play' && was !== 'play') { const t = top; top = 0; before = null; if (low3) { Object.assign(seat, { x: 0, z: 0, k: 1, w: 0, p: low3.p }); if (t) setTop(1) } } aim(); if (now) Object.assign(view, goal) },
    sync(S, now) { // match the table to the game exactly
      state = S; for (const id in pieces) if (!S.players.some(p => p.id === id && !p.out)) { board.remove(pieces[id].g); delete pieces[id] } for (const p of S.players) if (!p.out) { const o = sync(p, now); o.k.visible = !!p.held; o.k.scale.setScalar(1.1) }
      for (let i = 0; i < N; i++) if (BOARD[i].p) { light(i, S, now); if (plots[i]) develop(i, now) } power(S, now); paint(); settle(S.players, now)
    },
    // the game asks for the camera; a player who has just moved it by hand keeps it until their next turn
    fresh() { hand.took = false; hand.dp = 0 }, plaza(k = W.w > W.h ? 4.7 : 3.8) { if (hand.took) return; focus = { x: 0, z: 0, k, y: .3, p: 1 + .2 * Math.sin(2 * seat.w) ** 2 }; rate = 5 }, follow(id, k = 5) { if (hand.took && id) return; focus = id ? { piece: id, k } : null; rate = id ? 3.8 : 2.6 }, look(i, k = 4.6) { if (i === null || i === undefined) { focus = null; rate = 2.6; return } if (hand.took) return; const p = PLOT[i], [x, z] = spot(i); focus = { x: p ? (x + p[0]) / 2 : x, z: p ? (z + p[1]) / 2 : z, k }; rate = 3 },
    hot(i) { tiles.forEach((t, k) => { t.u.uHot.value = k === i ? 1 : 0 }) },
    portrait(tk, c, size = 200) { // a studio photo of a piece
      const rt = new WebGLRenderTarget(size, size, { samples: 4, colorSpace: NoColorSpace }), s = new Scene(), k = new PerspectiveCamera(24, 1, .1, 20), m = new Mesh(shape(tk), solid({ own: F.COLORS[c], both: true, key: .34 })), old = U.uRight.value.clone(); m.rotation.y = -.4 + SIDE[tk] * .8; s.add(m); k.position.set(0, 1.05, 2.45); k.lookAt(0, .39, 0); k.updateMatrixWorld(); U.uRight.value.set(1, 0, 0); gl.setRenderTarget(rt); gl.setClearColor(0, 0); gl.clear(); gl.render(s, k); const b = new Uint8Array(size * size * 4); gl.readRenderTargetPixels(rt, 0, 0, size, size, b); gl.setRenderTarget(null); gl.setClearColor(NIGHT, 1); U.uRight.value.copy(old); rt.dispose()
      const q = F.canvas(size, size), x = q.getContext('2d'), d = x.createImageData(size, size); for (let y = 0; y < size; y++) for (let a = 0; a < size * 4; a++) d.data[y * size * 4 + a] = b[(size - 1 - y) * size * 4 + a]; for (let i = 3; i < d.data.length; i += 4) { const a = d.data[i]; if (a && a < 255) for (let j = 1; j < 4; j++) d.data[i - j] = Math.min(255, d.data[i - j] * 255 / a) } x.putImageData(d, 0, 0); return F.link(q, .95)
    },
    roll(d, small) { // Two dice drop into the roundabout and roll there. Returns when and how hard they land, for the sound.
      aim(); const px = W.h / (2 * (small || top ? view.s : goal.s)); onTray = (small || top || !focus) && !openView(px); for (const o of [...dice, ...shown]) { o.m.visible = o.s.visible = false; o.going = 0 }
      DIE = onTray || px > 40 ? NEAR : FARDIE; const D = onTray ? shown : dice, r = stock[DIE].shift() || search(DIE, PLAZA), F = r.frames, end = F[F.length - 1], floorY = onTray ? 0 : .034, at = onTray ? 0 : goal.w
      let turn = at + (Math.random() - .5) * .5 - Math.atan2(end[0][2] - end[1][2], end[1][0] - end[0][0]); { const x = end[0][0] + end[1][0], z = end[0][2] + end[1][2]; if (x * Math.sin(at - turn) + z * Math.cos(at - turn) < 0) turn += Math.PI }
      const c = Math.cos(turn), q = Math.sin(turn), yaw = new Quaternion().setFromAxisAngle(Y1, turn) // turned as a whole so that, for whoever is looking, the two end up side by side and on the near side of the star
      const cube = d.map((n, i) => dieFace(n, [0, 1, 2].map(k => k === r.up[i].axis ? r.up[i].sign : 0), Math.floor(Math.random() * 4))), level = end.map((e, i) => new Quaternion().setFromUnitVectors(s1.set(...[0, 1, 2].map(k => k === r.up[i].axis ? r.up[i].sign : 0)).applyQuaternion(q1.set(e[3], e[4], e[5], e[6])).clone(), Y1))
      D.forEach((o, i) => { o.m.visible = o.s.visible = true; o.m.scale.setScalar(DIE) }); const first = r.hits.find(h => h[2] < 2)[0] * 1000
      tw((F.length - 1) / RATE * 1000, t => { const f = t * (F.length - 1), n = Math.min(F.length - 2, Math.floor(f)), u = f - n; D.forEach((o, i) => {
        const a = F[n][i], b = F[n + 1][i], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u, X = x * c + z * q, Z = z * c - x * q, h = Math.max(0, y - DIE / 2), g = Math.min(1, t * 9)
        q1.set(a[3], a[4], a[5], a[6]).slerp(q2.set(b[3], b[4], b[5], b[6]), u); if (t > .86) q1.premultiply(q2.identity().slerp(level[i], (t - .86) / .14)); o.m.position.set(X, floorY + y, Z); o.m.quaternion.copy(yaw).multiply(q1).multiply(cube[i]); if (!o.going) o.m.scale.setScalar(DIE * (.55 + .45 * g))
        o.s.position.set(X, floorY, Z); o.s.scale.setScalar(DIE * (1 + h * .22)); if (!o.going) o.s.material.uniforms.o.value = g * .86 / (1 + h * .9) }) }, ease.lin)
      tw(700, t => { floor.material.uniforms.uHit.value = 1 - t }, ease.lin, first)
      span = small ? 6.2 : 4.6; perch = .5; if (onTray) { lens.visible = true; const u = lens.material.uniforms.o, a = u.value; tw(170, t => { u.value = a + (1 - a) * t }) }
      return r.hits.map(([t, j, k]) => [t, Math.min(1, j / 27), k])
    },
    sum() { if (onTray) v3.set(0, 0, 1.42).project(trayCam); else v3.set(Math.sin(view.w) * 1.2, .05, Math.cos(view.w) * 1.2).project(cam); return [(v3.x + 1) / 2 * W.w, Math.min((1 - v3.y) / 2 * W.h, W.h - rect.b - 74)] }, // where the total goes: just under the dice, and never off the bottom
    rolling: () => dice[0].m.visible || shown[0].m.visible, onTray: () => onTray,
    clearDice(front) { if (lens.visible && !lens.going) { lens.going = 1; const u = lens.material.uniforms.o, a = u.value; tw(240, t => { u.value = a * (1 - t) }).then(() => { lens.going = 0; if (!shown[0].m.visible) lens.visible = false }) } for (const o of front ? shown : [...dice, ...shown]) { if (!o.m.visible || o.going) continue; o.going = 1; const s = o.m.scale.x, k = o.s.material.uniforms.o.value; tw(240, t => { if (!o.going) return; o.m.scale.setScalar(s * (1 - t) + .001); o.s.material.uniforms.o.value = k * (1 - t) }).then(() => { if (o.going) { o.m.visible = o.s.visible = false; o.going = 0 } }) } },
    walk(id, from, n, jump, ms = 128, onStep) { // hop along, or fly for the long trips
      const o = pieces[id]; if (!o) return; const to = ((from + n) % N + N) % N, g = o.g.position, was = o.at, a = o.g.scale.x, y0 = o.busy ? o.y || 0 : 0, run = ++o.mv; o.busy = 1; o.tilt = 0; o.fix = undefined; o.at = -1; arrange(was) // the others spread out again. A move that starts before the last one is over (a slow phone) takes over from it: whatever still runs of the old one sees that `mv` has moved on
      const end = sizeAt(to, on(to).length + 1), land = () => { o.at = to; arrange(to) }, face = (x, z) => { if (Math.abs(x) + Math.abs(z) > .01) o.go = Math.atan2(x, z) } // land: whoever is there makes room, and this one learns which spot is its own
      const done = () => { if (o.mv !== run) return; o.busy = 0; o.y = o.sq = o.tilt = 0; o.go = o.show = undefined; g.x = o.x; g.z = o.z; const p = o.fix; o.fix = undefined; if (p !== undefined && p !== o.at) { const w = o.at; o.at = p; arrange(w); arrange(p) } }
      if (jump || Math.abs(n) > 12) { land(); const u = g.x, v = g.z, L = Math.hypot(o.x - u, o.z - v); face(o.x - u, o.z - v); return tw(Math.min(1500, 700 + L * 60), t => { if (o.mv !== run) return; g.x = u + (o.x - u) * t; g.z = v + (o.z - v) * t; o.y = Math.sin(Math.PI * t) * (1.6 + L * .12); o.tilt = Math.sin(Math.PI * 2 * t) * .25; o.show = a + (end - a) * t }, ease.io).then(() => { if (o.mv === run) burst(o.x, .2, o.z, 14, [[1, .8, .5], [1, .5, .75], [.6, .9, 1]], 2, 2.4, .7); done() }) }
      const S = Math.sign(n), M = Math.abs(n), at = j => (((from + j * S) % N) + N) % N, over = j => j > 0 && j < M && on(at(j)).length ? .60 : 0; let k = 0 // over the heads of anybody standing in the way
      const hop = () => { if (o.mv !== run) return; if (k >= M) return done(); if (k === M - 1) land(); const u = g.x, v = g.z, [x, z] = k === M - 1 ? [o.x, o.z] : stand(at(k + 1)), h0 = k ? over(k) : y0, h1 = over(k + 1), j = k++; face(x - u, z - v); onStep && onStep(k); return tw(ms, t => { if (o.mv !== run) return; g.x = u + (x - u) * t; g.z = v + (z - v) * t; o.y = h0 + (h1 - h0) * t + Math.sin(Math.PI * t) * .40; o.sq = t < .16 && !h0 ? 1 - t / .16 : t > .86 && !h1 ? (t - .86) / .14 : 0; o.show = a + (end - a) * (j + t) / M }, ease.lin).then(hop) }; return hop()
    },
    held(id) { const o = pieces[id]; if (!o) return; const k = o.k; k.visible = true; tw(420, t => { k.position.y = (1 - t) * 2.4; k.scale.setScalar(1.1) }, ease.back) },
    turn(S) { state = S },
    news(S, e) { // something in the news: show where
      state = S; paint(); power(S); const g = e.g === undefined ? [] : Object.keys(plots).filter(k => BOARD[k].k === 'lot' && BOARD[k].g === e.g).map(Number); for (const i of g) { if (e.k === 'storm') develop(i); if (e.k === 'party') burst(PLOT[i][0], .5, PLOT[i][1], 16, [[.95, .72, .36], [.9, .88, .92], [.9, .5, .45]], 2.2, 4.2) } },
    mark(i, S) { state = S; light(i, S); paint(); for (const j of family(i)) if (plots[j]) develop(j) },
    sold(i, S) { state = S; light(i, S); paint(); const p = plots[i], [x, z] = p ? PLOT[i] : spot(i), o = S.players.find(q => q.id === (S.lots[i] || {}).o); if (p) { for (const j of family(i)) if (plots[j]) develop(j); const u = p.u; tw(500, t => { u.uPop.value = (1 - t) * .5 }) } if (o) burst(x, .4, z, 22, [rgb(F.COLORS[o.c]), [.9, .88, .92], [.9, .72, .45]], 2.4, 4) },
    raise(i, S, up) { state = S; const p = plots[i]; if (!p || BOARD[i].k !== 'lot') return; light(i, S); paint(); develop(i); if (up) { const u = p.u, o = S.players.find(q => q.id === S.lots[i].o); tw(620, t => { u.uPop.value = (1 - t) * .45 }); burst(PLOT[i][0], .5, PLOT[i][1], 20, [rgb(F.COLORS[o.c]), [.9, .76, .5], [.9, .88, .92]], 2.2, 4.4) } },
    pay(a, b, n) { const P = q => { const o = q && pieces[q]; return o ? new Vector3(o.g.position.x, .6, o.g.position.z) : new Vector3(0, 3.4, 0) }, A = P(a), B = P(b), k = Math.min(9, 3 + Math.floor(n / 900)); for (let i = 0; i < k && flying.length < 24; i++) flying.push({ a: A.clone().add(v3.set((Math.random() - .5) * .3, 0, (Math.random() - .5) * .3)), b: B.clone(), t: -i * .055, l: .62, h: 1.5 + A.distanceTo(B) * .16 }) },
    party(id, S, bang) { // the winner on top of the tallest tower, with fireworks behind
      state = S; const p = S.players.find(q => q.id === id), o = p && sync(p); if (!o) return; const top3 = () => { o.mv++; o.busy = 1; o.g.position.set(...PEAK); o.y = .02; o.show = 1.5 }; top3(); o.k.visible = false; lens.visible = false; [...dice, ...shown].forEach(d => { d.m.visible = d.s.visible = false })
      const mine = rgb(F.COLORS[p.c]).map(v => Math.min(1, v * 1.08)), C = [mine, [1, .80, .50], [.98, .93, .86], mine, [.95, .60, .52], [.62, .76, .98]], me = ++party; let n = 0, lastX = .5
      const go = () => {
        if (mode !== 'over' || dead || me !== party) return; if (document.visibilityState !== 'visible') return void setTimeout(go, 800); top3()
        const tall = W.h > W.w, w0 = tall ? 0 : rect.l, w1 = W.w - (tall ? 0 : rect.r), h1 = W.h - rect.b; let x = .14 + Math.random() * .72; if (Math.abs(x - lastX) < .22) x = (x + .42) % .72 + .14; lastX = x
        const px = w0 + x * (w1 - w0), py = h1 * (.10 + Math.random() * .40), D = cam.position.distanceTo(s1.set(...PEAK)) + 2.2 + Math.random() * 2.6, P = new Vector3(px / W.w * 2 - 1, 1 - py / W.h * 2, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(D).add(cam.position)
        const i = Math.floor(Math.random() * C.length), kind = n % 5 === 4 ? 1 : n % 3 === 2 ? 2 : 0; shell(P.toArray(), (.80 + Math.random() * .55) * D / 9, C[n < 2 ? 0 : i], C[(i + 2) % C.length], kind, bang)
        n++; setTimeout(go, n < 4 ? 260 : n < 22 ? 480 + Math.random() * 520 : 1500 + Math.random() * 1600) // a salvo, a good show, then one now and again
      }; setTimeout(go, 350)
    },
    unparty() { for (const id in pieces) { const o = pieces[id]; if (o.show > 1.4) { o.busy = 0; o.show = undefined; o.y = 0 } } settle(undefined, true) },
    screen(x, y, z) { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * W.w, (1 - v3.y) / 2 * W.h] }, at(id) { const o = pieces[id]; return o ? api.screen(o.g.position.x, .9 + (o.y || 0), o.g.position.z) : null },
    pause(v) { W.off = v }, stop() { dead = true; gl.dispose() }, burst
  }
  W.dpr = Math.min(2, window.devicePixelRatio || 1); for (const k in plots) setPlot(k, -1)
  faces()
  cv.addEventListener('webglcontextlost', e => e.preventDefault()); resize(); if (!window.CL_STILL) requestAnimationFrame(frame); setInterval(tune, 3000)
  return api
}
