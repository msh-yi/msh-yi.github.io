// src/components/fun/Oven.tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import { bake as hum, ding } from './sounds'

// Bakes from bicarb.substack.com. Add new ones here.
const BAKES = [
  ['b3-cake-brown-sugar-brown-butter', 'B3 cake: Brown sugar, brown butter, and brownies'],
  ['matcha-gateau-chocolate-mousse-cake', 'Matcha gateau chocolate mousse cake'],
  ['brown-butter-pumpkin-cookies-with', 'Brown Butter Pumpkin Cookies with Gochujang Caramel Swirl'],
  ['morning-chocolate-cake-with-red-bean', 'Morning chocolate cake with red bean and espresso'],
  ['osmanthus-honey-crepe-cake', 'Osmanthus Honey Crepe Cake'],
  ['mooncakes-with-red-bean-and-chocolate', 'Mooncakes with red bean and chocolate pecan filling'],
  ['red-bean-coconut-sticky-buns', 'Red bean coconut sticky buns'],
  ['coconut-palm-sugar-pandan-macaroons', 'Coconut palm sugar pandan macaroons'],
  ['zucchini-bread-with-black-sesame', 'Zucchini bread with black sesame glaze'],
  ['corn-basque-cheesecake-with-yuzu', 'Corn Basque Cheesecake with Yuzu Custard'],
  ['strawberry-gochujang-shortcake', 'Strawberry gochujang shortcake'],
  ['kaya-and-salted-egg-yolk-cookies', 'Kaya and salted egg yolk cookies'],
  ['savory-chinese-sticky-buns', 'Savory Chinese sticky buns'],
  ['banoffee-pie-cake', 'Banoffee Pie Cake'],
  ['pandan-mille-crepe-cheesecake', 'Pandan mille crêpe cheesecake'],
  ['carrot-cake-x-lo-bak-go', 'Carrot cake x Lo Bak Go'],
  ['elote-mexican-street-corn-bread', 'Elote (Mexican street corn) bread'],
]

const TIME = 1600 // milliseconds in the oven, as in fun.css

export default function Oven() {
  const [pick, setPick] = useState(-1)
  const [baking, setBaking] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const bake = () => {
    if (baking) return
    setBaking(true)
    hum(TIME / 1000)
    timer.current = window.setTimeout(() => {
      // Never the same bake twice in a row
      setPick(old => (old + 1 + Math.floor(Math.random() * (BAKES.length - 1))) % BAKES.length)
      setBaking(false)
      ding()
    }, TIME)
  }

  return (
    <div className="toy oven" data-baking={baking || undefined}>
      <div className="label" aria-live="polite">
        <h2>{baking ? 'Baking…' : pick < 0 ? 'Random bake' : 'Ding!'}</h2>
        <p>{baking ? 'Smells good' : pick < 0 ? 'Press the oven' : (
          <a href={`https://bicarb.substack.com/p/${BAKES[pick][0]}`} target="_blank" rel="noopener noreferrer">{BAKES[pick][1]}</a>
        )}</p>
      </div>
      <button type="button" onClick={bake} aria-label={pick < 0 ? 'Bake something at random' : 'Bake again'}>
        <svg className="doodle" viewBox="0 0 200 176" aria-hidden="true">
          <path className="white" d="M44 158V170M156 158V170" />
          <path className="white" d="M28 18Q100 10 172 18Q177 90 172 158Q100 166 28 158Q22 90 28 18Z" />
          <path className="none" d="M26 58Q100 52 174 58" />
          <g className="face"><circle cx="82" cy="33" r="4.5" /><circle cx="118" cy="33" r="4.5" /><path d="M91 40Q100 49 109 40" /></g>
          <circle className="hot" cx="46" cy="37" r="8" /><circle className="blue" cx="154" cy="37" r="8" />
          <path className="window" d="M46 82Q100 77 154 82Q158 114 154 142Q100 148 46 142Q42 114 46 82Z" />
          {pick >= 0 && !baking && <><text x="100" y="108">bake</text><text x="100" y="131">again</text></>}
          <g className="bun"><path className="yellow" d="M72 132Q64 104 100 102Q136 104 128 132Q100 137 72 132Z" /><path className="thin" d="M88 112l5 6M104 109l5 6" /></g>
          <path className="none" d="M58 69H142" />
        </svg>
      </button>
    </div>
  )
}
