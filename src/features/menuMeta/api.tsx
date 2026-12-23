import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import type { TMenuMeta } from '~/features/menuMeta/types'
import type { TFilterMenuMetaSchema, TCreateMenuMetaSchema, TUpdateMenuMetaSchema } from '~/validators/menuMeta'

const baseEndpoint = '/v1/menu-meta'

export const menuMetaApi = {
  list: (params: TFilterMenuMetaSchema) => unwrap(http.get<ApiResponse<PaginatedData<TMenuMeta>>>(baseEndpoint, { params })),
  create: (body: TCreateMenuMetaSchema) => unwrap(http.post<ApiResponse<TMenuMeta>>(baseEndpoint, body, { headers: { 'Content-Type': 'multipart/form-data' }, })),
  detail: (id: string) => unwrap(http.get<ApiResponse<TMenuMeta>>(`${baseEndpoint}/${id}`)),
  update: (id: string, body: TUpdateMenuMetaSchema) => unwrap(http.put<ApiResponse<TMenuMeta>>(`${baseEndpoint}/${id}`, body, { headers: { 'Content-Type': 'multipart/form-data' }, })),
  // delete: (id: string) => unwrap(http.delete<ApiResponse<TMenuMeta>>(`/${baseEndpoint}/${id}`))
}
