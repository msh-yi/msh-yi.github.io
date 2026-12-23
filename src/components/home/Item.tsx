// src/components/home/Item.tsx
import { Post } from '@/lib/utils'
import Entry, { Byline, plain, slidesFor, titleOf } from './Entry'
import Sheet from './Sheet'

// Set DRAFT=1 to mark items that still need a one-liner.
const DRAFT = process.env.DRAFT === '1'

export default function Item({ post, tint }: { post: Post; tint: number }) {
  const { slug, meta, content } = post
  const title = titleOf(post)
  const slides = slidesFor(post)
  const figure = meta.figure || slides[0]
  const opens = meta.abstract || slides.length > 0 || content.trim()

  const summary = (
    <>
      <Byline meta={meta} />
      {meta.oneLiner
        ? <p className="line" data-text><span>{meta.oneLiner}</span></p>
        : DRAFT && <p className="line todo" data-text><span>Your one-liner goes here.</span></p>}
    </>
  )

  return (
    <article className={`panel item ${figure ? 'pictured' : `plain tint-${tint % 4}`}`} data-panel={meta.category}
      data-long={plain(title).length > 95 || undefined}>
      <div className="text">
        {opens ? (
          <Sheet slug={slug} title={title} summary={summary}
            action={slides.length ? `${slides.length} slides` : meta.abstract ? 'Read more' : 'Read the post'}>
            <Entry post={post} />
          </Sheet>
        ) : (
          <>
            <h3 data-text><span>{title}</span></h3>
            {summary}
            <a className="open" href={meta.pdfUrl} target="_blank" rel="noopener noreferrer">
              {meta.pdfUrl?.startsWith('http') ? 'Open the tool' : 'Read the PDF'} <span aria-hidden="true">↗</span>
            </a>
          </>
        )}
      </div>
      {figure && (
        <div className="figure">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
          <img src={figure} alt={meta.figure ? meta.figureAlt || '' : `First slide of ${title}`} loading="lazy" draggable={false} />
        </div>
      )}
    </article>
  )
}
