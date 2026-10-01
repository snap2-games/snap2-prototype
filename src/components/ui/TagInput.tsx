import { useId, useState } from 'react'
import styles from './TagInput.module.css'

type TagInputProps = {
  label: string
  tags: string[]
  onChange: (tags: string[]) => void
  hint?: string
  /** Most tags allowed. */
  max?: number
}

/**
 * User-added tags (D3b thread tags, D4d relevant tags): "+ Add tag" opens a small field; Enter or a comma adds
 * the tag, Escape closes it, × removes one. Proposed control: not in Figma.
 */
export function TagInput({ label, tags, onChange, hint, max = 6 }: TagInputProps) {
  const id = useId()
  const [adding, setAdding] = useState(false)
  const [text, setText] = useState('')

  // Adds one or more tags (a comma separates them, typed or pasted).
  const add = (value = text) => {
    const next = [...tags]
    for (const part of value.split(',')) {
      const t = part.trim()
      if (t && !next.some((x) => x.toLowerCase() === t.toLowerCase()) && next.length < max) next.push(t)
    }
    if (next.length !== tags.length) onChange(next)
    if (next.length >= max) setAdding(false)
    setText('')
  }

  return (
    <div className={styles.field} role="group" aria-labelledby={id}>
      <span id={id} className="t-label">
        {label}
      </span>
      <div className={styles.row}>
        {tags.map((t) => (
          <span key={t} className={styles.tag}>
            {t}
            <button type="button" className={styles.remove} aria-label={`Remove ${t}`} onClick={() => onChange(tags.filter((x) => x !== t))}>
              ×
            </button>
          </span>
        ))}
        {adding ? (
          <input
            autoFocus
            className={styles.input}
            aria-label="New tag"
            placeholder="Type a tag, press Enter"
            value={text}
            onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : setText(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                add()
              }
              if (e.key === 'Escape') {
                setText('')
                setAdding(false)
              }
              if (e.key === 'Backspace' && !text && tags.length) onChange(tags.slice(0, -1))
            }}
            onBlur={() => {
              add()
              setAdding(false)
            }}
          />
        ) : (
          tags.length < max && (
            <button type="button" className={styles.add} onClick={() => setAdding(true)}>
              + Add tag
            </button>
          )
        )}
      </div>
      {hint && <span className="t-small t-body-color">{hint}</span>}
    </div>
  )
}
