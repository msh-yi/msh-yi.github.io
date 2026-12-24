// src/app/cv.md/route.ts
import { getCv, toMarkdown } from '@/lib/cv'

export const dynamic = 'force-static'

export async function GET() {
  return new Response(toMarkdown(await getCv()), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
}
