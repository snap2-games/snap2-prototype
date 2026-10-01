import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import styles from './Marker.module.css'

type MarkerKind = 'placeholder' | 'proposed'

const LABEL: Record<MarkerKind, string> = { placeholder: 'Placeholder', proposed: 'Proposed' }
const DEFAULT_REASON: Record<MarkerKind, string> = {
  placeholder: 'flows.md is silent on this, see OPEN_QUESTIONS.md',
  proposed: 'not in Figma yet',
}
const GAP = 6

/**
 * Prototype marker: a small dot that takes no space in the layout.
 * Hover, focus or tap shows "Placeholder: reason" (or "Proposed: reason") in a tooltip,
 * so screens look finished in walkthroughs but testers can still find the gaps.
 */
function Marker({ kind, reason }: { kind: MarkerKind; reason?: string }) {
  const dot = useRef<HTMLButtonElement>(null)
  const [hover, setHover] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [pos, setPos] = useState<CSSProperties>({})
  const open = hover || pinned
  const text = `${LABEL[kind]}: ${reason ?? DEFAULT_REASON[kind]}`

  // Place the tooltip next to the dot, flipping left/up near the window edges.
  useLayoutEffect(() => {
    if (!open || !dot.current) return
    const r = dot.current.getBoundingClientRect()
    const right = r.left > window.innerWidth / 2
    const up = r.bottom > window.innerHeight - 120
    setPos({
      ...(right ? { right: window.innerWidth - r.right } : { left: r.left }),
      ...(up ? { bottom: window.innerHeight - r.top + GAP } : { top: r.bottom + GAP }),
    })
  }, [open])

  // Tap to pin open; tap anywhere else to close.
  useLayoutEffect(() => {
    if (!pinned) return
    const close = (e: PointerEvent) => {
      if (!dot.current?.contains(e.target as Node)) setPinned(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [pinned])

  return (
    <span className={styles.anchor}>
      <button
        ref={dot}
        type="button"
        className={`${styles.dot} ${styles[kind]}`}
        aria-label={text}
        data-marker={kind}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        onClick={(e) => {
          e.stopPropagation()
          e.preventDefault()
          setPinned((p) => !p)
        }}
      />
      {open &&
        createPortal(
          <span role="tooltip" className={`t-small ${styles.tip}`} style={pos}>
            <strong>{LABEL[kind]}:</strong> {reason ?? DEFAULT_REASON[kind]}
          </span>,
          document.body,
        )}
    </span>
  )
}

export const Placeholder = ({ reason }: { reason?: string }) => <Marker kind="placeholder" reason={reason} />
export const Proposed = ({ reason }: { reason?: string }) => <Marker kind="proposed" reason={reason} />
