import type { LibraryItem } from '../../mock/library'
import { priceLabel } from '../../mock/library'
import { userById } from '../../mock/users'
import { Icon } from './Icon'
import { Tag } from './Tag'
import styles from './ItemCard.module.css'

/** Boost or Playbook card in the Library (proposed: Figma has no Boosts tab frame). Price UI is allowed here. */
/** `yours` labels the user's own shared item in My Library ("Yours", or "Yours · in review"). */
export function ItemCard({ item, onOpen, yours }: { item: LibraryItem; onOpen?: () => void; yours?: string }) {
  const author = userById(item.authorId)
  return (
    <button type="button" className={`${styles.card} pressable`} onClick={onOpen}>
      <span className={styles.top}>
        <Tag>
          <Icon name={item.kind} size="--icon-xs" />
          {item.kind === 'skill' ? 'Boost' : 'Playbook'}
        </Tag>
        {yours ? <Tag variant="creator">{yours}</Tag> : <Tag variant={item.price === 0 ? 'status' : 'outline'}>{priceLabel(item.price)}</Tag>}
      </span>
      <span className={styles.title}>{item.title}</span>
      <span className={styles.tags}>
        <Tag variant="outline">{item.genre}</Tag>
        {item.tags.slice(0, 2).map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </span>
      <span className="t-small t-body-color">
        {item.snapMade ? 'By SNAP' : `By @${author.handle}`} · Used in {item.usedIn} games
      </span>
    </button>
  )
}
