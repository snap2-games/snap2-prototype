import { useId, type InputHTMLAttributes, type Ref, type TextareaHTMLAttributes } from 'react'
import { Icon } from './Icon'
import styles from './Input.module.css'

type FieldProps = {
  label?: string
  hint?: string
  error?: string
  /** Gallery only: show the focus state without clicking. */
  forceFocus?: boolean
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: FieldProps & { id: string; children: React.ReactNode }) {
  return (
    <div className={styles.field}>
      {label && (
        <label htmlFor={id} className={`t-label ${styles.label}`}>
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-msg`} className={`t-small ${styles.error}`}>
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-msg`} className={`t-small ${styles.hint}`}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & FieldProps & { search?: boolean; ref?: Ref<HTMLInputElement> }

export function TextInput({ label, hint, error, forceFocus, search, className, ...rest }: TextInputProps) {
  const id = useId()
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <div
        className={`${styles.box} ${search ? styles.search : ''} ${error ? styles.invalid : ''} ${
          forceFocus ? styles.focused : ''
        } ${rest.disabled ? styles.disabled : ''} ${className ?? ''}`}
      >
        {search && <Icon name="search" />}
        <input
          id={id}
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          {...rest}
        />
      </div>
    </Field>
  )
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps

export function TextArea({ label, hint, error, forceFocus, className, rows = 3, ...rest }: TextAreaProps) {
  const id = useId()
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <div
        className={`${styles.box} ${error ? styles.invalid : ''} ${forceFocus ? styles.focused : ''} ${
          rest.disabled ? styles.disabled : ''
        } ${className ?? ''}`}
      >
        <textarea
          id={id}
          rows={rows}
          className={`${styles.input} ${styles.textarea}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          {...rest}
        />
      </div>
    </Field>
  )
}

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: string }

export function Checkbox({ label, className, ...rest }: CheckboxProps) {
  return (
    <label className={`${styles.checkbox} ${className ?? ''}`}>
      <input type="checkbox" {...rest} />
      <span className={styles.check} aria-hidden />
      <span className="t-body">{label}</span>
    </label>
  )
}
