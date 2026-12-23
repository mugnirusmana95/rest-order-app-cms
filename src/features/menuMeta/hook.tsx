import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { defaultPagination } from '~/lib/api-types'
import { useMenuMetaStore } from '~/stores/menuMeta'
import { menuMetaApi } from '~/features/menuMeta/api'
import type { TFilterMenuMetaSchema, TCreateMenuMetaPayload, TUpdateMenuMetaPayload } from '~/validators/menuMeta'

export const useGetListMenuMeta = (params: TFilterMenuMetaSchema) => {
  const setPagination = useMenuMetaStore((s) => s.setPagination)
  const setData = useMenuMetaStore((s) => s.setData)

  const query = useQuery({
    queryKey: ['get-list-menu-meta', params],
    queryFn: async () => {
      const response = await menuMetaApi.list(params)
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

export const useDetailMenuMeta = (
  id: string,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ['get-detail-menu-meta', id],
    queryFn: async () => {
      const response = await menuMetaApi.detail(id)
      return response?.data
    },
    enabled: Boolean(id) && (options?.enabled ?? true),
    staleTime: 60_000,
  })
}

export const useCreateMenuMeta = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['create-menu-meta'],
    mutationFn: (body: TCreateMenuMetaPayload) => menuMetaApi.create(body),
    onSuccess: (response) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-menu-meta'],
      })
    },
  })
}

export const useUpdateMenuMeta = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['update-menu-meta'],
    mutationFn: (data: { id: string; body: TUpdateMenuMetaPayload }) =>
      menuMetaApi.update(data.id, data.body),
    onSuccess: (response, variables) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-list-menu-meta'],
      })
      queryClient.invalidateQueries({
        queryKey: ['get-detail-menu-meta', variables.id],
      })
    },
  })
}

// export const useDeleteMenuMeta = () => {
//   const queryClient = useQueryClient()
//   const setFilter = useMenuMetaStore((s) => s.setFilter)

//   return useMutation({
//     mutationKey: ['delete-menu-meta'],
//     mutationFn: (id: string) => menuMetaApi.delete(id),
//     onSuccess: (response) => {
//       toast.success(response.message)

//       const { filter, data } = useMenuMetaStore.getState().menuMeta
//       const currentPage = filter.page ?? 1

//       if (data.length <= 1 && currentPage > 1) {
//         setFilter({
//           ...filter,
//           page: currentPage - 1,
//         })
//         queryClient.invalidateQueries({
//           queryKey: ['get-list-menu-meta'],
//           refetchType: 'none',
//         })
//       } else {
//         queryClient.invalidateQueries({
//           queryKey: ['get-list-menu-meta'],
//         })
//       }
//     },
//   })
// }