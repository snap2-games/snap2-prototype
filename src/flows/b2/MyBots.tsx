import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Button } from '../../components/ui/Button'
import { Tag, type TagVariant } from '../../components/ui/Tag'
import { TestButton, TestPanel } from '../../components/ui/TestAid'
import { useToast } from '../../components/ui/Toast'
import { BotScreensPanel } from '../b1/BotScreensPanel'
import { gameById } from '../../mock/games'
import { usePersona } from '../../state/persona'
import { useSocial } from '../../state/social'
import { ADMIN_RETURN_REASON, BOT_BLOCK_REASON, BOT_CHECK_COST, patchBot, seedBots, statusLabel, useBots, type Bot, type BotStatus } from '../b1/botFlow'
import styles from './MyBots.module.css'

const chipVariant: Record<BotStatus, TagVariant> = {
  checking: 'neutral',
  pending: 'outline',
  live: 'status',
  returned: 'warning',
  blocked: 'mustfix',
}

export const StatusChip = ({ status }: { status: BotStatus }) => <Tag variant={chipVariant[status]}>{statusLabel[status]}</Tag>

const when = (t: number) => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

/**
 * B2 Bot review status, step 1: every bot the signed-in user has built, across all games (newest first).
 * A row is the auto-label ("Bot 1"), the game, a status chip and when it was submitted.
 */
export function MyBotsPage() {
  const navigate = useNavigate()
  const { persona } = usePersona()
  const bots = useBots()
  if (persona !== 'creator') return <Navigate to="/library" replace />

  // Step 2: Returned or Blocked reopen the B1c screen; everything else opens the simple detail.
  const open = (b: Bot) => navigate(b.status === 'returned' || b.status === 'blocked' ? `/game/${b.gameId}/bot/${b.id}` : `/bots/${b.id}`)

  return (
    <AppShell breadcrumb={[{ label: 'My Bots' }]} activeCreators="4.8K" activeNav="myBots">
      <div className={styles.page}>
        <Annotation flow="B2" step="1, My Bots: every bot, with a status chip" />
        <header className={styles.head}>
          <h1 className="t-page-title">My Bots</h1>
          <p className="t-body-lg t-body-color">Bots you built, across all games, and where each one is in review.</p>
        </header>

        {bots.length === 0 ? (
          <div className={styles.empty}>
            <p className="t-body-lg">You haven't built a bot yet. Open a game and choose Build a bot.</p>
            <Button variant="secondary" size="sm" onClick={() => navigate('/library')}>
              Browse Discover
            </Button>
          </div>
        ) : (
          <ul className={styles.list} aria-label="Your bots">
            {bots.map((b) => (
              <li key={b.id}>
                <button type="button" className={`pressable ${styles.row}`} onClick={() => open(b)}>
                  <span className={styles.rowText}>
                    <span className={styles.name}>{b.name}</span>
                    <span className={`t-small ${styles.muted}`}>
                      {gameById(b.gameId)?.title ?? 'Unknown game'} · Submitted {when(b.submittedAt)}
                    </span>
                  </span>
                  <StatusChip status={b.status} />
                </button>
              </li>
            ))}
          </ul>
        )}

        <TestPanel label="My Bots">
          <TestButton onClick={seedBots}>Add sample bots (all states)</TestButton>
        </TestPanel>
        <BotScreensPanel />
      </div>
    </AppShell>
  )
}

const DETAIL_NOTE: Partial<Record<BotStatus, string>> = {
  checking: 'The automatic checks are running.',
  pending: 'It passed the automatic checks. An admin is reviewing it.',
  live: 'Your prompt stays hidden until the leaderboard resets.',
}

/** B2 step 2 (Checking, Waiting for admin, Live): name, game, status, when submitted. Never the prompt. */
export function BotDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { persona, credits, setCredits } = usePersona()
  const bot = useBots().find((b) => b.id === id)
  const social = useSocial()
  if (persona !== 'creator') return <Navigate to="/library" replace />
  if (!bot) return <Navigate to="/bots" replace />
  const game = gameById(bot.gameId)
  const reset = social.resets[bot.gameId] !== undefined

  return (
    <AppShell
      breadcrumb={[{ label: 'My Bots', onClick: () => navigate('/bots') }, { label: bot.name }]}
      activeCreators="4.8K"
      activeNav="myBots"
    >
      <div className={styles.page}>
        <Annotation flow="B2" step="2, bot detail (Checking, Waiting for admin, Live)" />
        <header className={styles.head}>
          <h1 className="t-page-title">{bot.name}</h1>
        </header>
        <section className={styles.detail} aria-label="Bot detail">
          <dl className={styles.facts}>
            <dt>Game</dt>
            <dd>
              <button type="button" className={styles.link} onClick={() => navigate(`/game/${bot.gameId}`)}>
                {game?.title ?? 'Unknown game'}
              </button>
            </dd>
            <dt>Status</dt>
            <dd>
              <StatusChip status={bot.status} />
            </dd>
            <dt>Submitted</dt>
            <dd>{when(bot.submittedAt)}</dd>
          </dl>
          {DETAIL_NOTE[bot.status] && !reset && <p className={`t-body ${styles.muted}`}>{DETAIL_NOTE[bot.status]}</p>}
          {/* B5: once this game's leaderboard has been reset, prompts are public (as in Past leaderboards). */}
          {reset && (
            <>
              <dl className={styles.facts}>
                <dt>Prompt</dt>
                <dd>{bot.prompt}</dd>
              </dl>
              <p className={`t-small ${styles.muted}`}>This game's leaderboard has been reset, so your prompt is public now.</p>
            </>
          )}
          <div>
            <Button variant="secondary" size="sm" onClick={() => navigate('/bots')}>
              Back to My Bots
            </Button>
          </div>
        </section>

        {/* Contextual: only the moves this status can make, nothing greyed out. */}
        {(bot.status === 'checking' || bot.status === 'pending') && (
          <TestPanel label="Move this bot on">
            <div className={styles.row_}>
              {bot.status === 'checking' && <TestButton onClick={() => patchBot(bot.id, { status: 'pending' })}>Checks pass</TestButton>}
              {bot.status === 'pending' && (
                <>
                  <TestButton
                    onClick={() => {
                      patchBot(bot.id, { status: 'live' })
                      toast('success', 'Your bot is live on the Bot board')
                    }}
                  >
                    Admin approves
                  </TestButton>
                  <TestButton
                    onClick={() => {
                      patchBot(bot.id, { status: 'returned', reason: ADMIN_RETURN_REASON })
                      setCredits(credits + BOT_CHECK_COST)
                    }}
                  >
                    Admin returns
                  </TestButton>
                  <TestButton onClick={() => patchBot(bot.id, { status: 'blocked', reason: BOT_BLOCK_REASON })}>Admin blocks (security)</TestButton>
                </>
              )}
            </div>
          </TestPanel>
        )}
        <BotScreensPanel gameId={bot.gameId} />
      </div>
    </AppShell>
  )
}
