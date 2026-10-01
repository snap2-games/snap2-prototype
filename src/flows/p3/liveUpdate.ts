/*
  P3 Update a live game (and P4 Undo update). A live build is never edited in place: every change on a
  live game is a new checkpoint. At Build, SNAP classifies it (mock word rules, like C3's breaking check):
  - a bug fix (no change to gameplay or canon) goes live straight away, no review;
  - a gameplay change or new feature goes through P1 review; the live build stays as it is meanwhile.
  P3b (canon conflict) is checked first, before the classification.
*/
import type { Checkpoint } from '../c1/draft'
import { breaks } from '../c3/iterate'

export type UpdateKind = 'fix' | 'feature'

/** Words that mean new or changed gameplay. Anything else (text, typos, colours, crashes) is a bug fix. */
const GAMEPLAY = /\b(add|adds|new|introduce|rules?|modes?|power|ability|abilities|levels?|timer|bot|players?|win|wins|round|feature|sudden[- ]death|extra|remove|allow|let)\b/i

export const classify = (change: string): UpdateKind => (GAMEPLAY.test(change) ? 'feature' : 'fix')

/** P3b: does the change conflict with the live game's canon? Same rules as C3's breaking check. */
export const conflictsWithCanon = (change: string) => breaks(change) !== null

/** P3b step 2, verbatim from flows.md. */
export const CONFLICT_TEXT = 'This changes a rule from the live version. Keep the change or adjust?'
/** P3 step 9, verbatim from flows.md. */
export const UPDATE_LIVE = 'Update is live. Previous version kept in the version log.'
/** P4 step 7, verbatim from flows.md. */
export const EARLIER_LIVE = 'Earlier version is live again'

/**
 * P4: making another version live (a restored older one, or a newer draft). The versions between it and the
 * live one decide the route: only bug fixes in between, straight live; any gameplay change, review.
 */
export function routeFor(active: number, live: number, checkpoints: Checkpoint[]): UpdateKind {
  const lo = Math.min(active, live)
  const hi = Math.max(active, live)
  const between = checkpoints.filter((c) => c.version > lo && c.version <= hi)
  return between.some((c) => (c.kind ?? classify(c.label)) === 'feature') ? 'feature' : 'fix'
}

/** Tester examples for a live game, pre-classified. */
export const LIVE_EXAMPLES: { group: string; items: { id: string; label: string; text: string; forceConflict?: boolean }[] }[] = [
  {
    group: 'Bug fix',
    items: [
      { id: 'typo', label: 'Fix a typo', text: 'Fix the typo on the scorecard: "Wicket" is spelled "Wickt"' },
      { id: 'crash', label: 'Fix a crash', text: 'Fix the crash when two cards are revealed at once' },
    ],
  },
  {
    group: 'Gameplay change',
    items: [
      { id: 'sudden-death', label: 'Sudden-death over', text: 'Add a sudden-death over when the scores tie' },
      { id: 'free-hit', label: 'New power card', text: 'Add a new Free Hit power card' },
    ],
  },
  {
    group: 'Canon conflict (P3b)',
    items: [
      { id: 'first-to-50', label: 'First to 50 runs', text: 'Make it first to 50 runs instead of 100' },
      { id: 'force', label: 'Force a conflict', text: 'Change the scoring colours on the scoreboard', forceConflict: true },
    ],
  },
]
