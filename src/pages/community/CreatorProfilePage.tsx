import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { GameCard } from '../../components/ui/Card'
import { Tag } from '../../components/ui/Tag'
import { users, userById } from '../../mock/users'
import { useCompletePending, useGate } from '../../state/pendingAction'
import { useLibraryGames } from '../../state/published'
import { averageWith, updateSocial, useSocial } from '../../state/social'
import styles from './CreatorProfilePage.module.css'

/** "18.2K" plays as a number. */
const count = (plays: string) => {
  const n = parseFloat(plays)
  return /k$/i.test(plays) ? n * 1000 : n
}
const short = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(Math.round(n)))

/**
 * D5 Creator profile and follow: games, remixes, play and rating stats (step 2); Follow (step 3), added to the
 * Following feed (no screen), and the button changes to "Following" (step 5).
 */
export function CreatorProfilePage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { act } = useGate()
  const social = useSocial()
  const all = useLibraryGames()
  const known = id in users

  const following = social.following.includes(id)
  const follow = () =>
    act('follow', {
      payload: { userId: id },
      step: ['D5', '3, clicks Follow'],
      run: () => updateSocial((s) => ({ following: s.following.includes(id) ? s.following.filter((x) => x !== id) : [...s.following, id] })),
    })
  useCompletePending((p) => p.action === 'follow' && !social.following.includes(id) && follow())

  if (!known) return <Navigate to="/community" replace />
  const user = userById(id)
  const games = all.filter((g) => g.creatorId === id)
  // Remixes of this creator's games, made by others.
  const remixes = all.filter((g) => g.remixedFrom && games.some((x) => x.id === g.remixedFrom) && g.creatorId !== id)
  const plays = games.reduce((sum, g) => sum + count(g.plays), 0)
  const rated = games.filter((g) => g.ratingCount > 0 || social.ratings[g.id])
  const rating = rated.length
    ? rated.reduce((sum, g) => sum + averageWith(g.rating, g.ratingCount, social.ratings[g.id]).rating, 0) / rated.length
    : 0

  return (
    <AppShell breadcrumb={[{ label: 'Community', onClick: () => navigate('/community') }, { label: `@${user.handle}` }]} activeNav="community">
      <div className={styles.page}>
        <Annotation flow="D5" step="2, creator profile: games, remixes, play and rating stats" />
        <header className={styles.header}>
          <Avatar src={user.avatar} name={user.name} size="lg" />
          <div className={styles.who}>
            <h1 className="t-page-title">{user.name}</h1>
            <span className="t-body t-body-color">
              @{user.handle} <Tag variant="outline">{user.tier}</Tag>
            </span>
            {user.bio && <p className="t-body t-body-color">{user.bio}</p>}
          </div>
          <div className={styles.follow}>
            <Annotation flow="D5" step={following ? '5, button changes to Following' : '3, Follow'} />
            <Button variant={following ? 'secondary' : 'primary'} onClick={follow} aria-pressed={following}>
              {following ? 'Following' : 'Follow'}
            </Button>
          </div>
        </header>

        <dl className={styles.stats}>
          <div>
            <dt>Games</dt>
            <dd>{games.length}</dd>
          </div>
          <div>
            <dt>Remixes of their games</dt>
            <dd>{games.reduce((sum, g) => sum + g.remixes, 0)}</dd>
          </div>
          <div>
            <dt>Plays</dt>
            <dd>{short(plays)}</dd>
          </div>
          <div>
            <dt>Average rating</dt>
            <dd>{rating ? `★ ${rating.toFixed(1)}` : 'No ratings yet'}</dd>
          </div>
        </dl>

        <section className={styles.section}>
          <h2 className="t-section">Games</h2>
          {games.length ? (
            <div className={styles.grid}>
              {games.map((g) => (
                <GameCard key={g.id} game={g} fluid onOpen={() => navigate(`/game/${g.id}`)} />
              ))}
            </div>
          ) : (
            <p className="t-body t-body-color">No games yet.</p>
          )}
        </section>

        {remixes.length > 0 && (
          <section className={styles.section}>
            <h2 className="t-section">Remixed by others</h2>
            <div className={styles.grid}>
              {remixes.map((g) => (
                <GameCard key={g.id} game={g} fluid onOpen={() => navigate(`/game/${g.id}`)} />
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  )
}
