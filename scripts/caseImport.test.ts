import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { CASES, caseDoc } from './caseImport.ts'
import type { CaseContent } from './caseImport.ts'

const urlsOf = (c: CaseContent) => Object.fromEntries(['highlight.mp4', 'highlight.webp', ...c.photos.map((p) => `${p.file}.webp`)].map((n) => [n, `/api/file/${n}`]))

describe('caseImport', () => {
  it('lays every case out as lead, video, story, screenshots, then at most three points', () => {
    for (const c of CASES) {
      assert.ok(c.zh.points.length <= 3 && c.en.points.length === c.zh.points.length, c.id)
      const types = caseDoc(c, 'zh', urlsOf(c)).content?.map((n) => n.type) ?? []
      assert.deepEqual(types.slice(0, 2), ['lead', 'videoCard'], c.id)
      assert.ok(types.indexOf('slidesCard') > 2, `${c.id}: text sits between the video and the screenshots`)
      assert.equal(types.filter((t) => t === 'slidesCard').length, 1, c.id)
    }
  })

  it('keeps a name in the tech line on one line and stops when a file was not uploaded', () => {
    const monolab = CASES.find((c) => c.id === 'monolab')
    assert.ok(monolab)
    const last = caseDoc(monolab, 'zh', urlsOf(monolab)).content?.at(-1)
    assert.match(last?.content?.[0]?.text ?? '', /AWS\u00a0S3/)
    assert.throws(() => caseDoc(monolab, 'zh', {}), /01-immersive-home\.webp was not uploaded/)
  })
})
