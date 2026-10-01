/*
  B3 Play against a bot: who you can pick for a game.
  Two house bots are always there (the Validation Bot and Opponent Bot from C1's build pipeline, given a face).
  Community bots are the Live ones for this game: the user's own from B1/B2, plus a few made by other creators
  (mock, so the picker isn't only the house bots). The B4 Bot board ranks the same bots.
*/
import { useMemo } from 'react'
import { userById } from '../../mock/users'
import { useBots } from '../b1/botFlow'

export type Opponent = {
  id: string
  name: string
  kind: 'house' | 'community'
  blurb: string
  /** Community bots: who made it ("you" for the user's own). */
  by?: string
}

export const HOUSE_BOTS: Opponent[] = [
  { id: 'house-validation', name: 'Validation Bot', kind: 'house', blurb: 'The bot SNAP uses to test every game. Plays it by the book.' },
  { id: 'house-opponent', name: 'Opponent Bot', kind: 'house', blurb: 'The standard opponent. A fair match for most players.' },
]

export type Rec = { w: number; l: number; d: number }

type Community = Opponent & { gameId: string; creatorId: string; record: Rec }
const cm = (gameId: string, id: string, name: string, creatorId: string, blurb: string, w: number, l: number, d: number): Community => ({
  id: `community-${id}`,
  gameId,
  name,
  kind: 'community',
  creatorId,
  by: `@${userById(creatorId).handle}`,
  blurb,
  record: { w, l, d },
})

/**
 * Mock Live community bots by other creators, on the two demo games (records feed the B4 Bot board).
 * "Corner Crusher Jr" is a second bot by the same creator: the board only shows a creator's best.
 */
export const COMMUNITY: Community[] = [
  cm('tic-tac-toe', 'corner', 'Corner Crusher', 'mazerunner', 'Grabs the corners first, then goes for the win.', 40, 9, 5),
  cm('tic-tac-toe', 'wall', 'The Wall', 'samantha', 'Blocks everything and plays for the stalemate.', 34, 8, 14),
  cm('tic-tac-toe', 'fork', 'Fork Finder', 'alex', 'Sets up two threats at once.', 29, 12, 6),
  cm('tic-tac-toe', 'center', 'Center Stage', 'pete', 'Takes the middle and never lets go.', 25, 13, 8),
  cm('tic-tac-toe', 'mirror', 'Mirror Match', 'luna', 'Copies whatever you just did.', 21, 15, 9),
  cm('tic-tac-toe', 'slow', 'Slow Burn', 'rowan', 'Plays quietly and waits for a mistake.', 17, 14, 10),
  cm('tic-tac-toe', 'trap', 'Trap Setter', 'soren', 'Leaves an open square as bait.', 14, 16, 4),
  cm('tic-tac-toe', 'coin', 'Coin Flip', 'maya', 'Picks a random legal move.', 12, 20, 3),
  cm('tic-tac-toe', 'tenacious', 'Tenacious T', 'adamstar', 'Never resigns, even when it should.', 9, 18, 6),
  cm('tic-tac-toe', 'lucky', 'Lucky Draw', 'promptwizard', 'Aims for the draw every time.', 7, 9, 22),
  cm('tic-tac-toe', 'corner-jr', 'Corner Crusher Jr', 'mazerunner', 'The first version, before the fixes.', 5, 11, 2),
  cm('century', 'sweep', 'Sweep Bot', 'mazerunner', 'Plays fast and keeps its high cards for late.', 40, 10, 2),
  cm('century', 'patient', 'Patient Pete', 'pete', 'Waits for the opponent to make the first mistake.', 34, 11, 3),
  cm('century', 'counter', 'Card Counter', 'cricketfan', 'Tracks every card that has been played.', 29, 12, 4),
  cm('century', 'roller', 'High Roller', 'sebastian', 'Goes big early and hopes it lands.', 25, 15, 3),
  cm('century', 'hoarder', 'Hoarder', 'luna', 'Holds on to everything until the last turn.', 21, 14, 5),
  cm('century', 'bluff', 'Bluff Master', 'soren', 'Plays a weak card first on purpose.', 17, 16, 4),
  cm('century', 'steady', 'Steady Eddie', 'maya', 'Small, safe plays all game.', 14, 17, 2),
  cm('century', 'rush', 'Rush Hour', 'rowan', 'Ends the game as fast as it can.', 12, 18, 3),
  cm('century', 'late', 'Late Bloomer', 'adamstar', 'Weak start, strong finish.', 9, 19, 1),
  cm('century', 'doctor', 'Deck Doctor', 'alex', 'Fixes its hand before it plays.', 7, 14, 6),
]

export const communityFor = (gameId: string) => COMMUNITY.filter((c) => c.gameId === gameId)

/** House bots, then every community bot that is Live for this game (the user's own, then the mock ones). */
export function useOpponents(gameId: string): Opponent[] {
  const mine = useBots()
  return useMemo(
    () => [
      ...HOUSE_BOTS,
      ...mine
        .filter((b) => b.gameId === gameId && b.status === 'live')
        .map((b): Opponent => ({ id: b.id, name: b.name, kind: 'community', by: 'you', blurb: 'Your bot, live on this game.' })),
      ...communityFor(gameId),
    ],
    [mine, gameId],
  )
}

export type MatchResultKind = 'win' | 'loss' | 'draw'
export type Match = { gameId: string; botId: string; botName: string; result: MatchResultKind; at: number }

/** B3b: mock reasons (the brief says "picks a reason", no list given). */
export const BOT_REASONS = ['Cheated or broke the rules', "Didn't respond or froze", 'Inappropriate behaviour', 'Something else']
