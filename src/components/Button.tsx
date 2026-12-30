import type { ButtonHTMLAttributes } from 'react'

type Tone = 'primary' | 'secondary' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone
}

export function Button({ tone = 'primary', className = '', type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={`app-button min-h-12 rounded-xl border px-5 py-3 text-base font-semibold transition-[color,background-color,border-color,scale] duration-150 ease-out enabled:active:scale-[0.98] disabled:cursor-not-allowed ${className}`}
      {...rest}
      data-tone={tone}
    />
  )
}
