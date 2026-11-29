// Photos in an exhibition catalogue arrive as text first: each is drawn as monospace glyphs whose density follows
// the photo's brightness, the grid gets finer, and the photo fades in over it. One fixed canvas covers the viewport
// and draws every photo that is revealing, and it stops drawing once none are.
// Colours and font come from CSS: `color` for the glyphs, `font-family` for their face.

import { tokenMs } from './tokenMs.ts'

const RAMP = ' .:-=+*#%@'
const CELLS = [28, 20, 15, 11]
const MAX_COLS = 120
const GLYPH_W = 0.62
const MIN_WIDTH = 240
const SAMPLE_W = 96
const FINE_BY = 0.6
const PHOTO_FROM = 0.4

interface Reveal {
  img: HTMLImageElement
  pixels: ImageData
  start: number
}

function pixelsOf(source: CanvasImageSource, w: number, h: number): ImageData {
  const c = document.createElement('canvas')
  c.width = SAMPLE_W
  c.height = Math.max(1, Math.round((SAMPLE_W * h) / w))
  const ctx = c.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('no 2d context')
  ctx.drawImage(source, 0, 0, c.width, c.height)
  return ctx.getImageData(0, 0, c.width, c.height)
}

async function sample(img: HTMLImageElement): Promise<ImageData> {
  await img.decode()
  try {
    return pixelsOf(img, img.naturalWidth, img.naturalHeight)
  } catch {
    // A photo from another origin taints the canvas. Its cached copy was fetched without CORS, so ask again with it.
    const res = await fetch(img.currentSrc || img.src, { mode: 'cors', cache: 'reload' })
    const bitmap = await createImageBitmap(await res.blob())
    const pixels = pixelsOf(bitmap, bitmap.width, bitmap.height)
    bitmap.close()
    return pixels
  }
}

/**
 * @param {HTMLCanvasElement} canvas  fixed over the viewport; decoration, so the page marks it aria-hidden
 * @param {{ root: HTMLElement }} opts  the photos below the fold inside it are revealed as they scroll in
 * @returns {() => void} cleanup
 */
export function mountGlyphReveal(canvas: HTMLCanvasElement, { root }: { root: HTMLElement }): () => void {
  const ctx = canvas.getContext('2d')
  if (!ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  const style = getComputedStyle(canvas)
  const color = style.color
  const family = style.fontFamily
  const duration = tokenMs('--duration-reveal') || 800
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  const active: Reveal[] = []
  const pending = [...root.querySelectorAll('img')].filter((img) => {
    const r = img.getBoundingClientRect()
    return r.width >= MIN_WIDTH && r.top > window.innerHeight
  })
  let raf = 0
  let gone = false

  const size = () => {
    canvas.width = Math.round(window.innerWidth * dpr)
    canvas.height = Math.round(window.innerHeight * dpr)
  }
  size()

  const show = (img: HTMLImageElement) => {
    img.style.opacity = ''
  }

  const draw = (now: number) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
    ctx.fillStyle = color
    ctx.textBaseline = 'top'
    for (let i = active.length - 1; i >= 0; i--) {
      const { img, pixels, start } = active[i]
      const p = Math.min(1, (now - start) / duration)
      img.style.opacity = String(Math.max(0, (p - PHOTO_FROM) / (1 - PHOTO_FROM)))
      if (p >= 1) {
        show(img)
        active.splice(i, 1)
        continue
      }
      const r = img.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) continue
      const step = CELLS[Math.min(CELLS.length - 1, Math.floor((p / FINE_BY) * CELLS.length))]
      const cell = Math.max(step, r.width / MAX_COLS / GLYPH_W)
      const cw = cell * GLYPH_W
      const fade = p < 0.5 ? 1 : 1 - (p - 0.5) / 0.5
      ctx.font = `${Math.round(cell)}px ${family}`
      for (let y = 0; y + cell <= r.height; y += cell) {
        const sy = Math.floor(((y + cell / 2) / r.height) * pixels.height)
        for (let x = 0; x + cw <= r.width; x += cw) {
          const sx = Math.floor(((x + cw / 2) / r.width) * pixels.width)
          const o = (sy * pixels.width + sx) * 4
          const lum = (0.2126 * pixels.data[o] + 0.7152 * pixels.data[o + 1] + 0.0722 * pixels.data[o + 2]) / 255
          const ch = RAMP[Math.round(lum * (RAMP.length - 1))]
          if (ch === ' ') continue
          ctx.globalAlpha = fade * (0.3 + 0.7 * lum)
          ctx.fillText(ch, r.left + x, r.top + y)
        }
      }
    }
    ctx.globalAlpha = 1
    raf = active.length ? requestAnimationFrame(draw) : 0
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const img = e.target
        if (!e.isIntersecting || !(img instanceof HTMLImageElement)) continue
        io.unobserve(img)
        sample(img)
          .then((pixels) => {
            if (gone) return
            active.push({ img, pixels, start: performance.now() })
            if (!raf) raf = requestAnimationFrame(draw)
          })
          .catch(() => show(img))
      }
    },
    { threshold: 0.25 },
  )
  for (const img of pending) {
    img.style.opacity = '0'
    io.observe(img)
  }
  window.addEventListener('resize', size)

  return () => {
    gone = true
    io.disconnect()
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', size)
    pending.forEach(show)
  }
}
