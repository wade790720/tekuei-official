import { lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import { useAdmin } from '../../context/admin.ts'
import { useJournal } from '../../context/journal.ts'
import { useLang } from '../../i18n'
import { listSiteImages, uploadSiteImage } from '../../lib/adminApi.ts'
import { getDoc } from '../../lib/richText.ts'
import { RichText } from '../RichText.tsx'
import type { Doc } from '../../lib/siteData.ts'

const Editor = lazy(() => import('../Editor.tsx').then((m) => ({ default: m.Editor })))

/**
 * The post body. In edit mode it is the editor, in place on the page, so what Wade types is what readers see.
 * Otherwise, and while Tiptap loads, it is `children` (the RichText of the saved post).
 */
interface JournalPostBodyProps {
  slug: string
  children: ReactNode
}

export function JournalPostBody({ slug, children }: JournalPostBodyProps) {
  const { lang } = useLang()
  const admin = useAdmin()
  const cms = useJournal()
  const body = admin.editing && cms.isEditing ? cms.draft?.content[lang]?.[slug] : null
  if (!body) return children

  const setDoc = (doc: Doc) =>
    cms.updateDraft((d) => {
      d.content[lang][slug] = { doc }
    })
  const upload = async (file: File) => (await uploadSiteImage(file, admin.getToken())).url
  const images = () => listSiteImages(admin.getToken())

  return (
    <Suspense fallback={children}>
      <Editor key={`${slug}-${lang}-${admin.editorKey}`} doc={getDoc(body)} onChange={setDoc} upload={upload} images={images} previewing={admin.previewing} />
      {admin.previewing ? <RichText doc={getDoc(body)} /> : null}
    </Suspense>
  )
}
