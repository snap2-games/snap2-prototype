import type { ButtonHTMLAttributes, ReactNode } from 'react'
import styles from './Tag.module.css'

export type TagVariant =
  | 'neutral' // sand tag: genre, category, skill type
  | 'outline' // bordered: genre and mode on game detail
  | 'status' // green, e.g. FREE on a Boost (never on games, rule 4)
  | 'assumed' // ASSUMED in the CANON checklist
  | 'approved' // SNAP APPROVED
  | 'creator' // CREATOR
  | 'new' // NEW next to a sidebar item
  | 'mustfix' // upload scan: Must fix and Hard block (C2)
  | 'warning' // upload scan: Warning (C2)

/** One tag style for everything: Geist Mono Bold 11 uppercase (rule 11). */
export function Tag({ variant = 'neutral', children }: { variant?: TagVariant; children: ReactNode }) {
  return <span className={`${styles.tag} ${styles[variant]}`}>{children}</span>
}

// Placeholder and Proposed are hover markers now, not inline tags.
export { Placeholder, Proposed } from './Marker'

type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean
  force?: 'hover' | 'pressed' | 'focus'
  children: ReactNode
}

/** Toggle chip (TOP COMMENTS / NEWEST). Active is ink fill everywhere (rule 12). */
export function Chip({ active = false, force, className, children, type = 'button', ...rest }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      data-force={force}
      className={`${styles.tag} ${styles.chip} pressable ${active ? styles.active : ''} ${className ?? ''}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export type CreditState = 'healthy' | 'low' | 'empty'

/** Credits pill (proposed): balance with a state dot. */
export function CreditsPill({ credits, state }: { credits: number | 'unlimited'; state: CreditState }) {
  return (
    <span className={`${styles.tag} ${styles.pill}`}>
      <span className={`${styles.pillDot} ${styles[state]}`} aria-hidden />
      {credits === 'unlimited' ? 'Unlimited credits' : `${credits} credits`}
    </span>
  )
}
