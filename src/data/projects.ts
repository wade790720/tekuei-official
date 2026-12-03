import { siteDefaults } from './siteDefaults.ts'
import { localizeProjects as localizeIn, projectBody, projectHref, projectLink, projectTitle, publishedProjects, withCodeProjects } from '../lib/projectHref.ts'
import type { CodeProject } from '../lib/projectHref.ts'
import { safeHref } from '../lib/richText.ts'
import { LANGS } from '../lib/siteData.ts'
import type { Lang, Localized, ProjectData, ProjectItem, ProjectType } from '../lib/siteData.ts'

export { projectBody, projectHref, projectLink, projectTitle, publishedProjects }

export const DEFAULT_PROJECTS = siteDefaults.projects
export const PROJECT_ITEMS = siteDefaults.projects.items.map((item) => ({ ...item, caseHref: projectHref(item.caseHref) }))

export const PROJECTS_PAGE = {
  zh: { title: 'TEKUEI · Projects', pre: 'PROJECTS · 專案', heading: 'Projects', countSuffix: 'Projects', description: 'Wade 做過的網站、展覽和個人項目' },
  en: { title: 'TEKUEI · Projects', pre: 'PROJECTS', heading: 'Projects', countSuffix: 'Projects', description: 'Websites, exhibitions and side projects by Wade' },
}

const SECTION_NAMES: Record<ProjectType, Localized<string>> = {
  web: { zh: '網站', en: 'Websites' },
  exhibition: { zh: '展覽', en: 'Exhibitions' },
  side: { zh: '個人項目', en: 'Side Projects' },
}
export const PROJECT_SECTIONS: ({ id: ProjectType } & Localized<string>)[] = (['web', 'exhibition', 'side'] as const).map((id) => ({
  id,
  ...SECTION_NAMES[id],
}))

/** The section a project is listed in. */
export const projectType = (item: ProjectItem): ProjectType => item.type ?? PROJECT_TYPES[item.id] ?? 'web'

/**
 * The projects before and after this one on the Projects list, skipping drafts and those with no page of their own.
 * @param pages  ids of the projects with a page
 */
export function adjacentProjects(items: ProjectItem[], id: string, pages: string[]): { prev: ProjectItem | null; next: ProjectItem | null } {
  const order = PROJECT_SECTIONS.flatMap((s) => items.filter((x) => projectType(x) === s.id && !x.draft && pages.includes(x.id)))
  const i = order.findIndex((x) => x.id === id)
  if (i < 0) return { prev: null, next: null }
  return { prev: order[i - 1] ?? null, next: order[i + 1] ?? null }
}

/** A project's number on the Projects list, as two digits: section by section, in saved order. */
export const projectNumber = (items: ProjectItem[], id: string): string =>
  String(PROJECT_SECTIONS.flatMap((s) => items.filter((x) => projectType(x) === s.id)).findIndex((x) => x.id === id) + 1).padStart(2, '0')

export const PROJECT_TYPES: Record<string, ProjectType> = {
  'matsu-biennial': 'web',
  monolab: 'web',
  'lustre-yellow': 'web',
  sre: 'web',
}

export const getDefaultProjects = (): ProjectData => DEFAULT_PROJECTS

const BUNDLED_EN: Record<string, Partial<ProjectItem>> = {
  'matsu-biennial': { client: 'Matsu Biennial · National Matsu Arts Festival', title: 'Biennial', titleEmWord: 'Matsu' },
  monolab: { client: 'MONOLAB · MORAN Interactive Design', title: 'MONOLAB', titleEmWord: '' },
  'lustre-yellow': { client: 'Lustre Yellow · Crystal Art Flowers', title: 'Lustre Yellow', titleEmWord: '' },
}
/** The projects section in one language, with the translations bundled above for the first cases. */
export const localizeProjects = (projects: ProjectData, lang: Lang): ProjectData => localizeIn(projects, lang, BUNDLED_EN)

export const PROJECT_PAGE_LABELS = {
  zh: { home: '首頁', crumbs: '導覽路徑', back: '返回 Projects', notFound: '找不到這個專案', visit: '造訪網站', num: 'Project', type: 'Type', client: 'Client', scope: 'Scope', link: 'Link', onView: 'On view', noPage: '這個專案沒有內頁，卡片直接連到外部連結。在右邊的面板可以建立內頁。', untranslated: 'This project is only in Chinese for now.', contents: '目錄', more: '其他專案', next: 'Next', prev: '上一個', intro: '前言', photos: '{n} 張' },
  en: { home: 'Home', crumbs: 'Breadcrumb', back: 'Back to Projects', notFound: 'Project not found', visit: 'Visit site', num: 'Project', type: 'Type', client: 'Client', scope: 'Scope', link: 'Link', onView: 'On view', noPage: '這個專案沒有內頁，卡片直接連到外部連結。在右邊的面板可以建立內頁。', untranslated: 'This project is only in Chinese for now.', contents: 'Contents', more: 'More projects', next: 'Next', prev: 'Previous', intro: 'Introduction', photos: '{n} photos' },
}

/** The site's name alone: a long path does not fit in the fact row. A link that is not a full URL shows as written. */
export function linkLabel(link: string): string {
  try {
    const host = new URL(link).hostname.replace(/^www\./, '')
    if (host) return host
  } catch {
    /* relative, or not a URL at all */
  }
  return link.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}

/**
 * The row of facts a project's page opens with, read from its card: [label, lines, href?]. Empty ones are left out.
 * An exhibition shows when and where it was on instead of a link.
 */
export type ProjectFact = [label: string, lines: string[], href?: string]
export function projectFacts(item: ProjectItem, lang: Lang): ProjectFact[] {
  const t = PROJECT_PAGE_LABELS[lang]
  const type = projectType(item)
  const link = safeHref(item.link)
  const onView = [item.date, item.venue].filter((line): line is string => Boolean(line))
  const facts: (ProjectFact | '' | 0 | null | undefined)[] = [
    [t.type, [SECTION_NAMES[type][lang]]],
    item.client && [t.client, [item.client]],
    item.tags?.length && [t.scope, item.tags],
    type === 'exhibition' ? onView.length && [t.onView, onView] : link && [t.link, [linkLabel(link)], link],
  ]
  return facts.filter((f): f is ProjectFact => Array.isArray(f))
}

const CODE_PROJECTS: CodeProject[] = [
  {
    id: 'sre',
    type: 'web',
    client: 'SRE · 風睿能源',
    title: 'SRE',
    tags: ['Web Development', 'Architecture'],
    link: 'https://www.sreglobal.com/',
    thumbBg: 'linear-gradient(135deg, color-mix(in srgb, var(--surface-2) 96%, transparent) 0%, color-mix(in srgb, var(--surface-1) 88%, transparent) 45%, rgba(16, 15, 17, 0.8) 100%)',
    thumbImage: { url: '' },
    en: { client: 'SRE · Synera Renewable Energy', title: 'SRE' },
    page: {
      zh: '開發風睿能源的官方網站，負責技術、架構決策與整合。',
      en: 'The official site for Synera Renewable Energy: technology, architecture and delivery.',
    },
  },
]
export const CODE_PROJECT_IDS = CODE_PROJECTS.map((item) => item.id)

/** The project's card or page differs between a and b, in either language. */
export function projectChanged(a: ProjectData, b: ProjectData, id: string): boolean {
  const one = (p: ProjectData) => JSON.stringify([p.items.find((i) => i.id === id), LANGS.map((l) => p.content?.[l]?.[id])])
  return one(a) !== one(b)
}

export const cloneProjects = (projects: ProjectData): ProjectData => withCodeProjects(projects, CODE_PROJECTS)

export const PROJECT_LABELS = {
  zh: { draft: '未發布' },
}
