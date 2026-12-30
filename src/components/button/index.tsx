import type { ComponentProps } from 'react'
import { AiOutlineLoading3Quarters } from 'react-icons/ai'

export type TButtonType = 'primary' | 'danger' | 'info' | 'success' | 'reset' | 'theme' | null

type ButtonProps = Omit<ComponentProps<'button'>, 'name'> & {
  isLoading?: boolean
  variant?: TButtonType
  isWidthFull?: boolean
  label?: React.ReactNode
}

const variantClasses: Record<Exclude<TButtonType, null>, string> = {
  theme: 'border-theme-accent bg-theme-accent text-theme-on-accent hover:bg-theme-accent-hover hover:border-theme-accent-hover',
  primary: 'border-theme-accent bg-theme-accent text-theme-on-accent hover:bg-theme-accent-hover hover:border-theme-accent-hover',
  danger: 'border-danger bg-danger text-white hover:opacity-90',
  info: 'border-info bg-info text-white hover:opacity-90',
  success: 'border-success bg-success text-white hover:opacity-90',
  reset: 'border-theme-border bg-theme-secondary text-theme-text hover:bg-theme-hover',
}

const baseClass =
  'transition-all duration-300 gap-1 border outline-none py-0.5 px-6 rounded-full cursor-pointer min-w-16 flex items-center justify-center ' +
  'hover:shadow-md disabled:bg-theme-hover disabled:border-theme-border disabled:text-theme-text-muted disabled:opacity-60 disabled:cursor-default disabled:shadow-none'

const Button = ({
  label,
  isWidthFull = false,
  variant = 'theme',
  disabled,
  isLoading,
  className,
  ...props
}: ButtonProps) => {
  const isDisabled = Boolean(disabled || isLoading)
  const variantClass = variantClasses[variant ?? 'reset']

  return (
    <button
      className={`${isWidthFull ? 'w-full' : 'w-fit'} ${baseClass} ${variantClass} ${className ?? ''}`}
      disabled={isDisabled}
      {...props}
    >
      {isLoading && <AiOutlineLoading3Quarters className="animate-spin" />}
      {label}
    </button>
  )
}

export default Button
