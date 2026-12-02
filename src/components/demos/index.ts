import type { ComponentType } from 'react'
import { IconSwapDemo } from './IconSwapDemo.tsx'

/** Every demo a demoCard can name. Add the editor name in DEMO_NAMES (src/data/demos.ts) too. */
export const DEMOS: Record<string, ComponentType> = {
  'icon-swap': IconSwapDemo,
}
