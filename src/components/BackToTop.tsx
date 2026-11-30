import type { ReactNode } from 'react'
import { NAV_LABELS } from '../data/nav.ts'
import { useLang } from '../i18n'

/**
 * Scrolls back to the top of the page and puts focus on its heading, as arriving on the page does.
 * Smooth unless the reader asked for reduced motion.
 */
export function BackToTop({ className, children }: { className?: string; children?: ReactNode }) {
  const { lang } = useLang()
  const toTop = () => {
    const focusHeading = () => {
      const h1 = document.querySelector<HTMLElement>('main h1')
      if (!h1) return
      h1.setAttribute('tabindex', '-1')
      h1.focus({ preventScroll: true })
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      focusHeading()
      return
    }
    // Moving focus mid-scroll stops a smooth scroll, so the heading takes focus once it ends.
    window.addEventListener('scrollend', focusHeading, { once: true })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <button type="button" className={className} onClick={toTop}>
      {children}
      {NAV_LABELS[lang].top}
    </button>
  )
}
