import { useEffect, useState } from 'react'
import { Annotation } from '../../components/ui/Annotation'
import { Button } from '../../components/ui/Button'
import { Checkbox, TextInput } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Tag } from '../../components/ui/Tag'
import styles from './SubmitModal.module.css'

export type Visibility = 'public' | 'private'
export type Submission = { ids: string[]; visibility: Visibility; emails: string[] }
type Row = { id: string; name: string; forked: boolean }

/** P1 step 5, verbatim from flows.md. */
export const TRANSPARENCY = 'Public games show prompts and build steps; uploaded files stay private.'

/**
 * P1 steps 4 to 6 (Figma 1:1643 "Project Chat/Submit Game"): pick variations, choose Public or Private
 * (Private adds people by email), then the transparency notice, then confirm.
 */
export function SubmitModal({
  open,
  title,
  project,
  rows,
  current,
  onClose,
  onSubmit,
}: {
  open: boolean
  /** The game on screen, for the title: "Submit 'Test Matches'". */
  title: string
  /** The project all the rows belong to. */
  project: string
  rows: Row[]
  current: string
  onClose: () => void
  onSubmit: (s: Submission) => void
}) {
  const [step, setStep] = useState<'pick' | 'notice'>('pick')
  const [picked, setPicked] = useState<string[]>([current])
  const [visibility, setVisibility] = useState<Visibility>('public')
  const [emails, setEmails] = useState<string[]>([])
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string>()

  // Each time it opens: back to the first step, with the game on screen picked.
  useEffect(() => {
    if (!open) return
    setStep('pick')
    setPicked([current])
    setEmailError(undefined)
  }, [open, current])

  const all = rows.every((r) => picked.includes(r.id))
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const addEmail = () => {
    const v = email.trim()
    if (!/^\S+@\S+\.\S+$/.test(v)) return setEmailError('Enter an email address.')
    if (!emails.includes(v)) setEmails((list) => [...list, v])
    setEmail('')
    setEmailError(undefined)
  }
  const privateWithoutPeople = visibility === 'private' && emails.length === 0

  if (step === 'notice')
    return (
      <Modal open={open} onClose={onClose} title="Before you submit" body={TRANSPARENCY}>
        <Annotation flow="P1" step="5 to 6, transparency notice, user confirms" />
        <p className="t-small t-body-color">
          {picked.length} {picked.length === 1 ? 'game' : 'games'}, {visibility === 'public' ? 'public' : `private, shared with ${emails.length} ${emails.length === 1 ? 'person' : 'people'}`}.
        </p>
        <Button fullWidth onClick={() => onSubmit({ ids: picked, visibility, emails: visibility === 'private' ? emails : [] })}>
          Confirm and submit
        </Button>
        <Button variant="text" fullWidth onClick={() => setStep('pick')}>
          Back
        </Button>
      </Modal>
    )

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Submit '${title}'`}
      body="Pick whichever version, or versions you want reviewed. Forked lineages are separate submissions."
    >
      <Annotation flow="P1" step="4, submit modal: pick variations, Public or Private" />
      <div className={styles.versions}>
        {rows.length > 1 && (
          <div className={styles.all}>
            <Checkbox
              label={`Select all versions in the ${project} project`}
              checked={all}
              onChange={() => setPicked(all ? [] : rows.map((r) => r.id))}
            />
          </div>
        )}
        {rows.map((r) => (
          <div key={r.id} className={styles.row}>
            <Checkbox label={r.name} checked={picked.includes(r.id)} onChange={() => toggle(r.id)} />
            {r.forked && <Tag variant="outline">Forked</Tag>}
          </div>
        ))}
      </div>

      <div className={styles.visibility}>
        <p className="t-label">Visibility settings</p>
        <div className={styles.segment} role="radiogroup" aria-label="Visibility">
          {(['public', 'private'] as Visibility[]).map((v) => (
            <button key={v} type="button" role="radio" aria-checked={visibility === v} className={visibility === v ? styles.on : ''} onClick={() => setVisibility(v)}>
              {v === 'public' ? 'Public' : 'Private'}
            </button>
          ))}
        </div>
        {visibility === 'private' && (
          <div className={styles.people}>
            <div className={styles.emailRow}>
              <TextInput
                label="Add people by email"
                type="email"
                placeholder="name@example.com"
                value={email}
                error={emailError}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addEmail()
                  }
                }}
              />
              <Button size="sm" variant="secondary" onClick={addEmail}>
                Add
              </Button>
            </div>
            {emails.length > 0 && (
              <ul className={styles.emails}>
                {emails.map((m) => (
                  <li key={m}>
                    {m}
                    <button type="button" aria-label={`Remove ${m}`} onClick={() => setEmails((list) => list.filter((x) => x !== m))}>
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className={styles.actions}>
        <Button disabled={picked.length === 0 || privateWithoutPeople} onClick={() => setStep('notice')}>
          Submit selected
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
      </div>
      <p className={`t-small ${styles.foot}`}>
        SNAP re-checks playability and security in the background before anything goes live. If it doesn't pass, it stays right here, not published.
      </p>
    </Modal>
  )
}
