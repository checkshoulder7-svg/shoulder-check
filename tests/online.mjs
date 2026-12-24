// the real server code in a local Cloudflare runtime, on port 8787
import { Miniflare } from 'miniflare'; import { build } from 'esbuild'
const code = (await build({ entryPoints: ['server/worker.js'], bundle: true, format: 'esm', external: ['cloudflare:workers'], write: false })).outputFiles[0].text
const mf = new Miniflare({ port: 8787, modules: true, script: code, compatibilityDate: '2026-01-01', durableObjects: { TABLE: { className: 'Table', useSQLite: true } } })
await mf.ready; console.log('ready')
