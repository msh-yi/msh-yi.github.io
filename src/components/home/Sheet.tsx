// src/components/home/Sheet.tsx
'use client'

import { ReactNode, useCallback, useEffect, useRef } from 'react'

interface SheetProps {
  slug: string
  title: string // HTML from front matter
  summary: ReactNode
  action: string
  links?: ReactNode // shown beside the button
  children: ReactNode
}

// The clickable title of an item, and the full-screen sheet it opens.
// The address becomes #slug while open, so an open item can be shared.
export default function Sheet({ slug, title, summary, action, links, children }: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  const open = useCallback(() => {
    if (!dialog.current || dialog.current.open) return
    dialog.current.showModal()
    dialog.current.scrollTop = 0
    document.documentElement.style.overflow = 'hidden'
    window.history.replaceState(null, '', `#${slug}`)
  }, [slug])

  useEffect(() => {
    const check = () => { if (decodeURIComponent(location.hash.slice(1)) === slug) open() }
    check()
    window.addEventListener('hashchange', check)
    return () => window.removeEventListener('hashchange', check)
  }, [open, slug])

  const closed = () => {
    document.documentElement.style.overflow = ''
    const section = dialog.current?.closest<HTMLElement>('[data-panel]')?.dataset.panel
    window.history.replaceState(null, '', `#${section}`)
  }

  return (
    <>
      <h3 data-text><span dangerouslySetInnerHTML={{ __html: title }} /></h3>
      {summary}
      <p className="links">
        <button type="button" className="open" onClick={open}>
          {action} <span aria-hidden="true">+</span>
        </button>
        {links}
      </p>
      <dialog ref={dialog} id={slug} className="sheet" onClose={closed} aria-label={title.replace(/<[^>]+>/g, '')}>
        <button type="button" className="close" onClick={() => dialog.current?.close()}>
          Close <span aria-hidden="true">×</span>
        </button>
        <div className="sheet-body">{children}</div>
      </dialog>
    </>
  )
}
