import type { ReactNode } from 'react'

export function PlayerGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">{children}</div>
}
