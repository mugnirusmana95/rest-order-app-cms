import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import type { TMenu } from '~/features/menu/types'
import type { TMenuConfiguration } from '~/features/menuConfiguration/types'
import type { TFilterPayload } from '~/validators/global'
import type { TUpdateMenuConfigurationPayload } from '~/validators/menuConfiguration'

const baseEndpoint = '/v1/menu-configuration'

export const menuConfigurationApi = {
  list: (params: TFilterPayload) => unwrap(http.get<ApiResponse<PaginatedData<TMenu>>>(baseEndpoint, { params })),
  detail: (menuId: string) => unwrap(http.get<ApiResponse<TMenuConfiguration>>(`${baseEndpoint}/${menuId}`)),
  update: (menuId: string, body: TUpdateMenuConfigurationPayload) => unwrap(http.patch<ApiResponse<TMenuConfiguration>>(`${baseEndpoint}/${menuId}`, body)),
}
