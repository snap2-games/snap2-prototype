import styles from './Leaderboard.module.css'

export type LeaderboardRow = { name: string; score: number; you?: boolean }

/** End-of-game leaderboard (proposed: not in Figma). "You" row is highlighted. */
export function Leaderboard({ rows }: { rows: LeaderboardRow[] }) {
  const sorted = [...rows].sort((a, b) => b.score - a.score)
  return (
    <ol className={styles.list}>
      {sorted.map((r, i) => (
        <li key={r.name + r.score} className={`${styles.row} ${r.you ? styles.you : ''}`}>
          <span className={`t-label ${styles.rank}`}>{i + 1}</span>
          <span className={styles.name}>{r.you ? `${r.name} (you)` : r.name}</span>
          <span className="t-label">{r.score.toLocaleString()}</span>
        </li>
      ))}
    </ol>
  )
}
