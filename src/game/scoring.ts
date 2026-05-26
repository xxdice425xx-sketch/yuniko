import { Position } from './types'

const CHAIN_POWER = [0, 8, 16, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448, 480, 512]
const COLOR_BONUS = [0, 0, 3, 6, 12, 24]
const GROUP_BONUS = [0, 0, 0, 0, 0, 2, 3, 4, 5, 6, 7, 10]

export function calcScore(chainIndex: number, groups: Position[][]): number {
  const puyoCount = groups.reduce((sum, g) => sum + g.length, 0)
  const chainPower = CHAIN_POWER[Math.min(chainIndex, CHAIN_POWER.length - 1)]
  const colorCount = new Set(groups.map((_, i) => i)).size // approximate; board has color info
  const colorBonus = COLOR_BONUS[Math.min(colorCount, COLOR_BONUS.length - 1)]
  const groupBonus = groups.reduce((sum, g) => {
    return sum + GROUP_BONUS[Math.min(g.length, GROUP_BONUS.length - 1)]
  }, 0)

  const bonus = Math.max(1, chainPower + colorBonus + groupBonus)
  return puyoCount * 10 * bonus
}
