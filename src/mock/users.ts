import { getAccount } from '../state/account'
import nazar from '../assets/images/avatar-nazar.jpg'
import alex from '../assets/images/avatar-alex.jpg'
import samantha from '../assets/images/avatar-samantha.jpg'
import mazerunner from '../assets/images/avatar-mazerunner.jpg'
import promptwizard from '../assets/images/avatar-prompt-wizard.jpg'
import cricketfan from '../assets/images/avatar-cricket-fan.jpg'
import sebastian from '../assets/images/avatar-sebastian.jpg'

export type Tier = 'Starter' | 'Creator' | 'Enterprise'

export type User = {
  id: string
  handle: string
  name: string
  avatar?: string
  tier: Tier
  bio?: string
  gameCount?: number
}

export const users = {
  nazar: {
    id: 'nazar',
    handle: 'nazar_m',
    name: 'Nazar M.',
    avatar: nazar,
    tier: 'Creator',
    bio: 'Game designer and prompt engineer. Building card games on SNAP since 2024. Focused on multiplayer tabletop conversions.',
    gameCount: 12,
  },
  alex: { id: 'alex', handle: 'alex_prod', name: 'Alex', avatar: alex, tier: 'Starter' },
  samantha: { id: 'samantha', handle: 'samantha_design', name: 'Samantha', avatar: samantha, tier: 'Creator' },
  mazerunner: { id: 'mazerunner', handle: 'mazerunner', name: 'Maze Runner', avatar: mazerunner, tier: 'Creator', gameCount: 6 },
  promptwizard: { id: 'promptwizard', handle: 'promptwizard', name: 'Prompt Wizard', avatar: promptwizard, tier: 'Creator', bio: 'Physics and mechanics guru' },
  cricketfan: { id: 'cricketfan', handle: 'cricket_fan_99', name: 'Cricket Fan', avatar: cricketfan, tier: 'Creator', bio: 'Cricket game empire builder' },
  sebastian: { id: 'sebastian', handle: 'sebastian', name: 'Sebastian', avatar: sebastian, tier: 'Creator' },
  pete: { id: 'pete', handle: 'pete', name: 'Pete', tier: 'Creator' },
  adamstar: { id: 'adamstar', handle: 'adamstar', name: 'Adam Star', tier: 'Creator' },
  luna: { id: 'luna', handle: 'luna_kai', name: 'Luna Kai', tier: 'Creator' },
  rowan: { id: 'rowan', handle: 'rowan_ash', name: 'Rowan Ash', tier: 'Creator' },
  soren: { id: 'soren', handle: 'soren_voss', name: 'Soren Voss', tier: 'Creator' },
  maya: { id: 'maya', handle: 'maya_zen', name: 'Maya Zen', tier: 'Starter' },
} satisfies Record<string, User>

export type UserId = keyof typeof users
/**
 * The signed-in user is the mock user Nazar ('nazar'; 'me' on comments made in this session). Their name, username and
 * picture follow A2 edits (then the A1 profile of a new account), and their tier follows the persona, so the change
 * shows everywhere: sidebar, comments, threads, bylines, profile.
 */
function signedIn(): User {
  let saved: { persona?: string; profile?: { displayName: string; username: string } | null } = {}
  try {
    saved = JSON.parse(sessionStorage.getItem('snap-proto-persona') ?? '{}')
  } catch {
    /* storage unavailable: the mock user as is */
  }
  const account = getAccount()
  const base = users.nazar
  return {
    ...base,
    name: account.displayName ?? saved.profile?.displayName ?? base.name,
    handle: account.username ?? saved.profile?.username ?? base.handle,
    avatar: account.avatar ?? (saved.profile ? undefined : base.avatar),
    tier: saved.persona === 'starter' ? 'Starter' : 'Creator',
  }
}

export const userById = (id: string): User =>
  id === 'nazar' || id === 'me' ? signedIn() : ((users as Record<string, User>)[id] ?? users.nazar)
