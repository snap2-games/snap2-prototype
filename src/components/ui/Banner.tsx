import type { ReactNode } from 'react'
import { Icon } from './Icon'
import styles from './Banner.module.css'

export type BannerTone = 'info' | 'warning' | 'error' | 'success'

type BannerProps = {
  tone: BannerTone
  title?: string
  children?: ReactNode
  /** Usually a <Button>, shown on the right. */
  action?: ReactNode
  onClose?: () => void
  /** "sm" is the inline message size (e.g. inside the Build Console). */
  size?: 'md' | 'sm'
}

const marks: Record<BannerTone, string> = { info: 'i', warning: '', error: '!', success: '' }

/**
 * Warning matches Figma (low credits, 49:3376).
 * Error is the stronger out-of-credits style; info and success are proposed.
 */
export function Banner({ tone, title, children, action, onClose, size = 'md' }: BannerProps) {
  const icon =
    tone === 'success' ? (
      <Icon name="checkCircle" size={size === 'sm' ? '--icon-sm' : '--icon-md'} />
    ) : (
      <span className={`${styles.mark} ${styles[`mark_${tone}`]}`} aria-hidden>
        {marks[tone]}
      </span>
    )

  return (
    <div
      className={`${styles.banner} ${styles[tone]} ${styles[size]}`}
      role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}
    >
      <div className={styles.main}>
        <div className={styles.text}>
          {title ? (
            <p className={`t-panel-title ${styles.title}`}>
              {icon}
              {title}
            </p>
          ) : null}
          {children && (
            <div className={`${size === 'sm' ? 't-body' : 't-body-lg'} ${styles.body}`}>
              {!title && icon}
              <span>{children}</span>
            </div>
          )}
        </div>
        {action && <div className={styles.action}>{action}</div>}
      </div>
      {onClose && (
        <button type="button" className={styles.close} onClick={onClose} aria-label="Dismiss">
          <Icon name="xCircle" size="--icon-md" />
        </button>
      )}
    </div>
  )
}
