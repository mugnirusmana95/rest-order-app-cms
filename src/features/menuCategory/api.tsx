import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import type { TMenuCategory } from '~/features/menuCategory/types'
import { type TFilterMenuCategorySchema } from '~/validators/menuCategory'

export const menuCategoryApi = {
  list: (params: TFilterMenuCategorySchema) => unwrap(http.get<ApiResponse<PaginatedData<TMenuCategory>>>('/v1/menu-category', { params })),
  create: (body: FormData) => unwrap(http.post<ApiResponse<TMenuCategory>>('/v1/menu-category', body, { headers: { 'Content-Type': 'multipart/form-data' }, })),
  detail: (id: string) => unwrap(http.get<ApiResponse<TMenuCategory>>(`/v1/menu-category/${id}`)),
  update: (id: string, body: FormData) => unwrap(http.put<ApiResponse<TMenuCategory>>(`/v1/menu-category/${id}`, body, { headers: { 'Content-Type': 'multipart/form-data' }, })),
  delete: (id: string) => unwrap(http.delete<ApiResponse<TMenuCategory>>(`/v1/menu-category/${id}`))
}
