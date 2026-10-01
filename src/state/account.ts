/*
  Account settings for this session (A2 profile edits, A2b data retention). They belong to the signed-in account
  rather than a persona, so switching Starter and Creator keeps them (both are the same mock user); the prototype
  bar's Reset clears them, like everything else in the session.
*/
import { useSyncExternalStore } from 'react'

export type Account = {
  /** A2: edited profile. Unset fields fall back to the A1 profile or the mock user. */
  displayName?: string
  username?: string
  /** A small data URL, so it survives a reload. */
  avatar?: string
  /** A2b: whether the AI provider may keep prompts and builds. On by default. */
  retention: boolean
  /** When the retention preference was last saved. */
  retentionAt?: number
  /** M1: the Creator plan's billing period and start, set at checkout (M1d shows them). */
  billing?: 'monthly' | 'annual'
  subscribedAt?: number
  /** M1d: the plan is cancelled and ends on this date (end of the billing period). */
  endsAt?: number
}

const KEY = 'snap-proto-account'
const EMPTY: Account = { retention: true }
const listeners = new Set<() => void>()
let cache: Account | null = null

function read(): Account {
  if (cache) return cache
  try {
    cache = { ...EMPTY, ...(JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Partial<Account>) }
  } catch {
    cache = EMPTY
  }
  return cache
}

/** The current account settings, outside React (e.g. for mock user lookups). */
export const getAccount = () => read()

export function updateAccount(change: Partial<Account>) {
  cache = { ...read(), ...change }
  try {
    sessionStorage.setItem(KEY, JSON.stringify(cache))
  } catch {
    /* storage unavailable: kept for this page view */
  }
  listeners.forEach((l) => l())
}

export function clearAccount() {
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

export function useAccount(): Account {
  return useSyncExternalStore(subscribe, read, read)
}
