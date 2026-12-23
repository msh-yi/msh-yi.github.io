// Renders each literature deck in public/pdfs to images in public/slides/<post>/,
// so the slides can be flipped through on the page. Output is not committed.
// Needs pdftoppm (poppler-utils); without it the site links to the PDFs instead.
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { promisify } from 'node:util'
import matter from 'gray-matter'

const run = promisify(execFile)
const posts = 'content/posts'

await Promise.all(fs.readdirSync(posts).map(async file => {
  const { data } = matter(fs.readFileSync(path.join(posts, file), 'utf8'))
  if (data.category !== 'literature' || !data.pdfUrl?.startsWith('/pdfs/')) return

  const pdf = path.join('public', data.pdfUrl)
  const out = path.join('public/slides', file.replace(/\.md$/, ''))
  const fresh = fs.existsSync(out) && fs.statSync(out).mtimeMs > fs.statSync(pdf).mtimeMs
  if (fresh) return

  const tmp = `${out}.tmp`
  fs.rmSync(tmp, { recursive: true, force: true })
  fs.mkdirSync(tmp, { recursive: true })
  try {
    await run('pdftoppm', ['-jpeg', '-jpegopt', 'quality=78,progressive=y', '-scale-to-x', '1400', '-scale-to-y', '-1', pdf, path.join(tmp, 's')])
    fs.rmSync(out, { recursive: true, force: true })
    fs.renameSync(tmp, out)
  } catch (error) {
    fs.rmSync(tmp, { recursive: true, force: true })
    if (error.code !== 'ENOENT') throw error
    console.warn(`pdftoppm not found, skipping slides for ${file}`)
  }
}))
