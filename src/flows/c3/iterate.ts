/*
  C3 Iterate on a game: the mock "does this change break core mechanics?" check (step 4).
  No real AI: a change is breaking when it touches the win condition, the player count or a
  core mechanic, spotted by simple word rules. The examples below are pre-classified for testers
  and are also shown in the chat. Documented in OPEN_QUESTIONS.md.
*/

export type Breaking = 'win condition' | 'player count' | 'core mechanic'

const RULES: [Breaking, RegExp][] = [
  ['win condition', /\bfirst to \d+|\brace to \d+|\bwin condition|\binstead of \d+|\btarget (score|of)\b|\bhow (you|to|a player) win/i],
  ['player count', /\b\d+\s*players?\b|\bplayers? (can )?join|\bsingle[- ]player\b|\bsolo\b|\bplayer count\b/i],
  ['core mechanic', /\bface[- ]up\b|\bsecret pick\b|\bremove the (reveal|secret)|\bT10\b|\bT20\b|\bturn it into\b|\breal[- ]time\b|\bnew (game )?mode\b/i],
]

/** Step 4. Null means non-breaking. */
export function breaks(change: string): Breaking | null {
  return RULES.find(([, re]) => re.test(change))?.[0] ?? null
}

export type Example = { id: string; label: string; text: string; why: string }

export const NON_BREAKING: Example[] = [
  { id: 'darker-cards', label: 'Darker card backs', text: 'Make the card backs a darker green', why: 'visual tweak' },
  { id: 'bigger-scores', label: 'Bigger scores', text: 'Show the scores in bigger numbers', why: 'visual tweak' },
  { id: 'tie-rule', label: 'Ties replay the turn', text: 'Clarify that a tie replays the turn', why: 'minor rule clarification' },
]

export const BREAKING: Example[] = [
  { id: 'first-to-50', label: 'First to 50 runs', text: 'Make it first to 50 runs instead of 100', why: 'win condition' },
  { id: 'ten-players', label: 'Up to 10 players', text: 'Let up to 10 players join a game', why: 'player count' },
  { id: 'face-up', label: 'Cards face up', text: 'Remove the secret pick so cards are played face up', why: 'core mechanic' },
  { id: 't10', label: 'T10 version', text: "Let's make a T10 version", why: 'core mechanic (the Figma example)' },
]

export const exampleById = (id: string | null) => [...NON_BREAKING, ...BREAKING].find((e) => e.id === id)

/** SNAP's fork suggestion. From Figma 41:6231, with the em dash replaced (rule 4). */
export const forkSuggestion = (game: string) =>
  `That's a big enough change it'd break how ${game} plays. Want to fork it into its own variation instead?`

/** The seeded draft: the Century Card Game as C1 left it (cricket idea, one question, built as v1). */
export const SEED = {
  id: 'century',
  name: 'Century Card Game',
  idea: 'A cricket card game for 2 to 6 players, first to 100 runs wins',
  answers: ['Same 5-card hand'],
}
