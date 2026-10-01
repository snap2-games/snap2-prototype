import { Fragment } from 'react'
import { IconButton } from '../ui/Button'
import styles from './TopBar.module.css'

export type Crumb = { label: string; onClick?: () => void }

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={styles.crumbs}>
        {items.map((c, i) => {
          const last = i === items.length - 1
          return (
            <Fragment key={c.label}>
              <li className={last ? styles.current : undefined} aria-current={last ? 'page' : undefined}>
                {c.onClick && !last ? (
                  <button type="button" onClick={c.onClick}>
                    {c.label}
                  </button>
                ) : (
                  c.label
                )}
              </li>
              {!last && <li aria-hidden>/</li>}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}

type TopBarProps = {
  breadcrumb: Crumb[]
  /** Shown on Library, Community and Game Detail. */
  activeCreators?: string
  unread?: boolean
}

export function TopBar({ breadcrumb, activeCreators, unread = true }: TopBarProps) {
  return (
    <header className={styles.bar}>
      <Breadcrumb items={breadcrumb} />
      <div className={styles.right}>
        {activeCreators && <span className={styles.stat}>Active Creators: {activeCreators}</span>}
        <IconButton icon="bell" label="Notifications" dot={unread} />
      </div>
    </header>
  )
}
