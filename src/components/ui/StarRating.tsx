import { useState } from 'react'
import styles from './StarRating.module.css'

const STARS = [1, 2, 3, 4, 5]

/** Read-only rating, e.g. "4.7 / 5". Filled stars round down, as in Figma (4.7 shows 4). */
export function StarRating({ value, count }: { value: number; count?: number }) {
  const filled = Math.floor(value)
  return (
    <span className={styles.rating} aria-label={`Rated ${value} out of 5`}>
      <span className={styles.stars} aria-hidden>
        {STARS.map((n) => (
          <span key={n} className={n <= filled ? styles.on : styles.off}>
            ★
          </span>
        ))}
      </span>
      <span className="t-label">{value.toFixed(1)} / 5</span>
      {count !== undefined && <span className="t-small t-body-color">({count} ratings)</span>}
    </span>
  )
}

/** Rating input: click or use arrow keys. */
export function StarRatingInput({
  value,
  onChange,
  disabled,
  preview = 0,
}: {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
  /** Stars shown before the user rates, e.g. the game's average (rounded down). */
  preview?: number
}) {
  const [hover, setHover] = useState(0)
  const shown = hover || value || preview
  return (
    <div
      className={`${styles.stars} ${styles.input}`}
      role="radiogroup"
      aria-label="Your rating"
      onMouseLeave={() => setHover(0)}
    >
      {STARS.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          tabIndex={value === n || (value === 0 && n === 1) ? 0 : -1}
          disabled={disabled}
          className={n <= shown ? styles.on : styles.off}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onChange(Math.min(5, (value || 0) + 1))
            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onChange(Math.max(1, (value || 2) - 1))
          }}
        >
          ★
        </button>
      ))}
    </div>
  )
}
