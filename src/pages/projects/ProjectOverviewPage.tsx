import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Button } from '../../components/ui/Button'
import { TestNote } from '../../components/ui/TestAid'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/Toast'
import { deleteDraft, loadDraft } from '../../flows/c1/draft'
import { SEED } from '../../flows/c3/iterate'
import { NameVariationModal, VariationLimitModal } from '../../flows/c4/ForkModals'
import { VARIATION_LIMIT, createVariation, underLimit, variationsOf } from '../../flows/c4/fork'
import { gameById } from '../../mock/games'
import { userById } from '../../mock/users'
import { reviewLabel, usePersona } from '../../state/persona'
import type { UpgradeState } from '../../flows/m1/plans'
import cricketTable from '../../assets/images/preview-cricket-table.png'
import styles from './ProjectOverviewPage.module.css'

type Row = { id: string; name: string; at?: number; main?: boolean }

/**
 * Projects overview: a project and all its variations (R1 is "still to design" in flows.md,
 * so this screen is new). Opened from the sidebar for a project with variations, and from
 * M3's "Manage projects". Each row: name, last edited, and a menu with Create variation and Delete.
 */
export function ProjectOverviewPage({ projectId, scenario }: { projectId?: string; scenario?: string } = {}) {
  const params = useParams()
  const id = projectId ?? params.id ?? ''
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const { persona, projects, addProject, removeProject } = usePersona()
  const [menuFor, setMenuFor] = useState<string | null>(null)
  const [forkFrom, setForkFrom] = useState<Row | null>(null)
  /** The row whose Create variation hit the limit (M3), so it can be picked up after upgrading. */
  const [limitFrom, setLimitFrom] = useState<Row | null>(null)
  const limitOpen = limitFrom !== null
  const [deleting, setDeleting] = useState<Row | null>(null)
  const [originOpen, setOriginOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Close the row menu on outside click or Escape.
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

  // Back from M1 after upgrading at the limit: open the naming popup for the same row.
  useEffect(() => {
    const resume = (location.state as UpgradeState | null)?.resume
    if (resume?.kind !== 'variation') return
    window.history.replaceState({ ...window.history.state, usr: null }, '')
    const d = loadDraft(resume.from)
    if (d) setForkFrom({ id: resume.from, name: d.name })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (persona === 'guest') return <Navigate to="/" replace />

  const own = projects.find((p) => p.id === id)
  const draft = loadDraft(id)
  const name = own?.name ?? draft?.name ?? (id === SEED.id ? SEED.name : null)
  if (!name) return <Navigate to="/dashboard" replace />

  const lastSaved = (rowId: string) => {
    const d = loadDraft(rowId)
    return projects.find((p) => p.id === rowId)?.updatedAt ?? d?.checkpoints?.at(-1)?.at
  }
  const rows: Row[] = [
    { id, name, at: lastSaved(id), main: true },
    ...variationsOf(projects, id).map((v) => ({ id: v.id, name: v.name, at: v.updatedAt })),
  ]
  /** Forks on top of the original (what Delete removes with the main project). */
  const variations = rows.length - 1
  // The original counts as one of the variations (Starter: 3 in total).
  const limit = VARIATION_LIMIT[persona]

  // Remixed from someone else's published game (C6).
  const originId = own?.remixOf ?? draft?.remix?.gameId
  const origin = originId ? gameById(originId) : undefined
  // Card picture: the game itself if it's in the Library, else the game it remixes, else the sample table (rule 21).
  const art = gameById(id)?.thumbnail ?? origin?.thumbnail ?? cricketTable

  const startVariation = (row: Row) => {
    setMenuFor(null)
    if (underLimit(persona, projects, id)) setForkFrom(row)
    else setLimitFrom(row)
  }

  // C4 steps 4 and 5 from this screen: create the variation from the chosen row, then open its chat.
  const createFrom = (variationName: string) => {
    const from = forkFrom && loadDraft(forkFrom.id)
    if (!forkFrom || !from) {
      setForkFrom(null)
      if (forkFrom) navigate(`/project/${forkFrom.id}`)
      return
    }
    const made = createVariation({ name: variationName, from, fromVersion: from.version, root: { id, name } })
    addProject({ id: made.id, name: variationName, version: 1, parentId: id })
    setForkFrom(null)
    navigate(`/project/${made.id}`)
  }

  const confirmDelete = () => {
    if (!deleting) return
    if (deleting.main) {
      for (const r of rows) {
        removeProject(r.id)
        deleteDraft(r.id)
      }
      toast('success', `${deleting.name} deleted.`)
      navigate('/dashboard')
      return
    }
    removeProject(deleting.id)
    deleteDraft(deleting.id)
    toast('success', `${deleting.name} deleted. A slot is free.`)
    setDeleting(null)
  }

  return (
    <AppShell breadcrumb={[{ label: 'My projects', onClick: () => navigate('/dashboard') }, { label: name }]} activeProject={id}>
      <div className={styles.page}>
        <Annotation flow="R1" step="projects overview (not in flows.md or Figma yet)" />
        <header className={styles.header}>
          <h1 className="t-page-title">{name}</h1>
          <p className="t-body-lg t-body-color">
            {rows.length} {limit === Infinity ? '' : `of ${limit} `}
            {rows.length === 1 ? 'variation' : 'variations'}, counting the original
          </p>
        </header>

        {scenario && <TestNote>{scenario}</TestNote>}

        {/* Remixed from someone else's game: a small trigger; the details open in a popup. */}
        {origin && (
          <button type="button" className={styles.originTrigger} onClick={() => setOriginOpen(true)}>
            <span aria-hidden>⎇</span>
            Remixed from <strong>{origin.title}</strong>
          </button>
        )}

        <ul className={styles.grid}>
          {rows.map((r) => (
            <li key={r.id} className={styles.card}>
              <button type="button" className={styles.open} onClick={() => navigate(`/project/${r.id}`)}>
                <span className={styles.art}>
                  <img src={art} alt="" />
                </span>
                <span className={styles.body}>
                  <span className={styles.name}>{r.name}</span>
                  <span className={`t-small ${styles.date}`}>
                    {r.at ? `Edited ${ago(r.at)}` : 'Not edited yet'}
                    {(() => {
                      const rv = projects.find((p) => p.id === r.id)?.review
                      return rv ? ` · ${reviewLabel(rv)}` : ''
                    })()}
                  </span>
                </span>
              </button>
              {/* The original has a star; variations have the fork mark. */}
              <span
                className={`${styles.badge} ${r.main ? styles.star : ''}`}
                role="img"
                aria-label={r.main ? 'Main project' : 'Variation'}
                title={r.main ? 'Main project' : 'Variation'}
              >
                {r.main ? '★' : '⎇'}
              </span>
              <div className={styles.menuWrap} ref={menuFor === r.id ? menuRef : undefined}>
                <button
                  type="button"
                  className={styles.more}
                  aria-label={`More actions for ${r.name}`}
                  aria-expanded={menuFor === r.id}
                  onClick={() => setMenuFor(menuFor === r.id ? null : r.id)}
                >
                  ⋯
                </button>
                {menuFor === r.id && (
                  <div className={styles.menu} role="menu">
                    <button type="button" role="menuitem" onClick={() => startVariation(r)}>
                      Create variation
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className={styles.danger}
                      onClick={() => {
                        setMenuFor(null)
                        setDeleting(r)
                      }}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <NameVariationModal open={forkFrom !== null} project={forkFrom?.name ?? name} onClose={() => setForkFrom(null)} onCreate={createFrom} />
      <VariationLimitModal
        open={limitOpen}
        project={name}
        count={rows.length}
        onClose={() => setLimitFrom(null)}
        onUpgrade={() =>
          navigate('/upgrade', {
            state: { returnTo: location.pathname, resume: { kind: 'variation', from: limitFrom!.id } } satisfies UpgradeState,
          })
        }
        // Already on the projects overview: close and pick one to delete.
        onManage={() => setLimitFrom(null)}
      />
      {origin && (
        <Modal open={originOpen} onClose={() => setOriginOpen(false)} title="Remixed from" body="This project started as a remix of someone else's game.">
          <div className={styles.originCard}>
            <img src={origin.thumbnail} alt="" />
            <dl className={styles.originFacts}>
              <div>
                <dt>Game</dt>
                <dd>{origin.title}</dd>
              </div>
              <div>
                <dt>Creator</dt>
                <dd>@{userById(origin.creatorId).handle}</dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{origin.prompts[0]?.date.split(',')[0] ?? 'Unknown'}</dd>
              </div>
            </dl>
          </div>
          <Button fullWidth onClick={() => navigate(`/game/${origin.id}`)}>
            View original game
          </Button>
        </Modal>
      )}
      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={`Delete ${deleting?.name ?? ''}?`}
        body={
          deleting?.main && variations > 0
            ? `Its ${variations} ${variations === 1 ? 'variation is' : 'variations are'} deleted too. This can't be undone.`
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
    </AppShell>
  )
}

/** "Edited 5 minutes ago". */
function ago(at: number) {
  const mins = Math.round((Date.now() - at) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} ${mins === 1 ? 'minute' : 'minutes'} ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
  const days = Math.round(hours / 24)
  return `${days} ${days === 1 ? 'day' : 'days'} ago`
}
