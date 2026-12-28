import type { ReactNode } from 'react'

interface HandoverMessageProps {
  label: string
  name: string
  children: ReactNode
}

export function HandoverMessage({ label, name, children }: HandoverMessageProps) {
  return (
    <section className="flex flex-1 flex-col text-center">
      <h1 className="my-auto py-8">
        <span className="block text-xl text-text-2">{label}</span>
        <span className="mt-2 block font-display text-5xl font-extrabold text-balance wrap-anywhere">{name}</span>
      </h1>
      <div className="pb-[max(1rem,env(safe-area-inset-bottom))]">{children}</div>
    </section>
  )
}
