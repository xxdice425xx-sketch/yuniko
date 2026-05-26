import { create } from 'zustand'
import { Board, Pair, Color, Phase, Position } from '../game/types'
import { createEmptyBoard, applyGravity, findGroups, popGroups as popBoard, isBoardFull } from '../game/board'
import { generatePair, spawnPair, canMove, movePair, rotatePair, lockPair } from '../game/pair'
import { calcScore } from '../game/scoring'

const INIT_INTERVAL = 800
const MIN_INTERVAL = 80
const LEVEL_CHAINS = 20

interface GameStore {
  board: Board
  activePair: Pair | null
  nextPairs: [Color, Color][]
  score: number
  level: number
  chainCount: number
  totalChains: number
  phase: Phase
  popGroups: Position[][]
  dropInterval: number

  startGame: () => void
  tick: () => void
  moveLeft: () => void
  moveRight: () => void
  softDrop: () => void
  hardDrop: () => void
  rotateCW: () => void
  rotateCCW: () => void
  resolveChains: () => Promise<void>
  _land: () => void
  _spawnNext: () => void
}

function makePairs(count: number): [Color, Color][] {
  return Array.from({ length: count }, () => generatePair())
}

const useGameStore = create<GameStore>((set, get) => ({
  board: createEmptyBoard(),
  activePair: null,
  nextPairs: makePairs(3),
  score: 0,
  level: 1,
  chainCount: 0,
  totalChains: 0,
  phase: 'idle',
  popGroups: [],
  dropInterval: INIT_INTERVAL,

  startGame: () => {
    const nextPairs = makePairs(3)
    const pair = spawnPair(nextPairs[0])
    set({
      board: createEmptyBoard(),
      activePair: pair,
      nextPairs: [...nextPairs.slice(1), generatePair()],
      score: 0,
      level: 1,
      chainCount: 0,
      totalChains: 0,
      phase: 'playing',
      popGroups: [],
      dropInterval: INIT_INTERVAL,
    })
  },

  tick: () => {
    const { board, activePair, phase } = get()
    if (phase !== 'playing' || !activePair) return

    if (canMove(board, activePair, 1, 0)) {
      set({ activePair: movePair(activePair, 1, 0) })
    } else {
      get()._land()
    }
  },

  moveLeft: () => {
    const { board, activePair, phase } = get()
    if (phase !== 'playing' || !activePair) return
    if (canMove(board, activePair, 0, -1)) {
      set({ activePair: movePair(activePair, 0, -1) })
    }
  },

  moveRight: () => {
    const { board, activePair, phase } = get()
    if (phase !== 'playing' || !activePair) return
    if (canMove(board, activePair, 0, 1)) {
      set({ activePair: movePair(activePair, 0, 1) })
    }
  },

  softDrop: () => {
    const { board, activePair, phase } = get()
    if (phase !== 'playing' || !activePair) return
    if (canMove(board, activePair, 1, 0)) {
      set({ activePair: movePair(activePair, 1, 0), score: get().score + 1 })
    } else {
      get()._land()
    }
  },

  hardDrop: () => {
    const { board, activePair, phase } = get()
    if (phase !== 'playing' || !activePair) return
    let pair = activePair
    let dropped = 0
    while (canMove(board, pair, 1, 0)) {
      pair = movePair(pair, 1, 0)
      dropped++
    }
    set({ activePair: pair, score: get().score + dropped * 2 })
    get()._land()
  },

  rotateCW: () => {
    const { board, activePair, phase } = get()
    if (phase !== 'playing' || !activePair) return
    set({ activePair: rotatePair(board, activePair, true) })
  },

  rotateCCW: () => {
    const { board, activePair, phase } = get()
    if (phase !== 'playing' || !activePair) return
    set({ activePair: rotatePair(board, activePair, false) })
  },

  resolveChains: async () => {
    const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

    let { board, totalChains, score } = get()
    let chainIndex = 0
    set({ phase: 'chain-resolving' })

    while (true) {
      const groups = findGroups(board)
      if (groups.length === 0) break

      set({ popGroups: groups })
      await sleep(400)

      board = popBoard(board, groups)
      board = applyGravity(board)

      const gained = calcScore(chainIndex, groups)
      score += gained
      chainIndex++
      totalChains += groups.length

      const newLevel = Math.floor(totalChains / LEVEL_CHAINS) + 1
      const dropInterval = Math.max(MIN_INTERVAL, INIT_INTERVAL - (newLevel - 1) * 50)

      set({ board, score, totalChains, level: newLevel, dropInterval, popGroups: [] })
      await sleep(200)
    }

    set({ chainCount: chainIndex > 0 ? chainIndex : get().chainCount })
    get()._spawnNext()
  },

  // internal helpers — not exposed on the type but needed
  _land: () => {
    const { board, activePair } = get()
    if (!activePair) return

    const landed = lockPair(board, activePair)
    const gravBoard = applyGravity(landed)

    if (isBoardFull(gravBoard)) {
      set({ board: gravBoard, activePair: null, phase: 'game-over' })
      return
    }

    set({ board: gravBoard, activePair: null, phase: 'dropping' })
    get().resolveChains()
  },

  _spawnNext: () => {
    const { board } = get()
    const [first, ...rest] = get().nextPairs
    const pair = spawnPair(first)

    if (isBoardFull(board)) {
      set({ phase: 'game-over' })
      return
    }

    set({
      activePair: pair,
      nextPairs: [...rest, generatePair()],
      phase: 'playing',
    })
  },
} as GameStore))

export default useGameStore
