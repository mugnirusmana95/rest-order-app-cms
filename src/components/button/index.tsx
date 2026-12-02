import type { ComponentProps } from 'react'
import { AiOutlineLoading3Quarters } from 'react-icons/ai'

type TButtonType = 'primary' | 'danger' | 'info' | 'success' | 'reset' | null

type ButtonProps = Omit<ComponentProps<'button'>, 'name'> & {
  isLoading?: boolean
  buttonType?: TButtonType
  isWidthFull?: boolean
  label?: string
}

const variantClasses: Record<Exclude<TButtonType, null>, string> = {
  primary: 'border-theme-accent bg-theme-accent text-theme-on-accent hover:bg-theme-accent-hover hover:border-theme-accent-hover',
  danger: 'border-danger bg-danger text-white hover:opacity-90',
  info: 'border-info bg-info text-white hover:opacity-90',
  success: 'border-success bg-success text-white hover:opacity-90',
  reset: 'border-theme-border bg-theme-secondary text-theme-text hover:bg-theme-hover',
}

const baseClass =
  'transition-all duration-300 gap-1 border outline-none p-2 rounded cursor-pointer min-w-16 flex items-center justify-center ' +
  'hover:shadow-md disabled:bg-theme-hover disabled:border-theme-border disabled:text-theme-text-muted disabled:opacity-60 disabled:cursor-default disabled:shadow-none'

const Button = ({
  label,
  isWidthFull = false,
  buttonType = 'success',
  disabled,
  isLoading,
  className,
  ...props
}: ButtonProps) => {
  const isDisabled = Boolean(disabled || isLoading)
  const variant = variantClasses[buttonType ?? 'reset']

  return (
    <button
      className={`${isWidthFull ? 'w-full' : 'w-fit'} ${baseClass} ${variant} ${className ?? ''}`}
      disabled={isDisabled}
      {...props}
    >
      {isLoading && <AiOutlineLoading3Quarters className="animate-spin" />}
      {label}
    </button>
  )
}

export default Button
