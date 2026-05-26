import React from 'react'
import { ROWS, COLS } from '../game/types'
import { canMove, movePair } from '../game/pair'
import useGameStore from '../store/gameStore'
import PuyoCell from './PuyoCell'

export default function GameBoard() {
  const board = useGameStore(s => s.board)
  const activePair = useGameStore(s => s.activePair)
  const popGroups = useGameStore(s => s.popGroups)
  const phase = useGameStore(s => s.phase)
  const chainCount = useGameStore(s => s.chainCount)

  // Compute ghost positions
  let ghostPair = activePair
  if (activePair) {
    let p = activePair
    while (canMove(board, p, 1, 0)) p = movePair(p, 1, 0)
    ghostPair = p
  }

  // Build set of popping positions for quick lookup
  const poppingSet = new Set(popGroups.flat().map(p => `${p.r},${p.c}`))

  // Build active/ghost cell maps
  const activeMap = new Map<string, { color: string; isGhost?: boolean }>()
  if (activePair) {
    const { pivot, satellite, colors } = activePair
    activeMap.set(`${pivot.r},${pivot.c}`, { color: colors[0] })
    activeMap.set(`${satellite.r},${satellite.c}`, { color: colors[1] })
  }
  if (ghostPair && activePair) {
    const gp = ghostPair.pivot
    const gs = ghostPair.satellite
    const ap = activePair.pivot
    const as_ = activePair.satellite
    if (gp.r !== ap.r || gp.c !== ap.c) {
      if (!activeMap.has(`${gp.r},${gp.c}`)) {
        activeMap.set(`${gp.r},${gp.c}`, { color: activePair.colors[0], isGhost: true })
      }
    }
    if (gs.r !== as_.r || gs.c !== as_.c) {
      if (!activeMap.has(`${gs.r},${gs.c}`)) {
        activeMap.set(`${gs.r},${gs.c}`, { color: activePair.colors[1], isGhost: true })
      }
    }
  }

  const cells: React.ReactElement[] = []
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const key = `${r},${c}`
      const active = activeMap.get(key)
      const boardCell = board[r][c]
      const popping = poppingSet.has(key)

      let content: JSX.Element | null = null
      if (active && !active.isGhost) {
        content = <PuyoCell color={active.color as never} />
      } else if (boardCell) {
        content = <PuyoCell color={boardCell.color} popping={popping} />
      } else if (active?.isGhost) {
        content = <PuyoCell color={active.color as never} ghost />
      }

      cells.push(
        <div className="board-cell" key={key}>
          {content}
        </div>,
      )
    }
  }

  return (
    <div className="board-wrap">
      {cells}
      {phase === 'chain-resolving' && chainCount > 0 && (
        <div className="chain-flash" />
      )}
    </div>
  )
}
