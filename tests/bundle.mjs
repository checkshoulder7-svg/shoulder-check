import { build } from 'esbuild'
const [src,out]=process.argv.slice(2)
await build({entryPoints:[src],bundle:true,format:'esm',outfile:out,logLevel:'warning'})
