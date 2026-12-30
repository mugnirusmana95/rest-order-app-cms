import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import type { TPermission } from '~/features/permission/types'
import type { TFilterSchema } from '~/validators/global'
import type { TCreatePermissionSchema, TUpdatePermissionSchema } from '~/validators/permission'

const baseEndpoint = '/v1/feature-action'

export const permissionApi = {
  list: (params: TFilterSchema) => unwrap(http.get<ApiResponse<PaginatedData<TPermission>>>(baseEndpoint, { params })),
  create: (body: TCreatePermissionSchema) => unwrap(http.post<ApiResponse<TPermission>>(baseEndpoint, body)),
  detail: (id: string) => unwrap(http.get<ApiResponse<TPermission>>(`${baseEndpoint}/${id}`)),
  update: (id: string, body: TUpdatePermissionSchema) => unwrap(http.patch<ApiResponse<TPermission>>(`${baseEndpoint}/${id}`, body)),
  delete: (id: string, body?: { permanentDelete?: boolean }) => unwrap(http.delete<ApiResponse<TPermission>>(`${baseEndpoint}/${id}`, { data: body }))
}
