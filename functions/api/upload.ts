import { adminGate, json } from '../../src/lib/adminAuth.ts'
import type { ApiContext } from '../env.d.ts'

const EXT = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
])
const MAX_BYTES = 1024 * 1024

export async function onRequestPost({ request, env }: ApiContext) {
  const denied = await adminGate(request, env)
  if (denied) return denied

  const form = await request.formData()
  const file = form.get('file')
  if (!file || typeof file === 'string' || !file.arrayBuffer) {
    return json({ error: 'Missing file' }, 400)
  }

  const ct = file.type || 'image/jpeg'
  if (!EXT.has(ct)) {
    return json({ error: 'Unsupported file type' }, 400)
  }
  if (file.size > MAX_BYTES) {
    return json({ error: 'File exceeds 1MB limit' }, 400)
  }

  const bytes = await file.arrayBuffer()
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) => b.toString(16).padStart(2, '0')).join('')
  const key = `images/${hash.slice(0, 32)}.${EXT.get(ct)}`
  if (!(await env.BUCKET.head(key))) await env.BUCKET.put(key, bytes, { httpMetadata: { contentType: ct } })

  const origin = new URL(request.url).origin
  return json({ ok: true, url: `${origin}/api/file/${key}`, key })
}
