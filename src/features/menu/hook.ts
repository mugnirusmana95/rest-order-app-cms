import { useEffect, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { defaultPagination } from '~/lib/api-types'
import { useMenuStore } from '~/stores/menu'
import { menuApi } from '~/features/menu/api'
import type { TFilterMenuPayload, TCreateMenuPayload, TUpdateMenuPayload } from '~/validators/menu'

export const useGetListMenu = (params: TFilterMenuPayload) => {
  const setPagination = useMenuStore((s) => s.setPagination)
  const setData = useMenuStore((s) => s.setData)

  const query = useQuery({
    queryKey: ['get-list-menu', params],
    queryFn: async () => {
      const response = await menuApi.list(params)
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

export const useDetailMenu = (
  id: string,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ['get-detail-menu', id],
    queryFn: async () => {
      const response = await menuApi.detail(id)
      return response?.data
    },
    enabled: Boolean(id) && (options?.enabled ?? true),
    staleTime: 60_000,
  })
}

export const useCreateMenu = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['create-menu'],
    mutationFn: (body: TCreateMenuPayload) => menuApi.create(body),
    onSuccess: (response) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-menu'],
      })
    },
  })
}

export const useUpdateMenu = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['update-menu'],
    mutationFn: (data: { id: string; body: TUpdateMenuPayload }) =>
      menuApi.update(data.id, data.body),
    onSuccess: (response, variables) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-menu'],
      })
      queryClient.invalidateQueries({
        queryKey: ['get-detail-menu', variables.id],
      })
    },
  })
}

export const useDeleteMenu = () => {
  const queryClient = useQueryClient()
  const setFilter = useMenuStore((s) => s.setFilter)

  return useMutation({
    mutationKey: ['delete-menu'],
    mutationFn: (id: string) => menuApi.delete(id),
    onSuccess: (response) => {
      toast.success(response.message)

      const { filter, data } = useMenuStore.getState().menu
      const currentPage = filter.page ?? 1

      if (data.length <= 1 && currentPage > 1) {
        setFilter({
          ...filter,
          page: currentPage - 1,
        })
        queryClient.invalidateQueries({
          queryKey: ['get-list-menu'],
          refetchType: 'none',
        })
      } else {
        queryClient.invalidateQueries({
          queryKey: ['get-list-menu'],
        })
      }
    },
  })
}

export const useMenuFilterFormatted = () => {
  const filter = useMenuStore((s) => s.menu.filter)

  return useMemo(
    () => ({
      ...filter,
      menuCategoryId: filter?.menuCategoryId?.id ?? undefined,
    }),
    [filter]
  )
}