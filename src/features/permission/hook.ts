import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { defaultPagination } from '~/lib/api-types'
import { usePermissionStore } from '~/stores/permission'
import { permissionApi } from '~/features/permission/api'
import type { TFilterSchema } from '~/validators/global'
import type { TCreatePermissionSchema, TUpdatePermissionSchema } from '~/validators/permission'

export const useGetListPermission = (params: TFilterSchema) => {
  const setPagination = usePermissionStore((s) => s.setPagination)
  const setData = usePermissionStore((s) => s.setData)

  const query = useQuery({
    queryKey: ['get-list-permission', params],
    queryFn: async () => {
      const response = await permissionApi.list(params)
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

export const useDetailPermission = (
  id: string,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ['get-detail-permission', id],
    queryFn: async () => {
      const response = await permissionApi.detail(id)
      return response?.data
    },
    enabled: Boolean(id) && (options?.enabled ?? true),
  })
}

export const useCreatePermission = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['create-permission'],
    mutationFn: (body: TCreatePermissionSchema) => permissionApi.create(body),
    onSuccess: (response) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-permission'],
      })
    },
  })
}

export const useUpdatePermission = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['update-permission'],
    mutationFn: (data: { id: string; body: TUpdatePermissionSchema }) =>
      permissionApi.update(data.id, data.body),
    onSuccess: (response, variables) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-permission'],
      })
      queryClient.invalidateQueries({
        queryKey: ['get-detail-permission', variables.id],
      })
    },
  })
}

export const useDeletePermission = () => {
  const queryClient = useQueryClient()
  const setFilter = usePermissionStore((s) => s.setFilter)

  return useMutation({
    mutationKey: ['delete-permission'],
    mutationFn: (id: string) => permissionApi.delete(id),
    onSuccess: (response) => {
      toast.success(response.message)

      const { filter, data } = usePermissionStore().permission
      const currentPage = filter.page ?? 1

      if (data.length <= 1 && currentPage > 1) {
        setFilter({
          ...filter,
          page: currentPage - 1,
        })
        queryClient.invalidateQueries({
          queryKey: ['get-list-permission'],
          refetchType: 'none',
        })
      } else {
        queryClient.invalidateQueries({
          queryKey: ['get-list-permission'],
        })
      }
    },
  })
}