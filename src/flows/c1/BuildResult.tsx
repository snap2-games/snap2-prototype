import { Button } from '../../components/ui/Button'
import { Tag } from '../../components/ui/Tag'
import styles from './BuildResult.module.css'

/** C1 step 12: result card in the chat with "Play now". Proposed: not in Figma. */
export function ResultCard({
  title,
  version,
  playing,
  onPlay,
}: {
  title: string
  version: number
  playing: boolean
  onPlay: () => void
}) {
  return (
    <article className={styles.result}>
      <div className={styles.thumb} aria-hidden>
        <span className={styles.thumbMark}>▶</span>
      </div>
      <div className={styles.resultText}>
        <span className={styles.resultTitle}>
          {title}
        </span>
        <span className={styles.tags}>
          <Tag variant="outline">Draft v{version}</Tag>
          <Tag variant="status">6/6 tests passing</Tag>
        </span>
      </div>
      <Button size="sm" onClick={onPlay} disabled={playing}>
        {playing ? 'Playing' : 'Play now'}
      </Button>
    </article>
  )
}
