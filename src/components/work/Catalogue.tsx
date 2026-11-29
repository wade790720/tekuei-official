import { useEffect, useRef } from 'react'
import { RichText } from '../RichText.tsx'
import { PROJECT_PAGE_LABELS } from '../../data/work.ts'
import { useLang } from '../../i18n'
import { chaptersOf } from '../../lib/catalogue.ts'
import { mountGlyphReveal } from '../../lib/glyphReveal.ts'
import type { Doc } from '../../lib/siteData.ts'
import '../../styles/catalogue.css'

/**
 * An exhibition page set out like a catalogue: the opening, a numbered contents list, and one numbered chapter per
 * level-2 heading. Photos below the fold arrive as glyphs first (`glyphReveal.ts`, the page's signature effect).
 * Its children sit straight in `.journal-post__body`, so the project page's column rules apply to them unchanged.
 */
export function Catalogue({ doc }: { doc: Doc }) {
  const { lang } = useLang()
  const t = PROJECT_PAGE_LABELS[lang]
  const canvas = useRef<HTMLCanvasElement>(null)
  const { intro, chapters } = chaptersOf(doc)

  useEffect(() => {
    const c = canvas.current
    const root = c?.parentElement
    return c && root ? mountGlyphReveal(c, { root }) : undefined
  }, [doc])

  const count = (n: number) => (n ? t.photos.replace('{n}', String(n)) : '')

  return (
    <>
      <RichText doc={{ type: 'doc', content: intro }} />
      {chapters.length > 1 ? (
        <nav className="catalogue-index" aria-label={t.contents}>
          <p className="catalogue-index__label">{t.contents}</p>
          <ol className="catalogue-index__list">
            {chapters.map((c) => (
              <li key={c.num}>
                <a className="catalogue-index__row" href={`#chapter-${c.num}`}>
                  <span className="catalogue-index__num">{c.num}</span>
                  <span className="catalogue-index__title">{c.title}</span>
                  <span className="catalogue-index__leader" aria-hidden />
                  <span className="catalogue-index__count">{count(c.photos)}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      {chapters.map((c) => (
        <Chapter key={c.num} num={c.num} title={c.title} count={count(c.photos)} nodes={c.nodes} />
      ))}
      <canvas ref={canvas} className="catalogue-glyphs" aria-hidden />
    </>
  )
}

function Chapter({ num, title, count, nodes }: { num: string; title: string; count: string; nodes: Doc[] }) {
  return (
    <>
      <div className="catalogue-head" id={`chapter-${num}`}>
        <header className="catalogue-head__row">
          <span className="catalogue-head__num">{num}</span>
          <h2 className="catalogue-head__title">{title}</h2>
          {count ? <span className="catalogue-head__count">{count}</span> : null}
        </header>
      </div>
      <RichText doc={{ type: 'doc', content: nodes }} />
    </>
  )
}
