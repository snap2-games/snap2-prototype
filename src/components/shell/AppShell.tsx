import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePersona } from '../../state/persona'
import { SidebarGuest } from './SidebarGuest'
import { SidebarSignedIn, type NavId } from './SidebarSignedIn'
import { TopBar, type Crumb } from './TopBar'
import styles from './AppShell.module.css'

type AppShellProps = {
  breadcrumb: Crumb[]
  activeCreators?: string
  activeNav?: NavId
  activeProject?: string
  /** Figma: expanded on dashboards, collapsed on project pages. Signed-in only. */
  defaultCollapsed?: boolean
  onLogIn?: () => void
  /** Chat pages: the page fills the window and only the chat stream scrolls (sticky chat header). */
  fill?: boolean
  children: ReactNode
}

/** Page background + persona-based sidebar (rule 9) + top bar. */
export function AppShell({
  breadcrumb,
  activeCreators,
  activeNav,
  activeProject,
  defaultCollapsed = false,
  onLogIn,
  fill = false,
  children,
}: AppShellProps) {
  const { persona } = usePersona()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(defaultCollapsed)

  return (
    <div className={`${styles.shell} ${persona !== 'guest' && collapsed ? styles.railShell : ''}`}>
      <PageBackground />
      {persona === 'guest' ? (
        <SidebarGuest activeNav={activeNav} onLogIn={onLogIn ?? (() => navigate('/log-in'))} />
      ) : (
        <SidebarSignedIn
          collapsed={collapsed}
          onToggle={() => setCollapsed((c) => !c)}
          activeNav={activeNav}
          activeProject={activeProject}
        />
      )}
      <div className={`${styles.main} ${fill ? styles.fill : ''}`}>
        <TopBar breadcrumb={breadcrumb} activeCreators={activeCreators} />
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  )
}

/** Cream base + Figma gradient with grain, rotated as in the frames. */
export function PageBackground() {
  return <div className={styles.background} aria-hidden />
}
