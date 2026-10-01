// Icons exported from the Figma file (SNAP-UI-UX). Used as-is, except bell and history,
// recoloured to ink when the icon buttons became cream (PM ruling, Step 1 review).
import arrowUp from '../../assets/icons/arrow-up.svg'
import bell from '../../assets/icons/bell-ink.svg'
import bookmark from '../../assets/icons/bookmark.svg'
import check from '../../assets/icons/check.svg'
import checkCircle from '../../assets/icons/check-circle.svg'
import chevronRightBrand from '../../assets/icons/chevron-right-brand.svg'
import copy from '../../assets/icons/copy.svg'
import emptyCircle from '../../assets/icons/empty-circle.svg'
import flag from '../../assets/icons/flag.svg'
import google from '../../assets/icons/google.svg'
import heart from '../../assets/icons/heart.svg'
import history from '../../assets/icons/history-ink.svg'
import image from '../../assets/icons/image.svg'
import knowledge from '../../assets/icons/knowledge.svg'
import library from '../../assets/icons/library.svg'
import link from '../../assets/icons/link.svg'
import logoDot from '../../assets/icons/logo-dot.svg'
import messageSquare from '../../assets/icons/message-square.svg'
import mic from '../../assets/icons/mic.svg'
import search from '../../assets/icons/search.svg'
import skill from '../../assets/icons/skill.svg'
import share from '../../assets/icons/share.svg'
import sidebarCollapse from '../../assets/icons/sidebar-collapse.svg'
import users from '../../assets/icons/users.svg'
import xCircle from '../../assets/icons/x-circle.svg'
import zap from '../../assets/icons/zap.svg'
import chevronDownCream from '../../assets/icons/chevron-down-cream.svg'
import maximize from '../../assets/icons/maximize.svg'
import previewCollapse from '../../assets/icons/preview-collapse.svg'
import xCream from '../../assets/icons/x-cream.svg'

const icons = {
  arrowUp,
  bell,
  // Proposed (not in Figma): My Library nav, flag action
  bookmark,
  check,
  checkCircle,
  chevronRightBrand,
  copy,
  emptyCircle,
  flag,
  google,
  heart,
  history,
  image,
  knowledge,
  library,
  link,
  logoDot,
  messageSquare,
  mic,
  search,
  share,
  sidebarCollapse,
  skill,
  users,
  xCircle,
  zap,
  // Cream icons for the dark preview pane (1:1506)
  chevronDownCream,
  maximize,
  previewCollapse,
  xCream,
}

export type IconName = keyof typeof icons

type IconProps = {
  name: IconName
  /** A size token name, e.g. "--icon-md". The SVG keeps its own proportions. */
  size?: `--${string}`
  label?: string
  className?: string
}

export function Icon({ name, size = '--icon-md', label, className }: IconProps) {
  return (
    <img
      src={icons[name]}
      alt={label ?? ''}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{ width: `var(${size})`, height: `var(${size})`, objectFit: 'contain', flexShrink: 0 }}
    />
  )
}
