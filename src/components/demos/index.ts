import { lazy } from 'react'
import type { ComponentType } from 'react'

/** Loads one named export as a lazy component, so a post only downloads the demos it uses. */
const from = <M extends Record<K, ComponentType>, K extends keyof M>(load: () => Promise<M>, key: K) =>
  lazy(() => load().then((m) => ({ default: m[key] })))

const iconSwap = () => import('./IconSwapDemo.tsx')
const concentric = () => import('./ConcentricDemos.tsx')
const text = () => import('./TextDemos.tsx')
const motion = () => import('./MotionDemos.tsx')
const visual = () => import('./VisualDemos.tsx')

/** Every demo a demoCard can name. Add the editor name in DEMO_NAMES (src/data/demos.ts) too. */
export const DEMOS: Record<string, ComponentType> = {
  'icon-swap': from(iconSwap, 'IconSwapDemo'),
  'concentric-compare': from(concentric, 'ConcentricCompareDemo'),
  'concentric-formula': from(concentric, 'ConcentricFormulaDemo'),
  'concentric-adjust': from(concentric, 'ConcentricAdjustDemo'),
  'text-wrap-balance': from(text, 'TextWrapBalanceDemo'),
  'text-wrap-pretty': from(text, 'TextWrapPrettyDemo'),
  'text-wrap-both': from(text, 'TextWrapBothDemo'),
  'font-smoothing': from(text, 'FontSmoothingDemo'),
  'tabular-nums': from(text, 'TabularNumsDemo'),
  'interrupt-rotate': from(motion, 'InterruptRotateDemo'),
  'interrupt-menu': from(motion, 'InterruptMenuDemo'),
  'interrupt-move': from(motion, 'InterruptMoveDemo'),
  'interrupt-card': from(motion, 'InterruptCardDemo'),
  'stagger-enter': from(motion, 'StaggerEnterDemo'),
  'exit-subtle': from(motion, 'ExitSubtleDemo'),
  'optical-button': from(visual, 'OpticalButtonDemo'),
  'optical-play': from(visual, 'OpticalPlayDemo'),
  'optical-star': from(visual, 'OpticalStarDemo'),
  'shadow-border': from(visual, 'ShadowBorderDemo'),
  'outline-photo': from(visual, 'OutlinePhotoDemo'),
  'outline-swatch': from(visual, 'OutlineSwatchDemo'),
}
