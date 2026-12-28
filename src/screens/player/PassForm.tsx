import { useId, useState, type FormEvent, type ReactNode } from 'react'

import { Button } from '../../components/Button.tsx'

const PASS_MAX_LENGTH = 32

interface PassFormProps {
  name: string
  label: string
  hint: string
  submitLabel: string
  required?: boolean
  secondary?: ReactNode
  // resolves to a message when the pass is refused
  onSubmit: (pass: string) => Promise<string | undefined>
}

export function PassForm({ name, label, hint, submitLabel, required = false, secondary, onSubmit }: PassFormProps) {
  const [pass, setPass] = useState('')
  const [problem, setProblem] = useState<string>()
  const [busy, setBusy] = useState(false)
  const inputId = useId()
  const noteId = useId()

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    const refused = await onSubmit(pass).finally(() => setBusy(false))
    if (refused === undefined) return
    setProblem(refused)
    setPass('')
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col justify-center gap-5">
      <h1 className="font-display text-4xl font-extrabold wrap-anywhere">{name}</h1>
      <div>
        <label htmlFor={inputId} className="block text-lg font-semibold">{label}</label>
        <input
          id={inputId}
          value={pass}
          maxLength={PASS_MAX_LENGTH}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-describedby={noteId}
          aria-invalid={problem !== undefined}
          onCopy={(event) => event.preventDefault()}
          onCut={(event) => event.preventDefault()}
          onChange={(event) => setPass(event.target.value)}
          className="mt-2 min-h-14 w-full rounded-xl border border-line-strong bg-surface-2 px-4 text-xl [-webkit-text-security:disc]"
        />
        <p id={noteId} role={problem ? 'alert' : undefined} className={`mt-2 text-sm ${problem ? 'text-danger' : 'text-text-2'}`}>
          {problem ?? hint}
        </p>
      </div>
      <div className="grid gap-3">
        <Button type="submit" disabled={busy || (required && pass === '')}>{submitLabel}</Button>
        {secondary}
      </div>
    </form>
  )
}
