import { useId } from 'react'

import { Button } from '../../components/Button.tsx'
import { uiText } from '../../content/ui.ts'
import { pickRandomName } from '../../online/names.ts'
import { NAME_MAX_LENGTH } from '../../online/protocol.ts'

export function NameField({ name, onChange, takenNames }: {
  name: string
  onChange: (name: string) => void
  takenNames: readonly string[]
}) {
  const { online } = uiText
  const id = useId()

  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-semibold">{online.name}</label>
      <div className="flex gap-2">
        <input id={id} name="player-name" className="online-input w-full" autoComplete="off" spellCheck={false}
          value={name} required maxLength={NAME_MAX_LENGTH} onChange={(event) => onChange(event.target.value)} />
        <Button tone="secondary" className="grid min-w-12 place-items-center px-0!" aria-label={online.random_name} title={online.random_name}
          onClick={() => {
            const randomName = pickRandomName([...takenNames, name]) ?? pickRandomName(takenNames)
            if (randomName) onChange(randomName)
          }}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="3" y="3" width="18" height="18" rx="4" />
            <path d="M8 8h.01m8 0h.01m-4 4h.01M8 16h.01m8 0h.01" strokeWidth="2.7" strokeLinecap="round" />
          </svg>
        </Button>
      </div>
    </div>
  )
}
