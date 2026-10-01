import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Banner } from '../../components/ui/Banner'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { TextInput } from '../../components/ui/Input'
import { ModalDivider, ModalFootnote } from '../../components/ui/Modal'
import { Placeholder } from '../../components/ui/Tag'
import { gateCopy } from '../../components/ui/gateCopy'
import { useToast } from '../../components/ui/Toast'
import { Annotation } from '../../components/ui/Annotation'
import { useGate } from '../../state/pendingAction'
import { usePersona } from '../../state/persona'
import { AuthCard, ProtoTip } from './AuthCard'
import { ACCOUNTS } from '../../mock/accounts'
import styles from './SignUpScreens.module.css'

/*
  A1 Sign up (new user), with A1b (email already has an account) and A1c (expired link).
  Mock only: no real email is sent, the inbox and Google screens are stand-ins.
*/

/** Mock accounts that already exist (A1b). */
const EXISTING_EMAILS = ['taken@example.com', ...ACCOUNTS.map((a) => a.email)]
const GOOGLE_ACCOUNT = { name: 'Nazar M.', email: 'nazar@example.com' }
/** Mock usernames already in use (A1 reuses A2's "taken" message). */
const TAKEN_USERNAMES = ['mazerunner', 'nazar_m', 'alex_prod', 'samantha_design', 'promptwizard', 'cricket_fan_99']

type SignUpSession = { method: 'google' | 'email'; email: string; displayName?: string }
const KEY = 'snap-proto-signup'

function readSession(): SignUpSession | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as SignUpSession) : null
  } catch {
    return null
  }
}
function writeSession(s: SignUpSession) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* storage unavailable: the email just won't be shown on later screens */
  }
}

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

/** Step 4: create the account and grant 100 credits (no screen). */
function useCreateAccount() {
  const { setPersona } = usePersona()
  return (session: SignUpSession) => {
    writeSession(session)
    setPersona('starter') // Starter: 100 one-time credits
  }
}

/** Close button on any sign-up screen: the user leaves, the saved action is dropped. */
function useLeave() {
  const navigate = useNavigate()
  const { clearPending } = useGate()
  return () => {
    clearPending()
    navigate('/')
  }
}

/* ---------- Step 2: Sign-up screen ---------- */
export function SignUpPage() {
  const navigate = useNavigate()
  const { pending } = useGate()
  const leave = useLeave()

  return (
    <AuthCard eyebrow="Start building." title="Create free account" annotation={['A1', '2 to 3']} onClose={leave}>
      {pending && (
        <Banner tone="info" size="sm">
          {gateCopy[pending.action].headline}
        </Banner>
      )}
      <div className={styles.stack}>
        <Button variant="secondary" icon="google" fullWidth onClick={() => navigate('/sign-up/google')}>
          Continue with Google
        </Button>
        <ModalDivider />
        <Button fullWidth onClick={() => navigate('/sign-up/email')}>
          Continue with email
        </Button>
      </div>
      <p className={`t-small ${styles.terms}`}>
        By continuing, you agree to the <u>Terms of Service</u> and <u>Privacy Policy</u>.
      </p>
      <ModalFootnote>
        Already have an account?{' '}
        <button type="button" onClick={() => navigate('/log-in')}>
          Log in
        </button>
      </ModalFootnote>
    </AuthCard>
  )
}

/* ---------- Step 3, Google: Google sign-in (mock) ---------- */
export function GoogleSignInPage() {
  const navigate = useNavigate()
  const createAccount = useCreateAccount()

  const choose = () => {
    createAccount({ method: 'google', email: GOOGLE_ACCOUNT.email, displayName: GOOGLE_ACCOUNT.name })
    navigate('/sign-up/profile')
  }

  return (
    <AuthCard
      title="Continue with Google"
      badge={<Placeholder reason="mock account picker; the real one is Google's own screen" />}
      body="Choose an account to continue to SNAP."
      annotation={['A1', '3, Google sign-in']}
      onClose={() => navigate('/sign-up')}
    >
      <div className={styles.accounts}>
        <button type="button" className={styles.account} onClick={choose}>
          <Avatar name={GOOGLE_ACCOUNT.name} size="md" bordered />
          <span className={styles.accountText}>
            <span className={styles.accountName}>{GOOGLE_ACCOUNT.name}</span>
            <span className="t-small t-body-color">{GOOGLE_ACCOUNT.email}</span>
          </span>
        </button>
      </div>
      <ProtoTip>This stands in for Google's own sign-in window. Pick the account to continue.</ProtoTip>
      <Button variant="text" back onClick={() => navigate('/sign-up')}>
        Back
      </Button>
    </AuthCard>
  )
}

/* ---------- Step 3, Email: Enter email and password (+ A1b) ---------- */
export function EmailSignUpPage() {
  const navigate = useNavigate()
  const leave = useLeave()
  // TEST jump links: ?exists=1&email= opens A1b ("already has an account"), ?errors=1 the empty-form errors.
  const [qs] = useSearchParams()
  const [email, setEmail] = useState(qs.get('email') ?? readSession()?.email ?? '')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    qs.get('errors') === '1' ? { email: 'Enter a valid email address.', password: 'Enter a password.' } : {},
  )
  const [exists, setExists] = useState(qs.get('exists') === '1')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next = {
      email: isEmail(email) ? undefined : 'Enter a valid email address.',
      password: password ? undefined : 'Enter a password.',
    }
    setErrors(next)
    if (next.email || next.password) return
    // A1b step 2: check email (no screen)
    if (EXISTING_EMAILS.includes(email.trim().toLowerCase())) {
      setExists(true)
      return
    }
    writeSession({ method: 'email', email: email.trim() })
    navigate('/sign-up/check-email')
  }

  return (
    <AuthCard title="Create free account" annotation={['A1', '3, enter email and password']} onClose={leave}>
      {exists && (
        <div className={styles.stack}>
          <Annotation flow="A1b" step={3} />
          <Banner
            tone="warning"
            title="You already have an account. Sign in instead."
            action={<Button onClick={() => navigate('/log-in')}>Log in</Button>}
          />
        </div>
      )}
      <form className={styles.stack} onSubmit={submit} noValidate>
        <TextInput
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          error={errors.email}
          onChange={(e) => {
            setEmail(e.target.value)
            setExists(false)
          }}
        />
        <TextInput
          label="Password"
          type="password"
          autoComplete="new-password"
          value={password}
          error={errors.password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" fullWidth>
          Continue
        </Button>
      </form>
      <ProtoTip>
        Use <code>taken@example.com</code> to see what happens when the email already has an account (A1b).
      </ProtoTip>
      <Button variant="text" back onClick={() => navigate('/sign-up')}>
        Back
      </Button>
    </AuthCard>
  )
}

/* ---------- Step 3, Email: Verification email sent (+ A1c step 5) ---------- */
export function CheckEmailPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const leave = useLeave()
  const email = readSession()?.email ?? 'you@example.com'
  const resent = params.get('resent') === '1'
  const toast = useToast()
  // A1c step 5: the confirmation is a toast, like every other one-line confirmation.
  const shown = useRef(false)
  useEffect(() => {
    if (resent && !shown.current) {
      shown.current = true
      toast('success', 'New verification email sent')
    }
  }, [resent, toast])

  return (
    <AuthCard
      title="Verification email sent"
      body={
        <>
          We sent a link to <strong className={styles.ink}>{email}</strong>. Open it to continue.
        </>
      }
      annotation={['A1', '3, verification email sent']}
      onClose={leave}
    >
      {resent && <Annotation flow="A1c" step="5, New verification email sent (toast)" />}

      <section className={styles.inbox} aria-label="Mock inbox">
        <p className="t-label">Mock inbox</p>
        <Annotation flow="A1" step="3, clicks link in email" />
        <div className={styles.mail}>
          <span className={styles.mailText}>
            <span className={styles.mailSubject}>Verify your email for SNAP</span>
            <span className="t-small t-body-color">{resent ? 'Just now' : 'A few seconds ago'}</span>
          </span>
          <Button size="sm" onClick={() => navigate('/verify?link=valid')}>
            Open link
          </Button>
        </div>
        <div className={styles.mail}>
          <span className={styles.mailText}>
            <span className={styles.mailSubject}>Verify your email for SNAP</span>
            <span className="t-small t-body-color">Last week</span>
          </span>
          <Button size="sm" variant="secondary" onClick={() => navigate('/verify?link=expired')}>
            Open old link
          </Button>
        </div>
      </section>
      <ProtoTip>There is no real email. Open the new link to continue, or the old one to see an expired link (A1c).</ProtoTip>
      <Button variant="text" onClick={() => navigate('/sign-up/email')}>
        Use a different email
      </Button>
    </AuthCard>
  )
}

/* ---------- Clicks link in email: valid → step 4, expired → A1c ---------- */
export function VerifyLinkPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const createAccount = useCreateAccount()
  const leave = useLeave()
  const expired = params.get('link') === 'expired'

  useEffect(() => {
    if (expired) return
    // A1c step 2 / A1 step 4: link checked, account created with 100 credits
    createAccount({ method: 'email', email: readSession()?.email ?? 'you@example.com' })
    navigate('/sign-up/profile', { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expired])

  if (!expired) return null

  return (
    <AuthCard title="This link has expired." annotation={['A1c', 3]} onClose={leave}>
      <div className={styles.stack}>
        <Annotation flow="A1c" step={4} />
        <Button fullWidth onClick={() => navigate('/sign-up/check-email?resent=1')}>
          Resend link
        </Button>
      </div>
    </AuthCard>
  )
}

/* ---------- Step 5: Set display name and username, then step 6 ---------- */
export function ProfileSetupPage() {
  const navigate = useNavigate()
  const { persona, setPersona, setProfile } = usePersona()
  const { pending } = useGate()
  const session = readSession()
  // TEST jump link: ?demo=taken shows the "username is taken" error.
  const taken = useSearchParams()[0].get('demo') === 'taken'
  const [displayName, setDisplayName] = useState(session?.displayName ?? (taken ? 'Nazar M.' : ''))
  const [username, setUsername] = useState(taken ? 'mazerunner' : '')
  const [errors, setErrors] = useState<{ displayName?: string; username?: string }>(taken ? { username: 'That username is taken. Try another.' } : {})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const handle = username.trim().replace(/^@/, '').toLowerCase()
    const next = {
      displayName: displayName.trim() ? undefined : 'Enter a display name.',
      username: !handle
        ? 'Enter a username.'
        : TAKEN_USERNAMES.includes(handle)
          ? 'That username is taken. Try another.'
          : undefined,
    }
    setErrors(next)
    if (next.displayName || next.username) return
    if (persona === 'guest') setPersona('starter')
    setProfile({ displayName: displayName.trim(), username: username.trim().replace(/^@/, '') })
    // Step 6: has a pending action? Back to the saved screen, otherwise the empty dashboard.
    navigate(pending ? pending.returnTo : '/dashboard')
  }

  return (
    <AuthCard title="Set display name and username" annotation={['A1', 5]}>
      <form className={styles.stack} onSubmit={submit} noValidate>
        <TextInput
          label="Display name"
          value={displayName}
          autoComplete="name"
          error={errors.displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
        <TextInput
          label="Username"
          value={username}
          autoComplete="username"
          placeholder="@"
          error={errors.username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <Annotation flow="A1" step="6" />
        <Button type="submit" fullWidth>
          Continue
        </Button>
      </form>
      <ProtoTip>
        <span className={styles.tipRow}>
          <Icon name="check" size="--icon-xs" />
          Account created with 100 credits.
        </span>
        {pending
          ? ` Next: back to where you were (${gateCopy[pending.action].headline}).`
          : ' No saved action, so next is an empty dashboard.'}{' '}
        Try <code>mazerunner</code> to see a taken username.
      </ProtoTip>
    </AuthCard>
  )
}
