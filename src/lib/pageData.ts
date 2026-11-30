import { getDefaultAbout } from '../data/about.ts'
import { getAdjacentPosts, getDefaultJournal, postInEnglish, readableJournal } from '../data/journal.ts'
import type { ReadableJournal } from '../data/journal.ts'
import { cloneProjects, getDefaultProjects } from '../data/projects.ts'
import { projectBody, projectInEnglish, projectLink, publishedProjects } from './projectHref.ts'
import { LANGS } from './siteData.ts'
import type { AboutPageData, Body, Lang, ProjectData, SiteData } from './siteData.ts'

const eachLang = <T>(f: (lang: Lang) => T): Record<Lang, T> => ({ zh: f('zh'), en: f('en') })

/** The Journal list: every published post's card, no bodies. */
export function journalList(site: SiteData): ReadableJournal {
  const { posts } = readableJournal(site.journal ?? getDefaultJournal())
  return { posts, content: { zh: {}, en: {} } }
}

export interface PostPageData {
  journal: ReadableJournal
  postInEnglish: boolean
}

/** One post with its body, and the posts before and after it for the links at the end. Null for an unknown slug or a draft. */
export function journalPost(site: SiteData, slug: string): PostPageData | null {
  const stored = site.journal ?? getDefaultJournal()
  const journal = readableJournal(stored)
  if (!journal.content.zh[slug] || !journal.posts.zh.some((p) => p.slug === slug)) return null
  const shown = new Set([slug])
  for (const lang of LANGS) {
    const { prev, next } = getAdjacentPosts(journal, slug, lang)
    if (prev) shown.add(prev.slug)
    if (next) shown.add(next.slug)
  }
  return {
    journal: {
      posts: eachLang((lang) => journal.posts[lang].filter((p) => shown.has(p.slug))),
      content: eachLang((lang): Record<string, Body> => {
        const body = journal.content[lang][slug]
        return body ? { [slug]: body } : {}
      }),
    },
    postInEnglish: postInEnglish(stored, slug),
  }
}

/** The projects section as readers see it: the projects that began as code added, drafts left out. */
export const readerProjects = (site: SiteData): ProjectData => publishedProjects(cloneProjects(site.projects ?? getDefaultProjects()))

/** The Projects list: the cards, each already pointing where it goes, without the pages' bodies. */
export type ProjectListData = ProjectData & {
  /** The projects with an English version of their own (projectInEnglish, the sitemap's rule). */
  inEnglish: string[]
}

export function projectList(site: SiteData): ProjectListData {
  const projects = readerProjects(site)
  return {
    items: projects.items.map((item) => ({ ...item, caseHref: projectLink(item, projects) })),
    inEnglish: projects.items.filter((item) => projectInEnglish(projects, item.id)).map((item) => item.id),
  }
}

/** A project page: every card (for its number) and this project's body. */
export interface ProjectPageData {
  projects: ProjectData
  found: boolean
  /** Ids of the projects with a page of their own, for the previous and next links: `projects` carries only this page's body. */
  pages: string[]
}

export function projectPage(site: SiteData, slug: string): ProjectPageData {
  const projects = readerProjects(site)
  const pages = projects.items.filter((x) => projectLink(x, projects).startsWith('/')).map((x) => x.id)
  const found = projects.items.some((x) => x.id === slug) && Boolean(projectBody(projects, slug, 'zh'))
  const content = eachLang((lang): Record<string, Body> => {
    const body = found && projectBody(projects, slug, lang)
    return body ? { [slug]: body } : {}
  })
  return { projects: { items: projects.items, content }, found, pages }
}

export const aboutPage = (site: SiteData): AboutPageData => site.aboutPage ?? getDefaultAbout()
