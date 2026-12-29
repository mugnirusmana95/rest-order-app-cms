import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { Toaster } from 'sonner'

import { routes } from '~/routes'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '~/lib/query-client'

import { useThemeStore } from '~/stores/theme'

import './css/custom.css'
import './css/index.css'

const AppToaster = () => {
  const mode = useThemeStore((s) => s.mode)

  return (
    <Toaster
      theme={mode}
      position="bottom-center"
      richColors
      closeButton
      duration={4000} /* 4 detik */
    />
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={routes} />
      <AppToaster />
    </QueryClientProvider>
  </StrictMode>,
)
