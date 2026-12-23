// src/app/cv/page.tsx
// Old address, kept so existing links still work.
import Link from 'next/link'

export default function MovedPage() {
  return (
    <>
      <meta httpEquiv="refresh" content="0;url=/about/#cv" />
      <p className="moved">This page has moved <Link href="/about/#cv">here</Link>.</p>
    </>
  )
}
