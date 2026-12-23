// src/components/home/voltammogram.ts
// Cyclic voltammograms for behind the CV, from the saved library of shapes.
import LIBRARY from './cvShapes.json'

const HALF = 1.06 // of a picture's width, in units of the shape, to fit its outline
const SIZE = 192 // pixels across a picture
const pictures = new Map<string, HTMLCanvasElement>()

export const nameOf = (shape: number) => LIBRARY[shape % LIBRARY.length].name

// Each shape is drawn once in each colour; after that its picture is reused.
function picture(shape: number, tint: number[]) {
  const key = `${shape % LIBRARY.length} ${tint}`
  let canvas = pictures.get(key)
  if (canvas) return canvas
  canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  pictures.set(key, canvas)
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const path = new Path2D(LIBRARY[shape % LIBRARY.length].d)
  ctx.scale(SIZE / 2 / HALF, SIZE / 2 / HALF)
  ctx.translate(HALF, HALF)
  ctx.lineJoin = 'round'
  ctx.lineWidth = 0.075
  ctx.fillStyle = `rgb(${tint.join(' ')})`
  ctx.strokeStyle = `rgb(${tint.map(c => Math.round(c * 0.74)).join(' ')})`
  ctx.fill(path)
  ctx.stroke(path)
  return canvas
}

export function drawVoltammogram(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, tint: number[], shape: number) {
  // Upright, as the axes should be; tilting them is also much slower to paint
  const half = r * HALF
  ctx.drawImage(picture(shape, tint), x - half, y - half, 2 * half, 2 * half)
}
