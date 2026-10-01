import type { ReactNode } from 'react'
import type { Game } from '../../mock/games'
import type { User } from '../../mock/users'
import { Avatar } from './Avatar'
import { Icon } from './Icon'
import { Tag } from './Tag'
import styles from './Card.module.css'

/** Static panel: cream, 1px border, 2px shadow. */
export function PanelCard({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`${styles.panel} ${className ?? ''}`}>
      {title && <h3 className="t-panel-title">{title}</h3>}
      {children}
    </section>
  )
}

/** Game card: thumbnail, title, description. No price UI (rule 4). */
export function GameCard({ game, onOpen, fluid }: { game: Game; onOpen?: () => void; fluid?: boolean }) {
  return (
    <button type="button" className={`${styles.game} ${fluid ? styles.fluid : ''}`} onClick={onOpen}>
      <img className={styles.thumb} src={game.thumbnail} alt="" />
      <span className={styles.gameText}>
        <span className={styles.gameTitle}>{game.title}</span>
        <span className="t-small t-muted">{game.description}</span>
      </span>
    </button>
  )
}

/** Creator card (Game Detail right column, reused as-is on Item Detail). */
export function CreatorCard({
  user,
  onViewProfile,
  countLabel,
  children,
}: {
  user: User
  onViewProfile?: () => void
  /** Overrides "(N games)" after the link text, e.g. "3 items" for a Boost/Playbook author. */
  countLabel?: string
  /** Extra content below a divider, e.g. "Other popular games" on Game Detail. */
  children?: ReactNode
}) {
  const count = countLabel ?? (user.gameCount ? `${user.gameCount} games` : undefined)
  return (
    <section className={styles.creator}>
      <div className={styles.creatorHead}>
        <Avatar src={user.avatar} name={user.name} size="lg" />
        <div>
          <p className={`t-panel-title ${styles.creatorName}`}>{user.handle}</p>
          <p className="t-small t-body-color">{user.tier}</p>
        </div>
      </div>
      {user.bio && <p className="t-body t-body-color">{user.bio}</p>}
      <button type="button" className={`t-label ${styles.inlineLink}`} onClick={onViewProfile}>
        View creator profile{count ? ` (${count})` : ''}
      </button>
      {children && <div className={styles.creatorExtra}>{children}</div>}
    </section>
  )
}

type PromptStepCardProps = {
  step: number
  date: string
  text: string
  /** Guests only see the first lines (rule 6). */
  clamped?: boolean
}

/** Prompt step: cream, 1px border with a 4px left edge. */
export function PromptStepCard({ step, date, text, clamped }: PromptStepCardProps) {
  return (
    <article className={styles.prompt}>
      <div className={styles.promptHead}>
        <span className="t-label">Prompt step {String(step).padStart(2, '0')}</span>
        <span className={`t-small ${styles.mono}`}>{date}</span>
      </div>
      <p className={`t-body ${clamped ? styles.clamped : ''}`}>{text}</p>
    </article>
  )
}

type PostCardProps = {
  author: User
  time: string
  title: string
  body: string
  tags?: string[]
  image?: string
  upvotes: number
  comments: number
}

/** Post / thread card: white surface (rule 10). */
export function PostCard({ author, time, title, body, tags = [], image, upvotes, comments }: PostCardProps) {
  return (
    <article className={styles.post}>
      <header className={styles.postHead}>
        <div className={styles.postAuthor}>
          <Avatar src={author.avatar} name={author.name} size="sm" bordered />
          <span className={styles.handle}>@{author.handle}</span>
          <span className="t-small t-body-color">{time}</span>
        </div>
        <div className={styles.tags}>
          {tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      </header>
      <h3 className="t-card-title">{title}</h3>
      <p className="t-body t-body-color">{body}</p>
      {image && <img className={styles.postImage} src={image} alt="" />}
      <footer className={styles.postActions}>
        <span className={styles.action}>
          <Icon name="arrowUp" size="--icon-sm" />
          <span className="t-label">{upvotes}</span>
        </span>
        <span className={styles.action}>
          <Icon name="messageSquare" size="--icon-sm" />
          <span className="t-small">{comments} Comments</span>
        </span>
        <span className={styles.action}>
          <Icon name="heart" size="--icon-sm" />
          <span className="t-small">Save</span>
        </span>
        <span className={`${styles.action} ${styles.share}`}>
          <Icon name="share" size="--icon-sm" />
          <span className="t-small">Share</span>
        </span>
      </footer>
    </article>
  )
}
