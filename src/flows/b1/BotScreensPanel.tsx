import { useNavigate } from 'react-router-dom'
import { TestButton, TestPanel } from '../../components/ui/TestAid'
import { usePersona } from '../../state/persona'
import { useMe } from '../../state/me'
import { boardGame, clearBoardState, firstMockBot, seedArchivedBoard, seedMatches } from '../b4/boards'
import { ADMIN_RETURN_REASON, BOT_BLOCK_REASON, FAILS, FULL_PROMPT, ensureTestBot, type BotStatus, type FailKey } from './botFlow'
import styles from './BotBuilderPage.module.css'

/**
 * TEST jump links for the Bot module (B1 to B3). Every link is one click, always enabled, and sets up the state it
 * needs (a bot in that status, or the match result) and goes straight to that screen. Nothing to arm first, and the
 * same link works again on the second click. The interactive click-through is still the real demo path.
 */
export function BotScreensPanel({ gameId = 'tic-tac-toe' }: { gameId?: string }) {
  const navigate = useNavigate()
  const { persona } = usePersona()
  const me = useMe()
  if (persona === 'guest') return null

  const make = (key: string, status: BotStatus, reason?: string) => ensureTestBot(key, { gameId, status, prompt: FULL_PROMPT, reason })
  /** The B1 chat as it looks with a bot in this state. */
  const chat = (key: string, status: BotStatus, reason?: string) => navigate(`/game/${gameId}/bot/${make(key, status, reason)}?chat=1`)
  const returned = (k: FailKey) => chat(`returned-${k}`, 'returned', FAILS[k].reason)
  /** B2: the screen a tap on that status opens. */
  const detail = (key: string, status: BotStatus, reason?: string) => {
    const id = make(key, status, reason)
    navigate(status === 'returned' || status === 'blocked' ? `/game/${gameId}/bot/${id}` : `/bots/${id}`)
  }
  const creator = persona === 'creator'

  /** B4: seed exactly the state the screen needs, then go. Bot screens use a game that has community bots. */
  const board = (game: string, query: string) => navigate(`/game/${game}/leaderboards?${query}`)
  const playerBoard = (rec: { w: number; l: number; d: number }, query = 'tab=player') => {
    seedMatches(gameId, rec)
    board(gameId, query)
  }
  const botGame = boardGame(gameId)
  /** B5: the creator's own game with community bots on it (Century). Seeds a played-in board, resets it, and goes. */
  const RESET_GAME = 'century'
  const archived = (query: string) => {
    ensureTestBot('live', { gameId: RESET_GAME, status: 'live', prompt: FULL_PROMPT })
    seedArchivedBoard(RESET_GAME, me)
    board(RESET_GAME, query)
  }
  const withOwnBot = (query: string) => {
    ensureTestBot('live', { gameId: botGame, status: 'live', prompt: FULL_PROMPT })
    board(botGame, query)
  }

  return (
    <>
      {creator && (
        <TestPanel label="Jump to a B1 screen">
          <div className={styles.exampleRow}>
            <TestButton onClick={() => navigate(`/game/${gameId}/bot?jump=missing`)}>Chat: missing a topic (B1a)</TestButton>
            <TestButton onClick={() => navigate(`/game/${gameId}/bot?jump=covered`)}>Chat: all topics covered</TestButton>
            {(Object.keys(FAILS) as FailKey[]).map((k) => (
              <TestButton key={k} onClick={() => returned(k)}>
                Result: returned, {FAILS[k].label.toLowerCase()}
              </TestButton>
            ))}
            <TestButton onClick={() => chat('returned-admin', 'returned', ADMIN_RETURN_REASON)}>Result: returned by admin</TestButton>
            <TestButton onClick={() => chat('blocked', 'blocked', BOT_BLOCK_REASON)}>Result: blocked</TestButton>
            <TestButton onClick={() => chat('pending', 'pending')}>Result: submitted, waiting for admin</TestButton>
            <TestButton onClick={() => chat('live', 'live')}>Result: live</TestButton>
          </div>
        </TestPanel>
      )}
      {creator && (
        <TestPanel label="Jump to a B2 bot view">
          <div className={styles.exampleRow}>
            <TestButton onClick={() => detail('checking', 'checking')}>Detail: Checking</TestButton>
            <TestButton onClick={() => detail('pending', 'pending')}>Detail: Waiting for admin</TestButton>
            <TestButton onClick={() => detail('live', 'live')}>Detail: Live</TestButton>
            <TestButton onClick={() => detail('returned-similar', 'returned', FAILS.similar.reason)}>Detail: Returned</TestButton>
            <TestButton onClick={() => detail('blocked', 'blocked', BOT_BLOCK_REASON)}>Detail: Blocked</TestButton>
          </div>
        </TestPanel>
      )}
      <TestPanel label="Jump to a B3 result">
        <div className={styles.exampleRow}>
          {(['win', 'loss', 'draw'] as const).map((r) => (
            <TestButton key={r} onClick={() => navigate(`/game/${boardGame(gameId)}?bot=${firstMockBot(gameId)}&result=${r}`)}>
              Result: {r.charAt(0).toUpperCase() + r.slice(1)}
            </TestButton>
          ))}
        </div>
      </TestPanel>
      <TestPanel label="Jump to a B4 board">
        <div className={styles.exampleRow}>
          <TestButton onClick={() => playerBoard({ w: 22, l: 8, d: 4 })}>Board: Player (populated)</TestButton>
          <TestButton onClick={() => withOwnBot('tab=bot')}>Board: Bot (populated)</TestButton>
          <TestButton onClick={() => board(gameId, 'tab=past')}>Board: Past leaderboards (empty state)</TestButton>
          <TestButton onClick={() => board(gameId, `tab=player&entry=p-alex`)}>Entry detail: Player</TestButton>
          <TestButton onClick={() => withOwnBot(`tab=bot&entry=${firstMockBot(gameId)}`)}>Entry detail: Bot</TestButton>
          <TestButton onClick={() => playerBoard({ w: 60, l: 12, d: 6 })}>Rank display: top 3</TestButton>
          <TestButton onClick={() => playerBoard({ w: 15, l: 5, d: 2 })}>Rank display: your rank ± 2</TestButton>
        </div>
      </TestPanel>
      <TestPanel label="Jump to a B5 screen">
        <div className={styles.exampleRow}>
          <TestButton onClick={() => {
              clearBoardState(RESET_GAME)
              board(RESET_GAME, 'tab=player&reset=1')
            }}>Reset: confirm modal open</TestButton>
          <TestButton onClick={() => archived('tab=player')}>Board: freshly reset (empty Player + Bot)</TestButton>
          <TestButton onClick={() => archived('tab=past')}>Past leaderboards: one archived entry</TestButton>
        </div>
      </TestPanel>
    </>
  )
}
