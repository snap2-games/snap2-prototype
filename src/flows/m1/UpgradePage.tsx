import { useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Annotation } from '../../components/ui/Annotation'
import { Banner } from '../../components/ui/Banner'
import { Button } from '../../components/ui/Button'
import { useGate } from '../../state/pendingAction'
import { usePersona } from '../../state/persona'
import { ANNUAL_PER_MONTH, PLANS, creatorPrice, type Billing, type UpgradeState } from './plans'
import { UpgradeShell } from './UpgradeShell'
import styles from './UpgradePage.module.css'

/** Creator-only actions, as the banner names them. */
const ACTION_LABEL: Partial<Record<string, string>> = {
  remix: 'Remixing',
  post: 'Starting a thread',
  download: 'Adding Boosts and Playbooks',
  share: 'Sharing Boosts and Playbooks',
  'build a bot': 'Building a bot',
}

/**
 * M1 step 1 to 4: plan comparison (Starter, Creator, Enterprise "Contact us"), monthly or annual.
 * A gate (Remix, Post, Download, a project or variation limit) lands here with Creator selected.
 * Upgrade to Creator opens step 2 (configure and checkout); Contact us opens M1c.
 */
export function UpgradePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const { persona } = usePersona()
  const { pending, clearPending } = useGate()
  // TEST jump links can pass what sent you here as ?reason= and ?returnTo=.
  const fromState = (location.state as UpgradeState | null) ?? {}
  const state: UpgradeState = { ...fromState, reason: fromState.reason ?? params.get('reason') ?? undefined, returnTo: fromState.returnTo ?? params.get('returnTo') ?? undefined }
  const gated = Boolean(pending || state.returnTo)
  const creatorSelected = persona === 'starter' && (gated || params.get('plan') === 'creator')
  const [billing, setBilling] = useState<Billing>(state.billing ?? 'monthly')
  const price = creatorPrice(billing)
  const action = pending?.action

  const back = () => {
    // Leaving the upgrade drops a saved Creator-only action: it can't be finished as a Starter.
    if (pending) clearPending()
    if (state.returnTo) navigate(state.returnTo)
    else if (pending) navigate(pending.returnTo)
    else navigate(-1)
  }

  const checkout = () => {
    if (persona === 'guest') return navigate('/sign-up')
    navigate('/upgrade/checkout', { state: { ...state, billing } satisfies UpgradeState })
  }

  return (
    <UpgradeShell onBack={back}>
      <div className={styles.page}>
        <Annotation flow="M1" step={gated ? '1, from a gate: Creator selected' : '1, user clicks Upgrade (or Pricing)'} />
        <h1 className={`t-page-title ${styles.title}`}>Plans that grow with you</h1>

        {action && persona === 'starter' && (
          <div className={styles.banner}>
            <Banner tone="info" title={`${ACTION_LABEL[action] ?? action.charAt(0).toUpperCase() + action.slice(1)} is on the Creator plan`}>
              Upgrade and we'll take you straight back to finish it.
            </Banner>
          </div>
        )}
        {!action && state.returnTo && persona === 'starter' && (
          <div className={styles.banner}>
            <Banner tone="info" title={state.reason ?? "You've reached a Starter limit"}>
              Upgrade and we'll take you straight back to where you were.
            </Banner>
          </div>
        )}

        {/* Step 4: monthly or annual, above the cards */}
        <div className={styles.toggleRow}>
          <Annotation flow="M1" step="4, monthly or annual; annual shows 2 months free" />
          <div className={styles.toggle} role="radiogroup" aria-label="Billing">
            {(['monthly', 'annual'] as Billing[]).map((b) => (
              <button key={b} type="button" role="radio" aria-checked={billing === b} className={billing === b ? styles.on : ''} onClick={() => setBilling(b)}>
                {b === 'monthly' ? 'Monthly' : 'Annual'}
                {b === 'annual' && <span className={styles.save}>2 months free</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2 and 3: plan comparison, select Creator */}
        <div className={styles.plans}>
          {PLANS.map((p) => {
            const current = (p.id === 'starter' && persona === 'starter') || (p.id === 'creator' && persona === 'creator')
            const selected = p.id === 'creator' && creatorSelected
            return (
              <article
                key={p.id}
                className={`${styles.plan} ${p.id === 'creator' ? styles.creator : ''} ${selected ? styles.selected : ''}`}
                aria-label={`${p.name} plan`}
              >
                <div className={styles.head}>
                  <h2 className={styles.name}>
                    {p.name}
                    {p.id === 'creator' && <span className={styles.popular}>{selected ? 'Selected' : 'Popular'}</span>}
                  </h2>
                  <p className="t-body">{p.blurb}</p>
                </div>

                <p className={styles.price}>
                  {p.id === 'starter' && <span className={styles.amount}>$0</span>}
                  {p.id === 'creator' && (
                    <>
                      <span className={styles.amount}>${billing === 'monthly' ? price.amount : ANNUAL_PER_MONTH}</span>
                      <span className={styles.per}>
                        {billing === 'monthly' ? 'USD / month · billed monthly' : `USD / month · billed annually as $${price.amount}`}
                      </span>
                    </>
                  )}
                  {p.id === 'enterprise' && <span className={styles.amount}>Custom</span>}
                </p>

                <div className={styles.cta}>
                  {current ? (
                    <Button variant="secondary" fullWidth disabled>
                      Current plan
                    </Button>
                  ) : p.id === 'starter' ? (
                    <Button variant="secondary" fullWidth disabled={persona !== 'guest'} onClick={() => navigate('/sign-up')}>
                      Sign up free
                    </Button>
                  ) : p.id === 'creator' ? (
                    <>
                      {/* Figma's dark button on the gradient card, for legibility. */}
                      <Button fullWidth className={styles.dark} onClick={checkout}>
                        {persona === 'guest' ? 'Sign up to upgrade' : 'Upgrade to Creator'}
                      </Button>
                      <span className={`t-small ${styles.note}`}>No commitment · Cancel anytime</span>
                    </>
                  ) : (
                    <Button variant="secondary" fullWidth onClick={() => navigate('/upgrade/enterprise', { state })}>
                      Contact us
                    </Button>
                  )}
                </div>

                <ul className={styles.features}>
                  {p.features.map((f) => (
                    <li key={f}>
                      <span className={styles.tick} aria-hidden>
                        ✓
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
        <p className={`t-small ${styles.footnote}`}>Prices and plans are subject to change.</p>
      </div>
    </UpgradeShell>
  )
}
