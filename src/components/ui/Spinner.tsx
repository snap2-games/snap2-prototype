import styles from './Spinner.module.css'

type SpinnerProps = {
  size?: 'sm' | 'md'
  tone?: 'ink' | 'success'
  label?: string
}

export function Spinner({ size = 'sm', tone = 'ink', label }: SpinnerProps) {
  return (
    <span
      className={`${styles.spinner} ${styles[size]} ${styles[tone]}`}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}
