import { useAdmin } from '../context/admin.ts'
import { useProjects } from '../context/projects.ts'
import { localizeProjects } from '../data/projects.ts'
import { useLang } from '../i18n'
import type { ProjectData } from '../lib/siteData.ts'

export function useProjectContent(reader: ProjectData) {
  const { lang } = useLang()
  const { editing } = useAdmin()
  const cms = useProjects()
  return { ...cms, content: localizeProjects(editing && cms.isEditing ? cms.content : reader, lang) }
}
