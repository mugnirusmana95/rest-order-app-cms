import type { ChangeEvent, ComponentProps } from 'react'
import { Controller, useFormContext, type UseFormReturn } from 'react-hook-form'

type FormInputProps = Omit<ComponentProps<'input'>, 'name'> & {
  iconLeft?: React.ReactNode
  iconRight?: React.ReactNode
  onClickIconLeft?: () => void
  onClickIconRight?: () => void
  required?: boolean
  name?: string
  label?: string
  error?: string
  /** Fungsi untuk memformat tampilan di input (contoh: NPWP, formatNumber) */
  mask?: (value: string) => string
  /** Fungsi opsional untuk membersihkan mask. Default: hapus selain angka (\D) */
  unmask?: (value: string) => string
  /** true: value di form ikut di-mask | false: value di form bersih (default) */
  keepMask?: boolean
}

// BaseInput tidak perlu diubah sama sekali
const BaseInput = ({
  iconLeft,
  iconRight,
  onClickIconLeft,
  onClickIconRight,
  label,
  error,
  className,
  required,
  ...props
}: Omit<FormInputProps, 'mask' | 'unmask' | 'keepMask'>) => {
  const id = props.id ?? props.name

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={id}
          className={`text-sm font-medium transition-colors duration-300 ${error ? 'text-danger' : 'text-theme-text'}`}
        >
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <div
        className={`flex w-full flex-row rounded border bg-theme-surface text-theme-text py-1 transition-colors duration-300 ${error
          ? 'border-danger'
          : 'border-theme-border focus-within:border-theme-accent hover:border-theme-accent/70'
          }`}
      >
        {iconLeft && (
          <button
            type="button"
            onClick={onClickIconLeft}
            className={`flex w-7 shrink-0 items-center justify-center transition-colors duration-300 ${onClickIconLeft ? 'cursor-pointer' : ''} ${error ? 'text-danger' : 'text-theme-text-secondary hover:text-theme-accent'}`}
          >
            {iconLeft}
          </button>
        )}

        <input
          id={id}
          aria-invalid={!!error}
          className={`w-full bg-transparent px-2 text-theme-text placeholder:text-theme-text-muted transition-colors duration-300 outline-none disabled:cursor-not-allowed disabled:opacity-50 ${className ?? ''}`}
          {...props}
        />

        {iconRight && (
          <button
            type="button"
            onClick={onClickIconRight}
            className={`flex w-7 shrink-0 items-center justify-center transition-colors duration-300 ${onClickIconRight ? 'cursor-pointer' : ''} ${error ? 'text-danger' : 'text-theme-text-secondary hover:text-theme-accent'}`}
          >
            {iconRight}
          </button>
        )}
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
}

const defaultUnmask = (value: string) => value.replace(/\D/g, '')

const FormInput = ({
  name,
  error,
  mask,
  unmask = defaultUnmask,
  keepMask = false,
  onChange,
  ...props
}: FormInputProps) => {
  const form = useFormContext() as UseFormReturn | null

  if (!form || !name) {
    return (
      <BaseInput
        name={name}
        error={error}
        onChange={onChange}
        value={
          mask && props.value !== undefined && props.value !== null
            ? mask(String(props.value))
            : props.value
        }
        {...props}
      />
    )
  }

  return (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => {
        const rawValue = field.value ?? ''
        // Value yang ditampilkan di kotak input selalu di-mask jika prop `mask` diberikan
        const displayValue = mask ? mask(String(rawValue)) : rawValue

        const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
          const inputValue = e.target.value

          if (mask) {
            const nextValue = keepMask
              ? mask(inputValue)
              : unmask(inputValue)

            field.onChange(nextValue)
          } else {
            field.onChange(inputValue)
          }

          onChange?.(e)
        }

        return (
          <BaseInput
            {...props}
            {...field}
            value={displayValue}
            onChange={handleChange}
            error={fieldState.error?.message ?? error}
          />
        )
      }}
    />
  )
}

export default FormInput