import { Banner } from '../ui/Banner'
import { Icon } from '../ui/Icon'
import { Spinner } from '../ui/Spinner'
import panel from './CanonChecklist.module.css'
import styles from './BuildConsole.module.css'

export type BuildStepState = 'done' | 'active' | 'pending' | 'failed'

export type BuildStep = {
  label: string
  state: BuildStepState
  detail?: string
  /** Inline note under the step: one line per repair, e.g. a passed retry (C1 step 10). */
  note?: string
  /** Error for a repair that didn't work or a blocked check (C1b, C1c). */
  noteTone?: 'success' | 'warning' | 'error'
}

/** Build console message in the chat stream (41:6231). */
export function BuildConsoleMessage({
  title,
  elapsed,
  lines,
  running = true,
  stopped = false,
}: {
  title: string
  elapsed: string
  lines: { text: string; done: boolean }[]
  /** False once the build has finished or stopped: no spinner. */
  running?: boolean
  /** The build stopped (C1b, C1c): error mark instead of a tick. */
  stopped?: boolean
}) {
  return (
    <div className={styles.message}>
      <div className={styles.messageHead}>
        <span className={styles.messageTitle}>
          {running ? (
            <Spinner size="md" tone="success" />
          ) : stopped ? (
            <span className={`${panel.status} ${styles.statusFailed}`} aria-hidden>
              !
            </span>
          ) : (
            <Icon name="checkCircle" size="--icon-sm" />
          )}
          {title}
        </span>
        <span className={`t-small ${styles.mono}`}>{elapsed}</span>
      </div>
      <ul className={styles.lines}>
        {lines.map((l) => (
          <li key={l.text} className={styles.line}>
            {l.done ? <Icon name="checkCircle" size="--icon-sm" /> : running ? <Spinner tone="success" /> : <Icon name="emptyCircle" size="--icon-sm" />}
            <span>{l.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Build Console right panel: same shell as the CANON checklist. */
export function BuildConsolePanel({
  steps,
  title = 'Build Console',
  intro = 'SNAP is reading your prompt, wiring up the mechanics, and testing the game as it goes.',
}: {
  steps: BuildStep[]
  /** "Build Console" in C1; the upload scan (C2) reuses the panel with its own title. */
  title?: string
  intro?: string
}) {
  const done = steps.filter((s) => s.state === 'done').length
  return (
    <aside className={panel.panel} aria-label={title}>
      <header className={panel.header}>
        <h3 className="t-panel-title">{title}</h3>
        <p className={`t-small ${panel.intro}`}>{intro}</p>
      </header>
      <hr className={panel.rule} />
      <ol className={panel.list}>
        {steps.map((s) => (
          <li key={s.label} className={styles.step}>
            <div className={panel.item}>
              <StepIcon state={s.state} />
              <div className={panel.itemText}>
                <span className={`${styles.stepLabel} ${styles[s.state]}`}>{s.label}</span>
                {s.detail && <span className={`t-small ${panel.value}`}>{s.detail}</span>}
              </div>
            </div>
            {s.note && (
              <div className={styles.note}>
                <Banner tone={s.noteTone ?? 'success'} size="sm">
                  {s.note}
                </Banner>
              </div>
            )}
          </li>
        ))}
      </ol>
      <footer className={panel.footer}>
        <div className={panel.track} role="img" aria-label={`${done} of ${steps.length} steps done`}>
          <span className={panel.confirmed} style={{ width: `${(done / steps.length) * 100}%` }} />
        </div>
        <p className={`t-label ${panel.caption}`}>
          {done} of {steps.length} steps done
        </p>
      </footer>
    </aside>
  )
}

function StepIcon({ state }: { state: BuildStepState }) {
  if (state === 'failed')
    return (
      <span className={`${panel.status} ${styles.statusFailed}`} aria-label="Failed">
        !
      </span>
    )
  if (state === 'done')
    return (
      <span className={`${panel.status} ${panel.statusConfirmed}`} aria-label="Done">
        <Icon name="check" size="--icon-xs" />
      </span>
    )
  if (state === 'active')
    return (
      <span className={panel.status} aria-label="In progress">
        <Spinner size="md" tone="success" />
      </span>
    )
  return (
    <span className={panel.status} aria-label="Waiting">
      <Icon name="emptyCircle" size="--icon-md" />
    </span>
  )
}
