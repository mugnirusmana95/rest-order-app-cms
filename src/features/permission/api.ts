import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import { toFormData } from '~/lib/form-data'
import type { TPermission } from '~/features/permission/types'
import type { TFilterSchema } from '~/validators/global'
import type { TCreatePermissionSchema, TUpdatePermissionSchema } from '~/validators/permission'

const baseEndpoint = '/v1/feature-action'

export const permissionApi = {
  list: (params: TFilterSchema) => unwrap(http.get<ApiResponse<PaginatedData<TPermission>>>(baseEndpoint, { params })),
  create: (body: TCreatePermissionSchema) => unwrap(http.post<ApiResponse<TPermission>>(baseEndpoint, toFormData(body), { headers: { 'Content-Type': 'multipart/form-data' } })),
  detail: (id: string) => unwrap(http.get<ApiResponse<TPermission>>(`${baseEndpoint}/${id}`)),
  update: (id: string, body: TUpdatePermissionSchema) => unwrap(http.put<ApiResponse<TPermission>>(`${baseEndpoint}/${id}`, toFormData(body), { headers: { 'Content-Type': 'multipart/form-data' } })),
  delete: (id: string, body?: { permanentDelete?: boolean }) => unwrap(http.delete<ApiResponse<TPermission>>(`${baseEndpoint}/${id}`, { data: body }))
}
