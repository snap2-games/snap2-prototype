import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Annotation } from '../../components/ui/Annotation'
import { Banner } from '../../components/ui/Banner'
import { Button } from '../../components/ui/Button'
import { TextArea, TextInput } from '../../components/ui/Input'
import { usePersona } from '../../state/persona'
import type { UpgradeState } from './plans'
import { BackArrow, UpgradeShell } from './UpgradeShell'
import styles from './EnterprisePage.module.css'
import { userById } from '../../mock/users'

type Enquiry = { name: string; email: string; company: string; about: string }
const EMPTY: Enquiry = { name: '', email: '', company: '', about: '' }

function check(e: Enquiry): Partial<Record<keyof Enquiry, string>> {
  const errors: Partial<Record<keyof Enquiry, string>> = {}
  if (!e.name.trim()) errors.name = 'Add your name.'
  if (!/^\S+@\S+\.\S+$/.test(e.email.trim())) errors.email = 'Enter a work email.'
  if (!e.company.trim()) errors.company = 'Add your company or studio.'
  if (!e.about.trim()) errors.about = 'Tell us a little about your game.'
  return errors
}

/**
 * M1c Enterprise enquiry: short enquiry form (step 2), send it to the team (step 3, no screen),
 * then "Thanks, we'll be in touch." (step 4). Open to anyone, signed in or not.
 */
export function EnterprisePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { persona } = usePersona()
  const state = (location.state as UpgradeState | null) ?? {}
  // TEST jump links: ?fill=1 pre-fills the form, ?demo=sent shows "Thanks, we'll be in touch."
  const qs = useSearchParams()[0]
  const [form, setForm] = useState<Enquiry>(
    qs.get('fill') === '1'
      ? { name: userById('nazar').name, email: 'nazar@example.test', company: 'Moonfang Studio', about: 'A card battler we expect to reach 50,000 daily players at launch.' }
      : EMPTY,
  )
  const [errors, setErrors] = useState<Partial<Record<keyof Enquiry, string>>>({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(qs.get('demo') === 'sent')
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const backToPlans = () => navigate('/upgrade', { state })
  const set = (k: keyof Enquiry) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const send = (e: FormEvent) => {
    e.preventDefault()
    const found = check(form)
    setErrors(found)
    if (Object.keys(found).length) return
    setSending(true)
    window.setTimeout(() => {
      if (!alive.current) return
      setSending(false)
      setSent(true)
    }, 1000)
  }

  return (
    <UpgradeShell onBack={backToPlans}>
      <div className={styles.page}>
        <BackArrow label="Back to plans" onClick={backToPlans} />
        {sent ? (
          <div className={styles.done}>
            <Annotation flow="M1c" step="4, thanks, we'll be in touch; END: enquiry sent" />
            <Banner tone="success" title="Thanks, we'll be in touch.">
              We've sent your enquiry to the team.
            </Banner>
            <div className={styles.actions}>
              <Button onClick={() => navigate(persona === 'guest' ? '/' : '/dashboard')}>
                {persona === 'guest' ? 'Back to SNAP' : 'Go to dashboard'}
              </Button>
              <Button variant="secondary" onClick={backToPlans}>
                Back to plans
              </Button>
            </div>
          </div>
        ) : (
          <form className={styles.form} onSubmit={send} noValidate>
            <Annotation flow="M1c" step="2, short enquiry form" />
            <h1 className="t-section">Talk to us about Enterprise</h1>
            <p className="t-body t-body-color">Dedicated infrastructure for high-traffic, large-scale games. Coming later this year.</p>
            <TextInput label="Name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="off" />
            <TextInput label="Work email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="off" />
            <TextInput label="Company or studio" value={form.company} onChange={set('company')} error={errors.company} autoComplete="off" />
            <TextArea label="About your game" rows={4} value={form.about} onChange={set('about')} error={errors.about} />
            <Button type="submit" loading={sending}>
              Send enquiry
            </Button>
          </form>
        )}
      </div>
    </UpgradeShell>
  )
}
