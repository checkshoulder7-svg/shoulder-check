// Guitar study path: the server. The page itself is served as static files; this keeps one person's progress.
// Signing in uses the passcode of their Project tree (the tree checks it, this never stores it), and a passed
// lesson is ticked off in the tree. Bindings: DB (this app's own D1), TREE (the tree's Worker), TREE_DB (its D1, only the row projects/guitar is written).
const N = 32, DOC = 'projects/guitar', TREE = 'https://project-tree.shoulder-check.workers.dev'
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
const J = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex', ...h } })
const cookie = (t, age) => ({ 'set-cookie': `gt=${t}; Path=/; Max-Age=${age}; Secure; HttpOnly; SameSite=Strict` })
const day = (t, tz) => { const f = z => new Intl.DateTimeFormat('en-CA', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t)); try { return f(tz || 'America/Winnipeg') } catch { return f('America/Winnipeg') } }

export default { async fetch(q, env) { try { return await go(q, env) } catch (e) { console.error(e); return J({ error: 'Something went wrong' }, 500) } } }

async function go(q, env) {
  const p = new URL(q.url).pathname, m = q.method, D = env.DB
  if (!p.startsWith('/api/')) return new Response('Not here', { status: 404 })
  // only the page itself may change anything: another site can't send this header
  if (m !== 'GET' && (q.headers.get('x-g') !== '1' || !['same-origin', null].includes(q.headers.get('sec-fetch-site')))) return J({ error: 'No' }, 403)
  const tok = /(?:^|;\s*)gt=([0-9a-f]{64})/.exec(q.headers.get('cookie') || '')?.[1], h = tok && await sha(tok), inn = !!h && !!await D.prepare('SELECT 1 x FROM sess WHERE h=?1').bind(h).first()
  if (p === '/api/me' && m === 'GET') return J({ in: inn })
  if (p === '/api/login' && m === 'POST') return login(await q.json(), env)
  if (p === '/api/logout' && m === 'POST') { if (h) await D.prepare('DELETE FROM sess WHERE h=?1').bind(h).run(); return J({ ok: true }, 200, cookie('', 0)) }
  if (!inn) return J({ error: 'Sign in' }, 401)
  if (p === '/api/course' && m === 'GET') { const r = await course(D), data = JSON.parse(r.data); return J({ data, seq: r.seq, tree: await mirror(env, data, q.cf?.timezone) }) }
  if (p === '/api/course' && m === 'PUT') {
    const b = await q.json(), s = JSON.stringify(b.data), now = Date.now()
    if (!b.data || typeof b.data !== 'object' || Array.isArray(b.data) || !Number.isInteger(b.base)) return J({ error: 'Bad progress' }, 400)
    if (s.length > 600000) return J({ error: 'Too big' }, 413)
    // one copy of each day's start is kept for two months, in case something ever goes wrong
    const w = (await D.batch([D.prepare('INSERT OR IGNORE INTO backup(day,data,at) SELECT ?1,data,?2 FROM course WHERE id=1').bind(day(now), now), D.prepare('DELETE FROM backup WHERE at<?1').bind(now - 5184e6), D.prepare('UPDATE course SET data=?1,seq=seq+1,at=?2 WHERE id=1 AND seq=?3').bind(s, now, b.base)]))[2]
    if (!w.meta.changes) { const r = await course(D); return J({ data: JSON.parse(r.data), seq: r.seq }, 409) }
    return J({ seq: b.base + 1, tree: await mirror(env, b.data, b.tz) })
  }
  return J({ error: 'Not found' }, 404)
}
const course = async D => await D.prepare('SELECT data,seq FROM course WHERE id=1').first() || (await D.prepare("INSERT OR IGNORE INTO course(id,data,seq,at) VALUES(1,'{}',1,?1)").bind(Date.now()).run(), { data: '{}', seq: 1 })

// the tree does the checking, so its limit of six wrong tries counts here too
async function login(b, env) {
  const r = await env.TREE.fetch(TREE + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json', 'x-pt': '1' }, body: JSON.stringify({ pass: String(b?.pass ?? '').slice(0, 200) }) })
  if (r.status !== 200) { const e = await r.json().catch(() => ({})); return J({ error: r.status === 401 ? 'That’s not your tree’s passcode.' : e.error || 'Your tree didn’t answer. Try again in a minute.' }, r.status >= 400 && r.status < 500 ? r.status : 502) }
  // this app gets a key of its own, and the one the tree just handed out is thrown away
  const t = /pt=([0-9a-f]{64})/.exec(r.headers.get('set-cookie') || '')?.[1]; if (t) await env.TREE_DB.prepare('DELETE FROM sess WHERE h=?1').bind(await sha(t)).run()
  const k = hex(crypto.getRandomValues(new Uint8Array(32))); await env.DB.prepare('INSERT INTO sess(h,at) VALUES(?1,?2)').bind(await sha(k), Date.now()).run(); return J({ ok: true }, 200, cookie(k, 34560000))
}

// ticks each newly passed lesson off in the tree, once. Un-ticking it there by hand is left alone; resetting the course takes back only what was ticked here
async function mirror(env, data, tz) {
  try {
    const kv = await env.DB.prepare("SELECT v FROM kv WHERE k='ticked'").first(), T = kv ? JSON.parse(kv.v) : {}, pass = data.pass && typeof data.pass === 'object' ? data.pass : {}
    const all = [...Array(N)].map((x, i) => i + 1), add = all.filter(n => pass[n] && !(n in T)), drop = all.filter(n => !pass[n] && n in T); if (!add.length && !drop.length) return null
    for (let i = 0; i < 5; i++) {
      const r = await env.TREE_DB.prepare('SELECT data,seq FROM docs WHERE path=?1').bind(DOC).first(); if (!r) return { ok: false }
      const P = JSON.parse(r.data), next = { ...T }, now = Date.now(); let ch = 0; add.forEach(n => { next[n] = 0 }); drop.forEach(n => { delete next[n] })
      for (const b of P.b || []) for (const s of b.s || []) { const n = +(/#lesson-(\d+)$/.exec(s.u || '')?.[1]); if (!n) continue
        if (add.includes(n) && s.st !== 'done') { const at = +pass[n].at; s.st = 'done'; s.dn = day(at > 1.5e12 && at < now + 864e5 ? at : now, tz); next[n] = 1; ch++ }
        if (drop.includes(n) && T[n] === 1 && s.st === 'done') { s.st = s.pc ? 'doing' : 'todo'; delete s.dn; ch++ } }
      if (ch) { P.at = Math.max(now, (+P.at || 0) + 1); const w = await env.TREE_DB.prepare('UPDATE docs SET data=?1,at=?2,seq=(SELECT MAX(seq)+1 FROM docs) WHERE path=?3 AND seq=?4').bind(JSON.stringify(P), P.at, DOC, r.seq).run(); if (!w.meta.changes) continue }
      await env.DB.prepare("INSERT INTO kv(k,v) VALUES('ticked',?1) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(JSON.stringify(next)).run(); return { ok: true, n: ch }
    }
    return { ok: false }
  } catch (e) { console.error('tree', e); return { ok: false } }
}
