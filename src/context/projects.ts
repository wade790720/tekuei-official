import { createContext, use } from 'react'
import type { CmsSection } from '../hooks/useCmsSection.ts'
import type { ProjectData } from '../lib/siteData.ts'

export const ProjectContext = createContext<CmsSection<ProjectData> | null>(null)

/** The `projects` section of the site data. */
export function useProjects(): CmsSection<ProjectData> {
  const ctx = use(ProjectContext)
  if (!ctx) throw new Error('useProjects needs <ProjectProvider>')
  return ctx
}
