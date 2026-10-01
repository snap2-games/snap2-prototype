import type { CanonItem } from '../components/chat/CanonChecklist'
import type { BuildStep } from '../components/chat/BuildConsole'

// Example content for the cricket card game shown in chat (rule 7.7: must fit the game on screen).
export const cricketPrompt =
  "Build me a cricket-inspired card game for 2 to 6 players. Everyone gets 5 cards, secretly picks one, and reveals together. If two or more players show the same score card, they're out. First to 100 runs wins. Add sabotage and boost action cards too."

export const cricketReply =
  'Got it. A hidden-card cricket race to 100. One thing before I start: should action cards live in the same 5-card hand, or get drawn separately each round?'

export const cricketChecklist: CanonItem[] = [
  { label: 'Genre', value: 'Card game, 2 to 6 players', status: 'confirmed' },
  { label: 'Core mechanic', value: 'Secret pick, reveal together, matching cards are out', status: 'confirmed' },
  { label: 'Win / lose condition', value: 'First to 100 runs wins', status: 'confirmed' },
  { label: 'Player mode', value: 'Human vs Human, Human vs Bot', status: 'assumed' },
  { label: 'Scoring', value: 'Ranked by wins. A stalemate penalty applies on draws.', status: 'assumed' },
  { label: 'Action cards', value: 'Sabotage and boost cards drawn separately each round', status: 'assumed' },
  { label: 'Visual style', value: 'Clean cricket scorecard look', status: 'assumed' },
]

export const cricketBuildLines = [
  { text: 'Dealing engine: 5-card hands, reshuffled each round', done: true },
  { text: 'Reveal and scoring: matching cards knock players out', done: true },
  { text: "Action cards: 'Too Wide' penalty, score boosts", done: true },
  { text: 'Generating a bot opponent so you can test solo...', done: false },
]

export const cricketBuildSteps: BuildStep[] = [
  { label: 'Understanding your game', state: 'done' },
  { label: 'Designing mechanics and capabilities', state: 'done' },
  { label: 'Pulling relevant playbooks', state: 'done' },
  { label: 'Planning the build and test scenarios', state: 'done' },
  {
    label: "Building the game and its validation bot; it'll also be your Human vs Bot opponent",
    state: 'done',
    detail: '2 files generated',
  },
  { label: 'Running tests', state: 'active', note: 'Patched, retry passed. 6/6 tests now passing.' },
  { label: 'Checking security in sandbox', state: 'pending' },
  { label: 'Packaging v1', state: 'pending' },
]
