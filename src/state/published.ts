/*
  Games that went live and public in this session (P2a, P3, P4). The public Library is the platform's,
  not one account's, so this list survives persona switches (a guest sees them too). Reset clears it.
  D1 merges it with the mock Library.
*/
import { useSyncExternalStore } from 'react'
import cricketTable from '../assets/images/preview-cricket-table.png'
import type { CanonItem } from '../components/chat/CanonChecklist'
import { games as mockGames, type Game } from '../mock/games'

export type Published = {
  id: string
  title: string
  items: CanonItem[]
  prompts: string[]
  remixOf?: string
  liveVersion: number
  plays: number
  at: number
}

const KEY = 'snap-proto-published'
const listeners = new Set<() => void>()
let cache: Published[] | null = null

function read(): Published[] {
  if (cache) return cache
  try {
    cache = JSON.parse(sessionStorage.getItem(KEY) ?? '[]') as Published[]
  } catch {
    cache = []
  }
  return cache
}

function write(list: Published[]) {
  cache = list
  try {
    sessionStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    /* storage unavailable: kept for this page view */
  }
  listeners.forEach((l) => l())
}

/** Upsert when a game is live and public. */
export function publish(p: Published) {
  const list = read()
  const old = list.find((x) => x.id === p.id)
  if (old && JSON.stringify(old) === JSON.stringify(p)) return
  write([...list.filter((x) => x.id !== p.id), p])
}

export function clearPublished() {
  write([])
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

const value = (items: CanonItem[], label: string) => items.find((i) => i.label === label)?.value ?? ''

/** A published game as a Library entry. Genre and mode are matched to the Library's filters. */
function toGame(p: Published): Game {
  const origin = p.remixOf ? mockGames.find((g) => g.id === p.remixOf) : undefined
  const genreText = value(p.items, 'Genre')
  const genre = origin?.genre ?? (/cricket/i.test(genreText) ? 'Cricket' : /strateg/i.test(genreText) ? 'Strategy' : /card|board/i.test(genreText) ? 'Card & Board' : /puzzle/i.test(genreText) ? 'Puzzle' : /rac/i.test(genreText) ? 'Racing' : 'Arcade')
  const mode = origin?.mode ?? (/bot/i.test(value(p.items, 'Player mode')) ? 'Human vs Bot' : 'Human vs Human')
  const when = new Date(p.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
  return {
    id: p.id,
    title: p.title,
    description: value(p.items, 'Core mechanic') || 'A new game made on SNAP.',
    thumbnail: origin?.thumbnail ?? cricketTable,
    creatorId: 'nazar',
    genre,
    mode,
    plays: String(p.plays),
    rating: 0,
    ratingCount: 0,
    comments: 0,
    remixes: 0,
    rows: ['fresh'],
    builtWith: [],
    prompts: (p.prompts.length ? p.prompts : [p.title]).map((text) => ({ text, date: when })),
    remixedFrom: p.remixOf,
  }
}

/** D1: the Library's games, this session's live public games first (newest first), then the mock ones. */
export function useLibraryGames(): Game[] {
  const published = useSyncExternalStore(subscribe, read, read)
  const fresh = published
    .filter((p) => !mockGames.some((g) => g.id === p.id)) // Century is already in the mock Library
    .sort((a, b) => b.at - a.at)
    .map(toGame)
  return [...fresh, ...mockGames]
}

/** A game by id, including this session's published ones. */
export function useGame(id: string): Game | undefined {
  return useLibraryGames().find((g) => g.id === id)
}
