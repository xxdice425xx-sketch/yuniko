import useGameStore from '../store/gameStore'

const LEVEL_CHAINS = 20

export default function ScorePanel() {
  const score = useGameStore(s => s.score)
  const level = useGameStore(s => s.level)
  const chainCount = useGameStore(s => s.chainCount)
  const totalChains = useGameStore(s => s.totalChains)

  const progress = (totalChains % LEVEL_CHAINS) / LEVEL_CHAINS

  return (
    <>
      <div className="panel-card" style={{ flex: 1 }}>
        <div className="panel-label">Score</div>
        <div className="panel-value" style={{ fontSize: 18 }}>{score.toLocaleString()}</div>
      </div>

      <div className="panel-card" style={{ flex: 0, minWidth: 64 }}>
        <div className="panel-label">Lv.</div>
        <div className="panel-value" style={{ fontSize: 18 }}>{level}</div>
        <div className="level-bar">
          <div className="level-bar-fill" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>

      {chainCount > 0 && (
        <div className="panel-card" style={{ flex: 0, minWidth: 70 }}>
          <div className="panel-label">Chain</div>
          <div className="panel-value" style={{ fontSize: 18 }}>{chainCount}×</div>
        </div>
      )}
    </>
  )
}
