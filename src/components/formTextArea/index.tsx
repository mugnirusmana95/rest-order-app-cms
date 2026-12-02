import type { ComponentProps } from 'react'
import { Controller, useFormContext, type UseFormReturn } from 'react-hook-form'

type FormInputProps = Omit<ComponentProps<'textarea'>, 'name'> & {
  required?: boolean
  name?: string
  label?: string
  error?: string
}

const BaseInput = ({ label, error, className, required, ...props }: FormInputProps) => {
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
        <textarea
          id={id}
          aria-invalid={!!error}
          className={`max-h-48 min-h-16 w-full bg-transparent px-2 text-theme-text placeholder:text-theme-text-muted transition-colors duration-300 outline-none disabled:cursor-not-allowed disabled:opacity-50 ${className ?? ''}`}
          {...props}
        ></textarea>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
}

const FormInput = ({ name, error, ...props }: FormInputProps) => {
  const form = useFormContext() as UseFormReturn | null

  if (!form || !name) {
    return <BaseInput name={name} error={error} {...props} />
  }

  return (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <BaseInput
          {...props}
          {...field}
          value={field.value ?? ''}
          error={fieldState.error?.message ?? error}
        />
      )}
    />
  )
}

export default FormInput
