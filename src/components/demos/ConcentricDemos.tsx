import { useId, useState } from 'react'
import type { CSSProperties } from 'react'
import { Switch } from '../Switch.tsx'
import { DEMO_LABELS } from '../../data/demos.ts'
import { useLang } from '../../i18n'

const useLabels = () => DEMO_LABELS[useLang().lang].concentric

interface NestProps {
  outer: number
  inner: number
  pad: number
  values?: boolean
  /** marks the outer value as the one that follows the formula */
  right?: boolean
}

/** A box inside a box. With `values`, each corner's curve is traced and its radius labelled. */
function Nest({ outer, inner, pad, values = false, right = false }: NestProps) {
  const style = { '--outer': `${outer}px`, '--inner': `${inner}px`, '--pad': `${pad}px` } as CSSProperties
  return (
    <div className="concentric" style={style} data-values={values || undefined}>
      <Corner r={outer} className="concentric__arc concentric__arc--outer" />
      <span className={`concentric__value concentric__value--outer${right ? ' is-right' : ''}`}>{outer}px</span>
      <div className="concentric__inner">
        <Corner r={inner} className="concentric__arc" />
        <span className="concentric__value concentric__value--inner">{inner}px</span>
      </div>
    </div>
  )
}

function Corner({ r, className }: { r: number; className: string }) {
  const s = r + 16
  return (
    <svg className={className} width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none" aria-hidden>
      <path d={`M0.5 ${s - 0.5}V${r + 0.5}A${r} ${r} 0 0 1 ${r + 0.5} 0.5H${s - 0.5}`} strokeLinecap="round" />
    </svg>
  )
}

/** The same nesting twice: one inner radius copied outside, one outer radius worked out from the formula. */
export function ConcentricCompareDemo() {
  const t = useLabels()
  const [values, setValues] = useState(false)
  return (
    <div>
      <div className="concentric-compare">
        <figure className="concentric-compare__side" aria-label={t.wrong}>
          <Nest outer={12} inner={12} pad={8} values={values} />
        </figure>
        <figure className="concentric-compare__side" aria-label={t.right}>
          <Nest outer={20} inner={12} pad={8} values={values} right />
        </figure>
      </div>
      <div className="demo-bar">
        <label className="demo-toggle">
          <Switch checked={values} onChange={setValues} label={t.showValues} />
          {t.showValues}
        </label>
      </div>
    </div>
  )
}

export function ConcentricFormulaDemo() {
  const t = useLabels()
  return (
    <p className="concentric-formula">
      <span className="concentric-formula__term">{t.outer}</span>
      <span className="concentric-formula__op" aria-label="=">
        <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
          <path d="M3.5 6h9M3.5 10h9" />
        </svg>
      </span>
      <span className="concentric-formula__term">{t.inner}</span>
      <span className="concentric-formula__op" aria-label="+">
        <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
          <path d="M8 3.5v9M3.5 8h9" />
        </svg>
      </span>
      <span className="concentric-formula__term">{t.pad}</span>
    </p>
  )
}

const RANGE = { outer: [4, 64], inner: [2, 40], pad: [2, 24] } as const
type Field = keyof typeof RANGE
const clamp = (f: Field, v: number) => Math.min(RANGE[f][1], Math.max(RANGE[f][0], v))

/** Three sliders tied by outer = inner + padding: moving one moves whichever the formula needs. */
export function ConcentricAdjustDemo() {
  const t = useLabels()
  const [v, setV] = useState({ outer: 20, inner: 12, pad: 8 })

  function change(f: Field, n: number) {
    setV((o) => {
      if (f === 'outer') {
        const outer = clamp('outer', n)
        const inner = clamp('inner', outer - o.pad)
        return { outer, inner, pad: clamp('pad', outer - inner) }
      }
      const next = { ...o, [f]: clamp(f, n) }
      const outer = clamp('outer', next.inner + next.pad)
      return f === 'inner' ? { ...next, outer, inner: outer - next.pad } : { ...next, outer, pad: outer - next.inner }
    })
  }

  return (
    <div>
      <div className="concentric-adjust">
        <Nest outer={v.outer} inner={v.inner} pad={v.pad} />
      </div>
      <div className="demo-bar demo-bar--sliders">
        {(['outer', 'inner', 'pad'] as const).map((f) => (
          <Slider key={f} label={t[f]} value={v[f]} min={RANGE[f][0]} max={RANGE[f][1]} onChange={(n) => change(f, n)} />
        ))}
      </div>
    </div>
  )
}

function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const id = useId()
  return (
    <div className="demo-slider">
      <label className="demo-slider__head" htmlFor={id}>
        <span>{label}</span>
        <span className="demo-slider__value">{value}px</span>
      </label>
      <input
        id={id}
        className="demo-slider__input"
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--p': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
      />
    </div>
  )
}
