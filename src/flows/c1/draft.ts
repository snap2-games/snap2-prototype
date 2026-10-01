/* A project chat saved in this session, so it can be opened again (C3) or forked (C4). */
import { answer, start, type Snap } from '../g2/mockSnap'
import { NON_BREAKING, SEED } from '../c3/iterate'
import { BUILD_COST, UPDATE_COST } from './mockBuild'

export const FINAL_TEXT = "Here's your SNAP-ready prompt. Build it, or keep chatting to change anything."

export type Flow = 'C1' | 'C1b' | 'C1c' | 'C3' | 'C4' | 'C5' | 'C6' | 'P1' | 'P1b' | 'P2a' | 'P2b' | 'P2c' | 'P3' | 'P3b' | 'P4' | 'D4c' | 'G2' | 'M2b' | 'M4a' | 'M4b'

export type Msg = {
  id: number
  kind: 'user' | 'bot' | 'system' | 'console' | 'result' | 'error' | 'returned'
  text: string
  choices?: string[]
  /** Bot message that carries the final prompt (step 7). */
  final?: boolean
  /** Error banner body (C1b, C1c). */
  body?: string
  flow: Flow
  step: string | number
  /** User message with a C1c trigger keyword (prototype security check). */
  flagged?: boolean
  /** Result card: the draft version it produced. */
  version?: number
  /** Console message with its own lines (C3 updates); otherwise the CANON items are the lines. */
  lines?: string[]
  /** C3 breaking change: the change SNAP suggests forking for instead of applying. */
  fork?: string
  /** P2b: the reviewer's notes (a "returned" message). */
  notes?: string[]
  /** P3b: a change to a live game that conflicts with its canon (Keep the change / Adjust). */
  conflict?: string
  /** P3: a change to a live game, ready to Build (and whether its canon conflict was kept). */
  ready?: { change: string; kept?: boolean }
  /** Sent by a launcher test scenario, not typed by the user: shown with a TEST note. */
  test?: boolean
}

/** A checkpoint in version history (C3 saves one per update; C5 restores one). */
export type Checkpoint = { version: number; label: string; at: number; kind?: 'fix' | 'feature' }

/** What a saved draft keeps, so it can be opened again (C3 step 1). Per session, like the rest of the prototype. */
export type Draft = {
  name: string
  version: number
  messages: Msg[]
  snap: Snap | null
  /** Version history, oldest first. `version` above is the active build. */
  checkpoints?: Checkpoint[]
  /** P1 step 3: the creator has played it through to an end state once (self-validated, P1b). */
  played?: boolean
  /** C6: the Library game this project remixes (lineage). */
  remix?: { gameId: string; title: string; handle: string }
  /** C4: a variation names the project it was forked from (for the breadcrumb and the variation limit). */
  parent?: { id: string; name: string }
}
export const draftKey = (id: string) => `snap-proto-draft-${id}`
export function loadDraft(id: string): Draft | null {
  try {
    const raw = sessionStorage.getItem(draftKey(id))
    return raw ? (JSON.parse(raw) as Draft) : null
  } catch {
    return null
  }
}

export function saveDraft(id: string, draft: Draft) {
  try {
    sessionStorage.setItem(draftKey(id), JSON.stringify(draft))
  } catch {
    /* storage unavailable: the draft still works on its page */
  }
}

export function deleteDraft(id: string) {
  try {
    sessionStorage.removeItem(draftKey(id))
  } catch {
    /* storage unavailable */
  }
}

/** The seeded Century Card Game draft: the C1 cricket conversation, built and saved as v1. */
export function seedDraft(withUpdates = false): Draft {
  let snap: Snap | null = null
  const messages: Msg[] = []
  const add = (m: Omit<Msg, 'id'>) => messages.push({ ...m, id: messages.length + 1 })
  ;[SEED.idea, ...SEED.answers].forEach((text, i) => {
    const { snap: next, reply } = snap ? answer(snap, text) : start(text)
    snap = next
    add({ kind: 'user', text, flow: 'C1', step: i ? '6, user answers' : 4 })
    add({ kind: 'bot', text: reply.final ? FINAL_TEXT : reply.text, final: reply.final, flow: 'C1', step: reply.final ? '7, final prompt with estimate' : '6, clarifying question' })
  })
  add({ kind: 'system', text: `${BUILD_COST} credits used`, flow: 'C1', step: '9, deduct credits' })
  add({ kind: 'console', text: 'Build finished', flow: 'C1', step: '10, Build Console narrates' })
  add({ kind: 'result', text: 'Your game is ready', flow: 'C1', step: '12, result card', version: 1 })
  add({ kind: 'system', text: 'Saved as draft v1', flow: 'C1', step: '14, saved as draft v1' })
  const hour = 60 * 60 * 1000
  const checkpoints: Checkpoint[] = [{ version: 1, label: 'First playable build', at: Date.now() - 3 * hour }]
  // C5 test scenario: two non-breaking C3 updates, exactly as C3 records them.
  if (withUpdates)
    [NON_BREAKING[0].text, NON_BREAKING[2].text].forEach((change, i) => {
      const v = i + 2
      add({ kind: 'user', text: change, flow: 'C3', step: '3, asks for a change', test: true })
      add({ kind: 'system', text: `${UPDATE_COST} credits used`, flow: 'C3', step: '5, No: deduct credits (5, placeholder)' })
      add({
        kind: 'console',
        text: 'Update finished',
        flow: 'C3',
        step: '5, No: Build Console takes over the panel',
        lines: [`Change: ${change}`, 'Keeping the game canon', 'Re-running the tests', `Saving checkpoint v${v}`],
      })
      add({ kind: 'system', text: `Checkpoint v${v} saved to version history`, flow: 'C3', step: '5, checkpoint saved (no screen)' })
      checkpoints.push({ version: v, label: change, at: Date.now() - (2 - i) * hour })
    })
  return { name: SEED.name, version: checkpoints.length, messages, snap, checkpoints }
}

/**
 * A draft for a sidebar project that has none yet, so it can be opened or forked from the sidebar:
 * Century gets its seeded C1 chat; the other mock projects get a built v1 with no chat history.
 */
export function ensureDraft(id: string, name: string): Draft {
  const saved = loadDraft(id)
  if (saved) return saved
  const draft: Draft =
    id === SEED.id
      ? seedDraft()
      : {
          name,
          version: 1,
          snap: null,
          checkpoints: [{ version: 1, label: 'First playable build', at: Date.now() }],
          messages: [{ id: 1, kind: 'system', text: 'Saved as draft v1', flow: 'C1', step: '14, saved as draft v1' }],
        }
  saveDraft(id, draft)
  return draft
}
