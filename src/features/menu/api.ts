import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import { toFormData } from '~/lib/form-data'
import type { TMenu } from '~/features/menu/types'
import type { TFilterPayload } from '~/validators/global'
import type { TCreateMenuPayload, TUpdateMenuPayload } from '~/validators/menu'

const baseEndpoint = '/v1/menu'

export const menuApi = {
  list: (params: TFilterPayload) => unwrap(http.get<ApiResponse<PaginatedData<TMenu>>>(baseEndpoint, { params })),
  create: (body: TCreateMenuPayload) => unwrap(http.post<ApiResponse<TMenu>>(baseEndpoint, toFormData(body), { headers: { 'Content-Type': 'multipart/form-data' } })),
  detail: (id: string) => unwrap(http.get<ApiResponse<TMenu>>(`${baseEndpoint}/${id}`)),
  update: (id: string, body: TUpdateMenuPayload) => unwrap(http.patch<ApiResponse<TMenu>>(`${baseEndpoint}/${id}`, toFormData(body), { headers: { 'Content-Type': 'multipart/form-data' } })),
  delete: (id: string, body?: { permanentDelete?: boolean }) => unwrap(http.delete<ApiResponse<TMenu>>(`${baseEndpoint}/${id}`, { data: body }))
}
