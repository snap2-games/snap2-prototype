import { useNavigate } from 'react-router-dom'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Button } from '../../components/ui/Button'
import { Tag } from '../../components/ui/Tag'
import { reviewLabel, usePersona } from '../../state/persona'
import styles from './DashboardPage.module.css'

/**
 * Dashboard. Only the empty state exists so far (A1 step 6, no pending action).
 * The full dashboard is R1, which flows.md lists as still to design.
 */
export function DashboardPage() {
  const navigate = useNavigate()
  const { profile, projects } = usePersona()
  // Games made in this session, newest first (R1 isn't designed yet: a plain list so P1's "In review" shows).
  const games = [...projects].sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))

  return (
    <AppShell breadcrumb={[{ label: 'Dashboard' }]}>
      <div className={styles.page}>
        <Annotation flow="A1" step="6, no saved action: empty dashboard" />
        <header className={styles.header}>
          <div className={styles.title}>
            <h1 className="t-page-title">{profile ? `Welcome, ${profile.displayName}` : 'Welcome'}</h1>
          </div>
          <div className={styles.actions}>
            <Button variant="secondary" onClick={() => navigate('/project/upload')}>
              Upload a game
            </Button>
            <Button onClick={() => navigate('/project/new')}>New game</Button>
          </div>
        </header>
        {games.length ? (
          <section className={styles.games}>
            <Annotation flow="P1" step="9, In review on the dashboard; Game is live step 5: Live with its play count" />
            <h2 className="t-section">Your games</h2>
            <ul className={styles.list}>
              {games.map((g) => (
                <li key={g.id}>
                  <button type="button" className={styles.game} onClick={() => navigate(`/project/${g.id}`)}>
                    <span className={styles.gameName}>{g.name}</span>
                    {g.parentId && <span className="t-small t-body-color">Variation</span>}
                    <span className={styles.status}>
                      {g.review ? (
                        <Tag variant={g.review.status === 'live' ? 'approved' : g.review.status === 'blocked' ? 'mustfix' : 'warning'}>
                          {reviewLabel(g.review)}
                        </Tag>
                      ) : (
                        <Tag variant="outline">{g.version ? `Draft v${g.version}` : 'Not built yet'}</Tag>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <div className={styles.empty}>
            <h2 className="t-section">No games yet</h2>
            <p className="t-body-lg t-body-color">Describe your game idea and SNAP will shape it into a prompt.</p>
          </div>
        )}
      </div>
    </AppShell>
  )
}
