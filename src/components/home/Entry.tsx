// src/components/home/Entry.tsx
import fs from 'fs'
import path from 'path'
import ReactMarkdown, { Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { Post, formatDate } from '@/lib/utils'
import Slides from './Slides'

export function slidesFor({ slug, meta }: Post): string[] {
  const dir = path.join(process.cwd(), 'public/slides', slug)
  if (meta.category !== 'literature' || !fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter(f => f.endsWith('.jpg')).sort().map(f => `/slides/${slug}/${f}`)
}

export const titleOf = ({ meta }: Post) => meta.title.replace(/ \((slides|[^)]*tool)\)$/i, '')
export const plain = (html: string) => html.replace(/<[^>]+>/g, '')

// Authors and citation for papers, the date for everything else
export function Byline({ meta }: Pick<Post, 'meta'>) {
  if (!meta.authors) return <p className="citation" data-text><span>{formatDate(meta.date)}</span></p>
  const [before, after] = meta.authors.split('Marcus H. Sak')
  return (
    <>
      <p className="authors" data-text><span>{before}<strong>Marcus H. Sak</strong>{after}</span></p>
      <p className="citation" data-text>
        <span><em>{meta.journal}</em> <strong>{meta.year}</strong>, <em>{meta.volume}</em>, {meta.pages}</span>
      </p>
    </>
  )
}

export function Links({ meta }: Pick<Post, 'meta'>) {
  const tool = meta.pdfUrl?.startsWith('http')
  return (
    <>
      {meta.doi && <a href={`https://doi.org/${meta.doi}`} target="_blank" rel="noopener noreferrer">DOI <span aria-hidden="true">↗</span></a>}
      {meta.pdfUrl && <a href={meta.pdfUrl} target="_blank" rel="noopener noreferrer">{tool ? 'Open the tool' : 'PDF'} <span aria-hidden="true">↗</span></a>}
    </>
  )
}

const markdown: Components = {
  style: () => null,
  // `node` is react-markdown's own; the rest keeps ids that footnotes rely on
  a: ({ node, href, ...rest }) => {
    void node // react-markdown's own; the rest keeps the ids that footnotes rely on
    const outside = /^http|\.(html|png)$/.test(href || '')
    return <a href={href} {...rest} {...(outside && { target: '_blank', rel: 'noopener noreferrer' })} />
  },
  // eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer
  img: ({ src, alt }) => <img src={src} alt={alt || ''} loading="lazy" />,
  iframe: ({ src, height }) => <span className="wide"><iframe src={src} height={height} loading="lazy" title="Interactive figure" /></span>,
  table: ({ children }) => <div className="scroll"><table>{children}</table></div>,
}

// Everything about one item: shown in its sheet on the home page, and at /posts/<slug>/
export default function Entry({ post, heading: Heading = 'h2' }: { post: Post; heading?: 'h1' | 'h2' }) {
  const { meta, content } = post
  const title = titleOf(post)
  const slides = slidesFor(post)

  return (
    <>
      <Heading className="title" data-text><span dangerouslySetInnerHTML={{ __html: title }} /></Heading>
      <Byline meta={meta} />
      {(meta.doi || meta.pdfUrl) && <p className="links"><Links meta={meta} /></p>}
      {slides.length > 0 && <Slides images={slides} title={plain(title)} />}
      {meta.abstract && (
        <div className="paper">
          <div>
            <h3>Abstract</h3>
            <p data-text><span dangerouslySetInnerHTML={{ __html: meta.abstract }} /></p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
          {meta.figure && <img src={meta.figure} alt={meta.figureAlt || ''} loading="lazy" />}
        </div>
      )}
      {content.trim() && (
        <div className="prose">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdown}>{content}</ReactMarkdown>
        </div>
      )}
    </>
  )
}
