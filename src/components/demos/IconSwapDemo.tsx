import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { TooltipGroup } from '../Tooltip.tsx'
import { DEMO_LABELS } from '../../data/demos.ts'
import { useLang } from '../../i18n'

const SHOWN_MS = 1600

type Prop = 'none' | 'opacity' | 'blur' | 'scale'
type Variant = 'instant' | 'fade' | 'all'
const VARIANTS: { id: Variant; props: Prop[] }[] = [
  { id: 'instant', props: ['none'] },
  { id: 'fade', props: ['opacity'] },
  { id: 'all', props: ['opacity', 'blur', 'scale'] },
]
const EASINGS = ['spring', 'css'] as const

/** The same copy → check swap three ways. Each icon is its own button; the badges under it name what animates. */
export function IconSwapDemo() {
  const t = DEMO_LABELS[useLang().lang].iconSwap
  const [easing, setEasing] = useState<(typeof EASINGS)[number]>('spring')
  const [on, setOn] = useState<Partial<Record<Variant, boolean>>>({})
  const timers = useRef(new Map<Variant, ReturnType<typeof setTimeout>>())
  useEffect(() => {
    const map = timers.current
    return () => map.forEach(clearTimeout)
  }, [])

  function press(ids: Variant[]) {
    setOn((o) => ({ ...o, ...Object.fromEntries(ids.map((id) => [id, true])) }))
    for (const id of ids) {
      clearTimeout(timers.current.get(id))
      timers.current.set(
        id,
        setTimeout(() => setOn((o) => ({ ...o, [id]: false })), SHOWN_MS),
      )
    }
  }

  return (
    <div className="icon-swap-demo" data-easing={easing}>
      <div className="icon-swap-demo__stage" role="group" aria-label={t.group}>
        {VARIANTS.map((v) => (
          <SwapButton key={v.id} variant={v.id} on={Boolean(on[v.id])} onPress={() => press([v.id])} label={`${t.copy}（${t[v.id]}）`} copied={t.copied}>
            <TooltipGroup className="icon-swap-demo__badges">
              {v.props.map((p) => (
                <button type="button" key={p} className="icon-swap-demo__badge" aria-label={t[p]} data-tip={t[p]}>
                  {BADGE[p]}
                </button>
              ))}
            </TooltipGroup>
          </SwapButton>
        ))}
      </div>
      <div className="icon-swap-demo__bar">
        <button type="button" className="icon-swap-demo__play" onClick={() => press(VARIANTS.map((v) => v.id))}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
            <path d="M3 1.8v8.4a.6.6 0 0 0 .9.5l6.7-4.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5z" />
          </svg>
          {t.playAll}
        </button>
        <div className="icon-swap-demo__seg" role="group" aria-label={t.easing}>
          {EASINGS.map((e) => (
            <button type="button" key={e} className="icon-swap-demo__seg-item" aria-pressed={easing === e} onClick={() => setEasing(e)}>
              {t[e]}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

interface SwapButtonProps {
  variant: Variant
  on: boolean
  onPress: () => void
  label: string
  copied: string
  children: ReactNode
}

function SwapButton({ variant, on, onPress, label, copied, children }: SwapButtonProps) {
  return (
    <div className="icon-swap-demo__item">
      <button type="button" className="icon-swap-demo__btn" aria-label={on ? copied : label} onClick={onPress}>
        <span className={`icon-swap icon-swap-demo__icon--${variant}`}>
          <span data-off={on || undefined}>
            <CopyGlyph />
          </span>
          <span data-off={!on || undefined}>
            <CheckGlyph />
          </span>
        </span>
      </button>
      {children}
    </div>
  )
}

function CopyGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <rect x="8.75" y="8.75" width="11.5" height="11.5" rx="2.5" />
      <path d="M15.25 5.75v-.5a1.5 1.5 0 0 0-1.5-1.5h-8.5a1.5 1.5 0 0 0-1.5 1.5v8.5a1.5 1.5 0 0 0 1.5 1.5h.5" />
    </svg>
  )
}

function CheckGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

const glyph = (children: ReactNode) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
    {children}
  </svg>
)

const BADGE: Record<Prop, ReactNode> = {
  none: glyph(<path d="M3.5 3.5l7 7M10.5 3.5l-7 7" />),
  opacity: glyph(
    <>
      <circle cx="7" cy="7" r="5" />
      <path d="M7 2a5 5 0 0 1 0 10z" fill="currentColor" stroke="none" />
    </>,
  ),
  blur: glyph(<path d="M3 3h0M7 3h0M11 3h0M3 7h0M7 7h0M11 7h0M3 11h0M7 11h0M11 11h0" strokeWidth="2" />),
  scale: glyph(<path d="M2 2l3.5 3.5M5.5 3v2.5H3M12 2L8.5 5.5M8.5 3v2.5H11M2 12l3.5-3.5M5.5 11V8.5H3M12 12L8.5 8.5M8.5 11V8.5H11" strokeLinejoin="round" />),
}
