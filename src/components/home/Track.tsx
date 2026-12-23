// src/components/home/Track.tsx
'use client'

import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import Corners from './Corners'
import { HORIZONTAL, REDUCED, clamp, mod, scroll } from './scroll'

// lo and hi are the resting positions of a cell. They differ only when a cell
// is larger than the window, which then scrolls freely between them.
interface Cell { el: HTMLElement; parts: HTMLElement[]; start: number; size: number; lo: number; hi: number; reach: number }

const STIFFNESS = 8.5 // of the spring that settles a cell, per second; lower is slower
const PULL = 0.14 // share of the window to drag before moving on
const FLICK = 300 // px per second that counts as a flick

// Cells that always come to rest in place. Wide screens lay them out sideways in
// an endless loop, small screens stack them. Wheel, swipe, drag and arrow keys
// each move one cell, and a critically damped spring slides it in.
export default function Track({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)
  const goTo = useRef<(el: HTMLElement, instant?: boolean) => void>(() => {})
  const [section, setSection] = useState('hello')

  useEffect(() => {
    const root = stage.current
    if (!root) return
    const wide = window.matchMedia(HORIZONTAL)
    const reduced = window.matchMedia(REDUCED)
    const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-panel]'))
    const dialogOpen = () => Boolean(document.querySelector('dialog[open]'))

    const run = (sideways: boolean) => {
      const off = new AbortController()
      const on = { signal: off.signal }
      const axis = sideways ? 'x' : 'y'
      const count = panels.length
      let cells: Cell[] = []
      let total = 1, view = 1
      let at = 0 // current cell; when looping it keeps counting past the ends
      let pos = 0, target = 0, speed = 0
      let frame = 0, last = 0, ready = false, shown: Cell | null = null

      const measure = () => {
        view = sideways ? root.clientWidth : root.clientHeight
        let start = 0
        cells = panels.map(el => {
          const size = sideways ? el.offsetWidth : el.offsetHeight
          const spare = view - size
          const lo = Math.round(spare >= 0 ? start - spare / 2 : start)
          const cell = { el, parts: Array.from(el.children) as HTMLElement[], start, size, lo, hi: Math.round(Math.max(lo, start - spare)), reach: 1 }
          start += size
          return cell
        })
        total = start
        cells.forEach((c, i) => {
          const next = cells[(i + 1) % count], before = cells[mod(i - 1, count)]
          c.reach = Math.min(mod(next.lo - c.hi, total), mod(c.lo - before.hi, total)) || view
        })
      }

      const cellAt = (k: number) => cells[mod(k, count)]
      const lap = (k: number) => Math.floor(k / count) * total
      const low = (k: number) => cellAt(k).lo + lap(k)
      const high = (k: number) => cellAt(k).hi + lap(k)
      const allowed = (k: number) => sideways ? k : clamp(k, 0, count - 1)
      const outside = (k: number, p: number) => p < low(k) ? p - low(k) : p > high(k) ? p - high(k) : 0

      const settle = (k: number, near = low(k)) => {
        at = allowed(k)
        target = clamp(near, low(at), high(at))
      }
      // On to the next cell from its near side
      const turn = (way: number) => {
        const k = at + way
        if (allowed(k) === k) settle(k, way > 0 ? low(k) : high(k))
      }
      const show = (el: HTMLElement, instant = false) => {
        const i = panels.indexOf(el)
        if (i < 0) return
        const step = sideways ? mod(i - at + count / 2, count) - count / 2 : i - at
        settle(at + Math.round(step))
        if (instant) { pos = target; speed = 0; render() }
      }
      goTo.current = show

      const render = () => {
        scroll[axis] = pos
        let front: Cell | null = null, closest = Infinity
        for (const c of cells) {
          const place = sideways ? mod(c.start - pos + c.size, total) - c.size : c.start - pos
          const near = place < view * 1.5 && place + c.size > -view * 0.5
          c.el.style.transform = sideways ? `translate3d(${place}px,0,0)` : `translate3d(0,${place}px,0)`
          c.el.toggleAttribute('data-near', near)
          if (!near) continue
          // How far this cell is from resting, 0 to 1: it fades and darkens to match
          const here = c.start - place
          const away = Math.max(c.lo - here, here - c.hi, 0)
          const dim = Math.min(1, away / c.reach)
          for (const part of c.parts) {
            if (part.classList.contains('veil')) part.style.opacity = String(dim)
            else part.style.opacity = String(1 - 0.65 * dim)
            if (sideways && part.classList.contains('shape')) {
              part.style.transform = `translate3d(${(place + c.size / 2 - view / 2) * 0.12}px,0,0)`
            }
          }
          if (away < closest) { closest = away; front = c }
        }
        if (front && front !== shown) {
          shown = front
          setSection(front.el.dataset.panel || 'hello')
        }
      }

      // Drag from empty space, or swipe anywhere; a mouse on text still selects it.
      let drag: { id: number; from: number; line: number; time: number; begin: number; moved: boolean } | null = null
      let dragged = false

      const tick = (now: number) => {
        frame = requestAnimationFrame(tick)
        const dt = Math.min(0.04, (now - last) / 1000)
        last = now
        if (drag?.moved || (pos === target && !speed)) return
        if (reduced.matches) {
          pos = target
          speed = 0
        } else {
          const gap = pos - target, push = speed + gap * STIFFNESS, fall = Math.exp(-STIFFNESS * dt)
          pos = target + (gap + push * dt) * fall
          speed = (speed - push * STIFFNESS * dt) * fall
          if (Math.abs(pos - target) < 0.2 && Math.abs(speed) < 6) { pos = target; speed = 0 }
        }
        render()
      }

      // One cell per wheel gesture. A trackpad keeps sending ever smaller events
      // after the fingers lift, so only a pause or a fresh push counts as new.
      let pushed = 0, usual = 0, lastWheel = 0, lastStep = 0
      root.addEventListener('wheel', e => {
        if (e.ctrlKey || dialogOpen()) return
        e.preventDefault()
        const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
        const delta = raw * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? view : 1), force = Math.abs(delta)
        const now = performance.now()
        const fresh = now - lastWheel > 160
        const steady = force >= 60 && force >= usual * 0.98
        lastWheel = now
        if (fresh) pushed = usual = 0
        const again = force > usual * 1.4 + 6
        usual = usual ? usual * 0.7 + force * 0.3 : force
        const way = Math.sign(delta)
        const room = way > 0 ? high(at) - target : target - low(at)
        if (room > 1 && now - lastStep > 500) { settle(at, target + delta); return }
        if (!fresh && now - lastStep < 480) return
        if (!fresh && lastStep && now - lastStep < 1600 && !steady && !again) return
        if (Math.sign(pushed) !== way) pushed = 0
        pushed += delta
        if (Math.abs(pushed) < 24) return
        pushed = 0
        lastStep = now
        turn(way)
      }, { ...on, passive: false })

      const point = (e: PointerEvent) => sideways ? e.clientX : e.clientY
      root.addEventListener('pointerdown', e => {
        const el = e.target as HTMLElement
        if (drag) { drop(false); return } // a second finger means a pinch
        if (e.button !== 0 || el.closest('dialog, nav')) return
        if (e.pointerType === 'mouse' && el.closest('a, button, [data-text]')) return
        drag = { id: e.pointerId, from: point(e), line: 0, time: e.timeStamp, begin: pos, moved: false }
      }, on)
      window.addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.id) return
        const now = point(e)
        if (!drag.moved) {
          if (Math.abs(now - drag.from) < 6) return
          drag.moved = true
          drag.from += Math.sign(now - drag.from) * 6
          drag.line = drag.from
          drag.begin = pos
          speed = 0
          root.dataset.dragging = ''
        }
        const dt = Math.max(1, e.timeStamp - drag.time) / 1000
        speed = speed * 0.4 + ((drag.line - now) / dt) * 0.6
        drag.line = now
        drag.time = e.timeStamp
        pos = drag.begin + drag.from - now
        if (!sideways) {
          // Past either end it gives a little, then springs back
          const end = high(count - 1)
          if (pos < 0) pos *= 0.3
          else if (pos > end) pos = end + (pos - end) * 0.3
        }
        render()
      }, on)

      const drop = (follow: boolean, time = 0) => {
        if (drag?.moved) {
          if (time - drag.time > 90) speed = 0
          let to = at
          for (const k of [at - 2, at - 1, at + 1, at + 2]) {
            if (allowed(k) === k && Math.abs(outside(k, pos)) < Math.abs(outside(to, pos))) to = k
          }
          const over = outside(at, pos)
          if (follow && to === at && over && Math.abs(speed) > FLICK) {
            if (Math.sign(speed) === Math.sign(over)) to = at + Math.sign(over)
          } else if (follow && to === at && Math.abs(over) > view * PULL) to = at + Math.sign(over)
          settle(to, pos + speed * 0.25)
          // Carry the finger's speed over, but never so much that it overshoots
          const most = Math.abs(target - pos) * STIFFNESS
          speed = Math.sign(speed) === Math.sign(target - pos) ? clamp(speed, -most, most) : 0
          dragged = true
          setTimeout(() => { dragged = false }, 0)
        }
        delete root.dataset.dragging
        drag = null
      }
      window.addEventListener('pointerup', e => { if (e.pointerId === drag?.id) drop(true, e.timeStamp) }, on)
      window.addEventListener('pointercancel', e => { if (e.pointerId === drag?.id) drop(false) }, on)
      // Letting go of a drag over a link should not follow it.
      root.addEventListener('click', e => {
        if (dragged) { e.preventDefault(); e.stopPropagation() }
      }, { ...on, capture: true })

      window.addEventListener('keydown', e => {
        if (dialogOpen() || e.metaKey || e.ctrlKey || e.altKey) return
        const onControl = (e.target as HTMLElement).closest?.('a, button')
        const step = ['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !onControl) ? 1
          : ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0
        if (!step && e.key !== 'Home') return
        e.preventDefault()
        if (!step) show(panels[0])
        else if (step > 0 ? high(at) - target > 1 : target - low(at) > 1) settle(at, target + step * view * 0.7)
        else turn(step)
      }, on)

      // Keep keyboard focus on screen when tabbing through links.
      root.addEventListener('focusin', e => {
        const el = e.target as HTMLElement
        const panel = el.closest<HTMLElement>('[data-panel]')
        if (panel && !el.closest('dialog') && el.matches(':focus-visible')) show(panel)
      }, on)

      const resize = new ResizeObserver(() => {
        measure()
        at = mod(at, count)
        if (!ready) {
          ready = true
          const hash = decodeURIComponent(location.hash.slice(1))
          const linked = hash ? document.getElementById(hash)?.closest<HTMLElement>('[data-panel]') : null
          if (linked) at = panels.indexOf(linked)
        }
        settle(at)
        pos = target
        speed = 0
        render()
      })

      root.dataset.live = ''
      measure() // so a key or click that beats the observer finds the cells
      resize.observe(root)
      panels.forEach(el => resize.observe(el))
      frame = requestAnimationFrame(tick)

      return () => {
        cancelAnimationFrame(frame)
        resize.disconnect()
        off.abort()
        delete root.dataset.live
        delete root.dataset.dragging
        for (const { el, parts } of cells) {
          el.style.transform = ''
          parts.forEach(part => { part.style.opacity = part.style.transform = '' })
        }
        scroll.x = scroll.y = 0
        return shown?.el
      }
    }

    let stop = run(wide.matches)
    const swap = () => {
      const from = stop()
      stop = run(wide.matches)
      if (from) requestAnimationFrame(() => requestAnimationFrame(() => goTo.current(from, true)))
    }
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
