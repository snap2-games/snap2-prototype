import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Button } from '../../components/ui/Button'
import { GameCard } from '../../components/ui/Card'
import { Icon, type IconName } from '../../components/ui/Icon'
import { ItemCard } from '../../components/ui/ItemCard'
import { libraryItems } from '../../mock/library'
import { useLibraryGames } from '../../state/published'
import { useCompletePending } from '../../state/pendingAction'
import { usePersona } from '../../state/persona'
import { useSocial } from '../../state/social'
import styles from './LibraryPage.module.css'

const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`

type Tab = 'saved' | 'skills' | 'knowledge'
const TABS: { id: Tab; label: string; icon?: IconName }[] = [
  { id: 'saved', label: 'Saved Games' },
  { id: 'skills', label: 'Boosts', icon: 'skill' },
  { id: 'knowledge', label: 'Playbooks', icon: 'knowledge' },
]

/**
 * My Library (PM direction, no Figma frame): the user's own things, apart from Discover.
 * Saved Games are the games saved with D2e "Save as template" (flows.md's "My templates"); Boosts and Playbooks
 * are the items added (D4) or bought (D4b). Signed-in only.
 */
export function MyLibraryPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'saved'
  const social = useSocial()
  const games = useLibraryGames()
  const { persona } = usePersona()

  const saved = social.templates.map((id) => games.find((g) => g.id === id)).filter((g) => g !== undefined)
  const kind = tab === 'skills' ? 'skill' : 'knowledge'
  // Items you shared (D4d, any review state) first, marked Yours; then items you added or bought.
  const yours = social.shared.filter((i) => i.kind === kind)
  const added = social.library
    .map((id) => libraryItems.find((i) => i.id === id))
    .filter((i) => i !== undefined && i.kind === kind)
  const items = [...yours.map((i) => ({ item: i, yours: true, status: i.status })), ...added.map((i) => ({ item: i!, yours: false, status: undefined }))]
  // Back from sign-up (guest gate): the saved action is done by landing here.
  useCompletePending((p) => p.action === 'my library')

  if (persona === 'guest') return <Navigate to="/library" replace />

  const empty = (text: string, to: string) => (
    <div className={styles.empty}>
      <p className="t-body-lg">{text}</p>
      <Button variant="secondary" size="sm" onClick={() => navigate(to)}>
        Browse Discover
      </Button>
    </div>
  )

  return (
    <AppShell breadcrumb={[{ label: 'My Library' }, { label: TABS.find((t) => t.id === tab)!.label }]} activeCreators="4.8K" activeNav="myLibrary">
      <div className={styles.page}>
        <header className={styles.mineHead}>
          <h1 className="t-page-title">My Library</h1>
          <p className="t-body-lg t-body-color">Games you saved, and the Boosts and Playbooks you added, bought or shared.</p>
        </header>

        <div className={styles.body}>
          <aside className={styles.filters} aria-label="My Library sections">
            <nav className={styles.tabs} aria-label="My Library sections">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''}`}
                  aria-current={tab === t.id ? 'page' : undefined}
                  onClick={() => setParams(t.id === 'saved' ? {} : { tab: t.id })}
                >
                  {t.icon && <Icon name={t.icon} size="--icon-sm" />}
                  {t.label}
                </button>
              ))}
            </nav>
          </aside>

          <section className={styles.results}>
            <div className={styles.rowHead}>
              <h2 className={styles.rowTitle}>{TABS.find((t) => t.id === tab)!.label}</h2>
              <span className="t-small t-body-color">{count(tab === 'saved' ? saved.length : items.length, tab === 'saved' ? 'game' : 'item')}</span>
            </div>
            {tab === 'saved' ? (
              <>
                <Annotation flow="D2e" step="2, saved games (My templates)" />
                {saved.length ? (
                  <div className={styles.grid}>
                    {saved.map((g) => (
                      <GameCard key={g.id} game={g} fluid onOpen={() => navigate(`/game/${g.id}`)} />
                    ))}
                  </div>
                ) : (
                  empty('No saved games yet. Open a game and click Save as template.', '/library')
                )}
              </>
            ) : (
              <>
                <Annotation flow="D4" step="5, in your library (added or bought)" />
                {items.length ? (
                  <div className={styles.itemGrid}>
                    {items.map(({ item, yours, status }) => (
                      <ItemCard
                        key={item.id}
                        item={item}
                        yours={yours ? (status === 'live' ? 'Yours' : `Yours · ${status}`) : undefined}
                        onOpen={() => navigate(status && status !== 'live' ? `/library/share?item=${item.id}` : `/library/item/${item.id}`)}
                      />
                    ))}
                  </div>
                ) : (
                  empty(
                    tab === 'skills' ? 'No Boosts yet. Add or buy one in Discover.' : 'No Playbooks yet. Add or buy one in Discover.',
                    `/library?tab=${tab}`,
                  )
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  )
}
