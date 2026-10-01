import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Avatar } from '../../components/ui/Avatar'
import { Button, IconButton } from '../../components/ui/Button'
import { CreatorCard, PromptStepCard } from '../../components/ui/Card'
import { CommentItem } from '../../components/ui/CommentItem'
import { Icon } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { StarRatingInput } from '../../components/ui/StarRating'
import { Chip, Tag } from '../../components/ui/Tag'
import { useToast } from '../../components/ui/Toast'
import { gameComments, type Comment } from '../../mock/community'
import { gameById } from '../../mock/games'
import { useGame, useLibraryGames } from '../../state/published'
import { itemById } from '../../mock/library'
import { userById } from '../../mock/users'
import { useCompletePending, useGate } from '../../state/pendingAction'
import { usePersona } from '../../state/persona'
import { createRemix } from '../../flows/c6/remix'
import { CONTENT_REASONS, GAME_REASONS, ReasonModal } from '../../components/ui/ReasonModal'
import { averageWith, updateSocial, useSocial } from '../../state/social'
import { EndStage, PlayStage } from './PlayScreens'
import { BotScreensPanel } from '../../flows/b1/BotScreensPanel'
import { BOT_REASONS, useOpponents, type MatchResultKind, type Opponent } from '../../flows/b3/bots'
import { BotPicker } from '../../flows/b3/BotPicker'
import { MatchResult } from '../../flows/b3/MatchResult'
import { botBoard, playerBoard, sinceReset } from '../../flows/b4/boards'
import { useBots } from '../../flows/b1/botFlow'
import { useMe } from '../../state/me'
import styles from './GameDetailPage.module.css'

/**
 * Game Detail (1:2805). G1 steps 4 to 9 for guests, D2 for signed-in users.
 * No price UI (rule 4). Guests see only the first lines of the first prompt (rule 6).
 */
export function GameDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { persona, profile, projects, addProject } = usePersona()
  const { act } = useGate()
  // D1: includes games that went live and public in this session.
  const game = useGame(id)
  const games = useLibraryGames()
  const guest = persona === 'guest'

  const social = useSocial()
  const [myRating, setMyRating] = useState(() => social.ratings[id] ?? 0)
  /** D2c / D2f: flag a comment or report the game (pick a reason). */
  // TEST jump links: ?modal=flag-comment|report|journey opens that popup; ?shot=commented posts a comment.
  const jumpQs = useSearchParams()[0]
  const [flagging, setFlagging] = useState<'comment' | 'game' | null>(jumpQs.get('modal') === 'flag-comment' ? 'comment' : jumpQs.get('modal') === 'report' ? 'game' : null)
  const [draft, setDraft] = useState('')
  const [added, setAdded] = useState<Comment[]>([])
  const [voted, setVoted] = useState<Set<string>>(new Set())
  const [sort, setSort] = useState<'top' | 'new'>('top')
  const [journeyOpen, setJourneyOpen] = useState(jumpQs.get('modal') === 'journey')
  const composerRef = useRef<HTMLDivElement>(null)

  // Launching the game swaps the media block in place; "How it was built" and Discussion
  // stay mounted below the whole time, no navigation to a separate screen.
  // TEST jump (?bot=&result=): open straight on a B3 match result.
  const [qs] = useSearchParams()
  const opponents = useOpponents(id)
  const jumpResult = (['win', 'loss', 'draw'] as const).find((r) => r === qs.get('result')) ?? null
  const jumpBot = jumpResult ? (opponents.find((o) => o.id === qs.get('bot')) ?? opponents.find((o) => o.kind === 'community') ?? null) : null
  // TEST jump (?view=play|end&score=): open straight on the playing or end-of-game screen.
  const jumpView = qs.get('view') === 'play' || qs.get('view') === 'end' ? (qs.get('view') as 'play' | 'end') : null
  const [view, setView] = useState<'detail' | 'play' | 'end' | 'match'>(jumpResult ? 'match' : (jumpView ?? 'detail'))
  // B3: the bot being played, the picker, the last result, and reporting the bot (B3b).
  const [opponent, setOpponent] = useState<Opponent | null>(jumpBot)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [matchResult, setMatchResult] = useState<MatchResultKind>(jumpResult ?? 'win')
  const [reportingBot, setReportingBot] = useState(false)
  /** The click-through cycles win, loss, draw so a demo sees all three; the TEST links jump to one directly. */
  const cycle = useRef(0)
  const [score, setScore] = useState(Number(qs.get('score')) || 0)
  const [turns, setTurns] = useState(jumpView === 'play' ? 4 : 0)
  const [saved, setSaved] = useState(false)
  // Creator/Leaderboard tab on the right panel; ending a game switches it to Leaderboard.
  const [sideTab, setSideTab] = useState<'creator' | 'leaderboard'>(jumpView === 'end' ? 'leaderboard' : 'creator')
  // B4 preview in the sidebar: which board it shows.
  const [boardTab, setBoardTab] = useState<'player' | 'bot'>('player')
  const me = useMe()
  const myBots = useBots()

  const playTurn = () => {
    setScore((s) => s + 20 + Math.floor(Math.random() * 100))
    setTurns((t) => t + 1)
  }
  const endGame = () => {
    if (opponent) return endMatch()
    setView('end')
    setSideTab('leaderboard')
  }
  // B3 step 3: result stored for the Bot board (B4); nothing shows it yet.
  const endMatch = () => {
    const order: MatchResultKind[] = ['win', 'loss', 'draw']
    const result = order[cycle.current++ % 3]
    setMatchResult(result)
    updateSocial((s) => ({ matches: [...s.matches, { gameId: id, botId: opponent!.id, botName: opponent!.name, result, at: Date.now() }] }))
    setView('match')
  }
  // B3 step 2: pick a bot, then play (the D2 scripted play-through).
  const playBot = (bot: Opponent) => {
    setOpponent(bot)
    setPickerOpen(false)
    setScore(0)
    setTurns(0)
    setView('play')
  }
  const playSolo = () => {
    setOpponent(null)
    setView('play')
  }
  const playAgain = () => {
    setScore(0)
    setTurns(0)
    setSaved(false)
    setView('play')
  }

  const comments = useMemo(() => {
    const base = game?.id === 'century' ? gameComments : gameComments.slice(1)
    const list = [...added, ...base]
    return sort === 'top' ? [...list].sort((a, b) => b.upvotes - a.upvotes) : list
  }, [added, sort, game?.id])

  const G1 = (step: string | number): [string, string | number] => ['G1', step]

  /* ---------- Gated actions (guest: gate modal, Starter: upgrade where Creator-only) ---------- */
  // D2 steps 5 to 7: select stars, save the rating and update the average, "Thanks for rating".
  // fromEnd tags the annotation step and the pending payload when rated from the end screen.
  const rate = (stars: number, fromEnd = false) =>
    act('rate', {
      payload: fromEnd ? { stars, view: 'end', score } : { stars },
      step: fromEnd ? ['D2', '5, selects stars'] : G1('9, rate'),
      run: () => {
        setMyRating(stars)
        updateSocial((s) => ({ ratings: { ...s.ratings, [id]: stars } }))
        toast('success', 'Thanks for rating')
      },
    })

  // G1 step 9: save score from the end screen. s lets pending-action restore use the
  // score carried in the payload instead of the (stale, pre-sign-up) score state.
  const save = (s = score) =>
    act('save score', {
      payload: { score: s, view: 'end' },
      step: ['G1', '9, save score'],
      run: () => {
        setSaved(true)
        toast('success', 'Score saved')
      },
    })

  // D2e: save as template (no screen), then "Saved to your templates".
  const saveTemplate = () =>
    act('template', {
      run: () => {
        updateSocial((s) => ({ templates: s.templates.includes(id) ? s.templates : [...s.templates, id] }))
        toast('success', 'Saved to your templates')
      },
    })

  const postComment = (text = draft) => {
    if (!text.trim()) return
    act('comment', {
      payload: { text },
      step: G1('9, comment'),
      run: () => {
        setAdded((list) => [
          {
            id: `me-${Date.now()}`,
            authorId: 'me',
            authorName: profile?.displayName ?? 'You',
            time: 'Just now',
            text: text.trim(),
            upvotes: 0,
          },
          ...list,
        ])
        setDraft('')
        setSort('new')
        toast('success', 'Comment is live for everyone')
      },
    })
  }

  const reply = (c: Comment) =>
    act('comment', {
      step: G1('9, comment'),
      run: () => {
        setDraft(`@${c.authorName ?? userById(c.authorId).handle} `)
        composerRef.current?.querySelector('textarea')?.focus()
      },
    })

  const vote = (c: Comment) =>
    act('vote', {
      payload: { commentId: c.id },
      step: G1('9, vote'),
      run: () =>
        setVoted((s) => {
          const next = new Set(s)
          if (next.has(c.id)) next.delete(c.id)
          else next.add(c.id)
          return next
        }),
    })

  const openJourney = () => act('full prompt', { step: G1('9, full prompt'), run: () => setJourneyOpen(true) })

  const remix = () =>
    act('remix', {
      step: G1('9, remix'),
      // C6 steps 2 to 4: the Creator plan passes the project limit (no number set yet), then a new
      // project linked to this game opens with its canon loaded.
      run: () => {
        const made = createRemix(game!)
        addProject({ id: made.id, name: made.name, version: 0, remixOf: game!.id })
        navigate(`/project/${made.id}`)
      },
    })

  // B1: signed-in only. A Starter goes to M1 (Creator selected) and comes back here to finish it.
  const buildBot = () => act('build a bot', { step: ['B1', 'entry, Build a bot'], run: () => navigate(`/game/${game!.id}/bot`) })

  const commentedOnce = useRef(false)
  useEffect(() => {
    if (jumpQs.get('shot') === 'commented' && !commentedOnce.current) {
      commentedOnce.current = true
      postComment('Love the sudden-death rules. The pacing feels great.')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Back from sign-up (A1 step 6): finish the saved action.
  useCompletePending((p) => {
    const data = (p.payload ?? {}) as {
      stars?: number
      text?: string
      commentId?: string
      score?: number
      view?: 'end'
    }
    // Rated or saved a score from the end screen: reopen it with that score before finishing.
    if (data.view === 'end') {
      setView('end')
      setSideTab('leaderboard')
    }
    if (p.action === 'rate' && data.stars) rate(data.stars, data.view === 'end')
    if (p.action === 'save score' && data.score != null) {
      setScore(data.score)
      save(data.score)
    }
    if (p.action === 'comment' && data.text) postComment(data.text)
    if (p.action === 'vote' && data.commentId) setVoted(new Set([data.commentId]))
    if (p.action === 'full prompt') setJourneyOpen(true)
    if (p.action === 'remix') remix()
    if (p.action === 'build a bot') buildBot()
    if (p.action === 'leaderboards') openFullBoard()
    if (p.action === 'template') saveTemplate()
  })

  if (!game) return null
  // Your rank with three rows either side (the window slides to keep seven rows near the ends). A guest, or a tester
  // with no Live bot on the Bot board, has no row of their own: the top seven show instead.
  const resetAt = social.resets[id]
  const liveMatches = sinceReset(social.matches, id, resetAt)
  const board = boardTab === 'player' ? playerBoard(id, liveMatches, guest ? null : me, resetAt !== undefined) : botBoard(id, liveMatches, guest ? null : me, myBots, resetAt !== undefined)
  const mineAt = board.findIndex((r) => ('you' in r && r.you) || ('mine' in r && r.mine))
  const windowStart = mineAt < 0 ? 0 : Math.max(0, Math.min(mineAt - 3, board.length - 7))
  const preview = board.slice(windowStart, windowStart + 7)
  const openFullBoard = () => navigate(`/game/${id}/leaderboards?tab=${boardTab}`)
  const creator = userById(game.creatorId)
  // D2 step 6: the average includes this user's rating.
  const avg = averageWith(game.rating, game.ratingCount, myRating || undefined)

  const shownPrompts = guest ? game.prompts.slice(0, 1) : game.prompts.slice(0, 3)
  const skills = game.builtWith.map(itemById).filter((i) => i?.kind === 'skill')
  const knowledge = game.builtWith.map(itemById).filter((i) => i?.kind === 'knowledge')
  const others = games.filter((g) => g.creatorId === game.creatorId && g.id !== game.id).slice(0, 2)
  const from = game.remixedFrom ? gameById(game.remixedFrom) : undefined
  const into = (game.remixedInto ?? []).map(gameById).filter(Boolean)
  // C6 END: your own remixes of this game (drafts, only you see them) join its lineage.
  const mine = guest ? [] : projects.filter((p) => p.remixOf === game.id)
  const myHandle = userById('nazar').handle
  const branches = into.length + mine.length

  return (
    <AppShell
      breadcrumb={[
        { label: 'Discover', onClick: () => navigate('/library') },
        { label: game.genre, onClick: () => navigate('/library') },
        { label: game.title },
      ]}
      activeCreators="4.8K"
      activeNav="library"
    >
      <div className={styles.page}>
        <Annotation flow="G1" step="4, Game Detail" />
        <header className={styles.header}>
          <div className={styles.titleRow}>
            <h1 className="t-page-title">{game.title}</h1>
            <div className={styles.headerActions}>
              <Button variant="outline" onClick={remix}>
                Remix
              </Button>
              {!guest && (
                <Button variant="outline" onClick={buildBot}>
                  Build a bot
                </Button>
              )}
            </div>
          </div>
          <div className={styles.meta}>
            <button type="button" className={styles.by} onClick={() => navigate(`/creator/${game.creatorId}`)}>
              <Avatar src={creator.avatar} name={creator.name} size="sm" />
              by @{creator.handle}
            </button>
            <span className={styles.sep} aria-hidden />
            <Tag variant="outline">{game.genre}</Tag>
            <Tag variant="outline">{game.mode}</Tag>
          </div>
        </header>

        <div className={styles.columns}>
          <div className={styles.main}>
            {/* Launching the game swaps this block in place; the rest of the page (below)
                stays mounted throughout, so build info and Discussion are never lost. */}
            <section className={styles.mediaBlock}>
              {view === 'detail' && (
                <>
                  <div className={styles.media}>
                    <img src={game.thumbnail} alt="" />
                    <div className={styles.launchRow}>
                      <Button onClick={playSolo}>Play</Button>
                      {!guest && (
                        <Button variant="secondary" onClick={() => setPickerOpen(true)}>
                          Play against a bot
                        </Button>
                      )}
                    </div>
                  </div>
                </>
              )}

              {view === 'play' && (
                <PlayStage game={game} score={score} turns={turns} onPlayTurn={playTurn} onEndGame={endGame} opponent={opponent?.name} />
              )}

              {view === 'match' && opponent && (
                <MatchResult
                  game={game}
                  botName={opponent.name}
                  result={matchResult}
                  onPlayAgain={() => playBot(opponent)}
                  onChooseAnother={() => setPickerOpen(true)}
                  onReport={() => setReportingBot(true)}
                  onViewLeaderboard={() => navigate(`/game/${game.id}/leaderboards`)}
                  onBackToGame={() => setView('detail')}
                />
              )}

              {view === 'end' && (
                <EndStage
                  game={game}
                  guest={guest}
                  score={score}
                  saved={saved}
                  onSave={() => save()}
                  myRating={myRating}
                  avg={avg}
                  onRate={(stars) => rate(stars, true)}
                  onPlayAgain={playAgain}
                  onBackToGame={() => setView('detail')}
                />
              )}
            </section>

            {/* Stats and the icon-only actions sit directly on the page, no box (plain meta row rule). */}
            <div className={styles.metaRow}>
              {view === 'detail' ? (
                <div className={styles.stats}>
                  <span className="t-label">▲ {game.plays} plays</span>
                  <span className={styles.stat}>
                    <span className="t-label">★ {game.rating} stars</span>
                    <span className="t-small t-body-color">({game.ratingCount} ratings)</span>
                  </span>
                  <span className="t-label">{game.comments + added.length} comments</span>
                  <span className="t-label">⎇ {game.remixes} remixes</span>
                  {game.approved && <Tag variant="approved">Snap Approved</Tag>}
                </div>
              ) : (
                <span />
              )}
              <div className={styles.iconRow}>
                <IconButton
                  icon="heart"
                  label={social.templates.includes(game.id) ? 'Saved as template' : 'Save as template'}
                  title={social.templates.includes(game.id) ? 'Saved as template' : 'Save as template'}
                  onClick={saveTemplate}
                  disabled={social.templates.includes(game.id)}
                />
                <IconButton icon="flag" label="Report" title="Report" onClick={() => act('report', { run: () => setFlagging('game') })} />
              </div>
            </div>

            {/* How it was built */}
            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <h2 className="t-section">How it was built</h2>
                <span className="t-label t-body-color">Model: SNAP v2.1</span>
              </div>
              {guest && <Annotation flow="G1" step="5, prompt preview, first lines only" />}
              <div className={styles.prompts}>
                {shownPrompts.map((p, i) => (
                  <PromptStepCard key={i} step={i + 1} date={p.date} text={p.text} clamped={guest} />
                ))}
              </div>
              <div>
                <button type="button" className={`t-label ${styles.textLink}`} onClick={openJourney}>
                  ▶ View full build journey ({game.prompts.length} prompts)
                </button>
              </div>
            </section>

            {/* Discussion */}
            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <h2 className="t-section">Discussion</h2>
                <span className="t-label t-body-color">{game.comments + added.length} comments</span>
              </div>

              <div className={styles.rateRow}>
                <div>
                  <p className={styles.rateTitle}>Rate this game</p>
                  <p className="t-small t-body-color">Have you played it? Share your rating with the community.</p>
                </div>
                <div className={styles.rateRight}>
                  <StarRatingInput value={myRating} onChange={rate} preview={Math.floor(game.rating)} />
                  <span className="t-label">{avg.rating.toFixed(1)} / 5</span>
                  <span className="t-small t-body-color">({avg.count} ratings)</span>
                </div>
              </div>

              <div className={styles.composer} ref={composerRef}>
                <textarea
                  className={`t-body ${styles.composerInput}`}
                  aria-label="Add a comment"
                  placeholder="Add a comment..."
                  rows={1}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
                <div className={styles.composerActions}>
                  <Button size="sm" onClick={() => postComment()} disabled={!draft.trim()}>
                    Post comment
                  </Button>
                </div>
              </div>

              <div className={styles.chips} role="group" aria-label="Sort comments">
                <Chip active={sort === 'top'} onClick={() => setSort('top')}>
                  Top comments
                </Chip>
                <Chip active={sort === 'new'} onClick={() => setSort('new')}>
                  Newest
                </Chip>
              </div>

              <div>
                {comments.map((c) => (
                  <CommentItem
                    key={c.id}
                    comment={c}
                    creatorId={game.creatorId}
                    voted={voted}
                    onReply={reply}
                    onVote={vote}
                    onFlag={() => act('report', { run: () => setFlagging('comment') })}
                  />
                ))}
              </div>
            </section>
          </div>

          {/* Right column */}
          <aside className={styles.side}>
            <section className={styles.sideBlock}>
              <div className={styles.tabLinks} role="group" aria-label="Creator or leaderboard">
                <button
                  type="button"
                  className={sideTab === 'creator' ? styles.tabLinkActive : undefined}
                  onClick={() => setSideTab('creator')}
                >
                  Creator
                </button>
                <button
                  type="button"
                  className={sideTab === 'leaderboard' ? styles.tabLinkActive : undefined}
                  onClick={() => setSideTab('leaderboard')}
                >
                  Leaderboard
                </button>
              </div>

              {/* Fixed height (matches the creator card) so Built with and Game lineage
                  below don't shift up or down when switching tabs. */}
              <div className={`${styles.tabPanel} ${sideTab === 'leaderboard' ? styles.tabPanelBoard : ''}`}>
                {sideTab === 'creator' ? (
                  <CreatorCard user={{ ...creator, tier: 'Creator' }} onViewProfile={() => navigate(`/creator/${game.creatorId}`)}>
                    {others.length > 0 && (
                      <>
                        <p className="t-label t-body-color">Other popular games</p>
                        <div className={styles.thumbs}>
                          {others.map((o) => (
                            <button key={o!.id} type="button" className={styles.thumb} onClick={() => navigate(`/game/${o!.id}`)}>
                              <img src={o!.thumbnail} alt="" />
                              <span className={styles.thumbTitle}>{o!.title}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </CreatorCard>
                ) : (
                  <div className={styles.leaderboardBox}>
                    <Annotation flow="B4" step="widget: your rank with a few rows either side; the button opens the full board" />
                    <div className={styles.boardTabs} role="group" aria-label="Board">
                      {(['player', 'bot'] as const).map((t) => (
                        <button key={t} type="button" aria-pressed={boardTab === t} onClick={() => setBoardTab(t)}>
                          {t === 'player' ? 'Player' : 'Bot'}
                        </button>
                      ))}
                    </div>
                    <ol className={styles.boardList} aria-label={boardTab === 'player' ? 'Player board preview' : 'Bot board preview'}>
                      {preview.length === 0 && <li className="t-small t-body-color">Nobody is on this board yet.</li>}
                      {preview.map((r) => {
                        const isMe = 'you' in r ? r.you : 'mine' in r ? r.mine : false
                        return (
                          <li key={r.id} className={`${styles.boardRow} ${isMe ? styles.boardRowYou : ''}`}>
                            <span className="t-label">#{r.rank}</span>
                            <span className={`t-body ${styles.boardName}`}>
                              {r.name}
                              {isMe ? ' (you)' : ''}
                            </span>
                            <span className="t-label">{r.w} W</span>
                          </li>
                        )
                      })}
                    </ol>
                    <Button
                      size="sm"
                      variant="secondary"
                      fullWidth
                      onClick={() => act('leaderboards', { step: ['B4', 'widget, View Full Leaderboard'], run: openFullBoard })}
                    >
                      View Full Leaderboard
                    </Button>
                  </div>
                )}
              </div>
            </section>

            <section className={styles.sideBlock}>
              <h2 className="t-section">Built with</h2>
              {[
                { label: 'Boosts used', list: skills, icon: 'skill' as const },
                { label: 'Playbooks included', list: knowledge, icon: 'knowledge' as const },
              ].map(
                (group) =>
                  group.list.length > 0 && (
                    <div key={group.label} className={styles.builtGroup}>
                      <p className={`t-label t-body-color ${styles.builtGroupLabel}`}>
                        <Icon name={group.icon} size="--icon-xs" />
                        {group.label}
                      </p>
                      {group.list.map((i) => (
                        <button key={i!.id} type="button" className={styles.builtItem} onClick={() => navigate(`/library/item/${i!.id}`)}>
                          <span className={styles.builtTitle}>{i!.title}</span>
                          <span className="t-label t-body-color">{i!.genre}</span>
                        </button>
                      ))}
                    </div>
                  ),
              )}
            </section>

            {(from || branches > 0) && (
              <section className={styles.sideBlock}>
                <Annotation flow="C6" step="7, lineage: remixed from and remixed into" />
                <h2 className="t-section">Game lineage</h2>
                {from && (
                  <div className={styles.builtGroup}>
                    <p className="t-label t-body-color">Remixed from (origin)</p>
                    <button type="button" className={styles.origin} onClick={() => navigate(`/game/${from.id}`)}>
                      <img src={from.thumbnail} alt="" />
                      <span className={styles.originText}>
                        <span className={styles.originTitle}>{from.title}</span>
                        <span className="t-small t-body-color">
                          {game.title} is a remix of {from.title} by @{userById(from.creatorId).handle}.
                        </span>
                      </span>
                    </button>
                  </div>
                )}
                {branches > 0 && (
                  <div className={styles.builtGroup}>
                    <p className="t-label t-body-color">
                      Remixed into ({branches} {branches === 1 ? 'branch' : 'branches'})
                    </p>
                    <div className={styles.branches}>
                      {mine.map((p) => (
                        <button key={p.id} type="button" className={styles.branch} onClick={() => navigate(`/project/${p.id}`)}>
                          <img src={game.thumbnail} alt="" />
                          <span className={styles.thumbTitle}>{p.name}</span>
                          <span className={styles.handle}>@{myHandle}</span>
                          <span className="t-small t-body-color">Your draft, only you can see it</span>
                        </button>
                      ))}
                      {into.map((g) => (
                        <button key={g!.id} type="button" className={styles.branch} onClick={() => navigate(`/game/${g!.id}`)}>
                          <img src={g!.thumbnail} alt="" />
                          <span className={styles.thumbTitle}>{g!.title}</span>
                          <span className={styles.handle}>@{userById(g!.creatorId).handle}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}
          </aside>
        </div>
      </div>

      <ReasonModal
        open={flagging !== null}
        title={flagging === 'game' ? `Report ${game.title}` : 'Flag this comment'}
        reasons={flagging === 'game' ? GAME_REASONS : CONTENT_REASONS}
        flow={flagging === 'game' ? 'D2f' : 'D2c'}
        onClose={() => setFlagging(null)}
      />

      {/* B3 step 1: bot picker. B3b: report the bot; it stays live and playable either way. */}
      <BotPicker open={pickerOpen} gameTitle={game.title} bots={opponents.filter((o) => o.kind === 'community')} onPick={playBot} onClose={() => setPickerOpen(false)} />
      <ReasonModal
        open={reportingBot}
        title={`Report ${opponent?.name ?? 'this bot'}`}
        reasons={BOT_REASONS}
        flow="B3b"
        thanks="Thanks, we've sent this to the admin."
        onClose={() => setReportingBot(false)}
      />
      {!guest && <BotScreensPanel gameId={id} />}

      {/* D2d: full build journey, all prompts in order */}
      <Modal wide open={journeyOpen} onClose={() => setJourneyOpen(false)} title="Full build journey" body={`${game.prompts.length} prompts, in order.`}>
        <div className={styles.journey}>
          {game.prompts.map((p, i) => (
            <div key={i} className={styles.journeyItem}>
              <PromptStepCard step={i + 1} date={p.date} text={p.text} />
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  navigator.clipboard?.writeText(p.text).catch(() => {})
                  toast('neutral', 'Prompt copied')
                }}
              >
                Copy
              </Button>
            </div>
          ))}
        </div>
      </Modal>
    </AppShell>
  )
}
