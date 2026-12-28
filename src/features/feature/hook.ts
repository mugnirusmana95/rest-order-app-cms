import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { defaultPagination } from '~/lib/api-types'
import { useFeatureStore } from '~/stores/feature'
import { featureApi } from '~/features/feature/api'
import type { TFilterSchema } from '~/validators/global'
import type { TCreateFeatureSchema, TUpdateFeatureSchema } from '~/validators/feature'

export const useGetListFeature = (params: TFilterSchema) => {
  const setPagination = useFeatureStore((s) => s.setPagination)
  const setData = useFeatureStore((s) => s.setData)

  const query = useQuery({
    queryKey: ['get-list-feature', params],
    queryFn: async () => {
      const response = await featureApi.list(params)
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

export const useDetailFeature = (
  id: string,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ['get-detail-feature', id],
    queryFn: async () => {
      const response = await featureApi.detail(id)
      return response?.data
    },
    enabled: Boolean(id) && (options?.enabled ?? true),
  })
}

export const useCreateFeature = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['create-feature'],
    mutationFn: (body: TCreateFeatureSchema) => featureApi.create(body),
    onSuccess: (response) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-feature'],
      })
    },
  })
}

export const useUpdateFeature = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['update-feature'],
    mutationFn: (data: { id: string; body: TUpdateFeatureSchema }) =>
      featureApi.update(data.id, data.body),
    onSuccess: (response, variables) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-feature'],
      })
      queryClient.invalidateQueries({
        queryKey: ['get-detail-feature', variables.id],
      })
    },
  })
}

export const useDeleteFeature = () => {
  const queryClient = useQueryClient()
  const setFilter = useFeatureStore((s) => s.setFilter)

  return useMutation({
    mutationKey: ['delete-feature'],
    mutationFn: (id: string) => featureApi.delete(id),
    onSuccess: (response) => {
      toast.success(response.message)

      const { filter, data } = useFeatureStore().feature
      const currentPage = filter.page ?? 1

      if (data.length <= 1 && currentPage > 1) {
        setFilter({
          ...filter,
          page: currentPage - 1,
        })
        queryClient.invalidateQueries({
          queryKey: ['get-list-feature'],
          refetchType: 'none',
        })
      } else {
        queryClient.invalidateQueries({
          queryKey: ['get-list-feature'],
        })
      }
    },
  })
}