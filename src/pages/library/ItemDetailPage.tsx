import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BuyModal } from '../../flows/d4/BuyModal'
import { averageWith, updateSocial, useSocial } from '../../state/social'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { CreatorCard } from '../../components/ui/Card'
import { CommentItem } from '../../components/ui/CommentItem'
import { Icon } from '../../components/ui/Icon'
import { StarRatingInput } from '../../components/ui/StarRating'
import { Tag } from '../../components/ui/Tag'
import { useToast } from '../../components/ui/Toast'
import { gameComments, type Comment } from '../../mock/community'
import { itemById, libraryItems, priceLabel } from '../../mock/library'
import { userById } from '../../mock/users'
import { useCompletePending, useGate } from '../../state/pendingAction'
import { usePersona } from '../../state/persona'
import { useLibraryGames } from '../../state/published'
import styles from './ItemDetailPage.module.css'

const GAME_GRID_CAP = 5
const SIMILAR_CAP = 4

/**
 * Boost or Playbook item (G1b steps 3 to 5). Shows a summary of what it covers and how it helps,
 * never the full content. Download is gated: guests sign up, Starters need Creator (tier table).
 * Proposed layout: Figma has no frame for this screen; rebuilt to match Game Detail's layout
 * exactly (PM direction). The games grid, similar items, author panel, discussion and rating
 * are additive (not in flows.md): see OPEN_QUESTIONS.md.
 */
export function ItemDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { act } = useGate()
  const { profile } = usePersona()
  const social = useSocial()
  const games = useLibraryGames()
  // D4d: items this user shared and got approved are in the Library too.
  const item = itemById(id) ?? social.shared.find((s) => s.id === id && s.status === 'live')
  // Items the user shared (D4d) are theirs already.
  const mine = social.shared.some((s) => s.id === id)
  const owned = mine || social.library.includes(id)
  // TEST jump links: ?modal=buy opens the D4b checkout (?fill=1 with the test card in), ?shot=commented posts a comment.
  const jumpQs = useSearchParams()[0]
  const [buying, setBuying] = useState(jumpQs.get('modal') === 'buy')

  const [myRating, setMyRating] = useState(() => social.ratings[id] ?? 0)
  const [draft, setDraft] = useState('')
  const [added, setAdded] = useState<Comment[]>([])
  const [voted, setVoted] = useState<Set<string>>(new Set())
  const composerRef = useRef<HTMLDivElement>(null)

  // D4 steps 4 to 5 (free: Add to my library) and D4b step 1 (paid: Buy). Creator plan only (tier table).
  const download = () =>
    act('download', {
      step: ['D4', '4 to 5, add to my library; on the Creator plan?'],
      run: () => {
        if (!item || owned) return
        if (item.price > 0) return setBuying(true)
        updateSocial((s) => ({ library: [...s.library, item.id] }))
        toast('success', 'Added. Use it in your next build.')
      },
    })

  // Rate this item (same mechanic as D2's game rating, not a documented flows.md step).
  const rate = (stars: number) =>
    act('rate', {
      noun: item?.kind === 'skill' ? 'boost' : 'playbook',
      payload: { stars },
      run: () => {
        setMyRating(stars)
        updateSocial((s) => ({ ratings: { ...s.ratings, [id]: stars } }))
        toast('success', 'Thanks for rating')
      },
    })

  // Comment thread, same component and gate as D2b's game comments.
  const postComment = (text = draft) => {
    if (!text.trim()) return
    act('comment', {
      payload: { text },
      run: () => {
        setAdded((list) => [
          { id: `me-${Date.now()}`, authorId: 'me', authorName: profile?.displayName ?? 'You', time: 'Just now', text: text.trim(), upvotes: 0 },
          ...list,
        ])
        setDraft('')
        toast('success', 'Comment is live for everyone')
      },
    })
  }

  const reply = (c: Comment) =>
    act('comment', {
      run: () => {
        setDraft(`@${c.authorName ?? userById(c.authorId).handle} `)
        composerRef.current?.querySelector('textarea')?.focus()
      },
    })

  const vote = (c: Comment) =>
    act('vote', {
      payload: { commentId: c.id },
      run: () =>
        setVoted((s) => {
          const next = new Set(s)
          if (next.has(c.id)) next.delete(c.id)
          else next.add(c.id)
          return next
        }),
    })

  const commentedOnce = useRef(false)
  useEffect(() => {
    if (jumpQs.get('shot') === 'commented' && !commentedOnce.current) {
      commentedOnce.current = true
      postComment('This saved me hours. Works great in my card game.')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Back from sign-up with the pending action saved: finish it (Starter gets the Creator upgrade prompt for download).
  useCompletePending((p) => {
    const data = (p.payload ?? {}) as { stars?: number; text?: string; commentId?: string }
    if (p.action === 'download') download()
    if (p.action === 'rate' && data.stars) rate(data.stars)
    if (p.action === 'comment' && data.text) postComment(data.text)
    if (p.action === 'vote' && data.commentId) setVoted(new Set([data.commentId]))
  })

  const comments = useMemo(() => [...added, ...gameComments], [added])

  if (!item) return null
  const author = userById(item.authorId)
  const tab = item.kind === 'skill' ? 'skills' : 'knowledge'
  const avg = averageWith(item.rating, item.ratingCount, myRating || undefined)

  // "Used in N games": real linked games (builtWith), capped; the rest of item.usedIn shows as a "+N more" tile.
  const usedInGames = games.filter((g) => g.builtWith.includes(item.id))
  const shownGames = usedInGames.slice(0, GAME_GRID_CAP)
  const gamesOverflow = Math.max(0, item.usedIn - shownGames.length)

  // Similar items: other Boosts or Playbooks sharing this genre (includes session-shared, live items).
  const allItems = [...social.shared.filter((s) => s.status === 'live'), ...libraryItems]
  const similar = allItems.filter((i) => i.genre === item.genre && i.id !== item.id).slice(0, SIMILAR_CAP)
  // Other items by this author, same "Other popular games" pattern as Game Detail's Creator panel.
  const byAuthor = allItems.filter((i) => i.authorId === item.authorId)
  const otherByAuthor = byAuthor.filter((i) => i.id !== item.id).slice(0, 2)

  return (
    <AppShell
      breadcrumb={[
        { label: 'Discover', onClick: () => navigate('/library') },
        { label: item.kind === 'skill' ? 'Boosts' : 'Playbooks', onClick: () => navigate(`/library?tab=${tab}`) },
        { label: item.title },
      ]}
      activeCreators="4.8K"
      activeNav="library"
    >
      <div className={styles.page}>
        <Annotation flow="G1b" step="3, open item" />
        <header className={styles.header}>
          <div className={styles.tags}>
            <Tag>
              <Icon name={item.kind} size="--icon-xs" />
              {item.kind === 'skill' ? 'Boost' : 'Playbook'}
            </Tag>
            <Tag variant={item.price === 0 ? 'status' : 'outline'}>{priceLabel(item.price)}</Tag>
          </div>
          <div className={styles.titleRow}>
            <h1 className="t-page-title">{item.title}</h1>
            <Annotation flow="G1b" step="5, tries to download (D4: add or buy)" />
            <Button onClick={download} disabled={owned}>
              {mine ? 'Your item' : owned ? 'In your library' : item.price > 0 ? `Buy for ${priceLabel(item.price)}` : 'Add to my library'}
            </Button>
          </div>
          {/* No byline for SNAP-made items: only community uploads credit an author. */}
          <div className={styles.meta}>
            {!item.snapMade && (
              <>
                <button type="button" className={styles.by} onClick={() => navigate(`/creator/${item.authorId}`)}>
                  <Avatar src={author.avatar} name={author.name} size="sm" />
                  by @{author.handle}
                </button>
                <span className={styles.sep} aria-hidden />
              </>
            )}
            <button type="button" className={styles.tagLink} onClick={() => navigate(`/library?tab=${tab}&genre=${encodeURIComponent(item.genre)}`)}>
              <Tag variant="outline">{item.genre}</Tag>
            </button>
            {item.tags.map((t) => (
              <button key={t} type="button" className={styles.tagLink} onClick={() => navigate(`/library?tab=${tab}&q=${encodeURIComponent(t)}`)}>
                <Tag>{t}</Tag>
              </button>
            ))}
          </div>
        </header>

        <div className={styles.columns}>
          <div className={styles.main}>
            <section className={styles.summary}>
              <Annotation flow="G1b" step="4, summary only, never the full content" />
              {item.covers.length > 0 && (
                <>
                  <h2 className="t-panel-title">What it covers</h2>
                  <ul className={styles.list}>
                    {item.covers.map((c) => (
                      <li key={c} className="t-body-lg">
                        {c}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <h2 className="t-panel-title">How it helps</h2>
              <p className="t-body-lg t-body-color">{item.helps}</p>
            </section>

            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <h2 className="t-section">
                  Used in {item.usedIn} {item.usedIn === 1 ? 'game' : 'games'}
                </h2>
              </div>
              {shownGames.length === 0 && gamesOverflow === 0 ? (
                <p className="t-body t-body-color">Not used in a game yet.</p>
              ) : (
                <div className={styles.gameGrid}>
                  {shownGames.map((g) => (
                    <button key={g.id} type="button" className={styles.gameCard} onClick={() => navigate(`/game/${g.id}`)}>
                      <img src={g.thumbnail} alt="" />
                      <span className={styles.gameCardTitle}>{g.title}</span>
                    </button>
                  ))}
                  {gamesOverflow > 0 && <div className={styles.gameCardMore}>+{gamesOverflow} more</div>}
                </div>
              )}
            </section>

            {/* Discussion, full width, bottom of the main column: same structure as Game Detail's. */}
            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <h2 className="t-section">Discussion</h2>
                <span className="t-label t-body-color">{comments.length} comments</span>
              </div>

              <div className={styles.rateRow}>
                <div>
                  <p className={styles.rateTitle}>Rate this {item.kind === 'skill' ? 'Boost' : 'Playbook'}</p>
                  <p className="t-small t-body-color">Used it in a build? Share your rating with the community.</p>
                </div>
                <div className={styles.rateRight}>
                  <StarRatingInput value={myRating} onChange={rate} preview={Math.floor(item.rating)} />
                  <span className="t-label">{avg.rating.toFixed(1)} / 5</span>
                  <span className="t-small t-body-color">({avg.count} ratings)</span>
                </div>
              </div>

              <div className={styles.composer} ref={composerRef}>
                <textarea
                  className={`t-body ${styles.composerInput}`}
                  aria-label="Add a comment"
                  placeholder="Add a comment..."
                  rows={1}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
                <div className={styles.composerActions}>
                  <Button size="sm" onClick={() => postComment()} disabled={!draft.trim()}>
                    Post comment
                  </Button>
                </div>
              </div>

              <div>
                {comments.map((c) => (
                  <CommentItem key={c.id} comment={c} creatorId={item.snapMade ? undefined : item.authorId} voted={voted} onReply={reply} onVote={vote} />
                ))}
              </div>
            </section>
          </div>

          {/* Right column: author (community items only), similar items, last updated. */}
          <aside className={styles.side}>
            {!item.snapMade && (
              <section className={styles.sideBlock}>
                <CreatorCard user={author} onViewProfile={() => navigate(`/creator/${item.authorId}`)} countLabel={`${byAuthor.length} items`}>
                  {otherByAuthor.length > 0 && (
                    <>
                      <p className="t-label t-body-color">Other items by them</p>
                      <div className={styles.thumbs}>
                        {otherByAuthor.map((i) => (
                          <button key={i.id} type="button" className={styles.thumb} onClick={() => navigate(`/library/item/${i.id}`)}>
                            <span className={styles.thumbIcon}>
                              <Icon name={i.kind} size="--icon-md" />
                            </span>
                            <span className={styles.thumbTitle}>{i.title}</span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </CreatorCard>
              </section>
            )}

            <section className={styles.sideBlock}>
              <h2 className="t-section">Similar items</h2>
              {similar.length === 0 ? (
                <p className="t-small t-body-color">No similar items yet.</p>
              ) : (
                <div className={styles.similarGroup}>
                  {similar.map((i) => (
                    <button key={i.id} type="button" className={styles.similarItem} onClick={() => navigate(`/library/item/${i.id}`)}>
                      <Icon name={i.kind} size="--icon-sm" />
                      <span className={styles.similarText}>
                        <span className={styles.similarTitle}>{i.title}</span>
                        <span className="t-label t-body-color">{i.genre}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
              <span className="t-label t-body-color">Updated {item.updated}</span>
            </section>
          </aside>
        </div>
      </div>
      {item.price > 0 && (
        <BuyModal
          prefill={jumpQs.get('fill') === '1'}
          item={item}
          open={buying}
          onClose={() => setBuying(false)}
          onPaid={() => {
            setBuying(false)
            updateSocial((s) => ({ library: s.library.includes(item.id) ? s.library : [...s.library, item.id] }))
            toast('success', 'Purchased. Use it in your next build.')
          }}
        />
      )}
    </AppShell>
  )
}
