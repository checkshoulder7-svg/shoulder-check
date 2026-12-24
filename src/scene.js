/* The road ahead, seen from behind your car. The sky, land and road are painted once; the lane lines, power poles and roadside things move toward you.
   sky = colours from the top down. land = from the horizon to your feet. Every region of the trip has its own evening. */
const THEMES = {
  canola: { sky: ['#1c2748', '#46487a', '#a0617a', '#e58a66', '#fbc98d'], sun: .78, glow: '#ffcf8f', cloud: ['#7d5a7e', '#ffb887'], far: '#7c4c63', land: ['#8a5166', '#5f4160', '#2f2c4d'], row: ['#ffb27d', '#e88f7a'], tar: ['#7a566c', '#473c5a', '#1f2340'], shade: '#33284a', elev: 1, poles: 1, geese: 1, props: ['tree', 'bale', 'barn', '', 'tree', 'silo'] },
  wheat: { sky: ['#22305c', '#5b5a8c', '#b9766f', '#f0a05f', '#ffd98c'], sun: .22, glow: '#ffd98a', cloud: ['#8d6580', '#ffc98d'], far: '#8a5a52', land: ['#b9764f', '#7a4f4f', '#38304b'], row: ['#ffd08a', '#f0a76a'], tar: ['#86615f', '#4d4056', '#202440'], shade: '#3d2c42', elev: 1, poles: 1, geese: 1, props: ['bale', 'elev', 'bale', 'silo', 'tree', 'turbine'] },
  lake: { sky: ['#15254d', '#34518c', '#7d7fb8', '#e0a0a8', '#ffd0a8'], sun: .2, glow: '#ffd9b0', cloud: ['#5d6aa5', '#ffc9b0'], far: '#48588a', land: ['#5d5a86', '#3f4570', '#242c52'], tar: ['#6a6890', '#444a72', '#1f2745'], shade: '#1f3352', water: ['#e7b2a6', '#7f8abf', '#33508a', '#17264d'], props: ['spruce', 'cabin', 'spruce', 'spruce', 'tree'] },
  park: { sky: ['#152a44', '#2b5a68', '#6f9586', '#d9c08c', '#ffe2ad'], sun: .74, glow: '#ffe6b0', cloud: ['#5f8a86', '#f3dcae'], far: '#4c7a72', land: ['#4f7a5c', '#335a52', '#1f3547'], tar: ['#5f7a72', '#3d5060', '#1c2742'], shade: '#1c3b40', hills: 1, props: ['spruce', 'spruce', 'bison', 'spruce', 'spruce', 'cabin'] },
  dusk: { sky: ['#17143a', '#46285f', '#93355f', '#e0604e', '#ff9d5c'], sun: .5, glow: '#ff9d5c', cloud: ['#5a2f62', '#ff8a5e'], far: '#5a2a4c', land: ['#6f3550', '#4a2a4d', '#251f40'], row: ['#ff8a5e', '#d95f5e'], tar: ['#6a3c56', '#40304f', '#1b1d3a'], shade: '#2a1c3c', elev: 1, poles: 1, geese: 1, props: ['tree', '', 'silo', 'tree', 'bale'] },
  winter: { sky: ['#141f45', '#31487f', '#7787bd', '#c9b3cf', '#ffd9c4'], sun: .72, glow: '#ffe6d6', cloud: ['#7f8fc4', '#ffe0d2'], far: '#7488b8', land: ['#b9c6e6', '#7f92c2', '#33447a'], tar: ['#8b97bd', '#56628f', '#232d55'], shade: '#8ea2d0', poles: 1, snow: 54, belt: 1, props: ['spruceS', 'spruceS', 'barn', 'spruceS', ''] },
  north: { sky: ['#070d22', '#0e1c40', '#17335c', '#27557a', '#3f7d8c'], glow: '#59e0b0', far: '#16294b', land: ['#46618f', '#2c4273', '#18244a'], tar: ['#4a5f8a', '#2e3f69', '#161f40'], shade: '#2a4070', stars: 1, aurora: 1, snow: 22, belt: 1, props: ['spruceS', '', 'spruceS', 'bear', 'spruceS', 'spruceS'] },
};
const NIGHT = '#141a30'; /* the page colour every picture fades into */
const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const P2 = {}; const path = d => P2[d] || (P2[d] = new Path2D(d));
/* props get the same light as the vehicles. When dim is set they sink into the evening: far things fade into the haze, near things keep some colour. */
let dim = null; const CG = {}; const cfill = (c, f) => { if (typeof f !== 'string' || !/^#[0-9a-f]{3,6}$/i.test(f)) return f; if (!CG[f]) { const g = c.createLinearGradient(0, -78, 0, 0), l = lum(f); g.addColorStop(0, l > .93 ? '#ffffff' : lite(f, .26)); g.addColorStop(.5, f); g.addColorStop(1, l > .93 ? mix(f, '#a9c3dc', .5) : deep(f, .26)); CG[f] = g; } return CG[f]; };
const sink = f => dim.c[f] || (dim.c[f] = mix(f, dim.to, dim.k));
const sh = (c, d, fill, lw = 2.5, stroke = INK) => { const p = path(d); if (dim) { if (fill) { c.fillStyle = sink(fill); c.fill(p); } else { c.lineWidth = lw * .8; c.strokeStyle = sink(stroke); c.lineJoin = c.lineCap = 'round'; c.stroke(p); } return; } if (fill) { c.fillStyle = lw ? cfill(c, fill) : fill; c.fill(p); } if (lw) { c.lineWidth = stroke === INK ? lw * .6 : lw; c.strokeStyle = stroke; c.lineJoin = c.lineCap = 'round'; c.stroke(p); } };
/* props are drawn with their base at 0,0 */
const PROP = {
  elev(c) { sh(c, 'M-20 0V-62L-12 -78H12L20 -62V0Z', '#e9573f'); sh(c, 'M-20 -62H20', null, 2); sh(c, 'M-9 -78V-90H9V-78Z', '#c8432f'); sh(c, 'M20 0V-26L42 -20V0Z', '#c8432f'); sh(c, 'M-12 -54H12V-42H-12Z', '#fff6dc', 2); sh(c, 'M-6 0V-16H6V0Z', '#7a2c20', 2); },
  barn(c) { sh(c, 'M-26 0V-24L-18 -38 0 -46 18 -38 26 -24V0Z', '#d8433a'); sh(c, 'M-30 -23L-19 -40 0 -49 19 -40 30 -23', null, 8, INK); sh(c, 'M-30 -23L-19 -40 0 -49 19 -40 30 -23', null, 3.6, '#fff'); sh(c, 'M-10 0V-20H10V0M-10 0L10 -20M10 0L-10 -20', '#b5322c', 2, '#fff'); },
  silo(c) { sh(c, 'M-22 0V-44Q-22 -58 -10 -58T2 -44V0Z', '#dfe7ef'); sh(c, 'M4 0V-34Q4 -46 15 -46T26 -34V0Z', '#c4ced8'); sh(c, 'M-22 -30H2M-22 -15H2M4 -22H26', null, 1.5); },
  bale(c) { sh(c, 'M-7 -28H12C19 -28 23 -21 23 -14S19 0 12 0H-7Z', '#d99f35'); sh(c, 'M9 -27.500C15 -25 17 -20 17 -14S15 -3 9 -.500', null, 2); sh(c, 'M-18 -14C-18 -22 -13 -28 -7 -28S4 -22 4 -14 -1 0 -7 0 -18 -6 -18 -14Z', '#f3cd68'); sh(c, 'M-7 -21C-11 -21 -13 -18 -13 -14S-10 -7 -7 -7 -2 -10 -2 -14 -5 -17 -7 -17', null, 2); },
  tree(c) { sh(c, 'M-3 0V-20H3V0Z', '#8a6038', 2); sh(c, 'M0 -54Q17 -54 18 -38Q24 -20 8 -15Q-2 -12 -10 -16Q-24 -21 -17 -38Q-15 -54 0 -54Z', '#4fa63a'); sh(c, 'M-9 -38Q-6 -47 3 -47', null, 3, '#8ed36b'); },
  spruce(c) { sh(c, 'M-3 0V-10H3V0Z', '#6e4b2c', 2); sh(c, 'M0 -66L9 -48H5L14 -30H9L19 -9H-19L-9 -30H-14L-5 -48H-9Z', '#2f7d4c'); sh(c, 'M-2 -52L-6 -44M-3 -36L-9 -26', null, 2.5, '#5aa873'); },
  spruceS(c) { sh(c, 'M-3 0V-10H3V0Z', '#5d4227', 2); sh(c, 'M0 -66L9 -48H5L14 -30H9L19 -9H-19L-9 -30H-14L-5 -48H-9Z', '#2c6b58'); sh(c, 'M0 -66L7 -52Q0 -47 -7 -52ZM-13 -31Q0 -40 13 -31Q4 -24 -2 -29T-13 -31ZM-18 -10Q0 -20 18 -10Q8 -4 0 -9T-18 -10Z', '#fff', 0); },
  turbine(c, t, i) { sh(c, 'M-2.500 0L-1.500 -74H1.500L2.500 0Z', '#fff', 2); c.save(); c.translate(0, -74); c.rotate(t * 1.4 + i); for (let k = 0; k < 3; k++) { c.rotate(Math.PI * 2 / 3); sh(c, 'M0 0Q5 -14 0 -34Q-3 -14 0 0Z', '#fff', 2); } c.restore(); },
  sail(c, t, i) { c.save(); c.translate(0, Math.sin(t * 1.6 + i) * 1.5 - 4); sh(c, 'M0 -4V-40', null, 2.5); sh(c, 'M2 -39L20 -8H2Z', '#fff', 2); sh(c, 'M-2 -34L-14 -8H-2Z', '#ff7a1f', 2); sh(c, 'M-20 -5H22L15 4H-14Z', '#ea3a3f', 2.5); c.restore(); },
  cabin(c) { sh(c, 'M-20 0V-20H20V0Z', '#b9803f'); sh(c, 'M-27 -18L0 -40 27 -18Z', '#4b8f5c'); sh(c, 'M8 -34V-44H15V-28', '#8f9bab', 2); sh(c, 'M-5 0V-13H5V0Z', '#6a4632', 2); sh(c, 'M-15 -14H-9V-8H-15ZM10 -14H16V-8H10Z', '#ffe9a0', 1.8); },
  bison(c) { sh(c, 'M-24 0V-14Q-26 -26 -12 -26Q0 -40 14 -32Q26 -30 26 -18Q28 -8 20 -6L17 -8V0H11V-8H-12V0H-17V-8L-19 0Z', '#6a4632'); sh(c, 'M4 -36Q-2 -20 6 -8Q18 -4 24 -9Q28 -20 24 -28Q14 -38 4 -36Z', '#4a2f20', 2); sh(c, 'M18 -30Q18 -37 24 -37Q22 -32 25 -28Z', '#fff6dc', 1.5); },
  bear(c) { sh(c, 'M-26 0V-16Q-24 -30 -6 -28Q6 -30 14 -26Q18 -34 26 -29L36 -20Q35 -15 27 -15L18 -10V0H11V-9H-10V0H-17V-8L-19 0Z', '#fffdf5'); sh(c, 'M35 -21L33 -19', null, 4); sh(c, 'M26 -23L26 -22.500', null, 3); },
};
/* What holds each prop to the ground: its outline, for the shadow it throws; its height; and where its base starts and ends, for the grass around it. */
const ROOTED = {
  tree: ['M-3 0V-15Q-24 -20 -17 -38Q-15 -54 0 -54Q17 -54 18 -38Q24 -20 8 -15L3 -14V0Z', 54, -9, 9], bale: ['M-13 0H17Q23 -4 23 -14Q23 -28 12 -28H-7Q-18 -28 -18 -14Q-18 -4 -13 0Z', 28, -17, 21],
  barn: ['M-26 0V-24L-18 -38 0 -48 18 -38 26 -24V0Z', 48, -30, 30], silo: ['M-22 0V-44Q-22 -58 -10 -58T2 -44V-40Q6 -46 15 -46T26 -34V0Z', 58, -26, 30], elev: ['M-20 0V-62L-9 -78V-90H9V-78L20 -62V-26L42 -20V0Z', 90, -24, 46],
  spruce: ['M-3 0V-9H-19L-9 -30H-14L-5 -48H-9L0 -66 9 -48H5L14 -30H9L19 -9H3V0Z', 66, -9, 9], spruceS: ['M-3 0V-9H-19L-9 -30H-14L-5 -48H-9L0 -66 9 -48H5L14 -30H9L19 -9H3V0Z', 66, -13, 13],
  turbine: ['M-2.500 0L-1.500 -74H1.500L2.500 0Z', 74, -7, 7], cabin: ['M-20 0V-18H-27L0 -40 27 -18H20V0Z', 40, -24, 24], bison: ['M-19 0L-24 -8V-14Q-26 -26 -12 -26Q0 -40 14 -32Q26 -30 26 -18Q28 -8 20 -6L17 0H11V-7H-12V0Z', 38, -22, 21],
  bear: ['M-19 0L-26 -8V-16Q-24 -30 -6 -28Q6 -30 14 -26Q18 -34 26 -29L36 -20Q35 -15 27 -15L18 0H11V-9H-10V0Z', 32, -21, 21], pole: ['M-.500 0V-56H.500V0Z', 56, -4, 4],
};
/* grass around a base from a to b, uneven like real grass; in winter it's drifted snow */
const TURF = {}; const turf = (a, b, snow, seed) => { const k = a + '_' + b + snow + seed; if (TURF[k]) return TURF[k]; let d = `M${a - 5} 1.200`; if (snow) d += `C${a - 1} .600 ${a + 1} -3.400 ${a + (b - a) * .35} -3.200S${b - 1} -2.400 ${b + 6} 1.200`; else for (let x = a - 4, i = 0; x < b + 4; i++) { const w = 1.3 + hash(i, seed + 80) * 1.5, u = Math.min(1, (x - a + 5) / 6, (b + 5 - x) / 6), h = (1.6 + hash(i, seed + 81) * 4.2) * u, l = (hash(i, seed + 82) - .5) * 2.4; d += `L${(x + w * .5 + l).toFixed(1)} ${(-h).toFixed(1)}L${(x + w).toFixed(1)} ${(-h * .22).toFixed(1)}`; x += w; } return TURF[k] = new Path2D(d + `L${b + 5} 1.200Q${(a + b) / 2} 3.400 ${a - 5} 1.200Z`); };
const SHG = {}; const fall = (c, col, h) => { const k = col + h; if (!SHG[k]) { const g = c.createLinearGradient(0, 0, 0, -h); g.addColorStop(0, col + 'd8'); g.addColorStop(.6, col + '9c'); g.addColorStop(1, col + '18'); SHG[k] = g; } return SHG[k]; };
const POOLG = {}; const pool = (c, col) => { if (!POOLG[col]) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, col + 'd0'); g.addColorStop(.55, col + '80'); g.addColorStop(1, col + '00'); POOLG[col] = g; } return POOLG[col]; };
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const tuft = k => `<svg class="tuft" viewBox="0 0 60 20" preserveAspectRatio="none" aria-hidden="true"><path d="${THEMES[k].snow ? 'M0 20Q9 5 30 4T60 20Z' : 'M0 20Q3 12 6 9Q9 11 11 12Q13 5 17 2Q19 8 22 10Q25 4 30 0Q33 6 35 10Q39 5 43 3Q44 9 48 12Q51 9 54 9Q57 13 60 20Z'}" fill="${THEMES[k].shade}"/></svg>`;
const stops = (g, l, a = 0, b = 1) => { l.forEach((x, i) => g.addColorStop(a + (b - a) * i / (l.length - 1), x)); return g; };
/* a bird from far away, wings at angle f */
const bird = (c, x, y, s, f) => { c.beginPath(); c.moveTo(x - 6 * s, y - 2.4 * s + f); c.quadraticCurveTo(x - 2.4 * s, y - 3 * s, x, y); c.quadraticCurveTo(x + 2.4 * s, y - 3 * s, x + 6 * s, y - 2.4 * s + f); c.stroke(); };
/* long evening clouds, lit from below */
const bars = (c, w, H, K, th, dx = 0) => { for (let i = 0; i < 7; i++) { const L = (70 + hash(i, 5) * 90) * K, x = hash(i, 6) * w + dx, y = H * (.42 + hash(i, 7) * .48), t = (4 + hash(i, 8) * 4) * K, g = c.createLinearGradient(0, y - t, 0, y + t * .4); g.addColorStop(0, th.cloud[0]); g.addColorStop(1, th.cloud[1]); c.globalAlpha = .28 + hash(i, 9) * .26; c.fillStyle = g; c.beginPath(); c.moveTo(x - L, y); c.bezierCurveTo(x - L * .66, y - t * .9, x - L * .22, y - t * 1.15, x, y - t * .75); c.bezierCurveTo(x + L * .3, y - t * .4, x + L * .66, y - t * 1.1, x + L, y); c.bezierCurveTo(x + L * .5, y + t * .42, x - L * .5, y + t * .42, x - L, y); c.fill(); } c.globalAlpha = 1; };
class Scene {
  /* hz = how far down the horizon sits, vx = where the road meets it, side = a parked car seen from the side (the garage) */
  constructor(host, o = {}) {
    this.host = host; this.cv = document.createElement('canvas'); this.cv.className = 'sc-cv'; this.cv.setAttribute('aria-hidden', 'true'); host.prepend(this.cv); this.c = this.cv.getContext('2d'); this.bg = document.createElement('canvas');
    this.o = { hz: .5, vx: .5, slope: .62, ...o }; this.th = THEMES[o.theme || 'canola']; this.x = o.x || Math.random() * 4000; this.v = 0; this.want = o.speed || 0; this.t = Math.random() * 50; this.tilt = 0; this.puffs = []; this.lines = 0; this.hop = 0; this.red = 0;
    Scene.all.add(this); Scene.loop();
  }
  theme(k) { this.th = THEMES[k] || THEMES.canola; this.w = 0; }
  rig(el) { this.r = el; this.spins = el ? [...el.querySelectorAll('.spin')] : []; this.w = 0; }
  size() {
    const b = this.host.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(b.width), h = Math.round(b.height); if (w === this.w && h === this.h && d === this.d || !w || !h) return;
    this.w = w; this.h = h; this.d = d; for (const cv of [this.cv, this.bg]) { cv.width = w * d; cv.height = h * d; } const o = this.o; this.H = h * o.hz; this.cx = w * o.vx; this.F = h - this.H; this.R = this.F * Math.max(o.slope, w > 560 ? .9 : 0); this.paint();
    /* the car sits in the middle of the right-hand lane, wherever its wheels touch the road */
    if (this.r && !o.side) { const y = h - (parseFloat(getComputedStyle(this.r).bottom) || 0) - 4, z = this.F / Math.max(20, y - this.H); this.rx = this.cx + this.R / z * .5; this.ry = y; this.r.style.left = (this.rx - this.r.offsetWidth / 2).toFixed(1) + 'px'; if (o.placed) o.placed(this.r); }
  }
  /* a point on the ground: X is across (1 = the edge of the road), z is how far away (1 = the bottom of the picture) */
  at(X, z) { return [this.cx + X * this.R / z, this.H + this.F / z]; }
  /* what the evening does to things z away: they sink into the haze with distance, never all at once */
  tone(z) {
    const th = this.th, q = Math.round(Math.log2(Math.max(.1, z)) * 20), T = th.tones || (th.tones = {}); if (T[q]) return T[q];
    const d = 2 ** (q / 20), haze = mix(th.far, th.sky[4], .12), to = mix(th.shade, haze, ease((d - 1) / 7)), L = th.land, u = Math.min(1, 1 / d), land = u < .13 ? mix(L[0], L[1], u / .13) : u < .48 ? mix(L[1], L[2], (u - .13) / .35) : mix(L[2], NIGHT, (u - .48) / .52);
    return T[q] = { to, k: Math.min(.93, .62 + Math.max(0, d - .6) * .045), c: {}, land, turf: th.snow ? mix(land, '#ffffff', .07 + .1 * (1 - u)) : mix(land, th.shade, .5), dark: mix(mix(L[2], '#0d1226', th.snow ? .25 : .7), land, th.snow ? .25 : .06), pole: mix('#141a30', mix(th.far, '#141a30', .5), ease((d - 2) / 7)) };
  }
  /* how far away things start to show. They fade in over the last stretch. */
  near(z) { return ease((21 - z) / 7); }
  /* the shadow falls away from the low sun, toward you, and lies flat on the ground */
  shade(k, X, z, flip) {
    const { c } = this, [d, h, a, b] = ROOTED[k], th = this.th, [x, y] = this.at(X, z), s = this.R / z * .034, col = this.tone(z).dark, up = this.near(z);
    if (th.sun) { const g = Math.max(-1.3, Math.min(1.3, (this.w * th.sun - this.cx) / this.R)), len = h * .024, z2 = z * z / (z + len), [x2, y2] = this.at(X - g * (z - z2), z2); c.save(); c.globalAlpha = up * .8; c.transform(flip ? -s : s, 0, (x - x2) / h, (y - y2) / h, x, y); c.fillStyle = fall(c, col, h); c.fill(path(d)); c.restore(); }
    c.save(); c.globalAlpha = up * (th.snow ? .5 : .9); c.translate(x + (flip ? -1 : 1) * (a + b) / 2 * s, y + s * .6); c.scale((b - a) * .68 * s, Math.min((b - a) * .16, 5) * s); c.fillStyle = pool(c, col); c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore();
  }
  grass(k, X, z, flip, seed) { const { c } = this, [, , a, b] = ROOTED[k], [x, y] = this.at(X, z), s = this.R / z * .034; c.save(); c.globalAlpha = this.near(z); c.translate(x, y); c.scale(flip ? -s : s, s); c.fillStyle = this.tone(z).turf; c.fill(turf(a, b, this.th.snow ? 1 : 0, seed)); c.restore(); }
  boost(k = 1) { this.v += 260 * k; this.lines = 1; this.hop = 1; for (let i = 0; i < 8; i++) this.puff(1); }
  brake() { this.v *= .15; this.red = 1; this.tilt = 3; for (let i = 0; i < 6; i++) this.puff(2); }
  puff(k) { const s = Math.random() < .5 ? -1 : 1; this.puffs.push({ x: (this.rx || this.cx) + s * (24 + Math.random() * 12), y: (this.ry || this.h) - 2, vx: s * (10 + Math.random() * 46), vy: -8 - Math.random() * 22, r: 3 + Math.random() * 6, a: 1, k }); }
  destroy() { Scene.all.delete(this); this.cv.remove(); }
  step(dt) {
    const slow = calm() ? .25 : 1; this.t += dt * slow; this.v += (this.want - this.v) * Math.min(1, dt * 2.2); this.x += this.v * dt * slow; this.lines = Math.max(0, this.lines - dt * 1.3); this.tilt += (0 - this.tilt) * Math.min(1, dt * 4); this.hop = Math.max(0, this.hop - dt * 1.9); this.red = Math.max(0, this.red - dt * .9);
    this.puffs = this.puffs.filter(p => (p.a -= dt * 1.5) > 0); this.puffs.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 20; });
    if (this.r) { const j = this.v > 20 ? Math.sin(this.t * 17) * .6 + Math.sin(this.t * 29) * .4 : Math.sin(this.t * 24) * .3, up = Math.sin(this.hop * Math.PI); this.r.style.transform = this.o.side ? `translate3d(0,${(-up * 9 + j * slow).toFixed(2)}px,0)` : `translate3d(0,${(-up * 13 + j * slow).toFixed(2)}px,0) scale(${(1 - up * .07).toFixed(3)}) rotate(${(Math.sin(this.t * 34) * this.tilt * .5).toFixed(2)}deg)`; if ((this.red > 0) !== this.lit) { this.lit = this.red > 0; this.r.classList.toggle('stop', this.lit); } if (this.spins.length && this.v > .5) { const a = `rotate(${(this.x * 3.4 % 360).toFixed(1)}deg)`; this.spins.forEach(s => s.style.transform = a); } }
  }
  /* everything that doesn't move */
  paint() {
    const { w, h, d, th, H, F, cx, R, o } = this, c = this.bg.getContext('2d'), K = Math.min(w / 390, 1.5), S = Math.min(1.1, Math.max(.55, F / 170)) * K; c.setTransform(d, 0, 0, d, 0, 0); let g;
    c.fillStyle = stops(c.createLinearGradient(0, 0, 0, H), th.sky); c.fillRect(0, 0, w, H + 2);
    if (th.stars) { c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { c.globalAlpha = .2 + hash(i, 4) * .6; c.beginPath(); c.arc(hash(i, 1) * w, hash(i, 2) * H * .86, .5 + hash(i, 3) * .8, 0, 7); c.fill(); } c.globalAlpha = 1; }
    if (th.sun) { const x = w * th.sun, r = 25 * K; c.save(); c.beginPath(); c.rect(0, 0, w, H + 1); c.clip(); c.translate(x, H - 3); c.save(); c.scale(1.5, 1); g = c.createRadialGradient(0, 0, 0, 0, 0, 150 * K); g.addColorStop(0, '#ffe9bdf0'); g.addColorStop(.28, th.glow + '8c'); g.addColorStop(1, th.glow + '00'); c.fillStyle = g; c.fillRect(-w, -h, w * 2, h * 2); c.restore(); c.fillStyle = '#ffefcf'; c.beginPath(); c.arc(0, -r * .18, r, 0, 7); c.fill(); c.restore(); }
    if (th.cloud) bars(c, w, H, K, th);
    /* the far edge of the land */
    const haze = th.sky[4]; if (th.hills) [[.75, 46, 1, 3], [.45, 30, 2, 5], [.12, 17, 3, 8]].forEach(([k, a, s, n]) => { c.fillStyle = mix(th.far, haze, k); c.beginPath(); c.moveTo(0, H + 2); for (let x = 0; x <= w + 6; x += 6) { const u = x / w * n + s * 2; c.lineTo(x, H - (Math.sin(u) * .4 + Math.sin(u * 2.3 + s) * .2 + .62) * a * S); } c.lineTo(w + 6, H + 2); c.fill(); });
    c.fillStyle = th.far; c.beginPath(); c.moveTo(0, H + 3); for (let x = 0, i = 0; x < w + 8; i++) { const q = (3 + hash(i, 12) * 6) * K, up = (th.belt || th.hills ? 5 + hash(i, 13) * 9 : 2.5 + hash(i, 13) * 5) * S; if (th.belt || th.hills) { c.lineTo(x + q * .5, H - up); c.lineTo(x + q, H - 1.5); } else c.quadraticCurveTo(x + q / 2, H - up * 1.5, x + q, H - 1.5); x += q; } c.lineTo(w + 8, H + 3); c.fill();
    if (th.elev) { const e = (x, s) => { c.save(); c.translate(x, H + 2); c.scale(s, s); c.fillStyle = mix(th.far, '#1a1438', .62); c.fill(path('M-13 0V-44L-8 -56H8L13 -44V0ZM-6 -55V-65H6V-55ZM13 0V-17L30 -13V0ZM-30 0V-9H-13V0Z')); c.globalAlpha = .5; c.fillStyle = mix(haze, '#e0604e', .5); c.fill(path(th.sun > .3 ? 'M8 -56L13 -44V0H9V-44L5 -56Z' : 'M-8 -56L-13 -44V0H-9V-44L-5 -56Z')); c.globalAlpha = 1; c.fillStyle = '#ffd58f'; c.fillRect(-3, -38, 5, 6); c.restore(); }; const side = th.sun > .3 ? .2 : .8; e(w * side, S * .95); e(w * side + 30 * S, S * .7); }
    /* land */
    g = c.createLinearGradient(0, H, 0, h); g.addColorStop(0, th.land[0]); g.addColorStop(.13, th.land[1]); g.addColorStop(.48, th.land[2]); g.addColorStop(1, NIGHT); c.fillStyle = g; c.fillRect(0, H, w, F + 1);
    if (o.side) { g = c.createLinearGradient(0, h * .74, 0, h); g.addColorStop(0, th.tar[1]); g.addColorStop(.5, th.tar[2]); g.addColorStop(1, NIGHT); c.fillStyle = g; c.fillRect(0, h * .74, w, h * .26 + 1); c.globalAlpha = .55; c.fillStyle = CREAM; c.fillRect(0, h * .77, w, 2); c.globalAlpha = 1; return; }
    if (th.row) for (let i = -26; i < 27; i++) { if (Math.abs(i) < 1) continue; const a = (i + (i > 0 ? .3 : -.3)) * .42, b = a + .2; c.globalAlpha = i > 0 ? .15 : .11; c.fillStyle = th.row[i > 0 ? 0 : 1]; c.beginPath(); c.moveTo(cx, H); c.lineTo(cx + (a + Math.sign(i) * .8) * R, h); c.lineTo(cx + (b + Math.sign(i) * .8) * R, h); c.fill(); } c.globalAlpha = 1;
    if (th.water) { c.fillStyle = stops(c.createLinearGradient(0, H, 0, h), th.water, 0, .8); c.beginPath(); c.moveTo(0, H); c.lineTo(cx - 6, H); c.quadraticCurveTo(cx - R * .5, H + F * .4, cx - R * 1.65, h); c.lineTo(0, h); c.fill(); const sx = w * th.sun; g = c.createLinearGradient(0, H, 0, H + F * .6); g.addColorStop(0, '#ffefcfb0'); g.addColorStop(1, '#ffefcf00'); c.fillStyle = g; for (let i = 0; i < 11; i++) { const y = H + 3 + i * i * .55 * S, q = (24 - i * 1.6 + hash(i, 61) * 10) * K; c.fillRect(sx - q / 2 + (hash(i, 62) - .5) * 9, y, q, 1.6); } }
    /* road */
    const tri = (a, b, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(cx + a * 2, H); c.lineTo(cx + b * 2, H); c.lineTo(cx + b * R, h); c.lineTo(cx + a * R, h); c.fill(); }; tri(-1.13, 1.13, mix(th.tar[1], NIGHT, .45)); tri(-1, 1, stops(c.createLinearGradient(0, H, 0, h), th.tar)); c.globalAlpha = .7; tri(-.955, -.925, CREAM); tri(.925, .955, CREAM); c.globalAlpha = 1;
  }
  draw() {
    this.size(); const { c, w, h, d, th, t, H, F, cx, R, o } = this; if (!w || !h) return; const K = Math.min(w / 390, 1.5); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.bg, 0, 0); c.setTransform(d, 0, 0, d, 0, 0); let g;
    if (th.aurora) for (let b = 0; b < 3; b++) for (let x = 0; x < w; x += 4) { const y = H * (.42 + b * .13) + Math.sin(x * .012 + t * .4 + b * 2) * 15 * K + Math.sin(x * .03 - t * .3) * 6 * K, L = (58 + Math.sin(x * .02 + t * .7 + b) * 24) * K; g = c.createLinearGradient(0, y - L, 0, y + 10); g.addColorStop(0, '#59e0b000'); g.addColorStop(.78, ['#59e0b070', '#5ad8ff45', '#a78bff42'][b]); g.addColorStop(1, '#59e0b000'); c.fillStyle = g; c.fillRect(x, y - L, 4, L + 10); }
    if (th.geese && !o.side && !o.calm) { const gx = w + 60 - ((t * 9 + 120) % (w + 220)), y0 = H * (o.gy || .5); c.strokeStyle = '#141a30'; c.lineCap = 'round'; c.lineWidth = 1.7 * K; for (let i = 0; i < 9; i++) { const s = i - 3; bird(c, gx + (Math.abs(s) * 11 + (s < 0 ? 0 : s * 3)) * K, y0 + s * 7.5 * K, K, Math.sin(t * 6 + i * .8) * 2.4 * K); } }
    if (!o.side) {
      /* lane line: it fades into the night at the bottom like the rest of the road */
      const zo = this.x * .013; g = c.createLinearGradient(0, h - F * .4, 0, h - F * .06); g.addColorStop(0, AMBER); g.addColorStop(1, AMBER + '00'); c.fillStyle = g; { const S = 1.15, L = .5; for (let i = 14; i >= 0; i--) { const z = i * S - (zo % S) + .72; if (z + L < 1) continue; const a = Math.max(z, .98), [x0, y0] = this.at(0, a), [, y1] = this.at(0, z + L), q = R * .022; c.globalAlpha = Math.min(1, 3.4 / z); c.beginPath(); c.moveTo(cx - q / a, y0); c.lineTo(cx + q / a, y0); c.lineTo(cx + q / (z + L), y1); c.lineTo(cx - q / (z + L), y1); c.fill(); } c.globalAlpha = 1; }
      /* things beside the road, far ones first */
      const it = [], n = th.props.length, SP = 1.5, P0 = 2.6, PX = -1.52, PH = 1.9;
      for (let i = Math.floor(zo / SP) - 1; i < zo / SP + 14; i++) {
        const z = i * SP - zo + .8;
        const k = th.props[Math.floor(hash(i, 71) * n)], right = th.water ? 1 : hash(i, 72) < .5 ? -1 : 1, X = right * (1.75 + hash(i, 73) * (o.pic && right > 0 ? 4 : 2.6)), flip = X > 0;
        if (k && z > .16 && z < 21) { const x = this.at(X, z)[0], s = R / z * .034; if (x > -150 * s && x < w + 150 * s) { this.shade(k, X, z, flip); it.push([z, () => { const [x, y] = this.at(X, z); c.save(); c.globalAlpha = this.near(z); dim = this.tone(z); c.translate(x, y); c.scale(flip ? -s : s, s); PROP[k](c, t, i); c.restore(); dim = null; this.grass(k, X, z, flip, Math.floor(hash(i, 74) * 5)); }]); } }
        /* a few loose clumps on the verge */
        if (!th.snow) for (let j = 0; j < 3; j++) { const z1 = z + (hash(i, 75 + j) - .5) * 1.4, side = j === 0 ? -1 : j === 1 || th.water ? 1 : hash(i, 79) < .5 ? -1 : 1, X1 = (side < 0 && th.water ? 1 : side) * (1.22 + hash(i, 76 + j * 3) * 1.6); if (z1 < .2 || z1 > 12) continue; const x1 = this.at(X1, z1)[0], s1 = R / z1 * .034; if (x1 < -30 * s1 || x1 > w + 30 * s1) continue; it.push([z1, () => { const [x, y] = this.at(X1, z1), q = .7 + hash(i, 77 + j) * .7; c.save(); c.globalAlpha = ease((12 - z1) / 5) * .85; c.translate(x, y); c.scale(s1 * q, s1 * q); c.fillStyle = this.tone(z1).turf; c.fill(turf(-3, 4, th.snow ? 1 : 0, j)); c.restore(); }]); }
      }
      if (th.poles) for (let i = Math.floor(zo / P0) - 1; i < zo / P0 + 9; i++) {
        const z = i * P0 - zo + .55, z2 = z + P0; if (z2 < .1 || z > 21) continue;
        if (z > .1) this.shade('pole', PX, z, 0);
        it.push([Math.max(.1, z) + .01, () => {
          c.lineCap = 'butt'; const tn = this.tone(Math.max(.4, z));
          /* the wires hang from pole to pole and carry on past you, so they never vanish */
          if (z2 < 21) { c.strokeStyle = tn.pole; c.lineWidth = .8; [-.11, .11].forEach(q => { const N = 14, a0 = Math.max(0, (.1 - z) / P0), pt = u => { const v = z + P0 * u, [x, y] = this.at(PX + PH * q, v); return [x, y - R / v * PH * (.92 - .5 * u * (1 - u))]; }; let p = pt(a0); for (let m = 1; m <= N; m++) { const u = a0 + (1 - a0) * (m / N) ** 2, e = pt(u); c.globalAlpha = .7 * this.near(z + P0 * u); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(e[0], e[1]); c.stroke(); p = e; } }); }
          if (z > .1) { const [x, y] = this.at(PX, z), H1 = R / z * PH; c.globalAlpha = this.near(z); c.strokeStyle = tn.pole; c.lineWidth = Math.max(.8, R / z * .035); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - H1); c.moveTo(x - H1 * .12, y - H1 * .93); c.lineTo(x + H1 * .12, y - H1 * .93); c.stroke(); this.grass('pole', PX, z, 0, i & 3); }
          c.globalAlpha = 1;
        }]);
      }
      it.sort((a, b) => b[0] - a[0]).forEach(x => x[1]());
      /* everything sinks into the night at the bottom of the picture, the things beside the road included */
      g = c.createLinearGradient(0, h - F * .42, 0, h); g.addColorStop(0, NIGHT + '00'); g.addColorStop(1, NIGHT); c.fillStyle = g; c.fillRect(0, h - F * .42, w, F * .42 + 1);
      if (this.r) { const y = this.ry; g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#ffe6b366'); g.addColorStop(1, '#ffe6b300'); c.save(); c.translate(this.rx + (cx - this.rx) * .3, y - F * .3); c.scale(R * .4, F * .13); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); }
    }
    this.puffs.forEach(p => { c.globalAlpha = p.a * .4; c.fillStyle = p.k === 2 ? '#ff8a76' : mix(th.land[0], '#ffffff', .3); c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
    if (this.lines > 0 && !calm() && !o.side) { c.strokeStyle = CREAM; c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = Math.PI * (.06 + hash(i, 41) * .88), q = ((hash(i, 42) + t * 1.6) % 1), r0 = 50 + q * q * w, L = 14 + q * 60; c.globalAlpha = this.lines * .5 * q; c.lineWidth = 1 + q * 2; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, H + Math.sin(a) * r0 * .8); c.lineTo(cx + Math.cos(a) * (r0 + L), H + Math.sin(a) * (r0 + L) * .8); c.stroke(); } c.globalAlpha = 1; }
    if (th.snow) { c.fillStyle = '#fff'; for (let i = 0; i < th.snow; i++) { const q = .7 + hash(i, 51) * 1.9, x = ((hash(i, 52) * (w + 40) + Math.sin(t * .8 + i) * 12 + t * 6) % (w + 40)) - 20, y = (hash(i, 53) * h + t * (12 + q * 12)) % h; c.globalAlpha = .35 + q * .22; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } c.globalAlpha = 1; }
  }
  static loop() { if (Scene.raf) return; let last = performance.now(); const f = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; Scene.all.forEach(s => { if (s.host.isConnected && s.host.offsetParent !== null) { s.step(dt); s.draw(); } }); Scene.raf = requestAnimationFrame(f); }; Scene.raf = requestAnimationFrame(f); }
}
Scene.all = new Set();
