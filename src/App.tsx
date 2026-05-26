import { useEffect, useRef } from 'react'
import useGameStore from './store/gameStore'
import GameBoard from './components/GameBoard'
import NextQueue from './components/NextQueue'
import ScorePanel from './components/ScorePanel'

export default function App() {
  const phase = useGameStore(s => s.phase)
  const score = useGameStore(s => s.score)
  const dropInterval = useGameStore(s => s.dropInterval)
  const startGame = useGameStore(s => s.startGame)
  const tick = useGameStore(s => s.tick)
  const moveLeft = useGameStore(s => s.moveLeft)
  const moveRight = useGameStore(s => s.moveRight)
  const softDrop = useGameStore(s => s.softDrop)
  const hardDrop = useGameStore(s => s.hardDrop)
  const rotateCW = useGameStore(s => s.rotateCW)
  const rotateCCW = useGameStore(s => s.rotateCCW)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const dropIntervalRef = useRef(dropInterval)
  dropIntervalRef.current = dropInterval

  // Game tick
  useEffect(() => {
    if (phase !== 'playing') {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(tick, dropInterval)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [phase, dropInterval, tick])

  // Keyboard input
  useEffect(() => {
    const downKeys = new Set<string>()
    let repeatTimers: Record<string, ReturnType<typeof setInterval>> = {}

    const startRepeat = (key: string, action: () => void) => {
      if (repeatTimers[key]) return
      action()
      repeatTimers[key] = setInterval(action, 80)
    }

    const stopRepeat = (key: string) => {
      if (repeatTimers[key]) {
        clearInterval(repeatTimers[key])
        delete repeatTimers[key]
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return
      downKeys.add(e.key)

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault()
          startRepeat('ArrowLeft', moveLeft)
          break
        case 'ArrowRight':
          e.preventDefault()
          startRepeat('ArrowRight', moveRight)
          break
        case 'ArrowDown':
          e.preventDefault()
          startRepeat('ArrowDown', softDrop)
          break
        case 'ArrowUp':
        case 'z':
        case 'Z':
          e.preventDefault()
          rotateCW()
          break
        case 'x':
        case 'X':
          e.preventDefault()
          rotateCCW()
          break
        case ' ':
          e.preventDefault()
          hardDrop()
          break
        case 'Enter':
          if (phase === 'idle' || phase === 'game-over') startGame()
          break
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      downKeys.delete(e.key)
      stopRepeat(e.key)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      Object.values(repeatTimers).forEach(clearInterval)
    }
  }, [phase, moveLeft, moveRight, softDrop, hardDrop, rotateCW, rotateCCW, startGame])

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
        <div className="game-title">YUNIKO</div>
        <div className="game-subtitle">ぷよぷよ</div>

        <div className="game-layout">
          {/* Top bar: score panels */}
          <div className="top-bar">
            <ScorePanel />
          </div>

          {/* Board row: board + next queue side by side */}
          <div className="board-row">
            <GameBoard />
            <div className="side-panel">
              <NextQueue />
              <div className="panel-card controls-hint">
                <div>← → move</div>
                <div><kbd>Z</kbd> / <kbd>X</kbd> rotate</div>
                <div><kbd>↓</kbd> drop</div>
                <div><kbd>Space</kbd> hard drop</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Start screen */}
      {phase === 'idle' && (
        <div className="overlay">
          <div className="overlay-title">YUNIKO</div>
          <div className="overlay-subtitle">ぷよぷよ — モダンパズル</div>
          <button className="btn" onClick={startGame}>
            Start Game
          </button>
        </div>
      )}

      {/* Game over screen */}
      {phase === 'game-over' && (
        <div className="overlay">
          <div className="overlay-title" style={{ fontSize: 'clamp(24px, 4vw, 48px)' }}>
            Game Over
          </div>
          <div className="overlay-subtitle">
            Score: {score.toLocaleString()}
          </div>
          <button className="btn" onClick={startGame}>
            Play Again
          </button>
        </div>
      )}
    </>
  )
}
