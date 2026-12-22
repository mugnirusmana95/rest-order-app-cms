import { useQuery } from '@tanstack/react-query'

import { fileApi } from '~/features/file/api'

export const useGetFileUrl = (fileId?: string | null) => {
  return useQuery({
    queryKey: ['get-file-url', fileId],
    queryFn: async () => {
      const response = await fileApi.url(fileId!)
      return response?.data
    },
    enabled: Boolean(fileId),
    staleTime: 60_000,
  })
}