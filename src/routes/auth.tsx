import DashboardPage from '~/pages/auth/dashboard'
import ProfilePage from '~/pages/auth/profile'
import MasterMenuCategoryPage from '~/pages/auth/masterMenuCategory'

export const authRoute = [
  { path: '/dashboard', element: <DashboardPage /> },
  { path: '/profile', element: <ProfilePage /> },
  { path: 'master/menu-cetegory', element: <MasterMenuCategoryPage /> },
]
