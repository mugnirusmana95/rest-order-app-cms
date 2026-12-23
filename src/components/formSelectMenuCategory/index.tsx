import { useMemo, useState } from 'react'
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form'
import { useInfiniteQuery } from '@tanstack/react-query'

import FormSelect, { type FormSelectProps } from '~/components/formSelect'
import { menuCategoryApi } from '~/features/menuCategory/api'
import type { TMenuCategory } from '~/features/menuCategory/types'
import type { TFilterMenuCategorySchema } from '~/validators/menuCategory'

export type FormSelectMenuCategoryProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<
  FormSelectProps<TMenuCategory, TMenuCategory>,
  'name' | 'options' | 'returnObject' | 'hasMore' | 'onEndScroll' | 'onSearch' | 'setValue'
> & {
  name?: TName
  control?: Control<TFieldValues>
  setValue?: (item: TMenuCategory) => string | number
  isLoading?: boolean
  limit?: number
  isActive?: TFilterMenuCategorySchema['isActive']
  orderBy?: TFilterMenuCategorySchema['orderBy']
  enabled?: boolean
}

const defaultSetLabel = (item: TMenuCategory) => item.name
const defaultSetValue = (item: TMenuCategory) => item.id

export function FormSelectMenuCategory<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  name,
  control,
  error,
  onChange,
  loading = false,
  isLoading = false,
  limit = 10,
  isActive,
  orderBy,
  enabled = true,
  placeholder = 'Select Menu Category',
  setLabel = defaultSetLabel,
  setValue = defaultSetValue,
  ...props
}: FormSelectMenuCategoryProps<TFieldValues, TName>) {
  const [search, setSearch] = useState('')

  const {
    data,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ['select-menu-category', { limit, search, isActive, orderBy }],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const response = await menuCategoryApi.list({
        page: pageParam,
        limit,
        search: search.trim() || undefined,
        isActive,
        orderBy,
      })
      return response?.data
    },
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.pagination
      if (!pagination?.hasNextPage) return undefined
      return (pagination.page ?? 1) + 1
    },
    enabled,
    staleTime: 60_000,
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

  const combinedLoading = Boolean(loading || isLoading || isFetching || isFetchingNextPage)

  const handleEndScroll = () => {
    if (!hasNextPage || isFetchingNextPage) return
    fetchNextPage()
  }

  const selectProps: FormSelectProps<TMenuCategory, TMenuCategory> = {
    ...props,
    name,
    placeholder,
    options,
    returnObject: true,
    searchable: true,
    loading: combinedLoading,
    hasMore: Boolean(hasNextPage),
    setLabel,
    setValue: setValue as unknown as FormSelectProps<TMenuCategory, TMenuCategory>['setValue'],
    onSearch: setSearch,
    onEndScroll: handleEndScroll,
  }

  if (control && name) {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <FormSelect<TMenuCategory, TMenuCategory>
            {...selectProps}
            name={undefined}
            inputRef={field.ref}
            value={(field.value ?? null) as TMenuCategory | null}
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
    <FormSelect<TMenuCategory, TMenuCategory>
      {...selectProps}
      onChange={onChange}
      error={error}
    />
  )
}

export default FormSelectMenuCategory
