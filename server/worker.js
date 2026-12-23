/* The leaderboard's small server. It runs on Cloudflare Workers with a D1 database (schema.sql).
   It knows a driver by the name they picked, what they drive and how far they've driven. Nothing else about anyone is kept. */
import { checkName, foldKey } from './names.js';

const TZ = 'America/Winnipeg', TOP = 50;
const day = ms => { const p = {}; for (const x of new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(ms)) p[x.type] = x.value; return Date.UTC(+p.year, p.month - 1, +p.day) / 864e5; };
/* weeks start on Monday, Manitoba time */
const week = ms => Math.floor((day(ms) + 3) / 7), left = ms => 7 - (day(ms) + 3) % 7;
const int = (x, max) => Math.max(0, Math.min(max, Math.floor(+x) || 0)), slug = x => String(x || '').replace(/[^a-z0-9]/gi, '').slice(0, 12);
const rid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => '0123456789abcdefghijklmnopqrstuvwxyz'[x % 36]).join('');
const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');
const reply = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'no-store' } });
const one = (env, sql, ...a) => env.DB.prepare(sql).bind(...a).first(), all = async (env, sql, ...a) => (await env.DB.prepare(sql).bind(...a).all()).results, run = (env, sql, ...a) => env.DB.prepare(sql).bind(...a).run();

/* Both boards: the first 50, where this driver stands, who is just ahead, and the neighbours of anyone further down. */
async function boards(env, me, W) {
  const cols = 'id, name, car, top', out = {};
  for (const [k, v, where, args] of [['week', 'wkm', 'wk = ? AND wkm > 0', [W]], ['ever', 'km', 'km > 0', []]]) {
    const b = out[k] = { top: await all(env, `SELECT ${cols}, ${v} AS km FROM players WHERE ${where} ORDER BY ${v} DESC, name LIMIT ${TOP}`, ...args), n: (await one(env, `SELECT COUNT(*) AS n FROM players WHERE ${where}`, ...args)).n };
    const km = me ? k === 'week' ? me.wk === W ? me.wkm : 0 : me.km : 0; if (!me) continue;
    b.km = km; if (!km) continue;
    b.rank = 1 + (await one(env, `SELECT COUNT(*) AS n FROM players WHERE ${where} AND ${v} > ?`, ...args, km)).n;
    const up = await all(env, `SELECT ${cols}, ${v} AS km FROM players WHERE ${where} AND ${v} > ? ORDER BY ${v}, name LIMIT 2`, ...args, km); if (up[0]) b.up = { name: up[0].name, km: up[0].km };
    if (b.rank > TOP) b.near = [...up.reverse(), { id: me.id, name: me.name, car: me.car, top: me.top, km }, ...await all(env, `SELECT ${cols}, ${v} AS km FROM players WHERE ${where} AND ${v} <= ? AND id <> ? ORDER BY ${v} DESC, name LIMIT 2`, ...args, km, me.id)];
  }
  return out;
}
const sheet = async (env, me, more = {}) => { const now = Date.now(), W = week(now); return reply({ ok: 1, wk: W, left: left(now), ...(me ? { id: me.id, name: me.name, down: me.down || 0 } : {}), ...await boards(env, me, W), ...more }); };
const who = async (env, b) => { const r = await one(env, 'SELECT * FROM players WHERE id = ?', slug(b.id)); return r && r.pass === await hash(String(b.key || '')) ? r : null; };

const ROUTES = {
  /* just looking */
  look: (env) => sheet(env, null),

  async join(env, b, ip) {
    const now = Math.floor(Date.now() / 1000), W = week(now * 1000), bad = await checkName(env, b.name); if (bad.err) return reply(bad, 400);
    const from = (await hash(ip + '|' + day(now * 1000) + '|' + (env.SALT || ''))).slice(0, 20), h = await one(env, 'SELECT n FROM joins WHERE src = ?', from); if (h && h.n >= 40) return reply({ err: 'busy' }, 429);
    const id = rid(10), key = rid(28), fold = foldKey(bad.name), km = int(b.km, 12000), wkm = +b.wk === W ? Math.min(int(b.wkm, 900 * (8 - left(now * 1000))), km) : 0;
    try { await run(env, 'INSERT INTO players (id, pass, name, fold, car, top, km, wk, wkm, made, seen) VALUES (?,?,?,?,?,?,?,?,?,?,?)', id, await hash(key), bad.name, fold, slug(b.car) || 'rust', slug(b.top), km, W, wkm, now, now); }
    catch (e) { if (/UNIQUE/i.test(e.message)) return reply({ err: 'taken' }, 409); throw e; }
    await run(env, 'INSERT INTO joins (src, day, n) VALUES (?, ?, 1) ON CONFLICT (src) DO UPDATE SET n = n + 1', from, day(now * 1000));
    return sheet(env, await one(env, 'SELECT * FROM players WHERE id = ?', id), { key });
  },

  /* A phone sends its totals. The server adds at most what somebody could really have driven since last time, and catches up with honest phones on the next visit. */
  async sync(env, b) {
    const r = await who(env, b); if (!r) return reply({ err: 'gone' }, 404);
    const now = Math.floor(Date.now() / 1000), W = week(now * 1000), dt = Math.max(0, now - r.seen), most = Math.floor(Math.min(40 + dt / 3, 900 * Math.ceil((dt + 1) / 86400)));
    const claim = int(b.km, 1e6), km = Math.max(r.km, Math.min(claim, r.km + most)); let last = null, base = r.wk === W ? r.wkm : 0;
    if (r.wk !== W) {
      const p = b.prev && +b.prev.wk === r.wk ? int(b.prev.km, 1e5) : +b.wk === r.wk ? int(b.wkm, 1e5) : 0, lk = Math.max(r.wkm, Math.min(p, r.wkm + most, km));
      if (lk > 0) {
        await run(env, 'INSERT INTO weeks (wk, id, km) VALUES (?, ?, ?) ON CONFLICT (wk, id) DO UPDATE SET km = MAX(km, excluded.km)', r.wk, r.id, lk);
        if (r.wk === W - 1) { const n = async (cmp, ...a) => (await one(env, `SELECT (SELECT COUNT(*) FROM weeks WHERE wk = ?1 AND id <> ?2 AND km ${cmp}) + (SELECT COUNT(*) FROM players WHERE wk = ?1 AND id <> ?2 AND wkm ${cmp}) AS n`, r.wk, r.id, ...a)).n; last = { km: lk, rank: 1 + await n('> ?3', lk), of: 1 + await n('> ?3', 0) }; }
      }
    }
    const wkm = Math.max(base, Math.min(+b.wk === W ? int(b.wkm, 1e5) : 0, base + most, km)), car = slug(b.car) || r.car, top = slug(b.top);
    await run(env, 'UPDATE players SET km = ?, wk = ?, wkm = ?, car = ?, top = ?, seen = ? WHERE id = ?', km, W, wkm, car, top, now, r.id);
    return sheet(env, { ...r, km, wk: W, wkm, car, top }, last ? { last } : {});
  },

  async name(env, b) {
    const r = await who(env, b); if (!r) return reply({ err: 'gone' }, 404);
    const now = Math.floor(Date.now() / 1000); if (now - r.named < 20) return reply({ err: 'busy' }, 429);
    const bad = await checkName(env, b.name); if (bad.err) return reply(bad, 400); const fold = foldKey(bad.name);
    if (await one(env, 'SELECT 1 AS x FROM banned WHERE fold = ?', fold)) return reply({ err: 'rude' }, 400);
    try { await run(env, 'UPDATE players SET name = ?, fold = ?, named = ?, down = 0 WHERE id = ?', bad.name, fold, now, r.id); await run(env, 'DELETE FROM reports WHERE id = ?', r.id); }
    catch (e) { if (/UNIQUE/i.test(e.message)) return reply({ err: 'taken' }, 409); throw e; }
    return sheet(env, { ...r, name: bad.name, down: 0 });
  },

  /* Three different drivers, or one if the name looks bad on a second look, and it comes down. The driver keeps their km and picks another name. */
  async report(env, b) {
    const r = await who(env, b), t = r && await one(env, 'SELECT * FROM players WHERE id = ?', slug(b.who)); if (!r) return reply({ err: 'gone' }, 404); if (!t || t.id === r.id || t.down) return reply({ ok: 1 });
    const now = Math.floor(Date.now() / 1000), mine = (await one(env, 'SELECT COUNT(*) AS n FROM reports WHERE by = ? AND at > ?', r.id, now - 86400)).n; if (mine >= 5) return reply({ ok: 1 });
    await run(env, 'INSERT OR IGNORE INTO reports (id, by, at) VALUES (?, ?, ?)', t.id, r.id, now);
    const n = (await one(env, 'SELECT COUNT(*) AS n FROM reports r JOIN players p ON p.id = r.by WHERE r.id = ? AND p.km >= 10', t.id)).n, again = await checkName(env, t.name, .35);
    if (n >= 3 || again.err === 'rude') await takeDown(env, t);
    return reply({ ok: 1 });
  },

  async leave(env, b) { const r = await who(env, b); if (r) await env.DB.batch(['DELETE FROM players WHERE id = ?', 'DELETE FROM weeks WHERE id = ?', 'DELETE FROM reports WHERE id = ? OR by = ?1'].map(q => env.DB.prepare(q).bind(r.id))); return reply({ ok: 1 }); },
};
const takeDown = async (env, t) => { await run(env, 'INSERT OR IGNORE INTO banned (fold) VALUES (?)', t.fold); for (let i = 0; i < 5; i++) { const n = 'Driver ' + (1000 + Math.floor(Math.random() * 9000)); try { await run(env, 'UPDATE players SET name = ?, fold = ?, down = 1 WHERE id = ?', n, foldKey(n), t.id); return; } catch (e) { if (!/UNIQUE/i.test(e.message)) throw e; } } };
const tidy = async env => { const now = Math.floor(Date.now() / 1000), d = day(now * 1000), W = week(now * 1000); await env.DB.batch([env.DB.prepare('DELETE FROM joins WHERE day < ?').bind(d - 1), env.DB.prepare('DELETE FROM weeks WHERE wk < ?').bind(W - 8), env.DB.prepare('DELETE FROM reports WHERE at < ?').bind(now - 90 * 86400), env.DB.prepare('DELETE FROM players WHERE seen < ?').bind(now - 400 * 86400)]); };

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
    const f = ROUTES[new URL(req.url).pathname.slice(1)]; if (!f || req.method !== 'POST') return reply({ ok: 1, about: 'Scores for Shoulder Check, a Manitoba driving quiz.' }, f ? 405 : 404);
    let b; try { const t = await req.text(); b = t.length < 2000 ? JSON.parse(t || '{}') : null; } catch (e) { b = null; } if (!b || typeof b !== 'object') return reply({ err: 'bad' }, 400);
    try { const r = await f(env, b, req.headers.get('cf-connecting-ip') || ''); if (Math.random() < .01) ctx.waitUntil(tidy(env)); return r; } catch (e) { console.error(e.stack || e); return reply({ err: 'down' }, 500); }
  },
};
