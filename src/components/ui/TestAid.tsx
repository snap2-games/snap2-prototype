import { createContext, useContext, useEffect, useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import styles from './TestAid.module.css'

/*
  Test aids: shortcuts that drive a test script (quick answers, example changes, sample files, test cards,
  launcher scenarios, pre-filled chats). They never sit in a screen's layout: every one is moved into the floating
  test panel, docked bottom-right above the prototype bar (PM direction). Dashed grey with a "TEST" label so they
  never read as SNAP's product design. The flow launcher and the design-system gallery show them in place.
*/

/** Where test aids render: the dock's slot element, or null when they should stay in place. */
const DockContext = createContext<{ slot: HTMLElement | null; inPlace: boolean }>({ slot: null, inPlace: true })

/** Renders its children into the floating test panel (or in place inside the panel, the launcher and the gallery). */
function ToDock({ children }: { children: ReactNode }) {
  const { slot, inPlace } = useContext(DockContext)
  if (inPlace) return <>{children}</>
  if (!slot) return null
  return createPortal(<DockContext.Provider value={{ slot, inPlace: true }}>{children}</DockContext.Provider>, slot)
}

/** Test aids inside this render where they are (the flow launcher, the design-system gallery). */
export function TestInPlace({ children }: { children: ReactNode }) {
  return <DockContext.Provider value={{ slot: null, inPlace: true }}>{children}</DockContext.Provider>
}

const POS_KEY = 'snap-proto-testdock-pos'
const EDGE_GAP = 8

type DockPos = { left: number; top: number }

function readPos(): DockPos | null {
  try {
    return JSON.parse(sessionStorage.getItem(POS_KEY) ?? 'null')
  } catch {
    return null
  }
}

/** The floating test panel. Rendered once, in the app root; empty (and hidden) when a screen has no test aids. */
export function TestDock({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  // Collapsed or open is remembered for the session, so a tester who shrinks it keeps it shrunk across screens.
  const [open, setOpen] = useState(() => {
    try {
      return sessionStorage.getItem('snap-proto-testdock') !== 'closed'
    } catch {
      return true
    }
  })
  const toggle = () =>
    setOpen((o) => {
      try {
        sessionStorage.setItem('snap-proto-testdock', o ? 'closed' : 'open')
      } catch {
        /* storage unavailable */
      }
      return !o
    })

  // Drag to move it out of the way (e.g. when it sits over the Submit for review button): dragged once, its
  // position is remembered for the session, the same way the collapsed state is. Not in Figma: proposed.
  const dockRef = useRef<HTMLElement>(null)
  const [pos, setPos] = useState<DockPos | null>(readPos)
  const drag = useRef<{ startX: number; startY: number; fromLeft: number; fromTop: number; moved: boolean } | null>(null)
  const justDragged = useRef(false)

  const clamp = (left: number, top: number): DockPos => {
    const el = dockRef.current
    const w = el?.offsetWidth ?? 0
    const h = el?.offsetHeight ?? 0
    const maxLeft = Math.max(EDGE_GAP, window.innerWidth - w - EDGE_GAP)
    const maxTop = Math.max(EDGE_GAP, window.innerHeight - h - EDGE_GAP)
    return { left: Math.min(Math.max(EDGE_GAP, left), maxLeft), top: Math.min(Math.max(EDGE_GAP, top), maxTop) }
  }

  // A stored position (or one kept from a previous, wider screen) can land outside the viewport; pull it back in.
  useEffect(() => {
    if (!pos) return
    const onResize = () => setPos((p) => (p ? clamp(p.left, p.top) : p))
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    const rect = dockRef.current?.getBoundingClientRect()
    if (!rect) return
    drag.current = { startX: e.clientX, startY: e.clientY, fromLeft: rect.left, fromTop: rect.top, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY
    if (!d.moved && Math.hypot(dx, dy) < 4) return
    d.moved = true
    setPos(clamp(d.fromLeft + dx, d.fromTop + dy))
  }
  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (!d?.moved) return
    justDragged.current = true
    setPos((p) => {
      try {
        if (p) sessionStorage.setItem(POS_KEY, JSON.stringify(p))
      } catch {
        /* storage unavailable: kept for this page view */
      }
      return p
    })
  }
  const onClick = () => {
    // A drag ending on the button still fires a click; swallow just that one so it doesn't also toggle.
    if (justDragged.current) {
      justDragged.current = false
      return
    }
    toggle()
  }

  return (
    <DockContext.Provider value={{ slot, inPlace: false }}>
      {children}
      <aside
        ref={dockRef}
        className={styles.dock}
        aria-label="Test shortcuts"
        style={pos ? { left: pos.left, top: pos.top, right: 'auto', bottom: 'auto' } : undefined}
      >
        <button
          type="button"
          className={styles.dockHead}
          aria-expanded={open}
          title="Drag to move, click to collapse"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onClick={onClick}
        >
          <TestTag />
          <span>Test shortcuts</span>
          <span className={styles.chevron} aria-hidden>
            {open ? '−' : '+'}
          </span>
        </button>
        <div ref={setSlot} className={styles.dockBody} hidden={!open} />
      </aside>
    </DockContext.Provider>
  )
}

export function TestTag() {
  return <span className={styles.tag}>Test</span>
}

/** A click-to-drive-the-script shortcut. */
export function TestButton({ children, className = '', type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <ToDock>
      <button type={type} className={`${styles.button} ${className}`} {...rest}>
        <TestTag />
        {children}
      </button>
    </ToDock>
  )
}

/** A group of test aids, e.g. C3's example changes or C2's sample files. */
export function TestPanel({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <ToDock>
      <section className={`${styles.panel} ${className}`} aria-label={`Test: ${label}`}>
        <p className={styles.panelHead}>
          <TestTag />
          {label}
        </p>
        {children}
      </section>
    </ToDock>
  )
}

/** Says a screen or message was set up by a test scenario, not by the user; also used for tester hints. */
export function TestNote({ children }: { children: ReactNode }) {
  return (
    <ToDock>
      <div className={styles.note}>
        <TestTag />
        <span>{children}</span>
      </div>
    </ToDock>
  )
}
