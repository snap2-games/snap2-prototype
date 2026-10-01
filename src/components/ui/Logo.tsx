import logo from '../../assets/brand/logo.png'
import logoLight from '../../assets/brand/logo-light.png'
import icon from '../../assets/brand/logo-icon.png'
import iconLight from '../../assets/brand/logo-icon-light.png'
import styles from './Logo.module.css'

type LogoProps = {
  /** full: hand and "snap" wordmark; icon: the hand alone. */
  variant?: 'full' | 'icon'
  /** light: cream on dark photos (landing nav and footer). */
  tone?: 'dark' | 'light'
  size?: 'md' | 'lg'
  className?: string
}

/** The SNAP logo (brand files from the PM). Replaces the orange dot and "SNAP" text placeholder. */
export function Logo({ variant = 'full', tone = 'dark', size = 'md', className = '' }: LogoProps) {
  const src = variant === 'full' ? (tone === 'light' ? logoLight : logo) : tone === 'light' ? iconLight : icon
  return <img src={src} alt="SNAP" className={`${styles.logo} ${styles[`${variant}_${size}`]} ${className}`} />
}
