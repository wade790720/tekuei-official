import { Link, useViewTransitionState } from 'react-router'
import '../styles/postNav.css'

export interface PostNavItem {
  href: string
  title: string
  /** the cover, shown by the feature variant */
  image?: string
  /** a small line above the title in the feature variant, such as the project's number */
  kicker?: string
  /** a small line below the title in the feature variant */
  meta?: string
  /** router state for the link, such as where the reader came from */
  state?: unknown
}

interface PostNavProps {
  label: string
  prev: PostNavItem | null
  next: PostNavItem | null
  /** plain: two links side by side. feature: the next one as a preview of its opening picture, the previous one as a line of text. */
  variant?: 'plain' | 'feature'
}

/** The previous and the next page at the end of a post or a project. */
export function PostNav({ label, prev, next, variant = 'plain' }: PostNavProps) {
  if (!prev && !next) return null
  if (variant === 'feature') return <FeatureNav label={label} prev={prev} next={next} />
  const link = (item: PostNavItem | null, side: 'prev' | 'next') =>
    item ? (
      <Link to={item.href} state={item.state} className={`post-nav__link post-nav__link--${side}`}>
        <span className="post-nav__label">{side === 'prev' ? 'Previous' : 'Next'}</span>
        <span className="post-nav__title">{item.title}</span>
      </Link>
    ) : (
      <span />
    )
  return (
    <nav className="post-nav" aria-label={label}>
      {link(prev, 'prev')}
      {link(next, 'next')}
    </nav>
  )
}

function FeatureNav({ label, prev, next }: { label: string; prev: PostNavItem | null; next: PostNavItem | null }) {
  // The cover carries the name only on the way to the next page, so it is the one picture the transition moves into that page's opening.
  const going = useViewTransitionState(next?.href ?? '')
  return (
    <nav className="post-nav post-nav--feature" aria-label={label} data-going={going || undefined}>
      {prev ? (
        <Link to={prev.href} state={prev.state} className="post-nav__prev">
          <span className="post-nav__label">← Previous</span>
          <span className="post-nav__prev-title">{prev.title}</span>
        </Link>
      ) : null}
      {next ? (
        <Link to={next.href} state={next.state} viewTransition className="post-nav__next">
          <span className="post-nav__cover" aria-hidden>
            {next.image ? <img src={next.image} alt="" loading="lazy" decoding="async" /> : null}
          </span>
          <span className="post-nav__label">
            <span>Next</span>
            {next.kicker ? <span>{next.kicker}</span> : null}
          </span>
          <span className="post-nav__next-title">{next.title}</span>
          {next.meta ? <span className="post-nav__meta">{next.meta}</span> : null}
        </Link>
      ) : null}
    </nav>
  )
}
