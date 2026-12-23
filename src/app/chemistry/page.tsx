// src/app/chemistry/page.tsx
// Old address, kept so existing links still work.
import Link from 'next/link'

export default function MovedPage() {
  return (
    <>
      <meta httpEquiv="refresh" content="0;url=/" />
      <p className="moved">This page has moved <Link href="/">here</Link>.</p>
    </>
  )
}
