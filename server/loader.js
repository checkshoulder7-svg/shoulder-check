// Used only while putting a new version online: copies the files named in deploy.json, at one exact commit, into the database,
// so they can be uploaded from there. Runs on a one-minute timer, a few files at a time, and is deleted afterwards. See NOTES.md.
import { Buffer } from 'node:buffer'
export default { async scheduled(e, env) {
  const D = env.DB, base = `https://raw.githubusercontent.com/checkshoulder7-svg/shoulder-check/${env.SHA}/`; await D.exec('CREATE TABLE IF NOT EXISTS up(name TEXT PRIMARY KEY, type TEXT, body TEXT, h TEXT, size INTEGER)')
  const m = await (await fetch(base + 'deploy.json')).json(), have = new Set((await D.prepare('SELECT name||h k FROM up').all()).results.map(r => r.k)); let left = 380000
  for (const f of m.files) { if (have.has(f.name + f.h)) continue; if (left < 0) break; const r = await fetch(base + f.src); if (!r.ok) throw new Error(f.src + ' ' + r.status)
    const a = Buffer.from(await r.arrayBuffer()), h = Buffer.from(await crypto.subtle.digest('SHA-256', a)).toString('hex').slice(0, 32); if (h !== f.h || a.length !== f.size) throw new Error(f.src + ' is not what was built')
    await D.prepare('INSERT OR REPLACE INTO up(name,type,body,h,size) VALUES(?1,?2,?3,?4,?5)').bind(f.name, f.type, a.toString('base64'), h, a.length).run(); left -= a.length }
} }
