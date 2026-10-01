import { useEffect, useRef, useState } from 'react'
import { Annotation } from '../../components/ui/Annotation'
import { Button } from '../../components/ui/Button'
import { TextInput } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { PROJECT_LIMIT_TITLE, limitTitle } from './fork'

/** C4 step 3, Yes: name-your-variation modal. Not in Figma; the copy is not in flows.md. */
export function NameVariationModal({
  open,
  project,
  onClose,
  onCreate,
}: {
  open: boolean
  project: string
  onClose: () => void
  onCreate: (name: string) => void
}) {
  const [name, setName] = useState('')
  const input = useRef<HTMLInputElement>(null)
  // The modal focuses itself when it opens; move focus to the name box straight after.
  useEffect(() => {
    if (!open) return
    const t = window.setTimeout(() => input.current?.focus(), 0)
    return () => window.clearTimeout(t)
  }, [open])
  const close = () => {
    setName('')
    onClose()
  }
  const create = () => {
    if (!name.trim()) return
    onCreate(name.trim())
    setName('')
  }
  return (
    <Modal
      open={open}
      onClose={close}
      title="Name your variation"
      body={`A copy of ${project} with the same game canon. Changes here won't touch the original.`}
    >
      <Annotation flow="C4" step="3, Yes: name-your-variation modal" />
      <TextInput
        label="Variation name"
        placeholder="T10 version"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && create()}
        ref={input}
      />
      <Button fullWidth disabled={!name.trim()} onClick={create}>
        Create variation
      </Button>
      <Button variant="text" fullWidth onClick={close}>
        Cancel
      </Button>
    </Modal>
  )
}

/** M3 step 3: the variation limit modal. C4 hands over here when the project is full. */
export function VariationLimitModal({
  open,
  project,
  count,
  onClose,
  onUpgrade,
  onManage,
}: {
  open: boolean
  project: string
  count: number
  onClose: () => void
  onUpgrade: () => void
  onManage: () => void
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={limitTitle(project, count)}
      body={
        <span>
          A Starter project can have 3 variations, counting the original. Upgrade to Creator for more, or delete one to free a slot.
        </span>
      }
    >
      <Annotation flow="M3" step="3 to 4, limit modal: Upgrade or manage projects?" />
      <Button fullWidth onClick={onUpgrade}>
        Upgrade to Creator
      </Button>
      <Button variant="secondary" fullWidth onClick={onManage}>
        Manage projects
      </Button>
    </Modal>
  )
}

/** M3 step 3: the project limit modal (a Starter starting a second, separate project). */
export function ProjectLimitModal({
  open,
  onClose,
  onUpgrade,
  onManage,
}: {
  open: boolean
  onClose: () => void
  onUpgrade: () => void
  onManage: () => void
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={PROJECT_LIMIT_TITLE}
      body="Upgrade to Creator for more projects, or delete your project to start a new one."
    >
      <Annotation flow="M3" step="3 to 4, project limit: Upgrade or manage projects?" />
      <Button fullWidth onClick={onUpgrade}>
        Upgrade to Creator
      </Button>
      <Button variant="secondary" fullWidth onClick={onManage}>
        Manage projects
      </Button>
    </Modal>
  )
}
