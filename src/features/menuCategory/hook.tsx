import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { defaultPagination } from '~/lib/api-types'
import { useMenuCategoryStore } from '~/stores/menuCategory'
import { menuCategoryApi } from '~/features/menuCategory/api'
import type { TFilterMenuCategorySchema, TCreateMenuCategorySchema, TUpdateMenuCategorySchema } from '~/validators/menuCategory'

export const useGetListMenuCategory = (params: TFilterMenuCategorySchema) => {
  const setPagination = useMenuCategoryStore((s) => s.setPagination)
  const setData = useMenuCategoryStore((s) => s.setData)
  let isLoading = true
  const query = useQuery({
    queryKey: ['get-list-menu-category', params],
    queryFn: async () => {
      const response = await menuCategoryApi.list(params)
      isLoading = false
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

export const useDetailMenuCategory = (
  id: string,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ['get-detail-menu-category', id],
    queryFn: async () => {
      const response = await menuCategoryApi.detail(id)
      return response?.data
    },
    enabled: Boolean(id) && (options?.enabled ?? true),
    staleTime: 60_000,
  })
}

export const useCreateMenuCategory = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['create-menu-category'],
    mutationFn: (body: TCreateMenuCategorySchema) => menuCategoryApi.create(body),
    onSuccess: (response) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-menu-category'],
      })
    },
  })
}

export const useUpdateMenuCategory = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['update-menu-category'],
    mutationFn: (data: { id: string; body: TUpdateMenuCategorySchema }) =>
      menuCategoryApi.update(data.id, data.body),
    onSuccess: (response, variables) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-menu-category'],
      })
      queryClient.invalidateQueries({
        queryKey: ['get-detail-menu-category', variables.id],
      })
    },
  })
}

export const useDeleteMenuCategory = () => {
  const queryClient = useQueryClient()
  const setFilter = useMenuCategoryStore((s) => s.setFilter)

  return useMutation({
    mutationKey: ['delete-menu-category'],
    mutationFn: (id: string) => menuCategoryApi.delete(id),
    onSuccess: (response) => {
      toast.success(response.message)

      const { filter, data } = useMenuCategoryStore.getState().menuCategory
      const currentPage = filter.page ?? 1

      if (data.length <= 1 && currentPage > 1) {
        setFilter({
          ...filter,
          page: currentPage - 1,
        })
        queryClient.invalidateQueries({
          queryKey: ['get-list-menu-category'],
          refetchType: 'none',
        })
      } else {
        queryClient.invalidateQueries({
          queryKey: ['get-list-menu-category'],
        })
      }
    },
  })
}