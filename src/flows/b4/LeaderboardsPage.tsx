import { Fragment, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Chip, Tag, type TagVariant } from '../../components/ui/Tag'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/Toast'
import { gameById } from '../../mock/games'
import { useMe } from '../../state/me'
import { usePersona } from '../../state/persona'
import { useSocial } from '../../state/social'
import { useBots } from '../b1/botFlow'
import { BotScreensPanel } from '../b1/BotScreensPanel'
import type { MatchResultKind } from '../b3/bots'
import { botBoard, botHistory, playerBoard, playerHistory, resetLeaderboard, sinceReset, visibleIndexes, type Archive, type BotRow, type HistoryRow, type PlayerRow, type Ranked } from './boards'
import styles from './LeaderboardsPage.module.css'

type Tab = 'player' | 'bot' | 'past'
const TABS: { id: Tab; label: string }[] = [
  { id: 'player', label: 'Player board' },
  { id: 'bot', label: 'Bot board' },
  { id: 'past', label: 'Past leaderboards' },
]
const RESULT_TAG: Record<MatchResultKind, { label: string; variant: TagVariant }> = {
  win: { label: 'Win', variant: 'status' },
  loss: { label: 'Loss', variant: 'warning' },
  draw: { label: 'Draw', variant: 'neutral' },
}
const when = (t: number) => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

/**
 * B4 View leaderboards: Player board (default), Bot board, Past leaderboards (empty until B5 resets one), and an
 * entry detail panel. Ranked by wins. The address holds the state (?tab=, ?entry=, ?all=1) so a view can be linked to.
 */
export function LeaderboardsPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { persona } = usePersona()
  const me = useMe()
  const social = useSocial()
  const bots = useBots()
  const toast = useToast()
  const [confirming, setConfirming] = useState(params.get('reset') === '1')
  const game = gameById(id)
  if (!game) return <Navigate to="/library" replace />
  if (persona === 'guest') return <Navigate to={`/game/${id}`} replace />

  const tab = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'player') as Tab
  const entry = params.get('entry')
  const go = (next: Record<string, string | null>) => {
    const p = new URLSearchParams(params)
    for (const [k, v] of Object.entries(next)) v === null ? p.delete(k) : p.set(k, v)
    setParams(p, { replace: true })
  }

  // B5: after a reset the live boards start empty and count only matches since.
  const resetAt = social.resets[id]
  const isReset = resetAt !== undefined
  const live = sinceReset(social.matches, id, resetAt)
  const players = playerBoard(id, live, me, isReset)
  const botRows = botBoard(id, live, me, bots, isReset)
  const rows: Ranked<PlayerRow | BotRow>[] = tab === 'player' ? players : tab === 'bot' ? botRows : []
  const selected = rows.find((r) => r.id === entry)
  const archives = social.archives.filter((a) => a.gameId === id)
  const archive = archives.find((a) => a.id === params.get('archive'))
  // B5 is the game creator's: the button shows for them only.
  const isCreator = game.creatorId === 'nazar'

  return (
    <AppShell
      breadcrumb={[
        { label: 'Discover', onClick: () => navigate('/library') },
        { label: game.title, onClick: () => navigate(`/game/${game.id}`) },
        { label: 'Leaderboards' },
      ]}
      activeCreators="4.8K"
      activeNav="library"
    >
      <div className={styles.page}>
        <Annotation flow="B4" step="1, opens on the Player board" />
        <header className={styles.head}>
          <h1 className="t-page-title">Leaderboards</h1>
          <p className="t-body-lg t-body-color">
            {game.title}. {tab === 'past' ? 'Boards from earlier resets.' : 'Ranked by wins.'}
          </p>
        </header>

        <div className={styles.tabRow}>
          <div className={styles.tabs} role="tablist" aria-label="Leaderboards">
            {TABS.map((t) => (
              <Chip key={t.id} active={tab === t.id} role="tab" aria-selected={tab === t.id} onClick={() => go({ tab: t.id, entry: null, all: null, archive: null, atab: null })}>
                {t.label}
              </Chip>
            ))}
          </div>
          {isCreator && (
            <>
              <Annotation flow="B5" step="1, Reset leaderboard: the game's creator only" />
              <Button
                variant="secondary"
                size="sm"
                disabled={players.length === 0 && botRows.length === 0}
                title={players.length === 0 && botRows.length === 0 ? 'Nothing on either board to reset yet' : undefined}
                onClick={() => setConfirming(true)}
              >
                Reset leaderboard
              </Button>
            </>
          )}
        </div>

        {tab === 'past' ? (
          archive ? (
            <ArchiveView
              archive={archive}
              params={params}
              go={go}
              onBack={() => go({ archive: null, atab: null, entry: null, all: null })}
              onCreator={(cid) => navigate(`/creator/${cid}`)}
            />
          ) : archives.length === 0 ? (
            <div className={styles.empty}>
              <Annotation flow="B4" step="3, Past leaderboards: empty until a leaderboard is reset (B5)" />
              <p className="t-body-lg">No past leaderboards yet. Reset this game's leaderboard to archive one here.</p>
            </div>
          ) : (
            <section className={styles.board} aria-label="Past leaderboards">
              <Annotation flow="B5" step="4, each reset adds a dated entry here" />
              <ul className={styles.list}>
                {archives.map((a) => (
                  <li key={a.id}>
                    <button type="button" className={`pressable ${styles.row} ${styles.archiveRow}`} onClick={() => go({ archive: a.id, atab: 'player' })}>
                      <span className={styles.whoText}>
                        <span className={styles.name}>Reset on {when(a.at)}</span>
                        <span className={`t-small ${styles.muted}`}>
                          {a.player.length} players, {a.bot.length} bots
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        ) : (
          <div className={styles.layout}>
            <BoardTable
              tab={tab}
              rows={rows}
              params={params}
              go={go}
              promptsHidden
              emptyText={
                tab === 'player'
                  ? isReset
                    ? 'This board was just reset. Play a bot to be the first on it.'
                    : 'No players on this board yet.'
                  : isReset
                    ? 'This board was just reset. Bots appear here once someone plays them.'
                    : 'No bots on this board yet. Live bots for this game appear here.'
              }
            />
            {selected && (
              <Detail
                key={selected.id}
                tab={tab}
                row={selected}
                history={tab === 'player' ? playerHistory(selected as PlayerRow, id, live) : botHistory(selected as BotRow, id, live, me)}
                onClose={() => go({ entry: null })}
                onCreator={(cid) => navigate(`/creator/${cid}`)}
              />
            )}
          </div>
        )}

        {/* B5 steps 2 to 5 */}
        <Modal open={confirming} onClose={() => setConfirming(false)} title="Reset leaderboard" body="This clears the current board. Continue?">
          <Annotation flow="B5" step="2 to 3, confirm, or cancel and nothing changes" />
          <Button
            fullWidth
            onClick={() => {
              resetLeaderboard(id, me)
              setConfirming(false)
              go({ tab: 'player', entry: null, all: null, archive: null, atab: null, reset: null })
              toast('success', 'Leaderboard reset. The old boards are in Past leaderboards.')
            }}
          >
            Reset
          </Button>
          <Button variant="text" fullWidth onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </Modal>

        <BotScreensPanel gameId={id} />
      </div>
    </AppShell>
  )
}

/** The ranked table with the B4 display rule (top 3, or your row with two either side). Shared by the live and archived boards. */
function BoardTable({
  tab,
  rows,
  params,
  go,
  emptyText,
  selectedId,
  promptsHidden = false,
}: {
  tab: 'player' | 'bot'
  rows: Ranked<PlayerRow | BotRow>[]
  params: URLSearchParams
  go: (next: Record<string, string | null>) => void
  emptyText: string
  selectedId?: string | null
  /** Live Bot board: prompts stay hidden until the leaderboard is reset. */
  promptsHidden?: boolean
}) {
  const showAll = params.get('all') === '1'
  const meIndex = rows.findIndex((r) => ('you' in r && r.you) || ('mine' in r && r.mine))
  const shown = visibleIndexes(rows.length, meIndex, showAll)
  const chosen = selectedId ?? params.get('entry')
  return (
    <section className={styles.board} aria-label={tab === 'player' ? 'Player board' : 'Bot board'}>
      <Annotation flow="B4" step={tab === 'player' ? '1, Player board: ranked by wins' : '2, Bot board: best bot per creator, prompts hidden'} />
      {rows.length === 0 ? (
        <div className={styles.empty}>
          <p className="t-body-lg">{emptyText}</p>
        </div>
      ) : (
        <>
          <div className={`t-label ${styles.cols}`} aria-hidden>
            <span>Rank</span>
            <span>{tab === 'player' ? 'Player' : 'Bot'}</span>
            <span className={styles.num}>Wins</span>
            <span className={styles.num}>Losses</span>
            <span className={styles.num}>Draws</span>
          </div>
          <ol className={styles.list}>
            {shown.map((i, k) => {
              const r = rows[i]
              const isMe = i === meIndex
              return (
                <Fragment key={r.id}>
                  {k > 0 && i - shown[k - 1] > 1 && (
                    <li className={styles.gap} aria-hidden>
                      ...
                    </li>
                  )}
                  <li>
                    <button
                      type="button"
                      className={`pressable ${styles.row} ${isMe ? styles.you : ''} ${chosen === r.id ? styles.selected : ''}`}
                      aria-pressed={chosen === r.id}
                      onClick={() => go({ entry: r.id })}
                    >
                      <span className={styles.rank}>#{r.rank}</span>
                      <span className={styles.who}>
                        {'avatar' in r && <Avatar src={r.avatar} name={'creator' in r && tab === 'bot' ? r.creator : r.name} size="sm" />}
                        <span className={styles.whoText}>
                          <span className={styles.name}>
                            {r.name}
                            {isMe && <Tag variant="outline">You</Tag>}
                          </span>
                          <span className={`t-small ${styles.muted}`}>{tab === 'bot' ? `by @${(r as BotRow).handle}${promptsHidden ? ' · Prompt hidden' : ''}` : `@${r.handle}`}</span>
                        </span>
                      </span>
                      <span className={styles.num}>{r.w}</span>
                      <span className={styles.num}>{r.l}</span>
                      <span className={styles.num}>{r.d}</span>
                    </button>
                  </li>
                </Fragment>
              )
            })}
          </ol>
          <Annotation flow="B4" step="5, top 3; if you're not in it, your row with two above and two below" />
          <div>
            <Button variant="secondary" size="sm" onClick={() => go({ all: showAll ? null : '1' })}>
              {showAll ? 'Show fewer' : `Show all ${rows.length}`}
            </Button>
          </div>
        </>
      )}
    </section>
  )
}

/** B5 step 4: one archived entry, read-only. Bot prompts are visible here. */
function ArchiveView({
  archive,
  params,
  go,
  onBack,
  onCreator,
}: {
  archive: Archive
  params: URLSearchParams
  go: (next: Record<string, string | null>) => void
  onBack: () => void
  onCreator: (creatorId: string) => void
}) {
  const atab = params.get('atab') === 'bot' ? 'bot' : 'player'
  const rows = atab === 'player' ? archive.player : archive.bot
  const selected = rows.find((r) => r.id === params.get('entry'))
  return (
    <div className={styles.page}>
      <Annotation flow="B5" step="4, archived snapshot of both boards; bot prompts now visible" />
      <div className={styles.tabRow}>
        <Button variant="text" back size="sm" onClick={onBack}>
          Back
        </Button>
        <p className="t-panel-title">Reset on {when(archive.at)}</p>
        <div className={styles.tabs}>
          {(['player', 'bot'] as const).map((t) => (
            <Chip key={t} active={atab === t} onClick={() => go({ atab: t, entry: null, all: null })}>
              {t === 'player' ? 'Player board' : 'Bot board'}
            </Chip>
          ))}
        </div>
      </div>
      <div className={styles.layout}>
        <BoardTable tab={atab} rows={rows} params={params} go={go} emptyText="Nobody was on this board when it was reset." />
        {selected && (
          <Detail
            key={selected.id}
            tab={atab}
            row={selected}
            history={selected.history}
            prompt={'prompt' in selected ? selected.prompt : undefined}
            onClose={() => go({ entry: null })}
            onCreator={onCreator}
          />
        )}
      </div>
    </div>
  )
}

/** B4 step 4: match history for a Player entry; creator, hidden prompt and match history for a Bot entry. */
function Detail({
  tab,
  row,
  history,
  prompt,
  onClose,
  onCreator,
}: {
  tab: Tab
  row: Ranked<PlayerRow | BotRow>
  history: HistoryRow[]
  /** An archived bot's prompt, shown once its leaderboard has been reset. */
  prompt?: string
  onClose: () => void
  onCreator: (creatorId: string) => void
}) {
  const bot = tab === 'bot' ? (row as Ranked<BotRow>) : null
  return (
    <aside className={styles.panel} aria-label="Entry detail">
      <Annotation flow="B4" step={bot ? '4, Bot entry: creator and match history' : '4, Player entry: match history'} />
      <div className={styles.panelHead}>
        <div>
          <h2 className="t-section">{row.name}</h2>
          <p className={`t-body ${styles.muted}`}>
            Rank #{row.rank}. {row.w} wins, {row.l} losses, {row.d} draws.
          </p>
        </div>
        <Button variant="text" size="sm" onClick={onClose}>
          Close
        </Button>
      </div>

      {bot ? (
        <div className={styles.whoText}>
          <p className="t-label">Creator</p>
          <span className={styles.who}>
            <Avatar src={bot.avatar} name={bot.creator} size="sm" />
            {bot.mine ? (
              <span className="t-body">{bot.creator} (you)</span>
            ) : (
              <button type="button" className={styles.link} onClick={() => onCreator(bot.creatorId)}>
                {bot.creator} (@{bot.handle})
              </button>
            )}
          </span>
          <p className="t-label">Prompt</p>
          <p className="t-body">{prompt ?? 'Hidden until the leaderboard resets.'}</p>
        </div>
      ) : (
        <p className={`t-body ${styles.muted}`}>@{(row as PlayerRow).handle}</p>
      )}

      <div>
        <p className="t-label">Match history</p>
        {history.length === 0 ? (
          <p className="t-body">No matches yet. Play a bot to start one.</p>
        ) : (
          <ul className={styles.history}>
            {history.slice(0, 10).map((h, i) => (
              <li key={i} className={styles.hrow}>
                <span className="t-body">
                  vs. {h.vs}
                  <span className={`t-small ${styles.muted}`}> · {when(h.at)}</span>
                </span>
                <Tag variant={RESULT_TAG[h.result].variant}>{RESULT_TAG[h.result].label}</Tag>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  )
}
