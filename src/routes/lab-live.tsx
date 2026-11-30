import LabLive from '../labs/LabLive.tsx'
import { LAB_BY_ID } from '../labs/index.ts'
import { redirect } from 'react-router'
import { notFound, pageHeaders } from '../lib/cf.server.ts'
import { MOVED } from '../lib/seo.ts'
import type { PageHandle } from '../lib/htmlClass.ts'
import type { Route } from './+types/lab-live'
export { shouldRevalidate } from '../lib/langSwitch.ts'

export const handle: PageHandle = {
  htmlClass: () => 'lab-live-doc',
}

export const loader = ({ request, params }: Route.LoaderArgs) => {
  const moved = MOVED[`/labs/${params.slug}`]
  if (moved) throw redirect(`${moved}/live${new URL(request.url).search}`, 301)
  return Object.hasOwn(LAB_BY_ID, params.slug) ? null : notFound(null)
}
export const headers = pageHeaders

export default function LabLiveRoute() {
  return <LabLive />
}
