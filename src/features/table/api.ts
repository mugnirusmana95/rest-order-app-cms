import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import type { TTable } from '~/features/table/types'
import type { TFilterSchema } from '~/validators/global'
import type { TCreateTableSchema, TUpdateTableSchema } from '~/validators/table'

const baseEndpoint = '/v1/table'

export const tableApi = {
  list: (params: TFilterSchema) => unwrap(http.get<ApiResponse<PaginatedData<TTable>>>(baseEndpoint, { params })),
  create: (body: TCreateTableSchema) => unwrap(http.post<ApiResponse<TTable>>(baseEndpoint, body)),
  detail: (id: string) => unwrap(http.get<ApiResponse<TTable>>(`${baseEndpoint}/${id}`)),
  update: (id: string, body: TUpdateTableSchema) => unwrap(http.patch<ApiResponse<TTable>>(`${baseEndpoint}/${id}`, body)),
  generateQr: (id: string) =>
    http.put<Blob>(`${baseEndpoint}/generate-qr/${id}`, {}, {
      responseType: 'blob'
    }),
}
