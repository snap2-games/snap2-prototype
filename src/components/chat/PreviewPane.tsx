import { useState, type ReactNode } from 'react'
import cricketTable from '../../assets/images/preview-cricket-table.png'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { Tag } from '../ui/Tag'
import styles from './PreviewPane.module.css'

type PreviewPaneProps = {
  /** Game name, shown as "<title>: Gameplay". */
  title: string
  /**
   * The game's own preview art. Leave it out when the mock game has none: the Figma cricket
   * table stands in as the generic "this is what a build preview looks like", marked Placeholder.
   */
  art?: string
  maximized: boolean
  onToggleMaximize: () => void
  onClose: () => void
  /** Flow annotation, shown under the header when annotations are on. */
  note?: ReactNode
  /** Draft version on show, e.g. "Draft v2" after a C3 update. */
  version?: number
  /** Bar under the preview (P1: "Submit for review"). */
  footer?: ReactNode
  /** P3: the live version, when the game is live (the draft on show may be newer or older). */
  live?: number
}

/**
 * Game preview pane (1:1506 "Project Chat/Preview Game"): the right half of the screen, the game
 * render with a dark wash and a PLAY button until the user starts it. The game itself is a mock image.
 */
export function PreviewPane({ title, art, maximized, onToggleMaximize, onClose, note, version, footer, live }: PreviewPaneProps) {
  const [started, setStarted] = useState(false)
  return (
    <aside className={`${styles.pane} ${maximized ? styles.max : ''}`} aria-label="Game preview">
      <img
        className={styles.art}
        src={art ?? cricketTable}
        alt={`${title} running: a card table with two opponents, the deck and discard piles, and your hand of cards`}
      />
      {!started && <div className={styles.dim} aria-hidden />}

      <header className={styles.head}>
        <button type="button" className={styles.collapse} onClick={onClose} aria-label="Hide preview">
          <Icon name="previewCollapse" size="--icon-md" />
        </button>
        <span className={styles.title}>
          {title}: Gameplay
          <Icon name="chevronDownCream" size="--icon-xs" />
        </span>
        {version ? <Tag variant="outline">{live === version ? `Live v${version}` : `Draft v${version}`}</Tag> : null}
        {live && live !== version ? <span className={styles.liveNote}>Players have v{live}</span> : null}
        <span className={styles.actions}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={onToggleMaximize}
            aria-label={maximized ? 'Restore preview size' : 'Maximise preview'}
            aria-pressed={maximized}
          >
            <Icon name="maximize" size="--icon-md" />
          </button>
          <button type="button" className={styles.iconButton} onClick={onClose} aria-label="Close preview">
            <Icon name="xCream" size="--icon-md" />
          </button>
        </span>
      </header>

      {note && <div className={styles.note}>{note}</div>}
      {footer && <div className={styles.footer}>{footer}</div>}
      {!started && (
        <div className={styles.playWrap}>
          <Button className={styles.play} onClick={() => setStarted(true)}>
            Play
          </Button>
        </div>
      )}
    </aside>
  )
}
