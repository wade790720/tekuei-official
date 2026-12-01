import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { DatabaseSync } from 'node:sqlite'
import { migrateDataFile, migrateLocalR2, migrateWorkToProjects } from './migrateWorkToProjects.ts'

const doc = { layout: 'work', text: 'still work' }

test('work becomes projects, and a layout named work inside a page becomes featured', () => {
  const raw = { about: { title: 'About' }, work: { items: [{ id: 'a' }], content: { zh: { a: doc } } }, cases: {} }
  const { data, outcome } = migrateWorkToProjects(raw)
  assert.equal(outcome.action, 'renamed')
  assert.equal('work' in data, false)
  assert.deepEqual(data.about, raw.about)
  assert.equal((data.projects as { content: { zh: { a: { layout: string } } } }).content.zh.a.layout, 'featured')
  assert.equal((data.projects as { content: { zh: { a: { text: string } } } }).content.zh.a.text, 'still work')
})

test('projects alone is left as it is, and a second pass changes nothing', () => {
  const raw = { projects: { items: [{ id: 'a' }] } }
  const once = migrateWorkToProjects(raw)
  assert.deepEqual(once.outcome, { changed: false, action: 'unchanged' })
  assert.equal(once.data, raw)
  const twice = migrateWorkToProjects(once.data)
  assert.equal(twice.outcome.changed, false)
})

test('a projects file with layout work only rewrites the layout', () => {
  const raw = { projects: { content: { zh: { a: { layout: 'work' } } } } }
  const once = migrateWorkToProjects(raw)
  assert.deepEqual(once.outcome, { changed: true, action: 'layouts' })
  assert.equal((once.data.projects as { content: { zh: { a: { layout: string } } } }).content.zh.a.layout, 'featured')
  const twice = migrateWorkToProjects(once.data)
  assert.deepEqual(twice.outcome, { changed: false, action: 'unchanged' })
})

test('when both keys exist, projects wins unless it has no cards and no pages', () => {
  const withPages = migrateWorkToProjects({
    projects: { items: [], content: { zh: { a: { doc: {} } } } },
    work: { items: [{ id: 'old' }] },
  })
  assert.equal(withPages.outcome.action, 'kept-projects')
  assert.deepEqual(withPages.data.projects, { items: [], content: { zh: { a: { doc: {} } } } })

  const kept = migrateWorkToProjects({
    projects: { items: [{ id: 'new' }] },
    work: { items: [{ id: 'old' }] },
  })
  assert.equal(kept.outcome.action, 'kept-projects')
  assert.deepEqual(kept.data, { projects: { items: [{ id: 'new' }] } })

  const filled = migrateWorkToProjects({
    projects: { items: [], content: { zh: {}, en: {} } },
    work: { items: [{ id: 'old' }], content: { zh: { old: { doc: {} } } } },
  })
  assert.equal(filled.outcome.action, 'filled-empty-projects')
  assert.deepEqual(filled.data.projects, { items: [{ id: 'old' }], content: { zh: { old: { doc: {} } } } })
  assert.equal('work' in filled.data, false)
})

test('anything but an object is refused', () => {
  assert.throws(() => migrateWorkToProjects([]))
  assert.throws(() => migrateWorkToProjects(null))
})

test('a file is renamed in place, a second run does not write, and nested layout work becomes featured', () => {
  const dir = mkdtempSync(join(tmpdir(), 'migrate-projects-'))
  const path = join(dir, 'data.json')
  const original = '{\n  "work": {\n    "items": [{ "id": "a", "note": "work" }],\n    "content": { "zh": { "a": { "layout": "work" } } }\n  }\n}\n'
  writeFileSync(path, original)
  const once = migrateDataFile(path)
  assert.equal(once.action, 'renamed')
  const written = readFileSync(path, 'utf8')
  assert.equal(written.includes('"work":'), false)
  assert.equal(written.includes('"layout": "work"'), false)
  assert.equal(written.includes('"layout": "featured"'), true)
  assert.equal(written.includes('"note": "work"'), true)
  assert.equal(existsSync(path + '.migrate-tmp'), false)
  assert.equal(existsSync(path + '.migrate-bak'), false)
  const before = readFileSync(path)
  const twice = migrateDataFile(path)
  assert.deepEqual(twice, { changed: false, action: 'unchanged' })
  assert.deepEqual(readFileSync(path), before)
})

test('a projects-only file is not rewritten', () => {
  const dir = mkdtempSync(join(tmpdir(), 'migrate-projects-'))
  const path = join(dir, 'data.json')
  const original = '{ "projects" : { "items" : [] } }\n'
  writeFileSync(path, original)
  assert.deepEqual(migrateDataFile(path), { changed: false, action: 'unchanged' })
  assert.equal(readFileSync(path, 'utf8'), original)
})

test('a local R2 data.json blob is migrated and its etag follows the bytes', () => {
  const state = mkdtempSync(join(tmpdir(), 'migrate-r2-'))
  const blobId = 'blob1'
  const bucket = join(state, 'v3/r2/demo/blobs')
  mkdirSync(bucket, { recursive: true })
  const blob = join(bucket, blobId)
  writeFileSync(blob, JSON.stringify({ work: { items: [{ id: 'matsu' }] } }))
  const dbPath = join(state, 'v3/r2/miniflare-R2BucketObject/bucket.sqlite')
  mkdirSync(join(state, 'v3/r2/miniflare-R2BucketObject'), { recursive: true })
  const db = new DatabaseSync(dbPath)
  db.exec(`CREATE TABLE _mf_objects (
    key TEXT PRIMARY KEY,
    blob_id TEXT,
    version TEXT NOT NULL,
    size INTEGER NOT NULL,
    etag TEXT NOT NULL,
    uploaded INTEGER NOT NULL,
    checksums TEXT NOT NULL,
    http_metadata TEXT NOT NULL,
    custom_metadata TEXT NOT NULL
  )`)
  db.prepare('INSERT INTO _mf_objects (key, blob_id, version, size, etag, uploaded, checksums, http_metadata, custom_metadata) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
    'data.json',
    blobId,
    '1',
    1,
    'stale',
    0,
    '{}',
    '{}',
    '{}',
  )
  db.close()

  const result = migrateLocalR2(state)
  assert.equal(result.found, true)
  assert.equal(result.outcome.action, 'renamed')
  const body = readFileSync(blob)
  const parsed = JSON.parse(body.toString('utf8')) as { work?: unknown; projects?: { items: { id: string }[] } }
  assert.equal(parsed.work, undefined)
  assert.equal(parsed.projects?.items[0].id, 'matsu')
  const check = new DatabaseSync(dbPath, { readOnly: true })
  const row = check.prepare('SELECT size, etag FROM _mf_objects WHERE key = ?').get('data.json') as { size: number; etag: string }
  check.close()
  assert.equal(row.size, body.length)
  assert.equal(row.etag, createHash('md5').update(body).digest('hex'))

  const again = migrateLocalR2(state)
  assert.equal(again.outcome.changed, false)
})
