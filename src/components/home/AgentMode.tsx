// src/components/home/AgentMode.tsx
'use client'

import { ReactNode, useRef, useState } from 'react'

// The CV heading with a switch that swaps the CV for its Markdown source.
export default function AgentMode({ markdown, children }: { markdown: string; children: ReactNode }) {
  const [on, setOn] = useState(false)
  const [copied, setCopied] = useState(false)
  const source = useRef<HTMLPreElement>(null)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Not allowed to copy: select it all, ready for the keyboard
      if (source.current) window.getSelection()?.selectAllChildren(source.current)
    }
  }

  return (
    <>
      <div className="cv-top">
        <h2 data-text><span>CV</span></h2>
        <button className="switch" type="button" role="switch" aria-checked={on} onClick={() => setOn(!on)}>agent mode <i aria-hidden="true" /></button>
      </div>
      {on ? (
        <div className="markdown">
          <p><button type="button" onClick={copy} aria-live="polite">{copied ? 'copied' : 'copy'}</button> <a href="/cv.md">cv.md</a></p>
          <pre ref={source}>
            {markdown.split(/^(#.*)$|(https?:\/\/[^\s)]+)/m).map((part, i) => {
              if (part?.startsWith('#')) return <strong key={i}>{part}</strong>
              return /^https?:/.test(part || '') ? <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part}</a> : part
            })}
          </pre>
        </div>
      ) : children}
    </>
  )
}
