import type { ReactNode } from 'react'
import { Controller, useFormContext, type UseFormReturn } from 'react-hook-form'

type FormSliderProps = {
  name?: string
  id?: string
  label?: string
  error?: string
  required?: boolean
  disabled?: boolean
  value?: number | string
  onChange?: (value: number) => void
  onBlur?: () => void
  min?: number
  max?: number
  step?: number
  showButtons?: boolean
  marks?: number[]
  formatValue?: (value: number) => ReactNode
  formatMark?: (mark: number) => ReactNode
  className?: string
  badge?: string
}

const getDecimalPlaces = (num: number) => {
  const str = String(num)
  if (!str.includes('.')) return 0
  return str.split('.')[1].length
}

const parseNumericValue = (val: unknown, fallback: number): number => {
  if (val === null || val === undefined || val === '') return fallback
  const num = Number(val)
  return Number.isFinite(num) ? num : fallback
}

const BaseSlider = ({
  id: customId,
  name,
  label,
  error,
  required,
  disabled = false,
  value,
  onChange,
  onBlur,
  min = 0,
  max = 100,
  step = 1,
  showButtons = true,
  marks,
  formatValue,
  formatMark,
  className,
  badge,
}: FormSliderProps) => {
  const id = customId ?? name
  const decimals = getDecimalPlaces(step)
  const rawValue = parseNumericValue(value, min)
  const safeValue = Number(Math.min(max, Math.max(min, rawValue)).toFixed(decimals))
  const range = max - min
  const percentage = range > 0 ? ((safeValue - min) / range) * 100 : 0

  const handleChange = (val: number) => {
    const clamped = Math.min(max, Math.max(min, val))
    onChange?.(Number(clamped.toFixed(decimals)))
  }

  const displayValue = formatValue
    ? formatValue(safeValue)
    : safeValue.toFixed(decimals)

  return (
    <div className={`flex flex-col gap-2 ${className ?? ''}`}>
      {(label || formatValue !== undefined || true) && (
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <label
              htmlFor={id}
              className={`text-sm font-medium transition-colors duration-300 ${error ? 'text-danger' : 'text-theme-text'
                }`}
            >
              {label} {required && <span className="text-danger">*</span>}
            </label>
          ) : (
            <span />
          )}

          <div
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold transition-colors duration-300 ${error
              ? 'bg-danger/10 text-danger'
              : 'bg-theme-accent-soft text-theme-accent'
              }`}
          >
            {badge}{displayValue}
          </div>
        </div>
      )}

      {/* Kontrol Slider + Tombol Presisi ±step */}
      <div
        className={`flex items-center gap-2.5 ${disabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
      >
        {showButtons && (
          <button
            type="button"
            disabled={disabled || safeValue <= min}
            onClick={() => handleChange(safeValue - step)}
            className={`w-7 h-7 shrink-0 rounded-lg border bg-theme-surface text-theme-text font-bold text-sm flex items-center justify-center transition-colors duration-300 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${error
              ? 'border-danger text-danger'
              : 'border-theme-border hover:border-theme-accent'
              }`}
            aria-label={`Kurangi ${step}`}
          >
            -
          </button>
        )}

        {/* Track Slider */}
        <div className="relative flex-1 flex items-center h-6">
          <div className="w-full h-2 rounded-full bg-theme-secondary overflow-hidden">
            <div
              className={`h-full transition-all duration-75 ${error ? 'bg-danger' : 'bg-theme-accent'
                }`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          <input
            id={id}
            name={name}
            type="range"
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            aria-invalid={!!error}
            value={safeValue}
            onBlur={onBlur}
            onChange={(e) => handleChange(parseFloat(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
          />

          <div
            className={`absolute w-5 h-5 rounded-full bg-theme-surface border-2 shadow-sm pointer-events-none transition-all duration-75 -translate-x-1/2 ${error ? 'border-danger' : 'border-theme-accent'
              }`}
            style={{ left: `${percentage}%` }}
          />
        </div>

        {showButtons && (
          <button
            type="button"
            disabled={disabled || safeValue >= max}
            onClick={() => handleChange(safeValue + step)}
            className={`w-7 h-7 shrink-0 rounded-lg border bg-theme-surface text-theme-text font-bold text-sm flex items-center justify-center transition-colors duration-300 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${error
              ? 'border-danger text-danger'
              : 'border-theme-border hover:border-theme-accent'
              }`}
            aria-label={`Tambah ${step}`}
          >
            +
          </button>
        )}
      </div>

      {/* Tick Marks / Quick Select (opsional) */}
      {marks && marks.length > 0 && (
        <div
          className={`flex items-center justify-between ${showButtons ? 'px-9' : 'px-0.5'
            }`}
        >
          {marks.map((mark) => {
            const isActive = safeValue === mark
            return (
              <button
                key={mark}
                type="button"
                disabled={disabled}
                onClick={() => handleChange(mark)}
                className={`text-[11px] font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed ${isActive
                  ? error
                    ? 'text-danger'
                    : 'text-theme-accent'
                  : 'text-theme-text-muted hover:text-theme-text'
                  }`}
              >
                {formatMark ? formatMark(mark) : mark}
              </button>
            )
          })}
        </div>
      )}

      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
}

const FormSlider = ({ name, error, ...props }: FormSliderProps) => {
  const form = useFormContext() as UseFormReturn | null

  if (!form || !name) {
    return <BaseSlider name={name} error={error} {...props} />
  }

  return (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <BaseSlider
          {...props}
          name={field.name}
          value={parseNumericValue(field.value, props.min ?? 0)}
          onChange={(val) => {
            field.onChange(val)
            props.onChange?.(val)
          }}
          onBlur={() => {
            field.onBlur()
            props.onBlur?.()
          }}
          error={fieldState.error?.message ?? error}
        />
      )}
    />
  )
}

export default FormSlider