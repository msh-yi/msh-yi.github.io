// src/components/home/Fun.tsx
// The word "fun" in its own jumbled lettering, for the menu and the fun page.
export function FunWord() {
  return <span className="fun-word" aria-hidden="true"><i>f</i><i>u</i><i>n</i></span>
}

export function LoopArrow() {
  return (
    <svg className="loop-arrow" aria-hidden="true" viewBox="0 0 28 22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 15C8 21 15 17 13 11C11.5 6.5 6 9 9 13.5C12.5 18.5 21 14 24 5M18.5 6.5L24.3 4.3L26.3 10" />
    </svg>
  )
}
