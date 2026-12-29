import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { rolePermissionApi } from '~/features/rolePermission/api'
// import type { TUpdateRolePermissionSchema } from '~/validators/rolePermission'

export const useDetailRolePermission = (
  roleId: string,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ['get-detail-role-permission', roleId],
    queryFn: async () => {
      const response = await rolePermissionApi.detail(roleId)
      return response?.data
    },
    enabled: Boolean(roleId) && (options?.enabled ?? true),
  })
}

export const useUpdateRolePermission = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['update-role-permission'],
    mutationFn: (data: { roleId: string; body: any }) =>
      rolePermissionApi.update(data.roleId, data.body),
    onSuccess: (response, variables) => {
      toast.success(response.message)

      queryClient.invalidateQueries({
        queryKey: ['get-detail-role-permission', variables.roleId],
      })
    },
  })
}