// src/app/page.tsx
import type { Metadata } from 'next'
import Item from '@/components/home/Item'
import Tetrahedra from '@/components/home/Tetrahedra'
import Track from '@/components/home/Track'
import { getAllPosts } from '@/lib/posts'

export const metadata: Metadata = {
  title: 'Marcus Sak',
  description: 'Marcus Sak is an organic chemist who trained at Harvard, currently doing a postdoc in physical electrochemistry at MIT.',
}

const SECTIONS = [
  { id: 'publications', title: 'Publications' },
  { id: 'blog', title: 'Blog' },
  { id: 'literature', title: 'Literature', subtitle: 'Surveys of scientific areas I found interesting in graduate school' },
]

export default async function HomePage() {
  const posts = await getAllPosts()

  return (
    <Track>
      <Tetrahedra />

      <section className="panel hello" id="hello" data-panel="hello">
        <span className="veil" aria-hidden="true" />
        <div className="shape shape-hello" aria-hidden="true"><i /><i /></div>
        <div className="intro">
          <h1 data-text><span>Hello! I’m Marcus</span></h1>
          <p data-text>
            <span>
              I’m an organic chemist who trained at <a href="https://jacobsengroup.sites.fas.harvard.edu/" target="_blank" rel="noopener noreferrer">Harvard</a>,
              currently doing a postdoc in physical electrochemistry at <a href="https://www.interphases.org/" target="_blank" rel="noopener noreferrer">MIT</a>.
            </span>
          </p>
          <p className="links"><a href="/about/">About and CV</a></p>
        </div>
      </section>

      {SECTIONS.map(({ id, title, subtitle }) => [
        <section key={id} className="panel divider" id={id} data-panel={id}>
          <span className="veil" aria-hidden="true" />
          <div className={`shape shape-${id}`} aria-hidden="true"><i /><i /></div>
          <div className="heading">
            <h2 data-text><span>{title}</span></h2>
            {subtitle && <p data-text><span>{subtitle}</span></p>}
          </div>
        </section>,
        ...posts.filter(p => p.meta.category === id).map((p, i) => <Item key={p.slug} post={p} tint={id === 'literature' ? 2 : i} />),
      ])}
    </Track>
  )
}
