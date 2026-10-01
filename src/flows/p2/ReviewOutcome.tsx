import { useState } from 'react'
import { Annotation } from '../../components/ui/Annotation'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/Toast'
import styles from './ReviewOutcome.module.css'

/** P2c: mock policy reason (flows.md gives none). */
export const BLOCK_REASON = "Policy: games can't collect players' personal data without their consent."
export const SUPPORT_EMAIL = 'support@snap.example'

/** P2b: mock reviewer notes, specific and fixable (flows.md: "Reasons shown"). */
export const RETURN_NOTES = [
  "The tie rule isn't explained anywhere in the game: add it to the how-to-play screen.",
  'Bot turns take over 10 seconds on a phone: make the bot decide faster.',
  "The Free Hit card's text is cut off on small screens.",
]

const link = (id: string) => `https://snap.example/g/${id}`
const embed = (id: string) => `<iframe src="https://snap.example/embed/${id}" width="800" height="600" title="SNAP game"></iframe>`

/**
 * "Game is live" steps 2 to 4 (after P2a Approved): "Your game is live", share options
 * (copy link, embed, social), then next steps. Then the dashboard shows it Live with its play count.
 */
export function LiveModal({
  open,
  gameId,
  title,
  isPrivate,
  onClose,
  onDashboard,
}: {
  open: boolean
  gameId: string
  title: string
  isPrivate: boolean
  onClose: () => void
  onDashboard: () => void
}) {
  const toast = useToast()
  const [showEmbed, setShowEmbed] = useState(false)
  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast('success', done)
    } catch {
      toast('neutral', "Couldn't copy here. Select the text and copy it instead.")
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Your game is live"
      body={isPrivate ? `${title} is live for the people you invited.` : `${title} is live for everyone on SNAP.`}
    >
      <Annotation flow="Game is live" step="2 to 4, your game is live, share options, next steps" />
      <section className={styles.block} aria-label="Share">
        <p className="t-label">Share</p>
        <div className={styles.linkRow}>
          <code className={styles.code}>{link(gameId)}</code>
          <Button size="sm" variant="secondary" onClick={() => copy(link(gameId), 'Link copied')}>
            Copy link
          </Button>
        </div>
        <div className={styles.buttons}>
          <Button size="sm" variant="secondary" onClick={() => setShowEmbed((v) => !v)} aria-expanded={showEmbed}>
            Embed
          </Button>
          {['X', 'Reddit', 'Discord'].map((s) => (
            <Button key={s} size="sm" variant="secondary" onClick={() => toast('neutral', `Sharing to ${s} isn't connected in the prototype.`)}>
              {s}
            </Button>
          ))}
        </div>
        {showEmbed && (
          <div className={styles.linkRow}>
            <code className={styles.code}>{embed(gameId)}</code>
            <Button size="sm" variant="secondary" onClick={() => copy(embed(gameId), 'Embed code copied')}>
              Copy
            </Button>
          </div>
        )}
      </section>
      <section className={styles.block} aria-label="Next steps">
        <p className="t-label">Next steps</p>
        <ul className={styles.steps}>
          <li>
            <strong>Watch feedback.</strong> Ratings and comments show on your game's page.
          </li>
          <li>
            <strong>Share it.</strong> Send the link, or embed the game on your site.
          </li>
          <li>
            <strong>Plan the next version.</strong> Keep chatting with SNAP to update it.
          </li>
        </ul>
      </section>
      <Button fullWidth onClick={onDashboard}>
        Go to dashboard
      </Button>
      <Button variant="text" fullWidth onClick={onClose}>
        Back to chat
      </Button>
    </Modal>
  )
}

/** P2c step 3: "Your game was blocked", with the policy reason and a contact support link. */
export function BlockedModal({ open, reason, onClose }: { open: boolean; reason: string; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Your game was blocked" body={reason}>
      <Annotation flow="P2c" step="3, blocked with the policy reason and a support link; END: not published" />
      <p className="t-body">
        Think this is a mistake? <a href={`mailto:${SUPPORT_EMAIL}`}>Contact support</a>
      </p>
      <Button fullWidth onClick={onClose}>
        Back to chat
      </Button>
    </Modal>
  )
}
