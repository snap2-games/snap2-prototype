import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { TextInput } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Banner } from '../../components/ui/Banner'
import { TestNote } from '../../components/ui/TestAid'
import { useToast } from '../../components/ui/Toast'
import { users } from '../../mock/users'
import { updateAccount, useAccount } from '../../state/account'
import { useMe } from '../../state/me'
import { usePersona } from '../../state/persona'
import { useGate } from '../../state/pendingAction'
import { creatorPrice, type UpgradeState } from '../m1/plans'
import styles from './SettingsPage.module.css'

type Tab = 'profile' | 'privacy' | 'billing'
const TABS: { id: Tab; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'billing', label: 'Billing' },
]

/** A2 step 5 (mock): usernames other creators already have. */
const TAKEN = Object.values(users).map((u) => u.handle.toLowerCase())

/** Shrinks a picked picture to a small square data URL, so it fits in session storage. */
function toSmallDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const size = 160
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const side = Math.min(img.width, img.height)
      canvas.getContext('2d')!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size)
      URL.revokeObjectURL(img.src)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

/**
 * Settings, opened from the avatar (A2 step 1). Profile tab: A2 edit display name, username or picture, with a
 * username check. Privacy tab: A2b data-retention toggle (Creator only). Billing tab: the plan; managing or
 * cancelling it is M1d, not built yet (stand-in). Signed-in only.
 */
export function SettingsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'profile'
  const { persona, setPersona } = usePersona()
  const { clearPending } = useGate()
  const toast = useToast()

  if (persona === 'guest') return <Navigate to="/" replace />

  return (
    <AppShell breadcrumb={[{ label: 'Settings' }, { label: TABS.find((t) => t.id === tab)!.label }]} activeNav="settings">
      <div className={styles.page}>
        <h1 className="t-page-title">Settings</h1>
        <div className={styles.body}>
          <nav className={styles.tabs} aria-label="Settings sections">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''}`}
                aria-current={tab === t.id ? 'page' : undefined}
                onClick={() => setParams(t.id === 'profile' ? {} : { tab: t.id })}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <section className={styles.panel}>
            {tab === 'profile' && <ProfileTab />}
            {tab === 'privacy' && <PrivacyTab resume={(location.state as UpgradeState | null)?.resume?.kind === 'retention'} />}
            {tab === 'billing' && <BillingTab onUpgrade={() => navigate('/upgrade', { state: { returnTo: '/settings?tab=billing' } satisfies UpgradeState })} />}
          </section>
        </div>
        {/* Log out (PM ruling): a row at the bottom of Settings, since the avatar opens Settings directly. */}
        <div className={styles.logOut}>
          <Button
            variant="secondary"
            onClick={() => {
              clearPending()
              setPersona('guest')
              toast('neutral', 'Logged out')
              navigate('/')
            }}
          >
            Log out
          </Button>
        </div>
      </div>
    </AppShell>
  )
}

/** A2 steps 2 to 6. */
function ProfileTab() {
  const toast = useToast()
  const me = useMe()
  const fileRef = useRef<HTMLInputElement>(null)
  // TEST jump link: ?demo=taken shows the "username is taken" error.
  const taken = useSearchParams()[0].get('demo') === 'taken'
  const [name, setName] = useState(me.name)
  const [handle, setHandle] = useState(taken ? 'promptwizard' : me.handle)
  const [avatar, setAvatar] = useState(me.avatar)
  const [errors, setErrors] = useState<{ name?: string; handle?: string }>(taken ? { handle: 'That username is taken. Try another.' } : {})
  const changed = name !== me.name || handle !== me.handle || avatar !== me.avatar

  const save = (e: FormEvent) => {
    e.preventDefault()
    const h = handle.trim().replace(/^@/, '')
    const found: typeof errors = {}
    if (!name.trim()) found.name = 'Add a display name.'
    if (!h) found.handle = 'Add a username.'
    // Step 6, No: taken by someone else (your own current or original username is always free).
    else if (h.toLowerCase() !== me.handle.toLowerCase() && h.toLowerCase() !== me.originalHandle.toLowerCase() && TAKEN.includes(h.toLowerCase()))
      found.handle = 'That username is taken. Try another.'
    setErrors(found)
    if (found.name || found.handle) return
    updateAccount({ displayName: name.trim(), username: h, avatar })
    setHandle(h)
    toast('success', 'Profile updated')
  }

  return (
    <form className={styles.form} onSubmit={save} noValidate>
      <Annotation flow="A2" step="2 to 3, Profile tab: display name, username or picture" />
      <div className={styles.picture}>
        <Avatar src={avatar} name={name || me.name} size="lg" />
        <div className={styles.row}>
          <Button size="sm" variant="secondary" icon="image" onClick={() => fileRef.current?.click()}>
            Change picture
          </Button>
          {avatar && (
            <Button size="sm" variant="text" onClick={() => setAvatar(undefined)}>
              Remove
            </Button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) setAvatar(await toSmallDataUrl(f))
          }}
        />
      </div>
      <TextInput label="Display name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
      <TextInput label="Username" hint="Shown as @username on your games, threads and comments." value={handle} onChange={(e) => setHandle(e.target.value)} error={errors.handle} />
      <TestNote>Taken usernames in the mock: {TAKEN.filter((h) => h !== me.originalHandle.toLowerCase()).slice(0, 4).join(', ')}.</TestNote>
      <div className={styles.actions}>
        <Annotation flow="A2" step="4 to 6, Save; username available? Profile updated" />
        <Button type="submit" disabled={!changed}>
          Save
        </Button>
      </div>
    </form>
  )
}

/** A2b steps 2 to 4. */
function PrivacyTab({ resume }: { resume: boolean }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { persona } = usePersona()
  const account = useAccount()
  // TEST jump link: ?modal=creator-only|explain opens that popup.
  const wanted = useSearchParams()[0].get('modal')
  const [modal, setModal] = useState<'creator-only' | 'explain' | null>(wanted === 'creator-only' || wanted === 'explain' ? wanted : null)

  // Back from M1 after upgrading for this: carry on with the change (explain, then confirm).
  const resumed = useRef(false)
  useEffect(() => {
    if (resume && persona === 'creator' && !resumed.current) {
      resumed.current = true
      window.history.replaceState({ ...window.history.state, usr: null }, '')
      if (account.retention) setModal('explain')
    }
  }, [resume, persona, account.retention])

  const toggle = () => {
    if (!account.retention) {
      // Turning it back on needs no plan check (flows.md only covers turning it off).
      updateAccount({ retention: true, retentionAt: Date.now() })
      return toast('success', 'Preference saved')
    }
    setModal(persona === 'creator' ? 'explain' : 'creator-only')
  }
  const confirmOff = () => {
    updateAccount({ retention: false, retentionAt: Date.now() })
    setModal(null)
    toast('success', 'Preference saved')
  }
  const saved = account.retentionAt
    ? new Date(account.retentionAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : null

  return (
    <div className={styles.form}>
      <Annotation flow="A2b" step="2, Privacy tab with the data-retention toggle" />
      <div className={styles.setting}>
        <div className={styles.settingText}>
          <p className="t-panel-title">Data retention</p>
          <p className="t-body t-body-color">
            When this is on, the AI provider that builds your games may keep your prompts and build chats under its standard policy.
          </p>
          <p className="t-small t-body-color">
            {account.retention ? 'On' : 'Off'}
            {saved ? `. Saved ${saved}.` : ' (default).'}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={account.retention}
          aria-label="Data retention"
          className={`${styles.switch} ${account.retention ? styles.switchOn : ''}`}
          onClick={toggle}
        >
          <span />
        </button>
      </div>
      {persona === 'starter' && <p className="t-small t-body-color">Turning data retention off is on the Creator plan.</p>}

      <Modal
        open={modal === 'creator-only'}
        onClose={() => setModal(null)}
        title="Data-retention control is a Creator feature."
        body={<Annotation flow="A2b" step="4, No: Creator feature, go to M1" />}
      >
        <Button
          fullWidth
          onClick={() =>
            navigate('/upgrade', {
              state: { returnTo: '/settings?tab=privacy', resume: { kind: 'retention' }, reason: 'Data-retention control is a Creator feature.' } satisfies UpgradeState,
            })
          }
        >
          Upgrade to Creator
        </Button>
        <Button variant="text" fullWidth onClick={() => setModal(null)}>
          Cancel
        </Button>
      </Modal>
      <Modal
        open={modal === 'explain'}
        onClose={() => setModal(null)}
        title="Turn off data retention?"
        body={
          <>
            <Annotation flow="A2b" step="4, Yes: what the AI provider will and won't keep; confirm" />
            <p>With data retention off, the AI provider won't keep your prompts, build chats or game code after a build finishes, and won't use them to train its models.</p>
            <p>It may still hold them briefly for safety and abuse checks. Your games and chats stay in SNAP as before.</p>
          </>
        }
      >
        <Button fullWidth onClick={confirmOff}>
          Turn off data retention
        </Button>
        <Button variant="text" fullWidth onClick={() => setModal(null)}>
          Cancel
        </Button>
      </Modal>
    </div>
  )
}

const fmtDate = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

/** Next date in the plan's cycle after now, counting from when it started. */
function nextPayment(start: number, billing: 'monthly' | 'annual') {
  const d = new Date(start)
  const now = Date.now()
  do {
    if (billing === 'monthly') d.setMonth(d.getMonth() + 1)
    else d.setFullYear(d.getFullYear() + 1)
  } while (d.getTime() <= now)
  return d.getTime()
}

/**
 * Billing tab. Starter: the plan and Upgrade to Creator (M1). Creator: M1d Manage or cancel plan, steps 2 to 7:
 * plan, billing cycle, next payment and mock invoices; Cancel plan shows what changes, confirm, the downgrade is
 * scheduled for the end of the period, "Your plan ends on [date]." Cancelling also puts data retention back on
 * (a Starter can't keep a Creator-only setting; PM ruling).
 */
function BillingTab({ onUpgrade }: { onUpgrade: () => void }) {
  const { persona } = usePersona()
  const toast = useToast()
  const account = useAccount()
  // TEST jump links: ?demo=monthly|annual|cancelled|cancel-popup set the Creator plan up that way.
  const demo = useSearchParams()[0].get('demo')
  const [cancelling, setCancelling] = useState(demo === 'cancel-popup')
  useEffect(() => {
    if (!demo) return
    const DAY = 24 * 60 * 60 * 1000
    const annual = demo === 'annual'
    const subscribedAt = Date.now() - (annual ? 365 : 30) * DAY - 60 * 1000
    const billing = annual ? 'annual' : 'monthly'
    updateAccount({ billing, subscribedAt, endsAt: demo === 'cancelled' ? nextPayment(subscribedAt, billing) : undefined })
  }, [demo])

  if (persona !== 'creator') {
    return (
      <div className={styles.form}>
        <div className={styles.setting}>
          <div className={styles.settingText}>
            <p className="t-label">Current plan</p>
            <p className="t-section">Starter</p>
            <p className="t-body t-body-color">100 one-time credits, 1 project and up to 3 variations.</p>
          </div>
          <Button onClick={onUpgrade}>Upgrade to Creator</Button>
        </div>
      </div>
    )
  }

  // A Creator who didn't check out in this session (persona switch): a monthly plan that started a month ago.
  const billing = account.billing ?? 'monthly'
  const start = account.subscribedAt ?? Date.now() - 30 * 24 * 60 * 60 * 1000 - 60 * 1000
  const next = nextPayment(start, billing)
  const price = creatorPrice(billing)
  // Mock invoices: the payments so far, newest first (at least the first one).
  const invoices: number[] = []
  for (let t = next; invoices.length < 3; ) {
    const d = new Date(t)
    if (billing === 'monthly') d.setMonth(d.getMonth() - 1)
    else d.setFullYear(d.getFullYear() - 1)
    t = d.getTime()
    if (t < start - 1000) break
    invoices.push(t)
  }
  if (!invoices.length) invoices.push(start)

  const confirmCancel = () => {
    updateAccount({ endsAt: next, retention: true, retentionAt: Date.now() })
    setCancelling(false)
    toast('success', `Your plan ends on ${fmtDate(next)}.`)
  }

  return (
    <div className={styles.form}>
      <Annotation flow="M1d" step="2, Billing: plan, billing cycle, next payment, invoices" />
      <div className={styles.setting}>
        <div className={styles.settingText}>
          <p className="t-label">Current plan</p>
          <p className="t-section">Creator</p>
          <p className="t-body t-body-color">
            {billing === 'monthly' ? `Monthly, $${price.amount} a month` : `Annual, $${price.amount} a year`}
          </p>
        </div>
      </div>
      <dl className={styles.facts}>
        <div>
          <dt className="t-label">Billing cycle</dt>
          <dd className="t-body">{billing === 'monthly' ? 'Monthly' : 'Annual'}</dd>
        </div>
        <div>
          <dt className="t-label">{account.endsAt ? 'Plan ends' : 'Next payment'}</dt>
          <dd className="t-body">{account.endsAt ? fmtDate(account.endsAt) : `${fmtDate(next)}, $${price.amount.toFixed(2)}`}</dd>
        </div>
      </dl>
      {account.endsAt && (
        <>
          <Annotation flow="M1d" step="7, END: the plan ends at the period end" />
          <Banner tone="info" title={`Your plan ends on ${fmtDate(account.endsAt)}.`}>
            You keep Creator until then. After that you're on Starter: your games stay live, Starter limits apply and extra
            projects become read-only.
          </Banner>
        </>
      )}
      <section className={styles.invoices} aria-label="Invoices">
        <p className="t-label">Invoices</p>
        <ul>
          {invoices.map((t) => (
            <li key={t}>
              <span className="t-body">{fmtDate(t)}</span>
              <span className="t-body">Creator {billing}</span>
              <span className="t-body">${price.amount.toFixed(2)}</span>
              <span className="t-small t-body-color">Paid</span>
            </li>
          ))}
        </ul>
      </section>
      {!account.endsAt && (
        <div className={styles.actions}>
          <Annotation flow="M1d" step="3, Cancel plan" />
          <Button variant="secondary" onClick={() => setCancelling(true)}>
            Cancel plan
          </Button>
        </div>
      )}
      <Modal
        open={cancelling}
        onClose={() => setCancelling(false)}
        title="Cancel your Creator plan?"
        body={
          <>
            <Annotation flow="M1d" step="4 to 5, what changes; confirm" />
            <p>Your plan runs until {fmtDate(next)}. After that:</p>
            <ul className={styles.changes}>
              <li>Your games stay live.</li>
              <li>You're back to Starter limits: 1 project and 3 variations.</li>
              <li>Extra projects become read-only.</li>
            </ul>
            <p>Data retention is turned back on now, as it's a Creator feature.</p>
          </>
        }
      >
        <Button fullWidth onClick={confirmCancel}>
          Cancel plan
        </Button>
        <Button variant="text" fullWidth onClick={() => setCancelling(false)}>
          Keep Creator
        </Button>
      </Modal>
    </div>
  )
}
