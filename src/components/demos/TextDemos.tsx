import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { DemoSlider } from './DemoSlider.tsx'
import { DEMO_LABELS } from '../../data/demos.ts'
import { useLang } from '../../i18n'
import '../../styles/textDemos.css'

const useLabels = () => DEMO_LABELS[useLang().lang]

type Wrap = 'wrap' | 'balance' | 'pretty'

/** The same title and description twice: plain wrap on the left, `right` on the right, in a box whose width you drag. */
function WrapDemo({ right, start }: { right: [Wrap, Wrap]; start: number }) {
  const t = useLabels().wrap
  const [width, setWidth] = useState(start)
  const [guides, setGuides] = useState(true)
  const sides: [Wrap, Wrap][] = [['wrap', 'wrap'], right]
  return (
    <div>
      <div className="wrap-demo" style={{ '--w': `${width}px` } as CSSProperties} data-guides={guides || undefined}>
        {sides.map(([title, desc], i) => (
          <div className="wrap-demo__side" key={i}>
            <p className="wrap-demo__props">
              title <code>{title}</code> description <code>{desc}</code>
            </p>
            <div className="wrap-demo__box">
              <p className={`wrap-demo__title is-${title}`}>{t.title}</p>
              <p className={`wrap-demo__desc is-${desc}`}>{t.desc}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="demo-bar demo-bar--split">
        <DemoSlider label={t.width} value={width} min={140} max={300} onChange={setWidth} />
        <button type="button" className="demo-pill" onClick={() => setGuides(!guides)}>
          {guides ? t.hide : t.show}
        </button>
      </div>
    </div>
  )
}

export const TextWrapBalanceDemo = () => <WrapDemo right={['balance', 'balance']} start={220} />
export const TextWrapPrettyDemo = () => <WrapDemo right={['pretty', 'pretty']} start={215} />
export const TextWrapBothDemo = () => <WrapDemo right={['balance', 'pretty']} start={220} />

export function FontSmoothingDemo() {
  const t = useLabels().smoothing
  return (
    <div className="smoothing-demo">
      <div className="smoothing-demo__panel">
        <p className="smoothing-demo__title">{t.subpixel}</p>
        <p className="smoothing-demo__text">{t.subpixelText}</p>
      </div>
      <div className="smoothing-demo__panel is-antialiased">
        <p className="smoothing-demo__title">{t.gray}</p>
        <p className="smoothing-demo__text">{t.grayText}</p>
      </div>
    </div>
  )
}

const COUNT_MS = 1600
const FROM = 1000
const TO = 1999

/** One number twice, once with proportional digits and once with tabular ones, counting up on play. */
export function TabularNumsDemo() {
  const t = useLabels().tabular
  const [n, setN] = useState(FROM)
  const raf = useRef(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  function play() {
    cancelAnimationFrame(raf.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(TO)
      return
    }
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / COUNT_MS)
      setN(Math.round(FROM + (TO - FROM) * (1 - (1 - p) ** 3)))
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }

  return (
    <div className="tabular-demo">
      <button type="button" className="tabular-demo__play" aria-label={t.play} onClick={play}>
        <svg width="14" height="14" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
          <path d="M3 1.8v8.4a.6.6 0 0 0 .9.5l6.7-4.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5z" />
        </svg>
      </button>
      <div className="tabular-demo__row">
        <figure className="tabular-demo__col">
          <span className="tabular-demo__num">{n}</span>
          <figcaption className="demo-label">{t.proportional}</figcaption>
        </figure>
        <figure className="tabular-demo__col">
          <span className="tabular-demo__num is-tabular">{n}</span>
          <figcaption className="demo-label is-on">{t.tabular}</figcaption>
        </figure>
      </div>
    </div>
  )
}
