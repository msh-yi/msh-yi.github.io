// src/app/fun/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { Cake, Cloche, Easel } from '@/components/fun/Doodles'
import Jar from '@/components/fun/Jar'
import Oven from '@/components/fun/Oven'
import Pantry from '@/components/fun/Pantry'
import Signature from '@/components/fun/Signature'
import './fun.css'

export const metadata: Metadata = { title: 'Fun · Marcus Sak', description: 'Marcus Sak' }

export default function FunPage() {
  return (
    <div className="site page" data-section="fun">
      <div className="fun">
        <h1 aria-label="Fun"><span aria-hidden="true">F</span><span aria-hidden="true">u</span><span aria-hidden="true">n</span></h1>
        <a className="toy bicarb" href="https://bicarb.substack.com/" target="_blank" rel="noopener noreferrer">
          <div className="label"><h2>bicarb</h2><p>My kitchen notebook</p></div>
          <Cake />
        </a>
        <Jar />
        <Oven />
        <a className="toy atlas" href="https://msh-yi.github.io/themenuatlas/#/" target="_blank" rel="noopener noreferrer">
          <div className="label"><h2>The Menu Atlas</h2><p>What the world’s best restaurants are cooking</p></div>
          <Cloche />
        </a>
        <a className="toy deviant" href="https://www.deviantart.com/mshyi" target="_blank" rel="noopener noreferrer">
          <div className="label"><h2>DeviantArt</h2><p>Digital art, <span className="whole">pre-AI</span></p></div>
          <Easel />
        </a>
      </div>
      <Pantry />
      <nav className="corner corner-left" aria-label="Sections">
        <Link href="/#hello">back to work (boo!)</Link>
        <Signature />
      </nav>
    </div>
  )
}
