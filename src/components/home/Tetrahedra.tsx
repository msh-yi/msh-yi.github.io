// src/components/home/Tetrahedra.tsx
'use client'

import { useEffect, useRef } from 'react'
import { REDUCED, scroll } from './scroll'

// Pale tetrahedral centres drifting behind the page. They sit on the page, so
// scrolling carries them along until the edge of the window catches them and
// sweeps them into the next panel. The cursor drives them away.
// Each has four different arms, so half are mirror images of the other half.
type V = [number, number, number]
const TINTS: V[] = [[196, 212, 255], [255, 226, 158], [255, 199, 186], [178, 234, 211]]
const DIRECTIONS: V[] = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(v => v.map(n => n / Math.sqrt(3)) as V)
const THICK = 0.2 // half the width of an arm, as a share of its length
const EASE = 0.022 // how quickly a push wears off

const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (v: V): V => { const n = Math.hypot(...v); return [v[0] / n, v[1] / n, v[2] / n] }

// Every arm is a square bar: eight corners and six faces with their normals.
const BARS = DIRECTIONS.map(d => {
  const u = unit(cross(d, Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), w = cross(d, u)
  const at = (t: number, a: number, b: number): V =>
    [0, 1, 2].map(i => d[i] * t + (u[i] * a + w[i] * b) * THICK) as V
  const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  const inner = ring.map(([a, b]) => at(THICK * 0.9, a, b)), outer = ring.map(([a, b]) => at(1, a, b))
  const flip = (v: V): V => [-v[0], -v[1], -v[2]]
  const faces: { corners: V[]; normal: V }[] = [
    { corners: outer, normal: d },
    { corners: inner, normal: flip(d) },
    ...[flip(w), u, w, flip(u)].map((normal, i) => {
      const j = (i + 1) % 4
      return { corners: [inner[i], inner[j], outer[j], outer[i]], normal }
    }),
  ]
  return { d, faces }
})

interface Piece {
  x: number; y: number; vx: number; vy: number; r: number
  heading: number; wait: number; tints: V[]
  swept: number // how far the edge of the window has pushed it
  axis: V; turn: number[]
}

function rotation([x, y, z]: V, angle: number) {
  const c = Math.cos(angle), s = Math.sin(angle), d = 1 - c
  return [
    c + x * x * d, x * y * d - z * s, x * z * d + y * s,
    y * x * d + z * s, c + y * y * d, y * z * d - x * s,
    z * x * d - y * s, z * y * d + x * s, c + z * z * d,
  ]
}
const multiply = (a: number[], b: number[]) =>
  a.map((_, i) => { const r = i - (i % 3), c = i % 3; return a[r] * b[c] + a[r + 1] * b[c + 3] + a[r + 2] * b[c + 6] })
const apply = (m: number[], v: V): V =>
  [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]
const randomAxis = (): V => unit([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5])
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n))

export default function Tetrahedra() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduced = window.matchMedia(REDUCED)
    const track = canvas.closest('.track')
    const scrolled = () => window.scrollY + (track?.scrollTop || 0)
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, on: false }
    let pieces: Piece[] = []
    let w = 0, h = 0, frame = 0, last = 0, lastX = scroll.x, lastY = scrolled()

    const fill = () => {
      const small = w < 900
      const source = window.location.hash ? null : document.querySelector('.shape-hello i')?.getBoundingClientRect()
      pieces = Array.from({ length: small ? 10 : 22 }, (_, i) => {
        const r = (small ? 18 : 27) * (0.8 + Math.random() * 0.9)
        const [a, b, c, d] = TINTS
        const heading = Math.random() * Math.PI * 2
        const piece: Piece = {
          x: r + Math.random() * (w - 2 * r), y: r + Math.random() * (h - 2 * r), vx: 0, vy: 0, r,
          heading, wait: 0, swept: 0, tints: i % 2 ? [b, a, c, d] : [a, b, c, d],
          axis: randomAxis(), turn: rotation(randomAxis(), Math.random() * 6),
        }
        // On the first panel they spill out from behind the big circle.
        if (source && !reduced.matches) {
          const out = Math.PI * (0.45 + Math.random() * 0.7), speed = 5 + Math.random() * (small ? 5 : 11)
          piece.x = clamp(source.left + source.width / 2, r, w - r)
          piece.y = clamp(source.top + source.height / 2, r, h - r)
          piece.vx = Math.cos(out) * speed
          piece.vy = Math.sin(out) * speed
          piece.wait = 10 + i * 5
        }
        return piece
      })
    }

    const step = (dx: number, dy: number) => {
      const reach = w < 900 ? 100 : 170
      for (const p of pieces) {
        if (p.wait > 0) { p.wait--; continue }
        // Ease back to a slow drift after any push
        p.heading += (Math.random() - 0.5) * 0.06
        p.vx += (Math.cos(p.heading) * 0.35 - p.vx) * EASE
        p.vy += (Math.sin(p.heading) * 0.35 - p.vy) * EASE

        if (pointer.on) {
          const px = p.x - pointer.x, py = p.y - pointer.y, d = Math.hypot(px, py) || 1
          if (d < reach) {
            const push = (1 - d / reach) * 3.2
            p.vx += (px / d) * push + pointer.vx * 0.02
            p.vy += (py / d) * push + pointer.vy * 0.02
          }
        }
        const speed = Math.hypot(p.vx, p.vy)
        if (speed > 30) { p.vx *= 30 / speed; p.vy *= 30 / speed }

        p.x += p.vx - dx
        p.y += p.vy - dy

        // Walls
        const left = p.x < p.r, right = p.x > w - p.r, top = p.y < p.r, bottom = p.y > h - p.r
        if (left || right) {
          p.x = left ? p.r : w - p.r
          p.vx = Math.abs(p.vx) * (left ? 0.8 : -0.8)
          p.heading = (left ? 0 : Math.PI) + (Math.random() - 0.5) * 2
          if (left ? dx > 1 : dx < -1) p.swept += dx
        }
        if (top || bottom) {
          p.y = top ? p.r : h - p.r
          p.vy = Math.abs(p.vy) * (top ? 0.8 : -0.8)
          p.heading = (top ? 0.5 : -0.5) * Math.PI + (Math.random() - 0.5) * 2
          if (top ? dy > 1 : dy < -1) p.swept += dy
        }
        // Swept along by an edge, then flung across the new page as it settles
        if (p.swept && Math.abs(dx) < 9 && Math.abs(dy) < 9) {
          const size = left || right ? w : h
          const reachable = size * EASE * Math.min(1, Math.abs(p.swept) / (size * 0.4))
          const fling = Math.sign(p.swept) * reachable * (0.15 + Math.random() * 0.9), stray = (Math.random() - 0.5) * 5
          if (left || right) { p.vx += fling; p.vy += stray } else { p.vy += fling; p.vx += stray }
          p.swept = 0
        }

        p.turn = multiply(rotation(p.axis, 0.004 + Math.min(speed, 12) * 0.006), p.turn)
      }

      for (let i = 0; i < pieces.length; i++) {
        const a = pieces[i]
        if (a.wait > 0) continue
        for (let j = i + 1; j < pieces.length; j++) {
          const b = pieces[j]
          if (b.wait > 0) continue
          const x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y) || 1, gap = (a.r + b.r) * 0.95 - d
          if (gap <= 0) continue
          const nx = x / d, ny = y / d, share = gap * 0.12
          a.x -= nx * share; a.y -= ny * share
          b.x += nx * share; b.y += ny * share
          const into = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
          if (into < 0) {
            a.vx += nx * into * 0.9; a.vy += ny * into * 0.9
            b.vx -= nx * into * 0.9; b.vy -= ny * into * 0.9
          }
        }
      }
      pointer.vx *= 0.8
      pointer.vy *= 0.8
    }

    const paint = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = 0.72
      for (const p of pieces) {
        if (p.wait > 0) continue
        const bars = BARS.map((bar, i) => ({ bar, tint: p.tints[i], z: apply(p.turn, bar.d)[2] })).sort((a, b) => a.z - b.z)
        for (const { bar, tint } of bars) {
          for (const face of bar.faces) {
            const n = apply(p.turn, face.normal)
            if (n[2] <= 0) continue
            // Light from the upper left
            const light = 0.9 + 0.12 * (-n[0] * 0.5 - n[1] * 0.7 + n[2] * 0.4)
            ctx.fillStyle = `rgb(${tint.map(c => Math.min(255, Math.round(c * light))).join(' ')})`
            ctx.beginPath()
            for (const corner of face.corners) {
              const [x, y] = apply(p.turn, corner)
              ctx.lineTo(p.x + x * p.r, p.y + y * p.r)
            }
            ctx.fill()
          }
        }
      }
    }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const steps = Math.min(3, Math.round((now - last) / (1000 / 60)))
      if (steps < 1) return
      last = now
      let dx = scroll.x - lastX
      const y = scrolled()
      let dy = y - lastY
      lastX = scroll.x
      lastY = y
      // A jump straight to another place is not a scroll
      if (Math.abs(dx) > w) dx = 0
      if (Math.abs(dy) > h) dy = 0
      if (document.querySelector('dialog[open]')) return
      for (let i = 0; i < steps; i++) step(dx / steps, dy / steps)
      paint()
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const first = !w
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (first) fill()
      for (const p of pieces) { p.x = clamp(p.x, p.r, w - p.r); p.y = clamp(p.y, p.r, h - p.r) }
      paint()
    }
    const start = () => {
      cancelAnimationFrame(frame)
      resize()
      last = performance.now()
      if (!reduced.matches) frame = requestAnimationFrame(tick)
    }

    const move = (e: PointerEvent) => {
      if (pointer.on) {
        pointer.vx = clamp(e.clientX - pointer.x, -40, 40)
        pointer.vy = clamp(e.clientY - pointer.y, -40, 40)
      }
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.on = true
    }
    const leave = (e: Event) => { if (!(e instanceof PointerEvent) || e.type === 'pointercancel' || e.pointerType !== 'mouse') pointer.on = false }

    start()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', move)
    window.addEventListener('pointerup', leave)
    window.addEventListener('pointercancel', leave)
    document.documentElement.addEventListener('mouseleave', leave)
    reduced.addEventListener('change', start)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', move)
      window.removeEventListener('pointerup', leave)
      window.removeEventListener('pointercancel', leave)
      document.documentElement.removeEventListener('mouseleave', leave)
      reduced.removeEventListener('change', start)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="bg" />
}
