// src/lib/utils.ts
// Types and helpers that are safe to import from client components.
export interface PostMeta {
  title: string
  date: string | Date
  section: 'chemistry' | 'fun'
  category: 'publications' | 'literature' | 'blog'
  tags?: string[]
  featuredImage?: string
  excerpt?: string
  pdfUrl?: string
  oneLiner?: string
  // Publications only
  authors?: string
  journal?: string
  year?: string
  volume?: string
  pages?: string
  doi?: string
  figure?: string
  figureAlt?: string
  abstract?: string
}

export interface Post {
  slug: string
  meta: PostMeta
  content: string // Raw markdown
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
