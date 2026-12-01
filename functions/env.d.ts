interface BucketObject {
  etag: string
  httpEtag: string
  body: BodyInit
  httpMetadata?: { contentType?: string }
  size?: number
  /** The part read, when get was given a Range header. */
  range?: { offset?: number; length?: number; suffix?: number }
  text(): Promise<string>
  json(): Promise<unknown>
}
interface PutOptions {
  httpMetadata?: { contentType?: string }
  onlyIf?: { etagMatches: string }
}
interface BucketList {
  objects: { key: string; size: number; uploaded: Date }[]
  truncated: boolean
  cursor?: string
}
export interface Bucket {
  get(key: string, options?: { range: Headers }): Promise<BucketObject | null>
  head(key: string): Promise<{ etag: string } | null>
  put(key: string, value: string | ArrayBuffer, options?: PutOptions): Promise<{ etag: string; httpEtag: string } | null>
  list(options: { prefix: string; cursor?: string }): Promise<BucketList>
}

export interface Env {
  BUCKET: Bucket
  ADMIN_SECRET?: string
  SESSION_SECRET?: string
  AI?: { run(model: string, inputs: Record<string, unknown>): Promise<unknown> }
}

/** What the /api handlers read from the Pages context. */
export interface ApiContext {
  request: Request
  env: Env
}
