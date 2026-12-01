import { cloneProjects, getDefaultProjects } from '../data/projects.ts'
import { useCmsSection } from '../hooks/useCmsSection.ts'
import { ProjectContext } from './projects.ts'
import type { ReactNode } from 'react'

export function ProjectProvider({ children }: { children: ReactNode }) {
  const cms = useCmsSection('projects', getDefaultProjects, cloneProjects)
  return <ProjectContext value={cms}>{children}</ProjectContext>
}
