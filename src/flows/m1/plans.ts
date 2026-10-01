/*
  M1 plan data. Features follow the tier table in docs/flows.md (not the Figma pricing cards, which
  say "3 projects", "unlimited credits" and "Pro"). Prices come from Figma ($0, $29, Custom); annual
  is "2 months free" (flows.md, placeholder until the pricing session). See OPEN_QUESTIONS.md.
*/
export type PlanId = 'starter' | 'creator' | 'enterprise'
export type Billing = 'monthly' | 'annual'

export const CREATOR_MONTHLY = 29
/** "2 months free": 10 months' price for 12. */
export const CREATOR_ANNUAL = CREATOR_MONTHLY * 10

/** M1b test cards (the shape of Stripe's test numbers): this one always declines. */
export const TEST_CARD = '4242 4242 4242 4242'
export const DECLINING_CARD = '4000 0000 0000 0002'

/** Annual shown as a monthly equivalent: $290 a year is about $24 a month. */
export const ANNUAL_PER_MONTH = Math.round(CREATOR_ANNUAL / 12)

export const creatorPrice = (billing: Billing) =>
  billing === 'monthly' ? { amount: CREATOR_MONTHLY, per: 'month' } : { amount: CREATOR_ANNUAL, per: 'year' }

export const PLANS: { id: PlanId; name: string; blurb: string; features: string[] }[] = [
  {
    id: 'starter',
    name: 'Starter',
    blurb: 'Everything you need to start building and playing.',
    features: [
      'Browse and play games',
      '100 one-time credits',
      '1 project, up to 3 variations (the original counts as one)',
      'Comment, vote, rate, view full prompt, follow',
    ],
  },
  {
    id: 'creator',
    name: 'Creator',
    blurb: 'For creators ready to publish and grow.',
    features: [
      'Everything in Starter',
      'Monthly credit allowance',
      'More projects and variations',
      'Submit games for review',
      'Start Community threads',
      'Add or buy Boosts and Playbooks',
      'Remix a game',
      'Data-retention control',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    blurb: 'For games that outgrow shared infrastructure.',
    features: ['Dedicated infrastructure for high-traffic, large-scale games. Coming later this year.'],
  },
]

/** Where to go back after the upgrade, and what to pick up again there (C4 fork, overview variation). */
export type Resume = { kind: 'fork'; change?: string } | { kind: 'variation'; from: string } | { kind: 'submit' } | { kind: 'retention' }
export type UpgradeState = {
  returnTo?: string
  resume?: Resume
  billing?: Billing
  /** What sent the user here, for the banner on the plans page, e.g. "Submitting for review is on the Creator plan". */
  reason?: string
}
