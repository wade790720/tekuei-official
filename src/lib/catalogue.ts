import type { Doc } from './siteData.ts'

export interface Chapter {
  /** two digits, in reading order: the anchor and the number printed beside the title */
  num: string
  title: string
  nodes: Doc[]
  photos: number
}

export const photosIn = (nodes: Doc[]): number =>
  nodes.reduce((n, node) => {
    if (node.type === 'imageCard') return n + 1
    if (node.type === 'slidesCard' && Array.isArray(node.attrs?.slides)) return n + node.attrs.slides.length
    return n
  }, 0)

const textOf = (node: Doc): string => (node.content ?? []).map((c) => c.text ?? '').join('').trim()

/** An exhibition page read as a catalogue: what comes before the first level-2 heading is the opening, and each such heading starts a chapter. */
export function chaptersOf(doc: Doc): { intro: Doc[]; chapters: Chapter[] } {
  const intro: Doc[] = []
  const chapters: Chapter[] = []
  for (const node of doc.content ?? []) {
    if (node.type === 'heading' && node.attrs?.level !== 3) {
      chapters.push({ num: String(chapters.length + 1).padStart(2, '0'), title: textOf(node), nodes: [], photos: 0 })
    } else {
      ;(chapters.at(-1)?.nodes ?? intro).push(node)
    }
  }
  for (const c of chapters) c.photos = photosIn(c.nodes)
  return { intro, chapters }
}
