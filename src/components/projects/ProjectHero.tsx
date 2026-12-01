import type { ProjectFact } from '../../data/projects.ts'
import '../../styles/projectHero.css'

interface ProjectHeroProps {
  cover?: string
  coverSrcSet?: string
  coverSizes?: string
  background?: string
  num: string
  title: string
  facts: ProjectFact[]
}

export function ProjectHero({ cover, coverSrcSet, coverSizes, background, num, title, facts }: ProjectHeroProps) {
  return (
    <header className="project-hero">
      <div className="project-hero__cover fade-in" style={!cover && background ? { background } : undefined} aria-hidden>
        {cover ? (
          <img
            src={cover}
            srcSet={coverSrcSet}
            sizes={coverSizes ?? '100vw'}
            alt=""
            fetchPriority="high"
            decoding="sync"
          />
        ) : null}
      </div>
      <div className="project-hero__num fade-in" style={{ '--i': 1 }}>
        {num}
      </div>
      <h1 className="project-hero__title fade-in" style={{ '--i': 2 }}>{title}</h1>
      <dl className="project-hero__facts fade-in" style={{ '--i': 3 }}>
        {facts.map(([label, lines, href]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {href ? (
                <a href={href} target="_blank" rel="noreferrer">
                  {lines[0]} ↗
                </a>
              ) : (
                lines.map((line) => <span key={line}>{line}</span>)
              )}
            </dd>
          </div>
        ))}
      </dl>
    </header>
  )
}
