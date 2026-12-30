import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import type { TMenuMetaOption } from '~/features/menuMetaOption/types'
import type { TFilterSchema } from '~/validators/global'
import type { TUpdateMenuMetaOptionPayload } from '~/validators/menuMetaOption'

const baseEndpoint = '/v1/menu-meta-option'

export const menuMetaOptionApi = {
  list: (params: TFilterSchema) => unwrap(http.get<ApiResponse<PaginatedData<TMenuMetaOption>>>(baseEndpoint, { params })),
  detail: (id: string) => unwrap(http.get<ApiResponse<TMenuMetaOption>>(`${baseEndpoint}/${id}`)),
  update: (id: string, body: TUpdateMenuMetaOptionPayload) => unwrap(http.patch<ApiResponse<TMenuMetaOption>>(`${baseEndpoint}/${id}`, body)),
  delete: (id: string) => unwrap(http.delete<ApiResponse<TMenuMetaOption>>(`${baseEndpoint}/${id}`))
}
