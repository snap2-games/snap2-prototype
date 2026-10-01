import type { GateAction } from '../components/ui/gateCopy'
import type { Persona } from './persona'

/*
  What each persona may do, from the tier table in docs/flows.md.
  - allowed:   go ahead
  - sign-up:   guest, show the gate modal (pending action saved)
  - upgrade:   Starter, Creator-only feature: go to M1 Upgrade (not built yet, placeholder modal)
  - unsettled: tier table says "See open items" (Starter saving a score); allowed for now
*/
export type Access = 'allowed' | 'sign-up' | 'upgrade' | 'unsettled'

const creatorOnly: GateAction[] = ['remix', 'post', 'download', 'share', 'build a bot']

export function accessFor(action: GateAction, persona: Persona): Access {
  if (persona === 'guest') return 'sign-up'
  if (persona === 'creator') return 'allowed'
  if (creatorOnly.includes(action)) return 'upgrade'
  if (action === 'save score') return 'unsettled'
  return 'allowed'
}
