/*
  B4 View leaderboards: the data behind the Player board and the Bot board.
  Ranked by wins for every game (no per-game ranking rule yet, that's C1d). The tester's own row comes from the real
  B3 results in state/social.ts `matches`; everyone else is mock. B3 only records win, loss or draw against a bot with
  a time, so a match history is: opponent, result, when. There are no scores, moves or bot versions to show.
*/
import { userById } from '../../mock/users'
import { updateSocial } from '../../state/social'
import { getBots, type Bot } from '../b1/botFlow'
import { COMMUNITY, communityFor, type MatchResultKind, type Match, type Rec } from '../b3/bots'

export type HistoryRow = { vs: string; result: MatchResultKind; at: number }
export type PlayerRow = Rec & { id: string; name: string; handle: string; avatar?: string; you?: boolean }
export type BotRow = Rec & { id: string; name: string; creatorId: string; creator: string; handle: string; avatar?: string; mine?: boolean }
export type Ranked<T> = T & { rank: number }

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7)
const HOUR = 60 * 60 * 1000

/* ---------- Player board ---------- */

const REAL_MOCK = ['alex', 'samantha', 'mazerunner', 'promptwizard', 'cricketfan', 'sebastian', 'pete', 'adamstar', 'luna', 'rowan', 'soren', 'maya'] as const
const ADJ = ['swift', 'quiet', 'lucky', 'brave', 'neon', 'pixel', 'cosmic', 'misty']
const NOUN = ['otter', 'fox', 'heron', 'moth', 'lynx', 'crab', 'wren', 'newt']

/** 60 mock players, wins 60 down to 1, so a real result slots in anywhere. Same for every game. */
const MOCK_PLAYERS: PlayerRow[] = Array.from({ length: 60 }, (_, i) => {
  const w = 60 - i
  const real = i < REAL_MOCK.length ? userById(REAL_MOCK[i]) : null
  const g = ADJ[(i - REAL_MOCK.length) % ADJ.length] + '_' + NOUN[Math.floor((i - REAL_MOCK.length) / ADJ.length) % NOUN.length]
  const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
  return {
    id: real ? `p-${real.id}` : `p-${g}`,
    name: real ? real.name : g.split('_').map(cap).join(' '),
    handle: real ? real.handle : g,
    avatar: real?.avatar,
    w,
    l: Math.round(w * 0.55) + (i % 3),
    d: i % 4,
  }
})

export const recordOf = (matches: Match[]): Rec => ({
  w: matches.filter((m) => m.result === 'win').length,
  l: matches.filter((m) => m.result === 'loss').length,
  d: matches.filter((m) => m.result === 'draw').length,
})

export type Me = { name: string; handle: string; avatar?: string }

/** Everyone by wins; on a tie the tester goes below. */
export function playerBoard(gameId: string, matches: Match[], me: Me | null, reset = false): Ranked<PlayerRow>[] {
  const mine = matches.filter((m) => m.gameId === gameId)
  // A guest has no row on the board. After a reset (B5) the board starts empty: only players with a match since count.
  const you: PlayerRow[] = me && (!reset || mine.length > 0) ? [{ id: 'you', name: me.name, handle: me.handle, avatar: me.avatar, you: true, ...recordOf(mine) }] : []
  const rows = [...(reset ? [] : MOCK_PLAYERS), ...you].sort((a, b) => b.w - a.w || Number(!!a.you) - Number(!!b.you))
  return rows.map((r, i) => ({ ...r, rank: i + 1 }))
}

/* ---------- Bot board ---------- */

const DEFAULT_OWN: Rec = { w: 14, l: 6, d: 3 }
const ZERO: Rec = { w: 0, l: 0, d: 0 }

/** Best bot per creator for this game: Live community bots plus the tester's own Live bots. Wins as bot (the tester's losses count for it). */
export function botBoard(gameId: string, matches: Match[], me: Me | null, bots: Bot[] = getBots(), reset = false): Ranked<BotRow>[] {
  const vs = (botId: string): Rec => {
    const m = matches.filter((x) => x.gameId === gameId && x.botId === botId)
    return { w: m.filter((x) => x.result === 'loss').length, l: m.filter((x) => x.result === 'win').length, d: m.filter((x) => x.result === 'draw').length }
  }
  const add = (a: Rec, b: Rec): Rec => ({ w: a.w + b.w, l: a.l + b.l, d: a.d + b.d })
  const others: BotRow[] = communityFor(gameId).map((c) => {
    const u = userById(c.creatorId)
    return { id: c.id, name: c.name, creatorId: c.creatorId, creator: u.name, handle: u.handle, avatar: u.avatar, ...add(reset ? ZERO : c.record, vs(c.id)) }
  })
  const own: BotRow[] = (me ? bots : [])
    .filter((b) => b.gameId === gameId && b.status === 'live')
    .map((b) => ({ id: b.id, name: b.name, creatorId: 'you', creator: me!.name, handle: me!.handle, avatar: me!.avatar, mine: true, ...add(reset ? ZERO : (b.record ?? DEFAULT_OWN), vs(b.id)) }))
  const best = new Map<string, BotRow>()
  // After a reset (B5) only bots that have played a match since are on the board.
  for (const r of [...others, ...own].filter((r) => !reset || r.w + r.l + r.d > 0)) {
    const cur = best.get(r.creatorId)
    if (!cur || r.w > cur.w || (r.w === cur.w && r.l < cur.l)) best.set(r.creatorId, r)
  }
  const rows = [...best.values()].sort((a, b) => b.w - a.w || Number(!!a.mine) - Number(!!b.mine))
  return rows.map((r, i) => ({ ...r, rank: i + 1 }))
}

/* ---------- Display rule ---------- */

/**
 * Top 3 by default. If the tester is outside the top 3, also their own row with two above and two below.
 * Returns row indexes; a jump between two numbers means a gap ("...") is drawn there.
 */
export function visibleIndexes(total: number, meIndex: number, showAll: boolean): number[] {
  if (showAll) return Array.from({ length: total }, (_, i) => i)
  const keep = new Set<number>([0, 1, 2].filter((i) => i < total))
  if (meIndex > 2) for (let i = meIndex - 2; i <= meIndex + 2; i++) if (i >= 0 && i < total) keep.add(i)
  return [...keep].sort((a, b) => a - b)
}

/* ---------- Match history for the detail panel ---------- */

const fake = (id: string, rec: Rec, opponents: string[]): HistoryRow[] => {
  const total = Math.max(rec.w + rec.l + rec.d, 1)
  return Array.from({ length: 8 }, (_, k) => {
    const h = hash(`${id}-${k}`)
    const r = h % total
    return {
      vs: opponents[h % opponents.length],
      result: r < rec.w ? 'win' : r < rec.w + rec.l ? 'loss' : 'draw',
      at: Date.now() - (k + 1) * 5 * HOUR - (h % 3) * HOUR,
    } as HistoryRow
  })
}

export function playerHistory(row: PlayerRow, gameId: string, matches: Match[]): HistoryRow[] {
  if (row.you)
    return matches
      .filter((m) => m.gameId === gameId)
      .sort((a, b) => b.at - a.at)
      .map((m) => ({ vs: m.botName, result: m.result, at: m.at }))
  return fake(row.id, row, poolFor(gameId).map((b) => b.name))
}

/** From the bot's side: the tester's loss is the bot's win. */
export function botHistory(row: BotRow, gameId: string, matches: Match[], me: Me): HistoryRow[] {
  const flip: Record<MatchResultKind, MatchResultKind> = { win: 'loss', loss: 'win', draw: 'draw' }
  const real = matches
    .filter((m) => m.gameId === gameId && m.botId === row.id)
    .sort((a, b) => b.at - a.at)
    .map((m) => ({ vs: me.name, result: flip[m.result], at: m.at }))
  const names = MOCK_PLAYERS.slice(0, 20).map((p) => p.name)
  return [...real, ...fake(row.id, row, names)]
}

/* ---------- TEST seeds ---------- */

/** Replaces this game's recorded bot matches with a set of this size (a TEST jump link, so the rank is what it says). */
export function seedMatches(gameId: string, rec: Rec) {
  const bots = poolFor(gameId)
  const results: MatchResultKind[] = [...Array(rec.w).fill('win'), ...Array(rec.l).fill('loss'), ...Array(rec.d).fill('draw')]
  const n = results.length
  const made: Match[] = results.map((result, i) => {
    const bot = bots[i % bots.length]
    return { gameId, botId: bot.id, botName: bot.name, result, at: Date.now() - (((i * 7) % Math.max(n, 1)) + 1) * 20 * 60 * 1000 }
  })
  updateSocial((s) => ({ matches: [...s.matches.filter((m) => m.gameId !== gameId), ...made] }))
}

/** Bots the mock matches were played against: community bots only (the house bots aren't playable). */
const poolFor = (gameId: string) => communityFor(boardGame(gameId))

/** The Bot board TEST seeds want a game that has community bots. */
export const boardGame = (gameId: string) => (COMMUNITY.some((c) => c.gameId === gameId) ? gameId : 'tic-tac-toe')
export const firstMockBot = (gameId: string) => communityFor(boardGame(gameId))[0].id

/* ---------- B5: reset and archive ---------- */

export type ArchivedPlayer = Ranked<PlayerRow> & { history: HistoryRow[] }
/** A bot in an archived board: its prompt is shown now (B1: hidden only until the reset). */
export type ArchivedBot = Ranked<BotRow> & { history: HistoryRow[]; prompt: string }
export type Archive = { id: string; gameId: string; at: number; player: ArchivedPlayer[]; bot: ArchivedBot[] }

/** Matches that count on the live board: only those after the game's last reset. */
export const sinceReset = (matches: Match[], gameId: string, resetAt?: number) =>
  resetAt ? matches.filter((m) => !(m.gameId === gameId && m.at <= resetAt)) : matches

/** Mock prompt for a mock community bot (only shown in an archived board). */
const mockPrompt = (id: string) => {
  const c = COMMUNITY.find((x) => x.id === id)
  return c ? `${c.blurb} Open strong, block every winning move, and take the draw when it is the best that is left.` : ''
}

/**
 * B5 steps 4 and 5: archive both boards into a new dated entry and start the live boards empty. Reads the current
 * state inside updateSocial, so it archives exactly what the boards show at that moment.
 */
export function resetLeaderboard(gameId: string, me: Me) {
  const bots = getBots()
  updateSocial((s) => {
    const at = Date.now()
    const resetAt = s.resets[gameId]
    const live = sinceReset(s.matches, gameId, resetAt)
    const hasReset = resetAt !== undefined
    const player = playerBoard(gameId, live, me, hasReset).map((r) => ({ ...r, history: playerHistory(r, gameId, live) }))
    const bot = botBoard(gameId, live, me, bots, hasReset).map((r) => ({
      ...r,
      history: botHistory(r, gameId, live, me),
      prompt: bots.find((b) => b.id === r.id)?.prompt ?? mockPrompt(r.id),
    }))
    const archive: Archive = { id: `archive-${at}`, gameId, at, player, bot }
    return { archives: [archive, ...s.archives], resets: { ...s.resets, [gameId]: at } }
  })
}

/** TEST: a game with no resets, archives or recorded matches: the plain B4 boards. */
export function clearBoardState(gameId: string) {
  updateSocial((s) => {
    const resets = { ...s.resets }
    delete resets[gameId]
    return { resets, archives: s.archives.filter((a) => a.gameId !== gameId), matches: s.matches.filter((m) => m.gameId !== gameId) }
  })
}

/** TEST: put a game back to a clean state, give it a played-in board, then reset it, leaving exactly one archive. */
export function seedArchivedBoard(gameId: string, me: Me) {
  clearBoardState(gameId)
  seedMatches(gameId, { w: 22, l: 8, d: 4 })
  resetLeaderboard(gameId, me)
}
