// src/components/home/Track.tsx
'use client'

import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import Corners from './Corners'
import { HORIZONTAL, REDUCED, mod, scroll } from './scroll'

interface Slot { el: HTMLElement; left: number; width: number }

// Wide screens: panels loop endlessly sideways, moved by wheel, drag, swipe or
// arrow keys. Small screens: the same panels stack, one per screen, and snap.
export default function Track({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)
  const goTo = useRef<(el: HTMLElement) => void>(() => {})
  const [section, setSection] = useState('hello')

  useEffect(() => {
    const root = stage.current
    if (!root) return
    const wide = window.matchMedia(HORIZONTAL)
    const reduced = window.matchMedia(REDUCED)
    const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-panel]'))
    const dialogOpen = () => Boolean(document.querySelector('dialog[open]'))

    // The panel at the centre of the window is the current one; site.css fades the rest.
    let current: HTMLElement | null = null
    const enter = (el: HTMLElement) => {
      if (el === current) return
      current?.removeAttribute('data-current')
      current = el
      el.dataset.current = ''
      setSection(el.dataset.panel || 'hello')
    }

    const sideways = () => {
      const off = new AbortController()
      const on = { signal: off.signal }
      let slots: Slot[] = []
      let total = 1, vw = 1, frame = 0, target = scroll.x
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
        for (const s of slots) {
          const x = mod(s.left - scroll.x + s.width, total) - s.width
          s.el.style.transform = `translate3d(${x}px,0,0)`
          const away = x + s.width / 2 - vw / 2
          s.el.style.setProperty('--away', String(Math.max(-vw, Math.min(vw, away))))
          if (x <= vw / 2 && x + s.width > vw / 2) enter(s.el)
        }
      }

      const tick = () => {
        const before = scroll.x
        scroll.x += (target - scroll.x) * (reduced.matches ? 1 : 0.1)
        if (Math.abs(target - scroll.x) < 0.05) scroll.x = target
        if (scroll.x !== before) render()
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
        scroll.x = 0
      }
    }

    // Small screens: one cell per screen. The stylesheet does the snapping; here each
    // cell is told how far off screen it is, so the fade follows the finger.
    const stacked = () => {
      const fade = () => {
        const height = root.clientHeight
        let most = -1, front = panels[0]
        for (const el of panels) {
          const top = el.offsetTop - root.scrollTop, size = el.offsetHeight
          const seen = Math.max(0, Math.min(height, top + size) - Math.max(0, top)) / Math.min(height, size)
          el.style.setProperty('--dim', (1 - Math.min(1, seen)).toFixed(3))
          if (seen > most) { most = seen; front = el }
        }
        enter(front)
      }
      goTo.current = el => {
        const far = Math.abs(el.offsetTop - root.scrollTop) > root.clientHeight * 2
        el.scrollIntoView({ behavior: far || reduced.matches ? 'instant' : 'smooth' })
      }
      const hash = decodeURIComponent(location.hash.slice(1))
      const linked = hash && document.getElementById(hash)?.closest<HTMLElement>('[data-panel]')
      if (linked) linked.scrollIntoView({ behavior: 'instant' })
      fade()
      root.addEventListener('scroll', fade, { passive: true })
      const resize = new ResizeObserver(fade)
      resize.observe(root)
      return () => {
        root.removeEventListener('scroll', fade)
        resize.disconnect()
        panels.forEach(el => el.style.removeProperty('--dim'))
        root.scrollTop = 0
      }
    }

    root.dataset.live = ''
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
    <div ref={stage} className="site track" data-section={section}>
      {children}
      <Corners section={section} jump={jump} />
    </div>
  )
}
