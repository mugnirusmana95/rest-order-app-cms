import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import type { TMenuMeta } from '~/features/menuMeta/types'
import type { TFilterSchema } from '~/validators/global'
import type { TCreateMenuMetaPayload, TUpdateMenuMetaPayload } from '~/validators/menuMeta'

const baseEndpoint = '/v1/menu-meta'

export const menuMetaApi = {
  list: (params: TFilterSchema) => unwrap(http.get<ApiResponse<PaginatedData<TMenuMeta>>>(baseEndpoint, { params })),
  create: (body: TCreateMenuMetaPayload) => unwrap(http.post<ApiResponse<TMenuMeta>>(baseEndpoint, body)),
  detail: (id: string) => unwrap(http.get<ApiResponse<TMenuMeta>>(`${baseEndpoint}/${id}`)),
  update: (id: string, body: TUpdateMenuMetaPayload) => unwrap(http.patch<ApiResponse<TMenuMeta>>(`${baseEndpoint}/${id}`, body)),
  // delete: (id: string) => unwrap(http.delete<ApiResponse<TMenuMeta>>(`${baseEndpoint}/${id}`))
}
