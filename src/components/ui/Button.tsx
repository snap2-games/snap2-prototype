import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import { Spinner } from './Spinner'
import styles from './Button.module.css'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: 'md' | 'sm'
  icon?: IconName
  loading?: boolean
  fullWidth?: boolean
  /** Gallery only: show a state without interacting. */
  force?: 'hover' | 'pressed' | 'focus'
  /** A back-navigation text link: in popups it sits left with a leading arrow ("← Back"). */
  back?: boolean
  children: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  fullWidth = false,
  force,
  back = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const classes = [
    styles.button,
    styles[variant],
    styles[size],
    variant !== 'text' ? 'pressable' : '',
    fullWidth ? styles.full : '',
    className ?? '',
  ].join(' ')

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-force={force}
      data-variant={variant}
      data-back={back || undefined}
      {...rest}
    >
      {loading ? <Spinner /> : icon ? <Icon name={icon} /> : null}
      <span>{children}</span>
    </button>
  )
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: IconName
  label: string
  /** Shows the small notification dot (top bar bell). */
  dot?: boolean
  force?: 'hover' | 'pressed' | 'focus'
}

/** Square 26px white icon button (bell, version history, heart, flag): fills orange on hover and press. */
export function IconButton({ icon, label, dot, force, className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={`${styles.iconButton} pressable ${className ?? ''}`}
      data-force={force}
      {...rest}
    >
      <Icon name={icon} size="--icon-sm" />
      {dot && <span className={styles.dot} aria-hidden />}
    </button>
  )
}
