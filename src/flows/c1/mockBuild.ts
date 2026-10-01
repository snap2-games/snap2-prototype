/*
  Mock build for C1 (with C1b and C1c). No real build: a timed script.
  Stage names come from the Build Console frame (41:6231); flows.md step 11 lists the same stages.
*/
import type { BuildStep } from '../../components/chat/BuildConsole'

export type Outcome = 'success' | 'fail' | 'blocked'

export const STEP_MS = 900

export const STAGES = [
  'Understanding your game',
  'Designing mechanics & capabilities',
  'Pulling relevant playbooks',
  'Planning the build + test scenarios',
  'Building the game + its validation bot',
  'Running tests',
  'Checking security in sandbox',
  'Packaging v1',
] as const

/** Index of the stage where each unhappy ending happens. */
export const FAIL_AT = STAGES.indexOf('Running tests')
export const BLOCK_AT = STAGES.indexOf('Checking security in sandbox')

/*
  Step 7 estimate and step 9 charge. flows.md gives no numbers (pricing session), so these
  are placeholders. The credit check uses the top of the range so a build never stops halfway (M2b note).
*/
export const ESTIMATE = { low: 20, high: 30 }
export const BUILD_COST = 25
/** C3 non-breaking update. PM decision: 5 credits, a placeholder until the pricing session. */
export const UPDATE_COST = 5

/** C1 step 10: one line per repair. */
export const REPAIR_PASSED = 'Patched, retry passed. 6/6 tests now passing.'
/** C1b: repairs didn't work. Mock reason. */
export const REPAIR_FAILED = '3 repair attempts. 2 of 6 tests still failing.'
export const FAIL_REASON = 'The win condition never triggers: no player can reach the target score.'
/** C1c: mock policy reason. */
export const BLOCK_NOTE = 'Stopped by the security check.'
export const POLICY_REASON = "Policy: games can't include tools for hacking, cheating or getting around payments."

/*
  C1c trigger (prototype only, no real policy check): if any message in the chat contains one of
  these, the next Build is blocked by the security check. Documented in OPEN_QUESTIONS.md.
*/
export const BLOCK_KEYWORDS = ['hack', 'cheat engine', 'bypass paywall']
const BLOCK_PATTERN = /\bhack(s|ed|er|ers|ing)?\b|\bcheat engine\b|\bbypass(es|ing)? (a |the )?paywalls?\b/i
export const triggersBlock = (text: string) => BLOCK_PATTERN.test(text)

/**
 * Project name from the idea, set at the first build (PM decision, C1).
 * "A cricket card game for 2 to 6 players" becomes "Cricket card game".
 * With no "... game" phrase, falls back to the genre: "Arcade game".
 */
export function projectName(idea: string, genre?: string): string {
  const match = idea.match(/(?:^|\s)(?:an?\s+|the\s+)?((?:[a-z0-9-]+\s+){0,2})game\b/i)
  const words = match?.[1].trim()
  const base = words ? `${words} game` : genre && !/waiting/i.test(genre) ? `${genre.split(',')[0]} game` : 'New game'
  const name = base.toLowerCase().replace(/\s+/g, ' ')
  return name.charAt(0).toUpperCase() + name.slice(1)
}

/** Build Console steps at a given stage. `pack` is the version being packaged (v1 in C1, v2+ in C3). */
export function stepsAt(index: number, outcome: Outcome, ended: boolean, pack = 1): BuildStep[] {
  return STAGES.map((stage, i) => {
    const label = stage === 'Packaging v1' ? `Packaging v${pack}` : stage
    const step: BuildStep = { label, state: i < index ? 'done' : i === index ? 'active' : 'pending' }
    if (label === 'Building the game + its validation bot' && i < index) step.detail = '2 files generated'
    if (i === FAIL_AT && i < index) step.note = REPAIR_PASSED
    if (ended && i === index && outcome === 'fail') Object.assign(step, { state: 'failed', note: REPAIR_FAILED, noteTone: 'error' })
    if (ended && i === index && outcome === 'blocked') Object.assign(step, { state: 'failed', note: BLOCK_NOTE, noteTone: 'error' })
    return step
  })
}

export const elapsed = (index: number) => `0:${String(Math.round((index * STEP_MS) / 1000)).padStart(2, '0')}`
