// src/app/fun/page.tsx
import type { Metadata } from 'next'
import Corners from '@/components/home/Corners'
import { FunWord } from '@/components/home/Fun'
import Tetrahedra from '@/components/home/Tetrahedra'

export const metadata: Metadata = { title: 'Fun | Marcus Sak' }

export default function FunPage() {
  return (
    <div className="site page" data-section="fun">
      <Tetrahedra />
      <div className="fun">
        <h1 aria-label="Fun"><FunWord /></h1>
        <p>Nothing here yet.</p>
      </div>
      <Corners section="fun" />
    </div>
  )
}
