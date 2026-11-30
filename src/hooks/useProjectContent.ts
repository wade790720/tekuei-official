import { useAdmin } from '../context/admin.ts'
import { useProjects } from '../context/projects.ts'
import { localizeProjects } from '../data/projects.ts'
import { useLang } from '../i18n'
import type { ProjectData } from '../lib/siteData.ts'

/**
 * The projects section as the page shows it, in the reader's language: the page's loader data (no drafts),
 * or in edit mode the draft.
 * @param reader  the page's loader data
 */
export function useProjectContent(reader: ProjectData) {
  const { lang } = useLang()
  const { editing } = useAdmin()
  const cms = useProjects()
  return { ...cms, content: localizeProjects(editing && cms.isEditing ? cms.content : reader, lang) }
}
