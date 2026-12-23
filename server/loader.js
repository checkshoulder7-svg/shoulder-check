/* Used only while putting a new server online: copies the files in this folder, at one exact commit, into the database, so they can be uploaded from there without retyping them. See NOTES.md. */
export default {
  async fetch(req, env) {
    const sha = new URL(req.url).searchParams.get('sha') || '', got = {}; if (!/^[0-9a-f]{40}$/.test(sha)) return new Response('Which commit?', { status: 400 });
    await env.DB.exec('CREATE TABLE IF NOT EXISTS src (name TEXT PRIMARY KEY, body TEXT NOT NULL)');
    for (const f of ['worker.js', 'names.js', 'words.js', 'schema.sql']) {
      const r = await fetch(`https://raw.githubusercontent.com/checkshoulder7-svg/shoulder-check/${sha}/server/${f}`); if (!r.ok) return new Response(f + ': ' + r.status, { status: 502 });
      const t = await r.text(); await env.DB.prepare('INSERT OR REPLACE INTO src (name, body) VALUES (?, ?)').bind(f, t).run(); got[f] = t.length;
    }
    return Response.json(got);
  },
};
