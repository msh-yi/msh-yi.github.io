// src/app/(landing)/page.tsx
import type { Metadata } from 'next'
import '@fontsource-variable/instrument-sans/wdth.css'
import './home.css'
import Background from '@/components/home/Background'
import Item from '@/components/home/Item'
import Spill from '@/components/home/Spill'
import Track from '@/components/home/Track'
import { getAllPosts } from '@/lib/posts'

export const metadata: Metadata = {
  title: 'Marcus Sak',
  description: 'Marcus Sak, postdoc in physical electrochemistry at MIT: publications, blog and literature talks.',
}

// Prototype: two items per section. Remove this list to show everything.
const PROTOTYPE = [
  '2025-12-06-coop', '2024-07-18-arbuzov',
  '2025-10-18-multicat', '2025-03-07-low-temp-NMR',
  '2024-04-02-lit-kochi', '2023-06-06-lit-enz',
]

const SECTIONS = [
  { id: 'publications', title: 'Publications' },
  { id: 'blog', title: 'Blog' },
  { id: 'literature', title: 'Literature' },
] as const

export default async function HomePage() {
  const posts = (await getAllPosts()).filter(p => PROTOTYPE.includes(p.slug))

  return (
    <Track>
      <Background />

      <section className="panel hello" id="hello" data-panel="hello">
        <Spill />
        <div className="shape shape-hello" aria-hidden="true"><i /><i /></div>
        <div className="intro">
          <h1 data-text><span>Hello, I’m Marcus.</span></h1>
          <p data-text>
            <span>
              I’m a postdoc in physical electrochemistry at <a href="https://www.interphases.org/" target="_blank" rel="noopener noreferrer">MIT</a>.
              Previously I was an organic chemist at <a href="https://jacobsengroup.sites.fas.harvard.edu/" target="_blank" rel="noopener noreferrer">Harvard</a>.
            </span>
          </p>
          <p className="links"><a href="/about/">About</a><a href="/cv/">CV</a></p>
        </div>
      </section>

      {SECTIONS.map(({ id, title }) => [
        <section key={id} className="panel divider" id={id} data-panel={id}>
          <div className={`shape shape-${id}`} aria-hidden="true"><i /><i /></div>
          <h2 data-text><span>{title}</span></h2>
        </section>,
        ...posts.filter(p => p.meta.category === id).map(p => <Item key={p.slug} post={p} />),
      ])}
    </Track>
  )
}
