// src/components/home/Background.tsx
'use client'

import { useEffect, useRef } from 'react'
import { REDUCED, mod, scroll } from './scroll'

// Pairs of circles drift together, touch, release a small "product" and part
// again: cooperative catalysis, loosely. Scrolling pulls the pairs apart.
const BLUE = '#7fa6ff', YELLOW = '#ffc226', CORAL = '#ff6b4a', MINT = '#35c98b'

// x is in viewport widths, y in viewport heights, a and b are radii in px
const PAIRS = [
  { x: 0.10, y: 0.13, a: 30, b: 15, ca: YELLOW, cb: BLUE, depth: 0.22, period: 17, angle: 0.4 },
  { x: 0.46, y: 0.90, a: 44, b: 26, ca: MINT, cb: CORAL, depth: 0.4, period: 23, angle: -0.3 },
  { x: 0.78, y: 0.09, a: 20, b: 34, ca: CORAL, cb: YELLOW, depth: 0.3, period: 19, angle: 2.6 },
  { x: 1.12, y: 0.84, a: 18, b: 12, ca: BLUE, cb: YELLOW, depth: 0.16, period: 14, angle: 1.1 },
  { x: 1.38, y: 0.12, a: 38, b: 22, ca: MINT, cb: BLUE, depth: 0.36, period: 21, angle: -0.7 },
]
const SPAN = 1.6

export default function Background() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduced = window.matchMedia(REDUCED)
    const hello = document.getElementById('hello')
    let w = 0, h = 0, frame = 0, spread = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const dot = (x: number, y: number, r: number, colour: string) => {
      ctx.fillStyle = colour
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    const draw = (time: number) => {
      const t = reduced.matches ? 6 : time / 1000
      const pull = reduced.matches ? 0 : Math.min(Math.abs(scroll.velocity) * 2.2, 90)
      spread += (pull - spread) * 0.06
      // The hello panel has its own animation, so the circles grow in after it
      const box = hello?.getBoundingClientRect()
      const gone = box ? Math.min(1, Math.max(Math.abs(box.left) / w, Math.abs(box.top) / h)) : 1
      const size = (w < 900 ? 0.6 : Math.min(1.5, w / 1300)) * gone
      const span = SPAN * Math.max(w, 700)

      ctx.clearRect(0, 0, w, h)
      for (const p of size < 0.02 ? [] : w < 900 ? PAIRS.slice(0, 3) : PAIRS) {
        const a = p.a * size, b = p.b * size
        const cx = mod(p.x * Math.max(w, 700) - scroll.x * p.depth + 200, span) - 200
        const cy = p.y * h + Math.sin(t / 5 + p.x * 9) * 10
        const phase = mod(t / p.period + p.x, 1)
        // 1 when furthest apart, 0 while touching (the middle of the cycle)
        const apart = Math.max(0, Math.abs(phase - 0.5) * 2.6 - 0.3)
        const eased = apart * apart * (3 - 2 * Math.min(apart, 1))
        const gap = a + b + eased * 70 * size + spread
        const angle = p.angle + t / 14
        const ux = Math.cos(angle), uy = Math.sin(angle)
        const ax = cx - ux * gap * (b / (a + b)), ay = cy - uy * gap * (b / (a + b))
        dot(ax, ay, a, p.ca)
        dot(ax + ux * gap, ay + uy * gap, b, p.cb)

        const since = (phase - 0.5) / 0.3
        if (since > 0 && since < 1) {
          const reach = since * 90 * size
          dot(ax + ux * a - uy * reach, ay + uy * a + ux * reach, 6 * size * (1 - since), '#111')
        }
      }
      if (!reduced.matches) frame = requestAnimationFrame(draw)
    }

    const restart = () => {
      cancelAnimationFrame(frame)
      resize()
      frame = requestAnimationFrame(draw)
    }
    restart()
    window.addEventListener('resize', restart)
    reduced.addEventListener('change', restart)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', restart)
      reduced.removeEventListener('change', restart)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="bg" />
}
