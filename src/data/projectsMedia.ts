import matsuCover960 from '../assets/projects/matsu-biennial-cover-960.webp'
import matsuCover1600 from '../assets/projects/matsu-biennial-cover-1600.webp'
import type { ProjectItem } from '../lib/siteData.ts'

type CodeCover = {
  url: string
  srcSet: string
  sizes: string
  replaces: string
}

const CODE_COVERS: Record<string, CodeCover> = {
  // matsubiennial.tw, the home page banner at dusk, in place of the 850px picture stored before
  'matsu-biennial': {
    url: matsuCover1600,
    srcSet: `${matsuCover960} 960w, ${matsuCover1600} 1600w`,
    sizes: '(max-width: 720px) 100vw, 50vw',
    replaces: '41fefb8d-b7f5-4119-b5e1-a7fdb65d8868',
  },
}

function codeCover(item: ProjectItem | null | undefined): CodeCover | undefined {
  const stored = item?.thumbImage?.url
  const code = item ? CODE_COVERS[item.id] : undefined
  return code && (!stored || stored.includes(code.replaces)) ? code : undefined
}

/** The picture on a project's list card and at the top of its page. */
export function projectCover(item: ProjectItem | null | undefined): string | undefined {
  return codeCover(item)?.url ?? item?.thumbImage?.url
}

/** Responsive sources for coded covers; undefined when the cover is only a stored URL. */
export function projectCoverPicture(
  item: ProjectItem | null | undefined,
): { src: string; srcSet: string; sizes: string } | undefined {
  const code = codeCover(item)
  if (!code) return undefined
  return { src: code.url, srcSet: code.srcSet, sizes: code.sizes }
}
