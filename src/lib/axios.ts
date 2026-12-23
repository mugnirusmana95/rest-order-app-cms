import axios from 'axios'
import { toast } from 'sonner'
import type { AxiosResponse } from 'axios'

import { useAuthStore } from '~/stores/auth'
import { useLocaleStore } from '~/stores/locale'
import { useThemeStore } from '~/stores/theme'
import type { ApiResponse } from '~/lib/api-types'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
  withCredentials: true,
})

http.interceptors.request.use((config) => {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const locale = useLocaleStore.getState().locale ?? 'id'
  const { mode = 'light', theme = 'rose' } = useThemeStore.getState()

  config.headers['X-Timezone'] = timezone
  config.headers['X-Locale'] = locale
  config.headers['X-Theme-Mode'] = mode
  config.headers['X-Theme-Name'] = theme

  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error?.response?.data?.message || error?.message || 'Someting went wrong'

    toast.error(message)

    if (axios.isAxiosError(error) && (error?.response?.data?.status === 401 || error.response?.status === 401)) {
      useAuthStore.getState().logout()
    }
    return Promise.reject(error)
  },
)

export const unwrap = <T>(p: Promise<AxiosResponse<ApiResponse<T>>>) => p.then((r) => r.data)