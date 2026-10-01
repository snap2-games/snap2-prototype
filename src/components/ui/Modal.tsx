import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'
import styles from './Modal.module.css'

type ModalProps = {
  open: boolean
  onClose: () => void
  title: string
  /** A Placeholder or Proposed marker shown after the title. */
  titleMarker?: ReactNode
  body?: ReactNode
  /** Actions stack: primary button, optional divider and secondary, optional cancel link. */
  children?: ReactNode
  /** Gallery only: render in place, without overlay or portal. */
  inline?: boolean
  /** Long content (full build journey): about 30% wider. */
  wide?: boolean
  /** False: no close button, Escape or outside click (A6: you have to sign in). */
  dismissible?: boolean
}

/** The one modal style (rule 1): cream, 2px ink border, 16px radius, 6px shadow. */
export function Modal({ open, onClose, title, titleMarker, body, children, inline = false, wide = false, dismissible = true }: ModalProps) {
  const titleId = useId()
  const cardRef = useRef<HTMLDivElement>(null)

  // Latest onClose, so a new function each render doesn't re-run the focus effect (it would pull focus off an input).
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  useEffect(() => {
    if (!open || inline) return
    const previous = document.activeElement as HTMLElement | null
    cardRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismissible && closeRef.current()
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previous?.focus()
    }
  }, [open, inline, dismissible])

  if (!open) return null

  const card = (
    <div
      ref={cardRef}
      className={`${styles.card} ${wide ? styles.wide : ''} dialog`}
      role="dialog"
      aria-modal={inline ? undefined : true}
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <h2 id={titleId} className="t-section">
            {title}
            {titleMarker}
          </h2>
          {body && <div className={`t-body ${styles.body}`}>{body}</div>}
        </div>
        {dismissible && (
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            <Icon name="xCircle" size="--icon-lg" />
          </button>
        )}
      </div>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  )

  if (inline) return card

  return createPortal(
    <div className={styles.overlay} onMouseDown={(e) => dismissible && e.target === e.currentTarget && onClose()}>
      {card}
    </div>,
    document.body,
  )
}

export function ModalDivider() {
  return (
    <div className={styles.divider}>
      <span className="t-small">or</span>
    </div>
  )
}

export function ModalFootnote({ children }: { children: ReactNode }) {
  return <p className={`t-body ${styles.footnote}`}>{children}</p>
}
