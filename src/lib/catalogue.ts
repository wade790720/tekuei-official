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

/** A stack of two or more photos, the one layout that holds the page still while it plays. */
const isStack = (node: Doc): boolean => node.type === 'slidesCard' && node.attrs?.layout === 'stack' && photosIn([node]) > 1

/** Splits a run of blocks at its first stack. */
export function splitAtStack(nodes: Doc[]): { lead: Doc[]; stack: Doc | undefined; rest: Doc[] } {
  const at = nodes.findIndex(isStack)
  return at < 0 ? { lead: nodes, stack: undefined, rest: [] } : { lead: nodes.slice(0, at), stack: nodes[at], rest: nodes.slice(at + 1) }
}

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
