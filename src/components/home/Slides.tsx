// src/components/home/Slides.tsx
'use client'

import { useEffect, useRef, useState } from 'react'

export default function Slides({ images, title }: { images: string[]; title: string }) {
  const strip = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  const go = (to: number) => {
    const el = strip.current
    if (!el) return
    const next = Math.max(0, Math.min(images.length - 1, to))
    el.scrollTo({ left: next * el.clientWidth, behavior: 'auto' })
    setIndex(next)
  }

  useEffect(() => {
    const el = strip.current
    if (!el) return
    const onScroll = () => { if (el.clientWidth) setIndex(Math.round(el.scrollLeft / el.clientWidth)) }
    const onKey = (e: KeyboardEvent) => {
      if (!el.closest('dialog')?.open) return
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (!step) return
      e.preventDefault()
      const now = Math.round(el.scrollLeft / el.clientWidth)
      el.scrollTo({ left: Math.max(0, now + step) * el.clientWidth, behavior: 'auto' })
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div className="slides">
      <div ref={strip} className="strip">
        {images.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer
          <img key={src} src={src} alt={`${title}, slide ${i + 1}`} width={1400} height={788} loading="lazy" draggable={false} />
        ))}
      </div>
      <div className="slide-bar">
        <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous slide">←</button>
        <input type="range" min={0} max={images.length - 1} value={index} onChange={e => go(Number(e.target.value))} aria-label="Slide" />
        <span>{index + 1} / {images.length}</span>
        <button type="button" onClick={() => go(index + 1)} disabled={index === images.length - 1} aria-label="Next slide">→</button>
      </div>
    </div>
  )
}
