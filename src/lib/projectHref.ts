import { hasBody, safeHref } from './richText.ts'
import type { Body, Lang, Localized, ProjectData, ProjectItem } from './siteData.ts'

export function projectHref(href: string): string
export function projectHref(href: string | undefined): string | undefined
export function projectHref(href: string | undefined) {
  return typeof href === 'string' ? href.replace(/^\/cases\//, '/projects/') : href
}

export const projectTitle = (item: Pick<ProjectItem, 'titleEmWord' | 'title'>): string => [item.titleEmWord, item.title].filter(Boolean).join(' ')

/** A project's page body in one language, or null when it has no page. */
export const projectBody = (projects: ProjectData | undefined, id: string, lang: Lang): Body | null => projects?.content?.[lang]?.[id] ?? null

/** The project has an English version of its own once its English body is written. A project with no page counts as English, so only pages are checked. */
export const projectInEnglish = (projects: ProjectData | undefined, id: string): boolean =>
  !projectBody(projects, id, 'zh') || hasBody(projectBody(projects, id, 'en'))

/**
 * Where a project's card goes: its own page when it has one.
 * Only a project with no page goes straight to its outside link.
 * @param projects  the projects section, for the pages written in the editor
 */
export function projectLink(item: ProjectItem, projects?: ProjectData): string {
  const link = safeHref(item.link)
  if (link && !item.caseHref && !projectBody(projects, item.id, 'zh')) return link
  return projectPageHref(item)
}

/** A project's own page. */
export const projectPageHref = (item: ProjectItem): string => safeHref(projectHref(item.caseHref)) ?? `/projects/${item.id}`

function ownEnglish(item: ProjectItem): Partial<ProjectItem> {
  const own: Partial<ProjectItem> = {}
  if (item.en?.client) own.client = item.en.client
  if (item.en?.title) own.title = item.en.title
  if (item.en?.venue) own.venue = item.en.venue
  return own
}

/**
 * The projects section in one language. A project's English text is its own `en`, written in the edit panel,
 * else the bundled translation, else the Chinese.
 * @param bundledEn  English fields of the first cases, by id
 */
export function localizeProjects(projects: ProjectData, lang: Lang, bundledEn: Record<string, Partial<ProjectItem>> = {}): ProjectData {
  if (lang !== 'en') return projects
  return {
    ...projects,
    items: projects.items.map((item) => {
      const own = ownEnglish(item)
      return { ...item, ...bundledEn[item.id], ...own, ...(own.title ? { titleEmWord: '' } : {}) }
    }),
  }
}

/** What readers see: drafts stay in the editor. */
export const publishedProjects = (projects: ProjectData): ProjectData => ({ ...projects, items: projects.items.filter((item) => !item.draft) })

const paragraph = (text: string): Body => ({ doc: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] } })

/** A project that began as code, with the text its page starts with. */
export type CodeProject = ProjectItem & { page: Localized<string> }

/**
 * A copy of the projects section with the projects that began as code. One the list lacks is added, unless
 * `removed` says Wade deleted it. One the list has but with no page gets its starting page. Running it
 * again changes nothing, so it is safe on every load.
 * @param codeProjects  `page` goes to projects.content, not to the item
 */
export function withCodeProjects(projects: ProjectData, codeProjects: CodeProject[]): ProjectData {
  const next = structuredClone(projects)
  for (const { page, ...item } of codeProjects) {
    if (next.removed?.includes(item.id)) continue
    if (!next.items.some((x) => x.id === item.id)) next.items.push(structuredClone(item))
    if (projectBody(next, item.id, 'zh')) continue
    next.content = {
      zh: { ...next.content?.zh, [item.id]: paragraph(page.zh) },
      en: { ...next.content?.en, [item.id]: paragraph(page.en) },
    }
  }
  return next
}
