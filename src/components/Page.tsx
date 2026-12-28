import type { ReactNode } from 'react'

interface PageProps {
  children: ReactNode
  footer?: ReactNode
  backdrop?: ReactNode
}

export function Page({ children, footer, backdrop }: PageProps) {
  return (
    <div className={`flex min-h-dvh flex-col${backdrop ? ' relative isolate' : ''}`}>
      {backdrop}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6 sm:px-8">
        {children}
      </main>
      {footer && (
        <footer className="sticky bottom-0 z-20 border-t border-line bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto max-w-6xl">{footer}</div>
        </footer>
      )}
    </div>
  )
}
