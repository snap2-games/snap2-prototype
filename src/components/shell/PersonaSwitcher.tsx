import { Link } from 'react-router-dom'
import { useGate } from '../../state/pendingAction'
import { personas, usePersona } from '../../state/persona'
import styles from './PersonaSwitcher.module.css'

/**
 * Prototype bar (not product UI): a slim bar docked along the bottom of the screen, one row.
 * Switch persona, turn flow annotations on or off, reset, and jump to the flow launcher or design system.
 * Pages leave --protobar-h of room for it, so it never covers the composer or bottom buttons.
 */
export function PersonaSwitcher() {
  const { persona, annotations, setPersona, setAnnotations, reset } = usePersona()
  const { clearPending } = useGate()

  return (
    <aside className={styles.bar} aria-label="Prototype controls">
      <span className={styles.label}>Prototype</span>
      <div className={styles.group} role="radiogroup" aria-label="Persona">
        {personas.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={persona === p.id}
            className={`${styles.persona} ${persona === p.id ? styles.on : ''}`}
            onClick={() => setPersona(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <label className={styles.check}>
        <input type="checkbox" checked={annotations} onChange={(e) => setAnnotations(e.target.checked)} />
        <span className={styles.wideOnly}>Flow </span>annotations
      </label>
      <span className={styles.spacer} />
      <Link className={styles.link} to="/flows">
        Flows
      </Link>
      <Link className={`${styles.link} ${styles.wideOnly}`} to="/design-system">
        Design system
      </Link>
      <button
        type="button"
        className={styles.link}
        onClick={() => {
          reset()
          clearPending()
        }}
      >
        Reset
      </button>
    </aside>
  )
}
