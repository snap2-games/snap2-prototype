import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Annotation } from '../../components/ui/Annotation'
import { Button } from '../../components/ui/Button'
import { cricketPrompt } from '../../mock/chat'
import { usePersona } from '../../state/persona'
import { CtaSection, FeatureSection, Footer, RankedSection, StudioSection } from './LandingSections'
import keyboard from '../../assets/images/landing-keyboard.webp'
import styles from './LandingPage.module.css'
import { Logo } from '../../components/ui/Logo'

/**
 * Landing page (Home 1:3100). G1 starts here (browse and play); G2 starts in the hero
 * (type an idea and hit Build). Copy is from Figma: flows.md has none for this page.
 */
export function LandingPage() {
  const navigate = useNavigate()
  const { persona } = usePersona()
  const [idea, setIdea] = useState(cricketPrompt)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const build = () => {
    if (!idea.trim()) return
    navigate('/chat', { state: { idea: idea.trim() } })
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.photo} aria-hidden />
        <div className={styles.gradient} aria-hidden />

        <nav className={styles.nav} aria-label="Main">
          <span className={styles.logo}>
            <Logo size="lg" />
          </span>
          <div className={styles.links}>
            <button type="button" onClick={() => navigate('/library')}>
              Explore
            </button>
            <button type="button" onClick={() => navigate('/community')}>
              Community
            </button>
            <button type="button" onClick={() => navigate('/upgrade')}>
              Pricing
            </button>
          </div>
          <div className={styles.navActions}>
            {persona === 'guest' && (
              <Button variant="secondary" onClick={() => navigate('/sign-up')}>
                Sign up
              </Button>
            )}
            <Button onClick={() => inputRef.current?.focus()}>+ Create game</Button>
          </div>
        </nav>

        <div className={styles.center}>
          <div className={styles.headline}>
            <h1 className={`t-display ${styles.title}`}>Prompt it. Play it. Prove it.</h1>
            <p className={`t-body-lg ${styles.sub}`}>
              A prompt-first platform where games are generated, verified, and played instantly in the browser.
            </p>
          </div>

          <form
            className={styles.prompt}
            onSubmit={(e) => {
              e.preventDefault()
              build()
            }}
          >
            <Annotation flow="G2" step={1} />
            <div className={styles.box}>
              <label htmlFor="idea" className="visually-hidden">
                Describe your game idea
              </label>
              <textarea
                id="idea"
                ref={inputRef}
                className={styles.input}
                rows={4}
                value={idea}
                placeholder="Describe the game you want to make..."
                onChange={(e) => setIdea(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    build()
                  }
                }}
              />
              <Button type="submit" disabled={!idea.trim()}>
                Build it
              </Button>
            </div>
          </form>
        </div>

        <img className={styles.keyboard} src={keyboard} alt="" />
      </section>
      <div className={styles.g1Note}>
        <Annotation flow="G1" step="2, landing page" />
      </div>
      <RankedSection />
      <StudioSection />
      <FeatureSection />
      <CtaSection />
      <Footer />
    </div>
  )
}
