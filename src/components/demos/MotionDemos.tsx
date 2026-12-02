import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Button } from '../Button.tsx'
import { DEMO_LABELS } from '../../data/demos.ts'
import { useLang } from '../../i18n'
import '../../styles/motionDemos.css'

const useLabels = () => DEMO_LABELS[useLang().lang]

/** Two columns, keyframes on the left and transitions on the right, each with its label under it. */
function Pair({ children }: { children: (kind: 'key' | 'tr') => ReactNode }) {
  const t = useLabels().motion
  return (
    <div className="motion-pair">
      <figure className="motion-pair__col">
        <div className="motion-pair__stage">{children('key')}</div>
        <figcaption className="demo-label">{t.keyframes}</figcaption>
      </figure>
      <figure className="motion-pair__col">
        <div className="motion-pair__stage">{children('tr')}</div>
        <figcaption className="demo-label is-on">{t.transition}</figcaption>
      </figure>
    </div>
  )
}

/** Open / closed state for the keyframes side: no animation until the first toggle, so the page does not move on load. */
const keyState = (open: boolean, touched: boolean) => (open ? 'open' : touched ? 'closed' : undefined)

export function InterruptRotateDemo() {
  const t = useLabels().motion
  const [turns, setTurns] = useState(0)
  return (
    <div>
      <div className="demo-top">
        <button type="button" className="demo-pill" onClick={() => setTurns(turns + 1)}>
          {t.rotate}
        </button>
      </div>
      <Pair>
        {(kind) =>
          kind === 'key' ? (
            <div
              key={turns}
              className="rotate-demo__square"
              data-spin={turns > 0 || undefined}
              style={{ '--from': `${(turns - 1) * 90}deg`, '--to': `${turns * 90}deg` } as CSSProperties}
            />
          ) : (
            <div className="rotate-demo__square is-transition" style={{ '--to': `${turns * 90}deg` } as CSSProperties} />
          )
        }
      </Pair>
    </div>
  )
}

const SPEED = { slow: 1000, fast: 300 }

export function InterruptMenuDemo() {
  const t = useLabels().motion
  const [open, setOpen] = useState<Record<'key' | 'tr', boolean>>({ key: false, tr: false })
  const [touched, setTouched] = useState(false)
  const [speed, setSpeed] = useState<keyof typeof SPEED>('slow')
  return (
    <div style={{ '--d': `${SPEED[speed]}ms` } as CSSProperties}>
      <div className="demo-top">
        <div className="demo-seg" role="group" aria-label={t.speed}>
          {(['slow', 'fast'] as const).map((s) => (
            <button type="button" key={s} className="demo-seg__item" aria-pressed={speed === s} onClick={() => setSpeed(s)}>
              {t[s]}
            </button>
          ))}
        </div>
      </div>
      <Pair>
        {(kind) => (
          <div className="menu-demo">
            <button
              type="button"
              className="demo-pill"
              aria-expanded={open[kind]}
              onClick={() => {
                if (kind === 'key') setTouched(true)
                setOpen((o) => ({ ...o, [kind]: !o[kind] }))
              }}
            >
              {t.menu}
            </button>
            <ul
              className={`menu-demo__list is-${kind}`}
              data-state={kind === 'key' ? keyState(open.key, touched) : open.tr ? 'open' : undefined}
              aria-hidden={!open[kind]}
            >
              {t.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </Pair>
    </div>
  )
}

export function InterruptMoveDemo() {
  const t = useLabels().motion
  const [down, setDown] = useState(false)
  return (
    <div>
      <div className="move-demo">
        <div className="move-demo__track">
          <span className="move-demo__slot" />
          <span className="move-demo__slot" />
          <span className="move-demo__square" data-down={down || undefined} />
        </div>
      </div>
      <div className="demo-bar">
        <button type="button" className="demo-pill" onClick={() => setDown(!down)}>
          {t.animate}
        </button>
      </div>
    </div>
  )
}

export function InterruptCardDemo() {
  const t = useLabels().motion
  const [open, setOpen] = useState(true)
  const [touched, setTouched] = useState(false)
  return (
    <div style={{ '--d': `${SPEED.slow}ms` } as CSSProperties}>
      <div className="demo-top">
        <button
          type="button"
          className="demo-pill"
          onClick={() => {
            setTouched(true)
            setOpen(!open)
          }}
        >
          {t.toggle}
        </button>
      </div>
      <Pair>
        {(kind) => (
          <div
            className={`card-demo is-${kind}`}
            data-state={kind === 'key' ? (touched ? keyState(open, true) : 'still') : open ? 'open' : undefined}
            aria-hidden={!open}
          >
            <p className="card-demo__title">{t.cardTitle}</p>
            <span className="card-demo__line" />
            <span className="card-demo__line" />
            <span className="card-demo__line is-short" />
          </div>
        )}
      </Pair>
    </div>
  )
}

type Mode = 'block' | 'sections' | 'individual'

/** A hero that enters as one block, as three sections, or word by word. Picking a mode replays it. */
export function StaggerEnterDemo() {
  const t = useLabels().stagger
  const [mode, setMode] = useState<Mode>('sections')
  const [run, setRun] = useState(0)
  const i = (n: number) => ({ 'data-enter': '', style: { '--i': n } as CSSProperties })
  const words = t.title.length
  const title =
    mode === 'individual' ? (
      t.title.map((w, n) => (
        <span key={n} {...i(n)}>
          {w}
        </span>
      ))
    ) : (
      t.title.join('')
    )

  return (
    <div>
      <div className="stagger-demo" key={`${mode}-${run}`}>
        <div className="stagger-demo__hero" {...(mode === 'block' ? i(0) : {})}>
          <p className="stagger-demo__title" {...(mode === 'sections' ? i(0) : {})}>
            {title}
          </p>
          <p className="stagger-demo__desc" {...(mode === 'block' ? {} : i(mode === 'sections' ? 1 : words))}>
            {t.desc}
          </p>
          <div className="stagger-demo__actions" {...(mode === 'sections' ? i(2) : {})}>
            <span {...(mode === 'individual' ? i(words + 1) : {})}>
              <Button tabIndex={-1}>{t.primary}</Button>
            </span>
            <span {...(mode === 'individual' ? i(words + 2) : {})}>
              <Button variant="ghost" tabIndex={-1}>
                {t.secondary}
              </Button>
            </span>
          </div>
        </div>
      </div>
      <div className="demo-bar">
        <div className="demo-seg" role="group" aria-label={t.mode}>
          {(['block', 'sections', 'individual'] as const).map((m) => (
            <button
              type="button"
              key={m}
              className="demo-seg__item"
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m)
                setRun(run + 1)
              }}
            >
              {t[m]}
            </button>
          ))}
        </div>
        <button type="button" className="demo-pill" onClick={() => setRun(run + 1)}>
          {t.replay}
        </button>
      </div>
    </div>
  )
}

/** The same side panel twice: one slides all the way out, the other moves part way and fades and blurs. */
export function ExitSubtleDemo() {
  const t = useLabels().exit
  const [open, setOpen] = useState(true)
  return (
    <div>
      <div className="exit-demo">
        {(['full', 'subtle'] as const).map((kind) => (
          <figure className="exit-demo__col" key={kind}>
            <div className="exit-demo__frame">
              <div className={`exit-demo__panel is-${kind}`} data-open={open || undefined} aria-hidden={!open}>
                <span className="card-demo__line" />
                <span className="card-demo__line" />
                <span className="card-demo__line is-short" />
                <span className="card-demo__line" />
              </div>
            </div>
            <figcaption className={`demo-label${kind === 'subtle' ? ' is-on' : ''}`}>{t[kind]}</figcaption>
          </figure>
        ))}
      </div>
      <div className="demo-bar">
        <button type="button" className="demo-pill" onClick={() => setOpen(!open)}>
          {t.animate}
        </button>
      </div>
    </div>
  )
}
