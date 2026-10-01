// Boosts and Playbooks items (G1b, D4). These can be free or paid, so price UI is allowed here (rule 4).
export type LibraryItem = {
  id: string
  kind: 'skill' | 'knowledge'
  title: string
  /** One genre from the games' genre list (GENRES), so the Discover genre filter works on every tab. */
  genre: string
  /** Free-form tags for what the item does (e.g. "Physics engine"), matched by search. */
  tags: string[]
  authorId: string
  /** "What it covers and how it helps" (G1b step 4). Never the full content. */
  covers: string[]
  helps: string
  /** 0 = free. Only SNAP-made items are paid for now (creator uploads are free, D4d). Prices are placeholders. */
  price: number
  usedIn: number
  snapMade?: boolean
  /** Rating (D2-style, averaged with the user's own via averageWith) and when it last changed. Mock data. */
  rating: number
  ratingCount: number
  updated: string
}

export const libraryItems: LibraryItem[] = [
  {
    id: 'card-shuffle',
    kind: 'skill',
    title: 'Card Shuffle & Deal Engine',
    genre: 'Card & Board',
    tags: ['Card logic', 'Shuffling', 'Multiplayer'],
    authorId: 'nazar',
    covers: ['Shuffling and dealing hands of any size', 'Hidden hands and simultaneous reveals', 'Reshuffling between rounds'],
    helps: 'Skip rebuilding deck logic for every card game. SNAP wires it into your build so cards behave the same way every time.',
    price: 0,
    usedIn: 214,
    rating: 4.8,
    ratingCount: 62,
    updated: 'Sep 20, 2026',
  },
  {
    id: 'bot-decision-tree',
    kind: 'skill',
    title: 'Bot Decision Tree',
    genre: 'Strategy',
    tags: ['Bot opponent', 'Difficulty presets', 'Turn-based'],
    authorId: 'promptwizard',
    covers: ['A tunable bot opponent for turn-based games', 'Easy, medium and hard presets', 'Avoiding stalemates'],
    helps: 'Gives your game a Human vs Bot mode without writing opponent logic from scratch.',
    price: 4,
    usedIn: 389,
    snapMade: true,
    rating: 4.6,
    ratingCount: 104,
    updated: 'Sep 24, 2026',
  },
  {
    id: 'sudden-death',
    kind: 'skill',
    title: 'Sudden Death Resolution',
    genre: 'Card & Board',
    tags: ['Tie-breaks', 'Scoring', 'Match rules'],
    authorId: 'cricketfan',
    covers: ['Tie-break rounds', 'Knock-out rules when players match'],
    helps: 'Settles ties cleanly so matches always end with a winner.',
    price: 0,
    usedIn: 76,
    rating: 4.4,
    ratingCount: 19,
    updated: 'Sep 8, 2026',
  },
  {
    id: 'cricket-scoring',
    kind: 'knowledge',
    title: 'Cricket Scoring Conventions',
    genre: 'Cricket',
    tags: ['Cricket', 'Scoring', 'Scorecards'],
    authorId: 'cricketfan',
    covers: ['Runs, wickets and overs', 'Common formats: T10, T20, ODI and Test', 'Scorecard layouts players expect'],
    helps: 'Makes cricket games feel right to cricket fans, without you having to explain the sport to SNAP.',
    price: 0,
    usedIn: 58,
    rating: 4.9,
    ratingCount: 31,
    updated: 'Sep 15, 2026',
  },
  {
    id: 'hidden-card-patterns',
    kind: 'knowledge',
    title: 'Tabletop Hidden-Card Patterns',
    genre: 'Card & Board',
    tags: ['Hidden information', 'Bluffing', 'Balance'],
    authorId: 'nazar',
    covers: ['Bluffing and hidden information', 'Simultaneous reveal timing', 'Balancing luck against skill'],
    helps: 'A design reference SNAP uses to suggest fair hidden-card rules for your game.',
    price: 6,
    usedIn: 41,
    snapMade: true,
    rating: 4.3,
    ratingCount: 14,
    updated: 'Sep 18, 2026',
  },
  {
    id: 'procedural-mazes',
    kind: 'knowledge',
    title: 'Procedural Maze Generation',
    genre: 'Puzzle',
    tags: ['Level generation', 'Mazes', 'Difficulty scaling'],
    authorId: 'mazerunner',
    covers: ['Grid mazes with guaranteed exits', 'Corridor width and dead-end limits', 'Difficulty that scales with maze size'],
    helps: 'Stops generated levels from overflowing or trapping players.',
    price: 0,
    usedIn: 97,
    snapMade: true,
    rating: 4.5,
    ratingCount: 27,
    updated: 'Sep 22, 2026',
  },
]

/** Search text for an item: title, genre, tags and summary (D1 search on the Boosts and Playbooks tabs). */
export const itemText = (i: LibraryItem) => `${i.title} ${i.genre} ${i.tags.join(' ')} ${i.helps}`.toLowerCase()

export const itemById = (id: string) => libraryItems.find((i) => i.id === id)
export const priceLabel = (price: number) => (price === 0 ? 'Free' : `$${price}`)
