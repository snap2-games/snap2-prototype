import { useEffect, useRef, useState } from 'react'
import { Icon } from '../ui/Icon'
import styles from './Composer.module.css'

type ComposerProps = {
  placeholder?: string
  /** Return false to keep the text in the box (e.g. the message was not sent). */
  onSend?: (text: string) => boolean | void
  /** Build option in the Build menu. */
  onBuild?: () => void
  /** "Upload a game" in the "+" menu (signed-in only; C2). */
  onUpload?: () => void
  /** "Attach a Boost" in the "+" menu (D4c). */
  onAttachSkill?: () => void
  disabled?: boolean
  /** B1: replaces the Build dropdown with a plain button that sends the message. */
  sendLabel?: string
  /** Text already in the box when it opens (C4: the change carried into a new variation). */
  initialText?: string
  /** Gallery only: show the focus state without clicking. */
  forceFocus?: boolean
}

/** Chat composer: text, "+", Upload References, Build dropdown, mic. White input surface (rule 10). */
export function Composer({
  placeholder = 'Keep chatting, add detail, change your mind, ask a question...',
  onSend,
  onBuild,
  onUpload,
  onAttachSkill,
  disabled,
  sendLabel,
  initialText = '',
  forceFocus,
}: ComposerProps) {
  const [text, setText] = useState(initialText)
  const [menuOpen, setMenuOpen] = useState(false)
  const [plusOpen, setPlusOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const plusRef = useRef<HTMLDivElement>(null)

  // Close the "+" menu on outside click or Escape.
  useEffect(() => {
    if (!plusOpen) return
    const onDown = (e: MouseEvent) => {
      if (!plusRef.current?.contains(e.target as Node)) setPlusOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPlusOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [plusOpen])

  // Close the Build menu on outside click or Escape.
  useEffect(() => {
    if (!menuOpen) return
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const send = () => {
    if (!text.trim()) return
    if (onSend?.(text.trim()) !== false) setText('')
  }

  return (
    <div className={`${styles.composer} ${forceFocus ? styles.focused : ''} ${disabled ? styles.disabled : ''}`}>
      <textarea
        className={styles.input}
        aria-label="Message SNAP"
        placeholder={placeholder}
        value={text}
        disabled={disabled}
        rows={2}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            send()
          }
        }}
      />
      <div className={styles.footer}>
        <div className={styles.left}>
          <div className={styles.buildWrap} ref={plusRef}>
            <button
              type="button"
              className={styles.plus}
              aria-label="Add"
              aria-haspopup={onUpload ? 'menu' : undefined}
              aria-expanded={onUpload ? plusOpen : undefined}
              disabled={disabled}
              onClick={() => onUpload && setPlusOpen((o) => !o)}
            >
              +
            </button>
            {plusOpen && onUpload && (
              <div className={`${styles.menu} ${styles.menuLeft}`} role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="t-body"
                  onClick={() => {
                    setPlusOpen(false)
                    onUpload()
                  }}
                >
                  Upload a game
                </button>
                {onAttachSkill && (
                  <button
                    type="button"
                    role="menuitem"
                    className="t-body"
                    onClick={() => {
                      setPlusOpen(false)
                      onAttachSkill()
                    }}
                  >
                    <Icon name="skill" size="--icon-sm" />
                    Attach a Boost
                  </button>
                )}
              </div>
            )}
          </div>
          <button type="button" className={`t-small ${styles.upload}`} disabled={disabled}>
            <Icon name="image" size="--icon-xs" />
            Upload References
          </button>
        </div>
        <div className={styles.right}>
          {sendLabel ? (
            <button type="button" className={styles.build} disabled={disabled} onClick={send}>
              {sendLabel}
            </button>
          ) : (
          <div className={styles.buildWrap} ref={menuRef}>
            <button
              type="button"
              className={styles.build}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              disabled={disabled}
              onClick={() => setMenuOpen((o) => !o)}
            >
              Build
              <Icon name="chevronRightBrand" size="--icon-sm" className={styles.chevron} />
            </button>
            {menuOpen && (
              <div className={styles.menu} role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="t-body"
                  onClick={() => {
                    setMenuOpen(false)
                    onBuild?.()
                  }}
                >
                  Build
                </button>
              </div>
            )}
          </div>
          )}
          <button type="button" className={styles.mic} aria-label="Voice input" disabled={disabled}>
            <Icon name="mic" size="--icon-sm" />
          </button>
        </div>
      </div>
    </div>
  )
}
