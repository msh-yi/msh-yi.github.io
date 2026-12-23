// scripts/cv-shapes.mjs
// Makes the library of cyclic voltammograms that drift behind the CV, and saves
// it as src/components/home/cvShapes.json. Only needed again to change a shape:
//   node scripts/cv-shapes.mjs
import { writeFileSync } from 'node:fs'

const STEPS = 1000 // per sweep
const sum = (a, b, share) => a.map((v, i) => v + b[i] * share)

// Potentials, in units of RT/nF from the standard potential: up, then back down
const sweep = edge => Array.from({ length: STEPS * 2 }, (_, n) => -edge + (2 * edge * (n < STEPS ? n : 2 * STEPS - n)) / STEPS)

// Diffusion to a flat electrode by finite differences. The surface obeys
// Butler-Volmer kinetics, fast enough to be Nernstian unless slow is given.
// The product can react away (loss) or turn back into reactant (turnover).
function diffusive(edge, { rate = 1e4, loss = 0, turnover = 0 } = {}) {
  let a = Array(100).fill(1), b = Array(100).fill(0)
  return sweep(edge).map(e => {
    const on = rate * Math.exp(e / 2), off = rate * Math.exp(-e / 2)
    const flux = (on * a[1] - off * b[1]) / (1 + on + off)
    a[0] = a[1] - flux
    b[0] = b[1] + flux
    const spread = c => c.map((v, i) => (i && i < c.length - 1 ? v + 0.45 * (c[i - 1] - 2 * v + c[i + 1]) : v))
    const nextA = spread(a), nextB = spread(b)
    a = nextA.map((v, i) => v + turnover * nextB[i])
    b = nextB.map(v => v * (1 - loss - turnover))
    return flux
  })
}

// Two reversible steps in a row, a set distance apart
function twoWaves(edge, apart) {
  let q = Array(100).fill(0)
  return sweep(edge).map(e => {
    const first = Math.exp(e + apart / 2), second = first * Math.exp(e - apart / 2)
    q[0] = (first + 2 * second) / (1 + first + second)
    const flux = q[0] - q[1]
    q = q.map((v, i) => (i && i < q.length - 1 ? v + 0.45 * (q[i - 1] - 2 * v + q[i + 1]) : v))
    return flux
  })
}

const surfaceBound = edge => sweep(edge).map((e, n) => ((n < STEPS ? 1 : -1) * Math.exp(e)) / (1 + Math.exp(e)) ** 2)

// Charging current, which settles after each turn
function capacitive(lag) {
  let i = -1
  return Array.from({ length: STEPS * 2 }, (_, n) => (i += ((n < STEPS ? 1 : -1) - i) / lag))
}

const charging = capacitive(25)
const top = curve => Math.max(...curve)
const SHAPES = {
  reversible: diffusive(9),
  'quasi-reversible': diffusive(11, { rate: 0.035 }),
  irreversible: diffusive(9, { loss: 0.05 }),
  catalytic: diffusive(9, { turnover: 0.02 }),
  'two waves': twoWaves(14, 11),
  'surface-bound': surfaceBound(8),
  capacitive: charging,
}

const library = Object.entries(SHAPES).map(([name, faradaic]) => {
  // Every real one has a little charging current as well
  const curve = name === 'capacitive' ? faradaic : sum(faradaic, charging, top(faradaic) * 0.05)
  const low = Math.min(...curve), high = top(curve), tall = name === 'capacitive' ? 0.42 : 0.72
  const points = curve.map((i, n) => [(n < STEPS ? n : 2 * STEPS - n) / (STEPS / 2) - 1, tall - ((i - low) / (high - low)) * 2 * tall])
  // Keep only the points that bend the line
  const kept = [points[0]]
  let from = 0
  for (let n = 2; n < points.length; n++) {
    const [ax, ay] = points[from], [bx, by] = points[n], far = Math.hypot(bx - ax, by - ay) || 1
    const strays = points.slice(from + 1, n).some(([x, y]) => Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / far > 0.004)
    if (strays) { kept.push(points[n - 1]); from = n - 1 }
  }
  kept.push(points.at(-1))
  return { name, d: `M${kept.map(p => p.map(v => +v.toFixed(3)).join(' ')).join('L')}Z` }
})

writeFileSync(new URL('../src/components/home/cvShapes.json', import.meta.url), `${JSON.stringify(library, null, 2)}\n`)
