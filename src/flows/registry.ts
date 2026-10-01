// Every flow in docs/flows.md. Update `status` as flows are built and approved.
import type { Persona } from '../state/persona'

export type FlowStatus = 'Not started' | 'Built' | 'Approved'

export type Flow = {
  id: string
  title: string
  group: string
  subflow?: boolean
  appendix?: boolean
  status: FlowStatus
  /** Route to start the flow, once built. */
  start?: string
  /** Extra Start buttons that open straight into one branch, e.g. C3 breaking vs non-breaking. */
  branches?: { label: string; start: string; persona?: Persona }[]
  /** Persona the flow starts as; the launcher switches to it. */
  persona?: Persona
}

const f = (
  group: string,
  id: string,
  title: string,
  opts: Partial<Pick<Flow, 'subflow' | 'appendix' | 'status' | 'start' | 'persona' | 'branches'>> = {},
): Flow => ({ group, id, title, status: 'Not started', ...opts })

const sub = { subflow: true }
const appx = { appendix: true }

export const flows: Flow[] = [
  f('A. Guest', 'G1', 'Guest browse and play', { status: 'Built', start: '/', persona: 'guest' }),
  f('A. Guest', 'G1b', 'Guest browses Boosts and Playbooks', { ...sub, status: 'Built', start: '/library?tab=skills', persona: 'guest' }),
  f('A. Guest', 'G1c', 'Guest comments, votes or posts in Community', { ...sub, status: 'Built', start: '/community', persona: 'guest' }),
  f('A. Guest', 'G2', 'Guest prompt taster', { status: 'Built', start: '/', persona: 'guest' }),
  f('A. Guest', 'G2b', 'Guest hits the 10-message limit', { ...sub, status: 'Built', start: '/chat?demo=limit', persona: 'guest' }),
  f('A. Guest', 'G2c', 'Guest asks something off-topic', { ...sub, status: 'Built', start: '/chat', persona: 'guest' }),

  f('B. Account', 'A1', 'Sign up (new user)', { status: 'Built', start: '/sign-up', persona: 'guest' }),
  f('B. Account', 'A1b', 'Email already has an account', { ...sub, status: 'Built', start: '/sign-up/email', persona: 'guest' }),
  f('B. Account', 'A1c', 'Verification link expired', { ...sub, status: 'Built', start: '/verify?link=expired', persona: 'guest' }),
  f('B. Account', 'A2', 'Edit profile', { status: 'Built', start: '/settings', persona: 'creator' }),
  f('B. Account', 'A2b', 'Data-retention preference', { ...sub, status: 'Built', start: '/settings?tab=privacy', persona: 'creator', branches: [{ label: 'As Starter (plan gate)', start: '/settings?tab=privacy', persona: 'starter' }] }),
  f('B. Account', 'A3', 'Log in (returning user)', { status: 'Built', start: '/log-in', persona: 'guest' }),
  f('B. Account', 'A4', 'Forgot password', { status: 'Built', start: '/log-in/forgot', persona: 'guest' }),

  f('C. Create', 'C1', 'First build with SNAP', { status: 'Built', start: '/project/new', persona: 'starter' }),
  f('C. Create', 'C1c', 'Build blocked by security', { ...sub, status: 'Built', start: '/project/new?demo=blocked', persona: 'starter' }),
  f('C. Create', 'C1d', 'Game type and scoring suggestion', { ...sub, status: 'Built', start: '/project/new?demo=final', persona: 'starter' }),
  f('C. Create', 'C2', 'Bring my own game (upload)', { status: 'Built', start: '/project/upload', persona: 'starter' }),
  f('C. Create', 'C2c', 'Bot-ready upload check', { ...sub, status: 'Built', start: '/project/upload?sample=nobot&autorun=1', persona: 'starter' }),
  f('C. Create', 'C3', 'Iterate on a game', {
    status: 'Built',
    start: '/project/century',
    persona: 'starter',
    branches: [
      { label: 'Non-breaking', start: '/project/century?try=darker-cards' },
      { label: 'Breaking', start: '/project/century?try=first-to-50' },
    ],
  }),
  f('C. Create', 'C4', 'Fork a variation', {
    status: 'Built',
    start: '/project/century',
    persona: 'starter',
    branches: [
      { label: 'From suggestion', start: '/project/century?try=t10' },
      { label: 'At the limit', start: '/project/century?variations=3&try=t10' },
      { label: 'Projects overview (demo)', start: '/project/overview?demo=variations' },
    ],
  }),
  f('C. Create', 'C5', 'Restore from version history', { status: 'Built', start: '/project/century?history=c3', persona: 'starter' }),
  f('C. Create', 'C6', "Remix someone else's game", {
    status: 'Built',
    start: '/game/tic-tac-toe',
    persona: 'creator',
    branches: [{ label: 'As Starter (plan gate)', start: '/game/tic-tac-toe', persona: 'starter' }],
  }),

  f('D. Publish', 'P1', 'Submit for review', {
    status: 'Built',
    start: '/project/century?played=1',
    persona: 'creator',
    branches: [{ label: 'As Starter (plan gate)', start: '/project/century?played=1', persona: 'starter' }],
  }),
  f('D. Publish', 'P2a', 'Approved', { ...sub, status: 'Built', start: '/project/century?played=1&review=pending', persona: 'creator' }),
  f('D. Publish', 'P2c', 'Blocked', { ...sub, status: 'Built', start: '/project/century?played=1&review=pending', persona: 'creator' }),
  f('D. Publish', 'Game is live', 'Game is live', { status: 'Built', start: '/project/century?played=1&review=pending', persona: 'creator' }),
  f('D. Publish', 'P3', 'Update a live game', {
    status: 'Built',
    start: '/project/century?played=1&live=1',
    persona: 'creator',
  }),
  f('D. Publish', 'P3b', 'Change conflicts with the game canon', { ...sub, status: 'Built', start: '/project/century?played=1&live=1', persona: 'creator' }),
  f('D. Publish', 'P3c', 'Reset the leaderboard after a gameplay update', { ...sub, status: 'Built', start: '/project/century?played=1&live=1&shot=live-approved', persona: 'creator' }),
  f('D. Publish', 'P4', 'Undo update', { status: 'Built', start: '/project/century?history=c3&played=1&live=1', persona: 'creator' }),

  f('G. Bot module', 'B1', 'Build a community bot', {
    status: 'Built',
    start: '/game/tic-tac-toe',
    persona: 'creator',
    branches: [{ label: 'As Starter (plan gate)', start: '/game/tic-tac-toe', persona: 'starter' }],
  }),
  f('G. Bot module', 'B1a', 'AI asks follow-up questions', { ...sub, status: 'Built', start: '/game/tic-tac-toe', persona: 'creator' }),
  f('G. Bot module', 'B1c', 'Bot returned or blocked', { ...sub, status: 'Built', start: '/game/tic-tac-toe', persona: 'creator' }),
  f('G. Bot module', 'B2', 'Bot review status', { status: 'Built', start: '/bots', persona: 'creator' }),
  f('G. Bot module', 'B3', 'Play against a bot', {
    status: 'Built',
    start: '/game/tic-tac-toe',
    persona: 'starter',
    branches: [{ label: 'As Creator', start: '/game/tic-tac-toe', persona: 'creator' }],
  }),
  f('G. Bot module', 'B3b', 'Report a bot', { ...sub, status: 'Built', start: '/game/tic-tac-toe', persona: 'starter' }),
  f('G. Bot module', 'B4', 'View leaderboards', {
    status: 'Built',
    start: '/game/tic-tac-toe/leaderboards',
    persona: 'creator',
    branches: [{ label: 'As Starter', start: '/game/tic-tac-toe/leaderboards', persona: 'starter' }],
  }),
  f('G. Bot module', 'B5', 'Reset the leaderboard', { status: 'Built', start: '/game/century/leaderboards', persona: 'creator' }),

  f('E. Monetisation', 'M1', 'Upgrade and checkout', {
    status: 'Built',
    start: '/upgrade',
    persona: 'starter',
    branches: [
      { label: 'From a gate (Remix)', start: '/game/tic-tac-toe' },
      { label: 'Second project', start: '/project/new?demo=has-project' },
    ],
  }),
  f('E. Monetisation', 'M1b', 'Payment failed', { ...sub, status: 'Built', start: '/upgrade/checkout', persona: 'starter' }),
  f('E. Monetisation', 'M1c', 'Enterprise enquiry', { ...sub, status: 'Built', start: '/upgrade/enterprise', persona: 'starter' }),
  f('E. Monetisation', 'M1d', 'Manage or cancel plan', { ...sub, status: 'Built', start: '/settings?tab=billing', persona: 'creator' }),
  f('E. Monetisation', 'M2a', 'Low credits', { status: 'Built', start: '/project/century?credits=12', persona: 'starter', branches: [{ label: 'As Creator', start: '/project/century?credits=12', persona: 'creator' }] }),
  f('E. Monetisation', 'M2b', 'Not enough credits to build', { status: 'Built', start: '/project/new?credits=3', persona: 'starter', branches: [{ label: 'Update a draft', start: '/project/century?credits=3', persona: 'starter' }] }),
  f('E. Monetisation', 'M3', 'Project or variation limit', { status: 'Built', start: '/project/new?demo=has-project', persona: 'starter', branches: [{ label: 'Variation limit', start: '/project/century?variations=3&try=t10', persona: 'starter' }] }),
  f('E. Monetisation', 'M4a', 'Off-topic prompt', { status: 'Built', start: '/project/new', persona: 'starter', branches: [{ label: 'On a draft (C3)', start: '/project/century', persona: 'starter' }] }),
  f('E. Monetisation', 'M4b', 'Fair-usage limit', { status: 'Built', start: '/project/century', persona: 'starter', branches: [{ label: 'As Creator (higher cap)', start: '/project/century', persona: 'creator' }] }),

  f('F. Discover and community', 'D1', 'Library browse', { status: 'Built', start: '/library', persona: 'starter' }),
  f('F. Discover and community', 'D1b', 'No results', { ...sub, status: 'Built', start: '/library', persona: 'starter' }),
  f('F. Discover and community', 'D2', 'Play and rate a game', { status: 'Built', start: '/game/century', persona: 'starter' }),
  f('F. Discover and community', 'D2b', 'Comment on a game', { ...sub, status: 'Built', start: '/game/century', persona: 'starter' }),
  f('F. Discover and community', 'D2c', 'Flag a comment', { ...sub, status: 'Built', start: '/game/century', persona: 'starter' }),
  f('F. Discover and community', 'D2d', 'View full prompt', { ...sub, status: 'Built', start: '/game/century', persona: 'starter' }),
  f('F. Discover and community', 'D2e', 'Save as template', { ...sub, status: 'Built', start: '/game/century', persona: 'starter', branches: [{ label: 'My Library: Saved Games', start: '/my-library', persona: 'starter' }] }),
  f('F. Discover and community', 'D2f', 'Report a game', { ...sub, status: 'Built', start: '/game/century', persona: 'starter' }),
  f('F. Discover and community', 'D3', 'Comment and vote on a thread', { status: 'Built', start: '/community/level-3-layout', persona: 'starter' }),
  f('F. Discover and community', 'D3b', 'Start a thread', { ...sub, status: 'Built', start: '/community', persona: 'creator', branches: [{ label: 'As Starter (plan gate)', start: '/community', persona: 'starter' }] }),
  f('F. Discover and community', 'D3c', 'Flag a post or reply', { ...sub, status: 'Built', start: '/community/level-3-layout', persona: 'starter' }),
  f('F. Discover and community', 'D4', 'Add a free Boost or Playbook file', { status: 'Built', start: '/library/item/card-shuffle', persona: 'creator', branches: [{ label: 'As Starter (plan gate)', start: '/library/item/card-shuffle', persona: 'starter' }, { label: 'My Library: Boosts', start: '/my-library?tab=skills', persona: 'creator' }] }),
  f('F. Discover and community', 'D4b', 'Buy a paid Boost or Playbook file', { ...sub, status: 'Built', start: '/library/item/bot-decision-tree', persona: 'creator' }),
  f('F. Discover and community', 'D4c', 'Use a Boost in a build', { ...sub, status: 'Built', start: '/library/item/card-shuffle', persona: 'creator' }),
  f('F. Discover and community', 'D4d', 'Share your own Boost or Playbook file', { ...sub, status: 'Built', start: '/library?tab=skills', persona: 'creator' }),
  f('F. Discover and community', 'D5', 'Creator profile and follow', { status: 'Built', start: '/creator/mazerunner', persona: 'starter' }),

  f('Appendix (not yet in the inventory)', 'C1b', 'Build fails', { ...appx, status: 'Built', start: '/project/new?outcome=fail', persona: 'starter' }),
  f('Appendix (not yet in the inventory)', 'C2b', 'Upload blocked', { ...appx, status: 'Built', start: '/project/upload?sample=blocked', persona: 'starter' }),
  f('Appendix (not yet in the inventory)', 'P1b', 'Game not yet completed', { ...appx, status: 'Built', start: '/project/century', persona: 'creator' }),
  f('Appendix (not yet in the inventory)', 'P2b', 'Returned with reasons', {
    ...appx,
    status: 'Built',
    start: '/project/century?played=1&review=pending',
    persona: 'creator',
    branches: [{ label: 'Live game update', start: '/project/century?played=1&live=1' }],
  }),
  f('Appendix (not yet in the inventory)', 'A5', 'Wrong sign-in method', { ...appx, status: 'Built', start: '/log-in', persona: 'guest' }),
  f('Appendix (not yet in the inventory)', 'A6', 'Session expired mid-work', { ...appx, status: 'Built', start: '/project/century?expire=1', persona: 'creator' }),
]
