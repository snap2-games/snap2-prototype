import type { ReactNode } from 'react'
import { PageBackground } from '../../components/shell/AppShell'
import { Icon } from '../../components/ui/Icon'
import styles from './UpgradeShell.module.css'

/** Clean page for M1 (like the reference upgrade flow): a top bar with a back arrow and "Upgrade", no sidebar. */
export function UpgradeShell({ onBack, children }: { onBack: () => void; children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <PageBackground />
      <header className={styles.bar}>
        <button type="button" className={styles.back} onClick={onBack}>
          <span className={styles.arrow} aria-hidden>
            <Icon name="arrowUp" size="--icon-md" />
          </span>
          Upgrade
        </button>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  )
}

/** In-page back arrow (step 2 back to the plans). */
export function BackArrow({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.inlineBack} onClick={onClick} aria-label={label}>
      <span className={styles.arrow} aria-hidden>
        <Icon name="arrowUp" size="--icon-md" />
      </span>
    </button>
  )
}
