import { useRef, useState, useMemo, useEffect } from 'react'
import { useFormContext, Controller } from 'react-hook-form'
import {
  LuUpload,
  LuFile,
  LuX,
} from 'react-icons/lu'

export type TFormFileProps = {
  name?: string
  label?: string
  required?: boolean
  disabled?: boolean
  multiple?: boolean
  accept?: string[]
  maxSizeMB?: number
  maxFiles?: number
  helperText?: string
  className?: string
  value?: File | File[] | null
  onChange?: (value: File | File[] | null) => void
  error?: string
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

const normalizeAccept = (accept?: string[]) =>
  (accept ?? []).map((ext) => {
    const clean = ext.trim().toLowerCase()
    return clean.startsWith('.') ? clean : `.${clean}`
  })

const getFileExtension = (fileName: string): string => {
  const parts = fileName.split('.')
  return parts.length > 1 ? `.${parts.pop()?.toLowerCase()}` : ''
}

type TInnerFileProps = Omit<TFormFileProps, 'name'> & {
  value: File | File[] | null
  onChange: (value: File | File[] | null) => void
  error?: string
}

const FileInputInner = ({
  label,
  required = false,
  disabled = false,
  multiple = false,
  accept,
  maxSizeMB = 5,
  maxFiles,
  helperText,
  className = '',
  value,
  onChange,
  error,
}: TInnerFileProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)

  const allowedExtensions = useMemo(() => normalizeAccept(accept), [accept])
  const acceptAttr = allowedExtensions.length > 0 ? allowedExtensions.join(',') : undefined

  const files: File[] = useMemo(() => {
    if (!value) return []
    return Array.isArray(value) ? value : [value]
  }, [value])

  // Buat object URL untuk preview gambar & bersihkan agar tidak memory leak
  const previews = useMemo(() => {
    return files.map((file) => ({
      file,
      isImage: file.type.startsWith('image/'),
      url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
    }))
  }, [files])

  useEffect(() => {
    return () => {
      previews.forEach((item) => {
        if (item.url) URL.revokeObjectURL(item.url)
      })
    }
  }, [previews])

  const validateAndEmit = (incomingList: FileList | File[]) => {
    setLocalError(null)
    const incoming = Array.from(incomingList)
    if (incoming.length === 0) return

    const maxBytes = maxSizeMB * 1024 * 1024
    const validFiles: File[] = []
    const errors: string[] = []

    for (const file of incoming) {
      if (allowedExtensions.length > 0) {
        const ext = getFileExtension(file.name)
        if (!allowedExtensions.includes(ext)) {
          errors.push(
            `"${file.name}" tidak didukung (hanya ${allowedExtensions.join(', ')})`
          )
          continue
        }
      }

      if (file.size > maxBytes) {
        errors.push(`"${file.name}" melebihi batas ${maxSizeMB} MB`)
        continue
      }

      validFiles.push(file)
    }

    if (errors.length > 0) {
      setLocalError(errors[0])
    }

    if (validFiles.length === 0) return

    if (multiple) {
      let nextFiles = [...files, ...validFiles]
      if (maxFiles && nextFiles.length > maxFiles) {
        setLocalError(`Maksimal ${maxFiles} file yang dapat dipilih`)
        nextFiles = nextFiles.slice(0, maxFiles)
      }
      onChange(nextFiles)
    } else {
      onChange(validFiles[0])
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      validateAndEmit(e.target.files)
    }
    e.target.value = ''
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (disabled) return
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    if (disabled) return
    if (e.dataTransfer.files?.length) {
      validateAndEmit(e.dataTransfer.files)
    }
  }

  const handleRemove = (index: number) => {
    setLocalError(null)
    if (multiple) {
      const nextFiles = files.filter((_, i) => i !== index)
      onChange(nextFiles.length > 0 ? nextFiles : null)
    } else {
      onChange(null)
    }
  }

  const displayError = error ?? localError

  return (
    <div className={`w-full flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-theme-text">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`w-full flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors duration-300 ${disabled
          ? 'cursor-not-allowed opacity-60 border-theme-border bg-theme-surface'
          : isDragging
            ? 'cursor-pointer border-theme-text bg-theme-hover'
            : displayError
              ? 'cursor-pointer border-red-500 bg-theme-surface hover:bg-theme-hover'
              : 'cursor-pointer border-theme-border bg-theme-surface hover:bg-theme-hover'
          }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple={multiple}
          accept={acceptAttr}
          disabled={disabled}
          onChange={handleInputChange}
          className="hidden"
        />

        <div className={`flex h-10 w-10 items-center justify-center rounded-full border ${error ? 'border-danger' : 'border-theme-border'} bg-theme-surface text-theme-text-muted`}>
          <LuUpload className={`h-5 w-5 ${error ? 'text-danger' : ''}`} />
        </div>

        <div className="flex flex-col gap-0.5">
          <p className={`text-sm font-medium ${error ? 'text-danger' : 'text-theme-text'}`}>
            Klik untuk memilih file atau seret & lepas di sini
          </p>
          <p className={`text-xs ${error ? 'text-danger' : 'text-theme-text-muted'}`}>
            {allowedExtensions.length > 0
              ? `Format: ${allowedExtensions.join(', ')}`
              : 'Semua format file'}
            {` • Maks. ${maxSizeMB} MB`}
            {multiple && maxFiles ? ` • Maks. ${maxFiles} file` : ''}
          </p>
        </div>
      </div>

      {
        previews.length > 0 && (
          <div className="flex flex-col gap-2 mt-1">
            {previews.map(({ file, isImage, url }, index) => (
              <div
                key={`${file.name}-${file.size}-${index}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-theme-border bg-theme-surface p-2.5 transition-colors duration-300"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {isImage && url ? (
                    <img
                      src={url}
                      alt={file.name}
                      className="h-11 w-11 shrink-0 rounded object-cover border border-theme-border"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-theme-border bg-theme-hover text-theme-text-muted">
                      <LuFile className="h-5 w-5" />
                    </div>
                  )}

                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium text-theme-text">
                      {file.name}
                    </span>
                    <span className="text-xs text-theme-text-muted">
                      {formatFileSize(file.size)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleRemove(index)
                  }}
                  title="Hapus file"
                  className="shrink-0 flex h-7 w-7 items-center justify-center rounded-full text-theme-text-muted hover:bg-theme-hover hover:text-danger transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <LuX className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )
      }

      {
        displayError ? (
          <span className="flex items-center gap-1 text-sm text-danger">
            <span>{displayError}</span>
          </span>
        ) : helperText ? (
          <span className="text-xs text-theme-text-muted">{helperText}</span>
        ) : null
      }
    </div >
  )
}

const FormFile = ({ name, value, onChange, error, ...props }: TFormFileProps) => {
  const formContext = useFormContext()

  if (formContext && name) {
    return (
      <Controller
        name={name}
        control={formContext.control}
        render={({ field, fieldState }) => (
          <FileInputInner
            {...props}
            value={field.value ?? null}
            onChange={(val) => {
              field.onChange(val)
              onChange?.(val)
            }}
            error={error ?? fieldState.error?.message}
          />
        )}
      />
    )
  }

  return (
    <FileInputInner
      {...props}
      value={value ?? null}
      onChange={(val) => onChange?.(val)}
      error={error}
    />
  )
}

export default FormFile