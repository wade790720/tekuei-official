import { aboutInEnglish } from '../data/about.ts'
import { readSite } from '../lib/cf.server.ts'
import { aboutPage, readerProjects } from '../lib/pageData.ts'
import { siteCases, siteJournal, sitemapXml } from '../lib/seo.ts'
import type { Route } from './+types/sitemap'

export async function loader({ context }: Route.LoaderArgs) {
  const site = await readSite(context, ['journal', 'projects', 'aboutPage'])
  const projects = readerProjects(site)
  const body = sitemapXml(siteJournal(site), siteCases(projects.items, projects), aboutInEnglish(aboutPage(site)))
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}
