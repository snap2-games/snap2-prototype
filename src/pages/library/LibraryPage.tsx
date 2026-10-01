import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Button } from '../../components/ui/Button'
import { GameCard } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { Checkbox, TextInput } from '../../components/ui/Input'
import { ItemCard } from '../../components/ui/ItemCard'
import { GENRES, MODES, type LibraryRow } from '../../mock/games'
import { usePersona } from '../../state/persona'
import { useLibraryGames } from '../../state/published'
import { useSocial } from '../../state/social'
import { useGate } from '../../state/pendingAction'
import { itemText, libraryItems } from '../../mock/library'
import styles from './LibraryPage.module.css'

type Tab = 'games' | 'skills' | 'knowledge'

const ROWS: { id: LibraryRow; title: string }[] = [
  { id: 'trending', title: 'Trending Remixes' },
  { id: 'approved', title: 'Snap Approved' },
  { id: 'fresh', title: 'Fresh off the Prompt' },
]

/**
 * Library (1:1838). G1 step 3 (guest browse), G1b (Boosts and Playbooks tabs), D1 (search and filters).
 * No Free/Paid filter and no gem badge on games (rule 4).
 */
export function LibraryPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { persona } = usePersona()
  // D1: the mock Library plus games that went live and public in this session (newest first).
  const games = useLibraryGames()
  const social = useSocial()
  const { act } = useGate()
  const tab = (params.get('tab') as Tab) || 'games'
  // An item's genre or tag on its detail page opens Discover filtered (?genre= or ?q=).
  const [query, setQuery] = useState(() => params.get('q') ?? '')
  const [genres, setGenres] = useState<string[]>(() => (params.get('genre') ? [params.get('genre')!] : []))
  const [modes, setModes] = useState<string[]>([])
  // Boosts and Playbooks only: Free or Paid (PM ruling).
  const [prices, setPrices] = useState<string[]>([])
  const [showAll, setShowAll] = useState<LibraryRow | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (params.get('focus') === 'search') searchRef.current?.focus()
  }, [params])

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

  const q = query.trim().toLowerCase()
  const filtering = q !== '' || genres.length > 0 || modes.length > 0 || prices.length > 0

  const gameResults = useMemo(
    () =>
      games.filter(
        (g) =>
          (!q || `${g.title} ${g.genre} ${g.description}`.toLowerCase().includes(q)) &&
          (genres.length === 0 || genres.includes(g.genre)) &&
          (modes.length === 0 || modes.includes(g.mode)),
      ),
    [games, q, genres, modes],
  )

  // D4d: items shared and approved in this session are listed too.
  const allItems = [...social.shared.filter((s) => s.status === 'live'), ...libraryItems]
  // Boosts and Playbooks: genre filter and search over title, genre, tags and summary.
  const itemResults = allItems.filter(
    (i) =>
      i.kind === (tab === 'skills' ? 'skill' : 'knowledge') &&
      (!q || itemText(i).includes(q)) &&
      (genres.length === 0 || genres.includes(i.genre)) &&
      (prices.length === 0 || prices.includes(i.price > 0 ? 'Paid' : 'Free')),
  )

  const clear = () => {
    setQuery('')
    setGenres([])
    setModes([])
    setPrices([])
    setShowAll(null)
  }

  // Search and genre carry across tabs; mode only applies to games.
  const setTab = (t: Tab) => {
    setModes([])
    setPrices([])
    setShowAll(null)
    setParams(t === 'games' ? {} : { tab: t })
  }

  const noResults = (
    <div className={styles.empty}>
      <Annotation flow="D1b" step={2} />
      <p className="t-body-lg">Nothing matches. Try clearing filters.</p>
      <Button variant="secondary" size="sm" onClick={clear}>
        Clear filters
      </Button>
    </div>
  )

  return (
    <AppShell
      breadcrumb={[{ label: 'Discover' }, { label: tab === 'games' ? 'Games' : tab === 'skills' ? 'Boosts' : 'Playbooks' }]}
      activeCreators="4.8K"
      activeNav="library"
    >
      <div className={styles.page}>
        <header className={styles.hero}>
          <Annotation flow={persona === 'guest' ? 'G1' : 'D1'} step={persona === 'guest' ? '3, browse Library' : '2, Games tab with curated rows'} />
          <h1 className="t-page-title">Everything worth borrowing.</h1>
          <p className="t-body-lg">
            Games worth remixing, boosts worth reusing, and the playbooks behind both, put here by the people building
            alongside you.
          </p>
          <div className={styles.search}>
            <TextInput
              ref={searchRef}
              search
              aria-label="Search games, boosts, and playbooks"
              placeholder="Search games, boosts, and playbooks..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </header>

        <div className={styles.body}>
          <aside className={styles.filters} aria-label="Filters">
            <nav className={styles.tabs} aria-label="Discover sections">
              {(['games', 'skills', 'knowledge'] as Tab[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`${styles.tab} ${tab === t ? styles.tabActive : ''}`}
                  aria-current={tab === t ? 'page' : undefined}
                  onClick={() => setTab(t)}
                >
                  {t !== 'games' && <Icon name={t === 'skills' ? 'skill' : 'knowledge'} size="--icon-sm" />}
                  {t === 'games' ? 'Games' : t === 'skills' ? 'Boosts' : 'Playbooks'}
                </button>
              ))}
            </nav>
            <hr className={styles.rule} />
            <fieldset className={styles.group}>
              <legend className="t-label">Genre</legend>
              {GENRES.map((g) => (
                <Checkbox key={g} label={g} checked={genres.includes(g)} onChange={() => toggle(genres, setGenres, g)} />
              ))}
            </fieldset>
            <hr className={styles.rule} />
            {tab === 'games' ? (
              <fieldset className={styles.group}>
                <legend className="t-label">Mode</legend>
                {MODES.map((m) => (
                  <Checkbox key={m} label={m} checked={modes.includes(m)} onChange={() => toggle(modes, setModes, m)} />
                ))}
              </fieldset>
            ) : (
              <fieldset className={styles.group}>
                <legend className="t-label">Price</legend>
                {['Free', 'Paid'].map((p) => (
                  <Checkbox key={p} label={p} checked={prices.includes(p)} onChange={() => toggle(prices, setPrices, p)} />
                ))}
              </fieldset>
            )}
          </aside>

          <section className={styles.results}>
            {tab !== 'games' ? (
              <>
                <Annotation flow="G1b" step={2} />
                <div className={styles.rowHead}>
                  <h2 className={styles.rowTitle}>{tab === 'skills' ? 'Boosts' : 'Playbooks'}</h2>
                  <span className="t-small t-body-color">{itemResults.length} {itemResults.length === 1 ? 'item' : 'items'}</span>
                  {filtering && (
                    <button type="button" className={`t-label ${styles.link}`} onClick={clear}>
                      Clear filters
                    </button>
                  )}
                  <span className={styles.shareBtn}>
                    <Annotation flow="D4d" step="1, share a Boost or Playbook file" />
                    <Button size="sm" variant="secondary" onClick={() => act('share', { step: ['D4d', 1], run: () => navigate('/library/share') })}>
                      Share a Boost or Playbook file
                    </Button>
                  </span>
                </div>
                {itemResults.length === 0 ? (
                  noResults
                ) : (
                  <div className={styles.itemGrid}>
                    {itemResults.map((i) => (
                      <ItemCard key={i.id} item={i} onOpen={() => navigate(`/library/item/${i.id}`)} />
                    ))}
                  </div>
                )}
              </>
            ) : filtering || showAll ? (
              <>
                <div className={styles.rowHead}>
                  <h2 className={styles.rowTitle}>
                    {showAll && !filtering ? ROWS.find((r) => r.id === showAll)?.title : 'Results'}
                  </h2>
                  <button type="button" className={`t-label ${styles.link}`} onClick={clear}>
                    {filtering ? 'Clear filters' : 'Back'}
                  </button>
                </div>
                {(() => {
                  const list = filtering ? gameResults : games.filter((g) => g.rows.includes(showAll!))
                  return list.length === 0 ? (
                    noResults
                  ) : (
                    <div className={styles.grid}>
                      {list.map((g) => (
                        <GameCard key={g.id} game={g} fluid onOpen={() => navigate(`/game/${g.id}`)} />
                      ))}
                    </div>
                  )
                })()}
              </>
            ) : (
              ROWS.map((row) => (
                <div key={row.id} className={styles.row}>
                  <div className={styles.rowHead}>
                    <h2 className={styles.rowTitle}>{row.title}</h2>
                    <button type="button" className={`t-label ${styles.link}`} onClick={() => setShowAll(row.id)}>
                      {row.id === 'trending' ? 'View all' : 'Explore'} →
                    </button>
                  </div>
                  <div className={styles.strip}>
                    {games
                      .filter((g) => g.rows.includes(row.id))
                      .map((g) => (
                        <GameCard key={g.id} game={g} onOpen={() => navigate(`/game/${g.id}`)} />
                      ))}
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      </div>
    </AppShell>
  )
}
