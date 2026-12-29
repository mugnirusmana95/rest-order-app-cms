import { http, unwrap } from '~/lib/axios'
import type { ApiResponse } from '~/lib/api-types'
import type { TRolePermission } from '~/features/rolePermission/types'
// import type { TUpdateRolePermissionSchema } from '~/validators/rolePermission'

const baseEndpoint = '/v1/role-permission'

export const rolePermissionApi = {
  detail: (roleId: string) => unwrap(http.get<ApiResponse<TRolePermission[]>>(`${baseEndpoint}/${roleId}`)),
  update: (roleId: string, body: any) => unwrap(http.patch<ApiResponse<TRolePermission>>(`${baseEndpoint}/${roleId}`, body)),
}
