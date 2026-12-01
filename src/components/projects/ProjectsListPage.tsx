import { lazy, Suspense, useEffect, useRef, useSyncExternalStore } from 'react'
import { Link } from 'react-router'
import { useProjectContent } from '../../hooks/useProjectContent.ts'
import { labProjectItems } from '../../labs/media.ts'
import { SiteFooter } from '../SiteFooter.tsx'
import { projectCover, projectCoverPicture } from '../../data/projectsMedia.ts'
import { PageHead } from '../PageHead.tsx'
import { collectionLd } from '../../lib/seo.ts'
import { projectLink, PROJECT_SECTIONS, PROJECTS_PAGE, projectTitle, projectType, PROJECT_LABELS } from '../../data/projects.ts'
import { useAdmin } from '../../context/admin.ts'
import { useLang, useLocalePath } from '../../i18n'
import { mountMeasureLines } from '../../lib/measureLines.ts'
import type { ProjectListData } from '../../lib/pageData.ts'
import type { ProjectType, ProjectItem } from '../../lib/siteData.ts'
import '../../styles/projects.css'

const ProjectsListEditPanel = lazy(() => import('./ProjectsEditPanel.tsx').then((m) => ({ default: m.ProjectsListEditPanel })))

function ThumbGraphic({ thumbSvg }: { thumbSvg?: string }) {
  const svgProps = {
    width: 120,
    height: 120,
    viewBox: '0 0 120 120',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: 'projects-thumb-mark',
  }

  if (thumbSvg === 'lustre') {
    return (
      <svg {...svgProps}>
        <circle cx="60" cy="60" r="40" stroke="currentColor" strokeWidth="0.5" />
        <circle cx="60" cy="60" r="20" stroke="currentColor" strokeWidth="0.3" />
        <line x1="60" y1="20" x2="60" y2="100" stroke="currentColor" strokeWidth="0.3" />
        <line x1="20" y1="60" x2="100" y2="60" stroke="currentColor" strokeWidth="0.3" />
      </svg>
    )
  }

  if (thumbSvg === 'matsu') {
    return (
      <svg {...svgProps}>
        <rect x="30" y="30" width="60" height="60" stroke="currentColor" strokeWidth="0.5" />
        <rect x="40" y="40" width="40" height="40" stroke="currentColor" strokeWidth="0.3" />
        <line x1="30" y1="30" x2="90" y2="90" stroke="currentColor" strokeWidth="0.3" />
      </svg>
    )
  }

  return (
    <svg {...svgProps}>
      <polygon
        points="60,20 95,80 25,80"
        stroke="currentColor"
        strokeWidth="0.5"
        fill="none"
      />
      <circle cx="60" cy="58" r="15" stroke="currentColor" strokeWidth="0.3" />
    </svg>
  )
}

const REDUCE_MOTION = '(prefers-reduced-motion: reduce)'
function subscribeReduceMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCE_MOTION)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
// The server cannot read the setting, so it draws the poster and the browser swaps in the video.
const useReduceMotion = () => useSyncExternalStore(subscribeReduceMotion, () => window.matchMedia(REDUCE_MOTION).matches, () => true)

type CardItem = Omit<ProjectItem, 'type' | 'caseHref' | 'thumbImage'> & {
  type: ProjectType
  caseHref: string
  thumbImage?: { url?: string; video?: string }
  coverPicture?: { src: string; srcSet: string; sizes: string }
}

function ProjectCard({ item, total, priority }: { item: CardItem; total: string; priority?: boolean }) {
  const reduceMotion = useReduceMotion()
  const localePath = useLocalePath()
  const picture = item.coverPicture
  return (
    <article className="projects-card fade-in">
      <Link className="projects-card__link" to={localePath(item.caseHref)}>
        <div className="projects-card__media" style={!item.thumbImage?.url ? { background: item.thumbBg } : undefined}>
          {item.thumbImage?.video && !reduceMotion ? (
            <video
              className="projects-card__photo"
              src={item.thumbImage.video}
              poster={item.thumbImage.url}
              autoPlay
              loop
              muted
              playsInline
              aria-hidden
            />
          ) : item.thumbImage?.url ? (
            <img
              className="projects-card__photo"
              src={picture?.src ?? item.thumbImage.url}
              srcSet={picture?.srcSet}
              sizes={picture?.sizes}
              alt=""
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'auto'}
              decoding={priority ? 'sync' : 'async'}
            />
          ) : (
            <ThumbGraphic thumbSvg={item.thumbSvg} />
          )}
        </div>
        <div className="projects-card__num">
          {item.num}/{total}
        </div>
        <div className="projects-card__info">
          <div className="projects-card__client">{[item.draft && PROJECT_LABELS.zh.draft, item.client].filter(Boolean).join(' · ')}</div>
          <h3 className="projects-card__title">{projectTitle(item)}</h3>
        </div>
      </Link>
    </article>
  )
}

const pad = (n: number) => String(n).padStart(2, '0')

export default function ProjectsListPage({ projects }: { projects: ProjectListData }) {
  const { content } = useProjectContent(projects)
  const { lang } = useLang()
  const { editing } = useAdmin()
  const measure = useRef<HTMLCanvasElement>(null)
  const block = useRef<HTMLDivElement>(null)

  const page = PROJECTS_PAGE[lang]
  const all: CardItem[] = [
    ...content.items.map((item) => ({
      ...item,
      type: projectType(item),
      thumbImage: { ...item.thumbImage, url: projectCover(item) },
      coverPicture: projectCoverPicture(item),
      caseHref: projectLink(item, content),
    })),
    ...labProjectItems(lang, 1).map((item) => ({ ...item, type: 'side' as const, caseHref: projectLink(item) })),
  ]
  let shown = 0
  const sections = PROJECT_SECTIONS.map((section) => ({
    ...section,
    items: all.filter((item) => item.type === section.id).map((item) => ({ ...item, num: pad(++shown) })),
  })).filter((section) => section.items.length)
  const total = pad(shown)
  const firstCardId = sections[0]?.items[0]?.id

  useEffect(() => {
    if (!measure.current || !block.current) return
    return mountMeasureLines(measure.current, { block: block.current })
  }, [])

  return (
    <div className="projects-page">
      <PageHead
        title={page.title}
        description={page.description}
        path="/projects"
        ld={collectionLd(
          page,
          all.filter((w) => w.caseHref.startsWith('/')).map((w) => ({ name: projectTitle(w), href: w.caseHref, english: !projects.items.some((x) => x.id === w.id) || projects.inEnglish.includes(w.id) })),
          lang,
        )}
      />
      <header className="projects-page-header">
        <canvas className="projects-page-header__measure" ref={measure} aria-hidden />
        <div className="projects-page-header-inner" ref={block}>
          <div>
            <div className="pre fade-in">{page.pre}</div>
            <h1 className="fade-in" style={{ '--i': 1 }}>{page.heading}</h1>
          </div>
          <div className="count fade-in" style={{ '--i': 2 }}>
            {total} {page.countSuffix}
          </div>
        </div>
      </header>

      <div className="projects-list">
        {sections.map((section) => (
          <section key={section.id} aria-labelledby={`projects-section-${section.id}`}>
            <div className="projects-section__head fade-in">
              <h2 className="projects-section__title" id={`projects-section-${section.id}`}>
                {section[lang]}
              </h2>
              <span className="projects-section__count">{pad(section.items.length)}</span>
            </div>
            <div className="projects-grid">
              {section.items.map((item) => (
                <ProjectCard key={item.id} item={item} total={total} priority={item.id === firstCardId} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <SiteFooter />
      {editing ? (
        <Suspense fallback={null}>
          <ProjectsListEditPanel />
        </Suspense>
      ) : null}
    </div>
  )
}
