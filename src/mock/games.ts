// Mock games from Figma. Every public game is free, so there are no price fields (rule 4).
import century from '../assets/images/game-century-card-game.jpg'
import neonApex from '../assets/images/game-neon-apex.jpg'
import moonfang from '../assets/images/game-moonfang-motel.jpg'
import moss from '../assets/images/game-moss-and-mettle.jpg'
import belowTheWake from '../assets/images/game-below-the-wake.jpg'
import glassHorizon from '../assets/images/game-glass-horizon.jpg'
import spaceRace from '../assets/images/game-space-race.jpg'
import retroDungeon from '../assets/images/game-retro-dungeon.jpg'
import frogBandit from '../assets/images/game-frog-bandit.jpg'
import deepWithin from '../assets/images/game-deep-within.jpg'
import forest from '../assets/images/game-forest-of-mystery.jpg'
import speed from '../assets/images/game-requirement-for-speed.jpg'
import ticTacToe from '../assets/images/game-stalemate-tic-tac-toe.jpg'
import maze from '../assets/images/game-maze-labyrinth.jpg'
import pixelCrawl from '../assets/images/game-pixel-crawl.jpg'
import starlight from '../assets/images/collage-starlight.jpg'
import ember from '../assets/images/collage-ember.jpg'
import wildcode from '../assets/images/collage-wildcode.jpg'
import posterNeon from '../assets/images/poster-neon-apex.jpg'
import posterMoonfang from '../assets/images/poster-moonfang-motel.jpg'
import posterMoss from '../assets/images/poster-moss-and-mettle.jpg'
import posterBelow from '../assets/images/poster-below-the-wake.jpg'

export type LibraryRow = 'trending' | 'approved' | 'fresh'

export type Game = {
  id: string
  title: string
  description: string
  thumbnail: string
  /** Portrait art for the landing page's "Ranked and rising" row. */
  poster?: string
  creatorId: string
  /** Model shown on the landing poster row, e.g. "Claude". */
  model?: string
  genre: string
  mode: string
  plays: string
  rating: number
  ratingCount: number
  comments: number
  remixes: number
  approved?: boolean
  rows: LibraryRow[]
  /** Full build journey, in order. Guests only see the first lines of the first prompt (rule 6). */
  prompts: { text: string; date: string }[]
  /** Boost and Playbook item ids from src/mock/library.ts */
  builtWith: string[]
  remixedFrom?: string
  remixedInto?: string[]
}

const desc = 'A small description of what the game is...'

/** Generic build journey for games without a written one. */
const journey = (idea: string) => [
  { text: `Build me ${idea}`, date: 'Sep 12, 10:02 AM' },
  { text: 'Add a start screen, a score counter and a simple game-over screen.', date: 'Sep 12, 10:40 AM' },
  { text: 'Make the difficulty ramp up slowly and add sound effects for scoring.', date: 'Sep 13, 4:15 PM' },
  { text: 'Polish the art style and add a Human vs Bot mode with an easy bot.', date: 'Sep 14, 9:05 AM' },
]

type Base = Omit<Game, 'comments' | 'remixes' | 'prompts' | 'builtWith'> &
  Partial<Pick<Game, 'comments' | 'remixes' | 'prompts' | 'builtWith'>>

const g = (b: Base, idea: string): Game => ({
  comments: 12,
  remixes: 8,
  builtWith: ['card-shuffle', 'bot-decision-tree'],
  prompts: journey(idea),
  ...b,
})

export const games: Game[] = [
  g(
    {
      id: 'century',
      title: 'Century Card Game',
      description: 'A hidden-card cricket race to 100 runs for 2 to 6 players.',
      thumbnail: century,
      creatorId: 'nazar',
      model: 'Claude',
      genre: 'Cricket',
      mode: 'Human vs Bot',
      plays: '18.2K',
      rating: 4.7,
      ratingCount: 89,
      comments: 142,
      remixes: 234,
      approved: true,
      rows: ['trending', 'approved'],
      builtWith: ['card-shuffle', 'bot-decision-tree', 'sudden-death', 'cricket-scoring', 'hidden-card-patterns'],
      remixedInto: ['tic-tac-toe', 'space-race', 'speed'],
      prompts: [
        {
          text: 'Build me a cricket-inspired card game for 2 to 6 players. Everyone gets 5 cards, secretly picks one, and reveals together.',
          date: 'Sep 17, 8:50 PM',
        },
        {
          text: 'Give it a hidden card variant. If two or more players show the same score card, they are out of the turn. First to 100 runs wins.',
          date: 'Sep 17, 9:37 PM',
        },
        {
          text: "Add reveal and scoring mechanics, then add sabotage and boost action cards like 'Too Wide' or 'Free Hit' to affect the opponent's running score.",
          date: 'Sep 18, 3:25 PM',
        },
        { text: 'Add a bot opponent that avoids ties instead of chasing big scores.', date: 'Sep 18, 5:10 PM' },
        { text: 'Show a scorecard after every round, styled like a real cricket scoreboard.', date: 'Sep 19, 11:02 AM' },
      ],
    },
    '',
  ),
  g({ id: 'neon-apex', title: 'Neon Apex', description: desc, thumbnail: neonApex, poster: posterNeon, creatorId: 'pete', model: 'Claude', genre: 'Racing', mode: 'Human vs Bot', plays: '9.1K', rating: 4.5, ratingCount: 61, approved: true, rows: ['trending', 'fresh'] }, 'a neon cyber-racing game through a rainy city at night.'),
  g({ id: 'moonfang', title: 'Moonfang Motel', description: desc, thumbnail: moonfang, poster: posterMoonfang, creatorId: 'nazar', model: 'Gemini', genre: 'Puzzle', mode: 'Human vs Human', plays: '6.4K', rating: 4.2, ratingCount: 40, approved: true, rows: ['approved'] }, 'a spooky motel mystery where you solve one puzzle per room.'),
  g({ id: 'moss', title: 'Moss & Mettle', description: desc, thumbnail: moss, poster: posterMoss, creatorId: 'adamstar', model: 'GPT', genre: 'Platformer', mode: 'Human vs Bot', plays: '7.7K', rating: 4.6, ratingCount: 52, rows: ['trending'] }, 'a cozy crafting platformer starring a frog knight.'),
  g({ id: 'below-the-wake', title: 'Below the Wake', description: desc, thumbnail: belowTheWake, poster: posterBelow, creatorId: 'adamstar', model: 'GPT', genre: 'Arcade', mode: 'Human vs Bot', plays: '3.9K', rating: 4.1, ratingCount: 22, rows: ['trending'] }, 'a deep-sea horror game where you dive for treasure and avoid what lurks below.'),
  g({ id: 'tic-tac-toe', title: 'Stalemate Tic Tac Toe', description: desc, thumbnail: ticTacToe, creatorId: 'alex', genre: 'Strategy', mode: 'Human vs Bot', plays: '8.8K', rating: 4.5, ratingCount: 70, rows: ['trending'], remixedFrom: 'century' }, 'a tic tac toe variant where stalemates cost points.'),
  g({ id: 'space-race', title: 'Space Race', description: desc, thumbnail: spaceRace, creatorId: 'nazar', genre: 'Racing', mode: 'Human vs Human', plays: '5.0K', rating: 4.3, ratingCount: 33, approved: true, rows: ['approved'], remixedFrom: 'century' }, 'a two-player space racing game through a wormhole.'),
  g({ id: 'retro-dungeon', title: 'Retro Dungeon', description: desc, thumbnail: retroDungeon, creatorId: 'mazerunner', genre: 'Arcade', mode: 'Human vs Bot', plays: '4.4K', rating: 4.0, ratingCount: 27, approved: true, rows: ['approved'] }, 'a retro dungeon crawler with lava rooms.'),
  g({ id: 'deep-within', title: 'Deep Within', description: desc, thumbnail: deepWithin, creatorId: 'alex', genre: 'Arcade', mode: 'Human vs Bot', plays: '2.9K', rating: 4.0, ratingCount: 16, approved: true, rows: ['approved'] }, 'an underwater exploration game in sunken ruins.'),
  g({ id: 'speed', title: 'Requirement for Speed', description: desc, thumbnail: speed, creatorId: 'nazar', genre: 'Racing', mode: 'Human vs Human', plays: '3.3K', rating: 4.2, ratingCount: 20, rows: ['fresh'], remixedFrom: 'century' }, 'a street racing game in a neon city.'),
  g({ id: 'frog-bandit', title: 'The Frog Bandit', description: desc, thumbnail: frogBandit, creatorId: 'samantha', genre: 'Platformer', mode: 'Human vs Bot', plays: '1.8K', rating: 4.4, ratingCount: 12, rows: ['fresh'] }, 'a platformer where a frog steals treasure from a sleeping heron.'),
  g({ id: 'glass-horizon', title: 'Glass Horizon', description: desc, thumbnail: glassHorizon, creatorId: 'maya', genre: 'Puzzle', mode: 'Human vs Human', plays: '2.2K', rating: 3.9, ratingCount: 18, rows: ['fresh'] }, 'a calm puzzle game on a frozen glass lake.'),
  g({ id: 'forest', title: 'Forest of Mystery', description: desc, thumbnail: forest, creatorId: 'mazerunner', genre: 'Puzzle', mode: 'Human vs Bot', plays: '1.1K', rating: 3.8, ratingCount: 9, rows: ['fresh'] }, 'a forest maze with glowing portals.'),
  g({ id: 'maze', title: 'Maze Labyrinth', description: 'A procedural maze game with neon aesthetics and adaptive difficulty.', thumbnail: maze, creatorId: 'mazerunner', genre: 'Puzzle', mode: 'Human vs Bot', plays: '5.4K', rating: 4.7, ratingCount: 45, rows: [] }, 'an 8x8 procedural maze with neon corridors.'),
  g({ id: 'pixel-crawl', title: 'Pixel Crawl II', description: 'A grid-based dungeon crawler: fight monster swarms, loot chests and push one room deeper.', thumbnail: pixelCrawl, creatorId: 'sebastian', genre: 'Arcade', mode: 'Human vs Bot', plays: '9.8K', rating: 4.6, ratingCount: 58, rows: ['fresh'] }, 'a grid-based dungeon crawler where you fight monster swarms, loot chests for gold and gear, and push one room deeper before your HP runs out.'),
  g({ id: 'starlight', title: 'Starlight Drift', description: desc, thumbnail: starlight, creatorId: 'luna', genre: 'Arcade', mode: 'Human vs Human', plays: '18.2K', rating: 4.8, ratingCount: 120, rows: [] }, 'a space drifting game through an asteroid field.'),
  g({ id: 'ember-oak', title: 'Ember & Oak', description: desc, thumbnail: ember, creatorId: 'rowan', genre: 'Strategy', mode: 'Human vs Human', plays: '2.6K', rating: 4.3, ratingCount: 21, rows: [] }, 'a woodcut-style card battler with 31 collaborators.'),
  g({ id: 'wildcode', title: 'Wildcode', description: desc, thumbnail: wildcode, creatorId: 'soren', genre: 'Puzzle', mode: 'Human vs Bot', plays: '9.8K', rating: 4.4, ratingCount: 37, rows: [] }, 'a glowing jungle puzzle game.'),
]

export const gameById = (id: string) => games.find((x) => x.id === id)

// Grown to match the mock games (PM ruling): Strategy and Cricket added.
export const GENRES = ['Platformer', 'Puzzle', 'Strategy', 'Versus/Bot', 'Arcade', 'Card & Board', 'Cricket', 'Racing']
export const MODES = ['Human vs Human', 'Human vs Bot']

/** Mock leaderboard for the end-of-game screen: up to 20 ranked players, scrolls in its panel. */
export const leaderboard = (gameId: string) => {
  const names = [
    'samantha_design', 'alex_prod', 'cricket_fan_99', 'mazerunner', 'luna_kai',
    'promptwizard', 'sebastian', 'pete', 'adamstar', 'rowan_ash',
    'soren_voss', 'maya_zen', 'nova_byte', 'quinn_codes', 'retro_rae',
    'blockbuster_bo', 'echo_knight', 'trickshot_tia', 'combo_carl', 'glitch_gus',
  ]
  const base = gameId.length * 37
  return names.map((name, i) => ({ name, score: Math.max(60, 1200 + base - i * 42) }))
}
