import type { Comment } from '../../mock/community'
import { userById } from '../../mock/users'
import { Avatar } from './Avatar'
import { Icon } from './Icon'
import { Tag } from './Tag'
import styles from './CommentItem.module.css'

type CommentItemProps = {
  comment: Comment
  /** Author id shown with a CREATOR badge (the game or thread creator). */
  creatorId?: string
  /** Ids of comments this user has upvoted. */
  voted?: Set<string>
  onReply?: (c: Comment) => void
  onVote?: (c: Comment) => void
  /** D2c / D3c: flag the comment or reply. */
  onFlag?: (c: Comment) => void
  reply?: boolean
}

/** Comment with Reply and upvote (Game Detail 1:2805, thread 43:2658). */
export function CommentItem({ comment, creatorId, voted, onReply, onVote, onFlag, reply = false }: CommentItemProps) {
  // Your own comments ('me') show your current name and picture (A2).
  const author = comment.authorName && comment.authorId !== 'me'
    ? { name: comment.authorName, handle: comment.authorName, avatar: undefined }
    : userById(comment.authorId)
  const hasVoted = voted?.has(comment.id) ?? false
  return (
    <div className={`${styles.item} ${reply ? styles.reply : ''}`}>
      <Avatar src={author.avatar} name={author.name} size={reply ? 'sm' : 'md'} />
      <div className={styles.body}>
        <div className={styles.head}>
          <span className={styles.name}>{author.handle}</span>
          <span className={`t-label ${styles.time}`}>{comment.time}</span>
          {comment.authorId === creatorId && <Tag variant="creator">Creator</Tag>}
        </div>
        <p className={reply ? 't-small t-body-color' : 't-body t-body-color'}>{comment.text}</p>
        <div className={styles.actions}>
          <button type="button" className={`t-label ${styles.link}`} onClick={() => onReply?.(comment)}>
            Reply
          </button>
          <button
            type="button"
            className={`t-label ${styles.vote} ${hasVoted ? styles.voted : ''}`}
            aria-pressed={hasVoted}
            onClick={() => onVote?.(comment)}
          >
            ▲ {comment.upvotes + (hasVoted ? 1 : 0)} upvotes
          </button>
          {onFlag && comment.authorId !== 'me' && (
            <button type="button" className={styles.flag} aria-label="Flag" title="Flag" onClick={() => onFlag(comment)}>
              <Icon name="flag" size="--icon-sm" />
            </button>
          )}
        </div>
        {comment.replies?.map((r) => (
          <CommentItem key={r.id} comment={r} creatorId={creatorId} voted={voted} onReply={onReply} onVote={onVote} onFlag={onFlag} reply />
        ))}
      </div>
    </div>
  )
}
