import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Annotation } from '../components/ui/Annotation'
import { GateModal } from '../components/ui/GateModal'
import { gateCopy, type GateAction } from '../components/ui/gateCopy'
import { itemById } from '../mock/library'
import { accessFor } from './access'
import { usePersona } from './persona'

/*
  Pending action and return point (CLAUDE.md section 8), shared by every flow.
  When a guest hits a gated action: save the action and the current route, open the gate
  modal, and after mock sign-up return to that route so the screen can finish the action.
*/
export type PendingAction = {
  action: GateAction
  returnTo: string
  /** Anything the screen needs to finish the action, e.g. the guest chat. */
  payload?: unknown
  /** What the action is about, when the gate copy names it: "boost" or "playbook" for rating an item (default "game"). */
  noun?: string
  /** Flow step shown on the gate modal when annotations are on, e.g. ['G2', 7]. */
  step?: [string, string | number]
}

type GateState = {
  pending: PendingAction | null
  /** Returns true if the user may go ahead; otherwise saves the action and opens the gate. */
  requireAccount: (action: GateAction, payload?: unknown, step?: [string, string | number], returnTo?: string, noun?: string) => boolean
  /**
   * Run a gated action using the tier table: guests get the gate modal (action saved),
   * Starters go to the M1 stand-in for Creator-only actions (then back to finish them), everyone else runs it.
   */
  act: (action: GateAction, opts: { run: () => void; payload?: unknown; noun?: string; step?: [string, string | number]; returnTo?: string }) => void
  /** Read once by the return screen, then cleared. */
  takePending: () => PendingAction | null
  /** Drop the pending action without using it (the "No" branch). */
  clearPending: () => void
}

const KEY = 'snap-proto-pending'

function read(): PendingAction | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as PendingAction) : null
  } catch {
    return null
  }
}

function write(p: PendingAction | null) {
  try {
    if (p) sessionStorage.setItem(KEY, JSON.stringify(p))
    else sessionStorage.removeItem(KEY)
  } catch {
    /* storage unavailable: the pending action lives for this page view only */
  }
}

const GateContext = createContext<GateState | null>(null)

export function GateProvider({ children }: { children: ReactNode }) {
  const { persona } = usePersona()
  const navigate = useNavigate()
  const [pending, setPending] = useState<PendingAction | null>(read)
  const [open, setOpen] = useState(false)

  const requireAccount = useCallback(
    (action: GateAction, payload?: unknown, step?: [string, string | number], returnTo?: string, noun?: string) => {
      if (persona !== 'guest') return true
      // Return point: this screen, unless the action names one (e.g. My Library opens after sign-up).
      const next = { action, returnTo: returnTo ?? (window.location.hash.slice(1) || '/'), payload, step, noun }
      setPending(next)
      write(next)
      setOpen(true)
      return false
    },
    [persona],
  )

  const act = useCallback(
    (action: GateAction, opts: { run: () => void; payload?: unknown; noun?: string; step?: [string, string | number]; returnTo?: string }) => {
      const access = accessFor(action, persona)
      if (access === 'sign-up') requireAccount(action, opts.payload, opts.step, opts.returnTo, opts.noun)
      else if (access === 'upgrade') {
        // Starter, Creator-only action: save it and go to M1 (stand-in); back here afterwards to finish it.
        const next = { action, returnTo: window.location.hash.slice(1) || '/', payload: opts.payload, step: opts.step }
        setPending(next)
        write(next)
        navigate('/upgrade')
      } else opts.run()
    },
    [persona, requireAccount, navigate],
  )

  const takePending = useCallback(() => {
    const p = read()
    write(null)
    setPending(null)
    return p
  }, [])

  const clearPending = useCallback(() => {
    setPending(null)
    write(null)
  }, [])

  // TEST jump links: `?gate=remix` on any screen opens that gate popup for a guest, returning to the same screen.
  const location = useLocation()
  useEffect(() => {
    const query = new URLSearchParams(location.search)
    const wanted = query.get('gate')
    if (!wanted || persona !== 'guest' || !(wanted in gateCopy)) return
    query.delete('gate')
    const rest = query.toString()
    // Rating on a Boost or Playbook page names it, as the real click does.
    const item = itemById(location.pathname.match(/^\/library\/item\/(.+)$/)?.[1] ?? '')
    const noun = item ? (item.kind === 'skill' ? 'boost' : 'playbook') : undefined
    const next = { action: wanted as GateAction, returnTo: location.pathname + (rest ? `?${rest}` : ''), payload: undefined, step: undefined, noun }
    setPending(next)
    write(next)
    setOpen(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key])

  const dismiss = () => {
    // "No" branch: back on the same screen, nothing saved.
    setOpen(false)
    clearPending()
  }

  const value = useMemo(
    () => ({ pending, requireAccount, act, takePending, clearPending }),
    [pending, requireAccount, act, takePending, clearPending],
  )

  return (
    <GateContext.Provider value={value}>
      {children}
      {pending && (
        <GateModal
          open={open}
          action={pending.action}
          noun={pending.noun}
          note={pending.step && <Annotation flow={pending.step[0]} step={pending.step[1]} />}
          onClose={dismiss}
          onSignUp={() => {
            setOpen(false)
            navigate('/sign-up')
          }}
          onGoogle={() => {
            setOpen(false)
            navigate('/sign-up/google')
          }}
          onLogIn={() => {
            setOpen(false)
            navigate('/log-in')
          }}
        />
      )}
    </GateContext.Provider>
  )
}

export function useGate() {
  const ctx = useContext(GateContext)
  if (!ctx) throw new Error('useGate must be used inside GateProvider')
  return ctx
}

/**
 * On a screen that can finish a gated action: when the user comes back from sign-up
 * (A1 step 6) to this exact route, hand the saved action to the screen once.
 */
export function useCompletePending(handler: (p: PendingAction) => void) {
  const { persona } = usePersona()
  const { pending, takePending } = useGate()
  const location = useLocation()

  useEffect(() => {
    if (persona === 'guest' || !pending) return
    // A Starter on the way to M1 for a Creator-only action: finish it only after the upgrade.
    if (accessFor(pending.action, persona) === 'upgrade') return
    if (pending.returnTo !== location.pathname + location.search) return
    const p = takePending()
    if (p) handler(p)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persona, pending, location.pathname, location.search])
}
