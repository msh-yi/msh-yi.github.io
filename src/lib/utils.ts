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

const categoryConfigs = {
  publications: { color: '#d97706', label: 'publications' },
  literature: { color: '#059669', label: 'literature' },
  blog: { color: '#7c3aed', label: 'blog' }
}

export function getCategoryConfig(category: string) {
  return categoryConfigs[category as keyof typeof categoryConfigs] || categoryConfigs.blog
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
