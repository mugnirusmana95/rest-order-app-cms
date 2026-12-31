import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { defaultPagination } from '~/lib/api-types'
import { useTableStore } from '~/stores/table'
import { tableApi } from '~/features/table/api'
import type { TFilterSchema } from '~/validators/global'
import type { TCreateTableSchema, TUpdateTableSchema } from '~/validators/table'

export const useGetListTable = (params: TFilterSchema) => {
  const setPagination = useTableStore((s) => s.setPagination)
  const setData = useTableStore((s) => s.setData)

  const query = useQuery({
    queryKey: ['get-list-table', params],
    queryFn: async () => {
      const response = await tableApi.list(params)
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

export const useDetailTable = (
  id: string,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ['get-detail-table', id],
    queryFn: async () => {
      const response = await tableApi.detail(id)
      return response?.data
    },
    enabled: Boolean(id) && (options?.enabled ?? true),
  })
}

export const useCreateTable = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['create-table'],
    mutationFn: (body: TCreateTableSchema) => tableApi.create(body),
    onSuccess: (response) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-table'],
      })
    },
  })
}

export const useUpdateTable = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['update-table'],
    mutationFn: (data: { id: string; body: TUpdateTableSchema }) =>
      tableApi.update(data.id, data.body),
    onSuccess: (response, variables) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-table'],
      })
      queryClient.invalidateQueries({
        queryKey: ['get-detail-table', variables.id],
      })
    },
  })
}