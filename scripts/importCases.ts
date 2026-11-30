// Puts the four case pages into a site's R2 through its own API, as the editor would:
// uploads each case's video and screenshots, then saves the pages into projects.content.
//   node scripts/importCases.ts <site> <media folder>
// The media folder has one folder per case id, holding highlight.mp4, highlight.webp and the screenshots.
// Uploads are named by their content, so running it again stores nothing twice. The pages of these four
// cases are replaced; the rest of data.json is left as it is.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { CASES, caseDoc } from './caseImport.ts'
import type { MediaUrls } from './caseImport.ts'
import { localAdminCode } from './localAdminCode.ts'
import { LANGS } from '../src/lib/siteData.ts'

const [site, media] = process.argv.slice(2)
if (!site || !media) {
  console.error('用法：node scripts/importCases.ts <網站網址> <素材資料夾>')
  process.exit(1)
}
const base = new URL(site).origin

async function askCode(): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const code = await rl.question(`${base} 的編輯密碼：`)
  rl.close()
  return code.trim()
}

async function call(path: string, init: RequestInit & { token?: string } = {}): Promise<Response> {
  const { token, ...rest } = init
  const res = await fetch(base + path, { ...rest, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...rest.headers } })
  if (!res.ok) throw new Error(`${rest.method ?? 'GET'} ${path}：${res.status} ${await res.text()}`)
  return res
}

const code = localAdminCode(base) ?? (await askCode())
const { token } = (await (await call('/api/admin/verify', { method: 'POST', token: code })).json()) as { token: string }

async function upload(path: string, type: string): Promise<string> {
  const form = new FormData()
  form.append('file', new File([readFileSync(path)], path.split(/[\\/]/).pop() ?? 'file', { type }))
  const { url } = (await (await call('/api/upload', { method: 'POST', token, body: form })).json()) as { url: string }
  return url
}

const docs: Record<string, MediaUrls> = {}
for (const c of CASES) {
  const dir = join(media, c.id)
  const urls: MediaUrls = {
    'highlight.mp4': await upload(join(dir, 'highlight.mp4'), 'video/mp4'),
    'highlight.webp': await upload(join(dir, 'highlight.webp'), 'image/webp'),
  }
  for (const p of c.photos) urls[`${p.file}.webp`] = await upload(join(dir, `${p.file}.webp`), 'image/webp')
  docs[c.id] = urls
  console.log(`${c.id}：上傳 ${Object.keys(urls).length} 個檔案`)
}

const res = await call('/api/data', { token, headers: { Accept: 'application/json' } })
const etag = res.headers.get('ETag')
const data = (await res.json()) as { projects?: { items: { id: string; link?: string }[]; content?: Record<string, Record<string, unknown>> } }
const projects = data.projects
if (!projects) throw new Error('data.json 裡沒有 projects')
for (const c of CASES) {
  const item = projects.items.find((x) => x.id === c.id)
  if (!item) throw new Error(`Projects 裡沒有 ${c.id} 這張卡片`)
  item.link ||= c.link
  for (const lang of LANGS) {
    projects.content ??= {}
    projects.content[lang] = { ...projects.content[lang], [c.id]: { doc: caseDoc(c, lang, docs[c.id]) } }
  }
}
await call('/api/data', { method: 'PUT', token, headers: { 'Content-Type': 'application/json', ...(etag ? { 'If-Match': etag } : {}) }, body: JSON.stringify({ projects }) })
console.log(`已存入 ${CASES.map((c) => c.id).join('、')} 的內頁`)
