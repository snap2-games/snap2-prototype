import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Annotation } from '../../components/ui/Annotation'
import { Modal } from '../../components/ui/Modal'
import { TestButton, TestNote } from '../../components/ui/TestAid'
import { useToast } from '../../components/ui/Toast'
import { usePersona } from '../../state/persona'
import { LogInForm } from './LogInForm'

/**
 * A6 Session expired mid-work. Test scenario only (`?expire=1`, from the launcher): a TEST shortcut expires the
 * session. Step 2: work and return point are kept (the screen stays mounted under the popup, drafts are already
 * saved). Step 3: "You've been signed out. Sign in to continue." Step 4: sign in right in the popup. Step 5: back
 * on the same screen with work intact, including anything typed but not sent.
 */
export function SessionExpired() {
  const location = useLocation()
  const toast = useToast()
  const { persona, setTier } = usePersona()
  const expireParam = new URLSearchParams(location.search).get('expire')
  const [expired, setExpired] = useState(false)
  const scenario = (expireParam === '1' || expireParam === 'now') && persona !== 'guest'

  // A new screen ends the scenario's popup; a TEST jump link (?expire=now) opens it straight away.
  useEffect(() => setExpired(expireParam === 'now'), [location.key, expireParam])

  if (!scenario) return null
  return (
    <>
      {!expired && (
        <>
          <TestNote>A6: type something (e.g. in the chat box), then expire the session. Your work is still there after you sign in.</TestNote>
          <TestButton onClick={() => setExpired(true)}>Expire session now (A6)</TestButton>
        </>
      )}
      <Modal
        open={expired}
        dismissible={false}
        onClose={() => {}}
        title="You've been signed out. Sign in to continue."
        body={<Annotation flow="A6" step="2 to 4, work and return point saved; sign in" />}
      >
        <LogInForm
          flow="A6"
          onSignedIn={(account) => {
            // Same screen: nothing is reset, so the work under the popup is untouched. Another account brings
            // its own plan (PM ruling): a Starter account is on Starter, a Creator account on Creator.
            setTier(account.tier)
            setExpired(false)
            toast('success', 'Signed in')
          }}
        />
      </Modal>
    </>
  )
}
