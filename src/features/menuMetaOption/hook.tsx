import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { defaultPagination } from '~/lib/api-types'
import { useMenuMetaOptionStore } from '~/stores/menuMetaOption'
import { menuMetaOptionApi } from '~/features/menuMetaOption/api'
import type { TFilterMenuMetaOptionSchema, TUpdateMenuMetaOptionPayload } from '~/validators/menuMetaOption'

export const useGetListMenuMetaOption = (params: TFilterMenuMetaOptionSchema) => {
  const setPagination = useMenuMetaOptionStore((s) => s.setPagination)
  const setData = useMenuMetaOptionStore((s) => s.setData)

  const query = useQuery({
    queryKey: ['get-list-menu-meta-option', params],
    queryFn: async () => {
      const response = await menuMetaOptionApi.list(params)
      return response?.data
    },
    staleTime: 60_000,
  })

  useEffect(() => {
    if (query.data) {
      setPagination(query.data.pagination ?? defaultPagination)
      setData(query.data.list ?? [])
    }
  }, [query.data, setPagination, setData])

  return query
}

export const useDetailMenuMetaOption = (
  id: string,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ['get-detail-menu-meta-option', id],
    queryFn: async () => {
      const response = await menuMetaOptionApi.detail(id)
      return response?.data
    },
    enabled: Boolean(id) && (options?.enabled ?? true),
    staleTime: 60_000,
  })
}

export const useUpdateMenuMetaOption = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['update-menu-meta-option'],
    mutationFn: (data: { id: string; body: TUpdateMenuMetaOptionPayload }) =>
      menuMetaOptionApi.update(data.id, data.body),
    onSuccess: (response, variables) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-menu-meta-option'],
      })
      queryClient.invalidateQueries({
        queryKey: ['get-detail-menu-meta-option', variables.id],
      })
    },
  })
}

export const useDeleteMenuMetaOption = () => {
  const queryClient = useQueryClient()
  const setFilter = useMenuMetaOptionStore((s) => s.setFilter)

  return useMutation({
    mutationKey: ['delete-menu-meta-option'],
    mutationFn: (id: string) => menuMetaOptionApi.delete(id),
    onSuccess: (response) => {
      toast.success(response.message)

      const { filter, data } = useMenuMetaOptionStore.getState().menuMetaOption
      const currentPage = filter.page ?? 1

      if (data.length <= 1 && currentPage > 1) {
        setFilter({
          ...filter,
          page: currentPage - 1,
        })
        queryClient.invalidateQueries({
          queryKey: ['get-list-menu-meta-option'],
          refetchType: 'none',
        })
      } else {
        queryClient.invalidateQueries({
          queryKey: ['get-list-menu-meta-option'],
        })
      }
    },
  })
}