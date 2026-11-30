import { adminGate, json } from '../../src/lib/adminAuth.ts'
import type { ApiContext } from '../env.d.ts'

/** GET /api/images: every uploaded image, newest first, for the editor's cloud picker. */
export async function onRequestGet({ request, env }: ApiContext) {
  const denied = await adminGate(request, env)
  if (denied) return denied

  const origin = new URL(request.url).origin
  const images: { url: string; size: number; uploaded: string }[] = []
  let cursor: string | undefined
  do {
    const page = await env.BUCKET.list({ prefix: 'images/', cursor })
    for (const o of page.objects) images.push({ url: `${origin}/api/file/${o.key}`, size: o.size, uploaded: o.uploaded.toISOString() })
    cursor = page.truncated ? page.cursor : undefined
  } while (cursor)
  images.sort((a, b) => b.uploaded.localeCompare(a.uploaded))
  return json({ images })
}
