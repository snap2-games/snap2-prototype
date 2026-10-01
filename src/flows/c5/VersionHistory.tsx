import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { Tag } from '../../components/ui/Tag'
import type { Checkpoint } from '../c1/draft'
import styles from './VersionHistory.module.css'

/** "Sep 18, 3:25 PM", as in Figma 1:1308. */
export const when = (at: number) =>
  new Date(at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

/**
 * C5 steps 2 and 3: the list of major checkpoints (Figma 1:1308 "Version history" panel).
 * Newest first. The active build is tagged; the selected one is highlighted and can be restored.
 */
export function VersionHistory({
  checkpoints,
  active,
  live,
  selected,
  onSelect,
  onRestore,
  onClose,
}: {
  checkpoints: Checkpoint[]
  active: number
  /** P4: the version players have, when the game is live. */
  live?: number
  selected: number | null
  onSelect: (version: number) => void
  onRestore: () => void
  onClose: () => void
}) {
  const list = [...checkpoints].sort((a, b) => b.version - a.version)
  return (
    <aside className={styles.panel} aria-label="Version history">
      <button type="button" className={styles.close} onClick={onClose} aria-label="Close version history">
        <Icon name="xCircle" size="--icon-md" />
      </button>
      <div className={styles.header}>
        <h2 className="t-panel-title">Version history</h2>
        <p className={`t-small ${styles.intro}`}>Compare previous saves and restore your game to a historic state.</p>
      </div>
      <hr className={styles.rule} />
      <div>
        <Button size="sm" disabled={selected === null || selected === active} onClick={onRestore}>
          Restore this version
        </Button>
      </div>
      <ol className={styles.list}>
        {list.map((c, i) => {
          const isSelected = c.version === selected && c.version !== active
          return (
            <li key={c.version}>
              <button
                type="button"
                className={`${styles.row} ${isSelected ? styles.selected : ''}`}
                aria-pressed={isSelected}
                onClick={() => onSelect(c.version)}
              >
                <span className={styles.track} aria-hidden>
                  <span className={styles.dot} />
                  {i < list.length - 1 && <span className={styles.line} />}
                </span>
                <span className={styles.text}>
                  <span className={styles.date}>
                    {when(c.at)}
                    <span className={styles.version}>v{c.version}</span>
                    {c.version === active && <Tag variant="outline">Active</Tag>}
                    {c.version === live && <Tag variant="approved">Live</Tag>}
                  </span>
                  <span className="t-small">{c.label}</span>
                </span>
                {isSelected && (
                  <span className={styles.alert} aria-hidden>
                    !
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ol>
      <p className={`t-small ${styles.intro}`}>
        Versions are generated automatically upon preview. All team members can view, compare, and fork separate lineages.
      </p>
    </aside>
  )
}
