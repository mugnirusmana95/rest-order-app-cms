import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import { toFormData } from '~/lib/form-data'
import type { TMenuCategory } from '~/features/menuCategory/types'
import type { TFilterSchema } from '~/validators/global'
import type { TCreateMenuCategorySchema, TUpdateMenuCategorySchema } from '~/validators/menuCategory'

const baseEndpoint = '/v1/menu-category'

export const menuCategoryApi = {
  list: (params: TFilterSchema) => unwrap(http.get<ApiResponse<PaginatedData<TMenuCategory>>>(baseEndpoint, { params })),
  create: (body: TCreateMenuCategorySchema) => unwrap(http.post<ApiResponse<TMenuCategory>>(baseEndpoint, toFormData(body), { headers: { 'Content-Type': 'multipart/form-data' } })),
  detail: (id: string) => unwrap(http.get<ApiResponse<TMenuCategory>>(`${baseEndpoint}/${id}`)),
  update: (id: string, body: TUpdateMenuCategorySchema) => unwrap(http.patch<ApiResponse<TMenuCategory>>(`${baseEndpoint}/${id}`, toFormData(body), { headers: { 'Content-Type': 'multipart/form-data' } })),
  delete: (id: string) => unwrap(http.delete<ApiResponse<TMenuCategory>>(`${baseEndpoint}/${id}`))
}
