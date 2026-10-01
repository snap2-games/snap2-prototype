import type { ReactNode } from 'react'
import { Spinner } from '../ui/Spinner'
import styles from './ChatBubble.module.css'

/** User message: cream, no border, right-aligned. */
export function UserBubble({ children }: { children: ReactNode }) {
  return (
    <div className={`${styles.row} ${styles.userRow}`}>
      <div className={`t-body-lg ${styles.user}`}>{children}</div>
    </div>
  )
}

/** SNAP reply: white, 1px border, 2px shadow. Optional choices underneath. */
export function BotBubble({
  children,
  choices,
  extra,
}: {
  children: ReactNode
  choices?: ReactNode
  /** Rich content inside the bubble, under the text (e.g. the final prompt). */
  extra?: ReactNode
}) {
  return (
    <div className={styles.row}>
      <div className={styles.botStack}>
        <div className={`t-body-lg ${styles.bot}`}>
          {children}
          {extra && <div className={styles.extra}>{extra}</div>}
        </div>
        {choices && <div className={styles.choices}>{choices}</div>}
      </div>
    </div>
  )
}

/** System message (proposed): a centred note between messages, e.g. "Version 2 saved". */
export function SystemMessage({ children }: { children: ReactNode }) {
  return (
    <div className={styles.system} role="note">
      <span className="t-label">{children}</span>
    </div>
  )
}

/** SNAP is replying (proposed). */
export function TypingBubble() {
  return (
    <div className={styles.row}>
      <div className={`t-body ${styles.bot} ${styles.typing}`}>
        <Spinner />
        <span>SNAP is thinking...</span>
      </div>
    </div>
  )
}
