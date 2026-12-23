// src/components/home/Item.tsx
import fs from 'fs'
import path from 'path'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { Post, formatDate } from '@/lib/utils'
import Sheet from './Sheet'
import Slides from './Slides'

// Set DRAFT=1 to mark items that still need a one-liner.
const DRAFT = process.env.DRAFT === '1'

function slidesFor(slug: string): string[] {
  const dir = path.join(process.cwd(), 'public/slides', slug)
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter(f => f.endsWith('.jpg')).sort().map(f => `/slides/${slug}/${f}`)
}

function Authors({ names }: { names: string }) {
  const [before, after] = names.split('Marcus H. Sak')
  return <p className="authors" data-text><span>{before}<strong>Marcus H. Sak</strong>{after}</span></p>
}

function Citation({ meta }: Pick<Post, 'meta'>) {
  return (
    <p className="citation" data-text>
      <span><em>{meta.journal}</em> <strong>{meta.year}</strong>, <em>{meta.volume}</em>, {meta.pages}</span>
    </p>
  )
}

function Links({ meta }: Pick<Post, 'meta'>) {
  return (
    <p className="links">
      {meta.doi && <a href={`https://doi.org/${meta.doi}`} target="_blank" rel="noopener noreferrer">DOI <span aria-hidden="true">↗</span></a>}
      {meta.pdfUrl && <a href={meta.pdfUrl} target="_blank" rel="noopener noreferrer">PDF <span aria-hidden="true">↗</span></a>}
    </p>
  )
}

// Drawings for items that have no figure of their own.
function Drawing({ kind }: { kind: 'wells' | 'peaks' }) {
  if (kind === 'wells') {
    const hits = new Set([9, 14, 22])
    return (
      <svg viewBox="0 0 600 440" className="drawing" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={60 + (i % 6) * 96} cy={76 + Math.floor(i / 6) * 96} r={hits.has(i) ? 44 : 34}
            className={hits.has(i) ? 'hit' : 'well'} />
        ))}
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 600 440" className="drawing" aria-hidden="true">
      {[0, 1, 2, 3, 4].map(i => {
        const y = 110 + i * 72, h = 92 - i * 14, x = 210 + i * 22
        return (
          <path key={i} className={i === 0 ? 'peak hot' : 'peak'}
            d={`M20 ${y}H${x - 46}C${x - 14} ${y} ${x - 10} ${y - h} ${x} ${y - h}S${x + 14} ${y} ${x + 46} ${y}H${x + 120}C${x + 146} ${y} ${x + 150} ${y - h * 0.5} ${x + 158} ${y - h * 0.5}S${x + 170} ${y} ${x + 196} ${y}H580`} />
        )
      })}
    </svg>
  )
}

export default function Item({ post }: { post: Post }) {
  const { slug, meta, content } = post
  const title = meta.title.replace(/ \((slides|[^)]*tool)\)$/i, '')
  const slides = meta.category === 'literature' ? slidesFor(slug) : []
  const tool = meta.pdfUrl?.startsWith('http')

  const line = meta.oneLiner
    ? <p className="line" data-text><span>{meta.oneLiner}</span></p>
    : DRAFT ? <p className="line todo" data-text><span>Your one-liner goes here.</span></p> : null

  const about = meta.category === 'publications' && meta.authors
    ? <><Authors names={meta.authors} /><Citation meta={meta} /></>
    : <p className="citation" data-text><span>{formatDate(meta.date)}</span></p>

  /* eslint-disable @next/next/no-img-element -- static export, no image optimizer */
  const figure = meta.figure
    ? <img src={meta.figure} alt={meta.figureAlt || ''} draggable={false} />
    : slides.length ? <img src={slides[0]} alt={`First slide of ${title}`} className="slide" draggable={false} />
      : <Drawing kind={tool ? 'wells' : 'peaks'} />
  /* eslint-enable @next/next/no-img-element */

  const heading = <h2 data-text><span dangerouslySetInnerHTML={{ __html: title }} /></h2>

  return (
    <article className="panel item" data-panel={meta.category}>
      <div className="text">
        {tool ? (
          <>
            <h3 data-text><span>{title}</span></h3>
            {about}
            {line}
            <a className="open" href={meta.pdfUrl} target="_blank" rel="noopener noreferrer">
              Open the tool <span aria-hidden="true">↗</span>
            </a>
          </>
        ) : (
          <Sheet slug={slug} title={title} summary={<>{about}{line}</>}
            action={slides.length ? `${slides.length} slides` : meta.category === 'publications' ? 'Read more' : 'Read the post'}>
            {heading}
            {about}
            {meta.category === 'publications' && <Links meta={meta} />}
            {slides.length > 0 && <><Slides images={slides} title={title} /><Links meta={meta} /></>}
            {meta.abstract && (
              <div className="paper">
                <div>
                  <h4>Abstract</h4>
                  <p data-text><span dangerouslySetInnerHTML={{ __html: meta.abstract }} /></p>
                </div>
                {figure}
              </div>
            )}
            {meta.category === 'blog' && (
              <div className="prose">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>{content}</ReactMarkdown>
              </div>
            )}
          </Sheet>
        )}
      </div>
      <div className="figure">{figure}</div>
    </article>
  )
}
