import { useEffect, useRef, type ReactNode } from 'react'
import styles from './ChatLayout.module.css'

type ChatLayoutProps = {
  title: ReactNode
  /** Right of the title, e.g. Version History. */
  titleExtra?: ReactNode
  /** Right-hand panel: CANON checklist or Build Console. */
  panel: ReactNode
  /** Full-height pane on the right half (the game preview). Replaces the panel while open. */
  pane?: ReactNode
  /** Anything else that should scroll the stream to the end when it changes (e.g. C5's restore notice). */
  scrollKey?: string
  composer: ReactNode
  /** Changes whenever a message is added, to keep the newest one in view. */
  messageCount: number
  children: ReactNode
}

/** Project chat layout (1:844): title, message stream, composer pinned at the bottom, panel on the right. */
export function ChatLayout({ title, titleExtra, panel, pane, composer, messageCount, scrollKey, children }: ChatLayoutProps) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messageCount, scrollKey])

  return (
    <div className={`${styles.layout} ${pane ? styles.withPane : ''}`}>
      <section className={styles.main}>
        <header className={styles.titleRow}>
          <div className={styles.title}>{title}</div>
          {titleExtra}
        </header>
        <div className={styles.stream} aria-live="polite">
          {children}
          <div ref={endRef} className={styles.end} />
        </div>
        <div className={styles.composer}>{composer}</div>
      </section>
      {pane ?? <div className={styles.panel}>{panel}</div>}
    </div>
  )
}
