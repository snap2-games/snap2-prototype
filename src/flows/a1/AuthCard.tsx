import type { ReactNode } from 'react'
import { PageBackground } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Icon } from '../../components/ui/Icon'
import { TestNote } from '../../components/ui/TestAid'
import styles from './AuthCard.module.css'
import { Logo } from '../../components/ui/Logo'

type AuthCardProps = {
  /** Small line above the title, e.g. "Start building." */
  eyebrow?: string
  title: string
  /** Next to the title, e.g. a Placeholder badge. */
  badge?: ReactNode
  /** Body copy right under the title (same spacing rule as Modal's body). */
  body?: ReactNode
  /** Flow step shown when annotations are on, e.g. ['A1', 2]. */
  annotation?: [string, string | number]
  onClose?: () => void
  children: ReactNode
}

/**
 * Card for the sign-up screens: the Figma sign-up modal (1:3077) restyled to the one modal
 * style (rule 1), centred on the page background. SNAP logo instead of Figma's gradient tile.
 */
export function AuthCard({ eyebrow, title, badge, body, annotation, onClose, children }: AuthCardProps) {
  return (
    <div className={styles.page}>
      <PageBackground />
      <main className={`${styles.card} dialog`}>
        <div className={styles.top}>
          <Logo variant="icon" size="lg" />
          {onClose && (
            <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
              <Icon name="xCircle" size="--icon-lg" />
            </button>
          )}
        </div>
        {annotation && <Annotation flow={annotation[0]} step={annotation[1]} />}
        <div className={styles.titleBlock}>
          {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
          <div className={styles.titleRow}>
            <h1 className="t-section">{title}</h1>
            {badge}
          </div>
          {body && <div className={`t-body ${styles.body}`}>{body}</div>}
        </div>
        {children}
      </main>
    </div>
  )
}

/** Prototype-only hint for testers: shown in the floating test panel, not on the card. */
export function ProtoTip({ children }: { children: ReactNode }) {
  return <TestNote>{children}</TestNote>
}
