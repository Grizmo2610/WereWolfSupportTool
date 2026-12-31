import { useId } from 'react'

import { format } from '../content/format.ts'
import { uiText } from '../content/ui.ts'

const avatarUrls = import.meta.glob<string>('../../assets/avatars/avatar-*.svg', {
  eager: true, query: '?url', import: 'default',
})

export function AvatarImage({ avatar, size = 40 }: { avatar: number; size?: number }) {
  const file = 'avatar-' + String(avatar).padStart(2, '0') + '.svg'
  return <img className="rounded-full" src={avatarUrls['../../assets/avatars/' + file]} alt="" width={size} height={size} draggable={false} />
}

export function AvatarPicker({ value, onChange }: { value: number; onChange: (avatar: number) => void }) {
  const name = useId()
  const { online } = uiText
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 font-semibold">{online.avatar}</legend>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {Object.keys(avatarUrls).sort().map((file, index) => (
          <label key={file} className="relative block cursor-pointer">
            <input
              type="radio"
              name={name}
              value={index + 1}
              checked={index + 1 === value}
              onChange={() => onChange(index + 1)}
              aria-label={format(online.avatar_option, { number: index + 1 })}
              className="peer absolute inset-0 size-full cursor-pointer opacity-0"
            />
            <span className="grid min-h-12 place-items-center rounded-xl border border-line-strong bg-surface-2 p-1.5 hover:border-primary peer-checked:border-primary peer-checked:bg-primary/15 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
              <AvatarImage avatar={index + 1} size={52} />
              {index + 1 === value && (
                <span aria-hidden="true" className="pointer-events-none absolute top-0.5 right-1 text-sm font-bold text-primary">✓</span>
              )}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
