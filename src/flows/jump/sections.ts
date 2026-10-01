/*
  TEST jump links for every flow outside the Bot module (the Bot module has its own in flows/b1/BotScreensPanel).
  Every link is one click: it sets the persona if it needs a different one, then goes straight to a named screen or
  outcome. Screens read their starting state from the address (?view=, ?demo=, ?gate=...), so nothing needs arming
  first, nothing is greyed out, and the same link works again on a second click.
*/
import type { Persona } from '../../state/persona'
import type { Social } from '../../state/social'
import { ITEM_NOTES } from '../d4/SharePage'

/** `as`: the persona the screen needs, when it isn't the section's (or group's) own. */
export type JumpLink = {
  label: string
  to: string
  as?: Persona
  /** Remix this game first (C6) and go to the new project instead of `to`. */
  remix?: string
  /** Session state to put in place before going (saved templates, library, ratings, shared items, threads...). */
  seed?: Partial<Social>
}
/** `fresh`: start from a clean slate (the persona's plan, credits and projects reset) so the link always lands the same. */
/** `resetSocial`: also empty ratings, templates, library, follows, shared items and threads first. */
export type JumpGroup = { title: string; as?: Persona; fresh?: boolean; resetSocial?: boolean; links: JumpLink[] }
export type JumpSection = { id: string; title: string; as: Persona; groups: JumpGroup[] }

/** A path with query values encoded (gate names have spaces). */
const q = (path: string, params: Record<string, string>) =>
  `${path}?${Object.entries(params)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&')}`

const CENTURY = '/game/century'
const END = { view: 'end', score: '1240' }
const SKILL = '/library/item/card-shuffle'
const THREAD = '/community/level-3-layout'
const PAID = '/library/item/bot-decision-tree'

/** A Boost the user shared (D4d), in each review state. */
const SHARED = (status: 'in review' | 'live' | 'returned') => ({
  id: 'shared-demo',
  kind: 'skill' as const,
  title: 'Tie-breaker Rules',
  genre: 'Card & Board',
  tags: ['Tie-breaks', 'Sudden death', 'Turn-based'],
  authorId: 'nazar',
  covers: [],
  helps: 'Adds sudden-death and replay tie-breakers to any turn-based card game.',
  price: 0,
  usedIn: 0,
  rating: 0,
  ratingCount: 0,
  updated: 'Just now',
  status,
  notes: status === 'returned' ? ITEM_NOTES : undefined,
})

export const JUMP_SECTIONS: JumpSection[] = [
  {
    id: 'A',
    title: 'A. Guest',
    as: 'guest',
    groups: [
      {
        title: 'G1 Browse and play',
        links: [
          { label: 'Landing', to: '/' },
          { label: 'Discover', to: '/library' },
          { label: 'Game Detail', to: CENTURY },
          { label: 'Playing a game', to: q(CENTURY, { view: 'play', score: '140' }) },
          { label: 'End of game', to: q(CENTURY, END) },
          { label: 'Gate: save score', to: q(CENTURY, { ...END, gate: 'save score' }) },
          { label: 'Gate: rate', to: q(CENTURY, { ...END, gate: 'rate' }) },
          { label: 'Gate: remix', to: q(CENTURY, { gate: 'remix' }) },
          { label: 'Gate: full prompt', to: q(CENTURY, { gate: 'full prompt' }) },
          { label: 'Gate: comment', to: q(CENTURY, { gate: 'comment' }) },
          { label: 'Gate: vote', to: q(CENTURY, { gate: 'vote' }) },
          { label: 'Gate: save as template', to: q(CENTURY, { gate: 'template' }) },
          { label: 'Gate: report', to: q(CENTURY, { gate: 'report' }) },
        ],
      },
      {
        title: 'G1b Boosts and Playbooks',
        links: [
          { label: 'Boosts list', to: '/library?tab=skills' },
          { label: 'Playbooks list', to: '/library?tab=knowledge' },
          { label: 'Boost detail', to: SKILL },
          { label: 'Gate: download', to: q(SKILL, { gate: 'download' }) },
          { label: 'Gate: rate a Boost', to: q(SKILL, { gate: 'rate' }) },
        ],
      },
      {
        title: 'G1c Community',
        links: [
          { label: 'Community list', to: '/community' },
          { label: 'Thread', to: THREAD },
          { label: 'Gate: comment', to: q(THREAD, { gate: 'comment' }) },
          { label: 'Gate: vote', to: q(THREAD, { gate: 'vote' }) },
          { label: 'Gate: start a thread', to: q('/community', { gate: 'post' }) },
          { label: 'Gate: follow a creator', to: q('/creator/mazerunner', { gate: 'follow' }) },
        ],
      },
      {
        title: 'G2, G2b, G2c Guest chat',
        links: [
          { label: 'Chat: empty', to: '/chat' },
          { label: 'Chat: mid conversation', to: q('/chat', { demo: 'mid' }) },
          { label: 'Chat: final prompt ready', to: q('/chat', { demo: 'final' }) },
          { label: 'Gate: build', to: q('/chat', { demo: 'final', gate: 'build' }) },
          { label: 'Chat: 10 messages used', to: q('/chat', { demo: 'limit' }) },
          { label: 'Gate: guest limit reached', to: q('/chat', { demo: 'limit', gate: 'guest limit' }) },
          { label: 'Chat: off-topic reply', to: q('/chat', { demo: 'offtopic' }) },
        ],
      },
    ],
  },
  {
    id: 'B',
    title: 'B. Account',
    as: 'guest',
    groups: [
      {
        title: 'A1, A1b, A1c Sign up',
        links: [
          { label: 'Sign-up screen', to: '/sign-up' },
          { label: 'Google account picker', to: '/sign-up/google' },
          { label: 'Email form', to: '/sign-up/email' },
          { label: 'Email form: errors', to: q('/sign-up/email', { errors: '1' }) },
          { label: 'Email already has an account (A1b)', to: q('/sign-up/email', { exists: '1', email: 'taken@example.com' }) },
          { label: 'Verification email sent', to: '/sign-up/check-email' },
          { label: 'New verification email sent (A1c)', to: q('/sign-up/check-email', { resent: '1' }) },
          { label: 'Verification link expired (A1c)', to: q('/verify', { link: 'expired' }) },
          { label: 'Set display name and username', to: '/sign-up/profile' },
          { label: 'Username taken', to: q('/sign-up/profile', { demo: 'taken' }) },
        ],
      },
      {
        title: 'A3, A4, A5, A6 Log in',
        links: [
          { label: 'Log in', to: '/log-in' },
          { label: 'Google account picker', to: q('/log-in', { step: 'google' }) },
          { label: 'Email or password incorrect', to: q('/log-in', { problem: 'incorrect', email: 'starter@example.test' }) },
          { label: 'Google account signing in with a password (A5)', to: q('/log-in', { problem: 'google', email: 'nazar@example.com' }) },
          { label: 'Forgot password: enter email', to: '/log-in/forgot' },
          { label: 'Forgot password: link sent', to: q('/log-in/forgot', { sent: '1', email: 'starter@example.test' }) },
          { label: 'Forgot password: Google account, no email', to: q('/log-in/forgot', { sent: '1', email: 'nazar@example.com' }) },
          { label: 'Forgot password: no such account', to: q('/log-in/forgot', { sent: '1', email: 'nobody@example.test' }) },
          { label: 'Set a new password', to: q('/log-in/reset', { link: 'valid', email: 'starter@example.test' }) },
          { label: 'Reset link expired', to: q('/log-in/reset', { link: 'expired', email: 'starter@example.test' }) },
          { label: 'Session expired popup (A6)', to: q('/project/new', { expire: 'now' }), as: 'starter' },
        ],
      },
      {
        title: 'A2, A2b Settings',
        as: 'creator',
        links: [
          { label: 'Profile', to: '/settings' },
          { label: 'Profile: username taken', to: q('/settings', { demo: 'taken' }) },
          { label: 'Privacy (Creator)', to: q('/settings', { tab: 'privacy' }) },
          { label: 'Privacy: explain popup (Creator)', to: q('/settings', { tab: 'privacy', modal: 'explain' }) },
          { label: 'Privacy (Starter)', to: q('/settings', { tab: 'privacy' }), as: 'starter' },
          { label: 'Privacy: Creator feature popup (Starter)', to: q('/settings', { tab: 'privacy', modal: 'creator-only' }), as: 'starter' },
        ],
      },
    ],
  },
  {
    id: 'C',
    title: 'C. Create',
    as: 'starter',
    groups: [
      {
        title: 'C1, C1b, C1c First build',
        fresh: true,
        links: [
          { label: 'Chat: empty', to: '/project/new' },
          { label: 'Chat: final prompt ready', to: q('/project/new', { demo: 'final' }) },
          { label: 'Game type and scoring changed by a message (C1d)', to: q('/project/new', { demo: 'final', shot: 'retype' }) },
          { label: 'Build running (Build Console)', to: q('/project/new', { demo: 'building' }) },
          { label: 'Build finished: game preview', to: '/project/century' },
          { label: 'Build failed (C1b)', to: q('/project/new', { demo: 'failed' }) },
          { label: 'Build blocked (C1c)', to: q('/project/new', { demo: 'blocked' }) },
          { label: 'Project limit popup (second project)', to: q('/project/new', { demo: 'has-project' }) },
        ],
      },
      {
        title: 'C2, C2b Upload a game',
        fresh: true,
        links: [
          { label: 'Upload screen', to: '/project/upload' },
          { label: 'Details form (file chosen)', to: q('/project/upload', { sample: 'clean' }) },
          { label: 'File error: too big', to: q('/project/upload', { sample: 'big' }) },
          { label: 'File error: corrupted zip', to: q('/project/upload', { sample: 'corrupted' }) },
          { label: 'File error: empty zip', to: q('/project/upload', { sample: 'empty' }) },
          { label: 'File error: not a zip', to: q('/project/upload', { sample: 'notzip' }) },
          { label: 'Scan: clean, straight to preview', to: q('/project/upload', { sample: 'clean', autorun: '1' }) },
          { label: 'Scan results: warnings only', to: q('/project/upload', { sample: 'warnings', autorun: '1' }) },
          { label: 'Scan results: not bot-ready (C2c)', to: q('/project/upload', { sample: 'nobot', autorun: '1' }) },
          { label: 'Scan results: must fix', to: q('/project/upload', { sample: 'mustfix', autorun: '1' }) },
          { label: 'Upload blocked (C2b)', to: q('/project/upload', { sample: 'blocked', autorun: '1' }) },
        ],
      },
      {
        title: 'C3 Iterate on a game',
        fresh: true,
        links: [
          { label: 'Century, v1 in the preview', to: '/project/century' },
          { label: 'Change applied (non-breaking)', to: q('/project/century', { try: 'darker-cards' }) },
          { label: 'Breaking change: fork suggested', to: q('/project/century', { try: 'first-to-50' }) },
        ],
      },
      {
        title: 'C4 Fork a variation',
        fresh: true,
        links: [
          { label: 'Fork suggested from a change', to: q('/project/century', { try: 't10' }) },
          { label: 'Name your variation popup', to: q('/project/century', { fork: 'name' }) },
          { label: 'Variation limit popup', to: q('/project/century', { variations: '3', fork: 'name' }) },
          { label: 'Variation created (its chat)', to: q('/project/century', { fork: 'created' }) },
          { label: 'Projects overview with variations', to: q('/project/overview', { demo: 'variations' }) },
        ],
      },
      {
        title: 'C5 Restore from version history',
        fresh: true,
        links: [
          { label: 'Century with three versions', to: q('/project/century', { history: 'c3' }) },
          { label: 'Version history panel', to: q('/project/century', { history: 'c3', panel: 'history' }) },
          { label: 'Restore an older version (picked)', to: q('/project/century', { history: 'c3', panel: 'restore' }) },
          { label: 'Restored to an older version', to: q('/project/century', { history: 'c3', panel: 'restored' }) },
        ],
      },
      {
        title: 'C6 Remix',
        as: 'creator',
        fresh: true,
        links: [{ label: 'Remix chat: canon loaded', to: '/game/tic-tac-toe', remix: 'tic-tac-toe' }],
      },
    ],
  },
  {
    id: 'D',
    title: 'D. Publish',
    as: 'creator',
    groups: [
      {
        title: 'P1, P1b Submit for review',
        fresh: true,
        links: [
          { label: 'Ready to submit (played through)', to: q('/project/century', { played: '1' }) },
          { label: 'Submit popup', to: q('/project/century', { played: '1', shot: 'submit' }) },
          { label: 'Finish your game once first (P1b)', to: q('/project/century', { shot: 'submit' }) },
          { label: 'Plan gate: submitting is on Creator', to: q('/project/century', { played: '1', shot: 'submit' }), as: 'starter' },
          { label: 'Submitted: in review', to: q('/project/century', { played: '1', review: 'pending' }) },
        ],
      },
      {
        title: 'P2a, P2b, P2c Review outcome',
        fresh: true,
        links: [
          { label: 'Approved: Game is live', to: q('/project/century', { played: '1', review: 'pending', shot: 'approved' }) },
          { label: 'Returned with reasons (P2b)', to: q('/project/century', { played: '1', review: 'pending', shot: 'returned' }) },
          { label: 'Blocked (P2c)', to: q('/project/century', { played: '1', review: 'pending', shot: 'blocked' }) },
        ],
      },
      {
        title: 'P3, P3b Update a live game',
        fresh: true,
        links: [
          { label: 'Live game', to: q('/project/century', { played: '1', live: '1' }) },
          { label: 'Bug fix ready to build', to: q('/project/century', { played: '1', live: '1', shot: 'live-ask' }) },
          { label: 'Bug fix went live, no review', to: q('/project/century', { played: '1', live: '1', shot: 'live-fix' }) },
          { label: 'Gameplay change: submit for review', to: q('/project/century', { played: '1', live: '1', shot: 'live-feature' }) },
          { label: 'Update approved: reset-leaderboard prompt (P3c)', to: q('/project/century', { played: '1', live: '1', shot: 'live-approved' }) },
          { label: 'Change conflicts with the canon (P3b)', to: q('/project/century', { played: '1', live: '1', shot: 'live-conflict' }) },
        ],
      },
      {
        title: 'P4 Undo an update',
        fresh: true,
        links: [
          { label: 'Version history on a live game', to: q('/project/century', { history: 'c3', played: '1', live: '1', panel: 'history' }) },
          { label: 'Earlier version live again', to: q('/project/century', { history: 'c3', played: '1', live: '1', shot: 'undo-done' }) },
        ],
      },
    ],
  },
  {
    id: 'E',
    title: 'E. Monetisation',
    as: 'starter',
    groups: [
      {
        title: 'M1, M1b Upgrade and checkout',
        fresh: true,
        links: [
          { label: 'Plans', to: '/upgrade' },
          { label: 'Plans: sent here from a gate (Remix)', to: q('/upgrade', { reason: 'Remixing is on the Creator plan', returnTo: '/game/tic-tac-toe' }) },
          { label: 'Configure and checkout', to: '/upgrade/checkout' },
          { label: 'Checkout: test card filled', to: q('/upgrade/checkout', { fill: 'ok' }) },
          { label: 'Checkout: declining card filled', to: q('/upgrade/checkout', { fill: 'decline' }) },
          { label: 'Payment declined (M1b)', to: q('/upgrade/checkout', { demo: 'declined' }) },
          { label: 'Welcome to Creator', to: q('/upgrade/checkout', { demo: 'welcome' }) },
        ],
      },
      {
        title: 'M1c Enterprise enquiry',
        fresh: true,
        links: [
          { label: 'Enquiry form', to: '/upgrade/enterprise' },
          { label: 'Enquiry form: filled in', to: q('/upgrade/enterprise', { fill: '1' }) },
          { label: 'Enquiry sent', to: q('/upgrade/enterprise', { demo: 'sent' }) },
        ],
      },
      {
        title: 'M1d Manage or cancel plan',
        as: 'creator',
        links: [
          { label: 'Billing: Creator, monthly', to: q('/settings', { tab: 'billing', demo: 'monthly' }) },
          { label: 'Billing: Creator, annual', to: q('/settings', { tab: 'billing', demo: 'annual' }) },
          { label: 'Cancel plan popup', to: q('/settings', { tab: 'billing', demo: 'cancel-popup' }) },
          { label: 'Plan cancelled (ends on a date)', to: q('/settings', { tab: 'billing', demo: 'cancelled' }) },
          { label: 'Billing: Starter', to: q('/settings', { tab: 'billing' }), as: 'starter' },
        ],
      },
      {
        title: 'M2a, M2b Credits',
        fresh: true,
        links: [
          { label: 'Low credits banner (Starter)', to: q('/project/century', { credits: '12' }) },
          { label: 'Low credits banner (Creator)', to: q('/project/century', { credits: '12' }), as: 'creator' },
          { label: 'Not enough credits to build', to: q('/project/new', { demo: 'building', credits: '3' }) },
          { label: 'Not enough credits to update', to: q('/project/century', { credits: '3', try: 'darker-cards' }) },
        ],
      },
      {
        title: 'M3 Project and variation limits',
        fresh: true,
        links: [
          { label: 'Project limit popup', to: q('/project/new', { demo: 'has-project' }) },
          { label: 'Variation limit popup', to: q('/project/century', { variations: '3', fork: 'name' }) },
        ],
      },
      {
        title: 'M4a, M4b Off-topic and fair usage',
        fresh: true,
        links: [
          { label: 'Off-topic message: first chat', to: q('/project/new', { shot: 'offtopic' }) },
          { label: 'Off-topic message: on a draft', to: q('/project/century', { shot: 'offtopic' }) },
          { label: 'Fair-usage limit on a build (Starter)', to: q('/project/new', { demo: 'building', usage: 'full' }) },
          { label: 'Fair-usage limit on an update (Starter)', to: q('/project/century', { usage: 'full', try: 'darker-cards' }) },
          { label: 'Fair-usage limit on an update (Creator)', to: q('/project/century', { usage: 'full', try: 'darker-cards' }), as: 'creator' },
        ],
      },
    ],
  },
  {
    id: 'F',
    title: 'F. Discover and community',
    as: 'starter',
    groups: [
      {
        title: 'D1, D1b Browse Discover',
        fresh: true,
        resetSocial: true,
        links: [
          { label: 'Discover: Games', to: '/library' },
          { label: 'Discover: genre filter', to: q('/library', { genre: 'Puzzle' }) },
          { label: 'No results', to: q('/library', { q: 'zzzzz' }) },
          { label: 'Boosts', to: q('/library', { tab: 'skills' }) },
          { label: 'Playbooks', to: q('/library', { tab: 'knowledge' }) },
          { label: 'Boosts: no results', to: q('/library', { tab: 'skills', q: 'zzzzz' }) },
        ],
      },
      {
        title: 'D2, D2b to D2f A game',
        fresh: true,
        resetSocial: true,
        links: [
          { label: 'Game Detail', to: CENTURY },
          { label: 'Playing a game', to: q(CENTURY, { view: 'play', score: '140' }) },
          { label: 'End of game', to: q(CENTURY, END) },
          { label: 'Rated: thanks for rating', to: q(CENTURY, END), seed: { ratings: { century: 4 } } },
          { label: 'Comment posted', to: q(CENTURY, { shot: 'commented' }) },
          { label: 'Flag a comment popup', to: q(CENTURY, { modal: 'flag-comment' }) },
          { label: 'Full build journey', to: q(CENTURY, { modal: 'journey' }) },
          { label: 'Saved as a template', to: CENTURY, seed: { templates: ['century'] } },
          { label: 'My Library: Saved Games', to: '/my-library', seed: { templates: ['century'] } },
          { label: 'Report a game popup', to: q(CENTURY, { modal: 'report' }) },
        ],
      },
      {
        title: 'D3, D3b, D3c Community',
        fresh: true,
        resetSocial: true,
        links: [
          { label: 'Community list', to: '/community' },
          { label: 'Thread', to: THREAD },
          { label: 'Reply posted', to: q(THREAD, { shot: 'commented' }) },
          { label: 'Flag a post popup', to: q(THREAD, { modal: 'flag-post' }) },
          { label: 'Flag a reply popup', to: q(THREAD, { modal: 'flag-reply' }) },
          { label: 'Plan gate: starting a thread', to: q('/upgrade', { reason: 'Starting a thread is on the Creator plan', returnTo: '/community' }) },
          { label: 'Start a thread (Creator)', to: '/community/new', as: 'creator' },
          { label: 'Start a thread: written, ready to post', to: q('/community/new', { fill: '1' }), as: 'creator' },
          {
            label: 'Thread is live',
            to: '/community/demo-thread',
            as: 'creator',
            seed: {
              threads: [
                {
                  id: 'demo-thread',
                  authorId: 'nazar',
                  time: 'Just now',
                  title: 'Century Card Game now has a sudden-death over',
                  body: 'Ties used to replay the turn. Now a tie goes to a single sudden-death over. Would love feedback on the pacing.',
                  tags: ['Showcase', 'Game showcase', 'Cards', 'Cricket'],
                  gameId: 'century',
                  upvotes: 0,
                  comments: [],
                  commentCount: 0,
                },
              ],
            },
          },
        ],
      },
      {
        title: 'D4, D4b, D4c Add, buy and use a Boost',
        as: 'creator',
        fresh: true,
        resetSocial: true,
        links: [
          { label: 'Boost page', to: SKILL },
          { label: 'Added to my library', to: SKILL, seed: { library: ['card-shuffle'] } },
          { label: 'Plan gate: adding a Boost', to: q('/upgrade', { reason: 'Adding Boosts and Playbooks is on the Creator plan', returnTo: SKILL }), as: 'starter' },
          { label: 'Paid Playbook page', to: PAID },
          { label: 'Buy popup', to: q(PAID, { modal: 'buy' }) },
          { label: 'Buy popup: test card in', to: q(PAID, { modal: 'buy', fill: '1' }) },
          { label: 'Purchased', to: PAID, seed: { library: ['bot-decision-tree'] } },
          { label: 'My Library: Boosts', to: q('/my-library', { tab: 'skills' }), seed: { library: ['card-shuffle'] } },
          { label: 'Attach a Boost picker', to: q('/project/century', { shot: 'attach' }), seed: { library: ['card-shuffle'] } },
          { label: 'Boost attached to the build', to: q('/project/century', { shot: 'attached' }), seed: { library: ['card-shuffle'] } },
        ],
      },
      {
        title: 'D4d Share your own Boost or Playbook',
        as: 'creator',
        fresh: true,
        resetSocial: true,
        links: [
          { label: 'Share form', to: '/library/share' },
          { label: 'Share form: filled in', to: q('/library/share', { fill: '1' }) },
          { label: 'Submitted: in review', to: q('/library/share', { item: 'shared-demo' }), seed: { shared: [SHARED('in review')] } },
          { label: 'Live in Discover', to: q('/library/share', { item: 'shared-demo' }), seed: { shared: [SHARED('live')] } },
          { label: 'Returned with reasons', to: q('/library/share', { item: 'shared-demo' }), seed: { shared: [SHARED('returned')] } },
        ],
      },
      {
        title: 'D5 Creator profile',
        fresh: true,
        resetSocial: true,
        links: [
          { label: 'Creator profile', to: '/creator/mazerunner' },
          { label: 'Following', to: '/creator/mazerunner', seed: { following: ['mazerunner'] } },
        ],
      },
    ],
  },
]

