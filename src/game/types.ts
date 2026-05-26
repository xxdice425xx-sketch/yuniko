export const COLS = 6
export const ROWS = 12
export const HIDDEN_ROWS = 2 // rows above the visible board

export type Color = 'red' | 'blue' | 'green' | 'yellow' | 'purple'
export const COLORS: Color[] = ['red', 'blue', 'green', 'yellow', 'purple']

export interface Cell {
  color: Color
  popping?: boolean
}

export type Board = (Cell | null)[][]

export interface Position {
  r: number
  c: number
}

export interface Pair {
  pivot: Position
  satellite: Position
  colors: [Color, Color]
}

export type Phase =
  | 'idle'
  | 'playing'
  | 'dropping'
  | 'chain-resolving'
  | 'game-over'

export interface GameState {
  board: Board
  activePair: Pair | null
  nextPairs: [Color, Color][]
  score: number
  level: number
  chainCount: number
  totalChains: number
  phase: Phase
  popGroups: Position[][]
}
