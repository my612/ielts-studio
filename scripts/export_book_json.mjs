import { build } from 'esbuild'
import { writeFileSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const bookId = process.argv[2]
if (!bookId) {
  console.error('Usage: node scripts/export_book_json.mjs <book-id>')
  process.exit(1)
}

const entry = path.resolve(`src/data/books/${bookId}/index.ts`)
const tmpOut = path.resolve(`node_modules/.tmp/${bookId}.mjs`)
mkdirSync(path.dirname(tmpOut), { recursive: true })

await build({
  entryPoints: [entry],
  bundle: true,
  format: 'esm',
  outfile: tmpOut,
})

const mod = await import(pathToFileURL(tmpOut).href)
const book = mod.default
const outDir = path.resolve(`public/content/${bookId}`)
mkdirSync(outDir, { recursive: true })
const outFile = path.join(outDir, 'book.json')
writeFileSync(outFile, JSON.stringify(book, null, 2), 'utf-8')
console.log(`[OK] Exported ${outFile} (${book.tests.length} tests)`)
