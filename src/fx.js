/* Sparks, confetti and flying lug nuts, on one canvas above everything. */
const FX = (() => {
  let cv, c, P = [], raf = 0, last = 0, d = 1;
  const boot = () => { cv = $('#fx'); c = cv.getContext('2d'); };
  const size = () => { d = Math.min(2, devicePixelRatio || 1); const w = innerWidth, h = innerHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } };
  const nut = new Path2D(nutPath), star = new Path2D('M0 -10L3 -3.500 10 -3 5 2 6.500 9 0 5.500 -6.500 9 -5 2 -10 -3 -3 -3.500Z');
  const run = now => {
    const dt = Math.min(.04, (now - last) / 1000); last = now; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    P = P.filter(p => { p.t += dt; if (p.t < 0) return true;
      if (p.fly) { const k = Math.min(1, p.t / p.life), e = k * k * (3 - 2 * k), u = 1 - e; p.x = u * u * p.x0 + 2 * u * e * p.cx + e * e * p.x1; p.y = u * u * p.y0 + 2 * u * e * p.cy + e * e * p.y1; if (k >= 1) { p.done && p.done(); return false; } }
      else { p.vy += p.g * dt; p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt * .6; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.life || p.y > innerHeight + 40) return false; }
      p.a += p.va * dt; const k = p.fly ? 1 : Math.min(1, (p.life - p.t) * 3.5); c.setTransform(d, 0, 0, d, p.x * d, p.y * d); c.rotate(p.a); c.globalAlpha = Math.max(0, k);
      if (p.s === 'nut') { c.scale(p.r / 12, p.r / 12); c.fillStyle = '#ffcb14'; c.fill(nut); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(nut); c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fillStyle = '#c77d0a'; c.fill(); c.stroke(); }
      else if (p.s === 'star') { c.scale(p.r / 10, p.r / 10); c.fillStyle = p.c; c.fill(star); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(star); }
      else if (p.s === 'spark') { c.strokeStyle = p.c; c.lineCap = 'round'; c.lineWidth = p.r; c.rotate(-p.a + Math.atan2(p.vy, p.vx)); c.beginPath(); c.moveTo(0, 0); c.lineTo(-p.r * 3.4, 0); c.stroke(); }
      else { c.fillStyle = p.c; c.scale(1, Math.cos(p.t * p.f)); c.fillRect(-p.r, -p.r * .62, p.r * 2, p.r * 1.24); }
      return true; });
    c.globalAlpha = 1; raf = P.length ? requestAnimationFrame(run) : 0; if (!raf) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); }
  };
  const go = () => { size(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(run); } };
  const SIGNC = ['#ffcb14', '#ea3a3f', '#0e9f63', '#2f7de0', '#ff7a1f', '#ffffff'];
  return {
    boot,
    burst(x, y, o = {}) { if (calm()) return; const n = o.n || 16, cs = o.c || SIGNC; for (let i = 0; i < n; i++) { const a = o.a !== undefined ? o.a + (Math.random() - .5) * (o.w || 1) : Math.random() * 6.283, v = (o.v || 330) * (.35 + Math.random() * .8); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 90), g: o.g ?? 900, drag: 1.1, r: (o.r || 6) * (.6 + Math.random() * .7), a: Math.random() * 6, va: (Math.random() - .5) * 14, f: 8 + Math.random() * 9, t: -(o.lag || 0) * Math.random(), life: (o.life || .9) * (.7 + Math.random() * .5), c: pick(cs), s: o.s || 'conf' }); } if (P.length > 420) P = P.slice(-420); go(); },
    rain() { if (calm()) return; for (let i = 0; i < 110; i++) P.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * 160, vx: (Math.random() - .5) * 90, vy: 90 + Math.random() * 180, g: 160, drag: .5, r: 5 + Math.random() * 5, a: Math.random() * 6, va: (Math.random() - .5) * 10, f: 5 + Math.random() * 8, t: -Math.random() * .9, life: 3.6, c: pick(SIGNC), s: 'conf' }); go(); },
    fly(from, to, n, each, done) { const a = from.getBoundingClientRect ? from.getBoundingClientRect() : from, b = to && to.getBoundingClientRect(); if (calm() || !b || !b.width) { for (let i = 0; i < n; i++) each && each(i); done && done(); return; } for (let i = 0; i < n; i++) { const x0 = a.left + a.width / 2 + (Math.random() - .5) * a.width * .5, y0 = a.top + a.height / 2, x1 = b.left + 20, y1 = b.top + b.height / 2; P.push({ fly: 1, x0, y0, x1, y1, cx: (x0 + x1) / 2 + (Math.random() - .5) * 220, cy: Math.max(y0, y1) + 30 + Math.random() * 90, x: x0, y: y0, t: -i * .05, life: .55 + Math.random() * .15, r: 12, a: Math.random() * 6, va: 9, s: 'nut', done: () => { each && each(i); if (i === n - 1) done && done(); } }); } go(); },
    clear() { P = P.filter(p => p.fly); },
    count() { return P.length; },
  };
})();
