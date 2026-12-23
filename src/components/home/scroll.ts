// src/components/home/scroll.ts
// Position of the home page track, shared with the background animation.
export const scroll = { x: 0, y: 0 }

export const HORIZONTAL = '(min-width: 900px) and (min-height: 560px)'
export const REDUCED = '(prefers-reduced-motion: reduce)'

export const mod = (n: number, m: number) => ((n % m) + m) % m
export const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n))
