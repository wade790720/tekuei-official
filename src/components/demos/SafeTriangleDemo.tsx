import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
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
          <li key={item.label}>
            <button
              type="button"
              className="safe-demo__item"
              data-open={open === i || undefined}
              aria-haspopup={item.sub ? 'menu' : undefined}
              aria-expanded={item.sub ? open === i : undefined}
              onPointerEnter={() => enter(i)}
              onFocus={() => openFor(i)}
            >
              {item.label}
              {item.sub && (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M4.5 2.5L8 6 4.5 9.5" />
                </svg>
              )}
            </button>
          </li>
        ))}
      </ul>
      {open !== null && (
        <ul className="safe-demo__menu safe-demo__sub" ref={sub} style={{ '--row': open } as CSSProperties} onPointerEnter={() => (hovered.current = open)}>
          {t.items[open].sub?.map((label) => (
            <li key={label}>
              <button type="button" className="safe-demo__item" tabIndex={-1}>
                {label}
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
