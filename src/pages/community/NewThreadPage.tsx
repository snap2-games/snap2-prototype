import { useRef, useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Button } from '../../components/ui/Button'
import { TextArea, TextInput } from '../../components/ui/Input'
import { TagInput } from '../../components/ui/TagInput'
import { useToast } from '../../components/ui/Toast'
import { usePersona } from '../../state/persona'
import { useLibraryGames } from '../../state/published'
import { updateSocial } from '../../state/social'
import styles from './NewThreadPage.module.css'

const CATEGORIES = ['Game showcase', 'Prompt help', 'Bot strategies', 'General']
const TYPES = ['Discussion', 'Question', 'Showcase']
/** Draft guidelines copy: not in flows.md (logged in OPEN_QUESTIONS.md). */
const GUIDELINES = [
  'Be kind and keep feedback constructive.',
  'Link the game or add a screenshot so people can see what you mean.',
  'Share prompts and tips, never passwords or personal details.',
  'No spam or repeated self-promotion.',
  'Posts are checked automatically. Anything inappropriate goes to the SNAP team.',
]

/**
 * D3b Start a thread, steps 3 to 6: the Create new thread page (category, post type, title, body, game link or
 * screenshot, tags) with posting guidelines alongside; post, bot scan in the background (no screen), "Thread is
 * live". Creator plan only (gated before here, on Community's Create new thread).
 */
export function NewThreadPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { persona } = usePersona()
  const games = useLibraryGames()
  const fileRef = useRef<HTMLInputElement>(null)
  // TEST jump link: ?fill=1 opens with a thread written, ready to post.
  const filled = useSearchParams()[0].get('fill') === '1'
  const [category, setCategory] = useState(filled ? 'Game showcase' : CATEGORIES[0])
  const [type, setType] = useState(filled ? 'Showcase' : TYPES[0])
  const [title, setTitle] = useState(filled ? 'Century Card Game now has a sudden-death over' : '')
  const [body, setBody] = useState(filled ? 'Ties used to replay the turn. Now a tie goes to a single sudden-death over. Would love feedback on the pacing.' : '')
  const [linking, setLinking] = useState(false)
  const [gameId, setGameId] = useState(filled ? 'century' : '')
  const [shot, setShot] = useState<string | null>(null)
  const [tags, setTags] = useState<string[]>(filled ? ['Cards', 'Cricket'] : [])
  const [errors, setErrors] = useState<{ title?: string; body?: string }>({})

  // Step 2 happens before this screen (Community's Create new thread); a direct visit still needs the Creator plan.
  if (persona !== 'creator') return <Navigate to="/community" replace />

  const linked = games.find((g) => g.id === gameId)

  const post = (e: FormEvent) => {
    e.preventDefault()
    const found = { title: title.trim() ? undefined : 'Add a title.', body: body.trim() ? undefined : 'Say a little more.' }
    setErrors(found)
    if (found.title || found.body) return
    const id = `thread-${Date.now()}`
    updateSocial((s) => ({
      threads: [
        {
          id,
          authorId: 'nazar',
          time: 'Just now',
          title: title.trim(),
          body: body.trim(),
          tags: [type, category, ...tags],
          image: shot ?? undefined,
          gameId: gameId || undefined,
          upvotes: 0,
          comments: [],
          commentCount: 0,
        },
        ...s.threads,
      ],
    }))
    toast('success', 'Thread is live')
    navigate(`/community/${id}`)
  }

  return (
    <AppShell breadcrumb={[{ label: 'Community', onClick: () => navigate('/community') }, { label: 'New thread' }]} activeNav="community">
      <div className={styles.layout}>
        <form className={styles.card} onSubmit={post} noValidate>
          <Annotation flow="D3b" step="3, composer: category, post type, title, body, game link or screenshot, tags" />
          <header className={styles.head}>
            <h1 className="t-section">Create new thread</h1>
            <p className="t-body t-body-color">Share a build, ask for prompt help or start a discussion with other creators.</p>
          </header>

          <div className={styles.pair}>
            <label className={styles.field}>
              <span className="t-label">Category</span>
              <select className={styles.select} value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <div className={styles.field}>
              <span className="t-label">Post type</span>
              <div className={styles.segment} role="radiogroup" aria-label="Post type">
                {TYPES.map((t) => (
                  <button key={t} type="button" role="radio" aria-checked={type === t} className={type === t ? styles.on : ''} onClick={() => setType(t)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <TextInput label="Thread title" placeholder="What's your thread about?" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} />
          <TextArea
            label="Thread body"
            placeholder="Post your game breakdown, ask for prompt feedback, or share code..."
            rows={7}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            error={errors.body}
          />

          <div className={styles.attach}>
            {linked ? (
              <span className={styles.attached}>
                <img src={linked.thumbnail} alt="" />
                <span className="t-body">{linked.title}</span>
                <button type="button" className={styles.remove} aria-label="Remove game link" onClick={() => setGameId('')}>
                  ×
                </button>
              </span>
            ) : linking ? (
              <select
                autoFocus
                className={styles.select}
                aria-label="Game to link"
                value=""
                onChange={(e) => {
                  setGameId(e.target.value)
                  setLinking(false)
                }}
                onBlur={() => setLinking(false)}
              >
                <option value="" disabled>
                  Pick a game...
                </option>
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            ) : (
              <Button size="sm" variant="secondary" icon="link" onClick={() => setLinking(true)}>
                Add game link
              </Button>
            )}
            {!shot && (
              <Button size="sm" variant="secondary" icon="image" onClick={() => fileRef.current?.click()}>
                Upload screenshot
              </Button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0]
                setShot(f ? URL.createObjectURL(f) : null)
                e.target.value = ''
              }}
            />
          </div>
          {shot && (
            <span className={styles.shotWrap}>
              <img className={styles.shot} src={shot} alt="Screenshot preview" />
              <button type="button" className={styles.remove} aria-label="Remove screenshot" onClick={() => setShot(null)}>
                ×
              </button>
            </span>
          )}

          <TagInput label="Tags" tags={tags} onChange={setTags} max={3} hint="Up to 3 tags, so people can find your thread." />

          <div className={styles.actions}>
            <Annotation flow="D3b" step="4 to 6, post, bot scan (no screen), thread is live" />
            <Button variant="text" onClick={() => navigate('/community')}>
              Cancel
            </Button>
            <Button type="submit">Post thread</Button>
          </div>
        </form>

        <aside className={styles.guidelines}>
          <p className="t-panel-title">Posting guidelines</p>
          <ol className={styles.rules}>
            {GUIDELINES.map((g) => (
              <li key={g} className="t-body t-body-color">
                {g}
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </AppShell>
  )
}
