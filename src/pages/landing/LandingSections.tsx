import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Annotation } from '../../components/ui/Annotation'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { games, gameById } from '../../mock/games'
import { users, userById } from '../../mock/users'
import playIcon from '../../assets/icons/play.svg'
import usersIcon from '../../assets/icons/users-small.svg'
import sarah from '../../assets/images/collage-sarah.jpg'
import rowan from '../../assets/images/collage-rowan.jpg'
import abdul from '../../assets/images/collage-abdul.jpg'
import computer from '../../assets/images/landing-computer.webp'
import styles from './LandingSections.module.css'
import { Logo } from '../../components/ui/Logo'

/* Landing page sections below the hero (Home 1:3100). Copy is from Figma: flows.md has none. */

/* ---------- Ranked and rising right now + Top 10 ---------- */
export function RankedSection() {
  const navigate = useNavigate()
  const rowRef = useRef<HTMLDivElement>(null)
  const ranked = games.filter((g) => g.poster)
  const scroll = (dir: 1 | -1) => rowRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' })

  return (
    <section className={styles.dark}>
      <p className={`t-label ${styles.eyebrowDark}`}>[ Ranked and rising right now ]</p>
      <div className={styles.posterRow} ref={rowRef}>
        {ranked.map((g) => (
          <button key={g.id} type="button" className={styles.poster} onClick={() => navigate(`/game/${g.id}`)}>
            <span className={styles.posterFrame}>
              <img src={g.poster} alt="" />
            </span>
            <span className={styles.posterTitle}>{g.title}</span>
            <span className={styles.posterMeta}>
              @{userById(g.creatorId).handle} • {g.model}
            </span>
          </button>
        ))}
      </div>
      <div className={styles.topRow}>
        <h2 className={styles.topTitle}>Top 10 Games This Week</h2>
        <div className={styles.arrows}>
          <button type="button" className={styles.arrow} aria-label="Previous" onClick={() => scroll(-1)}>
            ←
          </button>
          <button type="button" className={styles.arrow} aria-label="Next" onClick={() => scroll(1)}>
            →
          </button>
        </div>
      </div>
    </section>
  )
}

/* ---------- One Shared Studio (community collage) ---------- */
type Tile =
  | { kind: 'game'; gameId: string; badge?: string; stats: { icon: 'play' | 'users' | 'remix'; value: string }[]; area: string; flip?: boolean }
  | { kind: 'creator'; name: string; photo: string; games: number; since: number; area: string; flip?: boolean }

const tiles: Tile[] = [
  { kind: 'game', gameId: 'starlight', badge: 'Most played', stats: [{ icon: 'play', value: '18.2k' }, { icon: 'users', value: '64' }], area: 'a' },
  { kind: 'creator', name: 'Sarah Tim', photo: sarah, games: 12, since: 2024, area: 'b' },
  { kind: 'game', gameId: 'ember-oak', badge: 'Most collaborators', stats: [{ icon: 'users', value: '31' }], area: 'c' },
  { kind: 'game', gameId: 'wildcode', stats: [{ icon: 'play', value: '9.8k' }], area: 'd', flip: true },
  { kind: 'game', gameId: 'glass-horizon', stats: [{ icon: 'remix', value: '58' }], area: 'e' },
  { kind: 'creator', name: 'Rowan Ash', photo: rowan, games: 14, since: 2026, area: 'f', flip: true },
  { kind: 'creator', name: 'Abdul Qadir', photo: abdul, games: 12, since: 2024, area: 'g', flip: true },
]

export function StudioSection() {
  const navigate = useNavigate()
  return (
    <section className={styles.studio}>
      <div className={styles.collage}>
        {tiles.map((t) =>
          t.kind === 'game' ? (
            <button
              key={t.gameId}
              type="button"
              className={`${styles.tile} ${t.flip ? styles.flip : ''}`}
              style={{ gridArea: t.area }}
              onClick={() => navigate(`/game/${t.gameId}`)}
            >
              <span className={styles.tileImg}>
                {t.badge && <span className={styles.badge}>{t.badge}</span>}
                <img src={gameById(t.gameId)?.thumbnail} alt="" />
              </span>
              <span className={styles.tileText}>
                <span className={styles.tileTitle}>{gameById(t.gameId)?.title}</span>
                <span className={styles.tileHandle}>@{userById(gameById(t.gameId)?.creatorId ?? '').handle}</span>
                <span className={styles.stats}>
                  {t.stats.map((s) => (
                    <span key={s.icon} className={styles.stat}>
                      {s.icon === 'play' && <img src={playIcon} alt="" />}
                      {s.icon === 'users' && <img src={usersIcon} alt="" />}
                      {s.icon === 'remix' && <span aria-hidden>⎇</span>}
                      {s.value}
                    </span>
                  ))}
                </span>
              </span>
            </button>
          ) : (
            <div key={t.name} className={`${styles.tile} ${t.flip ? styles.flip : ''}`} style={{ gridArea: t.area }}>
              <span className={`${styles.tileImg} ${styles.photo}`}>
                <span className={styles.badge}>★ {t.games} games</span>
                <img src={t.photo} alt="" />
              </span>
              <span className={styles.tileText}>
                <span className={styles.tileTitle}>{t.name}</span>
                <span className={styles.tileHandle}>
                  Creator on SNAP
                  <br />
                  since {t.since}
                </span>
              </span>
            </div>
          ),
        )}
        <div className={styles.studioCenter}>
          <h2 className={styles.studioTitle}>One Shared Studio for Your Ideas</h2>
          <Button onClick={() => navigate('/community')}>Join Our Community</Button>
        </div>
      </div>
    </section>
  )
}

/* ---------- Fresh off the prompt: Pixel Crawl II ---------- */
export function FeatureSection() {
  const navigate = useNavigate()
  const game = gameById('pixel-crawl')!
  return (
    <section className={styles.feature}>
      <p className={styles.watermark} aria-hidden>
        {game.title}
      </p>
      <p className={`t-label ${styles.featureEyebrow}`}>[ Fresh off the prompt ]</p>
      <div className={styles.featureBody}>
        <button type="button" className={styles.featureImg} onClick={() => navigate(`/game/${game.id}`)}>
          <img src={game.thumbnail} alt={game.title} />
        </button>
        <div className={styles.caption}>
          <p className={`t-label ${styles.promptNo}`}>[ Prompt #4012 ]</p>
          <p className={styles.quote}>“{game.prompts[0].text.replace(/^Build me a/, 'Build a')}...”</p>
          <p className={styles.by}>
            <Avatar src={users.sebastian.avatar} name="Sebastian" size="sm" />
            By @sebastian • Active Arena Slot
          </p>
        </div>
      </div>
      <div className={styles.featureActions}>
        <Button onClick={() => navigate(`/game/${game.id}`)}>Play Pixel Crawl</Button>
        <span className={styles.plays}>
          <img src={playIcon} alt="" /> {game.plays.toLowerCase()}
        </span>
      </div>
    </section>
  )
}

/* ---------- Ready to bring your game to life? ---------- */
export function CtaSection() {
  const navigate = useNavigate()
  const [idea, setIdea] = useState('')
  const build = () => navigate('/chat', { state: { idea: idea.trim() || undefined } })
  return (
    <section className={styles.cta}>
      <div className={styles.glow} aria-hidden />
      <h2 className={styles.ctaTitle}>Ready to bring your game to life?</h2>
      <div className={styles.ctaArtRow}>
        <span className="t-body-lg">Snap your fingers.</span>
        <img className={styles.computer} src={computer} alt="" />
        <span className="t-body-lg">Build a game.</span>
      </div>
      <form
        className={styles.ctaForm}
        onSubmit={(e) => {
          e.preventDefault()
          build()
        }}
      >
        <Annotation flow="G2" step={1} />
        <label htmlFor="cta-idea" className="visually-hidden">
          Describe your game idea
        </label>
        <textarea
          id="cta-idea"
          className={styles.ctaInput}
          rows={2}
          placeholder="A 3D brutalist brick-breaker with heavy gravity and custom scoring..."
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
        />
        <Button type="submit">Build It</Button>
      </form>
    </section>
  )
}

/* ---------- Footer (no Bot Arena, rule 14) ---------- */
export function Footer() {
  const navigate = useNavigate()
  const cols: { title: string; links: { label: string; to?: string }[] }[] = [
    { title: 'Explore', links: [{ label: 'Trending games', to: '/library' }, { label: 'Latest prompts', to: '/library' }] },
    { title: 'Protocol', links: [{ label: 'Documentation' }, { label: 'Model integration' }, { label: 'Arena guidelines' }] },
    { title: 'Legal', links: [{ label: 'Terms of service' }, { label: 'Privacy policy' }, { label: 'Compliance log' }] },
  ]
  return (
    <footer className={styles.footer}>
      <div className={styles.footerTop}>
        <div className={styles.footerBrand}>
          <p className={styles.slogan}>Prompts public. Code open. Play infinite.</p>
          <span className={styles.footerLogo}>
            <Logo tone="light" size="lg" />
          </span>
        </div>
        <div className={styles.footerCols}>
          {cols.map((c) => (
            <div key={c.title} className={styles.footerCol}>
              <p className={styles.footerHead}>{c.title}</p>
              {c.links.map((l) => (
                <button
                  key={l.label}
                  type="button"
                  className={styles.footerLink}
                  onClick={() => l.to && navigate(l.to)}
                  disabled={!l.to}
                >
                  {l.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className={styles.footerBottom}>
        <span>SNAP 2.0 • All prompts publicly licensed by creators under MIT-prompt license</span>
        <span>Est. 2026 // Prompt it • Play it • Prove it</span>
      </div>
    </footer>
  )
}
