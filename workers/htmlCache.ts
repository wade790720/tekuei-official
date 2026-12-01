import type { Bucket } from '../functions/env.d.ts'

interface PageCache {
  match(key: Request): Promise<Response | undefined>
  put(key: Request, response: Response): Promise<void>
}

export interface CacheDeps {
  cache: PageCache
  bucket: Bucket
  /** The deployment's version id: a new deploy renames the JS and CSS files the HTML points at. */
  deploy: string
  waitUntil(promise: Promise<unknown>): void
}

// The Free plan allows 10 ms of CPU per request and a page render takes 5 to 40, so readers get a stored copy.
const KEPT = 'public, max-age=604800'
const BROWSER = 'X-Page-Cache-Control'

function cacheKeyUrl(requestUrl: string, version: string): URL {
  const key = new URL(requestUrl)
  const tag = key.searchParams.get('tag')
  key.search = ''
  if (tag !== null) key.searchParams.set('tag', tag)
  key.searchParams.set('__v', version)
  return key
}

/** The page from the data center's cache, or `render()` stored there when the page says it may be cached. */
export async function cachedPage(request: Request, deps: CacheDeps, render: () => Promise<Response>): Promise<Response> {
  if (request.method !== 'GET') return render()
  let data: { etag?: string } | null
  try {
    data = await deps.bucket.head('data.json')
  } catch {
    return render()
  }
  const keyRequest = new Request(cacheKeyUrl(request.url, `${deps.deploy}.${data?.etag ?? 'none'}`).href)

  const hit = await deps.cache.match(keyRequest)
  if (hit) {
    const page = new Response(hit.body, hit)
    page.headers.set('Cache-Control', hit.headers.get(BROWSER) ?? 'no-cache')
    page.headers.delete(BROWSER)
    page.headers.set('X-Page-Cache', 'hit')
    return page
  }

  const response = await render()
  const browser = response.headers.get('Cache-Control') ?? ''
  if (response.status !== 200 || !browser.startsWith('public')) return response
  const stored = new Response(response.clone().body, response)
  stored.headers.set('Cache-Control', KEPT)
  stored.headers.set(BROWSER, browser)
  deps.waitUntil(deps.cache.put(keyRequest, stored))
  const page = new Response(response.body, response)
  page.headers.set('X-Page-Cache', 'miss')
  return page
}
