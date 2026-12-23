// src/app/posts/[slug]/page.tsx
import { Metadata } from 'next'
import Corners from '@/components/home/Corners'
import Entry, { plain, titleOf } from '@/components/home/Entry'
import Tetrahedra from '@/components/home/Tetrahedra'
import { getPostBySlug, getPostSlugs } from '@/lib/posts'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPostBySlug((await params).slug)
  return {
    title: `${plain(titleOf(post))} | Marcus Sak`,
    description: plain(post.meta.oneLiner || post.meta.excerpt || titleOf(post)),
  }
}

export default async function PostPage({ params }: Props) {
  const post = await getPostBySlug((await params).slug)
  return (
    <div className="site page" data-section={post.meta.category}>
      <Tetrahedra />
      <article className="sheet-body"><Entry post={post} heading="h1" /></article>
      <Corners section={post.meta.category} />
    </div>
  )
}

export function generateStaticParams() {
  return getPostSlugs().map(slug => ({ slug: slug.replace(/\.md$/, '') }))
}
