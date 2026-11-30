import ProjectPage from '../components/ProjectPage.tsx'
import { found, notFound, pageHeaders, readSite } from '../lib/cf.server.ts'
import { langSwitchCache } from '../lib/langSwitch.ts'
import { projectPage } from '../lib/pageData.ts'
import type { ProjectPageData } from '../lib/pageData.ts'
import type { Route } from './+types/project'
export { shouldRevalidate } from '../lib/langSwitch.ts'

export const loader = async ({ context, params }: Route.LoaderArgs) => {
  const page = projectPage(await readSite(context, ['work']), params.slug)
  return page.found ? found(page) : notFound(page)
}
export const headers = pageHeaders

const cache = langSwitchCache<ProjectPageData>()
export const clientLoader = (args: Route.ClientLoaderArgs) => cache.clientLoader(args)

export default function Project({ loaderData }: Route.ComponentProps) {
  cache.useRemember(loaderData)
  return <ProjectPage work={loaderData.work} pages={loaderData.pages} />
}
