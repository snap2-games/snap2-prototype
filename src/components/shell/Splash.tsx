import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import hand from '../../assets/brand/splash-hand.png'
import symX from '../../assets/brand/splash-x.png'
import symTriangle from '../../assets/brand/splash-triangle.png'
import symB from '../../assets/brand/splash-b.png'
import wordmark from '../../assets/brand/logo-wordmark.png'
import styles from './Splash.module.css'

const SEEN = 'snap-proto-splash'
/** Cover on screen before it fades (ms); the snap lands at about 1s. */
const HOLD_MS = 2500
const FADE_MS = 450

/**
 * Load cover (PM direction, brand cover artwork): shown once per session when the app opens on the landing page,
 * or any time with `#/?splash=1` (`#/?splash=hold` stays until clicked). The hand rises, winds up and snaps; the X, triangle and B burst out of the snap
 * (its vibration and sound) and the wordmark appears. Click or press any key to skip. Reduced motion: a still cover.
 */
export function Splash() {
  const location = useLocation()
  const [phase, setPhase] = useState<'on' | 'leaving' | 'off'>(() => {
    const forced = ['1', 'hold'].includes(new URLSearchParams(location.search).get('splash') ?? '')
    let seen = false
    try {
      seen = sessionStorage.getItem(SEEN) === '1'
    } catch {
      /* storage unavailable: show it */
    }
    return forced || (location.pathname === '/' && !seen) ? 'on' : 'off'
  })

  useEffect(() => {
    if (phase !== 'on') return
    try {
      sessionStorage.setItem(SEEN, '1')
    } catch {
      /* storage unavailable */
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // `?splash=hold` keeps the cover up until a click or key (demos, and checking the artwork).
    const hold = new URLSearchParams(window.location.hash.split('?')[1]).get('splash') === 'hold'
    const t = hold ? undefined : window.setTimeout(() => setPhase('leaving'), reduced ? 1400 : HOLD_MS)
    const skip = () => setPhase('leaving')
    window.addEventListener('keydown', skip)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', skip)
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 'leaving') return
    const t = window.setTimeout(() => setPhase('off'), FADE_MS)
    return () => window.clearTimeout(t)
  }, [phase])

  if (phase === 'off') return null
  return (
    <div className={`${styles.cover} ${phase === 'leaving' ? styles.leaving : ''}`} onClick={() => setPhase('leaving')} role="presentation">
      <img className={styles.wordmark} src={wordmark} alt="SNAP" />
      <div className={styles.handRise} aria-hidden>
        <div className={styles.handBox}>
          <img className={styles.hand} src={hand} alt="" />
          <img className={`${styles.sym} ${styles.x}`} src={symX} alt="" />
          <img className={`${styles.sym} ${styles.triangle}`} src={symTriangle} alt="" />
          <img className={`${styles.sym} ${styles.b}`} src={symB} alt="" />
        </div>
      </div>
    </div>
  )
}
