import { Color } from '../game/types'

interface Props {
  color: Color
  popping?: boolean
  ghost?: boolean
}

export default function PuyoCell({ color, popping, ghost }: Props) {
  const cls = ['puyo', color, popping ? 'popping' : '', ghost ? 'ghost' : '']
    .filter(Boolean)
    .join(' ')

  return <div className={cls} />
}
