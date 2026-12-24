// src/components/fun/Jar.tsx
'use client'

import { MouseEvent, useState } from 'react'
import { pour } from './Pantry'
import { rattle } from './sounds'

export default function Jar() {
  const [shakes, setShakes] = useState(0)
  const shake = (e: MouseEvent<HTMLButtonElement>) => {
    const b = e.currentTarget.getBoundingClientRect()
    pour(b.left + b.width / 2, b.top + b.height * 0.2)
    rattle()
    setShakes(n => n + 1)
  }

  return (
    <button type="button" className="toy jar" onClick={shake} aria-label="A jar that says: do not shake">
      <svg key={shakes} className="doodle" data-shaken={shakes ? '' : undefined} viewBox="0 0 200 200" aria-hidden="true">
        <path className="blue" d="M48 62Q36 72 38 100Q36 150 44 182Q100 194 156 182Q164 150 162 100Q164 72 152 62Q100 54 48 62Z" />
        <circle className="hot" cx="60" cy="82" r="7" /><circle className="yellow" cx="84" cy="76" r="8" /><circle className="mint" cx="112" cy="80" r="7" /><circle className="coral" cx="138" cy="78" r="8" />
        <path className="yellow" d="M46 30Q100 22 154 30Q158 46 153 60Q100 68 47 60Q42 46 46 30Z" />
        <path className="white" d="M48 98Q100 92 152 97Q155 130 151 160Q100 166 49 161Q45 130 48 98Z" />
        <text x="100" y="124">do not</text><text x="100" y="150">shake</text>
      </svg>
    </button>
  )
}
