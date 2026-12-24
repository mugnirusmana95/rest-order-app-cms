import { http, unwrap } from '~/lib/axios'
import type { ApiResponse, PaginatedData } from '~/lib/api-types'
import type { TMenu } from '~/features/menu/types'
import type { TMenuConfiguration } from '~/features/menuConfiguration/types'
import type { TFilterMenuPayload } from '~/validators/menu'
import type { TUpdateMenuConfigurationPayload } from '~/validators/menuConfiguration'

const baseEndpoint = '/v1/menu-configuration'

export const menuConfigurationApi = {
  list: (params: TFilterMenuPayload) => unwrap(http.get<ApiResponse<PaginatedData<TMenuConfiguration>>>(baseEndpoint, { params })),
  detail: (menuId: string) => unwrap(http.get<ApiResponse<TMenu>>(`${baseEndpoint}/${menuId}`)),
  update: (menuId: string, body: TUpdateMenuConfigurationPayload) => unwrap(http.put<ApiResponse<TMenuConfiguration>>(`${baseEndpoint}/${menuId}`, body)),
}
