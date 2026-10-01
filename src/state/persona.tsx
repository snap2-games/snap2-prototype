import { clearPublished } from './published'
import { clearSocial } from './social'
import { clearAccount } from './account'
import { clearUsage } from './usage'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Persona = 'guest' | 'starter' | 'creator'

export const personas: { id: Persona; label: string }[] = [
  { id: 'guest', label: 'Guest' },
  { id: 'starter', label: 'Starter' },
  { id: 'creator', label: 'Creator' },
]

/*
  flows.md tier table: Starter gets 100 one-time credits. Creator gets a monthly allowance
  that is not set yet (open item 6), so 500 is a placeholder. See OPEN_QUESTIONS.md.
*/
export const CREDIT_ALLOWANCE: Record<Persona, number> = { guest: 0, starter: 100, creator: 500 }

/** P1 to P2: where a submitted game stands. Live games count plays (Game is live step 5). */
export type Review = {
  status: 'in review' | 'live' | 'blocked' | 'returned'
  /** The version submitted (first submission). */
  version?: number
  /** P2b: the reviewer's notes when a game is returned with reasons. */
  notes?: string[]
  visibility: 'public' | 'private'
  emails: string[]
  at: number
  plays?: number
  reason?: string
  /** Once live: the version players get. Changes never edit it in place (P3). */
  liveVersion?: number
  /** P3 / P4: a newer (or restored) version in review, or blocked, while the live one stays. */
  pending?: { version: number; status: 'in review' | 'blocked' | 'returned'; at: number; reason?: string; notes?: string[] }
}

/** "In review", "Live, private, 0 plays", "Blocked": one wording everywhere. */
export function reviewLabel(r: Review) {
  const vis = r.visibility === 'private' ? ', private' : ''
  if (r.status === 'live') {
    const live = `Live${r.liveVersion ? ` v${r.liveVersion}` : ''}${vis}, ${r.plays ?? 0} ${r.plays === 1 ? 'play' : 'plays'}`
    return r.pending ? `${live} · v${r.pending.version} ${r.pending.status}` : live
  }
  if (r.status === 'blocked') return 'Blocked'
  if (r.status === 'returned') return 'Returned: needs changes'
  return `In review${vis}`
}

/** Set by A1 step 5. When present, the user just created their account. */
export type Profile = { displayName: string; username: string }

/** A project made in this session (C1 step 14: saved as draft v1). A variation (C4) names the project it was forked from. */
export type NewProject = {
  id: string
  name: string
  version: number
  parentId?: string
  /** C6: the Library game this project remixes. */
  remixOf?: string
  /** Last saved (set on every addProject). */
  updatedAt?: number
  /** P1: submitted for review (public and private games alike); P2a/P2c: the outcome. */
  review?: Review
}

type PersonaState = {
  persona: Persona
  profile: Profile | null
  setProfile: (p: Profile | null) => void
  projects: NewProject[]
  addProject: (p: NewProject) => void
  /** Projects overview: delete a project or variation. */
  removeProject: (id: string) => void
  /** Mock projects (sidebar) deleted in this session. */
  deleted: string[]
  /** M1 stand-in: switch to Creator without losing this session's projects. */
  upgrade: () => void
  /** A6: signed back in as an account on another plan. Plan and credits change; the work on screen stays. */
  setTier: (p: 'starter' | 'creator') => void
  credits: number
  allowance: number
  annotations: boolean
  setPersona: (p: Persona) => void
  setCredits: (n: number) => void
  setAnnotations: (on: boolean) => void
  reset: () => void
}

const STORAGE_KEY = 'snap-proto-persona'

type Saved = {
  persona: Persona
  credits: number
  annotations: boolean
  profile?: Profile | null
  projects?: NewProject[]
  deleted?: string[]
}

function load(): Saved | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Saved) : null
  } catch {
    return null
  }
}

/** Saved project chats (C3 drafts) go with the projects list: cleared on persona switch and Reset. */
function clearDrafts() {
  try {
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith('snap-proto-draft-'))
      .forEach((k) => sessionStorage.removeItem(k))
  } catch {
    /* storage unavailable */
  }
}

const PersonaContext = createContext<PersonaState | null>(null)

export function PersonaProvider({ children }: { children: ReactNode }) {
  const saved = load()
  const [persona, setPersonaState] = useState<Persona>(saved?.persona ?? 'guest')
  const [credits, setCredits] = useState<number>(saved?.credits ?? CREDIT_ALLOWANCE[saved?.persona ?? 'guest'])
  const [annotations, setAnnotations] = useState<boolean>(saved?.annotations ?? false)
  const [profile, setProfile] = useState<Profile | null>(saved?.profile ?? null)
  const [projects, setProjects] = useState<NewProject[]>(saved?.projects ?? [])
  // Updating a project keeps its place in the list (and its parent, for variations).
  const [deleted, setDeleted] = useState<string[]>(saved?.deleted ?? [])
  const addProject = useCallback((next: NewProject) => {
    const p = { ...next, updatedAt: Date.now() }
    setProjects((list) => (list.some((x) => x.id === p.id) ? list.map((x) => (x.id === p.id ? { ...x, ...p } : x)) : [...list, p]))
  }, [])
  const removeProject = useCallback((id: string) => {
    setProjects((list) => list.filter((x) => x.id !== id))
    setDeleted((list) => (list.includes(id) ? list : [...list, id]))
  }, [])

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ persona, credits, annotations, profile, projects, deleted }))
    } catch {
      /* storage unavailable: state still works for this tab */
    }
  }, [persona, credits, annotations, profile, projects, deleted])

  const setPersona = useCallback((p: Persona) => {
    setPersonaState(p)
    setCredits(CREDIT_ALLOWANCE[p])
    // Switching persona from the toolbar shows the standard mock user again.
    setProfile(null)
    setProjects([])
    setDeleted([])
    clearDrafts()
  }, [])

  const upgrade = useCallback(() => {
    setPersonaState('creator')
    setCredits(CREDIT_ALLOWANCE.creator)
  }, [])
  const setTier = useCallback((p: 'starter' | 'creator') => {
    setPersonaState((current) => {
      if (current !== p) setCredits(CREDIT_ALLOWANCE[p])
      return p
    })
  }, [])

  const reset = useCallback(() => {
    // Reset also empties the public Library of this session's published games.
    clearPublished()
    clearSocial()
    clearAccount()
    clearUsage()
    setPersonaState('guest')
    setCredits(CREDIT_ALLOWANCE.guest)
    setAnnotations(false)
    setProfile(null)
    setProjects([])
    setDeleted([])
    clearDrafts()
  }, [])

  const value = useMemo(
    () => ({
      persona,
      profile,
      setProfile,
      projects,
      addProject,
      removeProject,
      deleted,
      upgrade,
      setTier,
      credits,
      allowance: CREDIT_ALLOWANCE[persona],
      annotations,
      setPersona,
      setCredits,
      setAnnotations,
      reset,
    }),
    [persona, profile, projects, addProject, removeProject, deleted, upgrade, setTier, credits, annotations, setPersona, reset],
  )

  return <PersonaContext.Provider value={value}>{children}</PersonaContext.Provider>
}

export function usePersona() {
  const ctx = useContext(PersonaContext)
  if (!ctx) throw new Error('usePersona must be used inside PersonaProvider')
  return ctx
}
