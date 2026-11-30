import { adminGate, json } from '../../src/lib/adminAuth.ts'
import type { ApiContext } from '../env.d.ts'

/** [extension, folder, largest size]. Images are shrunk in the browser first (compressImage); a video is stored as recorded. */
const TYPES = new Map<string, readonly [string, string, number]>([
  ['image/jpeg', ['jpg', 'images', 1024 * 1024]],
  ['image/png', ['png', 'images', 1024 * 1024]],
  ['image/webp', ['webp', 'images', 1024 * 1024]],
  ['video/mp4', ['mp4', 'videos', 50 * 1024 * 1024]],
])

export async function onRequestPost({ request, env }: ApiContext) {
  const denied = await adminGate(request, env)
  if (denied) return denied

  const form = await request.formData()
  const file = form.get('file')
  if (!file || typeof file === 'string' || !file.arrayBuffer) {
    return json({ error: 'Missing file' }, 400)
  }

  const ct = file.type || 'image/jpeg'
  const type = TYPES.get(ct)
  if (!type) {
    return json({ error: 'Unsupported file type' }, 400)
  }
  const [ext, folder, max] = type
  if (file.size > max) {
    return json({ error: `File exceeds ${max / 1024 / 1024}MB limit` }, 400)
  }

  const bytes = await file.arrayBuffer()
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) => b.toString(16).padStart(2, '0')).join('')
  const key = `${folder}/${hash.slice(0, 32)}.${ext}`
  if (!(await env.BUCKET.head(key))) await env.BUCKET.put(key, bytes, { httpMetadata: { contentType: ct } })

  const origin = new URL(request.url).origin
  return json({ ok: true, url: `${origin}/api/file/${key}`, key })
}
