// src/components/home/Spill.tsx
'use client'

import { useEffect, useRef } from 'react'
import { REDUCED, scroll } from './scroll'

// Little tetrahedral centres tumble out from behind the big circle, bounce off
// the small one and come to rest along the bottom. Each has four different
// arms, so half of them are the mirror image of the other half.
const COLOURS = ['#7fa6ff', '#ffc226', '#ff6b4a', '#35c98b']
const ARMS = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(v => v.map(n => n / Math.sqrt(3)))

type Matrix = number[]
interface Piece {
  x: number; y: number; vx: number; vy: number
  r: number; wait: number; spin: number
  axis: number[]; turn: Matrix; colours: string[]
}

const multiply = (a: Matrix, b: Matrix) =>
  a.map((_, i) => [0, 1, 2].reduce((sum, k) => sum + a[Math.floor(i / 3) * 3 + k] * b[k * 3 + (i % 3)], 0))

function rotation([x, y, z]: number[], angle: number): Matrix {
  const c = Math.cos(angle), s = Math.sin(angle), d = 1 - c
  return [
    c + x * x * d, x * y * d - z * s, x * z * d + y * s,
    y * x * d + z * s, c + y * y * d, y * z * d - x * s,
    z * x * d - y * s, z * y * d + x * s, c + z * z * d,
  ]
}

function randomAxis(tilt: number) {
  const a = Math.random() * Math.PI * 2
  const v = [Math.cos(a) * tilt, Math.sin(a) * tilt, 1]
  const n = Math.hypot(...v)
  return v.map(c => c / n)
}

export default function Spill() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    const [big, small] = canvas?.parentElement?.querySelectorAll<HTMLElement>('.shape-hello i') ?? []
    if (!canvas || !ctx || !big || !small) return
    const reduced = window.matchMedia(REDUCED)
    const pointer = { x: -999, y: -999, vx: 0, vy: 0 }
    const ball = { x: 0, y: 0, r: 0 }
    let pieces: Piece[] = []
    let w = 0, h = 0, frame = 0, last = 0, narrow = false

    const place = (el: HTMLElement) => {
      const box = canvas.getBoundingClientRect(), b = el.getBoundingClientRect()
      return { x: b.left - box.left + b.width / 2, y: b.top - box.top + b.height / 2, r: b.width / 2 }
    }

    const pour = () => {
      const from = place(big)
      const base = narrow ? 15 : Math.min(34, Math.max(22, w / 54))
      pieces = Array.from({ length: narrow ? 14 : 26 }, (_, i) => {
        const r = base * (0.8 + Math.random() * 0.45)
        // Swapping two arms gives the mirror image
        const [a, b, c, d] = COLOURS
        return {
          x: from.x + (Math.random() - 0.65) * from.r * 0.9,
          y: Math.max(from.y, 0) + from.r * 0.3,
          vx: narrow ? (Math.random() - 0.7) * 5 : -1 - Math.random() * 8,
          vy: Math.random() * 2,
          r, wait: 20 + i * 7, spin: (Math.random() - 0.5) * 0.2,
          axis: randomAxis(0.7), turn: rotation(randomAxis(3), Math.random() * 6),
          colours: i % 2 ? [b, a, c, d] : [a, b, c, d],
        }
      })
    }

    const step = () => {
      const floor = h - (narrow ? 54 : 14)
      // Keep the pieces between the two sets of corner links
      const edge = narrow ? 8 : 300
      const slosh = Math.max(-1.2, Math.min(1.2, scroll.velocity * 0.02))
      for (const p of pieces) {
        if (p.wait > 0) { p.wait--; continue }
        p.vy += 0.32
        p.vx -= slosh
        if (p.x < edge) p.vx += Math.min(0.8, (edge - p.x) * 0.02)
        if (p.x > w - edge) p.vx -= Math.min(0.8, (p.x - w + edge) * 0.02)

        const px = p.x - pointer.x, py = p.y - pointer.y, near = Math.hypot(px, py)
        if (near < p.r + 26) {
          p.vx += pointer.vx * 0.12 + (px / (near || 1)) * 0.5
          p.vy += pointer.vy * 0.12 - 0.3
        }

        p.x += p.vx
        p.y += p.vy

        const size = p.r * 0.86
        const bx = p.x - ball.x, by = p.y - ball.y, d = Math.hypot(bx, by) || 1
        if (d < ball.r + size) {
          const nx = bx / d, ny = by / d, into = p.vx * nx + p.vy * ny
          p.x = ball.x + nx * (ball.r + size)
          p.y = ball.y + ny * (ball.r + size)
          if (into < 0) { p.vx -= nx * into * 1.5; p.vy -= ny * into * 1.5 }
          p.spin = (p.vx * -ny + p.vy * nx) / size
        }
        if (p.y > floor - size) {
          p.y = floor - size
          p.vy = p.vy > 1.4 ? p.vy * -0.42 : 0
          p.vx *= 0.975
          p.spin = p.vx / size
        }
        if (Math.abs(p.vx) < 0.03) p.vx = 0
      }

      for (let i = 0; i < pieces.length; i++) {
        const a = pieces[i]
        if (a.wait > 0) continue
        for (let j = i + 1; j < pieces.length; j++) {
          const b = pieces[j]
          if (b.wait > 0) continue
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, reach = (a.r + b.r) * 0.84
          if (d >= reach) continue
          const nx = dx / d, ny = dy / d, push = (reach - d) * 0.4
          a.x -= nx * push; a.y -= ny * push
          b.x += nx * push; b.y += ny * push
          const into = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
          if (into < 0) {
            const k = into * 0.62
            a.vx += nx * k; a.vy += ny * k
            b.vx -= nx * k; b.vy -= ny * k
          }
          a.spin *= 0.96
          b.spin *= 0.96
        }
      }

      for (const p of pieces) if (p.wait <= 0 && Math.abs(p.spin) > 0.002) p.turn = multiply(rotation(p.axis, p.spin), p.turn)
      pointer.vx *= 0.8
      pointer.vy *= 0.8
    }

    const paint = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = 'round'
      for (const p of pieces) {
        if (p.wait > 0) continue
        const m = p.turn
        const arms = ARMS.map((v, i) => ({
          x: m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
          y: m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
          z: m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
          colour: p.colours[i],
        })).sort((a, b) => a.z - b.z)
        const centre = () => {
          ctx.fillStyle = '#111'
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r * 0.27, 0, Math.PI * 2)
          ctx.fill()
        }
        let centred = false
        for (const arm of arms) {
          if (!centred && arm.z > 0) { centre(); centred = true }
          const near = 1 + arm.z * 0.22, reach = p.r * 0.8 * near
          ctx.strokeStyle = arm.colour
          ctx.lineWidth = p.r * 0.42 * near
          ctx.beginPath()
          ctx.moveTo(p.x + arm.x * reach * 0.42, p.y + arm.y * reach * 0.42)
          ctx.lineTo(p.x + arm.x * reach, p.y + arm.y * reach)
          ctx.stroke()
        }
      }
    }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      Object.assign(ball, place(small))
      const steps = Math.min(3, Math.round((now - last) / (1000 / 60)))
      if (steps < 1) return
      last = now
      for (let i = 0; i < steps; i++) step()
      paint()
    }

    const start = () => {
      cancelAnimationFrame(frame)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      narrow = window.innerWidth < 900
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      Object.assign(ball, place(small))
      pour()
      if (reduced.matches) {
        for (let i = 0; i < 900; i++) step()
        paint()
      } else {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }

    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      const x = e.clientX - box.left, y = e.clientY - box.top
      if (pointer.x > -900) {
        pointer.vx = Math.max(-30, Math.min(30, x - pointer.x))
        pointer.vy = Math.max(-30, Math.min(30, y - pointer.y))
      }
      pointer.x = x
      pointer.y = y
    }

    // Pour again whenever the panel comes back into view
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start()
      else cancelAnimationFrame(frame)
    })
    seen.observe(canvas)
    let width = window.innerWidth
    const resize = () => {
      // Phones resize when their toolbar hides; only a new width matters there
      if (window.innerWidth === width && narrow) return
      width = window.innerWidth
      start()
    }
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move)
    reduced.addEventListener('change', start)
    return () => {
      cancelAnimationFrame(frame)
      seen.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      reduced.removeEventListener('change', start)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="spill" />
}
