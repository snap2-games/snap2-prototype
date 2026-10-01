import type { ReactNode } from 'react'
import { Button } from './Button'
import { Modal, ModalDivider, ModalFootnote } from './Modal'
import { gateCopy, type GateAction } from './gateCopy'

type GateModalProps = {
  action: GateAction
  open: boolean
  onClose: () => void
  onSignUp: () => void
  onLogIn?: () => void
  onGoogle?: () => void
  inline?: boolean
  /** Optional flow annotation shown above the actions. */
  note?: ReactNode
  /** Rating a Boost or Playbook: the headline names it ("Rate this boost"). */
  noun?: string
}

/** Modal preset shown when a guest hits a gated action. */
export function GateModal({ action, open, onClose, onSignUp, onLogIn, onGoogle, inline, note, noun }: GateModalProps) {
  const copy = gateCopy[action]
  const headline = action === 'rate' && noun ? `Rate this ${noun}` : copy.headline
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={headline}
      body={copy.body}
      inline={inline}
    >
      {note}
      <Button fullWidth onClick={onSignUp}>
        {copy.cta}
      </Button>
      <ModalDivider />
      <Button variant="secondary" icon="google" fullWidth onClick={onGoogle ?? onSignUp}>
        Continue with Google
      </Button>
      <ModalFootnote>
        Already have an account?{' '}
        <button type="button" onClick={onLogIn ?? onSignUp}>
          Log in
        </button>
      </ModalFootnote>
    </Modal>
  )
}
