import matsuCover from '../assets/projects/matsu-biennial-cover.jpg'
import type { ProjectItem } from '../lib/siteData.ts'

const CODE_COVERS: Record<string, { url: string; replaces: string }> = {
  // matsubiennial.tw, the home page banner at dusk, in place of the 850px picture stored before
  'matsu-biennial': { url: matsuCover, replaces: '41fefb8d-b7f5-4119-b5e1-a7fdb65d8868' },
}

/** The picture on a project's list card and at the top of its page. */
export function projectCover(item: ProjectItem | null | undefined): string | undefined {
  const stored = item?.thumbImage?.url
  const code = item ? CODE_COVERS[item.id] : undefined
  return code && (!stored || stored.includes(code.replaces)) ? code.url : stored
}
