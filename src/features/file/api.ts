import { http, unwrap } from '~/lib/axios'
import type { ApiResponse } from '~/lib/api-types'
import type { TFileUrl } from '~/features/file/types'

export const fileApi = {
  url: (fileId: string) => unwrap(http.get<ApiResponse<TFileUrl>>(`/v1/file/url/${fileId}`)),
}
