const SELECTOR = '.fade-in'

function inViewport(el: Element): boolean {
  const r = el.getBoundingClientRect()
  return r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth
}

export function mountReveal(root: Node = document.body): () => void {
  const shown = new WeakSet<Node>()

  const markVisible = (el: Element) => {
    shown.add(el)
    el.classList.add('is-visible')
  }

  // Mark above-the-fold nodes before has-reveal hides the rest, so LCP is not opacity 0.
  const seed = root instanceof Element ? root : document.body
  const initial = [
    ...(seed.matches?.(SELECTOR) ? [seed] : []),
    ...seed.querySelectorAll(SELECTOR),
  ]
  for (const el of initial) {
    if (inViewport(el)) markVisible(el)
  }
  document.documentElement.classList.add('has-reveal')

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        markVisible(e.target)
        io.unobserve(e.target)
      }
    },
    { threshold: 0.15 },
  )

  const watch = (node: Node) => {
    if (!(node instanceof Element)) return
    if (node.matches(SELECTOR)) {
      if (shown.has(node)) return
      if (inViewport(node)) markVisible(node)
      else io.observe(node)
    }
    node.querySelectorAll(SELECTOR).forEach((el) => {
      if (shown.has(el)) return
      if (inViewport(el)) markVisible(el)
      else io.observe(el)
    })
  }

  // React adds pages after mount, and rewrites className when a prop changes,
  // which would drop is-visible. Watch for both.
  const mo = new MutationObserver((records) => {
    for (const r of records) {
      const el = r.target
      if (r.type === 'childList') r.addedNodes.forEach(watch)
      // check first: classList.add always writes the attribute, which would loop
      else if (!(el instanceof Element)) continue
      else if (shown.has(el)) {
        if (!el.classList.contains('is-visible')) el.classList.add('is-visible')
      } else if (el.matches(SELECTOR)) {
        if (inViewport(el)) markVisible(el)
        else io.observe(el)
      }
    }
  })

  watch(root)
  mo.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] })
  return () => {
    document.documentElement.classList.remove('has-reveal')
    io.disconnect()
    mo.disconnect()
  }
}
