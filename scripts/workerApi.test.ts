import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { routeApi } from '../workers/api.ts'
import { fakeR2 } from './fakeR2.ts'
import { testCodes } from './testCodes.ts'

const { right: SECRET } = testCodes()
const env = () => ({
  ADMIN_SECRET: SECRET,
  SESSION_SECRET: 'test-signing-key-'.repeat(2),
  BUCKET: fakeR2({ 'data.json': { journal: { posts: { zh: [], en: [] }, content: { zh: {}, en: {} } } }, 'images/a.png': 'png' }),
})
const auth = { Authorization: `Bearer ${SECRET}` }

async function call(method: string, path: string, init: RequestInit = {}) {
  const res = routeApi(new Request(`https://tekuei.com${path}`, { method, ...init }), env())
  assert.ok(res, `${method} ${path} is not in the table`)
  return res
}

describe('Worker API table', () => {
  it('GET and HEAD /api/data reach the data handler, which asks for the code', async () => {
    for (const method of ['GET', 'HEAD']) {
      assert.equal((await call(method, '/api/data')).status, 401)
      const res = await call(method, '/api/data', { headers: auth })
      assert.equal(res.status, 200)
      assert.ok(res.headers.get('ETag'), `${method} has the data ETag`)
    }
  })

  it('PUT /api/data reaches the data handler, which refuses a save without If-Match', async () => {
    const res = await call('PUT', '/api/data', { headers: auth, body: '{}' })
    assert.equal(res.status, 409)
  })

  it('POST /api/upload reaches the upload handler', async () => {
    const res = await call('POST', '/api/upload', { headers: auth, body: new FormData() })
    assert.equal(res.status, 400)
    assert.deepEqual(await res.json(), { error: 'Missing file' })
  })

  it('POST /api/upload stores the same file once, under a name from its content', async () => {
    const bucket = fakeR2()
    const send = () => {
      const form = new FormData()
      form.append('file', new File(['same bytes'], 'a.png', { type: 'image/png' }))
      return routeApi(new Request('https://tekuei.com/api/upload', { method: 'POST', headers: auth, body: form }), { ADMIN_SECRET: SECRET, BUCKET: bucket })
    }
    const first: unknown = await (await send())?.json()
    const second: unknown = await (await send())?.json()
    assert.deepEqual(first, second)
    assert.equal((await bucket.list({ prefix: 'images/' })).objects.length, 1)
  })

  it('POST /api/upload stores an mp4 under videos/', async () => {
    const bucket = fakeR2()
    const form = new FormData()
    form.append('file', new File(['mp4 bytes'], 'tour.mp4', { type: 'video/mp4' }))
    const res = await routeApi(new Request('https://tekuei.com/api/upload', { method: 'POST', headers: auth, body: form }), { ADMIN_SECRET: SECRET, BUCKET: bucket })
    const body: unknown = await res?.json()
    assert.ok(typeof body === 'object' && body !== null && 'key' in body && typeof body.key === 'string' && /^videos\/[0-9a-f]{32}\.mp4$/.test(body.key))
  })

  it('GET /api/file/* answers a byte range with 206, as Safari needs for video', async () => {
    const bucket = fakeR2()
    bucket.get = async (_key, opts) => ({
      etag: 'e', httpEtag: '"e"', body: 'abcd', size: 10, httpMetadata: { contentType: 'video/mp4' },
      range: opts ? { offset: 2, length: 4, suffix: undefined } : undefined, text: async () => 'abcd', json: async () => null,
    })
    const res = await routeApi(new Request('https://tekuei.com/api/file/videos/a.mp4', { headers: { Range: 'bytes=2-5' } }), { ADMIN_SECRET: SECRET, BUCKET: bucket })
    assert.equal(res?.status, 206)
    assert.equal(res?.headers.get('Content-Range'), 'bytes 2-5/10')
    assert.equal(res?.headers.get('Accept-Ranges'), 'bytes')
  })

  it('GET /api/images asks for the code, then lists the uploaded images', async () => {
    assert.equal((await call('GET', '/api/images')).status, 401)
    const res = await call('GET', '/api/images', { headers: auth })
    const body: unknown = await res.json()
    assert.ok(typeof body === 'object' && body !== null && 'images' in body && Array.isArray(body.images))
    assert.deepEqual(body.images.map((i: { url: string }) => i.url), ['https://tekuei.com/api/file/images/a.png'])
  })

  it('POST /api/translate reaches the translate handler', async () => {
    const res = await call('POST', '/api/translate', { headers: auth, body: '{}' })
    assert.equal(res.status, 503, 'no AI binding in the fake env')
  })

  it('POST /api/admin/verify reaches the verify handler', async () => {
    const res = await call('POST', '/api/admin/verify', { headers: auth })
    const body: unknown = await res.json()
    assert.ok(typeof body === 'object' && body !== null && 'token' in body, 'answers with a token')
  })

  it('GET /api/file/* reaches the file handler', async () => {
    const res = await call('GET', '/api/file/images/a.png')
    assert.equal(res.status, 200)
    assert.equal(await res.text(), '"png"')
  })

  it('leaves /sitemap.xml and /llms.txt to React Router', () => {
    for (const path of ['/sitemap.xml', '/llms.txt']) assert.equal(routeApi(new Request(`https://tekuei.com${path}`), env()), undefined)
  })

  it('answers 405 to a method the handler does not export', async () => {
    for (const [method, path] of [
      ['GET', '/api/upload'],
      ['GET', '/api/translate'],
      ['GET', '/api/admin/verify'],
      ['POST', '/api/data'],
      ['DELETE', '/api/data'],
      ['PATCH', '/api/data'],
      ['PUT', '/api/file/images/a.png'],
    ]) {
      assert.equal((await call(method, path)).status, 405, `${method} ${path}`)
    }
  })

  it('leaves pages to React Router', () => {
    for (const path of ['/', '/journal', '/api/file', '/api/data/', '/api/nope']) {
      assert.equal(routeApi(new Request(`https://tekuei.com${path}`), env()), undefined, path)
    }
  })
})
