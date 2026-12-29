import { createBrowserRouter } from 'react-router'

import PublicLayout from '~/routes/layouts/public'
import AuthLayout from '~/routes/layouts/auth'
import UnauthLayout from '~/routes/layouts/unauth'

import AuthGuard from '~/routes/layouts/authGuard'

import { publicRoute } from '~/routes/public'
import { authRoute } from '~/routes/auth'
import { unauthRoute } from '~/routes/unauth'

import NotFoundPage from '~/pages/auth/errors/notfound'

export const routes = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: publicRoute.map((item) => item),
  },
  {
    element: <AuthLayout />,
    children: authRoute.map(({ permissions, element, ...rest }) => ({
      ...rest,
      element: (
        <AuthGuard permissions={permissions}>
          {element}
        </AuthGuard>
      ),
    })),
  },
  {
    element: <UnauthLayout />,
    children: unauthRoute.map((item) => item),
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])