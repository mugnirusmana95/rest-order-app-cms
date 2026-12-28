import { useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react'
import { Controller, useFormContext, type UseFormReturn } from 'react-hook-form'
import { IoChevronDown, IoCloseOutline } from 'react-icons/io5'
import {
  FloatingPortal,
  autoUpdate,
  flip,
  offset,
  size,
  useFloating,
} from '@floating-ui/react'

import FormInput from '~/components/formInput'

export type FormSelectProps<T, V = unknown> = {
  options?: T[]
  optionPosition?: 'top' | 'bottom'
  name?: string
  label?: string
  required?: boolean
  error?: string
  placeholder?: string
  value?: V | null
  onChange?: (value: V | null, item: T | null) => void
  onSearch?: (value: string) => void
  onOpen?: () => void
  onEndScroll?: () => void
  hasMore?: boolean
  scrollThreshold?: number
  debounceMs?: number
  loading?: boolean
  setLabel?: (item: T) => string | number
  setValue?: (item: T) => V
  setDisabled?: (item: T) => boolean
  clearable?: boolean
  searchable?: boolean
  disabled?: boolean
  returnObject?: boolean
  inputRef?: Ref<HTMLDivElement>
}

const defaultLabel = (item: any) => String(item?.label ?? '')
const defaultValue = (item: any) => item?.value
const defaultDisabled = (item: any) => !!item?.disabled

const BaseSelect = <T, V = unknown>({
  options = [],
  optionPosition = 'bottom',
  label,
  required,
  error,
  placeholder = 'Select Item',
  value,
  onChange,
  onSearch,
  onOpen,
  onEndScroll,
  hasMore = true,
  scrollThreshold = 24,
  debounceMs = 500,
  loading = false,
  setLabel = defaultLabel,
  setValue = defaultValue,
  setDisabled = defaultDisabled,
  clearable = false,
  searchable = false,
  disabled = false,
  returnObject = false,
  inputRef,
}: Omit<FormSelectProps<T, V>, 'name'>) => {
  const [inner, setInner] = useState<V | null>(null)
  const [selectedItem, setSelectedItem] = useState<T | null>(null)
  const [open, setOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')

  const rootRef = useRef<HTMLDivElement>(null)
  const dropdownRef = useRef<HTMLDivElement | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const selectedRef = useRef<HTMLDivElement>(null)
  const onSearchRef = useRef(onSearch)
  const lastSearchRef = useRef('')

  const { refs, floatingStyles } = useFloating({
    open,
    onOpenChange: (nextOpen) => {
      setOpen(nextOpen)
      if (nextOpen) {
        onOpen?.()
      }
    },
    placement: optionPosition === 'top' ? 'top-start' : 'bottom-start',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(4),
      flip({ padding: 8 }),
      size({
        apply({ rects, elements }) {
          Object.assign(elements.floating.style, {
            width: `${rects.reference.width}px`,
          })
        },
      }),
    ],
  })

  const current = value !== undefined ? value : inner

  const currentVal =
    current != null && returnObject ? setValue(current as T) : current

  const found =
    currentVal == null
      ? null
      : (options.find((o) => setValue(o) === currentVal) ?? null)

  const remembered =
    currentVal != null &&
      selectedItem !== null &&
      setValue(selectedItem) === currentVal
      ? selectedItem
      : null

  const selected =
    found ?? remembered ?? (returnObject && current != null ? (current as T) : null)

  const keyword = searchValue.trim().toLowerCase()
  const filtered =
    onSearch || !keyword
      ? options
      : options.filter((o) =>
        String(setLabel(o)).toLowerCase().includes(keyword)
      )

  const showSearch = searchable || !!onSearch

  const close = () => {
    setOpen(false)
    setSearchValue('')
    if (lastSearchRef.current !== '') {
      lastSearchRef.current = ''
      onSearchRef.current?.('')
    }
  }

  const toggle = () => {
    if (disabled) return
    if (open) {
      close()
    } else {
      setOpen(true)
      onOpen?.()
    }
  }

  const closeRef = useRef(close)

  useEffect(() => {
    onSearchRef.current = onSearch
    closeRef.current = close
  })

  useEffect(() => {
    if (!open) return

    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node
      const isInsideRoot = rootRef.current?.contains(target)
      const isInsideDropdown = dropdownRef.current?.contains(target)

      if (!isInsideRoot && !isInsideDropdown) {
        closeRef.current()
      }
    }

    document.addEventListener('mousedown', onMouseDown)
    return () => document.removeEventListener('mousedown', onMouseDown)
  }, [open])

  useLayoutEffect(() => {
    if (!open) return

    const list = listRef.current
    const item = selectedRef.current
    if (!list || !item) return

    list.scrollTop = item.offsetTop - (list.clientHeight - item.clientHeight) / 2
  }, [open])

  useEffect(() => {
    if (!open || !onSearchRef.current) return
    if (searchValue === lastSearchRef.current) return

    const timer = setTimeout(() => {
      lastSearchRef.current = searchValue
      onSearchRef.current?.(searchValue)
    }, debounceMs)

    return () => clearTimeout(timer)
  }, [searchValue, open, debounceMs])

  const handleSelect = (item: T) => {
    const out = (returnObject ? item : setValue(item)) as V
    setInner(out)
    setSelectedItem(item)
    onChange?.(out, item)
    close()
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    setInner(null)
    setSelectedItem(null)
    onChange?.(null, null)
  }

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!onEndScroll || loading || !hasMore) return

    const { scrollTop, clientHeight, scrollHeight } = e.currentTarget
    const isNearBottom = scrollTop + clientHeight >= scrollHeight - scrollThreshold

    if (isNearBottom) {
      onEndScroll()
    }
  }

  return (
    <div ref={rootRef} className="flex w-full flex-col gap-1">
      {label && (
        <span
          className={`text-sm font-medium transition-colors duration-300 ${error ? 'text-danger' : 'text-theme-text'
            }`}
        >
          {label} {required && <span className="text-danger">*</span>}
        </span>
      )}

      <div ref={refs.setReference} className="relative">
        <div
          ref={inputRef}
          role="combobox"
          aria-expanded={open}
          aria-invalid={!!error}
          tabIndex={disabled ? -1 : 0}
          className={`flex h-9 w-full flex-row items-stretch overflow-hidden rounded border bg-theme-surface outline-none transition-colors duration-300 ${error
              ? 'border-danger animate-shake'
              : 'border-theme-border hover:border-theme-accent focus:border-theme-accent'
            } ${disabled
              ? 'cursor-not-allowed bg-theme-hover opacity-60'
              : 'cursor-pointer'
            }`}
          onClick={toggle}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              toggle()
            }

            if (e.key === 'Escape') close()
          }}
        >
          <span className="flex min-w-0 flex-1 items-center pl-2">
            <span
              className={`truncate transition-colors duration-300 ${selected ? 'text-theme-text' : 'text-theme-text-muted'
                }`}
            >
              {selected ? setLabel(selected) : placeholder}
            </span>
          </span>

          {clearable && selected && !disabled && (
            <span
              role="button"
              aria-label="Clear"
              className="flex w-7 shrink-0 items-center justify-center text-theme-text-secondary transition-colors duration-300 hover:text-danger"
              onClick={handleClear}
            >
              <IoCloseOutline />
            </span>
          )}

          <span className="flex w-7 shrink-0 items-center justify-center text-theme-text-secondary transition-colors duration-300">
            <IoChevronDown
              className={`transition-transform duration-200 ${error ? 'text-danger' : ''
                } ${open ? 'rotate-180' : ''}`}
            />
          </span>
        </div>

        {open && (
          <FloatingPortal>
            <div
              ref={(node) => {
                refs.setFloating(node)
                dropdownRef.current = node
              }}
              style={floatingStyles}
              className="z-9999 flex max-h-56 flex-col gap-2 rounded border border-theme-border bg-theme-surface p-2 shadow-xl transition-colors duration-300"
              onKeyDown={(e) => {
                if (e.key === 'Escape') close()
              }}
            >
              {showSearch && (
                <FormInput
                  placeholder="Search"
                  value={searchValue}
                  autoFocus
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.preventDefault()
                  }}
                />
              )}

              <div
                ref={listRef}
                role="listbox"
                onScroll={handleScroll}
                className={`no-scrollbar relative flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto ${loading ? 'opacity-60' : ''
                  }`}
              >
                {filtered.length > 0 ? (
                  <>
                    {filtered.map((item, i) => {
                      const isDisabled = setDisabled(item)
                      const isSelected =
                        selected !== null && setValue(item) === setValue(selected)

                      return (
                        <div
                          key={`${String(setValue(item))}-${i}`}
                          ref={isSelected ? selectedRef : undefined}
                          role="option"
                          aria-selected={isSelected}
                          className={`rounded border p-2 transition-colors duration-300 ${isDisabled
                              ? 'cursor-not-allowed select-none border-theme-border-subtle bg-theme-hover text-theme-text-muted opacity-60'
                              : isSelected
                                ? 'cursor-pointer border-theme-accent bg-theme-accent-soft font-medium text-theme-accent'
                                : 'cursor-pointer border-theme-border-subtle bg-theme-surface text-theme-text hover:border-theme-accent hover:bg-theme-hover'
                            }`}
                          onClick={() => {
                            if (!isDisabled) handleSelect(item)
                          }}
                        >
                          {setLabel(item)}
                        </div>
                      )
                    })}

                    {loading && (
                      <span className="flex w-full items-center justify-center py-2 text-xs italic text-theme-text-muted transition-colors duration-300">
                        Loading more...
                      </span>
                    )}
                  </>
                ) : (
                  <span className="flex w-full items-center justify-center py-2 text-xs italic text-theme-text-muted transition-colors duration-300">
                    {loading ? 'Loading...' : 'No Option Available'}
                  </span>
                )}
              </div>
            </div>
          </FloatingPortal>
        )}
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
}

function FormSelect<T, V = unknown>({
  name,
  error,
  onChange,
  ...props
}: FormSelectProps<T, V>) {
  const form = useFormContext() as UseFormReturn | null

  if (!form || !name) {
    return <BaseSelect<T, V> {...props} onChange={onChange} error={error} />
  }

  return (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => {
        return (
          <BaseSelect<T, V>
            {...props}
            inputRef={field.ref}
            value={(field.value ?? null) as V | null}
            onChange={(v, item) => {
              field.onChange(v)
              onChange?.(v, item)
            }}
            error={fieldState.error?.message ?? error}
          />
        )
      }}
    />
  )
}

export function FormSelectFull<T>(
  props: Omit<FormSelectProps<T, T>, 'returnObject'>
) {
  return <FormSelect<T, T> {...props} returnObject />
}

export default FormSelect