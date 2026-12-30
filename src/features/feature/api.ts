import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import type { TFeature } from '~/features/feature/types'
import type { TFilterSchema } from '~/validators/global'
import type { TCreateFeatureSchema, TUpdateFeatureSchema } from '~/validators/feature'

const baseEndpoint = '/v1/feature'

export const featureApi = {
  list: (params: TFilterSchema) => unwrap(http.get<ApiResponse<PaginatedData<TFeature>>>(baseEndpoint, { params })),
  create: (body: TCreateFeatureSchema) => unwrap(http.post<ApiResponse<TFeature>>(baseEndpoint, body)),
  detail: (id: string) => unwrap(http.get<ApiResponse<TFeature>>(`${baseEndpoint}/${id}`)),
  update: (id: string, body: TUpdateFeatureSchema) => unwrap(http.patch<ApiResponse<TFeature>>(`${baseEndpoint}/${id}`, body)),
  delete: (id: string, body?: { permanentDelete?: boolean }) => unwrap(http.delete<ApiResponse<TFeature>>(`${baseEndpoint}/${id}`, { data: body }))
}
