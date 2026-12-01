import { aboutInEnglish } from '../data/about.ts'
import { readSite } from '../lib/cf.server.ts'
import { aboutPage, readerProjects } from '../lib/pageData.ts'
import { localizeProjects } from '../data/projects.ts'
import { llmsTxt, siteCases, siteJournal } from '../lib/seo.ts'
import type { Route } from './+types/llms'

export async function loader({ context }: Route.LoaderArgs) {
  const site = await readSite(context, ['journal', 'projects', 'aboutPage'])
  const projects = readerProjects(site)
  const body = llmsTxt(siteJournal(site), siteCases(projects.items, projects), siteCases(localizeProjects(projects, 'en').items, projects, 'en'), aboutInEnglish(aboutPage(site)))
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}
