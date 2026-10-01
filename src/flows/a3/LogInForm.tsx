import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Annotation } from '../../components/ui/Annotation'
import { Avatar } from '../../components/ui/Avatar'
import { Banner } from '../../components/ui/Banner'
import { Button } from '../../components/ui/Button'
import { TextInput } from '../../components/ui/Input'
import { ModalDivider } from '../../components/ui/Modal'
import { Placeholder } from '../../components/ui/Tag'
import { TestNote } from '../../components/ui/TestAid'
import { ACCOUNTS, accountFor, passwordFor, type Account } from '../../mock/accounts'
import styles from '../a1/SignUpScreens.module.css'

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
const google = ACCOUNTS.find((a) => a.method === 'google')!
const byEmail = ACCOUNTS.filter((a) => a.method === 'email')

/**
 * The sign-in form, shared by A3's Log in screen and A6's "signed out" popup. A3 steps 2 to 4: Google or email;
 * details checked; wrong details give "Email or password incorrect" with Forgot password (A4). A5: email and
 * password on a Google account gives "This account uses Google sign-in." and Continue with Google.
 */
export function LogInForm({ onSignedIn, flow = 'A3' }: { onSignedIn: (a: Account) => void; flow?: string }) {
  const navigate = useNavigate()
  // TEST jump links (A3 screen only): ?step=google, ?problem=incorrect|google with ?email= pre-set.
  const qs = useSearchParams()[0]
  const jump = flow === 'A3' ? qs : new URLSearchParams()
  const jumpProblem = jump.get('problem') === 'incorrect' || jump.get('problem') === 'google' ? (jump.get('problem') as 'incorrect' | 'google') : null
  const [step, setStep] = useState<'form' | 'google'>(jump.get('step') === 'google' ? 'google' : 'form')
  const [email, setEmail] = useState(jump.get('email') ?? '')
  const [password, setPasswordText] = useState(jumpProblem === 'incorrect' ? 'wrong-password' : '')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [problem, setProblem] = useState<'incorrect' | 'google' | null>(jumpProblem)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next = { email: isEmail(email) ? undefined : 'Enter a valid email address.', password: password ? undefined : 'Enter your password.' }
    setErrors(next)
    setProblem(null)
    if (next.email || next.password) return
    // Step 3: check details (no screen).
    const account = accountFor(email)
    if (account?.method === 'google') return setProblem('google') // A5 steps 2 to 3
    if (!account || passwordFor(account) !== password) return setProblem('incorrect') // Step 4, No
    onSignedIn(account)
  }

  if (step === 'google') {
    return (
      <div className={styles.stack}>
        <Annotation flow={problem === 'google' ? 'A5' : flow} step={problem === 'google' ? '4, Continue with Google' : '2, Google'} />
        <p className="t-body t-body-color">
          Choose an account to continue to SNAP. <Placeholder reason="mock account picker; the real one is Google's own screen" />
        </p>
        <div className={styles.accounts}>
          <button type="button" className={styles.account} onClick={() => onSignedIn(google)}>
            <Avatar name={google.name} size="md" bordered />
            <span className={styles.accountText}>
              <span className={styles.accountName}>{google.name}</span>
              <span className="t-small t-body-color">{google.email}</span>
            </span>
          </button>
        </div>
        <Button variant="text" back onClick={() => setStep('form')}>
          Back
        </Button>
      </div>
    )
  }

  return (
    <div className={styles.stack}>
      <Button variant="secondary" icon="google" fullWidth onClick={() => setStep('google')}>
        Continue with Google
      </Button>
      <ModalDivider />
      {problem === 'incorrect' && (
        <div className={styles.stack}>
          <Annotation flow={flow} step="4, No: details incorrect" />
          <Banner tone="error" size="sm">
            <span>
              Email or password incorrect.{' '}
              <button type="button" className={styles.inlineLink} onClick={() => navigate(`/log-in/forgot?email=${encodeURIComponent(email.trim())}`)}>
                Forgot password?
              </button>
            </span>
          </Banner>
        </div>
      )}
      {problem === 'google' && (
        <div className={styles.stack}>
          <Annotation flow="A5" step="3, This account uses Google sign-in." />
          <Banner tone="warning" title="This account uses Google sign-in." action={<Button onClick={() => setStep('google')}>Continue with Google</Button>} />
        </div>
      )}
      <form className={styles.stack} onSubmit={submit} noValidate>
        <TextInput label="Email" type="email" autoComplete="email" value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} />
        <TextInput
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          error={errors.password}
          onChange={(e) => setPasswordText(e.target.value)}
        />
        <button type="button" className={`t-label ${styles.forgot}`} onClick={() => navigate(`/log-in/forgot${email ? `?email=${encodeURIComponent(email.trim())}` : ''}`)}>
          Forgot password?
        </button>
        <Button type="submit" fullWidth>
          Log in
        </Button>
      </form>
      <TestNote>
        Email accounts: {byEmail.map((a) => `${a.email} (${a.tier === 'creator' ? 'Creator' : 'Starter'}, password ${passwordFor(a)})`).join(', ')}. {google.email} signs in with Google (A5).
      </TestNote>
    </div>
  )
}
