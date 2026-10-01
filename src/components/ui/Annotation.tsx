import { usePersona } from '../../state/persona'
import styles from './Annotation.module.css'

/** Flow annotation, e.g. "G2 · step 5". Only visible when the toolbar's annotations toggle is on. */
export function Annotation({ flow, step }: { flow: string; step: string | number }) {
  const { annotations } = usePersona()
  if (!annotations) return null
  return (
    <span className={styles.note}>
      {flow} · step {step}
    </span>
  )
}
