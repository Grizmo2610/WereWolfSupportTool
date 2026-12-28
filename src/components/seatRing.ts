import type { CSSProperties } from 'react'

export const SPARSE_RING_LIMIT = 12
const TOP_SEATS = [0, 0.3, 0.6, 0.9]
const SIDE_SEATS = [-0.62, -0.31, 0, 0.31, 0.62]

function horizontalSeat(x: number, side: -1 | 1) {
  return { x, y: side * (1 - 0.1 * x ** 2) }
}

function rightSeat(y: number) {
  return { x: 1 - 0.12 * y ** 2, y }
}

const RIGHT_HALF = [
  ...TOP_SEATS.map((x) => horizontalSeat(x, -1)),
  ...SIDE_SEATS.map(rightSeat),
  ...TOP_SEATS.slice(1).reverse().map((x) => horizontalSeat(x, 1)),
]
const DENSE_RING = [...RIGHT_HALF, ...RIGHT_HALF.map(({ x, y }) => ({ x: -x, y: -y }))]

export function getSeatRingStyle(index: number, count: number): CSSProperties {
  const angle = index * 2 * Math.PI / count
  const { x, y } = count <= SPARSE_RING_LIMIT
    ? { x: Math.sin(angle), y: -Math.cos(angle) }
    : DENSE_RING[Math.round(index * DENSE_RING.length / count)]!

  return { '--seat-x': x.toFixed(4), '--seat-y': y.toFixed(4) } as CSSProperties
}
