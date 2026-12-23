// src/components/home/CvHint.tsx
'use client'

import { useEffect, useState } from 'react'
import { REDUCED } from './scroll'

// Says there is a CV further down, until it comes into view.
export default function CvHint() {
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const cv = document.getElementById('cv')
    if (!cv) return
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting || entry.boundingClientRect.top < 0), { rootMargin: '0px 0px -30% 0px' })
    watch.observe(cv)
    return () => watch.disconnect()
  }, [])

  return (
    <a className="cv-hint" href="#cv" data-seen={seen || undefined} tabIndex={seen ? -1 : undefined} onClick={e => {
      e.preventDefault()
      document.getElementById('cv')?.scrollIntoView({ behavior: window.matchMedia(REDUCED).matches ? 'auto' : 'smooth' })
      window.history.replaceState(null, '', '#cv')
    }}>
      cv <span aria-hidden="true">↓</span>
    </a>
  )
}
