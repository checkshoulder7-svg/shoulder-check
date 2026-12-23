/* The real leaderboard server on this computer, with a throwaway database, for tests. PORT=8799 node scores_server.mjs
   POST /_test {"now": ms}      moves its clock      {"sql": "..."}  runs SQL and returns rows      {"ai": {"name": .9}}  what the second opinion says */
import http from 'node:http'; import fs from 'node:fs'; import { DatabaseSync } from 'node:sqlite';
const D = new URL('../server/', import.meta.url), db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('schema.sql', D), 'utf8'));
let shift = 0; const real = Date.now; Date.now = () => real() + shift;
const st = sql => { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) || null; }, async all() { return { results: db.prepare(sql).all(...a) }; }, async run() { return db.prepare(sql).run(...a); } }; return o; };
const says = {}, env = { SALT: 't', DB: { prepare: st, async batch(l) { for (const x of l) await x.run(); } }, AI: { async run(m, b) { return { answers: { bad: { noul: says[b.state.slice(10)] || 0 } } }; } } };
const { default: app } = await import(new URL('worker.js', D)); let up = true;
http.createServer(async (q, r) => {
  let t = ''; for await (const c of q) t += c; const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  if (q.url === '/_test') { const b = JSON.parse(t); if (b.now) shift = b.now - real(); if (b.ai) Object.assign(says, b.ai); if ('up' in b) up = b.up; r.writeHead(200, H); r.end(JSON.stringify(b.sql ? db.prepare(b.sql).all() : { now: Date.now() })); return; }
  if (!up) { r.destroy(); return; }
  const x = await app.fetch(new Request('http://x' + q.url, { method: q.method, headers: { 'cf-connecting-ip': q.headers['x-ip'] || '1.2.3.4' }, body: q.method === 'POST' ? t : undefined }), env, { waitUntil() {} });
  r.writeHead(x.status, Object.fromEntries(x.headers)); r.end(await x.text());
}).listen(+process.env.PORT || 8799, () => console.log('scores server up'));
