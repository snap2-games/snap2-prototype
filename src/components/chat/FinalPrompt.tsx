import type { ReactNode } from 'react'
import styles from './FinalPrompt.module.css'

/** Final SNAP-ready prompt card inside a SNAP reply (proposed: not in Figma). */
export function FinalPrompt({
  lines,
  action,
}: {
  lines: { label: string; value: string }[]
  action?: ReactNode
}) {
  return (
    <div className={styles.card}>
      <p className="t-label">SNAP-ready prompt</p>
      <dl className={styles.lines}>
        {lines.map((l) => (
          <div key={l.label} className={styles.line}>
            <dt className={styles.term}>{l.label}</dt>
            <dd className={styles.value}>{l.value}</dd>
          </div>
        ))}
      </dl>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
