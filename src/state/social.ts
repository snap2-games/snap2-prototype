/*
  Discover and community state for this session (D2 to D5): ratings, templates, follows, the user's Library,
  threads the user started, and Boosts or Playbooks the user shared. Like the published games, it belongs to the
  platform rather than one persona, so switching persona keeps it; the prototype bar's Reset clears it.
*/
import { useSyncExternalStore } from 'react'
import type { Thread } from '../mock/community'
import type { LibraryItem } from '../mock/library'
import type { Match } from '../flows/b3/bots'
import type { Archive } from '../flows/b4/boards'

export type Social = {
  /** D2: the user's star rating per game. */
  ratings: Record<string, number>
  /** D2e: games saved as templates. */
  templates: string[]
  /** D5: creators the user follows. */
  following: string[]
  /** D4: Boosts and Playbooks in the user's library (added or bought). */
  library: string[]
  /** D3b: threads the user started (newest first). */
  threads: Thread[]
  /** D4d: items the user shared, with their review state. */
  /** B3: bot match results, kept for the Bot board (B4). Not shown anywhere yet. */
  matches: Match[]
  /** B5: when each game's leaderboard was last reset. After a reset the boards only count matches played since. */
  resets: Record<string, number>
  /** B5: past leaderboards (a snapshot of both boards at each reset), newest first. */
  archives: Archive[]
  shared: (LibraryItem & { status: 'in review' | 'live' | 'returned'; notes?: string[] })[]
}

const KEY = 'snap-proto-social'
const EMPTY: Social = { ratings: {}, templates: [], following: [], library: [], threads: [], shared: [], matches: [], resets: {}, archives: [] }
const listeners = new Set<() => void>()
let cache: Social | null = null

function read(): Social {
  if (cache) return cache
  try {
    const saved = { ...EMPTY, ...(JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Partial<Social>) }
    // Items shared before genre and tags existed get empty ones.
    saved.shared = saved.shared.map((x) => ({ ...x, genre: x.genre ?? '', tags: x.tags ?? [], price: 0 }))
    cache = saved
  } catch {
    cache = EMPTY
  }
  return cache
}

export function updateSocial(change: (s: Social) => Partial<Social>) {
  cache = { ...read(), ...change(read()) }
  try {
    sessionStorage.setItem(KEY, JSON.stringify(cache))
  } catch {
    /* storage unavailable: kept for this page view */
  }
  listeners.forEach((l) => l())
}

export function clearSocial() {
  cache = EMPTY
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useSocial(): Social {
  return useSyncExternalStore(subscribe, read, read)
}

/** D2 step 6: the average including the user's rating. */
export function averageWith(rating: number, count: number, mine?: number) {
  if (!mine) return { rating, count }
  return { rating: (rating * count + mine) / (count + 1), count: count + 1 }
}
