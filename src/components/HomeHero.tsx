import { useEffect, useMemo, useRef, useState } from 'react'
import '../styles/homeHero.css'
import { HOME_HERO } from '../data/homepage.ts'
import { useLang } from '../i18n'
import type { Lang } from '../lib/siteData.ts'

const two = (n: number) => String(n).padStart(2, '0')

function KoiHero({ hero }: { hero: (typeof HOME_HERO)[Lang] }) {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const haze = useRef<HTMLCanvasElement>(null)
  const [count, setCount] = useState({ koi: 0, food: 0 })

  useEffect(() => {
    if (!canvas.current || !root.current) return
    let cancelled = false
    let stopPond: (() => void) | undefined
    let stopHaze: (() => void) | undefined
    let started = false
    let idleId = 0
    let hardId = 0

    const clearDeferred = () => {
      window.clearTimeout(hardId)
      if (idleId) window.cancelIdleCallback?.(idleId)
      idleId = 0
      hardId = 0
    }

    const detachInteract = () => {
      window.removeEventListener('pointerdown', mount)
      window.removeEventListener('keydown', mount)
      window.removeEventListener('scroll', mount)
    }

    const mount = () => {
      if (started || cancelled) return
      started = true
      clearDeferred()
      detachInteract()
      void Promise.all([import('../lib/koiPond.ts'), import('../lib/grainHaze.ts')]).then(([pond, hazeMod]) => {
        if (cancelled || !canvas.current || !root.current) return
        stopPond = pond.mountKoiPond(canvas.current, {
          surface: root.current,
          avoid: [
            ...root.current.querySelectorAll<HTMLElement>('.home-koi__motto, .home-koi__intro, .home-koi__foot > *'),
            ...document.querySelectorAll<HTMLElement>('.site-nav > *'),
          ],
          onCount: setCount,
        })
        if (haze.current) stopHaze = hazeMod.mountGrainHaze(haze.current)
      })
    }

    // Interact starts at once; otherwise wait for load + idle so the pond stays off the first paint path.
    window.addEventListener('pointerdown', mount, { passive: true })
    window.addEventListener('keydown', mount)
    window.addEventListener('scroll', mount, { passive: true })

    const scheduleAfterLoad = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => mount(), { timeout: 1200 })
        hardId = window.setTimeout(mount, 2000)
      } else {
        hardId = window.setTimeout(mount, 800)
      }
    }

    if (document.readyState === 'complete') scheduleAfterLoad()
    else window.addEventListener('load', scheduleAfterLoad, { once: true })

    return () => {
      cancelled = true
      clearDeferred()
      detachInteract()
      window.removeEventListener('load', scheduleAfterLoad)
      stopPond?.()
      stopHaze?.()
    }
  }, [])

  const bodyParts = useMemo(() => hero.body.split(new RegExp(`(${hero.keywords.join('|')})`)), [hero])

  return (
    <section className="home-koi" ref={root} aria-label={hero.ariaLabel}>
      <canvas className="home-koi__haze" ref={haze} aria-hidden />
      <canvas className="home-koi__pond" ref={canvas} aria-hidden />
      <div className="home-koi__top">
        <p className="home-koi__motto" aria-hidden>
          {hero.motto.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
        <div className="home-koi__intro">
          <p className="home-koi__lead">{hero.lead}</p>
          <p>
            {bodyParts.map((part) => (hero.keywords.includes(part) ? <mark key={part}>{part}</mark> : part))}
          </p>
        </div>
      </div>
      <div className="home-koi__foot">
        <p className="home-koi__label" aria-hidden>
          <span>
            {hero.koiLabel} <span className="home-koi__num">{two(count.koi)}</span>
          </span>
          <span>
            {hero.foodLabel} <span className="home-koi__num">{two(count.food)}</span>
          </span>
          <span className="home-koi__hint">{hero.hint}</span>
        </p>
        <h1>{hero.fullName}</h1>
      </div>
    </section>
  )
}

export function HomeHero() {
  const { lang } = useLang()
  return <KoiHero hero={HOME_HERO[lang]} />
}
