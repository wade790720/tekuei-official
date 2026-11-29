/** A CSS time in milliseconds. The production CSS minifier rewrites `800ms` as `.8s`, so both units are read. */
export function msOf(value: string): number {
  const v = value.trim()
  const n = parseFloat(v) || 0
  return v.endsWith('ms') ? n : v.endsWith('s') ? n * 1000 : n
}

/** A duration token from tokens.css (e.g. '--duration-exit'), in milliseconds. */
export function tokenMs(name: string): number {
  return msOf(getComputedStyle(document.documentElement).getPropertyValue(name))
}
