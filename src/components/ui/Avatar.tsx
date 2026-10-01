import styles from './Avatar.module.css'

type AvatarProps = {
  src?: string
  name: string
  size?: 'sm' | 'md' | 'lg'
  bordered?: boolean
}

export function Avatar({ src, name, size = 'md', bordered = false }: AvatarProps) {
  return (
    <span className={`${styles.avatar} ${styles[size]} ${bordered ? styles.bordered : ''}`}>
      {src ? <img src={src} alt={name} /> : <span aria-label={name}>{name.charAt(0)}</span>}
    </span>
  )
}
