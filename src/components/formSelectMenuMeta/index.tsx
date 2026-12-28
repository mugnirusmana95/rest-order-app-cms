import { useMemo, useState } from 'react'
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form'
import { useInfiniteQuery } from '@tanstack/react-query'

import FormSelect, { type FormSelectProps } from '~/components/formSelect'
import { menuMetaApi } from '~/features/menuMeta/api'
import type { TMenuMeta } from '~/features/menuMeta/types'
import type { TMenuMetaOption } from '~/features/menuMetaOption/types'
import type { TFilterMenuMetaSchema } from '~/validators/menuMeta'

export type FormSelectMenuMetaProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<
  FormSelectProps<TMenuMeta, TMenuMeta>,
  'name' | 'options' | 'returnObject' | 'hasMore' | 'onEndScroll' | 'onSearch' | 'setValue'
> & {
  name?: TName
  control?: Control<TFieldValues>
  setValue?: (item: TMenuMeta) => string | number
  isLoading?: boolean
  limit?: number
  isActive?: TFilterMenuMetaSchema['isActive']
  orderBy?: TFilterMenuMetaSchema['orderBy']
  enabled?: boolean
  withoutIds?: string[]
}

const optionsList = (data: TMenuMetaOption[]) => {
  return data.map((val) => val.name).join(', ')
}

const defaultSetLabel = (item: TMenuMeta) =>
  `${item.name} = ${optionsList(item.menuMetaOptions)}`
const defaultSetValue = (item: TMenuMeta) => item.id

export function FormSelectMenuMeta<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  name,
  control,
  error,
  onChange,
  onOpen,
  loading = false,
  isLoading = false,
  limit = 10,
  isActive,
  orderBy,
  enabled = true,
  placeholder = 'Select Menu Meta',
  setLabel = defaultSetLabel,
  setValue = defaultSetValue,
  withoutIds = [],
  ...props
}: FormSelectMenuMetaProps<TFieldValues, TName>) {
  const selectedIds: string = useMemo(() => withoutIds.join(','), [withoutIds])

  const [search, setSearch] = useState('')
  const [hasOpened, setHasOpened] = useState(false)

  const {
    data,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: [
      'select-menu-meta',
      { limit, search, isActive, orderBy, withoutIds: selectedIds },
    ],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const response = await menuMetaApi.list({
        page: pageParam,
        limit,
        search: search.trim() || undefined,
        isActive,
        withoutIds: selectedIds,
        orderBy,
      })
      return response?.data
    },
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.pagination
      if (!pagination?.hasNextPage) return undefined
      return (pagination.page ?? 1) + 1
    },
    enabled: enabled && hasOpened,
    staleTime: Infinity,
  })

  const options = useMemo(() => {
    const items = data?.pages.flatMap((page) => page?.list ?? []) ?? []
    const seen = new Set<string>()
    return items.filter((item) => {
      if (seen.has(item.id)) return false
      seen.add(item.id)
      return true
    })
  }, [data])

  const combinedLoading = Boolean(
    loading || isLoading || isFetching || isFetchingNextPage
  )

  const handleOpen = () => {
    if (!hasOpened) {
      setHasOpened(true)
      return
    }
    if (options.length === 0 && !isFetching && enabled) {
      refetch()
    }
  }

  const handleEndScroll = () => {
    if (!hasNextPage || isFetchingNextPage) return
    fetchNextPage()
  }

  const selectProps: FormSelectProps<TMenuMeta, TMenuMeta> = {
    ...props,
    name,
    placeholder,
    options,
    returnObject: true,
    searchable: true,
    loading: combinedLoading,
    hasMore: Boolean(hasNextPage),
    setLabel,
    setValue: setValue as unknown as FormSelectProps<TMenuMeta, TMenuMeta>['setValue'],
    onSearch: setSearch,
    onEndScroll: handleEndScroll,
    onOpen: () => {
      handleOpen()
      onOpen?.()
    },
  }

  if (control && name) {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <FormSelect<TMenuMeta, TMenuMeta>
            {...selectProps}
            name={undefined}
            inputRef={field.ref}
            value={(field.value ?? null) as TMenuMeta | null}
            onChange={(v, item) => {
              field.onChange(v)
              onChange?.(v, item)
            }}
            error={fieldState.error?.message ?? error}
          />
        )}
      />
    )
  }

  return (
    <FormSelect<TMenuMeta, TMenuMeta>
      {...selectProps}
      onChange={onChange}
      error={error}
    />
  )
}

export default FormSelectMenuMeta