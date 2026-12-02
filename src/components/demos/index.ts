import type { ComponentType } from 'react'
import { IconSwapDemo } from './IconSwapDemo.tsx'
import { ConcentricAdjustDemo, ConcentricCompareDemo, ConcentricFormulaDemo } from './ConcentricDemos.tsx'

/** Every demo a demoCard can name. Add the editor name in DEMO_NAMES (src/data/demos.ts) too. */
export const DEMOS: Record<string, ComponentType> = {
  'icon-swap': IconSwapDemo,
  'concentric-compare': ConcentricCompareDemo,
  'concentric-formula': ConcentricFormulaDemo,
  'concentric-adjust': ConcentricAdjustDemo,
}
