import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { DEMO_LABELS } from '../../data/demos.ts'
import { useLang } from '../../i18n'

type Point = { x: number; y: number }

/** How long the pointer may rest inside the triangle before the item under it takes over. */
const REST_MS = 300

const sign = (p: Point, a: Point, b: Point) => (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y)

function inTriangle(p: Point, a: Point, b: Point, c: Point) {
  const d1 = sign(p, a, b)
  const d2 = sign(p, b, c)
  const d3 = sign(p, c, a)
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))
}

const ICON = {
  width: 16,
  height: 16,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

const ICONS: Record<string, ReactNode> = {
  clock: (
    <>
      <circle cx="8" cy="8" r="6.25" />
      <path d="M8 4.75V8l2 1.5" />
    </>
  ),
  share: (
    <>
      <circle cx="11.5" cy="3.75" r="1.75" />
      <circle cx="4.5" cy="8" r="1.75" />
      <circle cx="11.5" cy="12.25" r="1.75" />
      <path d="M6 7.1l4-2.4M6 8.9l4 2.4" />
    </>
  ),
  export: <path d="M8 2.25v8M4.75 7L8 10.25 11.25 7M2.75 11.25v1.25a1.25 1.25 0 0 0 1.25 1.25h8a1.25 1.25 0 0 0 1.25-1.25v-1.25" />,
  rename: <path d="M10.5 2.75l2.75 2.75-7.5 7.5H3v-2.75z" />,
  file: (
    <>
      <path d="M9.25 2H4.5a1.25 1.25 0 0 0-1.25 1.25v9.5A1.25 1.25 0 0 0 4.5 14h7a1.25 1.25 0 0 0 1.25-1.25V5.5z" />
      <path d="M9.25 2v3.5h3.5M5.75 8.5h4.5M5.75 11h4.5" />
    </>
  ),
  slides: (
    <>
      <rect x="2" y="2.75" width="12" height="8.5" rx="1.25" />
      <path d="M8 11.25V14M5.5 14h5" />
    </>
  ),
  table: (
    <>
      <rect x="2.25" y="2.75" width="11.5" height="10.5" rx="1.25" />
      <path d="M2.25 6.25h11.5M2.25 9.75h11.5M6.5 6.25v7" />
    </>
  ),
  image: (
    <>
      <rect x="2.25" y="2.75" width="11.5" height="10.5" rx="1.25" />
      <circle cx="5.75" cy="6.25" r="1.25" />
      <path d="M13.75 10.25l-3-3-6.5 6" />
    </>
  ),
  link: <path d="M6.75 9.25a2.75 2.75 0 0 0 3.9 0l2-2a2.75 2.75 0 0 0-3.9-3.9l-.75.75M9.25 6.75a2.75 2.75 0 0 0-3.9 0l-2 2a2.75 2.75 0 0 0 3.9 3.9l.75-.75" />,
  send: <path d="M14 2L7 9M14 2l-4.5 12-2.5-5-5-2.5z" />,
  code: <path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5" />,
  delete: <path d="M2.75 4.25h10.5M6.25 4.25V2.75h3.5v1.5M4 4.25l.6 8.5a1.25 1.25 0 0 0 1.25 1.15h4.3a1.25 1.25 0 0 0 1.25-1.15l.6-8.5" />,
}

/** The same menu twice: without the safe triangle on the left, with it (and drawn) on the right. */
export function SafeTriangleDemo() {
  const t = DEMO_LABELS[useLang().lang].safe
  return (
    <div className="safe-demo">
      {[false, true].map((safe) => (
        <figure className="safe-demo__col" key={String(safe)}>
          <SafeMenu safe={safe} />
          <figcaption className={`demo-label${safe ? ' is-on' : ''}`}>{safe ? t.with : t.without}</figcaption>
        </figure>
      ))}
    </div>
  )
}

function SafeMenu({ safe }: { safe: boolean }) {
  const t = DEMO_LABELS[useLang().lang].safe
  const [open, setOpen] = useState<number | null>(null)
  const [triangle, setTriangle] = useState<Point[] | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const sub = useRef<HTMLUListElement>(null)
  const hovered = useRef<number | null>(null)
  const last = useRef<Point | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const openFor = (i: number | null) => setOpen(i !== null && t.items[i].sub ? i : null)

  /** Corners of the submenu edge that faces the menu, in stage coordinates. */
  function edge() {
    const s = sub.current
    if (!s) return null
    return [
      { x: s.offsetLeft, y: s.offsetTop },
      { x: s.offsetLeft, y: s.offsetTop + s.offsetHeight },
    ] as const
  }

  function move(e: ReactPointerEvent) {
    const box = stage.current?.getBoundingClientRect()
    if (!box) return
    const p = { x: e.clientX - box.left, y: e.clientY - box.top }
    const prev = last.current
    last.current = p
    const corners = safe && open !== null ? edge() : null
    const toward = corners && p.x < corners[0].x
    setTriangle(toward ? [p, ...corners] : null)
    if (!corners || !toward || hovered.current === open) return
    clearTimeout(timer.current)
    if (prev && inTriangle(p, prev, corners[0], corners[1])) {
      timer.current = setTimeout(() => {
        setTriangle(null)
        openFor(hovered.current)
      }, REST_MS)
    } else {
      openFor(hovered.current)
    }
  }

  function enter(i: number) {
    hovered.current = i
    if (!safe || open === null) openFor(i)
  }

  return (
    <div
      className="safe-demo__stage"
      ref={stage}
      onPointerMove={move}
      onPointerLeave={() => {
        clearTimeout(timer.current)
        hovered.current = null
        last.current = null
        setTriangle(null)
        setOpen(null)
      }}
    >
      <ul className="safe-demo__menu">
        {t.items.map((item, i) => (
          <li key={item.label} className={item.separated ? 'is-separated' : undefined}>
            <button
              type="button"
              className="safe-demo__item"
              data-open={open === i || undefined}
              aria-haspopup={item.sub ? 'menu' : undefined}
              aria-expanded={item.sub ? open === i : undefined}
              onPointerEnter={() => enter(i)}
              onFocus={() => openFor(i)}
            >
              <svg className={`safe-demo__icon${item.sub ? ' is-muted' : ''}`} {...ICON}>
                {ICONS[item.icon]}
              </svg>
              {item.label}
              {item.sub && (
                <svg className="safe-demo__chevron" {...ICON}>
                  <path d="M6 3.5L10.5 8 6 12.5" />
                </svg>
              )}
            </button>
          </li>
        ))}
      </ul>
      {open !== null && (
        <ul className="safe-demo__menu safe-demo__sub" ref={sub} style={{ '--row': open } as CSSProperties} onPointerEnter={() => (hovered.current = open)}>
          {t.items[open].sub?.map((entry) => (
            <li key={entry.label}>
              <button type="button" className="safe-demo__item" tabIndex={-1}>
                <svg className="safe-demo__icon" {...ICON}>
                  {ICONS[entry.icon]}
                </svg>
                {entry.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      {triangle && open !== null && (
        <svg className="safe-demo__triangle" aria-hidden>
          <polygon points={triangle.map((p) => `${p.x},${p.y}`).join(' ')} />
        </svg>
      )}
    </div>
  )
}
