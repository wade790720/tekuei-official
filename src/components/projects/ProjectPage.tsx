import { lazy, Suspense } from 'react'
import { Link, useParams } from 'react-router'
import { Breadcrumbs, BreadcrumbsItem } from '../Breadcrumbs.tsx'
import { Button } from '../Button.tsx'
import { RichText } from '../RichText.tsx'
import { SiteFooter } from '../SiteFooter.tsx'
import { TagList } from '../Tag.tsx'
import { Catalogue } from './Catalogue.tsx'
import { ProjectHero } from './ProjectHero.tsx'
import { useAdmin } from '../../context/admin.ts'
import { useProjects } from '../../context/projects.ts'
import { projectCover, projectCoverPicture } from '../../data/projectsMedia.ts'
import { adjacentProjects, PROJECT_PAGE_LABELS, PROJECT_SECTIONS, projectBody, projectFacts, projectNumber, projectTitle, projectType } from '../../data/projects.ts'
import { projectInEnglish, projectPageHref } from '../../lib/projectHref.ts'
import { useProjectContent } from '../../hooks/useProjectContent.ts'
import { useLang, useLocalePath } from '../../i18n'
import { listSiteImages, uploadSiteFile } from '../../lib/adminApi.ts'
import { docText, getDoc, safeHref } from '../../lib/richText.ts'
import type { Doc, ProjectData, ProjectItem } from '../../lib/siteData.ts'
import '../../styles/journal.css'
import '../../styles/project.css'
import { DefaultHead } from '../DefaultHead.tsx'
import { PageHead } from '../PageHead.tsx'
import { BackToTop } from '../BackToTop.tsx'
import { PostNav } from '../PostNav.tsx'
import { creativeWorkLd, firstImage, imageUrl, pageUrl } from '../../lib/seo.ts'

const Editor = lazy(() => import('../Editor.tsx').then((m) => ({ default: m.Editor })))
const ProjectEditPanel = lazy(() => import('./ProjectsEditPanel.tsx').then((m) => ({ default: m.ProjectEditPanel })))

export default function ProjectPage({ projects, pages }: { projects: ProjectData; pages: string[] }) {
  const { slug = '' } = useParams<{ slug: string }>()
  const { lang } = useLang()
  const localePath = useLocalePath()
  const admin = useAdmin()
  const cms = useProjects()
  const { content } = useProjectContent(projects)
  const t = PROJECT_PAGE_LABELS[lang]

  const item = content.items.find((x) => x.id === slug)
  const editing = admin.editing && cms.isEditing
  const zh = item && projectBody(content, slug, 'zh')
  const english = projectInEnglish(content, slug)
  const untranslated = !editing && lang === 'en' && !english
  const doc = getDoc(untranslated ? zh : item && projectBody(content, slug, lang))
  const title = item ? projectTitle(item) : ''

  if (!item || (!zh && !editing)) {
    return (
      <div className="journal-page journal-page--post">
        <DefaultHead title={item ? `${title} · Projects · TEKUEI` : `${t.notFound} · Projects · TEKUEI`} />
        <div className="journal-not-found">
          <div className="journal-not-found__num">—</div>
          <h1>{t.notFound}</h1>
          <Link to={localePath('/projects')}>{t.back}</Link>
        </div>
      </div>
    )
  }

  const section = PROJECT_SECTIONS.find((s) => s.id === projectType(item))
  const setDoc = (next: Doc) =>
    cms.updateDraft((d) => {
      d.content = { ...d.content, [lang]: { ...d.content?.[lang], [slug]: { doc: next } } }
    })
  const upload = async (file: File) => (await uploadSiteFile(file, admin.getToken())).url
  const images = () => listSiteImages(admin.getToken())
  const saved = projectType(item) === 'side' ? <RichText doc={doc} /> : <Catalogue doc={doc} />
  const cover = projectCover(item)
  const coverPicture = projectCoverPicture(item)
  const adjacent = adjacentProjects(content.items, slug, pages)
  const near = (x: ProjectItem | null) => x && { href: localePath(projectPageHref(x)), title: projectTitle(x), image: projectCover(x), kicker: `${t.num} ${projectNumber(content.items, x.id)}`, meta: x.client }
  const link = safeHref(item.link)
  const description = docText(doc).slice(0, 120) || item.client

  return (
    <div className="journal-page journal-page--post">
      <PageHead
        title={`${title} · Projects · TEKUEI`}
        description={description}
        path={`/projects/${slug}`}
        type="article"
        image={imageUrl(cover) ?? firstImage(doc)}
        ld={creativeWorkLd({ name: title, description, url: pageUrl(`/projects/${slug}`, english ? lang : 'zh'), tags: item.tags }, english ? lang : 'zh')}
        english={english}
      />
      <main>
        {cover ? (
          <ProjectHero
            cover={cover}
            coverSrcSet={coverPicture?.srcSet}
            coverSizes={coverPicture ? '100vw' : undefined}
            num={`${t.num} ${projectNumber(content.items, slug)}`}
            title={title}
            facts={projectFacts(item, lang)}
          />
        ) : null}
        <article className={`journal-post project-post${cover ? ' project-post--cover' : ''}`} lang={untranslated ? 'zh-Hant' : undefined}>
          <header className="journal-post__header">
            {cover ? null : (
              <>
                <div className="fade-in">
                  <Breadcrumbs label={t.crumbs} className="journal-post__crumbs">
                    <BreadcrumbsItem href={localePath('/')}>{t.home}</BreadcrumbsItem>
                    <BreadcrumbsItem href={localePath('/projects')}>Projects</BreadcrumbsItem>
                    <BreadcrumbsItem>{title}</BreadcrumbsItem>
                  </Breadcrumbs>
                </div>
                <div className="journal-post__meta fade-in" style={{ '--i': 1 }}>
                  <span>{section?.[lang]}</span>
                  {item.client ? (
                    <>
                      <span aria-hidden>·</span>
                      <span>{item.client}</span>
                    </>
                  ) : null}
                </div>
                <h1 className="journal-post__title fade-in" style={{ '--i': 2 }}>{title}</h1>
                {item.tags?.length ? (
                  <div className="journal-post__tags fade-in" style={{ '--i': 3 }}>
                    <TagList tags={item.tags} variant="outline" />
                  </div>
                ) : null}
                {link ? (
                  <div className="journal-post__visit fade-in" style={{ '--i': 4 }}>
                    <Button as="a" variant="ghost" href={link} target="_blank" rel="noreferrer">
                      {t.visit} ↗
                    </Button>
                  </div>
                ) : null}
              </>
            )}
            {untranslated ? (
              <p className="journal-post__notice fade-in" lang="en" style={{ '--i': 5 }}>
                {t.untranslated}
              </p>
            ) : null}
          </header>

          <div className="journal-post__rule" aria-hidden />

          <div className="journal-post__body">
            {!zh ? (
              <p className="journal-post__notice">{t.noPage}</p>
            ) : editing ? (
              <Suspense fallback={saved}>
                <Editor key={`${slug}-${lang}-${admin.editorKey}`} doc={doc} onChange={setDoc} upload={upload} images={images} previewing={admin.previewing} />
                {admin.previewing ? saved : null}
              </Suspense>
            ) : (
              saved
            )}
          </div>

          <footer className="journal-post__footer">
            <PostNav variant="feature" prevLabel={t.prev} nextLabel={t.next} label={t.more} prev={near(adjacent.prev)} next={near(adjacent.next)} />
            <div className="journal-post__end">
              <Link to={localePath('/projects')} className="journal-post__back">
                <span className="journal-post__back-line" aria-hidden />
                {t.back}
              </Link>
              <BackToTop className="journal-post__back">
                <span aria-hidden>↑</span>
              </BackToTop>
            </div>
          </footer>
        </article>
      </main>
      <SiteFooter />
      {admin.editing ? (
        <Suspense fallback={null}>
          <ProjectEditPanel id={slug} />
        </Suspense>
      ) : null}
    </div>
  )
}
