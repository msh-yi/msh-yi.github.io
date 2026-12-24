// src/components/fun/Pantry.tsx
'use client'

import { useEffect, useRef } from 'react'
import { REDUCED, clamp } from '../home/scroll'

// Ingredients that spill out of the jar and pile up at the bottom of the
// window. The cursor and scrolling knock them about.
const POUR = 'pantry-pour'
export const pour = (x: number, y: number) => window.dispatchEvent(new CustomEvent(POUR, { detail: { x, y } }))

const HOT = '#ea0f4b', BLUE = '#7fa6ff', YELLOW = '#ffc226', CORAL = '#ff6b4a', MINT = '#35c98b', WHITE = '#fff', TAN = '#e9b873'
type Part = [path: string, fill?: string]

// Each on a 64 by 64 square
const THINGS: Part[][] = [
  // strawberry
  [['M32 59Q7 42 13 21Q32 11 51 21Q57 42 32 59Z', HOT], ['M12 21Q22 7 31 17Q42 6 52 21Q41 30 32 23Q23 31 12 21Z', MINT], ['M24 36v3M40 36v3M32 45v3']],
  // fried egg
  [['M9 35Q5 14 25 14Q40 3 51 18Q65 31 53 45Q44 61 28 53Q12 53 9 35Z', WHITE], ['M22 33Q23 23 33 23Q43 24 43 34Q42 44 32 44Q22 43 22 33Z', YELLOW]],
  // carrot
  [['M19 20Q11 14 10 5M20 18Q21 9 28 5M18 21Q9 21 4 16'], ['M17 19Q34 11 43 25Q48 41 56 59Q36 53 23 43Q9 31 17 19Z', CORAL], ['M30 24l-5 5M38 34l-5 5']],
  // corn
  [['M32 58Q15 42 20 18Q32 2 44 18Q49 42 32 58Z', YELLOW], ['M32 14v26M22 24h20M22 34h20'], ['M32 60Q7 54 11 28Q25 38 32 60Z', MINT], ['M32 60Q57 54 53 28Q39 38 32 60Z', MINT]],
  // chilli
  [['M13 15Q8 11 8 4'], ['M12 15Q40 11 45 35Q46 51 58 56Q31 62 23 38Q20 27 11 25Q7 19 12 15Z', HOT]],
  // mushroom
  [['M23 36Q26 48 21 57Q32 62 43 57Q38 48 41 36Z', WHITE], ['M7 35Q9 8 32 7Q55 8 57 35Q32 43 7 35Z', CORAL], ['M22 21a3 3 0 1 0 .1 0M40 18a3 3 0 1 0 .1 0M45 29a2 2 0 1 0 .1 0']],
  // cookie
  [['M32 7Q57 8 57 32Q56 57 31 57Q7 56 7 31Q8 8 32 7Z', TAN], ['M22 21a3 3 0 1 0 .1 0M40 18a2 2 0 1 0 .1 0M43 35a3 3 0 1 0 .1 0M26 40a3 3 0 1 0 .1 0']],
  // banana
  [['M10 13Q11 52 48 56Q58 55 57 47Q31 42 19 11Q12 6 10 13Z', YELLOW]],
  // benzene
  [['M32 6L55 19V45L32 58L9 45V19Z', WHITE], ['M32 14L48 23M48 41L32 50M16 41V23']],
  // flask
  [['M25 7V26L9 54Q10 60 17 60H47Q54 60 55 54L39 26V7Z', WHITE], ['M19 38H45L54 54Q53 59 47 59H17Q11 59 10 54Z', BLUE], ['M21 7H43']],
]

interface Thing { kind: number; x: number; y: number; vx: number; vy: number; r: number; turn: number; spin: number; wait: number }

export default function Pantry() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const still = window.matchMedia(REDUCED).matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0, h = 0, frame = 0, last = 0, quiet = 0, lastY = window.scrollY
    let things: Thing[] = []
    const pointer = { x: -999, y: -999, vx: 0, vy: 0 }

    // Painted once, then only moved about
    const pictures = THINGS.map(parts => {
      const c = document.createElement('canvas')
      c.width = c.height = 72 * dpr
      const g = c.getContext('2d')
      if (!g) return c
      g.scale(dpr, dpr)
      g.translate(4, 4)
      g.lineWidth = 3
      g.lineCap = g.lineJoin = 'round'
      g.strokeStyle = '#111'
      for (const [d, fill] of parts) {
        const path = new Path2D(d)
        if (fill) { g.fillStyle = fill; g.fill(path) }
        g.stroke(path)
      }
      return c
    })

    const paint = () => {
      ctx.clearRect(0, 0, w, h)
      for (const t of things) {
        if (t.wait > 0) continue
        const size = t.r * 2.55
        ctx.save()
        ctx.translate(t.x, t.y)
        ctx.rotate(t.turn)
        ctx.drawImage(pictures[t.kind], -size / 2, -size / 2, size, size)
        ctx.restore()
      }
    }

    const step = () => {
      let moving = false
      for (const t of things) {
        if (t.wait > 0) { t.wait--; moving = true; continue }
        const px = t.x - pointer.x, py = t.y - pointer.y, d = Math.hypot(px, py) || 1
        const push = d < t.r + 26 ? 1 : 0
        if (push) {
          t.vx += (px / d) * 0.9 + pointer.vx * 0.12
          t.vy += (py / d) * 0.5 + pointer.vy * 0.12
        }
        t.vy += 0.42
        t.vx = clamp(t.vx * 0.99, -16, 16)
        t.vy = clamp(t.vy, -18, 18)
        t.x += t.vx
        t.y += t.vy
        t.turn += t.spin
        if (t.x < t.r || t.x > w - t.r) { t.x = clamp(t.x, t.r, w - t.r); t.vx *= -0.5 }
      }
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < things.length; i++) {
          const a = things[i]
          if (a.wait > 0) continue
          for (let j = i + 1; j < things.length; j++) {
            const b = things[j]
            if (b.wait > 0) continue
            const x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y) || 1, gap = a.r + b.r - d
            if (gap <= 0) continue
            const nx = x / d, ny = y / d
            a.x -= nx * gap * 0.5; a.y -= ny * gap * 0.5
            b.x += nx * gap * 0.5; b.y += ny * gap * 0.5
            const into = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
            if (into < 0) {
              const k = into * 0.6
              a.vx += nx * k; a.vy += ny * k
              b.vx -= nx * k; b.vy -= ny * k
            }
          }
          a.x = clamp(a.x, a.r, w - a.r)
          if (a.y > h - a.r) {
            a.y = h - a.r
            if (a.vy > 0) a.vy *= a.vy > 2 ? -0.32 : 0
            a.vx *= 0.93
            a.spin = a.vx / a.r // rolls along the floor
          }
        }
      }
      for (const t of things) {
        t.spin = clamp(t.spin * 0.97, -0.25, 0.25)
        if (Math.abs(t.vx) + Math.abs(t.vy) > 0.9) moving = true
      }
      pointer.vx *= 0.7
      pointer.vy *= 0.7
      quiet = moving ? 0 : quiet + 1
    }

    const tick = (now: number) => {
      const steps = Math.min(3, Math.round((now - last) / (1000 / 60)))
      if (steps > 0) {
        last = now
        for (let i = 0; i < steps; i++) step()
        paint()
      }
      // Rest once everything has settled
      frame = quiet > 40 ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => {
      if (still) {
        for (let i = 0; i < 500; i++) step()
        paint()
        return
      }
      quiet = 0
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick) }
    }

    const add = (count: number, place: () => Partial<Thing>) => {
      const small = w < 900
      for (let i = 0; i < count; i++) {
        things.push({
          kind: Math.floor(Math.random() * THINGS.length), x: 0, y: 0, vx: 0, vy: 0, r: (small ? 15 : 20) * (0.9 + Math.random() * 0.4),
          turn: Math.random() * 6, spin: (Math.random() - 0.5) * 0.2, wait: i * 3, ...place(),
        })
      }
      things = things.slice(small ? -26 : -48) // the oldest make room
      wake()
    }

    const poured = (e: Event) => {
      const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail
      add(w < 900 ? 9 : 14, () => ({ x: x + (Math.random() - 0.5) * 30, y, vx: (Math.random() - 0.5) * 13, vy: -6 - Math.random() * 8 }))
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (pointer.x > -999) {
        pointer.vx = clamp(e.clientX - pointer.x, -30, 30)
        pointer.vy = clamp(e.clientY - pointer.y, -30, 30)
      }
      pointer.x = e.clientX
      pointer.y = e.clientY
      if (!still && things.some(t => Math.hypot(t.x - pointer.x, t.y - pointer.y) < t.r + 40)) wake()
    }
    const leave = () => { pointer.x = pointer.y = -999 }
    const scrolled = () => {
      const by = window.scrollY - lastY
      lastY = window.scrollY
      if (still || !things.length) return
      for (const t of things) {
        t.vy -= Math.min(5, Math.abs(by) * 0.05) * Math.random()
        t.vx += clamp(by * 0.02, -2, 2) * (Math.random() - 0.5)
      }
      wake()
    }
    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      paint()
      if (things.length) wake()
    }

    resize()
    add(w < 900 ? 4 : 7, () => ({ x: 30 + Math.random() * (w - 60), y: -40 - Math.random() * 200 }))
    window.addEventListener(POUR, poured)
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', scrolled, { passive: true })
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('mouseleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener(POUR, poured)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', scrolled)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('mouseleave', leave)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="bg pantry" />
}
