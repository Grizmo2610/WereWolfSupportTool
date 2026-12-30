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
        <footer className="pointer-events-none sticky bottom-0 z-20 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <div className="control-panel pointer-events-auto mx-auto max-w-3xl rounded-2xl border p-2.5 sm:p-3">{footer}</div>
        </footer>
      )}
    </div>
  )
}
