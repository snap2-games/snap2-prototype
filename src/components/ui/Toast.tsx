import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import styles from './Toast.module.css'

export type ToastTone = 'success' | 'neutral'

type ToastItem = { id: number; tone: ToastTone; message: string }

/** Toast (PM direction): soft pill, green tint for success, top-right; auto-dismisses and never blocks clicks. */
export function Toast({ tone, message }: { tone: ToastTone; message: string }) {
  return (
    <div className={`${styles.toast} ${styles[tone]}`} role="status">
      {tone === 'success' ? <Icon name="checkCircle" size="--icon-sm" /> : <span className={styles.dot} aria-hidden />}
      <span className={styles.message}>{message}</span>
    </div>
  )
}

const ToastContext = createContext<(tone: ToastTone, message: string) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((t) => t.id !== id)), [])

  const show = useCallback(
    (tone: ToastTone, message: string) => {
      const id = Date.now() + Math.random()
      setItems((list) => [...list, { id, tone, message }])
      window.setTimeout(() => dismiss(id), 4000)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className={styles.viewport} aria-live="polite">
        {items.map((t) => (
          <Toast key={t.id} tone={t.tone} message={t.message} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
