import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import type { TMenuMetaOption } from '~/features/menuMetaOption/types'
import type { TFilterMenuMetaOptionSchema, TUpdateMenuMetaOptionPayload } from '~/validators/menuMetaOption'

const baseEndpoint = '/v1/menu-meta-option'

export const menuMetaOptionApi = {
  list: (params: TFilterMenuMetaOptionSchema) => unwrap(http.get<ApiResponse<PaginatedData<TMenuMetaOption>>>(baseEndpoint, { params })),
  detail: (id: string) => unwrap(http.get<ApiResponse<TMenuMetaOption>>(`${baseEndpoint}/${id}`)),
  update: (id: string, body: TUpdateMenuMetaOptionPayload) => unwrap(http.put<ApiResponse<TMenuMetaOption>>(`${baseEndpoint}/${id}`, body)),
  delete: (id: string) => unwrap(http.delete<ApiResponse<TMenuMetaOption>>(`${baseEndpoint}/${id}`))
}
