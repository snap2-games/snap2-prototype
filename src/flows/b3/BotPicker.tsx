import { Annotation } from '../../components/ui/Annotation'
import { Modal } from '../../components/ui/Modal'
import { Tag } from '../../components/ui/Tag'
import type { Opponent } from './bots'
import styles from './B3.module.css'

/** B3 step 1: community bots that are Live for this game. The house bots are not offered: Opponent Bot is what plain Play is, and Validation Bot is build-time only. */
export function BotPicker({ open, gameTitle, bots, onPick, onClose }: { open: boolean; gameTitle: string; bots: Opponent[]; onPick: (b: Opponent) => void; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Play against a bot" body={`Pick who to play in ${gameTitle}.`}>
      <Annotation flow="B3" step="1, bot picker: house bots plus Live community bots for this game" />
      {bots.length === 0 && <p className="t-body">No community bots are live on this game yet.</p>}
      <ul className={styles.list} aria-label="Bots">
        {bots.map((b) => (
          <li key={b.id}>
            <button type="button" className={`pressable ${styles.option}`} onClick={() => onPick(b)}>
              <span className={styles.optionText}>
                <span className={styles.optionName}>{b.name}</span>
                <span className="t-small t-body-color">
                  {b.blurb}
                  {b.by && ` By ${b.by}.`}
                </span>
              </span>
              <Tag variant="outline">Community</Tag>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
