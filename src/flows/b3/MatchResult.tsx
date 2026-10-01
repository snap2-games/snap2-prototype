import { Annotation } from '../../components/ui/Annotation'
import { Button } from '../../components/ui/Button'
import type { Game } from '../../mock/games'
import styles from '../../pages/game/PlayScreens.module.css'
import type { MatchResultKind } from './bots'

const HEADLINE: Record<MatchResultKind, string> = { win: 'You won', loss: 'You lost', draw: "It's a draw" }

/**
 * B3 step 3 and 4: the match result inside the game frame (same frame as D2's end screen), and Report,
 * which is always offered. The draw note is just the label: no scoring or standings until B4.
 */
export function MatchResult({
  game,
  botName,
  result,
  onPlayAgain,
  onChooseAnother,
  onReport,
  onViewLeaderboard,
  onBackToGame,
}: {
  game: Game
  botName: string
  result: MatchResultKind
  onPlayAgain: () => void
  onChooseAnother: () => void
  onReport: () => void
  onViewLeaderboard: () => void
  onBackToGame: () => void
}) {
  return (
    <div className={styles.endFrame}>
      <img className={styles.endBg} src={game.thumbnail} alt="" />
      <div className={styles.endWash} />
      <div className={`${styles.endCard} dialog`}>
        <Annotation flow="B3" step="3, match result" />
        <p className="t-label t-body-color">Match over</p>
        <h1 className="t-page-title">{HEADLINE[result]}</h1>
        <p className="t-body-lg t-body-color">
          You vs. {botName} in {game.title}
        </p>
        {result === 'draw' && (
          <p className="t-body" role="note">
            A stalemate penalty applies on draws.
          </p>
        )}
        <div className={styles.endActions}>
          <Button onClick={onPlayAgain}>Play again</Button>
          <Button variant="secondary" onClick={onChooseAnother}>
            Choose another bot
          </Button>
          <Annotation flow="B3b" step="1, Report is always offered on the result" />
          <Button variant="text" onClick={onReport}>
            Report {botName}
          </Button>
          <Annotation flow="B4" step="entry, View leaderboard from the match result" />
          <Button variant="text" onClick={onViewLeaderboard}>
            View leaderboard
          </Button>
          <Button variant="text" onClick={onBackToGame}>
            Back to game
          </Button>
        </div>
      </div>
    </div>
  )
}
