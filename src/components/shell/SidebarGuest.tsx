import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { useGate } from '../../state/pendingAction'
import { NAV_ROUTES, type NavId } from './SidebarSignedIn'
import { useNavigate } from 'react-router-dom'
import styles from './Sidebar.module.css'
import { Logo } from '../ui/Logo'


type Props = {
  activeNav?: NavId
  onLogIn?: () => void
  onNewProject?: () => void
  className?: string
}

/** Guest sidebar (43:2370): always expanded, LOG IN pinned to the bottom. */
export function SidebarGuest({ activeNav, onLogIn, onNewProject, className = '' }: Props) {
  const navigate = useNavigate()
  const { act } = useGate()
  const nav: { id: NavId; label: string; icon: 'search' | 'users' | 'library' | 'bookmark' }[] = [
    { id: 'search', label: 'Search', icon: 'search' },
    { id: 'community', label: 'Community', icon: 'users' },
    { id: 'library', label: 'Discover', icon: 'library' },
    { id: 'myLibrary', label: 'My Library', icon: 'bookmark' },
  ]
  // My Library is the user's own: guests get the sign-up gate, then land on it (PM ruling).
  const open = (id: NavId) =>
    id === 'myLibrary'
      ? act('my library', { run: () => navigate(NAV_ROUTES.myLibrary), returnTo: NAV_ROUTES.myLibrary })
      : navigate(NAV_ROUTES[id])

  return (
    <nav className={`${styles.sidebar} ${styles.expanded} ${className}`} aria-label="Main">
      <div className={styles.top}>
        <div className={styles.brandRow}>
          <span className={styles.wordmark}>
            <Logo />
          </span>
        </div>

        <div className={styles.group}>
          {nav.map((n) => (
            <button
              key={n.id}
              type="button"
              className={styles.item}
              aria-current={activeNav === n.id ? 'page' : undefined}
              onClick={() => open(n.id)}
            >
              <Icon name={n.icon} />
              <span className={styles.itemLabel}>{n.label}</span>
            </button>
          ))}
        </div>

        <div className={styles.group}>
          <p className={`t-label ${styles.sectionLabel}`}>Projects</p>
          <button type="button" className={`${styles.item} ${styles.plain}`} onClick={onNewProject ?? (() => navigate('/chat'))}>
            <span className={styles.emoji}>+</span>
            New Project
          </button>
        </div>
      </div>

      <div className={styles.bottom}>
        <Button fullWidth onClick={onLogIn}>
          Log in
        </Button>
      </div>
    </nav>
  )
}
