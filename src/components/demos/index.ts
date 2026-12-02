import type { ComponentType } from 'react'
import { IconSwapDemo } from './IconSwapDemo.tsx'
import { FontSmoothingDemo, TabularNumsDemo, TextWrapBalanceDemo, TextWrapBothDemo, TextWrapPrettyDemo } from './TextDemos.tsx'
import { ExitSubtleDemo, InterruptCardDemo, InterruptMenuDemo, InterruptMoveDemo, InterruptRotateDemo, StaggerEnterDemo } from './MotionDemos.tsx'
import { OpticalButtonDemo, OpticalPlayDemo, OpticalStarDemo, OutlinePhotoDemo, OutlineSwatchDemo, ShadowBorderDemo } from './VisualDemos.tsx'
import { ConcentricAdjustDemo, ConcentricCompareDemo, ConcentricFormulaDemo } from './ConcentricDemos.tsx'

/** Every demo a demoCard can name. Add the editor name in DEMO_NAMES (src/data/demos.ts) too. */
export const DEMOS: Record<string, ComponentType> = {
  'icon-swap': IconSwapDemo,
  'concentric-compare': ConcentricCompareDemo,
  'concentric-formula': ConcentricFormulaDemo,
  'concentric-adjust': ConcentricAdjustDemo,
  'text-wrap-balance': TextWrapBalanceDemo,
  'text-wrap-pretty': TextWrapPrettyDemo,
  'text-wrap-both': TextWrapBothDemo,
  'font-smoothing': FontSmoothingDemo,
  'tabular-nums': TabularNumsDemo,
  'interrupt-rotate': InterruptRotateDemo,
  'interrupt-menu': InterruptMenuDemo,
  'interrupt-move': InterruptMoveDemo,
  'interrupt-card': InterruptCardDemo,
  'stagger-enter': StaggerEnterDemo,
  'exit-subtle': ExitSubtleDemo,
  'optical-button': OpticalButtonDemo,
  'optical-play': OpticalPlayDemo,
  'optical-star': OpticalStarDemo,
  'shadow-border': ShadowBorderDemo,
  'outline-photo': OutlinePhotoDemo,
  'outline-swatch': OutlineSwatchDemo,
}
