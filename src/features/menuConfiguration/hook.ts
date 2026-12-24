import { useEffect, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { defaultPagination } from '~/lib/api-types'
import { useMenuConfigurationStore } from '~/stores/menuConfiguration'
import { menuConfigurationApi } from '~/features/menuConfiguration/api'
import type { TFilterMenuPayload } from '~/validators/menu'
import type { TUpdateMenuConfigurationPayload } from '~/validators/menuConfiguration'

export const useGetListMenuConfiguration = (params: TFilterMenuPayload) => {
  const setPagination = useMenuConfigurationStore((s) => s.setPagination)
  const setData = useMenuConfigurationStore((s) => s.setData)
  const query = useQuery({
    queryKey: ['get-list-menu-configuration', params],
    queryFn: async () => {
      const response = await menuConfigurationApi.list(params)
      return response?.data
    },
  })

  useEffect(() => {
    if (query.data) {
      setPagination(query.data.pagination ?? defaultPagination)
      setData(query.data.list ?? [])
    }
  }, [query.data, setPagination, setData])

  return query
}

export const useDetailMenuConfiguration = (
  id: string,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ['get-detail-menu-configuration', id],
    queryFn: async () => {
      const response = await menuConfigurationApi.detail(id)
      return response?.data
    },
    enabled: Boolean(id) && (options?.enabled ?? true),
  })
}

export const useUpdateMenuConfiguration = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['update-menu-configuration'],
    mutationFn: (data: { id: string; body: TUpdateMenuConfigurationPayload }) =>
      menuConfigurationApi.update(data.id, data.body),
    onSuccess: (response, variables) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-menu-configuration'],
      })
      queryClient.invalidateQueries({
        queryKey: ['get-detail-menu-configuration', variables.id],
      })
    },
  })
}

export const useMenuConfigurationFilterFormatted = () => {
  const filter = useMenuConfigurationStore((s) => s.menuConfiguration.filter)

  return useMemo(
    () => ({
      ...filter,
      menuCategoryId: filter?.menuCategoryId?.id ?? undefined,
    }),
    [filter]
  )
}