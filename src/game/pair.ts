import { Pair, Board, COLS, ROWS, Color, COLORS } from './types'
import { getCell } from './board'

const randColor = (): Color => COLORS[Math.floor(Math.random() * COLORS.length)]

export function generatePair(): [Color, Color] {
  return [randColor(), randColor()]
}

export function spawnPair(colors: [Color, Color]): Pair {
  return {
    pivot: { r: 1, c: 2 },
    satellite: { r: 0, c: 2 },
    colors,
  }
}

function isOccupied(board: Board, r: number, c: number): boolean {
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return true
  return board[r][c] !== null
}

export function canMove(board: Board, pair: Pair, dr: number, dc: number): boolean {
  const pr = pair.pivot.r + dr
  const pc = pair.pivot.c + dc
  const sr = pair.satellite.r + dr
  const sc = pair.satellite.c + dc
  return !isOccupied(board, pr, pc) && !isOccupied(board, sr, sc)
}

export function movePair(pair: Pair, dr: number, dc: number): Pair {
  return {
    ...pair,
    pivot: { r: pair.pivot.r + dr, c: pair.pivot.c + dc },
    satellite: { r: pair.satellite.r + dr, c: pair.satellite.c + dc },
  }
}

export function rotatePair(board: Board, pair: Pair, cw: boolean): Pair {
  const { pivot, satellite } = pair
  const dr = satellite.r - pivot.r
  const dc = satellite.c - pivot.c

  // Rotate 90° CW: (dr, dc) → (dc, -dr) | CCW: (dr, dc) → (-dc, dr)
  const [ndr, ndc] = cw ? [dc, -dr] : [-dc, dr]
  const nr = pivot.r + ndr
  const nc = pivot.c + ndc

  // Wall-kick: if rotation blocked, try shifting left/right
  const candidates: Pair[] = [
    { ...pair, satellite: { r: nr, c: nc } },
    { ...pair, pivot: { r: pivot.r, c: pivot.c + 1 }, satellite: { r: nr, c: nc + 1 } },
    { ...pair, pivot: { r: pivot.r, c: pivot.c - 1 }, satellite: { r: nr, c: nc - 1 } },
  ]

  for (const candidate of candidates) {
    const pr = candidate.pivot
    const sr = candidate.satellite
    if (
      pr.r >= 0 && pr.r < ROWS && pr.c >= 0 && pr.c < COLS &&
      sr.r >= 0 && sr.r < ROWS && sr.c >= 0 && sr.c < COLS &&
      !getCell(board, pr.r, pr.c) &&
      !getCell(board, sr.r, sr.c)
    ) {
      return candidate
    }
  }

  return pair // rotation blocked entirely
}

export function lockPair(board: Board, pair: Pair): Board {
  const next = board.map(row => [...row])
  const { pivot, satellite, colors } = pair
  if (pivot.r >= 0 && pivot.r < ROWS) next[pivot.r][pivot.c] = { color: colors[0] }
  if (satellite.r >= 0 && satellite.r < ROWS) next[satellite.r][satellite.c] = { color: colors[1] }
  return next
}
