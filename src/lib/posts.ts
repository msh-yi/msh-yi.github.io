// src/lib/posts.ts
// Server-only: reads posts from disk. Client components should use utils.ts.
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { Post, PostMeta } from './utils'

const postsDir = path.join(process.cwd(), 'content/posts')

export function getPostSlugs(): string[] {
  try {
    if (!fs.existsSync(postsDir)) {
      console.warn(`Posts directory does not exist: ${postsDir}`)
      return []
    }
    return fs.readdirSync(postsDir).filter(file => file.endsWith('.md'))
  } catch (error) {
    console.error('Error reading posts directory:', error)
    return []
  }
}

export async function getPostBySlug(slug: string): Promise<Post> {
  const realSlug = slug.replace(/\.md$/, '')
  const file = fs.readFileSync(path.join(postsDir, `${realSlug}.md`), 'utf8')
  const { data, content } = matter(file)

  return { slug: realSlug, meta: data as PostMeta, content }
}

export async function getAllPosts(): Promise<Post[]> {
  const posts = await Promise.all(getPostSlugs().map(getPostBySlug))
  return posts.sort((a, b) => (a.meta.date < b.meta.date ? 1 : -1))
}
