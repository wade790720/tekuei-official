import { useState } from 'react'
import { DEMO_LABELS } from '../../data/demos.ts'
import { useLang } from '../../i18n'

/** The same side panel twice: one slides all the way out, the other moves part way and fades and blurs. */
export function ExitSubtleDemo() {
  const t = DEMO_LABELS[useLang().lang].exit
  const [open, setOpen] = useState(true)
  return (
    <div>
      <div className="exit-demo">
        {(['full', 'subtle'] as const).map((kind) => (
          <figure className="exit-demo__col" key={kind}>
            <div className="exit-demo__frame">
              <div className={`exit-demo__panel is-${kind}`} data-open={open || undefined} aria-hidden={!open}>
                <span className="exit-demo__line" />
                <span className="exit-demo__line" />
                <span className="exit-demo__line is-short" />
                <span className="exit-demo__line" />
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
