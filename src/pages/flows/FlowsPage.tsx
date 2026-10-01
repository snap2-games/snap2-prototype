import { TestButton, TestInPlace } from '../../components/ui/TestAid'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '../../components/shell/AppShell'
import { Button } from '../../components/ui/Button'
import { Tag } from '../../components/ui/Tag'
import { flows, type FlowStatus } from '../../flows/registry'
import { useGate } from '../../state/pendingAction'
import { usePersona } from '../../state/persona'
import styles from './FlowsPage.module.css'

const statusTag: Record<FlowStatus, 'neutral' | 'creator' | 'approved'> = {
  'Not started': 'neutral',
  Built: 'creator',
  Approved: 'approved',
}

/** Flow launcher: every flow from docs/flows.md with its build status. */
export function FlowsPage() {
  const navigate = useNavigate()
  const { setPersona } = usePersona()
  const { clearPending } = useGate()
  const groups = [...new Set(flows.map((f) => f.group))]
  const built = flows.filter((f) => f.status !== 'Not started').length

  return (
    <AppShell breadcrumb={[{ label: 'Prototype' }, { label: 'Flows' }]}>
      {/* The launcher is itself a test tool: its scenario buttons stay in place. */}
      <TestInPlace>
      <div className={styles.page}>
        <header className={styles.header}>
          <h1 className="t-page-title">Flows</h1>
          <p className="t-body-lg t-body-color">
            Every flow in docs/flows.md. {built} of {flows.length} built. Use the Prototype toolbar to switch persona
            before starting a flow.
          </p>
        </header>

        {groups.map((group) => (
          <section key={group} className={styles.group}>
            <h2 className="t-section">{group}</h2>
            <ul className={styles.list}>
              {flows
                .filter((f) => f.group === group)
                .map((f) => (
                  <li key={f.id} className={styles.row}>
                    <span className={`t-label ${styles.id}`}>{f.id}</span>
                    <span className={styles.title}>
                      {f.title}
                      {f.subflow && <Tag>Subflow</Tag>}
                      {f.branches?.map((b) => (
                        <TestButton
                          key={b.label}
                          onClick={() => {
                            clearPending()
                            const as = b.persona ?? f.persona
                            if (as) setPersona(as)
                            navigate(b.start)
                          }}
                          aria-label={`Start ${f.id}, ${b.label}`}
                        >
                          {b.label}
                        </TestButton>
                      ))}
                    </span>
                    <Tag variant={statusTag[f.status]}>{f.status}</Tag>
                    <Button
                      size="sm"
                      disabled={!f.start}
                      onClick={() => {
                        if (!f.start) return
                        clearPending() // start clean: no saved action from an earlier run
                        if (f.persona) setPersona(f.persona)
                        navigate(f.start)
                      }}
                      aria-label={`Start ${f.id}`}
                    >
                      Start
                    </Button>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
      </TestInPlace>
    </AppShell>
  )
}
