import type { ButtonHTMLAttributes } from 'react'

type Tone = 'primary' | 'secondary' | 'danger'

const toneClasses: Record<Tone, string> = {
  primary: 'bg-primary text-night hover:bg-primary/90',
  secondary: 'border border-line-strong bg-elevated text-text hover:bg-surface-2',
  danger: 'border border-danger bg-danger/10 text-danger hover:bg-danger/20',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone
}

export function Button({ tone = 'primary', className = '', type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={`min-h-12 rounded-xl px-5 py-3 text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:border disabled:border-line disabled:bg-surface-2 disabled:text-text-2/75 ${toneClasses[tone]} ${className}`}
      {...rest}
    />
  )
}
