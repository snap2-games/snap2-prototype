import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { usePersona } from '../../state/persona'
import { deleteDraft, ensureDraft, loadDraft } from '../../flows/c1/draft'
import { createVariation, underLimit, variationCount, variationsOf } from '../../flows/c4/fork'
import { NameVariationModal, VariationLimitModal } from '../../flows/c4/ForkModals'
import type { UpgradeState } from '../../flows/m1/plans'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { users } from '../../mock/users'
import { useMe } from '../../state/me'
import { Avatar } from '../ui/Avatar'
import { CreditMeter } from '../ui/CreditMeter'
import { Icon } from '../ui/Icon'
import { Tag } from '../ui/Tag'
import { useNavigate } from 'react-router-dom'
import styles from './Sidebar.module.css'
import { Logo } from '../ui/Logo'

// 'library' is Discover (browse games, Boosts and Playbooks); 'myLibrary' is the user's saved games and items.
export const NAV_ROUTES = { search: '/library?focus=search', community: '/community', library: '/library', myLibrary: '/my-library', myBots: '/bots', settings: '/settings' } as const

export type NavId = 'search' | 'community' | 'library' | 'myLibrary' | 'myBots' | 'settings'

const mockProjects = [
  { id: 'century', emoji: '🃏', name: 'Century' },
  { id: 'test-matches', emoji: '🃏', name: 'Test Matches' },
  { id: 'space-race', emoji: '🏎️', name: 'Space Race' },
]

type Props = {
  collapsed: boolean
  onToggle: () => void
  activeNav?: NavId
  activeProject?: string
  /** Gallery only: show a tier and balance without switching persona. */
  preview?: { tier: 'starter' | 'creator'; credits: number; allowance: number }
  className?: string
}

/** Signed-in sidebar (19:568): expanded for dashboards, collapsed rail for project pages. */
export function SidebarSignedIn({ collapsed, onToggle, activeNav, activeProject, preview, className = '' }: Props) {
  const navigate = useNavigate()
  const live = usePersona()
  const persona = preview?.tier ?? live.persona
  const credits = preview?.credits ?? live.credits
  const allowance = preview?.allowance ?? live.allowance
  // A new account from A1 shows its own name and no projects yet; otherwise the standard mock user.
  const fresh = !preview && live.profile
  // A2 edits (name, picture) show here too; the gallery preview keeps the mock user.
  const me = useMe()
  const user = preview ? users.nazar : me
  // A variation (C4) shows its project's picture.
  // Variations aren't listed: a project with variations opens the projects overview instead.
  const made = preview ? [] : live.projects.filter((p) => !p.parentId).map((p) => ({ id: p.id, emoji: '🎮', name: p.name }))
  const mocks = fresh ? [] : mockProjects.filter((m) => preview || !live.deleted.includes(m.id))
  // Creator: every project (mocks first; a session project with a mock's id, e.g. Century after C3, stays in
  // its place). Starter: only the one project the account has (the Starter limit): the one made in this
  // session if there is one, otherwise the mock user's Century. Display only: mocks never count toward the limit.
  const all = [...mocks, ...made.filter((m) => !mocks.some((p) => p.id === m.id))]
  const projects =
    persona === 'creator'
      ? all
      : [...made.map((m) => mocks.find((x) => x.id === m.id) ?? m), ...mocks.filter((x) => !made.some((m) => m.id === x.id))].slice(0, 1)
  const tierLabel = persona === 'creator' ? 'Creator' : 'Starter'
  // A project with variations opens the projects overview; otherwise its chat. Mock projects get a draft on first open.
  const openProject = (id: string, name: string) => {
    if (preview) return
    if (live.projects.some((p) => p.parentId === id)) return navigate(`/projects/${id}`)
    ensureDraft(id, name)
    navigate(`/project/${id}`)
  }

  /* ---------- Project ⋯ menu: Delete, Create variation (same rules as the projects overview) ---------- */
  const location = useLocation()
  const [menuFor, setMenuFor] = useState<string | null>(null)
  const [forkFrom, setForkFrom] = useState<{ id: string; name: string } | null>(null)
  const [limitFor, setLimitFor] = useState<{ id: string; name: string } | null>(null)
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!menuFor) return
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuFor(null)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuFor(null)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuFor])

  const nameOf = (p: { id: string; name: string }) => loadDraft(p.id)?.name ?? live.projects.find((x) => x.id === p.id)?.name ?? p.name

  // C4 from the sidebar: variation limit, then the name-your-variation modal (or M3's limit, then M1).
  const startVariation = (p: { id: string; name: string }) => {
    setMenuFor(null)
    const named = { id: p.id, name: ensureDraft(p.id, p.name).name }
    if (underLimit(persona, live.projects, p.id)) setForkFrom(named)
    else setLimitFor(named)
  }
  const createFrom = (variationName: string) => {
    if (!forkFrom) return
    const from = ensureDraft(forkFrom.id, forkFrom.name)
    // The project itself joins the session list, so the overview and the limit see it.
    if (!live.projects.some((x) => x.id === forkFrom.id)) live.addProject({ id: forkFrom.id, name: from.name, version: from.version })
    const made = createVariation({ name: variationName, from, fromVersion: from.version, root: { id: forkFrom.id, name: from.name } })
    live.addProject({ id: made.id, name: variationName, version: 1, parentId: forkFrom.id })
    setForkFrom(null)
    navigate(`/project/${made.id}`)
  }
  const confirmDelete = () => {
    if (!deleting) return
    for (const id of [deleting.id, ...variationsOf(live.projects, deleting.id).map((v) => v.id)]) {
      live.removeProject(id)
      deleteDraft(id)
    }
    const here = location.pathname
    setDeleting(null)
    // Deleted the project on screen: go to the dashboard.
    if (here.includes(deleting.id)) navigate('/dashboard')
  }
  const deletingForks = deleting ? variationsOf(live.projects, deleting.id).length : 0

  const nav: { id: NavId; label: string; icon: 'search' | 'users' | 'library' | 'bookmark' | 'skill'; isNew?: boolean }[] = [
    { id: 'search', label: 'Search', icon: 'search' },
    { id: 'community', label: 'Community', icon: 'users', isNew: true },
    { id: 'library', label: 'Discover', icon: 'library' },
    { id: 'myLibrary', label: 'My Library', icon: 'bookmark' },
    // Building bots is Creator-only, so Starters don't see the entry.
    ...(persona === 'creator' ? [{ id: 'myBots' as NavId, label: 'My Bots', icon: 'skill' as const }] : []),
  ]

  if (collapsed) {
    return (
      <nav className={`${styles.sidebar} ${styles.rail} ${className}`} aria-label="Main">
        <div className={styles.top}>
          <div className={styles.brandRow}>
            <Logo variant="icon" />
            <button type="button" className={styles.iconOnly} onClick={onToggle} aria-label="Expand sidebar">
              <Icon name="sidebarCollapse" size="--icon-xl" />
            </button>
          </div>
          <hr className={styles.divider} />
          <div className={styles.group}>
            {nav.map((n) => (
              <button
                key={n.id}
                type="button"
                className={styles.item}
                aria-label={n.label}
                aria-current={activeNav === n.id ? 'page' : undefined}
                onClick={() => navigate(NAV_ROUTES[n.id])}
              >
                <Icon name={n.icon} />
              </button>
            ))}
          </div>
          <hr className={styles.divider} />
          <div className={styles.group}>
            <button type="button" className={styles.item} aria-label="New project" onClick={() => navigate('/project/new')}>
              <span className={styles.emoji}>+</span>
            </button>
            {projects.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`${styles.item} ${activeProject === p.id ? styles.selected : ''}`}
                aria-label={p.name}
                onClick={() => openProject(p.id, p.name)}
              >
                <span className={styles.emoji}>{p.emoji}</span>
              </button>
            ))}
          </div>
        </div>
        <div className={styles.bottom}>
          {/* A2 step 1: Settings opens from the avatar. */}
          <button type="button" className={styles.avatarButton} aria-label="Settings" onClick={() => !preview && navigate('/settings')}>
            <Avatar src={user.avatar} name={user.name} size="md" />
          </button>
        </div>
      </nav>
    )
  }

  return (
    <nav className={`${styles.sidebar} ${styles.expanded} ${className}`} aria-label="Main">
      <div className={styles.top}>
        <div className={styles.brandRow}>
          <span className={styles.wordmark}>
            <Logo />
          </span>
          <button type="button" className={styles.iconOnly} onClick={onToggle} aria-label="Collapse sidebar">
            <Icon name="sidebarCollapse" size="--icon-xl" />
          </button>
        </div>

        <div className={styles.group}>
          {nav.map((n) => (
            <button
              key={n.id}
              type="button"
              className={styles.item}
              aria-current={activeNav === n.id ? 'page' : undefined}
              onClick={() => navigate(NAV_ROUTES[n.id])}
            >
              <Icon name={n.icon} />
              <span className={styles.itemLabel}>{n.label}</span>
              {n.isNew && <Tag variant="new">New</Tag>}
            </button>
          ))}
        </div>

        <CreditMeter credits={credits} allowance={allowance} />

        <div className={styles.group}>
          <p className={`t-label ${styles.sectionLabel}`}>Projects</p>
          <button type="button" className={`${styles.item} ${styles.plain}`} onClick={() => navigate('/project/new')}>
            <span className={styles.emoji}>+</span>
            New Project
          </button>
          {projects.map((p) => (
            <div key={p.id} className={`${styles.projectRow} ${menuFor === p.id ? styles.menuOpen : ''}`}>
              <button
                type="button"
                className={`${styles.item} ${styles.plain} ${activeProject === p.id ? styles.selected : ''}`}
                onClick={() => openProject(p.id, p.name)}
              >
                <span className={styles.emoji}>{p.emoji}</span>
                {p.name}
              </button>
              {!preview && (
                <div className={styles.rowMenu} ref={menuFor === p.id ? menuRef : undefined}>
                  <button
                    type="button"
                    className={styles.more}
                    aria-label={`More actions for ${p.name}`}
                    aria-expanded={menuFor === p.id}
                    onClick={() => setMenuFor(menuFor === p.id ? null : p.id)}
                  >
                    ⋯
                  </button>
                  {menuFor === p.id && (
                    <div className={styles.menu} role="menu">
                      <button type="button" role="menuitem" onClick={() => startVariation(p)}>
                        Create variation
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className={styles.danger}
                        onClick={() => {
                          setMenuFor(null)
                          setDeleting({ id: p.id, name: nameOf(p) })
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className={styles.bottom}>
        {persona === 'starter' && (
          <button
            type="button"
            className={`${styles.upgrade} pressable`}
            onClick={() => !preview && navigate('/upgrade')}
          >
            <span className={styles.upgradeHead}>
              Upgrade to Creator
              <Icon name="zap" size="--icon-sm" />
            </span>
            <span className="t-small">Unlock advanced features &amp; matches</span>
          </button>
        )}
        {/* A2 step 1: Settings opens from the avatar. */}
        <button
          type="button"
          className={`${styles.user} ${styles.item} ${styles.plain}`}
          aria-label={`${user.name}, ${tierLabel}. Settings`}
          aria-current={activeNav === 'settings' ? 'page' : undefined}
          onClick={() => !preview && navigate('/settings')}
        >
          <Avatar src={user.avatar} name={user.name} size="sm" />
          <div>
            <p className={styles.userName}>{user.name}</p>
            <p className="t-small t-body-color">{tierLabel}</p>
          </div>
        </button>
      </div>
      <NameVariationModal open={forkFrom !== null} project={forkFrom?.name ?? ''} onClose={() => setForkFrom(null)} onCreate={createFrom} />
      <VariationLimitModal
        open={limitFor !== null}
        project={limitFor?.name ?? ''}
        count={limitFor ? variationCount(live.projects, limitFor.id) : 0}
        onClose={() => setLimitFor(null)}
        // M1, then back to this project's overview with the naming popup open.
        onUpgrade={() => {
          const target = limitFor!
          setLimitFor(null)
          navigate('/upgrade', {
            state: { returnTo: `/projects/${target.id}`, resume: { kind: 'variation', from: target.id } } satisfies UpgradeState,
          })
        }}
        onManage={() => {
          const target = limitFor!
          setLimitFor(null)
          navigate(`/projects/${target.id}`)
        }}
      />
      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={`Delete ${deleting?.name ?? ''}?`}
        body={
          deletingForks > 0
            ? `Its ${deletingForks} ${deletingForks === 1 ? 'variation is' : 'variations are'} deleted too. This can't be undone.`
            : "This can't be undone."
        }
      >
        <Button fullWidth onClick={confirmDelete}>
          Delete
        </Button>
        <Button variant="text" fullWidth onClick={() => setDeleting(null)}>
          Cancel
        </Button>
      </Modal>
    </nav>
  )
}
