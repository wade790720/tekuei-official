import portraitThumb from './ascii-reveal/thumb.webp'
import portraitVideo from './ascii-reveal/preview.mp4'
import shatterThumb from './shatter-footer/thumb.webp'
import { labLinks } from './index.ts'
import type { LabId } from './index.ts'
import type { Lang, ProjectItem } from '../lib/siteData.ts'

export const LAB_THUMBS: Record<LabId, { url: string; video?: string }> = {
  'ascii-reveal': { url: portraitThumb, video: portraitVideo },
  'shatter-footer': { url: shatterThumb },
}

/** Projects list cards for the labs, numbered after the client cases. */
export function labProjectItems(lang: Lang, startNum: number): ProjectItem[] {
  return labLinks(lang).map((x, i) => ({
    ...x,
    num: String(startNum + i).padStart(2, '0'),
    thumbImage: LAB_THUMBS[x.id],
  }))
}
