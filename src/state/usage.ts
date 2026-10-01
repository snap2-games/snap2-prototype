/*
  M4b fair usage: builds and updates in the last hour. Placeholder caps until the real limits are set
  (OPEN_QUESTIONS.md): Creators get a higher cap than Starters. Cleared by the prototype bar's Reset.
*/
import type { Persona } from './persona'

export const USAGE_CAP: Record<Persona, number> = { guest: 0, starter: 10, creator: 30 }
const WINDOW_MS = 60 * 60 * 1000
const KEY = 'snap-proto-usage'

function read(): number[] {
  try {
    const now = Date.now()
    return (JSON.parse(sessionStorage.getItem(KEY) ?? '[]') as number[]).filter((t) => now - t < WINDOW_MS)
  } catch {
    return []
  }
}
function write(list: number[]) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    /* storage unavailable: no fair-usage limit this page view */
  }
}

/** Builds and updates in the window so far. */
export const usageCount = () => read().length
/** M4b step 2: at the cap for this plan? */
export const overCap = (persona: Persona) => read().length >= USAGE_CAP[persona]
export const recordBuild = () => write([...read(), Date.now()])
/** TEST: use up this plan's allowance for the hour. */
export const fillToCap = (persona: Persona) => write(Array.from({ length: USAGE_CAP[persona] }, () => Date.now()))
export const clearUsage = () => {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* storage unavailable */
  }
}
