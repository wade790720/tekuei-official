import type { ApiContext } from '../../env.d.ts'

const PUBLIC = ['images/', 'videos/']

export async function onRequestGet({ request, env }: ApiContext) {
  const u = new URL(request.url)
  let key: string
  try {
    key = decodeURIComponent(u.pathname.replace(/^\/api\/file\//, ''))
  } catch {
    return new Response('Bad key', { status: 400 }) // a broken % escape
  }
  if (!PUBLIC.some((p) => key.startsWith(p)) || key.includes('..')) {
    return new Response('Not found', { status: 404 })
  }
  // Safari plays an mp4 only when the server answers byte ranges.
  const ranged = request.headers.has('Range')
  const obj = await env.BUCKET.get(key, ranged ? { range: request.headers } : undefined)
  if (!obj) {
    return new Response('Not found', { status: 404 })
  }
  const headers = new Headers({
    'Content-Type': obj.httpMetadata?.contentType || 'application/octet-stream',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Accept-Ranges': 'bytes',
  })
  const r = obj.range
  const size = obj.size
  if (!ranged || !r || size === undefined) return new Response(obj.body, { headers })
  const offset = r.suffix !== undefined ? size - r.suffix : (r.offset ?? 0)
  const length = r.suffix ?? r.length ?? size - offset
  headers.set('Content-Range', `bytes ${offset}-${offset + length - 1}/${size}`)
  headers.set('Content-Length', String(length))
  return new Response(obj.body, { status: 206, headers })
}
