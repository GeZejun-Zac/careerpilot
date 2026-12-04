import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'inverse' | 'heroGhost'
type Size = 'sm' | 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  primary:
    'btn-primary text-white focus-visible:ring-action/35 focus-visible:ring-offset-canvas',
  secondary:
    'border border-action/25 bg-transparent text-action hover:border-action/45 hover:bg-action/[0.05] focus-visible:ring-action/30 focus-visible:ring-offset-canvas',
  outline:
    'border border-line bg-transparent text-ink-soft hover:border-action/35 hover:bg-action/[0.04] hover:text-action focus-visible:ring-action/25 focus-visible:ring-offset-canvas',
  ghost:
    'text-ink-muted hover:bg-canvas-deep/70 hover:text-ink focus-visible:ring-action/25 focus-visible:ring-offset-canvas',
  danger:
    'btn-danger bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500/35 focus-visible:ring-offset-canvas',
  inverse:
    'btn-soft text-action focus-visible:ring-white/50 focus-visible:ring-offset-landing-navy',
  heroGhost:
    'border border-white/30 bg-transparent text-white hover:border-white/50 hover:bg-white/10 focus-visible:ring-white/50 focus-visible:ring-offset-landing-navy',
}

const SIZES: Record<Size, string> = {
  sm: 'h-8 gap-1.5 px-3 text-[11px]',
  md: 'h-10 gap-2 px-4 text-[12.5px]',
  lg: 'h-12 gap-2 px-6 text-[14px]',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'lg',
  icon,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`btn whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}
