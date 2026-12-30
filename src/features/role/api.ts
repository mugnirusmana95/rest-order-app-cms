import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import type { TRole } from '~/features/role/types'
import type { TFilterSchema } from '~/validators/global'
import type { TCreateRoleSchema, TUpdateRoleSchema, TActivationRoleSchema } from '~/validators/role'

const baseEndpoint = '/v1/role'

export const roleApi = {
  list: (params: TFilterSchema) => unwrap(http.get<ApiResponse<PaginatedData<TRole>>>(baseEndpoint, { params })),
  create: (body: TCreateRoleSchema) => unwrap(http.post<ApiResponse<TRole>>(baseEndpoint, body)),
  detail: (id: string) => unwrap(http.get<ApiResponse<TRole>>(`${baseEndpoint}/${id}`)),
  update: (id: string, body: TUpdateRoleSchema) => unwrap(http.patch<ApiResponse<TRole>>(`${baseEndpoint}/${id}`, body)),
  activation: (id: string, body: TActivationRoleSchema) => unwrap(http.put<ApiResponse<TRole>>(`${baseEndpoint}/activation/${id}`, body)),
  delete: (id: string, body?: { permanentDelete?: boolean }) => unwrap(http.delete<ApiResponse<TRole>>(`${baseEndpoint}/${id}`, { data: body }))
}
