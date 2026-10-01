import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Banner } from '../../components/ui/Banner'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { TextArea, TextInput } from '../../components/ui/Input'
import { TagInput } from '../../components/ui/TagInput'
import { TestButton } from '../../components/ui/TestAid'
import { GENRES } from '../../mock/games'
import { usePersona } from '../../state/persona'
import { updateSocial, useSocial } from '../../state/social'
import styles from './SharePage.module.css'

/** Mock reviewer notes for a returned item (D4d step 7, No). */
export const ITEM_NOTES = ['The summary should say which games this works for.', 'Add at least one tag so people can find it.']

type Form = { kind: 'skill' | 'knowledge'; file: string; title: string; summary: string; genre: string; tags: string[] }
const EMPTY: Form = { kind: 'skill', file: '', title: '', summary: '', genre: '', tags: [] }

/**
 * D4d Share your own Boost or Playbook file: upload (step 2), title, summary, genre and tags (3), submit for
 * review (5), review (6, mock: TEST buttons), then live in Discover or returned with reasons (7). Creator plan only
 * (gated before here). Step 4 (free or paid, set a price) is left out for now (PM direction): creator uploads are
 * free; paid items are SNAP's own, bought through D4b. Paid creator uploads are a later gap (OPEN_QUESTIONS.md).
 */
export function SharePage() {
  const navigate = useNavigate()
  const { persona } = usePersona()
  const social = useSocial()
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({})
  // ?item= reopens an item already shared (e.g. from My Library while it's in review or returned).
  const [params] = useSearchParams()
  const [itemId, setItemId] = useState<string | null>(params.get('item'))
  // Reopened item: its details are filled in, so a returned item can be fixed and sent again.
  // TEST jump link: ?fill=1 opens with an item filled in, ready to submit.
  const [form, setForm] = useState<Form>(() => {
    const it = social.shared.find((s) => s.id === params.get('item'))
    if (params.get('fill') === '1')
      return {
        kind: 'skill',
        file: 'tie-breaker-rules.md',
        title: 'Tie-breaker Rules',
        summary: 'Adds sudden-death and replay tie-breakers to any turn-based card game.',
        genre: 'Card & Board',
        tags: ['Tie-breaks', 'Sudden death', 'Turn-based'],
      }
    return it ? { kind: it.kind, file: 'Uploaded file', title: it.title, summary: it.helps, genre: it.genre, tags: it.tags } : EMPTY
  })
  const shared = social.shared.find((s) => s.id === itemId)

  if (persona !== 'creator') return <Navigate to="/library?tab=skills" replace />

  const set = (k: 'title' | 'summary' | 'genre') => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const found: Partial<Record<keyof Form, string>> = {}
    if (!form.file) found.file = 'Upload the file.'
    if (!form.title.trim()) found.title = 'Add a title.'
    if (!form.summary.trim()) found.summary = 'Say what it covers and how it helps.'
    if (!form.genre) found.genre = 'Pick a genre.'
    setErrors(found)
    if (Object.keys(found).length) return
    const id = itemId ?? `shared-${Date.now()}`
    const item = {
      id,
      kind: form.kind,
      title: form.title.trim(),
      genre: form.genre,
      tags: form.tags,
      authorId: 'nazar',
      covers: [],
      helps: form.summary.trim(),
      price: 0,
      usedIn: 0,
      rating: 0,
      ratingCount: 0,
      updated: 'Just now',
      status: 'in review' as const,
    }
    updateSocial((s) => ({ shared: [...s.shared.filter((x) => x.id !== id), item] }))
    setItemId(id)
  }

  const decide = (approved: boolean) =>
    updateSocial((s) => ({
      shared: s.shared.map((x) => (x.id === itemId ? { ...x, status: approved ? ('live' as const) : ('returned' as const), notes: approved ? undefined : ITEM_NOTES } : x)),
    }))

  const tab = form.kind === 'skill' ? 'skills' : 'knowledge'

  return (
    <AppShell breadcrumb={[{ label: 'Discover', onClick: () => navigate(`/library?tab=${tab}`) }, { label: 'Share' }]} activeNav="library">
      <div className={styles.page}>
        <h1 className="t-page-title">Share a Boost or Playbook file</h1>

        {shared?.status === 'in review' && (
          <div className={styles.state}>
            <Annotation flow="D4d" step="5 to 6, submitted, in review" />
            <Banner tone="info" title={`${shared.title} is in review`}>
              We'll let you know when it's reviewed.
            </Banner>
            <div className={styles.row}>
              <TestButton onClick={() => decide(true)}>Review approves</TestButton>
              <TestButton onClick={() => decide(false)}>Review returns</TestButton>
            </div>
          </div>
        )}
        {shared?.status === 'live' && (
          <div className={styles.state}>
            <Annotation flow="D4d" step="7, Yes: live (in Discover); END: listed for others to add" />
            <Banner tone="success" title="Your item is live in Discover">
              Others can now add it for free.
            </Banner>
            <div className={styles.row}>
              <Button onClick={() => navigate(`/library/item/${shared.id}`)}>View in Discover</Button>
              <Button variant="secondary" onClick={() => { setItemId(null); setForm(EMPTY) }}>
                Share another
              </Button>
            </div>
          </div>
        )}
        {shared?.status === 'returned' && (
          <Banner tone="warning" title="Returned with reasons">
            <span className={styles.notes}>
              {shared.notes?.map((n) => (
                <span key={n}>• {n}</span>
              ))}
              <span>Fix it below and submit again.</span>
            </span>
          </Banner>
        )}

        {(!shared || shared.status === 'returned') && (
          <form className={styles.form} onSubmit={submit} noValidate>
            <Annotation flow="D4d" step="2, 3 and 5: upload, details (genre and tags), submit for review. Step 4, price, not built yet" />
            <div className={styles.segment} role="radiogroup" aria-label="Type">
              {(['skill', 'knowledge'] as const).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={form.kind === k} className={form.kind === k ? styles.on : ''} onClick={() => setForm((f) => ({ ...f, kind: k }))}>
                  <Icon name={k} size="--icon-xs" />
                  {k === 'skill' ? 'Boost' : 'Playbook'}
                </button>
              ))}
            </div>
            <label className={styles.field}>
              <span className="t-label">File</span>
              <input type="file" onChange={(e) => setForm((f) => ({ ...f, file: e.target.files?.[0]?.name ?? '' }))} />
              {form.file && <span className="t-small t-body-color">{form.file}</span>}
              {errors.file && <span className={`t-small ${styles.error}`}>{errors.file}</span>}
            </label>
            <TextInput label="Title" value={form.title} onChange={set('title')} error={errors.title} />
            <TextArea label="Summary: what it covers and how it helps" rows={3} value={form.summary} onChange={set('summary')} error={errors.summary} />
            <label className={styles.field}>
              <span className="t-label">Genre</span>
              <select className={styles.select} value={form.genre} onChange={set('genre')} aria-invalid={errors.genre ? true : undefined}>
                <option value="" disabled>
                  Pick the genre it fits best
                </option>
                {GENRES.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
              {errors.genre && <span className={`t-small ${styles.error}`}>{errors.genre}</span>}
            </label>
            <TagInput
              label="Tags: what it does"
              tags={form.tags}
              onChange={(tags) => setForm((f) => ({ ...f, tags }))}
              hint="For example Physics engine, Multiplayer or Card logic. Search finds your item by these."
            />
            <p className="t-small t-body-color">Shared items are free for everyone.</p>
            <Button type="submit">{shared?.status === 'returned' ? 'Submit again' : 'Submit for review'}</Button>
          </form>
        )}
      </div>
    </AppShell>
  )
}
