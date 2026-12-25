// the real server code in a local Cloudflare runtime, on port 8787. Notifications go to a stand-in for the phone makers' services on port 8790 (tests/push.py), signed with a key made up for the occasion
import { Miniflare } from 'miniflare'; import { build } from 'esbuild'; import { webcrypto as c } from 'crypto'
const code = (await build({ entryPoints: ['server/worker.js'], bundle: true, format: 'esm', external: ['cloudflare:workers'], write: false })).outputFiles[0].text
const k = await c.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
const mf = new Miniflare({ port: +process.env.PORT || 8787, ...(process.env.KEEP ? { durableObjectsPersist: process.env.KEEP } : {}), modules: true, script: code, compatibilityDate: '2026-01-01', durableObjects: { TABLE: { className: 'Table', useSQLite: true } }, bindings: { VAPID: JSON.stringify(await c.subtle.exportKey('jwk', k.privateKey)), PUSH_TEST: 'http://localhost:8790/' } })
await mf.ready; console.log('ready')
