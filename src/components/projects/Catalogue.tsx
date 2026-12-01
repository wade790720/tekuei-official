import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { RichText } from '../RichText.tsx'
import { PROJECT_PAGE_LABELS } from '../../data/projects.ts'
import { useLang } from '../../i18n'
import { chaptersOf, photosIn } from '../../lib/catalogue.ts'
import { mountGlyphReveal } from '../../lib/glyphReveal.ts'
import type { Doc } from '../../lib/siteData.ts'
import '../../styles/catalogue.css'

/**
 * An exhibition page set out like a catalogue: the opening, a numbered contents list, and one numbered chapter per
 * level-2 heading. Photos below the fold arrive as glyphs first (`glyphReveal.ts`, the page's signature effect).
 * Its children sit straight in `.journal-post__body`, so the project page's column rules apply to them unchanged.
 * Each chapter's length on the page is measured: the contents list draws it as a ruler, and once the reader is
 * past the contents a strip under the nav names the current chapter, like a printed catalogue's running head.
 */
export function Catalogue({ doc }: { doc: Doc }) {
  const { lang } = useLang()
  const t = PROJECT_PAGE_LABELS[lang]
  const canvas = useRef<HTMLCanvasElement>(null)
  const index = useRef<HTMLElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const { intro, chapters } = chaptersOf(doc)
  const [sizes, setSizes] = useState<number[]>([])
  const [current, setCurrent] = useState(-1)

  useEffect(() => {
    const c = canvas.current
    const root = c?.parentElement
    return c && root ? mountGlyphReveal(c, { root }) : undefined
  }, [doc])

  useEffect(() => {
    const root = canvas.current?.parentElement
    const bar = strip.current
    if (!root || !bar || chapters.length < 2) return undefined
    const heads = [...root.querySelectorAll<HTMLElement>(':scope > .catalogue-head[id^="chapter-"]')]

    let raf = 0
    const update = () => {
      raf = 0
      const tops = heads.map((h) => h.getBoundingClientRect().top)
      const end = root.getBoundingClientRect().bottom
      const lengths = tops.map((top, i) => (tops[i + 1] ?? end) - top)
      setSizes((old) => (old.length === lengths.length && old.every((v, i) => Math.round(v) === Math.round(lengths[i] ?? 0)) ? old : lengths))

      const navBottom = document.querySelector('.site-nav')?.getBoundingClientRect().bottom ?? 0
      bar.style.setProperty('--strip-top', `${navBottom}px`)
      const line = navBottom + bar.offsetHeight
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      // A short last chapter never reaches the top of the screen, so the bottom of the page counts as reaching it.
      const at = atBottom ? heads.length - 1 : tops.findLastIndex((top) => top <= line)
      const past = (index.current?.getBoundingClientRect().bottom ?? 0) < navBottom && end > line
      setCurrent(past ? Math.max(at, 0) : -1)
      const i = Math.max(at, 0)
      const into = Math.min(1, Math.max(0, (line - (tops[i] ?? 0)) / (lengths[i] || 1)))
      bar.style.setProperty('--into', into.toFixed(3))
    }
    const queue = () => {
      raf ||= requestAnimationFrame(update)
    }

    update()
    const resized = new ResizeObserver(queue)
    resized.observe(root)
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      resized.disconnect()
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      cancelAnimationFrame(raf)
    }
  }, [doc, chapters.length])

  const count = (n: number) => (n ? t.photos.replace('{n}', String(n)) : '')
  const longest = Math.max(0, ...sizes)
  const total = sizes.reduce((a, b) => a + b, 0)
  const shown = chapters[current]

  return (
    <>
      {chapters.length && intro.length ? (
        <Chapter num="00" title={t.intro} count={count(photosIn(intro))} nodes={intro} id="intro" />
      ) : (
        <RichText doc={{ type: 'doc', content: intro }} />
      )}
      {chapters.length > 1 ? (
        <nav ref={index} className="catalogue-index" aria-label={t.contents}>
          <p className="catalogue-index__label">{t.contents}</p>
          <ol className="catalogue-index__list">
            {chapters.map((c, i) => (
              <li key={c.num}>
                <a className="catalogue-index__row" href={`#chapter-${c.num}`}>
                  <span className="catalogue-index__num">{c.num}</span>
                  <span className="catalogue-index__title">{c.title}</span>
                  <span className="catalogue-index__ruler" aria-hidden style={{ '--share': longest ? (sizes[i] ?? 0) / longest : 0 } as CSSProperties}>
                    <span className="catalogue-index__line" />
                    {total ? <span className="catalogue-index__share">{`${Math.round(((sizes[i] ?? 0) / total) * 100)}%`}</span> : null}
                  </span>
                  <span className="catalogue-index__arrow" aria-hidden>
                    ↓
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      {chapters.map((c) => (
        <Chapter key={c.num} num={c.num} title={c.title} count={count(c.photos)} nodes={c.nodes} />
      ))}
      {chapters.length > 1 ? (
        <div ref={strip} className="catalogue-strip" data-shown={shown ? '' : undefined} aria-hidden>
          <div className="catalogue-strip__row">
            <span className="catalogue-strip__num">{`${shown?.num ?? chapters[0]?.num} / ${chapters.at(-1)?.num}`}</span>
            <span className="catalogue-strip__title">{shown?.title}</span>
            <span className="catalogue-strip__ruler">
              {chapters.map((c, i) => (
                <span
                  key={c.num}
                  className="catalogue-strip__seg"
                  data-state={i < current ? 'past' : i === current ? 'current' : undefined}
                  style={{ flexGrow: sizes[i] ?? 1 }}
                />
              ))}
            </span>
          </div>
        </div>
      ) : null}
      <canvas ref={canvas} className="catalogue-glyphs" aria-hidden />
    </>
  )
}

function Chapter({ num, title, count, nodes, id = `chapter-${num}` }: { num: string; title: string; count: string; nodes: Doc[]; id?: string }) {
  return (
    <>
      <div className="catalogue-head" id={id}>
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
