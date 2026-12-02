import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Switch } from '../Switch.tsx'
import { DEMO_LABELS } from '../../data/demos.ts'
import { useLang } from '../../i18n'
import cover from '../../assets/projects/matsu-biennial-cover-960.webp'
import '../../styles/visualDemos.css'

const useLabels = () => DEMO_LABELS[useLang().lang]

/** Geometric on the left, optical on the right, with a switch in the bar that reveals the spacing. */
function OpticalPair({ toggle, children }: { toggle: string; children: (optical: boolean) => ReactNode }) {
  const t = useLabels().optical
  const [show, setShow] = useState(false)
  return (
    <div>
      <div className="optical-demo" data-show={show || undefined}>
        {[false, true].map((optical) => (
          <figure className="optical-demo__col" key={String(optical)}>
            <div className="optical-demo__stage">{children(optical)}</div>
            <figcaption className={`demo-label${optical ? ' is-on' : ''}`}>{optical ? t.optical : t.geometric}</figcaption>
          </figure>
        ))}
      </div>
      <div className="demo-bar">
        <label className="demo-toggle">
          <Switch checked={show} onChange={setShow} label={toggle} />
          {toggle}
        </label>
      </div>
    </div>
  )
}

const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="8" cy="8" r="6.25" />
    <path d="M7 5.5L9.5 8 7 10.5" />
  </svg>
)

export function OpticalButtonDemo() {
  const t = useLabels().optical
  return (
    <OpticalPair toggle={t.showPadding}>
      {(optical) => (
        <button type="button" className={`optical-btn${optical ? ' is-optical' : ''}`} tabIndex={-1}>
          <span className="optical-btn__content">
            {t.button}
            <ArrowIcon />
          </span>
        </button>
      )}
    </OpticalPair>
  )
}

const PlayIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M7 4.6v14.8a1 1 0 0 0 1.5.86l12.3-7.4a1 1 0 0 0 0-1.72L8.5 3.74A1 1 0 0 0 7 4.6z" />
  </svg>
)
const PauseIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <rect x="6" y="4.5" width="4" height="15" rx="1" />
    <rect x="14" y="4.5" width="4" height="15" rx="1" />
  </svg>
)

function PlayButton({ optical }: { optical: boolean }) {
  const t = useLabels().optical
  const [playing, setPlaying] = useState(false)
  return (
    <button type="button" className="optical-round" aria-label={playing ? t.pause : t.play} onClick={() => setPlaying(!playing)}>
      <span className={`optical-icon${optical && !playing ? ' is-nudge-x' : ''}`}>{playing ? <PauseIcon /> : <PlayIcon />}</span>
    </button>
  )
}

export function OpticalPlayDemo() {
  const t = useLabels().optical
  return <OpticalPair toggle={t.showMargin}>{(optical) => <PlayButton optical={optical} />}</OpticalPair>
}

export function OpticalStarDemo() {
  const t = useLabels().optical
  return (
    <OpticalPair toggle={t.showMargin}>
      {(optical) => (
        <span className="optical-square" role="img" aria-label={t.star}>
          <span className={`optical-icon${optical ? ' is-nudge-y' : ''}`}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
            </svg>
          </span>
        </span>
      )}
    </OpticalPair>
  )
}

/** Two translucent panels on a photo: one edged with an opaque border, one with a see-through ring. */
export function ShadowBorderDemo() {
  const t = useLabels().shadow
  return (
    <div className="shadow-demo">
      <img className="shadow-demo__photo" src={cover} alt={t.photo} loading="lazy" decoding="async" />
      {(['border', 'shadow'] as const).map((kind) => (
        <figure className="shadow-demo__col" key={kind}>
          <div className={`shadow-demo__panel is-${kind}`}>
            {Array.from({ length: 6 }, (_, n) => (
              <span key={n} className="shadow-demo__cell" />
            ))}
          </div>
          <figcaption className="shadow-demo__chip">{t[kind]}</figcaption>
        </figure>
      ))}
    </div>
  )
}

function OutlineDemo({ children }: { children: ReactNode }) {
  const t = useLabels().outline
  const [show, setShow] = useState(true)
  return (
    <div>
      <div className="outline-demo" data-show={show || undefined}>
        {children}
      </div>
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
  const t = useLabels().outline
  return (
    <OutlineDemo>
      <img className="outline-demo__media" src={cover} alt={t.photo} loading="lazy" decoding="async" />
    </OutlineDemo>
  )
}

export function OutlineSwatchDemo() {
  const t = useLabels().outline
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
