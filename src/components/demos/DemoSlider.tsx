import { useId } from 'react'
import type { CSSProperties } from 'react'

/** A labelled range input with its value in px, for the bottom bar of a demo. */
export function DemoSlider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const id = useId()
  return (
    <div className="demo-slider">
      <label className="demo-slider__head" htmlFor={id}>
        <span>{label}</span>
        <span className="demo-slider__value">{value}px</span>
      </label>
      <input
        id={id}
        className="demo-slider__input"
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--p': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
      />
    </div>
  )
}
