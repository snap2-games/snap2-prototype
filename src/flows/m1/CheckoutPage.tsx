import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Annotation } from '../../components/ui/Annotation'
import { Banner } from '../../components/ui/Banner'
import { Button } from '../../components/ui/Button'
import { Checkbox, TextInput } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { TestNote } from '../../components/ui/TestAid'
import { useGate } from '../../state/pendingAction'
import { usePersona } from '../../state/persona'
import { ANNUAL_PER_MONTH, DECLINING_CARD, TEST_CARD, creatorPrice, type Billing, type UpgradeState } from './plans'
import { BackArrow, UpgradeShell } from './UpgradeShell'
import styles from './CheckoutPage.module.css'
import { userById } from '../../mock/users'
import { updateAccount } from '../../state/account'

type Card = { name: string; number: string; expiry: string; cvc: string }
const EMPTY: Card = { name: '', number: '', expiry: '', cvc: '' }
const money = (n: number) => `$${n.toFixed(2)}`

/** Mock checks only: the shape of each field. Nothing is charged. */
function check(c: Card): Partial<Record<keyof Card, string>> {
  const errors: Partial<Record<keyof Card, string>> = {}
  if (!c.name.trim()) errors.name = 'Add the name on the card.'
  if (!/^\d{16}$/.test(c.number.replace(/\s/g, ''))) errors.number = 'Enter a 16-digit card number.'
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(c.expiry.trim())) errors.expiry = 'Use MM/YY.'
  if (!/^\d{3,4}$/.test(c.cvc.trim())) errors.cvc = '3 or 4 digits.'
  return errors
}

/**
 * M1 step 5 to 7: configure your plan (billing period, payment method) and check out (order summary,
 * terms, Subscribe). Mock payment: the declining test card goes to M1b; anything else succeeds.
 * Then "Welcome to Creator" and back to the saved screen, or the dashboard.
 */
export function CheckoutPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { persona, upgrade } = usePersona()
  const { pending } = useGate()
  const state = (location.state as UpgradeState | null) ?? {}
  const [billing, setBilling] = useState<Billing>(state.billing ?? 'monthly')
  // TEST jump links: ?fill=ok|decline pre-fills the card and ticks the terms; ?demo=declined shows M1b; ?demo=welcome
  // shows "Welcome to Creator" as if the payment had just gone through.
  const qs = useSearchParams()[0]
  const filled = qs.get('fill')
  const demo = qs.get('demo')
  const [card, setCard] = useState<Card>(
    filled
      ? { name: userById('nazar').name, number: filled === 'decline' ? DECLINING_CARD : TEST_CARD, expiry: '12/30', cvc: '123' }
      : demo === 'declined'
        ? { name: userById('nazar').name, number: '', expiry: '12/30', cvc: '123' }
        : EMPTY,
  )
  const [errors, setErrors] = useState<Partial<Record<keyof Card, string>>>({})
  const [agreed, setAgreed] = useState(Boolean(filled) || demo === 'declined')
  const [paying, setPaying] = useState(false)
  // M1b: "Your payment didn't go through", with the reason.
  const [declined, setDeclined] = useState(demo === 'declined')
  const [welcome, setWelcome] = useState(demo === 'welcome')
  const numberRef = useRef<HTMLInputElement>(null)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  useEffect(() => {
    if (demo !== 'welcome') return
    upgrade()
    updateAccount({ billing: 'monthly', subscribedAt: Date.now(), endsAt: undefined })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo])

  // Only a Starter checks out: a guest signs up first, a Creator is already there.
  if (persona !== 'starter' && !welcome) return <Navigate to={persona === 'guest' ? '/sign-up' : '/upgrade'} replace />

  const price = creatorPrice(billing)
  const returnTo = pending?.returnTo ?? state.returnTo
  const renews = new Date()
  if (billing === 'monthly') renews.setMonth(renews.getMonth() + 1)
  else renews.setFullYear(renews.getFullYear() + 1)
  const renewsOn = renews.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const planLine = `Creator ${billing === 'monthly' ? 'monthly' : 'annual'}`

  const backToPlans = () => navigate('/upgrade', { state: { ...state, billing } satisfies UpgradeState })
  const set = (k: keyof Card) => (e: React.ChangeEvent<HTMLInputElement>) => setCard((c) => ({ ...c, [k]: e.target.value }))
  // Step 6: process the payment (mock).
  const subscribe = (e: FormEvent) => {
    e.preventDefault()
    const found = check(card)
    setErrors(found)
    if (Object.keys(found).length || !agreed) return
    setDeclined(false)
    setPaying(true)
    window.setTimeout(() => {
      if (!alive.current) return
      setPaying(false)
      // Step 7, No: M1b. Step 3 of M1b: enter another card, then retry.
      if (card.number.replace(/\s/g, '') === DECLINING_CARD.replace(/\s/g, '')) {
        setDeclined(true)
        setCard((c) => ({ ...c, number: '' }))
        window.setTimeout(() => numberRef.current?.focus(), 0)
        return
      }
      // Step 7, Yes: activate the Creator plan and lift the limits.
      upgrade()
      // M1d shows the plan's billing period and next payment from here; a new plan clears any earlier cancellation.
      updateAccount({ billing, subscribedAt: Date.now(), endsAt: undefined })
      setWelcome(true)
    }, 1200)
  }

  // The page is left as it is (welcome stays true) so the "Starters only" guard doesn't redirect first.
  const carryOn = () => {
    if (returnTo) navigate(returnTo, { state: state.resume ? { resume: state.resume } : undefined })
    else navigate('/dashboard')
  }

  return (
    <UpgradeShell onBack={backToPlans}>
      <form className={styles.page} onSubmit={subscribe} noValidate>
        <div className={styles.left}>
          <BackArrow label="Back to plans" onClick={backToPlans} />
          <h1 className="t-section">Configure your plan</h1>

          {/* Billing period */}
          <div className={styles.periods} role="radiogroup" aria-label="Billing period">
            <Annotation flow="M1" step="4, monthly or annual" />
            {(['monthly', 'annual'] as Billing[]).map((b) => {
              const p = creatorPrice(b)
              return (
                <button key={b} type="button" role="radio" aria-checked={billing === b} className={`${styles.period} ${billing === b ? styles.on : ''}`} onClick={() => setBilling(b)}>
                  <span className={styles.periodTop}>
                    <span className={styles.radio} aria-hidden />
                    {b === 'annual' && <span className={styles.save}>2 months free</span>}
                  </span>
                  <span className={styles.periodName}>Creator {b === 'monthly' ? 'monthly' : 'annual'}</span>
                  <span className={styles.periodPrice}>USD {p.amount.toFixed(2)}</span>
                  <span className="t-small t-body-color">
                    {b === 'monthly' ? 'Billed monthly' : `Billed yearly, about $${ANNUAL_PER_MONTH} a month`}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Payment method */}
          <section className={styles.payment} aria-label="Payment method">
            <Annotation flow={declined ? 'M1b' : 'M1'} step={declined ? '3, enter another card' : '5, checkout: payment details (mock)'} />
            <h2 className="t-panel-title">Payment method</h2>
            {declined && (
              <Banner tone="error" title="Your payment didn't go through">
                Your card was declined. Try another card.
              </Banner>
            )}
            <p className="t-small t-body-color">This is a mock checkout. Nothing is charged and no payment processor is used.</p>
            <TestNote>Test cards: {TEST_CARD} pays, {DECLINING_CARD} is declined (M1b).</TestNote>
            <TextInput label="Name on card" value={card.name} onChange={set('name')} error={errors.name} autoComplete="off" />
            <TextInput
              ref={numberRef}
              label="Card number"
              inputMode="numeric"
              placeholder="1234 1234 1234 1234"
              value={card.number}
              onChange={set('number')}
              error={errors.number}
              autoComplete="off"
            />
            <div className={styles.pair}>
              <TextInput label="Expiry" placeholder="MM/YY" value={card.expiry} onChange={set('expiry')} error={errors.expiry} autoComplete="off" />
              <TextInput label="CVC" inputMode="numeric" placeholder="123" value={card.cvc} onChange={set('cvc')} error={errors.cvc} autoComplete="off" />
            </div>
          </section>
        </div>

        {/* Order summary */}
        <aside className={styles.summary} aria-label="Order summary">
          <h2 className={styles.summaryTitle}>Creator plan</h2>
          <dl className={styles.lines}>
            <div>
              <dt>{planLine}</dt>
              <dd>{money(price.amount)}</dd>
            </div>
            {billing === 'annual' && (
              <div>
                <dt>2 months free</dt>
                <dd>included</dd>
              </div>
            )}
            <div>
              <dt>Subtotal</dt>
              <dd>{money(price.amount)}</dd>
            </div>
            <div>
              <dt>Tax</dt>
              <dd>{money(0)}</dd>
            </div>
            <div className={styles.total}>
              <dt>Total due today</dt>
              <dd>{money(price.amount)}</dd>
            </div>
          </dl>
          <p className={`t-small ${styles.renew}`}>
            Your subscription will auto-renew on {renewsOn}. You will be charged {money(price.amount)}/{price.per}.
          </p>
          <Checkbox
            label={`You agree that SNAP will charge your card the amount above now and on a recurring ${billing === 'monthly' ? 'monthly' : 'yearly'} basis until you cancel. You can cancel any time in Billing.`}
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
          />
          <Button type="submit" fullWidth loading={paying} disabled={!agreed}>
            Subscribe
          </Button>
        </aside>
      </form>

      {/* Step 7: "Welcome to Creator", then back to the saved screen or the dashboard */}
      <Modal open={welcome} onClose={carryOn} title="Welcome to Creator" body="Your Creator plan is active and your limits are lifted.">
        <Annotation flow="M1" step={returnTo ? '7, pending action: return to the saved screen' : '7, no pending action: dashboard'} />
        <Button fullWidth onClick={carryOn}>
          {returnTo ? 'Continue where you left off' : 'Go to dashboard'}
        </Button>
      </Modal>
    </UpgradeShell>
  )
}
