import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import type { TMenuCategory } from '~/features/menuCategory/types'
import { type TFilterMenuCategorySchema } from '~/validators/menuCategory'

export const menuCategoryApi = {
  list: (params: TFilterMenuCategorySchema) => unwrap(http.get<ApiResponse<PaginatedData<TMenuCategory>>>('/v1/menu-category', { params })),
  delete: (id: string) => unwrap(http.delete<ApiResponse<TMenuCategory>>(`/v1/menu-category/${id}`))
}
