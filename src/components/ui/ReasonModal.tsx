import { useEffect, useState } from 'react'
import { Annotation } from './Annotation'
import { Button } from './Button'
import { Modal } from './Modal'
import { useToast } from './Toast'
import styles from './ReasonModal.module.css'

/** Reasons (mock; flows.md says "Picks a reason"). */
export const CONTENT_REASONS = ['Spam or advertising', 'Harassment or hate', 'Off-topic', 'Something else']
export const GAME_REASONS = ["Broken or doesn't load", 'Inappropriate content', 'Copied from someone else', 'Something else']

/** D2 step 4 wording, verbatim from flows.md (D2c, D2f, D3c). */
export const THANKS = "Thanks, we'll take a look."

/**
 * D2c flag a comment, D2f report a game, D3c flag a post or reply: pick a reason, send it to the admin review
 * queue (no screen), then "Thanks, we'll take a look."
 */
export function ReasonModal({
  open,
  title,
  reasons,
  flow,
  onClose,
  onSent,
  thanks = THANKS,
}: {
  open: boolean
  title: string
  reasons: string[]
  flow: string
  onClose: () => void
  onSent?: () => void
  /** Confirmation toast; D2 wording unless a flow has its own (B3b). */
  thanks?: string
}) {
  const toast = useToast()
  const [reason, setReason] = useState<string | null>(null)
  useEffect(() => {
    if (open) setReason(null)
  }, [open])

  return (
    <Modal open={open} onClose={onClose} title={title} body="Pick a reason. It goes to the admin review queue.">
      <Annotation flow={flow} step="2 to 4, picks a reason, admin queue, thanks" />
      <div className={styles.reasons} role="radiogroup" aria-label="Reason">
        {reasons.map((r) => (
          <label key={r} className={styles.reason}>
            <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} />
            {r}
          </label>
        ))}
      </div>
      <Button
        fullWidth
        disabled={!reason}
        onClick={() => {
          onClose()
          onSent?.()
          toast('success', thanks)
        }}
      >
        Send
      </Button>
      <Button variant="text" fullWidth onClick={onClose}>
        Cancel
      </Button>
    </Modal>
  )
}
