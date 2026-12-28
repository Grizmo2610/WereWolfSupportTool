import type { ReactNode } from 'react'

export function StickyActions({ children }: { children: ReactNode }) {
  return (
    <div className="pt-28 lg:pt-6">
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8 lg:sticky lg:rounded-xl lg:border lg:px-4 lg:pb-3">
        <div className="grid grid-cols-2 gap-3">{children}</div>
      </div>
    </div>
  )
}
