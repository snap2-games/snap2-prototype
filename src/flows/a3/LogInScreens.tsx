import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Annotation } from '../../components/ui/Annotation'
import { Banner } from '../../components/ui/Banner'
import { Button } from '../../components/ui/Button'
import { TextInput } from '../../components/ui/Input'
import { ModalFootnote } from '../../components/ui/Modal'
import { TestNote } from '../../components/ui/TestAid'
import { useToast } from '../../components/ui/Toast'
import { gateCopy } from '../../components/ui/gateCopy'
import { accountFor, setPassword, type Account } from '../../mock/accounts'
import { useGate } from '../../state/pendingAction'
import { usePersona } from '../../state/persona'
import { AuthCard } from '../a1/AuthCard'
import { LogInForm } from './LogInForm'
import styles from '../a1/SignUpScreens.module.css'

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

/** Signed in: the account's plan, then A3's decision, pending action or guest chat? Back there, else the dashboard. */
function useSignIn() {
  const navigate = useNavigate()
  const { setPersona } = usePersona()
  const { pending } = useGate()
  return (account: Account, to?: string) => {
    setPersona(account.tier)
    navigate(to ?? pending?.returnTo ?? '/dashboard')
  }
}

function useLeave() {
  const navigate = useNavigate()
  const { clearPending } = useGate()
  return () => {
    clearPending()
    navigate('/')
  }
}

/** A3 Log in (returning user), steps 2 to 4, with A5 inside the form. */
export function LogInPage() {
  const navigate = useNavigate()
  const { pending } = useGate()
  const signIn = useSignIn()
  const leave = useLeave()

  return (
    <AuthCard title="Log in" annotation={['A3', '2, sign-in screen, Google or email']} onClose={leave}>
      {pending && (
        <div className={styles.stack}>
          <Annotation flow="A3" step="4, Yes: pending action, back on the saved screen after" />
          <Banner tone="info" size="sm">
            {gateCopy[pending.action].headline}
          </Banner>
        </div>
      )}
      <LogInForm onSignedIn={(a) => signIn(a)} />
      <ModalFootnote>
        New to SNAP?{' '}
        <button type="button" onClick={() => navigate('/sign-up')}>
          Create a free account
        </button>
      </ModalFootnote>
    </AuthCard>
  )
}

/** A4 steps 2 to 4: enter email; "If an account exists, we've sent a link."; then the mock inbox. */
export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const leave = useLeave()
  const [email, setEmail] = useState(params.get('email') ?? '')
  const [error, setError] = useState<string>()
  // TEST jump link: ?sent=1 opens straight on the "link sent" step.
  const [sent, setSent] = useState<string | null>(params.get('sent') === '1' ? (params.get('email') ?? '') : null)
  const account = sent ? accountFor(sent) : undefined
  // Only email accounts have a password to reset; for anything else no email is sent (the message stays the same).
  const mailed = account?.method === 'email'

  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!isEmail(email)) return setError('Enter a valid email address.')
    setError(undefined)
    setSent(email.trim())
  }

  return (
    <AuthCard
      title="Reset your password"
      body={sent ? "If an account exists, we've sent a link." : "Enter your account's email and we'll send you a link to set a new password."}
      annotation={['A4', sent ? '3 to 4, send the reset email if the account exists' : '2, enter email']}
      onClose={leave}
    >
      {sent ? (
        <>
          {mailed && (
            <section className={styles.inbox} aria-label="Mock inbox">
              <p className="t-label">Mock inbox</p>
              <Annotation flow="A4" step="5, clicks link in email" />
              <div className={styles.mail}>
                <span className={styles.mailText}>
                  <span className={styles.mailSubject}>Reset your SNAP password</span>
                  <span className="t-small t-body-color">Just now</span>
                </span>
                <Button size="sm" onClick={() => navigate(`/log-in/reset?link=valid&email=${encodeURIComponent(sent)}`)}>
                  Open link
                </Button>
              </div>
              <div className={styles.mail}>
                <span className={styles.mailText}>
                  <span className={styles.mailSubject}>Reset your SNAP password</span>
                  <span className="t-small t-body-color">Last week</span>
                </span>
                <Button size="sm" variant="secondary" onClick={() => navigate(`/log-in/reset?link=expired&email=${encodeURIComponent(sent)}`)}>
                  Open old link
                </Button>
              </div>
            </section>
          )}
          <TestNote>
            {mailed
              ? 'There is no real email. Open the new link to set a password, or the old one to see an expired link.'
              : account
                ? 'This account signs in with Google, so there is no password to reset and no email is sent.'
                : 'No account uses this email, so no email is sent. Try starter@example.test.'}
          </TestNote>
          <Button variant="text" onClick={() => setSent(null)}>
            Use a different email
          </Button>
        </>
      ) : (
        <form className={styles.stack} onSubmit={send} noValidate>
          <TextInput label="Email" type="email" autoComplete="email" value={email} error={error} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" fullWidth>
            Send link
          </Button>
          <Button variant="text" onClick={() => navigate('/log-in')}>
            Back to log in
          </Button>
        </form>
      )}
    </AuthCard>
  )
}

/** A4 steps 5 to 6: link valid? Set a new password, "Password updated, signed in", dashboard. Otherwise expired. */
export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const toast = useToast()
  const leave = useLeave()
  const signIn = useSignIn()
  const email = params.get('email') ?? ''
  const account = accountFor(email)
  const [password, setPasswordText] = useState('')
  const [error, setError] = useState<string>()

  if (params.get('link') !== 'valid' || !account) {
    return (
      <AuthCard title="Link expired. Request a new one." annotation={['A4', '6, No: link expired']} onClose={leave}>
        <Button fullWidth onClick={() => navigate(`/log-in/forgot?email=${encodeURIComponent(email)}`)}>
          Request a new link
        </Button>
      </AuthCard>
    )
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!password) return setError('Enter a new password.')
    setPassword(account.email, password)
    toast('success', 'Password updated, signed in')
    signIn(account, '/dashboard')
  }

  return (
    <AuthCard
      title="Set a new password"
      body={
        <>
          For <strong className={styles.ink}>{account.email}</strong>.
        </>
      }
      annotation={['A4', '6, Yes: set new password']}
      onClose={leave}
    >
      <form className={styles.stack} onSubmit={save} noValidate>
        <TextInput label="New password" type="password" autoComplete="new-password" value={password} error={error} onChange={(e) => setPasswordText(e.target.value)} />
        <Button type="submit" fullWidth>
          Save and log in
        </Button>
      </form>
    </AuthCard>
  )
}
