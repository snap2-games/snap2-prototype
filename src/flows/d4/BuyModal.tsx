import { useEffect, useRef, useState } from 'react'
import { Annotation } from '../../components/ui/Annotation'
import { Button } from '../../components/ui/Button'
import { TextInput } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { TestNote } from '../../components/ui/TestAid'
import { priceLabel, type LibraryItem } from '../../mock/library'
import { TEST_CARD } from '../m1/plans'

/**
 * D4b step 2: checkout with the price and payment (mock). Paying (step 3) pays out to the author and adds the
 * item to the user's library (no screen); the page then shows "Purchased. Use it in your next build."
 */
export function BuyModal({ item, open, onClose, onPaid, prefill = false }: { item: LibraryItem; open: boolean; onClose: () => void; onPaid: () => void; /** TEST jump link: the test card already in. */ prefill?: boolean }) {
  const [number, setNumber] = useState(prefill ? TEST_CARD : '')
  const [expiry, setExpiry] = useState(prefill ? '12/30' : '')
  const [cvc, setCvc] = useState(prefill ? '123' : '')
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState<string>()
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const pay = () => {
    if (!/^\d{16}$/.test(number.replace(/\s/g, '')) || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry) || !/^\d{3,4}$/.test(cvc)) {
      setError('Check the card details.')
      return
    }
    setError(undefined)
    setPaying(true)
    window.setTimeout(() => {
      if (!alive.current) return
      setPaying(false)
      onPaid()
    }, 1000)
  }

  return (
    <Modal open={open} onClose={onClose} title={`Buy ${item.title}`} body={`${priceLabel(item.price)}, one-off. This is a mock checkout: nothing is charged.`}>
      <Annotation flow="D4b" step="2, checkout: price and payment" />
      <TestNote>Test card: {TEST_CARD}.</TestNote>
      <TextInput label="Card number" inputMode="numeric" value={number} onChange={(e) => setNumber(e.target.value)} error={error} autoComplete="off" />
      <TextInput label="Expiry" placeholder="MM/YY" value={expiry} onChange={(e) => setExpiry(e.target.value)} autoComplete="off" />
      <TextInput label="CVC" inputMode="numeric" value={cvc} onChange={(e) => setCvc(e.target.value)} autoComplete="off" />
      <Button fullWidth loading={paying} onClick={pay}>
        Pay {priceLabel(item.price)}
      </Button>
      <Button variant="text" fullWidth onClick={onClose}>
        Cancel
      </Button>
    </Modal>
  )
}
