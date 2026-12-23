// src/components/home/voltammogram.ts
// Little cyclic voltammograms with eyes and feet, for behind the CV.

type Point = [number, number]
const EDGE = 8 // window either side of the standard potential, in units of RT/nF
const STEPS = 480 // per sweep
const KEEP = 12 // steps between the points that get drawn

// One Nernstian electron transfer with diffusion to a flat electrode, solved by
// finite differences. With decay the product reacts away, so no return peak.
function sweep(decay: number): Point[] {
  let a: number[] = Array(80).fill(1), b: number[] = Array(80).fill(0)
  const points: Point[] = []
  for (let n = 0; n < STEPS * 2; n++) {
    const e = -EDGE + (2 * EDGE * (n < STEPS ? n : 2 * STEPS - n)) / STEPS
    const total = a[1] + b[1]
    a[0] = total / (1 + Math.exp(e))
    b[0] = total - a[0]
    if (n % KEEP === 0) points.push([e / EDGE, a[1] - a[0]])
    const spread = (c: number[], keep: number) =>
      c.map((v, i) => (i && i < c.length - 1 ? (v + 0.45 * (c[i - 1] - 2 * v + c[i + 1])) * keep : v))
    a = spread(a, 1)
    b = spread(b, 1 - decay)
  }
  const top = Math.max(...points.map(p => p[1]))
  return points.map(([x, y]) => [x * 1.25, y / top])
}

let shapes: { reversible: Point[]; irreversible: Point[]; peak: number; dip: number } | undefined
function solve() {
  const reversible = sweep(0), irreversible = sweep(0.06)
  const heights = reversible.map(p => p[1])
  return { reversible, irreversible, peak: heights.indexOf(Math.max(...heights)), dip: heights.indexOf(Math.min(...heights)) }
}

const rgb = (tint: number[], shade: number) => `rgb(${tint.map(c => Math.round(c * shade)).join(' ')})`

// loss runs from 0, reversible, to 1, irreversible. time is in frames.
export function drawVoltammogram(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, tint: number[], loss: number, time: number) {
  shapes ??= solve()
  const { reversible, irreversible, peak, dip } = shapes
  const curve = reversible.map(([px, py], i): Point => [px * r, -(py + (irreversible[i][1] - py) * loss) * r])
  const line = rgb(tint, 0.74), dark = rgb(tint, 0.42)
  const step = Math.sin(time * 0.13)

  ctx.save()
  ctx.translate(x, y - Math.abs(step) * r * 0.06)
  ctx.rotate(Math.sin(time * 0.065) * 0.09)
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.lineWidth = r * 0.085

  // Feet, taking turns
  ctx.strokeStyle = line
  const [footX, footY] = curve[dip]
  for (const side of [-1, 1]) {
    const at = footX + side * r * 0.17, lift = Math.max(0, step * side) * r * 0.12
    ctx.beginPath()
    ctx.moveTo(at, footY - r * 0.1)
    ctx.lineTo(at, footY + r * 0.27 - lift)
    ctx.lineTo(at + r * 0.15, footY + r * 0.27 - lift)
    ctx.stroke()
  }

  ctx.beginPath()
  for (const [px, py] of curve) ctx.lineTo(px, py)
  ctx.closePath()
  ctx.fillStyle = rgb(tint, 1)
  ctx.fill()
  ctx.stroke()

  // Eyes, just under the peak, with a blink now and then
  ctx.fillStyle = dark
  const [headX, headY] = curve[peak], open = time % 260 < 8 ? 0.15 : 1
  for (const side of [-0.02, 0.24]) {
    ctx.beginPath()
    ctx.ellipse(headX + side * r, headY + r * 0.34, r * 0.06, r * 0.08 * open, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  // The scan, going round and round
  ctx.fillStyle = 'rgb(255 107 74)'
  const [scanX, scanY] = curve[Math.floor(time / 4) % curve.length]
  ctx.beginPath()
  ctx.arc(scanX, scanY, r * 0.09, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}
