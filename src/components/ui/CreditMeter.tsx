import type { CreditState } from './Tag'
import styles from './CreditMeter.module.css'

/** Placeholder threshold until docs/flows.md defines "low" (see OPEN_QUESTIONS.md). */
export const LOW_CREDIT_THRESHOLD = 20

export function creditState(credits: number): CreditState {
  if (credits <= 0) return 'empty'
  if (credits <= LOW_CREDIT_THRESHOLD) return 'low'
  return 'healthy'
}

type CreditMeterProps = {
  credits: number
  allowance: number
  caption?: string
}

/** Sidebar credit meter: healthy green, low warning, empty error (rule 15). */
export function CreditMeter({ credits, allowance, caption }: CreditMeterProps) {
  const state = creditState(credits)
  const pct = Math.max(0, Math.min(100, (credits / allowance) * 100))
  return (
    <div className={styles.meter}>
      <div className={styles.header}>
        <span className={styles.label}>Credits</span>
        <span className={`t-small ${styles[`count_${state}`]}`}>{credits} left</span>
      </div>
      <div
        className={styles.track}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={allowance}
        aria-valuenow={credits}
        aria-label="Credits left"
      >
        <div className={`${styles.fill} ${styles[state]}`} style={{ width: `${pct}%` }} />
      </div>
      {caption && (
        <p className={`t-small ${styles.caption}`}>
          <span className={styles.captionDot} aria-hidden />
          {caption}
        </p>
      )}
    </div>
  )
}
