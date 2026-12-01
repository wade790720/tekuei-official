import { useState } from 'react'
import { CARD_LABELS } from '../data/cards.ts'
import { useLang } from '../i18n'
import type { Slide } from './Carousel.tsx'
import '../styles/thumbnailGallery.css'

export interface ThumbnailGalleryProps {
  title?: string
  /** line breaks are kept, so the maker's name can sit on a line of its own */
  text?: string
  photos: readonly Slide[]
}

export function ThumbnailGallery({ title, text, photos }: ThumbnailGalleryProps) {
  const { lang } = useLang()
  const t = CARD_LABELS[lang]
  const [at, setAt] = useState(0)
  if (!photos.length) return null
  const shown = photos[Math.min(at, photos.length - 1)]

  return (
    <section className="thumbnail-gallery" aria-label={title || t.gallery}>
      <div className="thumbnail-gallery__grid">
        <figure className="thumbnail-gallery__stage">
          <img src={shown.src} alt={shown.alt} decoding="async" />
          {shown.caption ? <figcaption className="post-figure__caption">{shown.caption}</figcaption> : null}
        </figure>
        <div className="thumbnail-gallery__side">
          {title ? <h3 className="thumbnail-gallery__title">{title}</h3> : null}
          {text ? <p className="thumbnail-gallery__text">{text}</p> : null}
          {photos.length > 1 ? (
            <ul className="thumbnail-gallery__thumbs">
              {photos.map((p, i) => (
                <li key={`${p.src}-${i}`}>
                  <button
                    type="button"
                    className="thumbnail-gallery__thumb"
                    aria-pressed={i === at}
                    aria-label={p.alt || t.slide.replace('{n}', String(i + 1)).replace('{total}', String(photos.length))}
                    onClick={() => setAt(i)}
                  >
                    <img src={p.src} alt="" loading="lazy" decoding="async" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  )
}
