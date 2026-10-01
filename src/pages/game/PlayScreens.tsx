import { Annotation } from '../../components/ui/Annotation'
import { Banner } from '../../components/ui/Banner'
import { Button } from '../../components/ui/Button'
import { StarRatingInput } from '../../components/ui/StarRating'
import type { Game } from '../../mock/games'
import styles from './PlayScreens.module.css'

// G1 step 6: renders inline in Game Detail's media block, no separate screen.
export function PlayStage({
  game,
  score,
  turns,
  onPlayTurn,
  onEndGame,
  opponent,
}: {
  game: Game
  score: number
  turns: number
  onPlayTurn: () => void
  onEndGame: () => void
  /** B3: the bot being played, shown as "vs. name". */
  opponent?: string
}) {
  return (
    <>
      <div className={styles.stage}>
        <Annotation flow={opponent ? 'B3' : 'G1'} step={opponent ? '2, play against the bot (D2 play-through)' : '6, play game, no account needed'} />
        <img src={game.thumbnail} alt="" />
        <div className={styles.hud}>
          {opponent && (
            <span className={styles.hudItem}>
              <span className="t-label">Opponent</span>
              <span className={styles.score}>vs. {opponent}</span>
            </span>
          )}
          <span className={styles.hudItem}>
            <span className="t-label">Score</span>
            <span className={styles.score}>{score.toLocaleString()}</span>
          </span>
          <span className={styles.hudItem}>
            <span className="t-label">Turn</span>
            <span className={styles.score}>{turns}</span>
          </span>
        </div>
        <div className={styles.controls}>
          <Button onClick={onPlayTurn}>Play a turn</Button>
          <Button variant="secondary" onClick={onEndGame}>
            End game
          </Button>
        </div>
      </div>
      <p className="t-small t-body-color">Mock game: the real game runs here in the product.</p>
    </>
  )
}

/**
 * G1 steps 7 to 9: end-of-game popup, confined to the game frame (leaderboard moved to the
 * sidebar's Leaderboard tab, so it stays visible without covering the score and rating here).
 */
export function EndStage({
  game,
  guest,
  score,
  saved,
  onSave,
  myRating,
  avg,
  onRate,
  onPlayAgain,
  onBackToGame,
}: {
  game: Game
  guest: boolean
  score: number
  saved: boolean
  onSave: () => void
  myRating: number
  avg: { rating: number; count: number }
  onRate: (stars: number) => void
  onPlayAgain: () => void
  onBackToGame: () => void
}) {
  return (
    <div className={styles.endFrame}>
      <img className={styles.endBg} src={game.thumbnail} alt="" />
      <div className={styles.endWash} />
      <div className={`${styles.endCard} dialog`}>
        <Annotation flow="G1" step="7, end-of-game screen" />
        <p className="t-label t-body-color">Game over</p>
        <h1 className="t-page-title">{score.toLocaleString()}</h1>
        <p className="t-body-lg t-body-color">Your score in {game.title}</p>

        {!saved && (
          <div className={styles.saveBox}>
            {guest && (
              <>
                <Annotation flow="G1" step={8} />
                <Banner tone="info" title="Save your score? Sign up, it's free." />
              </>
            )}
            <div className={styles.saveRow}>
              <Button onClick={onSave}>Save score</Button>
            </div>
          </div>
        )}

        <section className={styles.rate} aria-label="Rate this game">
          <Annotation flow="D2" step="4, rating prompt on the end screen" />
          <p className="t-panel-title">{myRating ? 'Thanks for rating' : `Rate ${game.title}`}</p>
          <StarRatingInput value={myRating} onChange={onRate} />
          <span className="t-small t-body-color">
            {avg.rating.toFixed(1)} / 5 from {avg.count} {avg.count === 1 ? 'rating' : 'ratings'}
          </span>
        </section>

        <div className={styles.endActions}>
          <Annotation flow="G1" step="9, No: keeps playing and browsing" />
          <Button variant="secondary" onClick={onPlayAgain}>
            Play again
          </Button>
          <Button variant="text" onClick={onBackToGame}>
            Back to game
          </Button>
        </div>
      </div>
    </div>
  )
}
