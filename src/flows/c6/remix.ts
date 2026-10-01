/*
  C6 Remix someone else's game: create a new project linked to the original and load its canon
  (step 3, no screen). The remix is a normal project chat from then on, built as in C1.
*/
import type { CanonItem } from '../../components/chat/CanonChecklist'
import type { Game } from '../../mock/games'
import { userById } from '../../mock/users'
import { saveDraft, type Draft } from '../c1/draft'

/** The game used to test C6: someone else's game (not Century) that is itself a remix of Century. */
export const REMIX_TEST_GAME = 'tic-tac-toe'

/** Canon written for the test game; any other Library game gets one from its listing. */
const CANON: Record<string, CanonItem[]> = {
  'tic-tac-toe': [
    { label: 'Genre', value: 'Versus board game, 3x3 grid', status: 'confirmed' },
    { label: 'Core mechanic', value: 'Grid placement, 3-in-a-row', status: 'confirmed' },
    { label: 'Win / lose condition', value: 'Three in a row wins; a stalemate costs both players points', status: 'confirmed' },
    { label: 'Player mode', value: 'Human vs Bot', status: 'confirmed' },
    { label: 'Scoring', value: 'Ranked by wins. A stalemate penalty applies on draws.', status: 'confirmed' },
    { label: 'Visual style', value: 'Clean, minimal grid', status: 'confirmed' },
    { label: 'Difficulty & progression', value: 'Single flat difficulty', status: 'confirmed' },
  ],
}

export function canonFor(game: Game): CanonItem[] {
  return (
    CANON[game.id] ?? [
      { label: 'Genre', value: game.genre, status: 'confirmed' },
      { label: 'Core mechanic', value: game.prompts[0]?.text.replace(/^Build me /, '') ?? game.description, status: 'confirmed' },
      { label: 'Player mode', value: game.mode, status: 'confirmed' },
    ]
  )
}

/** Tester examples for step 5 (describe your changes). */
export const REMIX_CHANGES = [
  { id: 'bigger-board', label: '4x4 board', text: 'Make the board 4x4 and need four in a row to win' },
  { id: 'turn-timer', label: 'Turn timer', text: 'Add a 10-second timer to each turn' },
  { id: 'neon-look', label: 'Neon look', text: 'Give it a neon arcade look' },
]

export type RemixOf = { gameId: string; title: string; handle: string }

/** Step 3: the new project, linked to the original, with its canon loaded. */
export function createRemix(game: Game): { id: string; name: string; draft: Draft } {
  const id = `remix-${game.id}-${Date.now()}`
  const name = `${game.title} Remix`
  const handle = userById(game.creatorId).handle
  const draft: Draft = {
    name,
    version: 0,
    snap: { script: 'generic', items: canonFor(game) },
    remix: { gameId: game.id, title: game.title, handle },
    checkpoints: [],
    messages: [
      { id: 1, kind: 'system', text: 'Game canon loaded', flow: 'C6', step: '3, create the project and load the canon (no screen)' },
      {
        id: 2,
        kind: 'bot',
        text: `I've loaded the canon from ${game.title}. What would you like to change?`,
        flow: 'C6',
        step: '4, chat opens',
      },
    ],
  }
  saveDraft(id, draft)
  return { id, name, draft }
}
