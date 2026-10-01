import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { CommentItem } from '../../components/ui/CommentItem'
import { Icon } from '../../components/ui/Icon'
import { TextArea } from '../../components/ui/Input'
import { Chip, Tag } from '../../components/ui/Tag'
import { useToast } from '../../components/ui/Toast'
import { relatedThreads, threadById, threads, type Comment, type Thread } from '../../mock/community'
import { games } from '../../mock/games'
import { users, userById } from '../../mock/users'
import { useCompletePending, useGate } from '../../state/pendingAction'
import { usePersona } from '../../state/persona'
import { updateSocial, useSocial } from '../../state/social'
import { useGame } from '../../state/published'
import { CONTENT_REASONS, ReasonModal } from '../../components/ui/ReasonModal'
import styles from './CommunityScreens.module.css'

const G1c = (step: string | number): [string, string | number] => ['G1c', step]

/** Post card for the Community list and the thread page (1:2052, 43:2658). White surface (rule 10). */
function ThreadCard({
  thread,
  voted,
  onVote,
  onOpen,
  onFlag,
  full,
}: {
  thread: Thread
  voted: boolean
  onVote: () => void
  onOpen?: () => void
  /** D3c: flag the post. */
  onFlag?: () => void
  full?: boolean
}) {
  const navigate = useNavigate()
  const author = userById(thread.authorId)
  const game = useGame(thread?.gameId ?? '')
  return (
    <article className={styles.post}>
      <header className={styles.postHead}>
        <span className={styles.author}>
          <Avatar src={author.avatar} name={author.name} size="sm" bordered />
          <button type="button" className={`${styles.handle} ${styles.nameLink}`} onClick={() => navigate(`/creator/${author.id}`)}>
            @{author.handle}
          </button>
          <span className="t-small t-body-color">• {thread.time}</span>
        </span>
        <span className={styles.tags}>
          {thread.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </span>
      </header>
      {onOpen ? (
        <button type="button" className={styles.titleLink} onClick={onOpen}>
          <h2 className="t-card-title">{thread.title}</h2>
        </button>
      ) : (
        <h1 className="t-card-title">{thread.title}</h1>
      )}
      <p className={full ? 't-body t-body-color' : `t-body t-body-color ${styles.clamp}`}>{thread.body}</p>
      {thread.image && <img className={styles.postImg} src={thread.image} alt="" />}
      {!thread.image && game && (
        <div className={styles.embed}>
          <img src={game.thumbnail} alt="" />
          <div className={styles.embedText}>
            <span className={styles.embedTitle}>{game.title}</span>
            <Tag variant="outline">{game.genre}</Tag>
          </div>
          <Button size="sm" className={styles.embedPlay} onClick={() => navigate(`/game/${game.id}`)}>
            Play
          </Button>
        </div>
      )}
      {full && thread.prompt && (
        <div className={styles.promptBlock}>
          <span className="t-label">System generation prompt (remixable)</span>
          <p className="t-small t-body-color">{thread.prompt}</p>
        </div>
      )}
      <footer className={styles.postFoot}>
        <button
          type="button"
          className={`${styles.action} ${voted ? styles.voted : ''}`}
          aria-pressed={voted}
          aria-label="Upvote"
          onClick={onVote}
        >
          <Icon name="arrowUp" size="--icon-sm" />
          <span className="t-label">{thread.upvotes + (voted ? 1 : 0)}</span>
        </button>
        <span className={styles.action}>
          <Icon name="messageSquare" size="--icon-sm" />
          <span className="t-small">{thread.commentCount} Comments</span>
        </span>
        <span className={`${styles.action} ${styles.share}`}>
          <Icon name="share" size="--icon-sm" />
          <span className="t-small">Share</span>
        </span>
        {onFlag && (
          <button type="button" className={`${styles.action} ${styles.flag}`} aria-label="Flag" title="Flag" onClick={onFlag}>
            <Icon name="flag" size="--icon-sm" />
          </button>
        )}
      </footer>
    </article>
  )
}

/** Community (1:2052). G1c steps 1 to 4: browse threads; vote and post are gated. */
export function CommunityPage() {
  const navigate = useNavigate()
  const { act } = useGate()
  const [voted, setVoted] = useState<Set<string>>(new Set())
  const social = useSocial()
  const followed = new Set(social.following)
  // D3b: threads the user started in this session, newest first, above the mock ones.
  const list = [...social.threads, ...threads]

  const vote = (id: string) =>
    act('vote', {
      payload: { threadId: id },
      step: G1c('4, vote'),
      run: () => setVoted((s) => new Set(s.has(id) ? [...s].filter((x) => x !== id) : [...s, id])),
    })
  // D3b steps 1 to 2: Creator plan? Then the composer.
  const post = () => act('post', { step: ['D3b', '2, on the Creator plan?'], run: () => navigate('/community/new') })
  const follow = (id: string) =>
    act('follow', {
      payload: { userId: id },
      run: () => updateSocial((s) => ({ following: s.following.includes(id) ? s.following.filter((x) => x !== id) : [...s.following, id] })),
    })

  useCompletePending((p) => {
    const data = (p.payload ?? {}) as { threadId?: string; userId?: string }
    if (p.action === 'vote' && data.threadId) setVoted(new Set([data.threadId]))
    if (p.action === 'post') post()
    if (p.action === 'follow' && data.userId && !social.following.includes(data.userId)) follow(data.userId)
  })

  const trending = games.filter((g) => g.rows.includes('trending')).slice(0, 4)

  return (
    <AppShell breadcrumb={[{ label: 'Community' }]} activeCreators="4.8K" activeNav="community">
      <div className={styles.columns}>
        <div className={styles.main}>
          <Annotation flow="G1c" step="2, browse threads" />
          <header className={styles.header}>
            <div className={styles.titleRow}>
              <h1 className="t-page-title">SNAP Community</h1>
              <span className="t-small t-body-color">
                <strong className={styles.ink}>12.4K</strong> members · <strong className={styles.ink}>342</strong> online now
              </span>
              {/* D3b: a plain button on the title line, right-aligned with the post column (PM direction). */}
              <span className={styles.topActions}>
                <Annotation flow="G1c" step="4, post (D3b start a thread)" />
                <Button size="sm" onClick={post}>
                  Create new thread
                </Button>
              </span>
            </div>
            <p className="t-body t-body-color">
              This is where builders share games, exchange prompting techniques, and help each other level up. Browse games in
              Discover, discuss strategies, and show off your latest builds.
            </p>
          </header>

          {list.map((t) => (
            <ThreadCard
              key={t.id}
              thread={t}
              voted={voted.has(t.id)}
              onVote={() => vote(t.id)}
              onOpen={() => navigate(`/community/${t.id}`)}
            />
          ))}
        </div>

        <aside className={styles.side}>
          <section className={styles.card}>
            <p className={styles.cardTitle}>Quick start links</p>
            <p className="t-body t-body-color">New to prompt programming? Check out our quick guidelines:</p>
            <ol className={styles.links}>
              <li>Read the Prompting Manifesto</li>
              <li>Join the Discord Channel</li>
              <li>Watch single-prompt tutorial</li>
              <li>View code security rules</li>
            </ol>
          </section>
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <p className={styles.cardTitle}>Trending games</p>
              <button type="button" className="t-label" onClick={() => navigate('/library')}>
                View all
              </button>
            </div>
            {trending.map((g, i) => (
              <button key={g.id} type="button" className={styles.trend} onClick={() => navigate(`/game/${g.id}`)}>
                <span className={`t-label ${styles.rank}`}>{i + 1}</span>
                <span className={styles.trendText}>
                  <span className={styles.trendTitle}>{g.title}</span>
                  <span className="t-small t-body-color">by @{userById(g.creatorId).handle}</span>
                  <span className="t-small t-body-color">
                    {g.plays} plays <span className={styles.star}>★</span> {g.rating}
                  </span>
                </span>
              </button>
            ))}
          </section>
          <section className={styles.card}>
            <p className="t-panel-title">Creators to follow</p>
            {[userById('nazar'), users.promptwizard, users.cricketfan].map((u) => (
              <div key={u.id} className={styles.creatorRow}>
                <Avatar src={u.avatar} name={u.name} size="md" />
                <span className={styles.trendText}>
                  <button type="button" className={`${styles.trendTitle} ${styles.nameLink}`} onClick={() => navigate(`/creator/${u.id}`)}>
                    {u.handle}
                  </button>
                  <span className="t-small t-body-color">{u.id === 'nazar' ? 'Card game specialist, 12 games' : u.bio}</span>
                </span>
                <Chip active={followed.has(u.id)} onClick={() => follow(u.id)}>
                  {followed.has(u.id) ? 'Following' : 'Follow'}
                </Chip>
              </div>
            ))}
          </section>
        </aside>
      </div>
    </AppShell>
  )
}

/** Thread detail (1:2284, guest 43:2658). G1c steps 3 to 4: comment and vote are gated. */
export function ThreadPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { profile } = usePersona()
  const { act } = useGate()
  const social = useSocial()
  const thread = social.threads.find((t) => t.id === id) ?? threadById(id)
  /** D3c: flag the post or a reply. */
  // TEST jump links: ?modal=flag-post|flag-reply opens that popup; ?shot=commented posts a reply.
  const jumpQs = useSearchParams()[0]
  const [flagging, setFlagging] = useState<'post' | 'reply' | null>(jumpQs.get('modal') === 'flag-post' ? 'post' : jumpQs.get('modal') === 'flag-reply' ? 'reply' : null)
  const [draft, setDraft] = useState('')
  const [added, setAdded] = useState<Comment[]>([])
  const [voted, setVoted] = useState<Set<string>>(new Set())
  const [sort, setSort] = useState<'top' | 'new'>('top')

  const vote = (key: string) =>
    act('vote', {
      payload: { key },
      step: G1c('4, vote'),
      run: () => setVoted((s) => new Set(s.has(key) ? [...s].filter((x) => x !== key) : [...s, key])),
    })

  const comment = (text = draft) => {
    if (!text.trim()) return
    act('comment', {
      payload: { text },
      step: G1c('4, comment'),
      run: () => {
        setAdded((l) => [
          { id: `me-${Date.now()}`, authorId: 'me', authorName: profile?.displayName ?? 'You', time: 'Just now', text: text.trim(), upvotes: 0 },
          ...l,
        ])
        setDraft('')
        setSort('new')
        toast('success', 'Reply is live')
      },
    })
  }

  const reply = (c: Comment) =>
    act('comment', { step: G1c('4, comment'), run: () => setDraft(`@${c.authorName ?? userById(c.authorId).handle} `) })

  useCompletePending((p) => {
    const data = (p.payload ?? {}) as { key?: string; text?: string }
    if (p.action === 'vote' && data.key) setVoted(new Set([data.key]))
    if (p.action === 'comment' && data.text) comment(data.text)
  })

  const repliedOnce = useRef(false)
  useEffect(() => {
    if (jumpQs.get('shot') === 'commented' && !repliedOnce.current) {
      repliedOnce.current = true
      comment('Nice work. The layout idea is really clever.')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const game = useGame(thread?.gameId ?? '')
  if (!thread) return null
  const list = [...added, ...thread.comments]
  const sorted = sort === 'top' ? [...list].sort((a, b) => b.upvotes - a.upvotes) : list

  return (
    <AppShell
      breadcrumb={[{ label: 'Community', onClick: () => navigate('/community') }, { label: `@${userById(thread.authorId).handle}` }]}
      activeCreators="4.8K"
      activeNav="community"
    >
      <div className={styles.columns}>
        <div className={styles.main}>
          <Annotation flow="G1c" step="3, open a thread" />
          <ThreadCard
            thread={thread}
            voted={voted.has(thread.id)}
            onVote={() => vote(thread.id)}
            onFlag={thread.authorId === 'nazar' ? undefined : () => act('report', { run: () => setFlagging('post') })}
            full
          />

          <div className={styles.discussHead}>
            <h2 className="t-section">Join the Discussion</h2>
            <span className="t-label t-body-color">{thread.commentCount + added.length} comments</span>
          </div>
          <div className={styles.composer}>
            <TextArea
              aria-label="Add a comment"
              placeholder="Add a helpful suggestion or ask for clarification..."
              rows={3}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              hint="Markdown supported. Keep feedback friendly & constructive."
            />
            <div className={styles.composerFoot}>
              <Annotation flow="G1c" step="4, comment" />
              <Button onClick={() => comment()} disabled={!draft.trim()}>
                Comment
              </Button>
            </div>
          </div>
          <div className={styles.chips}>
            <Chip active={sort === 'top'} onClick={() => setSort('top')}>
              Top comments
            </Chip>
            <Chip active={sort === 'new'} onClick={() => setSort('new')}>
              Newest
            </Chip>
          </div>
          <div>
            {sorted.map((c) => (
              <CommentItem
                key={c.id}
                comment={c}
                creatorId={thread.authorId}
                voted={voted}
                onReply={reply}
                onVote={(x) => vote(x.id)}
                onFlag={() => act('report', { run: () => setFlagging('reply') })}
              />
            ))}
          </div>
        </div>

        <ReasonModal
          open={flagging !== null}
          title={flagging === 'post' ? 'Flag this post' : 'Flag this reply'}
          reasons={CONTENT_REASONS}
          flow="D3c"
          onClose={() => setFlagging(null)}
        />
        <aside className={styles.side}>
          {game && (
            <section className={styles.card}>
              <p className={styles.cardTitle}>About this game</p>
              <div className={styles.creatorRow}>
                <img className={styles.aboutThumb} src={game.thumbnail} alt="" />
                <span className={styles.trendText}>
                  <span className={styles.trendTitle}>{game.title}</span>
                  <span className="t-small t-body-color">by @{userById(game.creatorId).handle}</span>
                </span>
              </div>
              <p className="t-body t-body-color">{game.description}</p>
              <span className={styles.tags}>
                <Tag>{game.genre}</Tag>
                <Tag>{game.mode}</Tag>
              </span>
              <p className="t-small t-body-color">
                {game.plays} plays · <span className={styles.star}>★</span> {game.rating} rating
              </p>
              <Button fullWidth onClick={() => navigate(`/game/${game.id}`)}>
                View game
              </Button>
            </section>
          )}
          <section className={styles.card}>
            <p className={styles.cardTitle}>Related threads</p>
            {relatedThreads.map((r) => (
              <div key={r.title} className={styles.related}>
                <span className={styles.trendTitle}>{r.title}</span>
                <Tag>{r.tag}</Tag>
              </div>
            ))}
          </section>
        </aside>
      </div>
    </AppShell>
  )
}
