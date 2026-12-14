import type { ComponentProps, ReactNode, Ref } from 'react'
import { Controller, useFormContext, type UseFormReturn } from 'react-hook-form'

type TToggleTheme =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'

type TToggleSize = 'sm' | 'md' | 'lg'

type FormToggleProps = Omit<
  ComponentProps<'input'>,
  'type' | 'name' | 'checked' | 'onChange' | 'size'
> & {
  name?: string
  label?: string
  description?: string
  error?: string
  checked?: boolean
  theme?: TToggleTheme
  size?: TToggleSize
  labelPosition?: 'left' | 'right'
  iconOn?: ReactNode
  iconOff?: ReactNode
  onChange?: (checked: boolean) => void
  inputRef?: Ref<HTMLInputElement>
}

const themeClasses: Record<
  TToggleTheme,
  { trackOn: string; hover: string; thumbOn: string }
> = {
  primary: {
    trackOn: 'border-theme-accent bg-theme-accent',
    hover: 'hover:border-theme-accent',
    thumbOn: 'bg-theme-on-accent text-theme-accent',
  },
  secondary: {
    trackOn: 'border-theme-text-secondary bg-theme-text-secondary',
    hover: 'hover:border-theme-text-secondary',
    thumbOn: 'bg-theme-surface text-theme-text-secondary',
  },
  success: {
    trackOn: 'border-success bg-success',
    hover: 'hover:border-success',
    thumbOn: 'bg-white text-success',
  },
  warning: {
    trackOn: 'border-warning bg-warning',
    hover: 'hover:border-warning',
    thumbOn: 'bg-white text-warning',
  },
  danger: {
    trackOn: 'border-danger bg-danger',
    hover: 'hover:border-danger',
    thumbOn: 'bg-white text-danger',
  },
  info: {
    trackOn: 'border-info bg-info',
    hover: 'hover:border-info',
    thumbOn: 'bg-white text-info',
  },
}

const sizeClasses: Record<
  TToggleSize,
  { track: string; thumb: string; translate: string }
> = {
  sm: {
    track: 'h-5 w-9 p-[3px]',
    thumb: 'h-3.5 w-3.5',
    translate: 'translate-x-4',
  },
  md: {
    track: 'h-6 w-11 p-[3px]',
    thumb: 'h-4.5 w-4.5',
    translate: 'translate-x-5',
  },
  lg: {
    track: 'h-7 w-14 p-[3px]',
    thumb: 'h-5.5 w-5.5',
    translate: 'translate-x-7',
  },
}

const BaseToggle = ({
  name,
  label,
  description,
  error,
  checked = false,
  disabled = false,
  required = false,
  theme = 'primary',
  size = 'md',
  labelPosition = 'right',
  iconOn,
  iconOff,
  onChange,
  className,
  inputRef,
  ...props
}: FormToggleProps) => {
  const id = props.id ?? name
  const selectedTheme = themeClasses[theme]
  const selectedSize = sizeClasses[size]

  const trackClass = disabled
    ? 'border-theme-border bg-theme-hover opacity-60'
    : checked
      ? selectedTheme.trackOn
      : `border-theme-border bg-theme-secondary ${selectedTheme.hover}`

  const thumbClass = disabled
    ? 'bg-theme-surface text-theme-text-muted'
    : checked
      ? selectedTheme.thumbOn
      : 'bg-theme-surface text-theme-text-secondary'

  const labelContent = (label || description) && (
    <div className="flex flex-col">
      {label && (
        <span
          className={`text-sm font-medium transition-colors duration-300 ${disabled
            ? 'text-theme-text-muted'
            : error
              ? 'text-danger'
              : 'text-theme-text'
            }`}
        >
          {label} {required && <span className="text-danger">*</span>}
        </span>
      )}

      {description && (
        <span className="text-xs text-theme-text-muted transition-colors duration-300">
          {description}
        </span>
      )}
    </div>
  )

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className={`flex w-fit items-center gap-2.5 select-none ${disabled ? 'cursor-default' : 'cursor-pointer'
          }`}
      >
        {labelPosition === 'left' && labelContent}

        <div
          className={`relative inline-flex shrink-0 items-center rounded-full border transition-colors duration-300 focus-within:ring-2 focus-within:ring-theme-accent/40 ${selectedSize.track} ${trackClass} ${error && !disabled ? 'border-danger!' : ''}`}
        >
          <span
            className={`pointer-events-none flex items-center justify-center rounded-full shadow-sm transition-all duration-300 ${selectedSize.thumb} ${thumbClass} ${checked ? selectedSize.translate : 'translate-x-0'}`}
          >
            {checked ? iconOn : iconOff}
          </span>

          <input
            {...props}
            id={id}
            ref={inputRef}
            name={name}
            type="checkbox"
            role="switch"
            aria-checked={checked}
            checked={checked}
            disabled={disabled}
            onChange={(e) => onChange?.(e.target.checked)}
            className={`absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-default ${className ?? ''}`}
          />
        </div>

        {labelPosition === 'right' && labelContent}
      </label>

      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
}

const FormToggle = ({ name, error, ...props }: FormToggleProps) => {
  const form = useFormContext() as UseFormReturn | null

  if (!form || !name) {
    return <BaseToggle name={name} error={error} {...props} />
  }

  return (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <BaseToggle
          {...props}
          inputRef={field?.ref}
          name={name}
          checked={!!field.value}
          onChange={field.onChange}
          error={fieldState.error?.message ?? error}
        />
      )}
    />
  )
}

export default FormToggle
