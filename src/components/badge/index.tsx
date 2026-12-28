import type { ReactNode } from 'react'

export type BadgeVariant = 'default' | 'outline' | 'muted' | 'primary' | 'success' | 'warning' | 'danger'
type BadgeSize = 'sm' | 'md' | 'lg'

type BadgeProps = {
  children: ReactNode
  variant?: BadgeVariant
  size?: BadgeSize
  icon?: ReactNode
  dot?: boolean
  onClick?: () => void
  className?: string
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-theme-surface text-main border border-theme-border',
  outline: 'bg-transparent text-main border border-theme-border',
  muted: 'bg-theme-surface/70 text-theme-text-muted border border-transparent',
  primary: 'bg-main text-theme-surface border border-transparent',
  success: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20',
  warning: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20',
  danger: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20'
}

const dotStyles: Record<BadgeVariant, string> = {
  default: 'bg-main',
  outline: 'bg-main',
  muted: 'bg-theme-text-muted',
  primary: 'bg-theme-surface',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500'
}

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'text-xs px-2.5 py-0.5 gap-1',
  md: 'text-xs px-3 py-1 gap-1.5',
  lg: 'text-sm px-4 py-1.5 gap-2'
}

const Badge = ({
  children,
  variant = 'default',
  size = 'md',
  icon,
  dot = false,
  onClick,
  className = ''
}: BadgeProps) => {
  const Component = onClick ? 'button' : 'span'

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-full font-medium whitespace-nowrap transition-colors ${variantStyles[variant]
        } ${sizeStyles[size]} ${onClick ? 'cursor-pointer hover:opacity-85 active:scale-[0.98]' : ''
        } ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotStyles[variant]}`} />}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </Component>
  )
}

export default Badge