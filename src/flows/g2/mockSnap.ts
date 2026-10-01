/*
  Mock SNAP for the guest prompt taster (G2). No real AI: a small script.
  - The sample cricket idea asks one clarifying question.
  - Any other idea asks two (genre, then win condition), so the "Enough info? No" loop can be tested twice.
  Checklist content always comes from the idea on screen (rule 7.7). SNAP's reply wording is mock content.
*/
import type { CanonItem } from '../../components/chat/CanonChecklist'

export type Script = 'cricket' | 'generic'

export type Reply = {
  text: string
  /** Quick answers shown as buttons under the reply. */
  choices?: string[]
  /** True when the checklist has no open items: show the final SNAP-ready prompt (step 5). */
  final: boolean
}

export type Snap = { script: Script; items: CanonItem[] }

const OPEN = 'Waiting for your answer'

/*
  C1d Game type and scoring suggestion. SNAP doesn't ask about these: it suggests them as assumptions in the
  checklist (lavender, editable in the chat). A game with two sides is suggested as Human vs Bot, ranked by wins
  (a draw is a stalemate, as in B3); anything else is single player, ranked by highest score. Keyword rules, mock.
*/
const TWO_SIDED = /\b(vs|versus|opponent|duel|1v1|tic.?tac|chess|cards?|board|turn.?based|battle|bots?)\b/i
const RANK_BY_WINS = 'Ranked by wins. A stalemate penalty applies on draws.'
const suggestType = (idea: string) => (TWO_SIDED.test(idea) ? { mode: 'Human vs Bot', scoring: RANK_BY_WINS } : { mode: 'Single player', scoring: 'Ranked by highest score' })

const excerpt = (text: string, max = 70) => {
  const first = text.trim().split(/(?<=[.!?])\s/)[0]
  return first.length > max ? `${first.slice(0, max).trimEnd()}...` : first
}

const set = (items: CanonItem[], label: string, value: string, status: CanonItem['status'] = 'confirmed') =>
  items.map((i) => (i.label === label ? { ...i, value, status } : i))

const firstOpen = (items: CanonItem[]) => items.find((i) => i.status === 'open')

function ask(snap: Snap): Reply {
  const open = firstOpen(snap.items)
  if (!open) return { text: finalText, final: true }
  if (snap.script === 'cricket')
    return {
      text: 'Got it. A hidden-card cricket race to 100. One thing before I start: should action cards live in the same 5-card hand, or get drawn separately each round?',
      choices: ['Same 5-card hand', 'Drawn separately each round'],
      final: false,
    }
  if (open.label === 'Genre')
    return {
      text: 'Nice idea. What kind of game is it?',
      choices: ['Arcade', 'Puzzle', 'Card & Board', 'Racing', 'Platformer'],
      final: false,
    }
  return {
    text: 'How does a player win or lose?',
    choices: ['Highest score wins', 'Last one standing', 'Beat the clock'],
    final: false,
  }
}

const finalText = "Here's your SNAP-ready prompt. Build it, or keep chatting to change anything."

/** Step 3: run the first idea through the CANON checklist. */
export function start(idea: string): { snap: Snap; reply: Reply } {
  const cricket = /cricket/i.test(idea)
  const items: CanonItem[] = cricket
    ? [
        { label: 'Genre', value: 'Card game, 2 to 6 players', status: 'confirmed' },
        { label: 'Core mechanic', value: 'Secret pick, reveal together, matching cards are out', status: 'confirmed' },
        { label: 'Win / lose condition', value: 'First to 100 runs wins', status: 'confirmed' },
        { label: 'Player mode', value: 'Human vs Human, Human vs Bot', status: 'assumed' },
        { label: 'Scoring', value: RANK_BY_WINS, status: 'assumed' },
        { label: 'Action cards', value: OPEN, status: 'open' },
        { label: 'Visual style', value: 'Clean cricket scorecard look', status: 'assumed' },
      ]
    : [
        { label: 'Genre', value: OPEN, status: 'open' },
        { label: 'Core mechanic', value: excerpt(idea), status: 'confirmed' },
        { label: 'Win / lose condition', value: OPEN, status: 'open' },
        { label: 'Player mode', value: suggestType(idea).mode, status: 'assumed' },
        { label: 'Scoring', value: suggestType(idea).scoring, status: 'assumed' },
        { label: 'Visual style', value: 'Clean, minimal look', status: 'assumed' },
        { label: 'Difficulty & progression', value: 'Single flat difficulty', status: 'assumed' },
      ]
  const snap: Snap = { script: cricket ? 'cricket' : 'generic', items }
  return { snap, reply: ask(snap) }
}

/** C1d: a message that changes the suggested game type or scoring. */
const TYPE_RULES: [RegExp, string][] = [
  [/(two|2).?player|human vs human|multiplayer/i, 'Human vs Human'],
  [/(vs|against) (a )?bots?|human vs bot/i, 'Human vs Bot'],
  [/single.?player|solo/i, 'Single player'],
]
const SCORING_RULES: [RegExp, string][] = [
  [/fastest|best time|lowest time/i, 'Ranked by best time'],
  [/highest score|most points/i, 'Ranked by highest score'],
  [/ranked by wins|most wins/i, RANK_BY_WINS],
]
const changesTypeOrScoring = (text: string) => [...TYPE_RULES, ...SCORING_RULES].some(([re]) => re.test(text))
function applyTypeOrScoring(items: CanonItem[], text: string): CanonItem[] {
  let out = items
  const type = TYPE_RULES.find(([re]) => re.test(text))
  const scoring = SCORING_RULES.find(([re]) => re.test(text))
  if (type) out = set(out, 'Player mode', type[1])
  if (scoring) out = set(out, 'Scoring', scoring[1])
  return out
}

/** Step 4 (No): the guest answers, the checklist updates, then back to step 3. */
export function answer(snap: Snap, text: string): { snap: Snap; reply: Reply } {
  const open = firstOpen(snap.items)
  let items = snap.items
  if (open) {
    let value = excerpt(text)
    if (open.label === 'Action cards') {
      if (/separ|drawn/i.test(text)) value = 'Sabotage and boost cards drawn separately each round'
      else if (/same|hand/i.test(text)) value = 'Sabotage and boost cards in the same 5-card hand'
    }
    items = set(items, open.label, value)
  } else if (changesTypeOrScoring(text)) {
    // C1d: the user changes SNAP's suggestion (still an assumption until they say otherwise, now confirmed).
    items = applyTypeOrScoring(items, text)
  } else {
    // Already final: treat the message as an extra detail for the prompt.
    const extra = items.find((i) => i.label === 'Extra detail')
    items = extra
      ? set(items, 'Extra detail', excerpt(text))
      : [...items, { label: 'Extra detail', value: excerpt(text), status: 'confirmed' }]
  }
  const next = { ...snap, items }
  return { snap: next, reply: ask(next) }
}

/** Step 5: the final SNAP-ready prompt, built from the checklist. */
export function finalPrompt(items: CanonItem[]): { label: string; value: string }[] {
  return items.map((i) => ({ label: i.label, value: i.value }))
}

/*
  G2c step 2: relevance check (mock). Only the opening idea is checked; answers to SNAP's
  questions are always treated as on topic. A message is off topic when it has no game word
  and reads like a general question or request ("What's the weather tomorrow?").
*/
const GAME_WORDS =
  /\b(games?|gaming|play(s|er|ers|ing)?|levels?|scores?|win|lose|puzzles?|cards?|board|race|racing|arcade|platformer|quest|boss|enemy|enemies|coins?|shoot\w*|jump\w*|runner|rpg|strategy|multiplayer|character)\b/i
const GENERAL_ASK =
  /\?\s*$|^(what|who|when|where|why|how|can you|could you|will you|tell me|write|translate|explain|help me)\b/i

export function isOffTopic(text: string): boolean {
  return !GAME_WORDS.test(text) && GENERAL_ASK.test(text.trim())
}

/** G2c step 3, verbatim from flows.md. */
export const offTopicReply = 'I help you make games. Want to try one?'

/** G2b: guest chat allows up to 10 messages (tier table). */
export const GUEST_MESSAGE_LIMIT = 10

const DEMO_SAID = [
  'A snake game where the snake eats glowing orbs and grows longer',
  'Arcade',
  'Highest score wins',
  'Add a speed boost power-up',
  'Make the orbs pulse to the music',
  'Walls wrap around the screen',
  'A second snake controlled by a bot',
  'Neon colours on a dark grid',
  'Three lives per run',
  'Show a combo counter for quick orbs',
]

/**
 * TEST jump: a guest chat played up to `count` messages, or (`until: 'final'`) up to the first reply that carries the
 * final prompt (the Build button appears). Each entry is [guest message, SNAP reply].
 */
export function demoChat(count: number, until?: 'final'): { turns: [string, Reply][]; snap: Snap } {
  let snap: Snap | null = null
  const turns: [string, Reply][] = []
  for (const text of DEMO_SAID) {
    if (turns.length >= count) break
    const r: { snap: Snap; reply: Reply } = snap ? answer(snap, text) : start(text)
    snap = r.snap
    turns.push([text, r.reply])
    if (until === 'final' && r.reply.final) break
  }
  return { turns, snap: snap as Snap }
}

/** G2b test shortcut: a chat that has already used all 10 guest messages, so the next message is the 11th. */
export const limitDemo = () => demoChat(GUEST_MESSAGE_LIMIT)
