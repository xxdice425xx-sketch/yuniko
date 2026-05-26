import { ROWS, COLS, Board, Cell, Position } from './types'

export function createEmptyBoard(): Board {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null))
}

export function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)))
}

export function isInBounds(r: number, c: number): boolean {
  return r >= 0 && r < ROWS && c >= 0 && c < COLS
}

export function getCell(board: Board, r: number, c: number): Cell | null {
  if (!isInBounds(r, c)) return null
  return board[r][c]
}

export function setCell(board: Board, r: number, c: number, cell: Cell | null): void {
  if (isInBounds(r, c)) board[r][c] = cell
}

export function applyGravity(board: Board): Board {
  const next = createEmptyBoard()
  for (let c = 0; c < COLS; c++) {
    const column: Cell[] = []
    for (let r = 0; r < ROWS; r++) {
      if (board[r][c]) column.push(board[r][c]!)
    }
    for (let i = 0; i < column.length; i++) {
      next[ROWS - column.length + i][c] = column[i]
    }
  }
  return next
}

export function findGroups(board: Board): Position[][] {
  const visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false))
  const groups: Position[][] = []

  const neighbors = (r: number, c: number): Position[] =>
    [
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ]
      .filter(([nr, nc]) => isInBounds(nr, nc))
      .map(([nr, nc]) => ({ r: nr, c: nc }))

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (visited[r][c] || !board[r][c]) continue
      const color = board[r][c]!.color
      const group: Position[] = []
      const queue: Position[] = [{ r, c }]
      visited[r][c] = true

      while (queue.length > 0) {
        const cur = queue.shift()!
        group.push(cur)
        for (const n of neighbors(cur.r, cur.c)) {
          if (!visited[n.r][n.c] && board[n.r][n.c]?.color === color) {
            visited[n.r][n.c] = true
            queue.push(n)
          }
        }
      }
      groups.push(group)
    }
  }

  return groups.filter(g => g.length >= 4)
}

export function popGroups(board: Board, groups: Position[][]): Board {
  const next = cloneBoard(board)
  for (const group of groups) {
    for (const { r, c } of group) {
      next[r][c] = null
    }
  }
  return next
}

export function isBoardFull(board: Board): boolean {
  return board[0].some(cell => cell !== null) || board[1].some(cell => cell !== null)
}
