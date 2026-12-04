import { useSyncExternalStore } from 'react'

/** The raw value of a CSS custom property on :root, e.g. rootVar('--type-body') → '17px'. */
export const rootVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

const noSubscribe = () => () => {}
/** False on the server and during hydration, true after; gate DOM reads (rootVar, readColors) on it. */
export const useHydrated = () => useSyncExternalStore(noSubscribe, () => true, () => false)
