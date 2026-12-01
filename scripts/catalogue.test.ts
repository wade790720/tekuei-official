import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { chaptersOf, splitAtStack } from '../src/lib/catalogue.ts'

const p = (text: string) => ({ type: 'paragraph', content: [{ type: 'text', text }] })
const h = (text: string, level = 2) => ({ type: 'heading', attrs: { level }, content: [{ type: 'text', text }] })
const slides = (n: number) => ({ type: 'slidesCard', attrs: { layout: 'gallery', slides: Array.from({ length: n }, () => ({ src: 'a.webp' })) } })

describe('chaptersOf', () => {
  it('keeps what comes before the first heading as the opening and numbers each chapter', () => {
    const { intro, chapters } = chaptersOf({ type: 'doc', content: [p('open'), slides(2), h('概念'), p('text'), h('現場'), slides(3), slides(4), { type: 'imageCard', attrs: { src: 'b.webp' } }] })
    assert.equal(intro.length, 2)
    assert.deepEqual(chapters.map((c) => [c.num, c.title, c.nodes.length, c.photos]), [['01', '概念', 1, 0], ['02', '現場', 3, 8]])
  })

  it('leaves a level-3 heading inside its chapter', () => {
    const { chapters } = chaptersOf({ type: 'doc', content: [h('A'), h('sub', 3), p('x')] })
    assert.equal(chapters.length, 1)
    assert.equal(chapters[0].nodes.length, 2)
  })

  it('reads a page with no headings as all opening', () => {
    const { intro, chapters } = chaptersOf({ type: 'doc', content: [p('a')] })
    assert.equal(intro.length, 1)
    assert.equal(chapters.length, 0)
  })
})

describe('splitAtStack', () => {
  const stack = (n: number) => ({ type: 'slidesCard', attrs: { layout: 'stack', slides: Array.from({ length: n }, () => ({ src: 'a.webp' })) } })

  it('splits at the first stack and leaves a later one in the rest', () => {
    assert.deepEqual(splitAtStack([p('a'), stack(2), p('b'), stack(3)]), { lead: [p('a')], stack: stack(2), rest: [p('b'), stack(3)] })
  })

  it('leaves a one-photo stack and other layouts where they are', () => {
    assert.deepEqual(splitAtStack([stack(1), slides(3)]), { lead: [stack(1), slides(3)], stack: undefined, rest: [] })
  })
})
