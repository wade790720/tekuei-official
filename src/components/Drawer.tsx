import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ScrollShadow } from './ScrollShadow.tsx'
import { usePresence } from '../hooks/usePresence.ts'
import '../styles/drawer.css'

export interface DrawerProps {
  open: boolean
  /** accessible name of the panel */
  label: string
  /** Esc and a click on the backdrop call this */
  onClose: () => void
  /** wide screens (1100px+): the page moves left and stays usable; elsewhere the drawer is modal */
  push?: boolean
  className?: string
  children?: ReactNode
}

const WIDE = '(min-width: 1100px)'
const subscribeWide = (change: () => void) => {
  const mq = window.matchMedia(WIDE)
  mq.addEventListener('change', change)
  return () => mq.removeEventListener('change', change)
}
const useWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false)

/**
 * A panel that slides in from the right edge. Put DrawerHeader and DrawerBody inside.
 * Pushing, it sits beside the page (a standard side sheet). Otherwise it is modal: a backdrop covers the page,
 * the page is inert, focus moves in, and Esc or the backdrop closes it, returning focus to where it was.
 * Portalled to <body>: page roots such as .journal-page set z-index and would trap it under the nav.
 */
export function Drawer({ open, label, onClose, push = false, className = '', children }: DrawerProps) {
  const wide = useWide()
  const pushing = push && wide
  const modal = !pushing
  const layer = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (!open || !pushing) return undefined
    const root = document.documentElement
    root.classList.add('has-drawer')
    return () => root.classList.remove('has-drawer')
  }, [open, pushing])

  useEffect(() => {
    if (!open || !modal || !layer.current) return undefined
    const back = document.activeElement
    const own = layer.current
    const hidden = [...document.body.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== own && !el.inert)
    for (const el of hidden) el.inert = true
    panel.current?.focus({ preventScroll: true })
    return () => {
      for (const el of hidden) el.inert = false
      if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true })
    }
  }, [open, modal])

  const shown = usePresence(open, '--duration-base')
  if (!shown) return null
  const closing = open ? undefined : true
  const escape = (e: KeyboardEvent) => {
    if (modal && e.key === 'Escape' && !e.defaultPrevented) {
      e.preventDefault()
      onClose()
    }
  }
  return createPortal(
    <div className="drawer-layer" ref={layer}>
      {modal ? <div className="drawer-scrim" data-closing={closing} onClick={onClose} aria-hidden /> : null}
      <aside
        ref={panel}
        className={className ? `drawer ${className}` : 'drawer'}
        role={modal ? 'dialog' : undefined}
        aria-modal={modal || undefined}
        aria-label={label}
        tabIndex={-1}
        onKeyDown={escape}
        data-closing={closing}
        inert={!open}
      >
        {children}
      </aside>
    </div>,
    document.body,
  )
}

export interface DrawerHeaderProps {
  title: ReactNode
  subtitle?: ReactNode
  /** the actions on the right */
  children?: ReactNode
}

/** Title, optional subtitle, and the actions (children) on the right. */
export function DrawerHeader({ title, subtitle, children }: DrawerHeaderProps) {
  return (
    <header className="drawer__head">
      <div className="drawer__heading">
        <div className="drawer__title">{title}</div>
        {subtitle ? <div className="drawer__subtitle">{subtitle}</div> : null}
      </div>
      {children ? <div className="drawer__actions">{children}</div> : null}
    </header>
  )
}

/** The scrolling part of the drawer. */
export function DrawerBody({ children }: { children?: ReactNode }) {
  return <ScrollShadow className="drawer__body">{children}</ScrollShadow>
}
