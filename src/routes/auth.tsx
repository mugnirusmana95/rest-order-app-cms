import DashboardPage from '~/pages/auth/dashboard'
import ProfilePage from '~/pages/auth/profile'
import MasterMenuCategoryPage from '~/pages/auth/masterMenuCategory'
import MasterFormMenuCategoryPage from '~/pages/auth/masterMenuCategory/form'

export const authRoute = [
  { path: '/dashboard', element: <DashboardPage /> },
  { path: '/profile', element: <ProfilePage /> },
  { path: '/master/menu-cetegory', element: <MasterMenuCategoryPage /> },
  { path: '/master/menu-cetegory/create', element: <MasterFormMenuCategoryPage /> },
  { path: '/master/menu-cetegory/update/:id', element: <MasterFormMenuCategoryPage /> },
]
