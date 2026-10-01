/*
  Gate modal copy, one entry per gated action (guest persona).
  Verbatim lines come from docs/flows.md and docs/gate-copy.md. Where the doc only says "the sign-up modal names
  the action", the copy is a placeholder and the modal shows a "Placeholder" badge.
*/
export type GateAction =
  | 'build'
  | 'guest limit'
  | 'comment'
  | 'vote'
  | 'post'
  | 'save score'
  | 'rate'
  | 'remix'
  | 'full prompt'
  | 'download'
  | 'follow'
  | 'template'
  | 'report'
  | 'share'
  | 'build a bot'
  | 'my library'
  | 'leaderboards'

export type GateCopy = {
  headline: string
  body?: string
  cta: string
  /** Where the copy came from, shown in the gallery. */
  source: string
  placeholder: boolean
}

const named = (verb: string, flow: string): GateCopy => ({
  headline: `Sign up to ${verb}`,
  body: 'Create a free account to keep going.',
  cta: 'Sign up free',
  source: `${flow}: modal names the action, no exact copy`,
  placeholder: true,
})

const final = (headline: string, body: string): GateCopy => ({
  headline,
  body,
  cta: 'Sign up free',
  source: 'docs/gate-copy.md',
  placeholder: false,
})

export const gateCopy: Record<GateAction, GateCopy> = {
  build: {
    headline: 'Sign up free to build.',
    body: '100 credits to start.',
    cta: 'Sign up free',
    source: 'G2 step 7',
    placeholder: false,
  },
  'guest limit': {
    headline: "You've reached the guest limit.",
    body: 'Sign up free to keep going.',
    cta: 'Sign up free',
    source: 'G2b step 3',
    placeholder: false,
  },
  'save score': {
    headline: 'Save your score?',
    body: "Sign up, it's free.",
    cta: 'Sign up free',
    source: 'G1 step 8',
    placeholder: false,
  },
  comment: final('Join the discussion', 'Create a free account to comment and reply. Takes seconds, no credit card needed.'),
  vote: final('Have your say', 'Create a free account to vote on threads. Takes seconds, no credit card needed.'),
  post: final('Start the conversation', 'Posting your own thread needs a free account. Sign up to get started.'),
  rate: final('Rate this game', 'Create a free account to leave a rating. Takes seconds, no credit card needed.'),
  remix: final('Build on this one', 'Remixing a game needs a free account. Sign up free and start your own version.'),
  'full prompt': final('See how it was built', 'The full prompt journey is for signed-up creators. Sign up free to see every step.'),
  download: final('Take this with you', 'Downloading a Boost or Playbook file needs a free account. Sign up free to add it to your library.'),
  follow: named('follow creators', 'Tier table: guests cannot follow'),
  template: named('save templates', 'D2e: signed-in only'),
  report: named('flag or report', 'D2c, D2f, D3c: signed-in only'),
  share: named('share Boosts and Playbooks', 'D4d: Creator plan'),
  'build a bot': named('build a bot', 'B1: Creator plan, signed-in only'),
  leaderboards: named('view the full leaderboard', 'Game Detail leaderboard widget: signed-in only'),
  'my library': named('use My Library', 'My Library (PM ruling: guests see it, then the sign-up gate)'),
}

export const gateActions = Object.keys(gateCopy) as GateAction[]
