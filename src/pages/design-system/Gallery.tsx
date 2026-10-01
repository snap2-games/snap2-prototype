import { useEffect, useState, type ReactNode } from 'react'
import styles from './Gallery.module.css'

/** A gallery section with a title and optional note. */
export function Section({
  id,
  title,
  note,
  children,
}: {
  id: string
  title: string
  note?: ReactNode
  /** Not in Figma. Kept as a record; no marker is shown (markers are for stand-ins only). */
  proposed?: boolean
  children: ReactNode
}) {
  return (
    <section id={id} className={styles.section}>
      <header className={styles.sectionHead}>
        <h2 className="t-section">{title}</h2>
      </header>
      {note && <p className={`t-body ${styles.note}`}>{note}</p>}
      <div className={styles.sectionBody}>{children}</div>
    </section>
  )
}

/** One labelled example inside a section. */
export function Specimen({
  label,
  wide,
  children,
}: {
  label: string
  /** Not in Figma. Kept as a record; no marker is shown (markers are for stand-ins only). */
  proposed?: boolean
  wide?: boolean
  children: ReactNode
}) {
  return (
    <figure className={`${styles.specimen} ${wide ? styles.wide : ''}`}>
      <div className={styles.specimenStage}>{children}</div>
      <figcaption className={styles.caption}>
        <span className="t-label">{label}</span>
      </figcaption>
    </figure>
  )
}

export function Row({ children }: { children: ReactNode }) {
  return <div className={styles.row}>{children}</div>
}

/** Reads a token's live value from tokens.css so the gallery never drifts. */
export function useToken(name: string) {
  const [value, setValue] = useState('')
  useEffect(() => {
    setValue(getComputedStyle(document.documentElement).getPropertyValue(name).trim())
  }, [name])
  return value
}

export function TokenValue({ name }: { name: string }) {
  const value = useToken(name)
  return (
    <span className={styles.token}>
      <code>{name}</code>
      <span>{value}</span>
    </span>
  )
}
