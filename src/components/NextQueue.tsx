import { Color } from '../game/types'
import useGameStore from '../store/gameStore'
import PuyoCell from './PuyoCell'

function MiniPair({ colors, dimIndex }: { colors: [Color, Color]; dimIndex: number }) {
  const cls = dimIndex > 0 ? `dimmed-${dimIndex}` : ''
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        opacity: dimIndex === 0 ? 1 : dimIndex === 1 ? 0.6 : 0.35,
        transition: 'all 0.2s',
      }}
    >
      <div className={`next-puyo ${cls}`}><PuyoCell color={colors[0]} /></div>
      <div className={`next-puyo ${cls}`}><PuyoCell color={colors[1]} /></div>
    </div>
  )
}

export default function NextQueue() {
  const nextPairs = useGameStore(s => s.nextPairs)

  return (
    <div className="panel-card">
      <div className="panel-label">Next</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
        {nextPairs.slice(0, 3).map((pair, i) => (
          <MiniPair key={i} colors={pair} dimIndex={i} />
        ))}
      </div>
    </div>
  )
}
