// src/app/layout.tsx
import '@fontsource-variable/instrument-sans/wdth.css'
import '@fontsource-variable/instrument-sans/wdth-italic.css'
import '@fontsource/chango/latin-400.css'
import './site.css'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><main>{children}</main></body>
    </html>
  )
}
