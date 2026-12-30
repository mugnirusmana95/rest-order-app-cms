import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { defaultPagination } from '~/lib/api-types'
import { useRoleStore } from '~/stores/role'
import { roleApi } from '~/features/role/api'
import type { TFilterSchema } from '~/validators/global'
import type { TCreateRoleSchema, TUpdateRoleSchema, TActivationRoleSchema } from '~/validators/role'

export const useGetListRole = (params: TFilterSchema) => {
  const setPagination = useRoleStore((s) => s.setPagination)
  const setData = useRoleStore((s) => s.setData)

  const query = useQuery({
    queryKey: ['get-list-role', params],
    queryFn: async () => {
      const response = await roleApi.list(params)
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

export const useDetailRole = (
  id: string,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ['get-detail-role', id],
    queryFn: async () => {
      const response = await roleApi.detail(id)
      return response?.data
    },
    enabled: Boolean(id) && (options?.enabled ?? true),
  })
}

export const useCreateRole = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['create-role'],
    mutationFn: (body: TCreateRoleSchema) => roleApi.create(body),
    onSuccess: (response) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-role'],
      })
    },
  })
}

export const useUpdateRole = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['update-role'],
    mutationFn: (data: { id: string; body: TUpdateRoleSchema }) =>
      roleApi.update(data.id, data.body),
    onSuccess: (response, variables) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-role'],
      })
      queryClient.invalidateQueries({
        queryKey: ['get-detail-role', variables.id],
      })
    },
  })
}

export const useActivationRole = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['activation-role'],
    mutationFn: (data: { id: string; body: TActivationRoleSchema }) =>
      roleApi.activation(data.id, data.body),
    onSuccess: (response, variables) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-role'],
      })
      queryClient.invalidateQueries({
        queryKey: ['get-detail-role', variables.id],
      })
    },
  })
}

export const useDeleteRole = () => {
  const queryClient = useQueryClient()
  const setFilter = useRoleStore((s) => s.setFilter)

  return useMutation({
    mutationKey: ['delete-role'],
    mutationFn: (id: string) => roleApi.delete(id),
    onSuccess: (response) => {
      toast.success(response.message)

      const { filter, data } = useRoleStore().role
      const currentPage = filter.page ?? 1

      if (data.length <= 1 && currentPage > 1) {
        setFilter({
          ...filter,
          page: currentPage - 1,
        })
        queryClient.invalidateQueries({
          queryKey: ['get-list-role'],
          refetchType: 'none',
        })
      } else {
        queryClient.invalidateQueries({
          queryKey: ['get-list-role'],
        })
      }
    },
  })
}