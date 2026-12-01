// Moves a data.json top-level `work` key to `projects`. Safe to run again.
//   node scripts/migrateWorkToProjects.ts [path]
// Default path is src/data/data.json. Also updates a local R2 data.json under .wrangler/state when one is there.
// Does not call wrangler, and does not touch a remote bucket.
import { createHash } from 'node:crypto'
import { closeSync, existsSync, fsyncSync, openSync, readdirSync, readFileSync, realpathSync, renameSync, unlinkSync, writeSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath, pathToFileURL } from 'node:url'

const TMP = '.migrate-tmp'
const BAK = '.migrate-bak'

export interface MigrateOutcome {
  changed: boolean
  action: 'unchanged' | 'renamed' | 'kept-projects' | 'filled-empty-projects' | 'layouts'
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** A projects value with no cards and no page bodies. */
function sectionEmpty(value: unknown): boolean {
  if (!isRecord(value)) return true
  if (Array.isArray(value.items) && value.items.length > 0) return false
  const content = value.content
  if (!isRecord(content)) return true
  for (const lang of Object.values(content)) {
    if (isRecord(lang) && Object.keys(lang).length > 0) return false
  }
  return true
}

/** Nested slidesCard layout `work` becomes `featured`. */
function mapLayouts(value: unknown): { value: unknown; changed: boolean } {
  if (Array.isArray(value)) {
    let changed = false
    const next = value.map((item) => {
      const mapped = mapLayouts(item)
      if (mapped.changed) changed = true
      return mapped.value
    })
    return { value: changed ? next : value, changed }
  }
  if (!isRecord(value)) return { value, changed: false }
  let changed = false
  const out: Record<string, unknown> = {}
  for (const [key, child] of Object.entries(value)) {
    if (key === 'layout' && child === 'work') {
      out[key] = 'featured'
      changed = true
      continue
    }
    const mapped = mapLayouts(child)
    out[key] = mapped.value
    if (mapped.changed) changed = true
  }
  return { value: changed ? out : value, changed }
}

/** The object data.json should hold. Does not write. */
export function migrateWorkToProjects(raw: unknown): { data: Record<string, unknown>; outcome: MigrateOutcome } {
  if (!isRecord(raw)) throw new Error('data.json is not an object')
  const hasProjects = Object.hasOwn(raw, 'projects')
  const hasWork = Object.hasOwn(raw, 'work')

  let data: Record<string, unknown>
  let outcome: MigrateOutcome
  if (!hasWork) {
    data = raw
    outcome = { changed: false, action: 'unchanged' }
  } else {
    const takeWork = !hasProjects || sectionEmpty(raw.projects)
    data = {}
    for (const [key, value] of Object.entries(raw)) {
      if (key === 'work') {
        if (takeWork) data.projects = value
        continue
      }
      if (key === 'projects') {
        data.projects = takeWork ? raw.work : value
        continue
      }
      data[key] = value
    }
    const action = !hasProjects ? 'renamed' : takeWork ? 'filled-empty-projects' : 'kept-projects'
    outcome = { changed: true, action }
  }

  const layouts = mapLayouts(data)
  if (layouts.changed) {
    data = layouts.value as Record<string, unknown>
    if (!outcome.changed) outcome = { changed: true, action: 'layouts' }
  }
  return { data, outcome }
}

/** Replaces only the root key, so the rest of the file stays byte for byte. */
function renameRootKey(text: string, from: string, to: string): string | null {
  let i = 0
  let depth = 0
  let inString = false
  let escape = false
  while (i < text.length) {
    const c = text[i]
    if (inString) {
      if (escape) escape = false
      else if (c === '\\') escape = true
      else if (c === '"') inString = false
      i += 1
      continue
    }
    if (c === '"') {
      const open = i
      i += 1
      let key = ''
      let escaped = false
      while (i < text.length) {
        const ch = text[i]
        if (escaped) {
          key += ch
          escaped = false
        } else if (ch === '\\') escaped = true
        else if (ch === '"') break
        else key += ch
        i += 1
      }
      const close = i
      i += 1
      if (depth === 1 && key === from) {
        let j = i
        while (j < text.length && ' \t\r\n'.includes(text[j])) j += 1
        if (text[j] === ':') return text.slice(0, open + 1) + to + text.slice(close)
      }
      continue
    }
    if (c === '{' || c === '[') depth += 1
    else if (c === '}' || c === ']') depth -= 1
    i += 1
  }
  return null
}

function sameJson(a: string, data: Record<string, unknown>): boolean {
  return JSON.stringify(JSON.parse(a)) === JSON.stringify(data)
}

function reconcile(path: string): void {
  const tmp = path + TMP
  const bak = path + BAK
  const hasTmp = existsSync(tmp)
  const hasBak = existsSync(bak)
  const hasDest = existsSync(path)
  if (hasDest && hasBak && !hasTmp) unlinkSync(bak)
  else if (!hasDest && hasBak && hasTmp) {
    renameSync(tmp, path)
    unlinkSync(bak)
  } else if (!hasDest && hasBak && !hasTmp) renameSync(bak, path)
  else if (hasDest && hasTmp) unlinkSync(tmp)
}

function atomicWrite(path: string, text: string): void {
  const tmp = path + TMP
  const bak = path + BAK
  const fd = openSync(tmp, 'w')
  try {
    writeSync(fd, text)
    fsyncSync(fd)
  } finally {
    closeSync(fd)
  }
  try {
    renameSync(tmp, path)
    return
  } catch (err) {
    const code = typeof err === 'object' && err !== null && 'code' in err ? err.code : ''
    if (code !== 'EEXIST' && code !== 'EPERM') {
      unlinkSync(tmp)
      throw err
    }
  }
  renameSync(path, bak)
  try {
    renameSync(tmp, path)
  } catch (err) {
    try {
      renameSync(bak, path)
    } catch {
      /* the previous file is the bak; tmp still holds the new bytes */
    }
    throw err
  }
  unlinkSync(bak)
}

/** Rewrites path when its top-level key is still `work`. A second run writes nothing. */
export function migrateDataFile(path: string): MigrateOutcome {
  reconcile(path)
  const text = readFileSync(path, 'utf8')
  const { data, outcome } = migrateWorkToProjects(JSON.parse(text))
  if (!outcome.changed) return outcome
  const renamed = outcome.action === 'renamed' ? renameRootKey(text, 'work', 'projects') : null
  const next = renamed !== null && sameJson(renamed, data) ? renamed : JSON.stringify(data, null, 2) + '\n'
  atomicWrite(path, next)
  return outcome
}

interface R2ObjectRow {
  blob_id: string
  size: number
  etag: string
}

function objectRow(value: unknown): R2ObjectRow | null {
  if (typeof value !== 'object' || value === null) return null
  if (!('blob_id' in value) || !('size' in value) || !('etag' in value)) return null
  const { blob_id, size, etag } = value
  if (typeof blob_id !== 'string' || typeof size !== 'number' || typeof etag !== 'string') return null
  return { blob_id, size, etag }
}

function findBlob(stateDir: string, blobId: string): string | null {
  const r2 = join(stateDir, 'v3/r2')
  if (!existsSync(r2)) return null
  for (const entry of readdirSync(r2, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const candidate = join(r2, entry.name, 'blobs', blobId)
    if (existsSync(candidate)) return candidate
  }
  return null
}

/**
 * Migrates `data.json` in a wrangler local R2 state directory, when that object is present.
 * Updates the blob and the stored size and etag so they still match.
 */
export function migrateLocalR2(stateDir: string): { found: boolean; outcome: MigrateOutcome } {
  const dir = join(stateDir, 'v3/r2/miniflare-R2BucketObject')
  if (!existsSync(dir)) return { found: false, outcome: { changed: false, action: 'unchanged' } }
  let found = false
  let outcome: MigrateOutcome = { changed: false, action: 'unchanged' }
  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.sqlite') || name === 'metadata.sqlite') continue
    const db = new DatabaseSync(join(dir, name), { timeout: 5000 })
    try {
      const row = objectRow(db.prepare("SELECT blob_id, size, etag FROM _mf_objects WHERE key = 'data.json'").get())
      if (!row) continue
      found = true
      const blob = findBlob(stateDir, row.blob_id)
      if (!blob) {
        console.log(`本機 R2 data.json 的 blob 不在磁碟上：${row.blob_id}`)
        continue
      }
      const file = migrateDataFile(blob)
      const bytes = readFileSync(blob)
      const etag = createHash('md5').update(bytes).digest('hex')
      if (file.changed || row.size !== bytes.length || row.etag !== etag) {
        db.prepare('UPDATE _mf_objects SET size = ?, etag = ? WHERE key = ?').run(bytes.length, etag, 'data.json')
      }
      outcome = file
      console.log(`本機 R2 data.json：${file.action}`)
    } finally {
      db.close()
    }
  }
  if (!found) console.log('本機 R2 沒有 data.json')
  return { found, outcome }
}

const REMOTE = `遠端 bucket 請自己搬。這個腳本不會對遠端呼叫 wrangler。
先搬 tekuei-cms-next。正式的 tekuei-cms 等你決定再搬。檔案放在 repo 外面。

  npx wrangler r2 object get <bucket>/data.json --remote --file <repo 外>/data.json
  node scripts/migrateWorkToProjects.ts <repo 外>/data.json
  npx wrangler r2 object put <bucket>/data.json --remote --file <repo 外>/data.json --content-type application/json`

function isDirectRun(): boolean {
  const entry = process.argv[1]
  if (!entry) return false
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(entry)
  } catch {
    return import.meta.url === pathToFileURL(entry).href
  }
}

function main(): void {
  const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
  const target = process.argv[2] ? resolve(process.argv[2]) : join(repoRoot, 'src/data/data.json')
  const file = migrateDataFile(target)
  console.log(`${basename(target)}：${file.action}${file.changed ? '' : '，沒有寫入'}`)
  migrateLocalR2(join(repoRoot, '.wrangler/state'))
  console.log(REMOTE)
}

if (isDirectRun()) main()
