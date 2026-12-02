import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Switch } from '../Switch.tsx'
import { DEMO_LABELS } from '../../data/demos.ts'
import { useLang } from '../../i18n'
import photo from '../../assets/demos/dream-star-trails-960.webp'

const useLabels = () => DEMO_LABELS[useLang().lang].outline

/** A switch in the bar adds or removes the inner outline; the label under the media says which state is better. */
function OutlineDemo({ children }: { children: ReactNode }) {
  const t = useLabels()
  const [show, setShow] = useState(true)
  return (
    <div>
      <figure className="outline-demo" data-show={show || undefined}>
        {children}
        <figcaption className={`demo-label${show ? ' is-on' : ''}`}>{show ? t.on : t.off}</figcaption>
      </figure>
      <div className="demo-bar">
        <label className="demo-toggle">
          <Switch checked={show} onChange={setShow} label={t.show} />
          {t.show}
        </label>
      </div>
    </div>
  )
}

export function OutlinePhotoDemo() {
  const t = useLabels()
  return (
    <OutlineDemo>
      <img className="outline-demo__media" src={photo} alt={t.photo} loading="lazy" decoding="async" />
    </OutlineDemo>
  )
}

export function OutlineSwatchDemo() {
  const t = useLabels()
  return (
    <OutlineDemo>
      <div className="outline-demo__media outline-demo__swatch" role="img" aria-label={t.swatch}>
        {Array.from({ length: 8 }, (_, n) => (
          <span key={n} style={{ '--n': n } as CSSProperties} />
        ))}
      </div>
    </OutlineDemo>
  )
}
