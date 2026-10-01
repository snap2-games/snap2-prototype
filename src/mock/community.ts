// Community threads and comments (G1c, D2b, D3). Copy is from Figma frames 1:2052 and 43:2658.
import maze from '../assets/images/game-maze-labyrinth.jpg'
import neonBlocks from '../assets/images/post-neon-blocks.jpg'

export type Comment = {
  id: string
  authorId: string
  /** Set for comments the tester posts (the signed-in user). */
  authorName?: string
  time: string
  text: string
  upvotes: number
  replies?: Comment[]
}

export type Thread = {
  id: string
  authorId: string
  time: string
  title: string
  body: string
  tags: string[]
  image?: string
  /** Remixable prompt block shown on the thread page. */
  prompt?: string
  /** Game this thread is about (right-hand "About this game" card). */
  gameId?: string
  upvotes: number
  comments: Comment[]
  commentCount: number
}

export const threads: Thread[] = [
  {
    id: 'level-3-layout',
    authorId: 'mazerunner',
    time: '2 hours ago',
    title: 'Stuck on level 3 layout, can anyone give prompt parameters feedback?',
    body: "I am trying to restrict the procedural generation matrix to 8x8 but it keeps overflowing. Here's my layout rules script if anyone wants to check. I've tried adjusting the spawn density and corridor width parameters but the generator keeps creating dead-end clusters in the northeast quadrant.",
    tags: ['Showcase', 'Level design', 'Help'],
    image: maze,
    prompt:
      'Generate an 8x8 maze with procedural corridors, spawn density 0.4, min corridor width 2 tiles, limit dead-ends to 15%, force start position at (0,0) and exit at (7,7) with green glowing beacon visual styles...',
    gameId: 'maze',
    upvotes: 24,
    commentCount: 18,
    comments: [
      {
        id: 'c1',
        authorId: 'alex',
        time: '2 hours ago',
        text: "Have you tried setting the corridor_bias parameter to 0.7? I had the same overflow issue and that fixed the clustering. Here's my config: spawn_density 0.35, corridor_width 3, bias 0.7.",
        upvotes: 14,
        replies: [
          {
            id: 'c1r1',
            authorId: 'promptwizard',
            time: 'Just now',
            text: "Just tried it, the bias parameter completely solved the northeast clustering! Though now I'm getting wider corridors than intended. Any tips for keeping them tight?",
            upvotes: 3,
          },
        ],
      },
      {
        id: 'c2',
        authorId: 'samantha',
        time: '1 day ago',
        text: 'The 8x8 constraint might be too tight for procedural gen with those parameters. Consider bumping to 10x10 and using viewport cropping to display 8x8. I do this for all my maze games.',
        upvotes: 14,
      },
    ],
  },
  {
    id: 'century-1000-remixes',
    authorId: 'nazar',
    time: '2 hours ago',
    title: 'Century Card Game just hit 1,000 remixes!',
    body: 'Never expected this when I first prompted a simple card game. The community has taken it in directions I never imagined: cricket variants, racing card games, even a dating sim card game...',
    tags: ['Showcase', 'Help'],
    gameId: 'century',
    upvotes: 224,
    commentCount: 18,
    comments: [
      { id: 'c3', authorId: 'cricketfan', time: '1 hour ago', text: 'Century is the reason I started building on SNAP. Congrats!', upvotes: 9 },
    ],
  },
  {
    id: 'first-puzzle-game',
    authorId: 'promptwizard',
    time: '5 hours ago',
    title: 'Just shipped my first puzzle game using a single prompt!',
    body: 'Built this neon alignment block game inside SNAP. The prompt rules let players swap blocks dynamically using gravity tags. Highly recommend checking out the play link below!',
    tags: ['Prompting tips', 'Level design', 'Help'],
    image: neonBlocks,
    upvotes: 183,
    commentCount: 42,
    comments: [
      { id: 'c4', authorId: 'samantha', time: '3 hours ago', text: 'The gravity tags idea is clever. Did you need a Boost for the block physics?', upvotes: 6 },
    ],
  },
]

export const relatedThreads = [
  { title: 'Procedural dungeon generation tips', tag: 'Game mechanics' },
  { title: 'Best practices for 2D maze algorithms', tag: 'Level design' },
  { title: 'Neon visual style prompt breakdown', tag: 'Art and visuals' },
  { title: 'Spawn density vs. difficulty curve', tag: 'Art and visuals' },
]

/** Comments on Game Detail (1:2805). */
export const gameComments: Comment[] = [
  {
    id: 'g1',
    authorId: 'alex',
    time: '2 hours ago',
    text: 'This rule of matching score cards knocking players out completely changes the game. The sudden death tension is so real when playing Human vs Bot. Did you write the bot decision tree from scratch or use a Boost?',
    upvotes: 14,
    replies: [
      {
        id: 'g1r1',
        authorId: 'nazar',
        time: 'Just now',
        text: "Thanks Alex! I reused the Bot Decision Tree Boost from the Library and tuned it to avoid stalemates. Remix the game to see the exact prompt logic in the builder!",
        upvotes: 5,
      },
    ],
  },
  {
    id: 'g2',
    authorId: 'samantha',
    time: '1 day ago',
    text: "The visual style is so clean. I love how the 'Too Wide' card acts as a score penalty instead of just breaking flow. Awesome build.",
    upvotes: 14,
  },
]

export const threadById = (id: string) => threads.find((t) => t.id === id)
