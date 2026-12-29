
import { type Ref, type ComponentProps } from 'react'
import { Controller, useFormContext, type UseFormReturn } from 'react-hook-form'
import { HiOutlineCheck } from 'react-icons/hi'

type TCheckboxTheme =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'

type FormCheckboxProps = Omit<
  ComponentProps<'input'>,
  'type' | 'name' | 'checked' | 'onChange'
> & {
  circle?: boolean
  name?: string
  label?: React.ReactNode
  labelInvert?: boolean
  error?: string
  checked?: boolean
  theme?: TCheckboxTheme
  onChange?: (checked: boolean) => void
  inputRef?: Ref<HTMLInputElement>
}

const themeClasses: Record<TCheckboxTheme, { checked: string; hover: string; checkIcon: string }> = {
  primary: {
    checked: 'border-theme-accent bg-theme-accent',
    hover: 'hover:border-theme-accent',
    checkIcon: 'text-theme-on-accent',
  },
  secondary: {
    checked: 'border-theme-text-secondary bg-theme-text-secondary',
    hover: 'hover:border-theme-text-secondary',
    checkIcon: 'text-theme-surface',
  },
  success: {
    checked: 'border-success bg-success',
    hover: 'hover:border-success',
    checkIcon: 'text-white',
  },
  warning: {
    checked: 'border-warning bg-warning',
    hover: 'hover:border-warning',
    checkIcon: 'text-white',
  },
  danger: {
    checked: 'border-danger bg-danger',
    hover: 'hover:border-danger',
    checkIcon: 'text-white',
  },
  info: {
    checked: 'border-info bg-info',
    hover: 'hover:border-info',
    checkIcon: 'text-white',
  },
}

const BaseCheckbox = ({
  name,
  label,
  labelInvert = false,
  error,
  checked = false,
  disabled = false,
  required = false,
  theme = 'primary',
  onChange,
  circle,
  className,
  inputRef,
  ...props
}: FormCheckboxProps) => {
  const id = props.id ?? name
  const selectedTheme = themeClasses[theme]

  const checkboxClass = disabled
    ? 'border-theme-border bg-theme-hover opacity-60'
    : checked
      ? selectedTheme.checked
      : `border-theme-border bg-theme-surface ${selectedTheme.hover}`

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className={`flex w-fit items-center gap-2 ${disabled ? 'cursor-default' : 'cursor-pointer'}`}
      >
        <div
          className={`relative flex h-5 w-5 shrink-0 items-center justify-center ${circle ? 'rounded-full' : 'rounded'} border transition-colors duration-300 focus-within:ring-2 focus-within:ring-theme-accent/40 ${checkboxClass
            } ${error && !disabled ? 'border-danger! focus-within:ring-danger/40' : ''}`}
        >
          <HiOutlineCheck
            className={`transition-all duration-300 ${disabled
              ? 'text-theme-text-muted'
              : selectedTheme.checkIcon
              } ${checked ? 'opacity-100' : 'opacity-0'}`}
          />

          <input
            {...props}
            id={id}
            ref={inputRef}
            name={name}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={(e) => onChange?.(e.target.checked)}
            className={`absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-default ${className ?? ''
              }`}
          />
        </div>

        {label && (
          <span
            className={`text-sm font-medium transition-colors duration-300 ${disabled
              ? 'text-theme-text-muted'
              : error
                ? 'text-danger'
                : labelInvert
                  ? 'text-theme-text-invert dark:text-theme-text'
                  : 'text-theme-text'
              }`}
          >
            {label}{' '}
            {required && <span className="text-danger">*</span>}
          </span>
        )}
      </label>

      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
}

const FormCheckbox = ({ name, error, ...props }: FormCheckboxProps) => {
  const form = useFormContext() as UseFormReturn | null

  if (!form || !name) {
    return <BaseCheckbox name={name} error={error} {...props} />
  }

  return (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <BaseCheckbox
          {...props}
          inputRef={field.ref}
          name={name}
          checked={!!field.value}
          onChange={field.onChange}
          error={fieldState.error?.message ?? error}
        />
      )}
    />
  )
}

export default FormCheckbox
