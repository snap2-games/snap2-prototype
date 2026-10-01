import { Icon } from '../ui/Icon'
import { Tag } from '../ui/Tag'
import styles from './CanonChecklist.module.css'

export type CanonItem = {
  label: string
  value: string
  /** "open" (proposed): SNAP still needs an answer. Not in Figma. */
  status: 'confirmed' | 'assumed' | 'open'
}

type CanonChecklistProps = {
  items: CanonItem[]
  title?: string
  intro?: string
  introNote?: string
}

/** Real-screen CANON checklist (rule 17). The progress bar follows the real counts. */
export function CanonChecklist({
  items,
  title = 'CANON checklist',
  intro = 'Fills in as you chat, nothing to fill out by hand.',
  introNote = "Lavender = SNAP's best assumption, editable anytime.",
}: CanonChecklistProps) {
  const confirmed = items.filter((i) => i.status === 'confirmed').length
  const assumed = items.filter((i) => i.status === 'assumed').length
  const open = items.length - confirmed - assumed
  const pct = (n: number) => (items.length ? (n / items.length) * 100 : 0)

  return (
    <aside className={styles.panel} aria-label={title}>
      <header className={styles.header}>
        <h3 className="t-panel-title">{title}</h3>
        <p className={`t-small ${styles.intro}`}>
          {intro} <em>{introNote}</em>
        </p>
      </header>
      <hr className={styles.rule} />
      {items.length === 0 && <p className={`t-small ${styles.value}`}>Starts filling in after your first message.</p>}
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.label} className={styles.item}>
            <StatusIcon status={item.status} />
            <div className={styles.itemText}>
              <div className={styles.itemHead}>
                <span className={`${styles.itemLabel} ${item.status === 'open' ? styles.itemOpen : ''}`}>
                  {item.label}
                </span>
                {item.status === 'assumed' && <Tag variant="assumed">Assumed</Tag>}
              </div>
              <span className={`t-small ${styles.value}`}>{item.value}</span>
            </div>
          </li>
        ))}
      </ul>
      <footer className={styles.footer}>
        <div
          className={styles.track}
          role="img"
          aria-label={`${confirmed} confirmed and ${assumed} assumed out of ${items.length}`}
        >
          <span className={styles.confirmed} style={{ width: `${pct(confirmed)}%` }} />
          <span className={styles.assumed} style={{ width: `${pct(assumed)}%` }} />
        </div>
        <p className={`t-label ${styles.caption}`}>
          {confirmed} of {items.length} confirmed · {assumed} on defaults
          {open > 0 && ` · ${open} to answer`}
        </p>
      </footer>
    </aside>
  )
}

export function StatusIcon({ status }: { status: CanonItem['status'] }) {
  if (status === 'open')
    return (
      <span className={styles.status} aria-label="Needs an answer">
        <Icon name="emptyCircle" size="--icon-md" />
      </span>
    )
  return status === 'confirmed' ? (
    <span className={`${styles.status} ${styles.statusConfirmed}`} aria-label="Confirmed">
      <Icon name="check" size="--icon-xs" />
    </span>
  ) : (
    <span className={`${styles.status} ${styles.statusAssumed}`} aria-label="Assumed">
      ~
    </span>
  )
}
