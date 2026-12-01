import JournalPostPage from '../components/journal/JournalPostPage.tsx'
import { getDefaultJournal } from '../data/journal.ts'
import { found, notFound, pageHeaders, readSite } from '../lib/cf.server.ts'
import { langSwitchCache } from '../lib/langSwitch.ts'
import { journalPost } from '../lib/pageData.ts'
import type { PostPageData } from '../lib/pageData.ts'
import type { Route } from './+types/journal-post'
export { shouldRevalidate } from '../lib/langSwitch.ts'

export const loader = async ({ context, params }: Route.LoaderArgs) => {
  const post = journalPost(await readSite(context, ['journal']), params.slug)
  return post ? found(post) : notFound({ journal: getDefaultJournal(), postInEnglish: false })
}
export const headers = pageHeaders

const cache = langSwitchCache<PostPageData>()
export const clientLoader = (args: Route.ClientLoaderArgs) => cache.clientLoader(args)

export default function JournalPost({ loaderData }: Route.ComponentProps) {
  cache.useRemember(loaderData)
  return <JournalPostPage journal={loaderData.journal} postInEnglish={loaderData.postInEnglish} />
}
