import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BuildConsoleMessage, BuildConsolePanel, type BuildStep } from '../../components/chat/BuildConsole'
import { CanonChecklist } from '../../components/chat/CanonChecklist'
import { BotBubble, TypingBubble, UserBubble } from '../../components/chat/ChatBubble'
import { ChatLayout } from '../../components/chat/ChatLayout'
import { Composer } from '../../components/chat/Composer'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Banner } from '../../components/ui/Banner'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { TestButton, TestPanel } from '../../components/ui/TestAid'
import { useToast } from '../../components/ui/Toast'
import { gameById } from '../../mock/games'
import { usePersona } from '../../state/persona'
import { useSocial } from '../../state/social'
import { USAGE_CAP, clearUsage, fillToCap, overCap, recordBuild } from '../../state/usage'
import type { UpgradeState } from '../m1/plans'
import { SUPPORT_EMAIL } from '../p2/ReviewOutcome'
import {
  ADMIN_RETURN_REASON,
  BLOCK_STEP,
  BOT_BLOCK_REASON,
  BOT_CHECK_COST,
  BOT_MESSAGE_COST,
  EXAMPLE_PROMPT,
  FAILS,
  FULL_PROMPT,
  QUICK_ANSWERS,
  STEP_LABELS,
  STEP_MS,
  TOPICS,
  checklistFor,
  addBot,
  getBots,
  nextBotName,
  patchBot,
  missingTopics,
  stepLines,
  type FailKey,
} from './botFlow'
import { BotScreensPanel } from './BotScreensPanel'
import styles from './BotBuilderPage.module.css'

type Kind = 'user' | 'bot' | 'system' | 'console' | 'returned' | 'blocked' | 'pending' | 'live'
type BMsg = {
  id: number
  kind: Kind
  text: string
  /** B1a: the follow-up questions, one per missing topic. */
  asks?: string[]
  notes?: string[]
  lines?: { text: string; done: boolean }[]
  stopped?: boolean
  flow: string
  step: string
}
type Phase = 'chat' | 'building' | 'pending' | 'live' | 'returned' | 'blocked'
type Force = { kind: 'returned'; key: FailKey } | { kind: 'blocked' } | null

const THINKING_MS = 700
const INTRO =
  "Describe how your bot should play, in your own words. I'll check it covers four things: the opening move, attack, defence and draws."

/**
 * Signed-in only. Guests go back to the game; Starters go to M1 with Creator selected and come back here.
 * /game/:id/bot always starts a new bot. /game/:id/bot/:botId reopens a Returned or Blocked one (B2 -> B1c).
 */
export function BotBuilderRoute() {
  const { id = '', botId } = useParams()
  const [params] = useSearchParams()
  const { key } = useLocation()
  const { persona } = usePersona()
  const game = gameById(id)
  if (!game) return <Navigate to="/library" replace />
  if (persona === 'guest') return <Navigate to={`/game/${id}`} replace />
  if (persona === 'starter')
    return <Navigate to="/upgrade" replace state={{ returnTo: `/game/${id}/bot`, reason: 'Building a bot is on the Creator plan' } satisfies UpgradeState} />
  if (botId) {
    const bot = getBots().find((b) => b.id === botId)
    if (!bot) return <Navigate to="/bots" replace />
    // From My Bots only Returned and Blocked bots have a chat to come back to; the rest open the detail.
    // (TEST jump links add ?chat=1 to see the B1 chat for a Waiting or Live bot.)
    if (bot.status === 'checking' || (!params.get('chat') && bot.status !== 'returned' && bot.status !== 'blocked')) return <Navigate to={`/bots/${botId}`} replace />
  }
  return <BotBuilderPage key={`${botId ?? 'new'}-${key}`} gameId={id} botId={botId} jump={params.get('jump')} />
}

function BotBuilderPage({ gameId, botId, jump }: { gameId: string; botId?: string; jump?: string | null }) {
  const game = gameById(gameId)!
  const navigate = useNavigate()
  const toast = useToast()
  const { persona, credits, setCredits } = usePersona()
  // B5: once this game's leaderboard has been reset, prompts are public.
  const gameReset = useSocial().resets[gameId] !== undefined
  const saved = useRef(botId ? getBots().find((b) => b.id === botId) : undefined).current
  const botIdRef = useRef(botId ?? null)
  /** M4b: a check run was stopped by the fair-usage limit. */
  const [rateLimited, setRateLimited] = useState(false)

  const nextId = useRef(1)
  const mk = (m: Omit<BMsg, 'id'>): BMsg => ({ ...m, id: nextId.current++ })
  const [messages, setMessages] = useState<BMsg[]>(() => {
    const list: BMsg[] = []
    const add = (m: Omit<BMsg, 'id'>) => list.push({ ...m, id: nextId.current++ })
    if (!saved) {
      add({ kind: 'bot', text: INTRO, flow: 'B1', step: '1, prompt screen opens' })
      // TEST jump: the chat as it is after a prompt that misses draws (B1a).
      if (jump === 'missing') {
        add({ kind: 'user', text: EXAMPLE_PROMPT, flow: 'B1', step: '2, submits the prompt' })
        const missing = missingTopics(EXAMPLE_PROMPT)
        add({ kind: 'bot', text: 'Almost there. One thing is missing from your prompt.', asks: missing.map((t) => t.ask), flow: 'B1a', step: '1, AI asks follow-up questions (B1 step 4)' })
      }
      return list
    }
    // Coming back to a bot (from My Bots or a TEST jump link): show where it stands. Once live the prompt stays hidden.
    if (saved.status !== 'live' || gameReset) add({ kind: 'user', text: saved.prompt, flow: 'B1', step: '2, prompt submitted' })
    if (saved.status === 'pending') add({ kind: 'pending', text: 'Submitted: waiting for admin review', flow: 'B1', step: '7, submitted, chat closes to a pending state' })
    if (saved.status === 'live') add({ kind: 'live', text: 'Your bot is live on the Bot board', flow: 'B1', step: '9, approved: live, prompt now hidden' })
    if (saved.status === 'returned') add({ kind: 'returned', text: 'Your bot was returned before going live.', notes: [saved.reason ?? ''], flow: 'B1c', step: '1, returned with the reason' })
    if (saved.status === 'blocked') add({ kind: 'blocked', text: 'Your bot was blocked', notes: [saved.reason ?? BOT_BLOCK_REASON], flow: 'B1c', step: 'blocked: dead end, flagged to admin' })
    return list
  })
  const [phase, setPhase] = useState<Phase>(saved ? (saved.status as Phase) : 'chat')
  const [thinking, setThinking] = useState(false)
  const [stage, setStage] = useState(0)
  /** The prompt as it stands: every answer to a follow-up is appended (B1a step 3). */
  const [working, setWorkingState] = useState(saved?.prompt ?? (jump === 'missing' ? EXAMPLE_PROMPT : ''))
  const workingRef = useRef(working)
  const setWorking = (p: string) => {
    workingRef.current = p
    setWorkingState(p)
  }
  /** After "Edit prompt" the next message replaces the old prompt instead of adding to it. */
  const editingRef = useRef(false)
  const [composerKey, setComposerKey] = useState(0)
  const [composerText, setComposerText] = useState('')
  const [noCredits, setNoCredits] = useState<{ need: number; retry: boolean } | null>(null)
  const [blockedOpen, setBlockedOpen] = useState(false)
  // TEST aids
  /** The next check run ends this way (set by the "Full prompt: fails..." shortcuts, then used up). */
  const forceRef = useRef<Force>(null)
  const setForce = (f: Force) => {
    forceRef.current = f
  }

  const creditsRef = useRef(credits)
  creditsRef.current = credits
  const timers = useRef<number[]>([])
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const push = (m: Omit<BMsg, 'id'>) => setMessages((list) => [...list, mk(m)])
  const lines = stepLines(game.title)

  /* ---------- B1 steps 2 to 4 (and B1a): a message, then the four-topic check ---------- */
  const send = (text: string): boolean => {
    if (phase !== 'chat' || thinking) return false
    // M4b: bot chat counts toward the same hourly cap as builds.
    if (overCap(persona)) {
      setRateLimited(true)
      return false
    }
    setRateLimited(false)
    if (creditsRef.current < BOT_MESSAGE_COST) {
      setNoCredits({ need: BOT_MESSAGE_COST, retry: false })
      return false
    }
    setNoCredits(null)
    setCredits(creditsRef.current - BOT_MESSAGE_COST)
    const followUp = messages.some((m) => m.asks) && !editingRef.current
    push(followUp ? { kind: 'user', text, flow: 'B1a', step: '2, answers in the chat' } : { kind: 'user', text, flow: 'B1', step: '2, submits the prompt' })
    const next = editingRef.current || !workingRef.current ? text : `${workingRef.current} ${text}`
    editingRef.current = false
    setWorking(next)
    setThinking(true)
    later(() => {
      setThinking(false)
      const missing = missingTopics(next)
      if (missing.length === 0) return startChecks(next)
      // B1a step 1: name the missing topics, specifically.
      push({
        kind: 'bot',
        text: missing.length === 1 ? 'Almost there. One thing is missing from your prompt.' : `I'm missing ${missing.length} things from your prompt.`,
        asks: missing.map((t) => t.ask),
        flow: 'B1a',
        step: followUp ? '1, still missing: asks again' : '1, AI asks follow-up questions (B1 step 4)',
      })
    }, THINKING_MS)
    return true
  }

  /* ---------- B1 steps 5 to 7: build console, automatic checks ---------- */
  const startChecks = (prompt: string) => {
    if (creditsRef.current < BOT_CHECK_COST) {
      setNoCredits({ need: BOT_CHECK_COST, retry: true })
      return
    }
    if (overCap(persona)) {
      setRateLimited(true)
      return
    }
    setNoCredits(null)
    setRateLimited(false)
    setCredits(creditsRef.current - BOT_CHECK_COST)
    recordBuild()
    // The bot exists from here on: My Bots lists it as Checking.
    if (botIdRef.current) patchBot(botIdRef.current, { status: 'checking', prompt, reason: undefined, submittedAt: Date.now() })
    else {
      botIdRef.current = `bot-${Date.now()}`
      addBot({ id: botIdRef.current, gameId, name: nextBotName(), status: 'checking', prompt, submittedAt: Date.now() })
    }
    const armed = forceRef.current
    setForce(null)
    const failAt = armed?.kind === 'returned' ? FAILS[armed.key].step : armed?.kind === 'blocked' ? BLOCK_STEP : -1
    setPhase('building')
    setStage(0)
    const tick = (i: number) => {
      // Step i has finished; stop at the check that fails.
      if (i === failAt) return finishFailed(prompt, i, armed!)
      setStage(i + 1)
      if (i + 1 >= lines.length) return finishPassed(prompt)
      later(() => tick(i + 1), STEP_MS)
    }
    later(() => tick(0), STEP_MS)
  }

  const snapshot = (upTo: number) => lines.map((text, i) => ({ text, done: i < upTo }))

  const finishFailed = (prompt: string, at: number, armed: NonNullable<Force>) => {
    setStage(at)
    if (armed.kind === 'blocked') {
      push({ kind: 'console', text: 'Bot stopped', lines: snapshot(at), stopped: true, flow: 'B1', step: '6, a check failed' })
      block(prompt, BOT_BLOCK_REASON)
    } else {
      push({ kind: 'console', text: 'Bot stopped', lines: snapshot(at), stopped: true, flow: 'B1', step: '6, a check failed' })
      giveBack(prompt, FAILS[armed.key].reason)
    }
  }

  const finishPassed = (prompt: string) => {
    push({ kind: 'console', text: 'Checks passed', lines: snapshot(lines.length), flow: 'B1', step: '5, automatic checks passed' })
    push({ kind: 'pending', text: 'Submitted: waiting for admin review', flow: 'B1', step: '7, submitted, chat closes to a pending state' })
    patchBot(botIdRef.current!, { status: 'pending', prompt })
    setPhase('pending')
  }

  /* ---------- B1 steps 8 to 10: admin review (TEST shortcuts), then B1c ---------- */
  const approve = (prompt = workingRef.current) => {
    patchBot(botIdRef.current!, { status: 'live', prompt })
    setMessages((list) => [
      // The prompt is hidden once the bot is live.
      ...list.filter((m) => m.kind !== 'pending' && m.kind !== 'user'),
      mk({ kind: 'live', text: 'Your bot is live on the Bot board', flow: 'B1', step: '9, approved: live, prompt now hidden' }),
    ])
    setPhase('live')
    toast('success', 'Your bot is live on the Bot board')
  }

  /** B1c returned: the reason, and Edit prompt to revise and resubmit. */
  const giveBack = (prompt: string, reason: string) => {
    push({ kind: 'returned', text: 'Your bot was returned before going live.', notes: [reason], flow: 'B1c', step: '1, returned with the reason' })
    patchBot(botIdRef.current!, { status: 'returned', prompt, reason })
    // C1b's rule: a returned bot gets its check credits back (a security block does not).
    setCredits(creditsRef.current + BOT_CHECK_COST)
    setMessages((list) => list.filter((m) => m.kind !== 'pending'))
    setPhase('returned')
  }

  /** B1c blocked: security only, dead end, flagged to admin. */
  const block = (prompt: string, reason: string) => {
    push({ kind: 'blocked', text: 'Your bot was blocked', notes: [reason], flow: 'B1c', step: 'blocked: dead end, flagged to admin' })
    patchBot(botIdRef.current!, { status: 'blocked', prompt, reason })
    setMessages((list) => list.filter((m) => m.kind !== 'pending'))
    setPhase('blocked')
    setBlockedOpen(true)
  }

  /** B1c step 2 (returned): reopen the chat with the original prompt, then back to the four-topic check. */
  const editPrompt = () => {
    editingRef.current = true
    setComposerText(workingRef.current)
    setComposerKey((k) => k + 1)
    setPhase('chat')
    push({ kind: 'bot', text: 'Change how the bot plays, then send it again. Your old prompt is in the box.', flow: 'B1c', step: '2, Edit prompt: chat reopens pre-filled (back to B1 step 3)' })
  }

  // TEST jump "all topics covered": sends the full prompt for real, so the checklist fills and the checks run.
  const sendRef = useRef(send)
  sendRef.current = send
  useEffect(() => {
    if (jump !== 'covered') return
    const t = window.setTimeout(() => sendRef.current(FULL_PROMPT), 400)
    return () => clearTimeout(t)
  }, [jump])

  const busy = thinking || phase === 'building'
  // Once live the prompt is hidden, so the checklist keeps its ticks but not the words.
  const items = checklistFor(working).map((i) => (phase === 'live' && !gameReset ? { ...i, value: 'Hidden until the leaderboard resets' } : i))

  // The right panel: live while building, then what the last run ended with.
  const lastRun = [...messages].reverse().find((m) => m.kind === 'console')
  const doneCount = phase === 'building' ? stage : lastRun ? (lastRun.lines ?? []).filter((l) => l.done).length : 0
  const shownSteps: BuildStep[] = STEP_LABELS.map((label, i) => ({
    label,
    state: i < doneCount ? 'done' : phase === 'building' ? (i === doneCount ? 'active' : 'pending') : lastRun?.stopped && i === doneCount ? 'failed' : 'pending',
  }))

  const lastBotAsk = [...messages].reverse().find((m) => m.kind === 'bot')
  const answering = phase === 'chat' && !busy && lastBotAsk?.asks
  const lastReturned = [...messages].reverse().find((m) => m.kind === 'returned')?.id

  return (
    <AppShell
      breadcrumb={[
        { label: 'Discover', onClick: () => navigate('/library') },
        { label: game.title, onClick: () => navigate(`/game/${game.id}`) },
        { label: 'Build a bot' },
      ]}
      defaultCollapsed
      fill
    >
      <ChatLayout
        messageCount={messages.length + (thinking ? 1 : 0) + (phase === 'building' ? stage : 0)}
        scrollKey={`${phase}-${noCredits ? 'x' : ''}`}
        title={
          <>
            <h1 className="t-page-title">Build a bot</h1>
            <span className={`t-small ${styles.gameLabel}`}>for {game.title}</span>
          </>
        }
        panel={
          phase === 'building' || (lastRun && phase !== 'chat') ? (
            <BuildConsolePanel
              steps={shownSteps}
              title="Bot checks"
              intro="SNAP locks your bot, then checks it before it can go to review."
            />
          ) : (
            <CanonChecklist
              items={items}
              title="Bot checklist"
              intro="Fills in as you describe how the bot plays. SNAP needs all four."
              introNote=""
            />
          )
        }
        composer={
          <div className={styles.composerWrap}>
            <Annotation flow="B1" step="1, fixed notice above the input" />
            <Banner tone="info" size="sm">
              Your prompt goes public once the leaderboard resets.
            </Banner>
            <Composer
              key={composerKey}
              sendLabel="Send"
              disabled={phase !== 'chat' || thinking}
              initialText={composerText}
              onSend={send}
              placeholder={
                answering ? 'Answer SNAP...' : phase === 'chat' && !messages.some((m) => m.kind === 'user') ? `Describe how your bot should play, e.g. "${EXAMPLE_PROMPT.toLowerCase()}"` : 'Describe how your bot should play...'
              }
            />
          </div>
        }
      >
        <Annotation flow="B1" step="1, entry: Build a bot on Game Detail (Creator)" />
        {messages.map((m) => {
          const note = <Annotation flow={m.flow} step={m.step} />
          if (m.kind === 'user')
            return (
              <div key={m.id} className={`${styles.item} ${styles.user}`}>
                {note}
                <UserBubble>{m.text}</UserBubble>
              </div>
            )
          if (m.kind === 'console')
            return (
              <div key={m.id} className={styles.item}>
                {note}
                <BuildConsoleMessage title={m.text} elapsed={`0:0${Math.round(((m.lines ?? []).filter((l) => l.done).length * STEP_MS) / 1000)}`} running={false} stopped={m.stopped} lines={m.lines ?? []} />
              </div>
            )
          if (m.kind === 'pending')
            return (
              <div key={m.id} className={styles.item}>
                {note}
                <Banner tone="info" title={m.text}>
                  Your bot passed the automatic checks. It goes live once an admin approves it.
                </Banner>
              </div>
            )
          if (m.kind === 'live')
            return (
              <div key={m.id} className={styles.item}>
                {note}
                <Banner tone="success" title={m.text} action={<Button size="sm" variant="secondary" onClick={() => navigate(`/game/${game.id}`)}>Back to game</Button>}>
                  {gameReset ? "This game's leaderboard has been reset, so your prompt is public now." : 'Your prompt stays hidden until the leaderboard resets.'}
                </Banner>
              </div>
            )
          if (m.kind === 'returned')
            return (
              <div key={m.id} className={styles.item}>
                {note}
                <Banner
                  tone="warning"
                  title="Returned with reasons"
                  action={m.id === lastReturned && phase === 'returned' ? <Button size="sm" onClick={editPrompt}>Edit prompt</Button> : undefined}
                >
                  <span className={styles.bannerBody}>
                    <span>{m.text}</span>
                    <ul className={styles.notes}>{m.notes?.map((n) => <li key={n}>{n}</li>)}</ul>
                    <span>{BOT_CHECK_COST} credits refunded. Your prompt is saved. Edit it, then send it again.</span>
                  </span>
                </Banner>
              </div>
            )
          if (m.kind === 'blocked')
            return (
              <div key={m.id} className={styles.item}>
                {note}
                <Banner tone="error" title={m.text} action={<Button size="sm" variant="secondary" onClick={() => navigate(`/game/${game.id}`)}>Back to game</Button>}>
                  <span className={styles.bannerBody}>
                    <span>{m.notes?.[0]}</span>
                    <span>This was flagged to admin. A blocked bot can't be edited or resubmitted.</span>
                  </span>
                </Banner>
              </div>
            )
          return (
            <div key={m.id} className={styles.item}>
              {note}
              <BotBubble
                extra={
                  m.asks ? (
                    <ul className={styles.asks}>
                      {m.asks.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  ) : undefined
                }
              >
                {m.text}
              </BotBubble>
            </div>
          )
        })}

        {thinking && <TypingBubble />}

        {phase === 'building' && (
          <div className={styles.item}>
            <Annotation flow="B1" step="5, building: lock the bot version, then the automatic checks" />
            <BuildConsoleMessage
              title="Building your bot"
              elapsed={`0:0${Math.round((stage * STEP_MS) / 1000)}`}
              lines={lines.map((text, i) => ({ text, done: i < stage }))}
            />
          </div>
        )}

        {noCredits && (
          <div className={styles.item}>
            <Banner
              tone="error"
              title="Not enough credits"
              action={noCredits.retry ? <Button size="sm" variant="secondary" onClick={() => startChecks(workingRef.current)}>Try again</Button> : undefined}
            >
              You have {credits} credits. This needs {noCredits.need}.
            </Banner>
          </div>
        )}

        {/* M4b: bot chat and checks share the hourly cap with builds. Same message as C1. */}
        {rateLimited && (
          <div className={styles.item}>
            <Annotation flow="M4b" step="3, Creator: wait for the reset (bot chat counts toward the cap)" />
            <Banner tone="warning" title="You've been on a roll! Take a breather. You can build again in 20 minutes.">
              Creator allows {USAGE_CAP.creator} builds an hour.
            </Banner>
          </div>
        )}

        {/* Prototype only: B1 test shortcuts. */}
        {/* Contextual shortcuts for the click-through: each one sends and goes, nothing to arm first. */}
        {phase === 'chat' && !busy && (
          <TestPanel label="Send a prompt">
            <div className={styles.exampleRow}>
              <TestButton onClick={() => send(EXAMPLE_PROMPT)}>Prompt that misses draws (B1a)</TestButton>
              <TestButton onClick={() => send(FULL_PROMPT)}>Full prompt: checks pass</TestButton>
              {(Object.keys(FAILS) as FailKey[]).map((k) => (
                <TestButton
                  key={k}
                  onClick={() => {
                    setForce({ kind: 'returned', key: k })
                    send(FULL_PROMPT)
                  }}
                >
                  Full prompt: fails, {FAILS[k].label.toLowerCase()}
                </TestButton>
              ))}
              <TestButton
                onClick={() => {
                  setForce({ kind: 'blocked' })
                  send(FULL_PROMPT)
                }}
              >
                Full prompt: security block
              </TestButton>
            </div>
            {answering && (
              <div className={styles.exampleRow}>
                {TOPICS.filter((t) => lastBotAsk?.asks?.includes(t.ask)).map((t) => (
                  <TestButton key={t.id} onClick={() => send(QUICK_ANSWERS[t.id])}>
                    Answer: {t.label.toLowerCase()}
                  </TestButton>
                ))}
              </div>
            )}
          </TestPanel>
        )}
        {phase === 'pending' && (
          <TestPanel label="Admin review">
            <div className={styles.exampleRow}>
              <TestButton onClick={() => approve()}>Admin approves</TestButton>
              <TestButton onClick={() => giveBack(workingRef.current, ADMIN_RETURN_REASON)}>Admin returns</TestButton>
              <TestButton onClick={() => block(workingRef.current, BOT_BLOCK_REASON)}>Admin blocks (security)</TestButton>
            </div>
          </TestPanel>
        )}
        <BotScreensPanel gameId={gameId} />
        <TestPanel label="Credits">
          <div className={styles.exampleRow}>
            <TestButton onClick={() => setCredits(3)}>Set 3 credits</TestButton>
            <TestButton onClick={() => setCredits(500)}>Refill credits</TestButton>
            <TestButton onClick={() => { fillToCap(persona); setRateLimited(false) }}>Use up this hour's builds (M4b)</TestButton>
            <TestButton onClick={() => { clearUsage(); setRateLimited(false) }}>Reset builds this hour</TestButton>
          </div>
        </TestPanel>
      </ChatLayout>

      <Modal open={blockedOpen} onClose={() => setBlockedOpen(false)} title="Your bot was blocked" body={BOT_BLOCK_REASON}>
        <Annotation flow="B1c" step="blocked: dead end, no edit path, flagged to admin" />
        <p className="t-body">
          It has been flagged to admin. Think this is a mistake? <a href={`mailto:${SUPPORT_EMAIL}`}>Contact support</a>
        </p>
        <Button fullWidth onClick={() => navigate(`/game/${game.id}`)}>
          Back to game
        </Button>
      </Modal>
    </AppShell>
  )
}
