import { WASI } from 'node:wasi'
import { readFileSync, readdirSync, statSync, mkdtempSync, writeFileSync, openSync, closeSync, unlinkSync, rmdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = process.argv[2] || 'dist/assets'
const rows = readdirSync(root, { recursive: true }).flatMap(name => {
  const stat = statSync(join(root, name))
  return stat.isFile() ? [stat.size + '\t' + name.replaceAll('\\','/')] : []
})
const dir = mkdtempSync(join(tmpdir(), 'assetcheck-'))
const path = join(dir, 'sizes.tsv')
writeFileSync(path, rows.join('\n')+'\n')
const stdin = openSync(path, 'r')
try {
  const wasi = new WASI({ version:'preview1', stdin, returnOnExit:true })
  const {instance} = await WebAssembly.instantiate(readFileSync(new URL('audit.wasm',import.meta.url)), wasi.getImportObject())
  process.exitCode = wasi.start(instance)
} finally {
  closeSync(stdin)
  unlinkSync(path)
  rmdirSync(dir)
}
