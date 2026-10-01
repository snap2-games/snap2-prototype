import { TestInPlace } from '../../components/ui/TestAid'
import { AppShell } from '../../components/shell/AppShell'
import { Chip } from '../../components/ui/Tag'
import { personas, usePersona } from '../../state/persona'
import { ComponentSections } from './ComponentSections'
import { TokenSections } from './TokenSections'
import styles from './DesignSystemPage.module.css'

const toc = [
  ['colors', 'Colour'],
  ['type', 'Type'],
  ['shape', 'Shape'],
  ['spacing', 'Spacing'],
  ['background', 'Background'],
  ['buttons', 'Buttons'],
  ['modals', 'Modals'],
  ['banners', 'Banners'],
  ['toast', 'Toast'],
  ['inputs', 'Inputs'],
  ['tags', 'Tags'],
  ['test-aids', 'Test aids'],
  ['cards', 'Cards'],
  ['g1', 'Browse'],
  ['chat', 'Chat'],
  ['checklist', 'Checklist'],
  ['rating', 'Rating'],
  ['credits', 'Credits'],
  ['shell', 'Sidebars'],
]

/** Living gallery: every token and every component in every state. */
export function DesignSystemPage() {
  const { persona, setPersona } = usePersona()

  return (
    <AppShell breadcrumb={[{ label: 'Prototype' }, { label: 'Design system' }]} activeNav="library">
      {/* The gallery shows test aids and toasts in place, as specimens. */}
      <TestInPlace>
      <div className={styles.page}>
        <header className={styles.header}>
          <h1 className="t-page-title">Design system</h1>
          <p className="t-body-lg t-body-color">
            Tokens and components for the SNAP 2.0 prototype.
          </p>
          <div className={styles.personaRow} role="group" aria-label="Preview persona">
            <span className="t-label">Sidebar persona</span>
            {personas.map((p) => (
              <Chip key={p.id} active={persona === p.id} onClick={() => setPersona(p.id)}>
                {p.label}
              </Chip>
            ))}
          </div>
          <nav className={styles.toc} aria-label="Sections">
            {toc.map(([id, label]) => (
              <a key={id} className="t-label" href={`#${id}`} onClick={(e) => {
                e.preventDefault()
                document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
              }}>
                {label}
              </a>
            ))}
          </nav>
        </header>
        <TokenSections />
        <ComponentSections />
      </div>
      </TestInPlace>
    </AppShell>
  )
}
