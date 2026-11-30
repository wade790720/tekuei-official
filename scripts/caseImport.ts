import { readFileSync } from 'node:fs'
import type { Doc, Lang } from '../src/lib/siteData.ts'

export interface CaseCopy {
  /** Who the client is and what we delivered, above the video. */
  lead: string
  /** The paragraphs between the video and the screenshots. */
  story: string[]
  quote?: { text: string; attr?: string }
  /** At most three, each a decision and what it gave the client. */
  points: { title: string; text: string[] }[]
  stack?: string[]
}
export interface CaseContent extends Record<Lang, CaseCopy> {
  id: string
  /** Fills the card's outside link when it is empty. */
  link: string
  /** Screenshots in order, as `<file>.webp` in the case's media folder. */
  photos: { file: string; caption: Record<Lang, string> }[]
}
/** Where each uploaded file ended up, by its name in the media folder. */
export type MediaUrls = Record<string, string>

export const CASES: CaseContent[] = JSON.parse(readFileSync(new URL('./cases/content.json', import.meta.url), 'utf8'))

const TOUR = { zh: '網站導覽', en: 'Site tour' }
const STACK = { zh: '技術', en: 'Tech' }

const text = (t: string): Doc[] => [{ type: 'text', text: t }]
const para = (t: string): Doc => ({ type: 'paragraph', content: text(t) })
const heading = (t: string): Doc => ({ type: 'heading', attrs: { level: 2 }, content: text(t) })

/**
 * One case page as an editor document: lead, video, story, quote, screenshots, points, tech.
 * @param urls  `highlight.mp4`, `highlight.webp` and each `<photo>.webp`
 */
export function caseDoc(c: CaseContent, lang: Lang, urls: MediaUrls): Doc {
  const copy = c[lang]
  const url = (name: string) => {
    const u = urls[name]
    if (!u) throw new Error(`${c.id}: ${name} was not uploaded`)
    return u
  }
  const slides = c.photos.map((p) => ({ src: url(`${p.file}.webp`), alt: p.caption[lang], caption: p.caption[lang] }))
  const stack = copy.stack ?? []
  return {
    type: 'doc',
    content: [
      { type: 'lead', content: text(copy.lead) },
      { type: 'videoCard', attrs: { src: url('highlight.mp4'), poster: url('highlight.webp'), caption: TOUR[lang], loop: true } },
      ...copy.story.map(para),
      ...(copy.quote ? [{ type: 'blockquote', attrs: { cite: copy.quote.attr ?? '' }, content: [para(copy.quote.text)] }] : []),
      { type: 'slidesCard', attrs: { slides, layout: 'gallery', collapsed: false } },
      ...copy.points.flatMap((p) => [heading(p.title), ...p.text.map(para)]),
      // a name like "AWS S3" stays on one line
      ...(stack.length ? [heading(STACK[lang]), para(stack.map((s) => s.replaceAll(' ', '\u00a0')).join(lang === 'zh' ? '、' : ', '))] : []),
    ],
  }
}
