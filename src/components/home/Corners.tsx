// src/components/home/Corners.tsx
'use client'

import { MouseEvent, useState } from 'react'
import { FunWord, LoopArrow } from './Fun'

const SECTIONS = ['publications', 'blog', 'literature']

const OUTSIDE = [
  { label: 'github', href: 'https://github.com/msh-yi' },
  { label: 'scholar', href: 'https://scholar.google.com/citations?user=d1w_uMAAAAAJ&hl=en' },
  { label: 'orcid', href: 'https://orcid.org/0000-0001-5691-4459' },
  { label: 'linkedin', href: 'https://www.linkedin.com/in/marcus-sak' },
  { label: 'x', href: 'https://x.com/msh_yi' },
  { label: 'email', href: 'mailto:marcussa@mit.edu', title: 'marcussa@mit.edu' },
]

interface CornersProps {
  section: string
  jump?: (id: string) => (e: MouseEvent) => void // only on the home page
}

// Section links bottom left and outside links bottom right, on every page.
export default function Corners({ section, jump }: CornersProps) {
  const [open, setOpen] = useState(false)
  const to = (id: string) => ({ href: jump ? `#${id}` : `/#${id}`, onClick: jump?.(id) })

  return (
    <>
      <nav className="corner corner-left" aria-label="Sections">
        <a className="name" {...to('hello')}>Marcus Sak</a>
        <ul>
          <li><a href="/about/" aria-current={section === 'about' || undefined}>about</a></li>
          {SECTIONS.map(id => (
            <li key={id}><a {...to(id)} aria-current={section === id || undefined}>{id}</a></li>
          ))}
          <li className="fun-link">
            <a href="/fun/" aria-label="fun" aria-current={section === 'fun' || undefined}><FunWord /><LoopArrow /></a>
          </li>
        </ul>
      </nav>

      <nav className="corner corner-right" aria-label="Elsewhere" data-open={open || undefined}>
        <button type="button" aria-expanded={open} onClick={() => setOpen(o => !o)}>
          links <span aria-hidden="true">{open ? '×' : '↗'}</span>
        </button>
        <ul>
          {OUTSIDE.map(l => (
            <li key={l.label}>
              <a href={l.href} title={l.title} target={l.title ? undefined : '_blank'} rel="noopener noreferrer">
                {l.label} <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
