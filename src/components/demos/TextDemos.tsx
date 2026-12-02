import { useState } from 'react'
import type { CSSProperties } from 'react'
import { Switch } from '../Switch.tsx'
import { DemoSlider } from './DemoSlider.tsx'
import { DEMO_LABELS } from '../../data/demos.ts'
import { useLang } from '../../i18n'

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
            <div className="wrap-demo__head">
              <dl className={`wrap-demo__props demo-label${i === 1 ? ' is-on' : ''}`}>
                <div>
                  <dt>title</dt>
                  <dd>{title}</dd>
                </div>
                <span className="demo-divider" aria-hidden />
                <div>
                  <dt>description</dt>
                  <dd>{desc}</dd>
                </div>
              </dl>
            </div>
            <div className="wrap-demo__stage">
              <div className="wrap-demo__box">
                <p className={`wrap-demo__title is-${title}`}>{t.title}</p>
                <p className={`wrap-demo__desc is-${desc}`}>{t.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="demo-bar demo-bar--split">
        <DemoSlider label={t.width} value={width} min={140} max={300} onChange={setWidth} />
        <span className="demo-divider demo-bar__divider" aria-hidden />
        <label className="demo-toggle">
          <Switch checked={guides} onChange={setGuides} label={t.guides} />
          {t.guides}
        </label>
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
      {(['auto', 'antialiased'] as const).map((kind) => (
        <figure className="smoothing-demo__col" key={kind}>
          <div className={`smoothing-demo__panel is-${kind}`}>
            <p className="smoothing-demo__title">{kind === 'auto' ? t.subpixel : t.gray}</p>
            <p className="smoothing-demo__text">{kind === 'auto' ? t.subpixelText : t.grayText}</p>
          </div>
          <figcaption className={`demo-label${kind === 'antialiased' ? ' is-on' : ''}`}>
            <code>{kind}</code>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
