/*
  B1 Build a community bot (with B1a follow-ups and B1c returned or blocked).
  No real AI: the four-topic checklist is a keyword scan, the checks are a timed script, admin review is a TEST shortcut.
  New "Bot module" flows are not in docs/flows.md yet; the PM's B1 brief is the source of truth.
*/
import { useMemo, useSyncExternalStore } from 'react'
import type { CanonItem } from '../../components/chat/CanonChecklist'

export type TopicId = 'opening' | 'attack' | 'defence' | 'draws'

type Topic = {
  id: TopicId
  label: string
  /** Keyword heuristic, not real language understanding. */
  match: RegExp
  /** B1a: the follow-up question when the prompt doesn't cover this topic. */
  ask: string
}

export const TOPICS: Topic[] = [
  {
    id: 'opening',
    label: 'Opening move',
    match: /\b(start|starts|starting|open|opens|opening|first move|first|begin|begins)\b/i,
    ask: 'What should the bot do on its first move?',
  },
  {
    id: 'attack',
    label: 'Attack',
    match: /\b(attack|attacks|win|wins|winning|aggressive|aggressively|go for|threat|threats|fork|score|scores|capture)\b/i,
    ask: 'How should the bot try to win when it has the upper hand?',
  },
  {
    id: 'defence',
    label: 'Defence',
    match: /\b(block|blocks|blocking|defend|defends|defence|defense|protect|protects|counter|counters|stop|stops)\b/i,
    ask: 'What should the bot do when the opponent is about to win?',
  },
  {
    id: 'draws',
    label: 'Draws',
    match: /\b(draw|draws|drawn|tie|ties|stalemate|stalemates|full board|no moves left)\b/i,
    ask: 'What should the bot do if the game is about to end in a draw?',
  },
]

/** B1 step 3: the clause of the prompt that covers a topic, or null when it isn't covered. */
function coverage(prompt: string, topic: Topic): string | null {
  const clauses = prompt.split(/[.;,\n]+/).map((c) => c.trim()).filter(Boolean)
  const hit = clauses.find((c) => topic.match.test(c))
  if (!hit) return null
  return hit.length > 64 ? `${hit.slice(0, 61)}...` : hit
}

export const missingTopics = (prompt: string) => TOPICS.filter((t) => !coverage(prompt, t))

/** The checklist rows for the right panel (same CANON-checklist pattern as C1). */
export function checklistFor(prompt: string): CanonItem[] {
  if (!prompt.trim()) return []
  return TOPICS.map((t) => {
    const c = coverage(prompt, t)
    return c ? { label: t.label, value: c, status: 'confirmed' as const } : { label: t.label, value: 'Not covered yet', status: 'open' as const }
  })
}

/** Placeholder credit costs (PM: same pattern as an off-topic message and an update, no new mechanism). */
export const BOT_MESSAGE_COST = 1
export const BOT_CHECK_COST = 5

export const STEP_MS = 600
/** Placeholder: how many bots are already on the Bot board (for the near-copy line). */
export const BOARD_SIZE = 12

export type FailKey = 'illegal' | 'slow' | 'similar'

export const FAILS: Record<FailKey, { label: string; step: number; reason: string }> = {
  illegal: { label: 'Illegal move', step: 1, reason: "The bot tried a move the rules don't allow: it played on a square that was already taken." },
  slow: { label: 'Too slow', step: 2, reason: 'The bot took longer than the 2 second limit to choose 3 of its moves.' },
  similar: { label: 'Too similar', step: 4, reason: "This bot plays almost the same as one already on the Bot board (91% match). Change how it plays, not just how it's worded." },
}
export const BLOCK_STEP = 5
export const BOT_BLOCK_REASON = "Policy: bots can't try to read or change the game's files or other players' data."
export const ADMIN_RETURN_REASON = 'An admin found this bot plays almost the same as one already on the Bot board. Change how it plays and submit again.'

export const stepLines = (gameTitle: string) => [
  'Locking your bot version',
  'Checking every move is legal',
  'Checking each move is within the time limit',
  'Playing a practice match',
  `Comparing with the ${BOARD_SIZE} bots on the ${gameTitle} Bot board`,
  'Running the security scan',
]

/** The console panel's step names (same steps as the lines). */
export const STEP_LABELS = ['Lock bot version', 'Legal moves', 'Per-move time limit', 'Practice match', 'Near-copy check', 'Security scan']

/** TEST examples. The first one leaves out draws, so B1a asks about them. */
export const EXAMPLE_PROMPT = 'Start top-left, then bottom-right, block wins.'
export const FULL_PROMPT = 'Start top-left, then bottom-right. Go for three in a row when it can. Block the opponent when they are about to win. Take a draw if the board is full.'
export const QUICK_ANSWERS: Record<TopicId, string> = {
  opening: 'Start in the top-left corner.',
  attack: 'Go for three in a row whenever it can.',
  defence: 'Always block the opponent when they are one move from winning.',
  draws: 'If a draw is likely, take the safest square left.',
}

/* Every bot the Creator has built (B2 My Bots reads this). Key starts with the draft prefix, so it is cleared with drafts on persona switch and Reset. */
export type BotStatus = 'checking' | 'pending' | 'live' | 'returned' | 'blocked'
export type Bot = { id: string; gameId: string; name: string; status: BotStatus; prompt: string; reason?: string; submittedAt: number; /** B4: the bot's record before any real matches (TEST seeds). */ record?: { w: number; l: number; d: number } }
const KEY = 'snap-proto-draft-bots'
const listeners = new Set<() => void>()

const raw = () => {
  try {
    return sessionStorage.getItem(KEY) ?? '[]'
  } catch {
    return '[]'
  }
}
export const getBots = (): Bot[] => JSON.parse(raw()) as Bot[]

function write(list: Bot[]) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    /* storage unavailable: no bots kept */
  }
  listeners.forEach((l) => l())
}

export const addBot = (bot: Bot) => write([...getBots(), bot])
export const patchBot = (id: string, patch: Partial<Bot>) => write(getBots().map((b) => (b.id === id ? { ...b, ...patch } : b)))
/**
 * TEST jump links: one fixed bot per key, reset to the given state on every click (so a second click is as good as
 * the first, and My Bots doesn't fill up with copies).
 */
export function ensureTestBot(key: string, bot: Pick<Bot, 'gameId' | 'status' | 'prompt' | 'reason' | 'record'>): string {
  const id = `bot-test-${key}`
  const existing = getBots().find((b) => b.id === id)
  const fresh: Bot = { name: existing?.name ?? nextBotName(), ...bot, id, submittedAt: Date.now() }
  write(existing ? getBots().map((b) => (b.id === id ? fresh : b)) : [...getBots(), fresh])
  return id
}

export const nextBotName = () => `Bot ${getBots().length + 1}`

/** Newest first. */
export function useBots(): Bot[] {
  const snapshot = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => void listeners.delete(cb)
    },
    raw,
  )
  return useMemo(() => (JSON.parse(snapshot) as Bot[]).slice().reverse(), [snapshot])
}

/** TEST (B2): a few bots across games in different states, so My Bots isn't empty on a cold open. */
export function seedBots() {
  const now = Date.now()
  const min = 60 * 1000
  const day = 24 * 60 * min
  const base = getBots().length
  const seeds: Omit<Bot, 'id' | 'name'>[] = [
    { gameId: 'century', status: 'live', prompt: EXAMPLE_PROMPT, submittedAt: now - 3 * day },
    { gameId: 'tic-tac-toe', status: 'pending', prompt: FULL_PROMPT, submittedAt: now - 40 * min },
    { gameId: 'tic-tac-toe', status: 'returned', prompt: FULL_PROMPT, reason: FAILS.similar.reason, submittedAt: now - day },
    { gameId: 'neon-apex', status: 'blocked', prompt: FULL_PROMPT, reason: BOT_BLOCK_REASON, submittedAt: now - 2 * day },
    { gameId: 'neon-apex', status: 'checking', prompt: FULL_PROMPT, submittedAt: now - 2 * min },
  ]
  write([...getBots(), ...seeds.map((b, i) => ({ ...b, id: `bot-seed-${now}-${i}`, name: `Bot ${base + i + 1}` }))])
}

export const statusLabel: Record<BotStatus, string> = {
  checking: 'Checking',
  pending: 'Waiting for admin',
  live: 'Live',
  returned: 'Returned',
  blocked: 'Blocked',
}
