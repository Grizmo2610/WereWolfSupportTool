import type { ReactNode } from 'react'

export function StickyActions({ children }: { children: ReactNode }) {
  return (
    <div className="pt-28 lg:pt-6">
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:sticky lg:px-0 lg:pb-0">
        <div className="control-panel pointer-events-auto mx-auto grid max-w-3xl grid-cols-2 gap-2 rounded-2xl border p-2.5 lg:max-w-none lg:p-3">{children}</div>
      </div>
    </div>
  )
}
