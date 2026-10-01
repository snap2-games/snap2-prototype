import { TestButton, TestNote, TestPanel } from '../../components/ui/TestAid'
import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { BuildConsoleMessage, BuildConsolePanel } from '../../components/chat/BuildConsole'
import { CanonChecklist } from '../../components/chat/CanonChecklist'
import { BotBubble, SystemMessage, TypingBubble, UserBubble } from '../../components/chat/ChatBubble'
import { ChatLayout } from '../../components/chat/ChatLayout'
import { Composer } from '../../components/chat/Composer'
import { FinalPrompt } from '../../components/chat/FinalPrompt'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Banner } from '../../components/ui/Banner'
import { Button, IconButton } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { reviewLabel, usePersona } from '../../state/persona'
import { publish } from '../../state/published'
import { useSocial } from '../../state/social'
import { useMe } from '../../state/me'
import { botBoard, playerBoard, resetLeaderboard, sinceReset } from '../b4/boards'
import { getBots } from '../b1/botFlow'
import { itemById } from '../../mock/library'
import { answer, finalPrompt, isOffTopic, start, type Snap } from '../g2/mockSnap'
import { LOW_CREDIT_THRESHOLD } from '../../components/ui/CreditMeter'
import { useToast } from '../../components/ui/Toast'
import { USAGE_CAP, clearUsage, fillToCap, overCap, recordBuild, usageCount } from '../../state/usage'
import {
  BLOCK_AT,
  BUILD_COST,
  UPDATE_COST,
  ESTIMATE,
  FAIL_AT,
  FAIL_REASON,
  POLICY_REASON,
  STAGES,
  STEP_MS,
  elapsed,
  projectName,
  stepsAt,
  triggersBlock,
  type Outcome,
} from './mockBuild'
import { ResultCard } from './BuildResult'
import { PreviewPane } from '../../components/chat/PreviewPane'
import cricketTable from '../../assets/images/preview-cricket-table.png'
import { BREAKING, NON_BREAKING, SEED, breaks, exampleById, forkSuggestion } from '../c3/iterate'
import { FINAL_TEXT, loadDraft, saveDraft, seedDraft, type Checkpoint, type Draft, type Flow, type Msg } from './draft'
import { VersionHistory, when } from '../c5/VersionHistory'
import { REMIX_CHANGES } from '../c6/remix'
import { SubmitModal, type Submission } from '../p1/SubmitModal'
import { BLOCK_REASON, BlockedModal, LiveModal, RETURN_NOTES } from '../p2/ReviewOutcome'
import { CONFLICT_TEXT, EARLIER_LIVE, LIVE_EXAMPLES, UPDATE_LIVE, classify, conflictsWithCanon, routeFor, type UpdateKind } from '../p3/liveUpdate'
import type { UpgradeState } from '../m1/plans'
import { gameById } from '../../mock/games'
import { SEEDED_VARIATIONS, atProjectLimit, createVariation, rootOf, underLimit, variationCount as countVariations } from '../c4/fork'
import { NameVariationModal, ProjectLimitModal, VariationLimitModal } from '../c4/ForkModals'
import styles from './ProjectChatPage.module.css'

/** M4a: what an off-topic message costs. flows.md says it's charged but not how much (placeholder). */
const OFF_TOPIC_COST = 1

/** Console titles while running; anything else means the run has ended. */
const RUNNING = ['Building your game', 'Updating your game']

/** What G2 hands over after sign-up (G2 step 8, G2b step 4). */
export type CarriedChat = {
  messages: { role: 'user' | 'bot' | 'system'; text: string; final?: boolean }[]
  snap: Snap | null
}

type Phase = 'chat' | 'building' | 'built' | 'preview'

const THINKING_MS = 700

/**
 * The project chat.
 * C1 First build with SNAP (steps 3 to 14), with C1b (build fails) and C1c (blocked by security).
 * C3 Iterate on a game: once a draft exists (or one is opened with `draftId`), every message is a change request.
 * The right panel follows the build: CANON checklist while chatting, Build Console while building,
 * then the gameplay panel (preview) once there is a game to play.
 */
export function ProjectChatPage({ draftId }: { draftId?: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const { persona, credits, setCredits, projects, addProject } = usePersona()

  const [messages, setMessages] = useState<Msg[]>([])
  const [snap, setSnap] = useState<Snap | null>(null)
  const [thinking, setThinking] = useState(false)
  const [phase, setPhase] = useState<Phase>('chat')
  const [stage, setStage] = useState(0)
  const [ended, setEnded] = useState<Outcome | null>(null)
  /** The active build's version (C5 can make an older one active again). */
  const [version, setVersion] = useState(0)
  /** Version history (C3 saves, C5 restores). Kept in a ref too, for timers that outlive a render. */
  const [checkpoints, setCheckpointState] = useState<Checkpoint[]>([])
  const checkpointsRef = useRef<Checkpoint[]>([])
  const setCheckpoints = (list: Checkpoint[]) => {
    checkpointsRef.current = list
    setCheckpointState(list)
  }
  const addCheckpoint = (c: Checkpoint) => setCheckpoints([...checkpointsRef.current.filter((x) => x.version !== c.version), c])
  /** C5: version history open in the right panel, and the checkpoint picked to restore. */
  const [historyOpen, setHistoryOpen] = useState(false)
  const [restoring, setRestoring] = useState<number | null>(null)
  const [failedOnce, setFailedOnce] = useState(false)
  // Not enough credits: how many the build or update needs (M2b).
  const [noCredits, setNoCredits] = useState<number | null>(null)
  const toast = useToast()
  /** M2a: the balance at which "Keep building" hid the low-credit banner (it shows again if the balance drops). */
  const [lowHiddenAt, setLowHiddenAt] = useState<number | null>(null)
  /** M4b: a build or update was stopped by the fair-usage limit. */
  const [rateLimited, setRateLimited] = useState(false)
  /** M2b "Save for later" (or leaving for M1) saved this chat before its first build, so it keeps saving. */
  const [keptEarly, setKeptEarly] = useState(false)
  // Named from the idea at the first build (PM decision); "Untitled game" until then.
  const [name, setName] = useState<string | null>(null)
  const [maximized, setMaximized] = useState(false)
  // C1c step 3: the "This build was blocked" popup.
  const [blockedOpen, setBlockedOpen] = useState(false)
  // C1 step 2 (and C2): a Starter who already has a project hits M3's project limit. Checked once, on opening.
  const [projectLimit, setProjectLimit] = useState(
    () =>
      !draftId &&
      params.get('demo') !== 'blocked' &&
      (params.get('demo') === 'has-project' || atProjectLimit(persona, projects)),
  )
  const idea = useRef<string | null>(null)
  /** Id of the last message before the previous Build: the keyword scan starts after it. */
  const lastBuildAt = useRef(0)
  const [projectId] = useState(() => draftId ?? `game-${Date.now()}`)
  /** Version the running build will package (v1 in C1, v2+ in C3). */
  const [packing, setPacking] = useState(1)
  /** Fork suggestions the user already answered (C3). */
  const [answered, setAnswered] = useState<number[]>([])
  /** C4: the project this one was forked from, if it is a variation. */
  const [parent, setParent] = useState<Draft['parent']>()
  /** C6: the Library game this project remixes. */
  const [remix, setRemix] = useState<Draft['remix']>()
  /** C6 step 5: the changes described so far, shown in the final prompt. */
  const remixChanges = useRef<string[]>([])
  /** C4 step 3: which modal is open (name the variation, or M3's limit). */
  const [forking, setForking] = useState<'name' | 'limit' | null>(null)
  /** P1 step 3: played through to an end once (P1b). A ref too, for timers that outlive a render. */
  const [played, setPlayedState] = useState(false)
  const playedRef = useRef(false)
  const setPlayed = (v: boolean) => {
    playedRef.current = v
    setPlayedState(v)
  }
  /** P1: the submit modal, P1b waiting for a play-through, and the "Submitted" message. */
  const [submitOpen, setSubmitOpen] = useState(false)
  const [mustPlay, setMustPlay] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  /** D4c: Boosts from the user's library attached to the build context, and the picker. */
  const [skills, setSkills] = useState<string[]>([])
  const [skillPicker, setSkillPicker] = useState(false)
  const social = useSocial()
  /** P2a / P2c: the outcome messages. */
  const [liveOpen, setLiveOpen] = useState(false)
  const [blockedOpen2, setBlockedOpen2] = useState(false)
  // P3c: after a gameplay update goes live, offer to reset the game's leaderboard (B5).
  const [resetPrompt, setResetPrompt] = useState(false)
  const me = useMe()
  /** C4 from SNAP's suggestion: the change to carry into the new variation's composer. */
  const forkChange = useRef<string | null>(null)
  /** C4 from a suggestion: the change waiting in this variation's composer. */
  const [carried] = useState(() => (location.state as { change?: string } | null)?.change ?? '')
  const carriedUsed = useRef(false)
  /** Test scenario set up by a launcher link (C1b, C1c, C4 at the limit), shown as a TEST note. */
  const [scenario, setScenario] = useState<string | null>(() =>
    params.get('outcome') === 'fail' ? 'Test scenario: the next build fails, so you can see C1b.' : null,
  )
  // Prototype switch from the flow launcher: ?outcome=fail (C1b) or ?outcome=blocked (C1c). Used once.
  const outcome = useRef<Outcome>((params.get('outcome') as Outcome | null) ?? 'success')
  const nextId = useRef(1)
  const started = useRef(false)

  const push = (m: Omit<Msg, 'id'>) => {
    const id = nextId.current++
    setMessages((list) => [...list, { ...m, id }])
    return id
  }
  // Timers skip their work once the page has closed. (Not cleared: React's development double mount
  // would cancel timers started on the first mount, such as the reply to a landing-page idea.)
  const alive = useRef(true)
  const later = (fn: () => void, ms: number) => window.setTimeout(() => alive.current && fn(), ms)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  // C1 steps 4 to 7: the same CANON loop as G2, then the final prompt with an estimate.
  const send = (text: string, current: Snap | null) => {
    // Once there is a draft, every message is a change request (C3).
    // P3: on a live game every change is a new checkpoint, checked for canon conflicts first.
    if (version > 0 && review?.status === 'live') return askLiveChange(text)
    if (version > 0) {
      // C4: the change a variation was forked for is applied here, not suggested for forking again.
      const forkedFor = carried !== '' && text === carried && !carriedUsed.current
      if (forkedFor) carriedUsed.current = true
      if (!forkedFor && offTopic(text)) return
      return askForChange(text, version, name ?? 'your game', credits, forkedFor)
    }
    if (remix && current) return describeRemix(text, current)
    if (!current && offTopic(text)) return
    const flow: Flow = failedOnce ? 'C1b' : 'C1'
    idea.current ??= text
    push({
      kind: 'user',
      text,
      flow,
      step: failedOnce ? '4, revises the prompt' : current ? '6, user answers' : 4,
      flagged: triggersBlock(text),
    })
    setNoCredits(null)
    setEnded(null)
    setThinking(true)
    later(() => {
      const { snap: next, reply } = current ? answer(current, text) : start(text)
      setSnap(next)
      setThinking(false)
      push({
        kind: 'bot',
        text: reply.final ? FINAL_TEXT : reply.text,
        choices: reply.choices,
        final: reply.final,
        flow: 'C1',
        step: reply.final ? '7, final prompt with estimate' : '6, clarifying question',
      })
    }, THINKING_MS)
  }

  // C6 step 5: the user describes their changes; SNAP adds them to the loaded canon and gives the prompt to build.
  const describeRemix = (text: string, current: Snap) => {
    idea.current ??= text
    remixChanges.current = [...remixChanges.current, text]
    push({ kind: 'user', text, flow: 'C6', step: '5, describes changes', flagged: triggersBlock(text) })
    setNoCredits(null)
    setEnded(null)
    setThinking(true)
    later(() => {
      const items = [
        ...current.items.filter((i) => i.label !== 'Your changes'),
        { label: 'Your changes', value: remixChanges.current.join('; '), status: 'confirmed' as const },
      ]
      setSnap({ ...current, items })
      setThinking(false)
      push({ kind: 'bot', text: FINAL_TEXT, final: true, flow: 'C6', step: '6, build as in C1' })
    }, THINKING_MS)
  }

  // Step 1: a fresh prompt, an idea from the landing page, or a guest chat carried over from G2.
  useEffect(() => {
    if (started.current) return
    started.current = true
    // M2a / M2b launcher: start with this balance.
    const startCredits = params.get('credits')
    if (startCredits) setCredits(Number(startCredits))
    // TEST jump link: ?usage=full has already used up this plan's builds for the hour (M4b).
    if (params.get('usage') === 'full') fillToCap(persona)
    const state = location.state as { carried?: CarriedChat; idea?: string } | null
    // C3 step 1: open a draft. A draft made in this session is restored; "century" is the seeded C1 draft.
    if (draftId) {
      // C5 launcher link: Century with the C3 updates already applied, so there is history to restore.
      // Only when starting fresh: a reload keeps the draft as the tester left it.
      const withHistory = params.get('history') === 'c3' && draftId === SEED.id && !loadDraft(draftId)
      const draft = withHistory ? seedDraft(true) : (loadDraft(draftId) ?? (draftId === SEED.id ? seedDraft() : null))
      if (!draft) return
      if (withHistory) {
        setCredits(credits - UPDATE_COST * 2)
        setScenario(`Test scenario: ${SEED.name} already has two C3 updates (v2 and v3), so there is history to restore.`)
      }
      setCheckpoints(draft.checkpoints ?? [{ version: draft.version, label: 'First playable build', at: Date.now() }])
      nextId.current = Math.max(0, ...draft.messages.map((m) => m.id)) + 1
      lastBuildAt.current = nextId.current
      idea.current = draft.messages.find((m) => m.kind === 'user')?.text ?? null
      setMessages(draft.messages)
      setSnap(draft.snap)
      setName(draft.name)
      setParent(draft.parent)
      setRemix(draft.remix)
      setVersion(draft.version)
      setPacking(draft.version)
      if (!draft.version) setKeptEarly(true)
      // A remix opens before its first build (C6 step 4): chat with the loaded canon, no game yet.
      if (draft.version > 0) {
        setStage(STAGES.length)
        setPhase('preview')
      }
      // Launcher branch buttons: send one of the tester examples straight away.
      const example = exampleById(params.get('try'))
      if (example) later(() => askForChange(example.text, draft.version, draft.name, startCredits ? Number(startCredits) : credits, false, true), THINKING_MS)
      // Launcher "At the limit" branch (C4 to M3): Century already has 3 variations, then Fork.
      // Back from M1 after upgrading at the variation limit (C4 to M3 to M1): pick the fork up again.
      const resume = (location.state as UpgradeState | null)?.resume
      if (resume?.kind === 'fork') {
        // Used once: a reload shouldn't reopen it.
        window.history.replaceState({ ...window.history.state, usr: null }, '')
        later(() => startFork(resume.change), THINKING_MS)
      }
      // P3 / P4 launcher: this game is already live (at its newest version).
      if (params.get('live') === '1' && !projects.find((p) => p.id === projectId)?.review) {
        addProject({
          id: projectId,
          name: draft.name,
          version: draft.version,
          review: { status: 'live', visibility: 'public', emails: [], at: Date.now(), plays: 0, liveVersion: draft.version },
        })
        setScenario(`Test scenario: ${draft.name} is live at v${draft.version}. Ask for a change, or use the test changes below.`)
      }
      // P2a / P2c launcher: this game is already in review, waiting for the outcome.
      if (params.get('review') === 'pending' && !projects.find((p) => p.id === projectId)?.review) {
        addProject({ id: projectId, name: draft.name, version: draft.version, review: { status: 'in review', visibility: 'public', emails: [], at: Date.now(), version: draft.version } })
        setScenario(`Test scenario: ${draft.name} was submitted and is in review. Use the TEST buttons under the preview to pass or block it.`)
      }
      // P1: played through once already (launcher ?played=1, or saved); back from M1 to submit.
      setPlayed(Boolean(draft.played) || params.get('played') === '1')
      if (resume?.kind === 'submit') {
        window.history.replaceState({ ...window.history.state, usr: null }, '')
        later(() => submitForReview(), THINKING_MS)
      }
      if (params.get('variations') === '3' && draftId === SEED.id) {
        SEEDED_VARIATIONS.forEach((n) => {
          const made = createVariation({ name: n, from: draft, fromVersion: draft.version, root: { id: SEED.id, name: SEED.name } })
          addProject({ id: made.id, name: n, version: 1, parentId: SEED.id })
        })
        addProject({ id: SEED.id, name: SEED.name, version: draft.version })
        saveDraft(SEED.id, draft)
        setScenario(
          `Test scenario: ${SEED.name} was given 2 forks (${SEEDED_VARIATIONS.join(', ')}), so with the original it has 3 variations and the next fork hits the limit.`,
        )
      }
      return
    }
    // M1 launcher "Second project": this Starter already has Century as their one project.
    if (params.get('demo') === 'has-project') {
      addProject({ id: SEED.id, name: SEED.name, version: 1 })
      setScenario(`Test scenario: ${SEED.name} is already your one Starter project, so starting another hits the limit.`)
      return
    }
    // Static screens for TEST jump links: a chat whose build was just blocked (C1c, popup open) or failed (C1b), or one
    // ready to build (`final`), or one that starts building at once (`building`).
    const demo = params.get('demo')
    if (demo === 'blocked' || demo === 'failed' || demo === 'final' || demo === 'building') {
      const said = ['A racing game with boost pads on a neon track', 'Racing', 'First across the line wins, and you can hack rivals to slow them down']
      let demoSnap: Snap | null = null
      const list: Msg[] = []
      said.forEach((text, i) => {
        const { snap: next, reply } = demoSnap ? answer(demoSnap, text) : start(text)
        demoSnap = next
        list.push({ id: list.length + 1, kind: 'user', text, flow: 'C1', step: i ? '6, user answers' : 4, flagged: triggersBlock(text) })
        list.push({
          id: list.length + 1,
          kind: 'bot',
          text: reply.final ? FINAL_TEXT : reply.text,
          final: reply.final,
          flow: 'C1',
          step: reply.final ? '7, final prompt with estimate' : '6, clarifying question',
        })
      })
      const stopped = demo === 'blocked' || demo === 'failed'
      if (stopped) {
        list.push({ id: list.length + 1, kind: 'system', text: `${BUILD_COST} credits used`, flow: 'C1', step: '9, deduct credits' })
        list.push({ id: list.length + 1, kind: 'console', text: 'Build stopped', flow: 'C1', step: '10, Build Console narrates' })
        list.push(
          demo === 'blocked'
            ? { id: list.length + 1, kind: 'error', text: 'This build was blocked', body: POLICY_REASON, flow: 'C1c', step: '3, blocked with the policy reason' }
            : { id: list.length + 1, kind: 'error', text: "We couldn't finish this build", body: `${FAIL_REASON} ${BUILD_COST} credits refunded.`, flow: 'C1b', step: '2 to 3, refund and explain' },
        )
      }
      nextId.current = list.length + 1
      lastBuildAt.current = nextId.current
      idea.current = said[0]
      setMessages(list)
      setSnap(demoSnap)
      if (stopped) {
        setName(projectName(said[0], 'Racing'))
        setStage(demo === 'blocked' ? BLOCK_AT : FAIL_AT)
        setEnded(demo === 'blocked' ? 'blocked' : 'fail')
        if (demo === 'blocked') setBlockedOpen(true)
        else setFailedOnce(true)
      }
      setScenario(
        demo === 'blocked'
          ? 'Test scenario: this chat was pre-filled, and its build was blocked by the security check.'
          : demo === 'failed'
            ? 'Test scenario: this chat was pre-filled, and its build failed (the credits were refunded).'
            : 'Test scenario: this chat was pre-filled up to the final prompt.',
      )
      return
    }
    if (state?.carried) {
      const { messages: old, snap: oldSnap } = state.carried
      const ready = oldSnap && !oldSnap.items.some((i) => i.status === 'open')
      // The final prompt is shown again at step 7 with its estimate, so G2's copy is left out.
      const history: Msg[] = old
        .filter((m) => m.role !== 'system' && !(ready && m.final))
        .map((m, i) => ({
          id: i + 1,
          kind: m.role === 'user' ? 'user' : 'bot',
          text: m.text,
          flow: 'G2',
          step: 'carried over',
          flagged: m.role === 'user' && triggersBlock(m.text),
        }))
      nextId.current = history.length + 1
      idea.current = old.find((m) => m.role === 'user')?.text ?? null
      const list: Msg[] = [...history, { id: nextId.current++, kind: 'system', text: 'Chat carried over', flow: 'C1', step: 1 }]
      // "A user arriving from the guest chat starts at step 7 with their final prompt already in place."
      if (ready)
        list.push({ id: nextId.current++, kind: 'bot', text: FINAL_TEXT, final: true, flow: 'C1', step: '7, carried over from G2' })
      setMessages(list)
      setSnap(oldSnap)
      return
    }
    if (state?.idea) send(state.idea, null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ---------- M4a Off-topic prompt (signed in) ---------- */

  /** Steps 2 to 3: relevance check; the message still costs a credit (placeholder amount). True when off topic. */
  const offTopic = (text: string) => {
    if (!isOffTopic(text)) return false
    const charge = Math.min(credits, OFF_TOPIC_COST)
    push({ kind: 'user', text, flow: 'M4a', step: '1, asks something not about games' })
    setThinking(true)
    later(() => {
      setThinking(false)
      setCredits(credits - charge)
      push({ kind: 'system', text: `${charge} credit used`, flow: 'M4a', step: '2, the message is charged credits' })
      push({ kind: 'bot', text: 'I can only help you make games. This message still used credits.', flow: 'M4a', step: '3 to 4, rephrase it as a game idea (C1 or C3)' })
    }, THINKING_MS)
    return true
  }

  /* ---------- M2a / M2b / M4b: save the chat, then M1 ---------- */

  /** Saves this chat as a draft (before a first build too), so M1 can bring you back to it. */
  const keepDraft = () => {
    const title = name ?? projectName(idea.current ?? '', snap?.items.find((i) => i.label === 'Genre')?.value)
    if (!name) setName(title)
    if (!projects.some((p) => p.id === projectId)) addProject({ id: projectId, name: title, version })
    saveDraft(projectId, { name: title, version, messages, snap, parent, checkpoints, remix, played })
    setKeptEarly(true)
  }
  const upgradeFor = (reason: string) => {
    keepDraft()
    navigate('/upgrade', { state: { returnTo: `/project/${projectId}`, reason } satisfies UpgradeState })
  }

  // Steps 8 to 12.
  const build = () => {
    if (phase !== 'chat' || !snap || version > 0) return
    // Credit check before the build starts, so a build never stops halfway (M2b).
    if (credits < ESTIMATE.high) {
      setNoCredits(ESTIMATE.high)
      return
    }
    // M4b: fair-usage check, also before anything starts.
    setRateLimited(false)
    if (overCap(persona)) return setRateLimited(true)
    recordBuild()
    // C1c prototype trigger: any message sent since the last Build (opening idea, CANON answers,
    // revisions, a carried-over guest chat) with a flagged keyword makes this Build fail the security check.
    const flagged = messages.some((m) => m.kind === 'user' && m.id > lastBuildAt.current && m.flagged)
    const result = flagged ? 'blocked' : outcome.current
    outcome.current = 'success'
    lastBuildAt.current = nextId.current
    const title = name ?? projectName(idea.current ?? '', snap.items.find((i) => i.label === 'Genre')?.value)
    if (!name) {
      setName(title)
      addProject({ id: projectId, name: title, version: 0 })
    }
    setCredits(credits - BUILD_COST) // step 9
    push({ kind: 'system', text: `${BUILD_COST} credits used`, flow: 'C1', step: '9, deduct credits' })
    const consoleId = push({ kind: 'console', text: 'Building your game', flow: 'C1', step: '10, Build Console narrates' })
    setPhase('building')
    setEnded(null)
    setStage(0)
    setPacking(1)

    const stopAt = result === 'fail' ? FAIL_AT : result === 'blocked' ? BLOCK_AT : STAGES.length
    for (let i = 1; i <= stopAt; i++) later(() => setStage(i), i * STEP_MS)
    later(() => finish(result, consoleId), (stopAt + (result === 'success' ? 0 : 1)) * STEP_MS)
  }

  const finish = (result: Outcome, consoleId: number) => {
    setEnded(result)
    setMessages((list) => list.map((m) => (m.id === consoleId ? { ...m, text: result === 'success' ? 'Build finished' : 'Build stopped' } : m)))
    if (result === 'fail') {
      // C1b steps 2 and 3: refund, then explain.
      setCredits(credits) // back to the balance before step 9
      setFailedOnce(true)
      push({ kind: 'error', text: "We couldn't finish this build", body: `${FAIL_REASON} ${BUILD_COST} credits refunded.`, flow: 'C1b', step: '2 to 3, refund and explain' })
      later(() => setPhase('chat'), STEP_MS)
      return
    }
    if (result === 'blocked') {
      // C1c steps 2 to 4: flagged to admin (no screen), message, back in the chat.
      push({ kind: 'error', text: 'This build was blocked', body: POLICY_REASON, flow: 'C1c', step: '3, blocked with the policy reason' })
      setBlockedOpen(true)
      later(() => setPhase('chat'), STEP_MS)
      return
    }
    const next = version + 1
    setVersion(next)
    addCheckpoint({ version: next, label: 'First playable build', at: Date.now() })
    setPhase('built')
    push({ kind: 'result', text: 'Your game is ready', flow: 'C1', step: '12, result card', version: next })
    if (remix) {
      addProject({ id: projectId, name: name ?? 'Untitled game', version: next, remixOf: remix.gameId })
      push({ kind: 'system', text: `Lineage linked to ${remix.title} by @${remix.handle}`, flow: 'C6', step: '7, END: remix saved as draft v1, lineage linked' })
    }
  }

  /* ---------- C3 Iterate on a game ---------- */

  // Steps 3 to 5: the user asks for a change; SNAP checks whether it breaks core mechanics.
  const askForChange = (text: string, v = version, game = name ?? 'your game', balance = credits, forkedFor = false, byTest = false) => {
    const flagged = triggersBlock(text)
    push({ kind: 'user', text, flow: forkedFor ? 'C4' : 'C3', step: forkedFor ? 'END: keeps building, the change this variation was forked for' : '3, asks for a change', flagged, test: byTest })
    setThinking(true)
    later(() => {
      setThinking(false)
      const reason = forkedFor ? null : breaks(text)
      if (reason)
        push({ kind: 'bot', text: forkSuggestion(game), fork: text, flow: 'C3', step: `4 to 5, breaking (${reason}): suggest C4 Fork a variation` })
      else iterate(text, flagged, v, balance)
    }, THINKING_MS)
  }

  /* ---------- P3 Update a live game ---------- */

  // Steps 4 and 5: the change is checked against the canon first (P3b), before anything is built.
  const askLiveChange = (text: string, forceConflict = false, byTest = false) => {
    push({ kind: 'user', text, flow: 'P3', step: '4, asks for a change or bug fix', flagged: triggersBlock(text), test: byTest })
    setThinking(true)
    later(() => {
      setThinking(false)
      if (forceConflict || conflictsWithCanon(text))
        push({ kind: 'bot', text: CONFLICT_TEXT, conflict: text, flow: 'P3b', step: '1 to 2, the change conflicts with the canon' })
      else readyToBuild(text)
    }, THINKING_MS)
  }

  const readyToBuild = (change: string, kept = false) =>
    push({
      kind: 'bot',
      text: `Ready to build as a new version. Players keep v${review?.liveVersion ?? version} until this one goes live.`,
      ready: { change, kept },
      flow: 'P3',
      step: '5, a new checkpoint; Build checks bug fix or gameplay change',
    })

  // Build: classify, then run the pipeline. A kept canon conflict is always a gameplay change.
  const buildLive = (change: string, kept?: boolean) => iterate(change, triggersBlock(change), version, credits, kept ? 'feature' : classify(change))

  // Step 5, No: the Build Console takes over the panel, runs the pipeline and saves a checkpoint.
  const iterate = (change: string, flagged: boolean, v = version, balance = credits, kind?: UpdateKind) => {
    // Credit check before the update starts, as in C1 (M2b).
    if (balance < UPDATE_COST) {
      setNoCredits(UPDATE_COST)
      return
    }
    setRateLimited(false)
    if (overCap(persona)) return setRateLimited(true)
    recordBuild()
    setNoCredits(null)
    setCredits(balance - UPDATE_COST)
    push({ kind: 'system', text: `${UPDATE_COST} credits used`, flow: 'C3', step: '5, No: deduct credits (5, placeholder)' })
    // The C1c security check applies to updates too (keywords since the last build).
    const blocked = flagged || messages.some((m) => m.kind === 'user' && m.id > lastBuildAt.current && m.flagged)
    lastBuildAt.current = nextId.current
    // A new checkpoint always gets the next number, even when an older one was restored (C5).
    const next = Math.max(v, ...checkpointsRef.current.map((c) => c.version)) + 1
    const consoleId = push({
      kind: 'console',
      text: 'Updating your game',
      flow: 'C3',
      step: '5, No: Build Console takes over the panel',
      lines: [
        `Change: ${change}`,
        ...skills.map((sid) => `Using Boost: ${itemById(sid)?.title ?? sid}`),
        ...(kind ? [kind === 'fix' ? 'Checked: a bug fix, no change to gameplay or canon' : 'Checked: a gameplay change, needs review'] : []),
        'Keeping the game canon',
        'Re-running the tests',
        `Saving checkpoint v${next}`,
      ],
    })
    setMaximized(false)
    setPhase('building')
    setEnded(null)
    setStage(0)
    setPacking(next)
    const stopAt = blocked ? BLOCK_AT : STAGES.length
    for (let i = 1; i <= stopAt; i++) later(() => setStage(i), i * STEP_MS)
    later(() => {
      setEnded(blocked ? 'blocked' : 'success')
      setMessages((list) => list.map((m) => (m.id === consoleId ? { ...m, text: blocked ? 'Build stopped' : 'Update finished' } : m)))
      if (blocked) {
        push({ kind: 'error', text: 'This build was blocked', body: POLICY_REASON, flow: 'C1c', step: '3, blocked with the policy reason' })
        setBlockedOpen(true)
        later(() => setPhase('chat'), STEP_MS)
        return
      }
      setVersion(next)
      addCheckpoint({ version: next, label: change, at: Date.now(), kind })
      addProject({ id: projectId, name: name ?? 'Untitled game', version: next, parentId: parent?.id })
      push({ kind: 'system', text: `Checkpoint v${next} saved to version history`, flow: kind ? 'P3' : 'C3', step: kind ? '5, build, check against the canon, re-run tests' : '5, checkpoint saved (no screen)' })
      setPhase('preview') // gameplay panel updates
      // P3 on a live game: a bug fix goes live straight away; a gameplay change goes through review (P1).
      if (kind && review?.status === 'live') {
        // Only if everything on top of the live version is a bug fix: a fix built on an unapproved
        // gameplay change (in review, or returned) would carry that change live with it.
        const route = review.liveVersion ? routeFor(next, review.liveVersion, checkpointsRef.current) : kind
        if (kind === 'fix' && route === 'feature')
          push({
            kind: 'bot',
            text: `v${next} is a bug fix, but it's built on a gameplay change that hasn't been approved yet, so it goes through review too.`,
            flow: 'P3',
            step: '7, a fix on top of an unapproved change: submit for review (P1)',
          })
        if (route === 'feature' && kind === 'fix') later(() => setSubmitOpen(true), THINKING_MS)
        else if (kind === 'fix') {
          addProject({ id: projectId, name: name ?? 'Untitled game', version: next, parentId: parent?.id, review: { ...review, liveVersion: next, pending: undefined } })
          push({ kind: 'system', text: UPDATE_LIVE, flow: 'P3', step: `9, bug fix: no review, v${next} replaces v${review.liveVersion}` })
        } else {
          push({
            kind: 'bot',
            text: `v${next} changes how the game plays, so it goes through review before players get it. v${review.liveVersion} stays live and playable until then.`,
            flow: 'P3',
            step: '7, gameplay change: submit for review (P1)',
          })
          later(() => setSubmitOpen(true), THINKING_MS)
        }
      }
    }, (stopAt + (blocked ? 1 : 0)) * STEP_MS)
  }

  // Keep the draft so it can be opened again from the sidebar (C3 step 1).
  useEffect(() => {
    if (!name || (!version && !remix && !keptEarly)) return
    saveDraft(projectId, { name, version, messages, snap, parent, checkpoints, remix, played })
  }, [projectId, name, version, messages, snap, parent, checkpoints, remix, played, keptEarly])

  /* ---------- P1 Submit for review ---------- */

  const review = projects.find((p) => p.id === projectId)?.review

  // Steps 1 to 4: Submit for review under the preview. Creator plan? Played through once? Then the modal.
  const submitForReview = () => {
    if (persona !== 'creator') {
      navigate('/upgrade', {
        state: {
          returnTo: location.pathname,
          resume: { kind: 'submit' },
          reason: 'Submitting for review is on the Creator plan',
        } satisfies UpgradeState,
      })
      return
    }
    if (!playedRef.current) {
      // P1b: finish the game once before submitting.
      push({ kind: 'bot', text: 'Finish your game once before submitting.', flow: 'P1b', step: '2, finish your game once' })
      setMustPlay(true)
      setMaximized(false)
      setPhase('preview')
      return
    }
    setSubmitOpen(true)
  }

  // P1b steps 3 to 5: plays through to an end state (mock), marked self-validated, back to P1.
  const finishPlaythrough = () => {
    setPlayed(true)
    setMustPlay(false)
    push({ kind: 'system', text: 'Game finished once: ready to submit', flow: 'P1b', step: '3 to 5, played to an end state, self-validated, back to P1' })
    later(() => setSubmitOpen(true), THINKING_MS)
  }

  // D1: a live, public game is in the public Library (and stays there across persona switches).
  useEffect(() => {
    if (review?.status !== 'live' || review.visibility !== 'public' || !review.liveVersion) return
    publish({
      id: projectId,
      title: name ?? 'Untitled game',
      items: snap?.items ?? [],
      prompts: messages.filter((m) => m.kind === 'user').map((m) => m.text).slice(0, 6),
      remixOf: remix?.gameId,
      liveVersion: review.liveVersion,
      plays: review.plays ?? 0,
      at: review.at,
    })
  }, [review, projectId, name, snap, messages, remix])

  /* ---------- P2a Approved / P2c Blocked (mock review outcome) ---------- */

  // P2a: review passes, notify by email and in the activity panel (no screen), then Game is live.
  const reviewPasses = () => {
    if (!review) return
    push({ kind: 'system', text: "Review passed: we've emailed you and added it to your activity", flow: 'P2a', step: '2, notify by email and in the activity panel (no screen)' })
    // An update (P3) or a resubmitted earlier version (P4): it replaces the live build.
    if (review.status === 'live' && review.pending) {
      const was = review.liveVersion
      const now = review.pending.version
      addProject({ id: projectId, name: title, version, parentId: parent?.id, review: { ...review, liveVersion: now, pending: undefined } })
      push({ kind: 'system', text: now < (was ?? 0) ? EARLIER_LIVE : UPDATE_LIVE, flow: now < (was ?? 0) ? 'P4' : 'P3', step: `v${now} replaces v${was} as the live build` })
      // P3c: a gameplay update (it went through review) that goes live on a game with results: offer a reset.
      if (now > (was ?? 0)) offerReset()
      return
    }
    addProject({ id: projectId, name: title, version, parentId: parent?.id, review: { ...review, status: 'live', plays: 0, liveVersion: version } })
    setLiveOpen(true)
  }

  // P3c: only when there is something on either board to reset (B5 doesn't reset an empty board).
  const offerReset = () => {
    const resetAt = social.resets[projectId]
    const live = sinceReset(social.matches, projectId, resetAt)
    const empty = playerBoard(projectId, live, me, resetAt !== undefined).length === 0 && botBoard(projectId, live, me, getBots(), resetAt !== undefined).length === 0
    if (!empty) later(() => setResetPrompt(true), THINKING_MS)
  }

  // P2c: review finds a policy violation, flag to admin and notify (no screen), then the message.
  const reviewBlocks = () => {
    if (!review) return
    // An update or resubmission: blocked, and the live build is untouched.
    if (review.status === 'live' && review.pending) {
      addProject({ id: projectId, name: title, version, parentId: parent?.id, review: { ...review, pending: { ...review.pending, status: 'blocked', reason: BLOCK_REASON } } })
      push({ kind: 'error', text: 'Your game was blocked', body: `${BLOCK_REASON} v${review.liveVersion} is still live.`, flow: 'P2c', step: '2 to 3, update blocked, the live build is untouched' })
      setBlockedOpen2(true)
      return
    }
    addProject({ id: projectId, name: title, version, parentId: parent?.id, review: { ...review, status: 'blocked', reason: BLOCK_REASON } })
    push({ kind: 'error', text: 'Your game was blocked', body: BLOCK_REASON, flow: 'P2c', step: '2 to 3, flagged to admin, creator notified' })
    setBlockedOpen2(true)
  }

  // P4 (and any draft newer than the live one): make the active version live. Only bug fixes in between go
  // live after a quick check; any gameplay change goes through review.
  const submitAgain = () => {
    if (!review?.liveVersion) return
    const route = routeFor(version, review.liveVersion, checkpointsRef.current)
    if (route === 'feature') return setSubmitOpen(true)
    const earlier = version < review.liveVersion
    addProject({ id: projectId, name: title, version, parentId: parent?.id, review: { ...review, liveVersion: version, pending: undefined } })
    push({
      kind: 'system',
      text: earlier ? EARLIER_LIVE : UPDATE_LIVE,
      flow: earlier ? 'P4' : 'P3',
      step: earlier ? '5 to 7, submits again, AI quick check, earlier version live' : '8 to 9, AI quick check, live',
    })
  }

  // P2b: returned with reasons. Not live, not blocked: the notes are shown and the work is kept (step 4).
  // A live game's returned update leaves the live build as it is.
  const reviewReturns = () => {
    if (!review) return
    push({ kind: 'system', text: "Review returned it with notes: we've emailed you and added it to your activity", flow: 'P2b', step: '2, notify by email and in the activity panel (no screen)' })
    if (review.status === 'live' && review.pending) {
      addProject({ id: projectId, name: title, version, parentId: parent?.id, review: { ...review, pending: { ...review.pending, status: 'returned', notes: RETURN_NOTES } } })
      push({ kind: 'returned', text: `v${review.pending.version} was returned with reasons. v${review.liveVersion} is still live.`, notes: RETURN_NOTES, flow: 'P2b', step: '3 to 4, reasons shown, work preserved; the live build is untouched' })
      return
    }
    addProject({ id: projectId, name: title, version, parentId: parent?.id, review: { ...review, status: 'returned', notes: RETURN_NOTES } })
    push({ kind: 'returned', text: `${title} was returned with reasons before going live.`, notes: RETURN_NOTES, flow: 'P2b', step: '3 to 4, reasons shown, work preserved' })
  }

  // Steps 6 to 9: queue every picked version for review, public and private alike.
  const submit = (sub: Submission) => {
    const at = Date.now()
    for (const r of submitRows) {
      if (!sub.ids.includes(r.id)) continue
      const current = projects.find((p) => p.id === r.id)?.review
      // Already live (P3 / P4): the new version waits in review; the live one is untouched.
      const next =
        current?.status === 'live'
          ? { ...current, pending: { version: r.version, status: 'in review' as const, at } }
          : { status: 'in review' as const, visibility: sub.visibility, emails: sub.emails, at, version: r.version }
      addProject({ id: r.id, name: r.name, version: r.version, parentId: r.forked ? root.id : undefined, review: next })
    }
    setSubmitOpen(false)
    push({ kind: 'system', text: "Submitted. We'll let you know when it's reviewed.", flow: 'P1', step: '7 to 8, queued for review, submitted' })
    setSubmitted(true)
  }

  /* ---------- C5 Restore from version history ---------- */

  // Step 1: open Version history. It takes the right panel, like Figma 1:1308.
  const openHistory = () => {
    setHistoryOpen(true)
    setRestoring(null)
    setMaximized(false)
  }
  const closeHistory = () => {
    setHistoryOpen(false)
    setRestoring(null)
  }

  // Steps 5 to 7: confirm, then the workspace shows the restored version.
  const restore = () => {
    if (restoring === null || restoring === version) return
    const picked = checkpointsRef.current.find((c) => c.version === restoring)
    setVersion(restoring)
    setPacking(restoring)
    addProject({ id: projectId, name: name ?? 'Untitled game', version: restoring, parentId: parent?.id })
    push({ kind: 'system', text: `Restored v${restoring}${picked ? ` (${when(picked.at)})` : ''}. It is now the active build.`, flow: 'C5', step: '6, workspace shows the restored version' })
    setHistoryOpen(false)
    setRestoring(null)
    setEnded(null)
    setPhase('preview')
  }

  /* ---------- C4 Fork a variation ---------- */

  const root = { id: parent?.id ?? projectId, name: parent?.name ?? name ?? 'Untitled game' }

  // Steps 1 to 3: Fork (or SNAP's suggestion accepted), then the variation limit check.
  const startFork = (change?: string) => {
    forkChange.current = change ?? null
    setForking(underLimit(persona, projects, rootOf({ parent }, projectId)) ? 'name' : 'limit')
  }

  // Step 4 and 5: create the variation with the game canon copied, then open its chat.
  const createFork = (variationName: string) => {
    const from: Draft = { name: name ?? 'Untitled game', version, messages, snap, parent, checkpoints }
    // The project itself joins the list too, so the sidebar and the limit count see it.
    addProject({ id: projectId, name: from.name, version, parentId: parent?.id })
    const made = createVariation({ name: variationName, from, fromVersion: version, root })
    addProject({ id: made.id, name: variationName, version: 1, parentId: root.id })
    setForking(null)
    navigate(`/project/${made.id}`, { state: forkChange.current ? { change: forkChange.current } : undefined })
  }

  // Step 13 and 14: play in the preview panel, saved as draft v1.
  const playNow = () => {
    setPhase('preview')
    const saved = `Saved as draft v${version}`
    if (messages.some((m) => m.text === saved)) return
    addProject({ id: projectId, name: name ?? 'Untitled game', version })
    push({ kind: 'system', text: saved, flow: 'C1', step: '14, saved as draft v1' })
  }

  // TEST jump links. `demo=building` starts the build as soon as the pre-filled chat is ready; `fork=name` opens the C4
  // name-your-variation popup (or M3's limit popup when the project already has 3 variations); `panel=history|restore`
  // opens Version history (C5), with an older version picked for `restore`. Each waits until the screen has what it needs.
  const autoBuild = params.get('demo') === 'building'
  const wantsFork = params.get('fork') === 'name' || params.get('fork') === 'created'
  const wantsPanel = params.get('panel')
  const jumped = useRef({ build: false, fork: false, panel: false, restore: false })
  useEffect(() => {
    if (autoBuild && snap && phase === 'chat' && version === 0 && !jumped.current.build) {
      jumped.current.build = true
      build()
    }
    const seeded = params.get('variations') !== '3' || projects.filter((p) => p.parentId).length >= 2
    if (wantsFork && version > 0 && seeded && !jumped.current.fork) {
      jumped.current.fork = true
      // `created` goes on to make the variation and open its chat; `name` stops at the popup.
      if (params.get('fork') === 'created') createFork('Night Edition')
      else startFork()
    }
    if (wantsPanel && version > 0 && checkpoints.length > 1 && !jumped.current.panel) {
      jumped.current.panel = true
      openHistory()
      if (wantsPanel === 'restore' || wantsPanel === 'restored') setRestoring(checkpoints[checkpoints.length - 2].version)
    }
    // `restored` goes on to confirm the restore once the older version is picked.
    if (wantsPanel === 'restored' && restoring !== null && !jumped.current.restore) {
      jumped.current.restore = true
      restore()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap, phase, version, projects.length, checkpoints.length, restoring])

  // TEST jump links for D. Publish (`shot=`): each waits for the screen to have what it needs, then does the click or
  // clicks that lead to that screen, so the link lands on the result.
  const shot = params.get('shot')
  const shotStep = useRef(0)
  useEffect(() => {
    if (!shot || (version === 0 && shot !== 'offtopic' && shot !== 'retype')) return
    const step = shotStep.current
    const live = review?.status === 'live'
    const waiting = review?.status === 'in review'
    const example = (id: string) => LIVE_EXAMPLES.flatMap((g) => g.items).find((i) => i.id === id)!
    const readyMsg = messages.find((m) => m.ready)
    if (shot === 'retype' && step === 0 && snap) {
      // C1d: the user changes SNAP's suggested game type and scoring.
      shotStep.current = 1
      send('Make it two player, ranked by fastest time', snap)
    } else if ((shot === 'attach' || shot === 'attached') && step === 0 && version > 0) {
      // D4c: the Attach a Boost picker, or (attached) the Boost already picked and in the build context.
      shotStep.current = 1
      if (shot === 'attach') setSkillPicker(true)
      else {
        const pick = social.library.map((sid) => itemById(sid)).find((i) => i?.kind === 'skill')
        if (pick) {
          setSkills([pick.id])
          push({ kind: 'system', text: `Boost added to the build context: ${pick.title}`, flow: 'D4c', step: '2, add the Boost to the build context' })
        }
      }
    } else if (shot === 'offtopic' && step === 0 && (!draftId || version > 0)) {
      // M4a: a message that isn't about games (it still costs a credit).
      shotStep.current = 1
      send("What's the weather tomorrow?", snap)
    } else if (shot === 'submit' && step === 0) {
      shotStep.current = 1
      submitForReview()
    } else if (shot === 'approved' && waiting && step === 0) {
      shotStep.current = 1
      reviewPasses()
    } else if (shot === 'returned' && waiting && step === 0) {
      shotStep.current = 1
      reviewReturns()
    } else if (shot === 'blocked' && waiting && step === 0) {
      shotStep.current = 1
      reviewBlocks()
    } else if (['live-ask', 'live-fix', 'live-feature', 'live-approved', 'live-conflict'].includes(shot) && live && step === 0) {
      shotStep.current = 1
      const e = example(shot === 'live-conflict' ? 'first-to-50' : shot === 'live-feature' || shot === 'live-approved' ? 'sudden-death' : 'typo')
      askLiveChange(e.text, e.forceConflict, true)
    } else if ((shot === 'live-fix' || shot === 'live-feature' || shot === 'live-approved') && step === 1 && readyMsg && phase !== 'building') {
      shotStep.current = 2
      buildLive(readyMsg.ready!.change)
    } else if (shot === 'live-approved' && step === 2 && submitOpen) {
      // P1 from P3: submit the update, then the TEST review passes it.
      shotStep.current = 3
      submit({ ids: [projectId], visibility: 'public', emails: [] })
    } else if (shot === 'live-approved' && step === 3 && review?.pending?.status === 'in review') {
      shotStep.current = 4
      setSubmitted(false)
      reviewPasses()
    } else if (shot === 'undo-done' && live && checkpoints.length > 1 && step === 0) {
      shotStep.current = 1
      openHistory()
      setRestoring(checkpoints[0].version)
    } else if (shot === 'undo-done' && step === 1 && restoring !== null) {
      shotStep.current = 2
      restore()
    } else if (shot === 'undo-done' && step === 2 && review?.liveVersion && version < review.liveVersion && phase === 'preview') {
      shotStep.current = 3
      submitAgain()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shot, version, snap, review?.status, review?.liveVersion, review?.pending?.status, submitOpen, restoring, phase, messages.length, checkpoints.length])

  if (persona === 'guest') return <Navigate to="/chat" replace />
  if (draftId && !name && !loadDraft(draftId) && draftId !== SEED.id) return <Navigate to="/dashboard" replace />

  const lastFinalId = [...messages].reverse().find((m) => m.final)?.id
  const lastResultId = [...messages].reverse().find((m) => m.kind === 'result')?.id
  const lastBotId = [...messages].reverse().find((m) => m.kind === 'bot')?.id
  const busy = thinking || phase === 'building'
  const drafting = version > 0
  const title = name ?? 'Untitled game'
  const variationCount = countVariations(projects, root.id)
  const lines = (snap?.items ?? []).map((i) => i.label + ': ' + i.value)

  const panel = historyOpen ? (
    <div className={styles.panel}>
      <Annotation flow="C5" step={restoring === null ? '2, list of major checkpoints' : '3, selects a checkpoint; 5, confirm with Restore this version'} />
      <VersionHistory
        checkpoints={checkpoints}
        active={version}
        live={review?.status === 'live' ? review.liveVersion : undefined}
        selected={restoring}
        onSelect={(v) => setRestoring(v === version ? null : v)}
        onRestore={restore}
        onClose={closeHistory}
      />
    </div>
  ) : (
    // The console stays up after a stopped build until the user writes again, so the failed step can be read.
    phase === 'building' || ended ? (
      <div className={styles.panel}>
        <Annotation flow="C1" step="10 to 11, build stages" />
        <BuildConsolePanel steps={stepsAt(stage, ended ?? 'success', ended !== null && ended !== 'success', packing)} />
      </div>
    ) : (
      <div className={styles.panel}>
        <Annotation flow="C1" step="3 to 6, CANON checklist" />
        <CanonChecklist items={snap?.items ?? []} />
      </div>
    )
  )

  // P1 step 4: the project and all its variations, the game on screen picked first.
  const submitRows = [
    { id: root.id, name: root.id === projectId ? title : root.name, version: root.id === projectId ? version : (projects.find((p) => p.id === root.id)?.version ?? 1), forked: false },
    ...projects
      .filter((p) => p.parentId === root.id)
      .map((p) => ({ id: p.id, name: p.id === projectId ? title : p.name, version: p.id === projectId ? version : p.version, forked: true })),
  ]
  if (!submitRows.some((r) => r.id === projectId)) submitRows.push({ id: projectId, name: title, version, forked: Boolean(parent) })

  const newer = restoring === null ? 0 : checkpoints.filter((c) => c.version > restoring).length
  const picked = checkpoints.find((c) => c.version === restoring)

  return (
    <AppShell
      breadcrumb={[
        { label: 'My projects', onClick: () => navigate('/dashboard') },
        // A variation sits under its project, as in Figma 49:3376 ("My projects / Century / Test Matches").
        ...(parent ? [{ label: parent.name, onClick: () => navigate(`/project/${parent.id}`) }] : []),
        { label: title },
      ]}
      activeProject={name ? (parent?.id ?? projectId) : undefined}
      defaultCollapsed
      fill
    >
      <ChatLayout
        messageCount={messages.length + (thinking ? 1 : 0) + (phase === 'building' ? stage : 0)}
        scrollKey={`${phase}-${historyOpen ? `history-${restoring ?? ''}` : ''}`}
        title={
          <>
            <h1 className="t-page-title">
              {title}
            </h1>
            {version > 0 && (
              <span className={`t-small ${styles.draftLabel}`}>
                {/* The live version on show: just its status. Otherwise the draft number, then the status. */}
                {review?.status === 'live' && review.liveVersion === version && !review.pending
                  ? reviewLabel(review)
                  : `Draft v${version}${review ? ` · ${reviewLabel(review)}` : ''}`}
              </span>
            )}
          </>
        }
        titleExtra={
          version > 0 && (
            <span className={styles.history}>
              <span className="t-small">Version history</span>
              <IconButton icon="history" label="Version history" disabled={busy} onClick={() => (historyOpen ? closeHistory() : openHistory())} />
            </span>
          )
        }
        panel={panel}
        pane={
          phase === 'preview' && !historyOpen ? (
            <PreviewPane
              note={
                version > 1 ? (
                  <Annotation flow="C3" step={`5, gameplay panel updates (v${version}), END: plays the updated game`} />
                ) : draftId ? (
                  <Annotation flow="C3" step="2, chat with the gameplay panel" />
                ) : (
                  <Annotation flow="C1" step="13, game plays in the preview panel" />
                )
              }
              title={title}
              version={version}
              live={review?.status === 'live' ? review.liveVersion : undefined}
              art={remix ? gameById(remix.gameId)?.thumbnail : snap?.script === 'cricket' ? cricketTable : undefined}
              maximized={maximized}
              onToggleMaximize={() => setMaximized((m) => !m)}
              onClose={() => {
                setMaximized(false)
                setPhase('built')
              }}
              footer={
                review?.status === 'in review' ? (
                  <>
                    <span className="t-small">
                      In review ({review.visibility}), submitted {when(review.at)}
                    </span>
                    <TestButton onClick={reviewPasses}>Review passes (P2a)</TestButton>
                    <TestButton onClick={reviewReturns}>Review returns (P2b)</TestButton>
                    <TestButton onClick={reviewBlocks}>Review blocks (P2c)</TestButton>
                  </>
                ) : review?.status === 'returned' ? (
                  <>
                    <Annotation flow="P2b" step="5 to 6, fix it in the chat, then resubmit via P1" />
                    <span className="t-small">
                      {version === review.version
                        ? `Returned with ${review.notes?.length ?? 0} notes. Make the changes, then submit again.`
                        : `v${version} has your changes.`}
                    </span>
                    <Button size="sm" disabled={busy || version === review.version} onClick={submitForReview}>
                      Submit for review
                    </Button>
                  </>
                ) : review?.status === 'live' ? (
                  <>
                    <span className="t-small">{reviewLabel(review)}</span>
                    {review.pending?.status === 'in review' && (
                      <>
                        <TestButton onClick={reviewPasses}>Review passes (P2a)</TestButton>
                        <TestButton onClick={reviewReturns}>Review returns (P2b)</TestButton>
                        <TestButton onClick={reviewBlocks}>Review blocks (P2c)</TestButton>
                      </>
                    )}
                    {/* Not the version that was just blocked (it needs changes first), and nothing already in review. */}
                    {review.pending?.status !== 'in review' && version !== review.liveVersion && review.pending?.version !== version && (
                      <>
                        <Annotation flow="P4" step="5, submits again (restored or newer version)" />
                        <Button size="sm" disabled={busy} onClick={submitAgain}>
                          Submit this version
                        </Button>
                      </>
                    )}
                    <Button size="sm" variant="secondary" onClick={() => setLiveOpen(true)}>
                      Share
                    </Button>
                  </>
                ) : review?.status === 'blocked' ? (
                  <span className="t-small">Blocked: not published. {review.reason}</span>
                ) : (
                  <>
                    {mustPlay && (
                      <TestButton onClick={finishPlaythrough}>Play through to the end</TestButton>
                    )}
                    <Annotation flow="P1" step="1, Submit for review under the preview" />
                    <Button size="sm" disabled={busy} onClick={submitForReview}>
                      Submit for review
                    </Button>
                  </>
                )
              }
            />
          ) : undefined
        }
        composer={
          <Composer
            disabled={busy}
            onSend={(text) => send(text, snap)}
            onBuild={lastFinalId && phase === 'chat' && !drafting ? build : undefined}
            onUpload={() => navigate('/project/upload')}
            onAttachSkill={() => setSkillPicker(true)}
            initialText={carried}
            placeholder={
              drafting
                ? 'Ask for a change...'
                : remix && !messages.some((m) => m.kind === 'user')
                  ? 'Describe your changes...'
                  : messages.length
                    ? undefined
                    : 'Describe the game you want to make...'
            }
          />
        }
      >
        <Annotation flow="C1" step="3, project chat opens" />
        {/* P3 steps 2 and 3: a live game's chat. The live build stays playable; changes become new versions. */}
        {review?.status === 'live' && (
          <div className={styles.item}>
            <Annotation flow="P3" step="1 to 3, live game: Update this game, the live version stays playable" />
            <Banner
              tone="success"
              title={`${title} is live (v${review.liveVersion})`}
              action={
                <Button size="sm" variant="secondary" onClick={() => document.querySelector<HTMLTextAreaElement>('textarea')?.focus()}>
                  Update this game
                </Button>
              }
            >
              Changes you ask for here become a new version. Players keep v{review.liveVersion} until a new one goes live.
            </Banner>
          </div>
        )}

        {/* C6 step 4: the remix banner opens the chat. */}
        {remix && (
          <div className={styles.item}>
            <Annotation flow="C6" step="4, Remixing banner" />
            <Banner
              tone="info"
              title={`Remixing ${remix.title} by @${remix.handle}`}
              action={
                <Button size="sm" variant="secondary" onClick={() => navigate(`/game/${remix.gameId}`)}>
                  View original
                </Button>
              }
            />
          </div>
        )}
        {messages.length === 0 && !thinking && (
          <p className="t-body-lg t-body-color">Describe your game idea and SNAP will shape it into a prompt.</p>
        )}

        {messages.map((m) => {
          const note = <Annotation flow={m.flow} step={m.step} />
          if (m.kind === 'system')
            return (
              <div key={m.id} className={styles.item}>
                {note}
                <SystemMessage>{m.text}</SystemMessage>
              </div>
            )
          if (m.kind === 'user')
            return (
              <div key={m.id} className={`${styles.item} ${styles.user}`}>
                {note}
                {m.flagged && <Annotation flow="C1c" step="1, keyword flagged: the next Build is blocked" />}
                {m.test && <TestNote>Sent for you by the launcher's test scenario.</TestNote>}
                <UserBubble>{m.text}</UserBubble>
              </div>
            )
          if (m.kind === 'console') {
            const done = !RUNNING.includes(m.text)
            const own = m.lines ?? lines
            const ownDone = Math.floor((stage / STAGES.length) * own.length)
            return (
              <div key={m.id} className={styles.item}>
                {note}
                <BuildConsoleMessage
                  title={m.text}
                  elapsed={elapsed(stage)}
                  running={!done}
                  stopped={m.text === 'Build stopped'}
                  lines={own.map((text, i) => ({ text, done: done ? ended === 'success' || m.text === 'Update finished' || i < ownDone : i < ownDone }))}
                />
              </div>
            )
          }
          if (m.kind === 'returned')
            return (
              <div key={m.id} className={styles.item}>
                {note}
                <Banner tone="warning" title="Returned with reasons">
                  <span className={styles.restoreBody}>
                    <span>{m.text}</span>
                    <ul className={styles.notes}>
                      {m.notes?.map((n) => (
                        <li key={n}>{n}</li>
                      ))}
                    </ul>
                    <span>Your work is saved. Make the changes here, then submit again.</span>
                  </span>
                </Banner>
              </div>
            )
          if (m.kind === 'error')
            return (
              <div key={m.id} className={styles.item}>
                {note}
                <Banner tone="error" title={m.text}>
                  <span>
                    {m.body}
                  </span>
                </Banner>
                {m.flow === 'C1c' && <Annotation flow="C1c" step="4 to 5, back in the chat" />}
                {m.flow === 'C1b' && <Annotation flow="C1b" step="4, revise the prompt, then Go to C3" />}
              </div>
            )
          if (m.kind === 'result')
            return (
              <div key={m.id} className={styles.item}>
                {note}
                <ResultCard
                  title={title}
                  version={m.version ?? version}
                  playing={phase === 'preview' && m.id === lastResultId}
                  onPlay={playNow}
                />
              </div>
            )
          const isFinal = m.final && m.id === lastFinalId && snap
          return (
            <div key={m.id} className={styles.item}>
              {note}
              <BotBubble
                extra={
                  isFinal ? (
                    <FinalPrompt
                      lines={finalPrompt(snap!.items)}
                      action={
                        <span className={styles.buildRow}>
                          <span className={`t-small ${styles.estimate}`}>
                            Estimated {ESTIMATE.low} to {ESTIMATE.high} credits
                          </span>
                          {phase === 'chat' && !drafting && (
                            <span className={styles.buildButton}>
                              <Annotation flow="C1" step={failedOnce ? '8, Build again' : 8} />
                              <Button onClick={build}>Build</Button>
                            </span>
                          )}
                        </span>
                      }
                    />
                  ) : undefined
                }
                choices={
                  m.conflict && m.id === lastBotId && !busy && !answered.includes(m.id) ? (
                    <>
                      <Button
                        size="sm"
                        onClick={() => {
                          setAnswered((a) => [...a, m.id])
                          push({ kind: 'user', text: 'Keep the change', flow: 'P3b', step: '3, keeps the change' })
                          readyToBuild(m.conflict!, true)
                        }}
                      >
                        Keep the change
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setAnswered((a) => [...a, m.id])
                          push({ kind: 'user', text: 'Adjust', flow: 'P3b', step: '3, adjusts the change' })
                          push({ kind: 'bot', text: "OK. Tell me how you'd like to change it instead.", flow: 'P3b', step: '4, back to P3' })
                        }}
                      >
                        Adjust
                      </Button>
                    </>
                  ) : m.ready && m.id === lastBotId && !busy && !answered.includes(m.id) ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        setAnswered((a) => [...a, m.id])
                        buildLive(m.ready!.change, m.ready!.kept)
                      }}
                    >
                      Build
                    </Button>
                  ) : m.fork && m.id === lastBotId && !busy && !answered.includes(m.id) ? (
                    <>
                      <Button
                        size="sm"
                        onClick={() => {
                          setAnswered((a) => [...a, m.id])
                          startFork(m.fork)
                        }}
                      >
                        Fork it
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setAnswered((a) => [...a, m.id])
                          iterate(m.fork!, triggersBlock(m.fork!))
                        }}
                      >
                        Just tweak this one
                      </Button>
                    </>
                  ) : m.id === lastBotId && !busy && m.choices
                    ? m.choices.map((c) => (
                        <TestButton key={c} onClick={() => send(c, snap)}>
                          {c}
                        </TestButton>
                      ))
                    : undefined
                }
              >
                {m.text}
              </BotBubble>
            </div>
          )
        })}

        {thinking && <TypingBubble />}

        {scenario && !(failedOnce && params.get('outcome') === 'fail') && <TestNote>{scenario}</TestNote>}

        {remix && !drafting && !busy && phase === 'chat' && (
          <TestPanel label="Test changes">
            <Annotation flow="C6" step="5, describe your changes (test examples)" />
            <div className={styles.exampleRow}>
              {REMIX_CHANGES.map((e) => (
                <TestButton key={e.id} onClick={() => send(e.text, snap)}>
                  {e.label}
                </TestButton>
              ))}
            </div>
          </TestPanel>
        )}

        {drafting && !busy && !historyOpen && review?.status === 'live' && (
          <TestPanel label="Test changes on a live game">
            <Annotation flow="P3" step="4, try a change (pre-classified for testing)" />
            {LIVE_EXAMPLES.map((group) => (
              <div key={group.group} className={styles.exampleRow}>
                <span className={`t-small ${styles.exampleLabel}`}>{group.group}</span>
                {group.items.map((e) => (
                  <TestButton key={e.id} onClick={() => askLiveChange(e.text, e.forceConflict, true)}>
                    {e.label}
                  </TestButton>
                ))}
              </div>
            ))}
          </TestPanel>
        )}

        {drafting && !busy && !historyOpen && review?.status !== 'live' && (
          <TestPanel label="Test changes">
            <Annotation flow="C3" step="3, try a change (pre-classified for testing)" />
            {[
              { label: 'Non-breaking', list: NON_BREAKING },
              { label: 'Breaking', list: BREAKING },
            ].map((group) => (
              <div key={group.label} className={styles.exampleRow}>
                <span className={`t-small ${styles.exampleLabel}`}>{group.label}</span>
                {group.list.map((e) => (
                  <TestButton key={e.id} onClick={() => send(e.text, snap)} title={e.why}>
                    {e.label}
                  </TestButton>
                ))}
              </div>
            ))}
          </TestPanel>
        )}

        {/* C5 step 4: the warning once a checkpoint is picked (Figma 1:1308 restore notice). */}
        {historyOpen && picked && (
          <div className={styles.item}>
            <Annotation flow="C5" step="4, restoring makes this the active build" />
            <Banner tone="warning" title={`Restoring version: v${picked.version}, ${when(picked.at)}`}>
              <span className={styles.restoreBody}>
                <span>Restoring makes this the active build.</span>
                <span className={`t-small ${styles.restoreNote}`}>
                  {newer ? `Ignores ${newer} newer ${newer === 1 ? 'update' : 'updates'}` : 'This is the newest checkpoint'}
                </span>
              </span>
            </Banner>
          </div>
        )}

        {/* M2a steps 2 to 4: balance checked after each action; low: banner with Upgrade (Starter), or keep building. */}
        {noCredits === null && credits > 0 && credits <= LOW_CREDIT_THRESHOLD && lowHiddenAt !== credits && (
          <div className={styles.item}>
            <Annotation flow="M2a" step="3 to 4, low-credit banner: upgrade, or keep building" />
            <Banner
              tone="warning"
              title={`${credits} credits left`}
              action={
                <span className={styles.bannerActions}>
                  {persona === 'starter' && (
                    <Button size="sm" onClick={() => upgradeFor(`${credits} credits left`)}>
                      Upgrade
                    </Button>
                  )}
                  <Button size="sm" variant="secondary" onClick={() => setLowHiddenAt(credits)}>
                    Keep building
                  </Button>
                </span>
              }
            >
              {persona === 'starter' ? 'Creator comes with a monthly credit allowance.' : 'Your credits top up with your next monthly allowance.'}
            </Banner>
          </div>
        )}

        {/* M2b steps 2 to 4: checked before the build starts, so a build never stops halfway. Upgrade or save for later. */}
        {noCredits !== null && (
          <div className={styles.item}>
            <Annotation flow="M2b" step="3 to 4, not enough credits: upgrade or save for later" />
            <Banner
              tone="error"
              title={drafting ? 'Not enough credits for this update' : 'Not enough credits for this build'}
              action={
                <span className={styles.bannerActions}>
                  {persona === 'starter' && (
                    <Button size="sm" onClick={() => upgradeFor(drafting ? 'Not enough credits for this update' : 'Not enough credits for this build')}>
                      Upgrade
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      keepDraft()
                      setNoCredits(null)
                      toast('success', 'Draft saved')
                    }}
                  >
                    Save for later
                  </Button>
                </span>
              }
            >
              <span>
                {drafting ? `You have ${credits} credits. This update uses ${noCredits}.` : `You have ${credits} credits. This build can use up to ${noCredits}.`}
              </span>
            </Banner>
          </div>
        )}

        {/* M4b steps 2 to 4: fair-usage limit, checked before a build starts. Creators get a higher cap. */}
        {rateLimited && (
          <div className={styles.item}>
            <Annotation flow="M4b" step={persona === 'starter' ? '3 to 4, on Starter: upgrade, or wait for the reset' : '3, Creator: wait for the reset'} />
            <Banner
              tone="warning"
              title="You've been on a roll! Take a breather. You can build again in 20 minutes."
              action={
                persona === 'starter' ? (
                  <Button size="sm" onClick={() => upgradeFor('Creators get a higher fair-usage limit')}>
                    Upgrade
                  </Button>
                ) : undefined
              }
            >
              {persona === 'starter'
                ? `Starter allows ${USAGE_CAP.starter} builds an hour. Creator allows ${USAGE_CAP.creator}.`
                : `Creator allows ${USAGE_CAP.creator} builds an hour.`}
            </Banner>
          </div>
        )}

        {/* Prototype only: credit and usage states for M2a, M2b, M4a and M4b. */}
        <TestPanel label="Credits and limits">
          <span className="t-small">
            Balance {credits}. Builds this hour {usageCount()} of {USAGE_CAP[persona]}.
          </span>
          <div className={styles.exampleRow}>
            <TestButton onClick={() => { setCredits(12); setLowHiddenAt(null) }}>Set 12 credits (M2a)</TestButton>
            <TestButton onClick={() => setCredits(3)}>Set 3 credits (M2b)</TestButton>
            <TestButton onClick={() => setCredits(persona === 'creator' ? 500 : 100)}>Refill credits</TestButton>
            {!busy && <TestButton onClick={() => send("What's the weather tomorrow?", snap)}>Off-topic message (M4a)</TestButton>}
            <TestButton onClick={() => { fillToCap(persona); setRateLimited(false) }}>Use up this hour's builds (M4b)</TestButton>
            <TestButton onClick={() => { clearUsage(); setRateLimited(false) }}>Reset builds this hour</TestButton>
          </div>
        </TestPanel>
      </ChatLayout>

      <ProjectLimitModal
        open={projectLimit}
        onClose={() => {
          setProjectLimit(false)
          navigate('/dashboard')
        }}
        onUpgrade={() => navigate('/upgrade', { state: { returnTo: '/project/new' } satisfies UpgradeState })}
        onManage={() => {
          const first = projects.find((p) => !p.parentId)
          navigate(first ? `/projects/${first.id}` : '/dashboard')
        }}
      />

      {/* D4c: attach a Boost from the user's library; it joins the build context, then build as in C3. */}
      <Modal open={skillPicker} onClose={() => setSkillPicker(false)} title="Attach a Boost" body="Boosts in your library. The next build uses the one you attach.">
        <Annotation flow="D4c" step="1 to 2, attach a Boost, add it to the build context" />
        {social.library.map((sid) => itemById(sid)).filter((i) => i?.kind === 'skill').length === 0 ? (
          <>
            <p className="t-body t-body-color">Your library has no Boosts yet.</p>
            <Button fullWidth onClick={() => navigate('/library?tab=skills')}>
              Browse Boosts
            </Button>
          </>
        ) : (
          social.library
            .map((sid) => itemById(sid))
            .filter((i) => i?.kind === 'skill')
            .map((i) => (
              <Button
                key={i!.id}
                variant="secondary"
                fullWidth
                icon="skill"
                disabled={skills.includes(i!.id)}
                onClick={() => {
                  setSkills((l) => [...l, i!.id])
                  setSkillPicker(false)
                  push({ kind: 'system', text: `Boost added to the build context: ${i!.title}`, flow: 'D4c', step: '2, add the Boost to the build context' })
                }}
              >
                {skills.includes(i!.id) ? `${i!.title} (attached)` : i!.title}
              </Button>
            ))
        )}
      </Modal>

      <SubmitModal
        open={submitOpen}
        title={title}
        project={root.name}
        rows={submitRows}
        current={projectId}
        onClose={() => setSubmitOpen(false)}
        onSubmit={submit}
      />
      <LiveModal
        open={liveOpen}
        gameId={projectId}
        title={title}
        isPrivate={review?.visibility === 'private'}
        onClose={() => setLiveOpen(false)}
        onDashboard={() => navigate('/dashboard')}
      />
      {/* P3c: copy is a placeholder (not in flows.md). */}
      <Modal
        open={resetPrompt}
        onClose={() => setResetPrompt(false)}
        title="Reset the leaderboard?"
        body="This update changed how the game plays, so scores from the old version may not be fair to compare. Reset the leaderboard, or keep it as it is?"
      >
        <Annotation flow="P3c" step="after the gameplay update is live: reset the leaderboard (B5) or keep it" />
        <Button
          fullWidth
          onClick={() => {
            resetLeaderboard(projectId, me)
            setResetPrompt(false)
            toast('success', 'Leaderboard reset. The old boards are in Past leaderboards.')
          }}
        >
          Reset leaderboard
        </Button>
        <Button variant="text" fullWidth onClick={() => setResetPrompt(false)}>
          Keep the leaderboard
        </Button>
      </Modal>
      <BlockedModal open={blockedOpen2} reason={review?.reason ?? BLOCK_REASON} onClose={() => setBlockedOpen2(false)} />
      <Modal open={submitted} onClose={() => setSubmitted(false)} title="Submitted. We'll let you know when it's reviewed.">
        <Annotation flow="P1" step="8 to 9, END: shows In review on the dashboard" />
        <Button fullWidth onClick={() => navigate('/dashboard')}>
          Go to dashboard
        </Button>
        <Button variant="text" fullWidth onClick={() => setSubmitted(false)}>
          Back to chat
        </Button>
      </Modal>

      {/* C4 step 3: name the variation, or hand over to M3 when the project is full. */}
      <NameVariationModal open={forking === 'name'} project={title} onClose={() => setForking(null)} onCreate={createFork} />
      <VariationLimitModal
        open={forking === 'limit'}
        project={root.name}
        count={variationCount}
        onClose={() => setForking(null)}
        onUpgrade={() => {
          setForking(null)
          navigate('/upgrade', {
            state: { returnTo: location.pathname, resume: { kind: 'fork', change: forkChange.current ?? undefined } } satisfies UpgradeState,
          })
        }}
        onManage={() => navigate(`/projects/${root.id}`)}
      />

      {/* C1c step 3: popup; closing it is step 4, back in the chat. The same message stays in the chat as a record. */}
      <Modal
        open={blockedOpen}
        onClose={() => setBlockedOpen(false)}
        title="This build was blocked"
        body={
          <span>
            {POLICY_REASON}
          </span>
        }
      >
        <Annotation flow="C1c" step="3, blocked with the policy reason (flagged to admin, no screen)" />
        <Button fullWidth onClick={() => setBlockedOpen(false)}>
          Back to chat
        </Button>
      </Modal>
    </AppShell>
  )
}
