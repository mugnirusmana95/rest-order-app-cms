import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import { toFormData } from '~/lib/form-data'
import type { TRole } from '~/features/role/types'
import type { TFilterSchema } from '~/validators/global'
import type { TCreateRoleSchema, TUpdateRoleSchema } from '~/validators/role'

const baseEndpoint = '/v1/role'

export const roleApi = {
  list: (params: TFilterSchema) => unwrap(http.get<ApiResponse<PaginatedData<TRole>>>(baseEndpoint, { params })),
  create: (body: TCreateRoleSchema) => unwrap(http.post<ApiResponse<TRole>>(baseEndpoint, toFormData(body), { headers: { 'Content-Type': 'multipart/form-data' } })),
  detail: (id: string) => unwrap(http.get<ApiResponse<TRole>>(`${baseEndpoint}/${id}`)),
  update: (id: string, body: TUpdateRoleSchema) => unwrap(http.put<ApiResponse<TRole>>(`${baseEndpoint}/${id}`, toFormData(body), { headers: { 'Content-Type': 'multipart/form-data' } })),
  delete: (id: string, body?: { permanentDelete?: boolean }) => unwrap(http.delete<ApiResponse<TRole>>(`${baseEndpoint}/${id}`, { data: body }))
}
