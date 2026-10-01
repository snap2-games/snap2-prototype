/*
  C4 Fork a variation: the variation limit (step 2) and creating the variation with the game canon
  copied over (no screen). Variations are session projects with a parentId, like the rest of the prototype.
*/
import type { NewProject, Persona } from '../../state/persona'
import { saveDraft, type Draft } from '../c1/draft'

/**
  Tier table: Starter gets 1 project, capped at 3 variations in total. The original build counts as one
  of the three, so 2 forks on top of it (PM ruling). Creator's numbers are not set yet.
*/
export const VARIATION_LIMIT: Record<Persona, number> = { guest: 0, starter: 3, creator: Infinity }
export const PROJECT_LIMIT: Record<Persona, number> = { guest: 0, starter: 1, creator: Infinity }

/** A variation of a variation still counts against the project it all started from. */
export const rootOf = (draft: Pick<Draft, 'parent'>, id: string) => draft.parent?.id ?? id

export const variationsOf = (projects: NewProject[], rootId: string) => projects.filter((p) => p.parentId === rootId)

/** Variations in a project, counting the original. */
export const variationCount = (projects: NewProject[], rootId: string) => 1 + variationsOf(projects, rootId).length

/** Step 3, Yes: is there room for one more? */
export const underLimit = (persona: Persona, projects: NewProject[], rootId: string) =>
  variationCount(projects, rootId) < VARIATION_LIMIT[persona]

/**
 * M3 project limit: separate projects made in this session (variations don't count). The sidebar's
 * mock projects (Century, Test Matches, Space Race) are display only and don't count.
 */
export const atProjectLimit = (persona: Persona, projects: NewProject[]) =>
  projects.filter((p) => !p.parentId).length >= PROJECT_LIMIT[persona]

/** M3 step 3, verbatim from flows.md. */
export const PROJECT_LIMIT_TITLE = '1 project is the Starter limit'

/** M3 step 3, verbatim pattern from flows.md: "Century has 3 variations". */
export const limitTitle = (project: string, count: number) => `${project} has ${count} variations`

/**
 * Create the variation and copy the game canon (no screen). The variation starts from the game it was
 * forked from, as draft v1, so there is something to play and keep building on.
 */
export function createVariation(opts: {
  name: string
  from: Draft
  fromVersion: number
  root: { id: string; name: string }
}): { id: string; draft: Draft } {
  const id = `${opts.root.id}-var-${Date.now()}${Math.random().toString(36).slice(2, 6)}`
  const from = opts.from.name
  const draft: Draft = {
    name: opts.name,
    version: 1,
    snap: opts.from.snap,
    parent: opts.root,
    checkpoints: [{ version: 1, label: `Forked from ${from} v${opts.fromVersion}`, at: Date.now() }],
    messages: [
      { id: 1, kind: 'system', text: `Forked from ${from} v${opts.fromVersion}`, flow: 'C4', step: '4, create the variation (no screen)' },
      { id: 2, kind: 'system', text: 'Game canon copied', flow: 'C4', step: '4, copy the game canon (no screen)' },
      { id: 3, kind: 'system', text: 'Saved as draft v1', flow: 'C4', step: '5, new variation chat opens' },
    ],
  }
  saveDraft(id, draft)
  return { id, draft }
}

/** Launcher "At the limit" branch: Century plus 2 forks, so 3 variations counting the original (mock names). */
export const SEEDED_VARIATIONS = ['Super Over', 'Blitz Rounds']
