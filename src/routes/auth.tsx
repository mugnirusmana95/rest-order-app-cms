import DashboardPage from '~/pages/auth/dashboard'
import ProfilePage from '~/pages/auth/profile'
import ListMenuCategoryPage from '~/pages/auth/master/menuCategory'
import FormMenuCategoryPage from '~/pages/auth/master/menuCategory/form'
import ListMenuMetaPage from '~/pages/auth/master/menuMeta'
import FormMenuMetaPage from '~/pages/auth/master/menuMeta/form'
import ListMenuPage from '~/pages/auth/master/menu'
import FormMenuPage from '~/pages/auth/master/menu/form'


export const authRoute = [
  { path: '/dashboard', element: <DashboardPage /> },
  { path: '/profile', element: <ProfilePage /> },

  { path: '/master/menu-category', element: <ListMenuCategoryPage /> },
  { path: '/master/menu-category/create', element: <FormMenuCategoryPage /> },
  { path: '/master/menu-category/update/:id', element: <FormMenuCategoryPage /> },

  { path: '/master/menu-meta', element: <ListMenuMetaPage /> },
  { path: '/master/menu-meta/create', element: <FormMenuMetaPage /> },
  { path: '/master/menu-meta/update/:id', element: <FormMenuMetaPage /> },

  { path: '/master/menu', element: <ListMenuPage /> },
  { path: '/master/menu/create', element: <FormMenuPage /> },
  { path: '/master/menu/update/:id', element: <FormMenuPage /> },
]
