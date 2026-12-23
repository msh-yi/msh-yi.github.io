// src/components/home/Track.tsx
'use client'

import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { HORIZONTAL, REDUCED, mod, scroll } from './scroll'

const SECTIONS = [
  { id: 'publications', label: 'Publications' },
  { id: 'blog', label: 'Blog' },
  { id: 'literature', label: 'Literature' },
]

const OUTSIDE = [
  { label: 'GitHub', href: 'https://github.com/msh-yi' },
  { label: 'Scholar', href: 'https://scholar.google.com/citations?user=d1w_uMAAAAAJ&hl=en' },
  { label: 'ORCID', href: 'https://orcid.org/0000-0001-5691-4459' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/marcus-sak' },
  { label: 'X', href: 'https://x.com/msh_yi' },
  { label: 'Email', href: 'mailto:marcussa@mit.edu', title: 'marcussa@mit.edu' },
]

interface Slot { el: HTMLElement; left: number; width: number }

// Wide screens: panels loop endlessly sideways, moved by wheel, drag, swipe or
// arrow keys. Small screens: the same panels stack and scroll normally.
export default function Track({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)
  const goTo = useRef<(el: HTMLElement) => void>(() => {})
  const [section, setSection] = useState('hello')
  const [linksOpen, setLinksOpen] = useState(false)

  useEffect(() => {
    const root = stage.current
    if (!root) return
    const wide = window.matchMedia(HORIZONTAL)
    const reduced = window.matchMedia(REDUCED)
    const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-panel]'))
    const dialogOpen = () => Boolean(document.querySelector('dialog[open]'))

    const sideways = () => {
      const off = new AbortController()
      const on = { signal: off.signal }
      let slots: Slot[] = []
      let total = 1, vw = 1, frame = 0, target = scroll.x, current = ''
      let started = false

      const measure = () => {
        vw = root.clientWidth
        let left = 0
        slots = panels.map(el => {
          const slot = { el, left, width: el.offsetWidth }
          left += slot.width
          return slot
        })
        total = left
      }

      const centre = (s: Slot) => s.left + s.width / 2 - vw / 2
      const shortest = (to: number) => {
        const d = mod(to - target, total)
        return d > total / 2 ? d - total : d
      }
      const nearest = () => slots.reduce((best, s) =>
        Math.abs(shortest(centre(s))) < Math.abs(shortest(centre(best))) ? s : best)

      const render = () => {
        let closest = Infinity, name = current
        for (const s of slots) {
          const x = mod(s.left - scroll.x + s.width, total) - s.width
          s.el.style.transform = `translate3d(${x}px,0,0)`
          const away = x + s.width / 2 - vw / 2
          s.el.style.setProperty('--away', String(Math.max(-vw, Math.min(vw, away))))
          if (Math.abs(away) < closest) {
            closest = Math.abs(away)
            name = s.el.dataset.panel || name
          }
        }
        if (name !== current) {
          current = name
          setSection(name)
        }
      }

      const tick = () => {
        const before = scroll.x
        scroll.x += (target - scroll.x) * (reduced.matches ? 1 : 0.1)
        if (Math.abs(target - scroll.x) < 0.05) scroll.x = target
        scroll.velocity = scroll.x - before
        if (scroll.velocity !== 0) render()
        frame = requestAnimationFrame(tick)
      }

      const show = (el: HTMLElement, instant = false) => {
        const slot = slots.find(s => s.el === el)
        if (!slot) return
        target += shortest(centre(slot))
        if (instant) { scroll.x = target; render() }
      }
      goTo.current = show

      root.addEventListener('wheel', e => {
        if (e.ctrlKey || dialogOpen()) return
        e.preventDefault()
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
        target += delta * (e.deltaMode === 1 ? 30 : 1.1)
      }, { ...on, passive: false })

      // Drag from empty space; a mouse on text still selects it.
      let drag: { id: number; x: number; from: number; speed: number; moved: boolean } | null = null
      let dragged = false
      root.addEventListener('pointerdown', e => {
        const el = e.target as HTMLElement
        if (e.button !== 0 || el.closest('dialog, nav')) return
        if (e.pointerType === 'mouse' && el.closest('a, button, [data-text]')) return
        drag = { id: e.pointerId, x: e.clientX, from: e.clientX, speed: 0, moved: false }
      }, on)
      window.addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.id) return
        const dx = e.clientX - drag.x
        if (!drag.moved && Math.abs(e.clientX - drag.from) < 6) return
        drag.moved = true
        root.dataset.dragging = ''
        drag.x = e.clientX
        drag.speed = dx
        target -= dx * 1.4
      }, on)
      const release = () => {
        if (drag?.moved) {
          target -= drag.speed * 8
          dragged = true
          setTimeout(() => { dragged = false }, 0)
        }
        delete root.dataset.dragging
        drag = null
      }
      window.addEventListener('pointerup', release, on)
      // Letting go of a drag over a link should not follow it.
      root.addEventListener('click', e => {
        if (dragged) { e.preventDefault(); e.stopPropagation() }
      }, { ...on, capture: true })
      window.addEventListener('pointercancel', release, on)

      window.addEventListener('keydown', e => {
        if (dialogOpen() || e.metaKey || e.ctrlKey || e.altKey) return
        const onControl = (e.target as HTMLElement).closest?.('a, button')
        const step = ['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !onControl) ? 1
          : ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0
        if (step) {
          e.preventDefault()
          show(slots[mod(slots.indexOf(nearest()) + step, slots.length)].el)
        } else if (e.key === 'Home') {
          e.preventDefault()
          show(slots[0].el)
        }
      }, on)

      // Keep keyboard focus on screen when tabbing through links.
      root.addEventListener('focusin', e => {
        const el = e.target as HTMLElement
        const panel = el.closest<HTMLElement>('[data-panel]')
        if (panel && !el.closest('dialog') && el.matches(':focus-visible')) show(panel)
      }, on)

      const resize = new ResizeObserver(() => {
        const keep = started ? nearest().el : null
        measure()
        const hash = decodeURIComponent(location.hash.slice(1))
        const linked = !started && hash ? document.getElementById(hash)?.closest<HTMLElement>('[data-panel]') : null
        started = true
        if (linked || keep) show((linked || keep)!, true)
        else render()
      })

      root.dataset.sideways = ''
      measure()
      resize.observe(root)
      frame = requestAnimationFrame(tick)

      return () => {
        cancelAnimationFrame(frame)
        resize.disconnect()
        off.abort()
        delete root.dataset.sideways
        panels.forEach(el => { el.style.transform = ''; el.style.removeProperty('--away') })
        scroll.x = scroll.velocity = 0
      }
    }

    const stacked = () => {
      goTo.current = el => el.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' })
      const seen = new IntersectionObserver(entries => {
        for (const e of entries) if (e.isIntersecting) setSection((e.target as HTMLElement).dataset.panel || 'hello')
      }, { rootMargin: '-45% 0px -50% 0px' })
      panels.forEach(el => seen.observe(el))
      let last = window.scrollY
      const onScroll = () => {
        scroll.velocity = (window.scrollY - last) / 4
        scroll.x = last = window.scrollY
      }
      const calm = setInterval(() => { scroll.velocity *= 0.5 }, 120)
      window.addEventListener('scroll', onScroll, { passive: true })
      return () => {
        seen.disconnect()
        clearInterval(calm)
        window.removeEventListener('scroll', onScroll)
      }
    }

    let stop = wide.matches ? sideways() : stacked()
    const swap = () => { stop(); stop = wide.matches ? sideways() : stacked() }
    wide.addEventListener('change', swap)
    return () => { wide.removeEventListener('change', swap); stop() }
  }, [])

  const jump = useCallback((id: string) => (e: React.MouseEvent) => {
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    goTo.current(el)
    window.history.replaceState(null, '', `#${id}`)
  }, [])

  return (
    <div ref={stage} className="home" data-section={section}>
      {children}

      <nav className="corner corner-left" aria-label="Sections">
        <a className="name" href="#hello" onClick={jump('hello')} data-shown={section !== 'hello' || undefined}>Marcus Sak</a>
        <ul>
          <li><a href="/about/">About</a></li>
          {SECTIONS.map(s => (
            <li key={s.id}>
              <a href={`#${s.id}`} onClick={jump(s.id)} aria-current={section === s.id || undefined}>{s.label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <nav className="corner corner-right" aria-label="Elsewhere" data-open={linksOpen || undefined}>
        <button type="button" aria-expanded={linksOpen} onClick={() => setLinksOpen(open => !open)}>
          Links <span aria-hidden="true">{linksOpen ? '×' : '↗'}</span>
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
    </div>
  )
}
