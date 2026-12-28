import DashboardPage from '~/pages/auth/dashboard'
import ProfilePage from '~/pages/auth/profile'

import ListFeaturePage from '~/pages/auth/master/access-management/feature'

import ListPermissionPage from '~/pages/auth/master/access-management/permission'

import ListRolePage from '~/pages/auth/master/access-management/role'

import ListRolePermissionPage from '~/pages/auth/master/access-management/rolePermission'

import ListMenuCategoryPage from '~/pages/auth/master/menu-management/menuCategory'
import FormMenuCategoryPage from '~/pages/auth/master/menu-management/menuCategory/form'
import ListMenuMetaPage from '~/pages/auth/master/menu-management/menuMeta'
import FormMenuMetaPage from '~/pages/auth/master/menu-management/menuMeta/form'
import ListMenuMetaOptionPage from '~/pages/auth/master/menu-management/menuMetaOption'
import UpdateMenuMetaOptionPage from '~/pages/auth/master/menu-management/menuMetaOption/update'
import ListMenuPage from '~/pages/auth/master/menu-management/menu'
import FormMenuPage from '~/pages/auth/master/menu-management/menu/form'
import ListMenuConfigurationPage from '~/pages/auth/master/menu-management/menuConfiguration'
import UpdateMenuConfigurationPage from '~/pages/auth/master/menu-management/menuConfiguration/update'

export const authRoute = [
  { path: '/dashboard', element: <DashboardPage /> },
  { path: '/profile', element: <ProfilePage /> },

  { path: '/master/access-management/permission', element: <ListPermissionPage /> },

  { path: '/master/access-management/feature', element: <ListFeaturePage /> },

  { path: '/master/access-management/role', element: <ListRolePage /> },

  { path: '/master/access-management/role-permission', element: <ListRolePermissionPage /> },

  { path: '/master/menu-management/menu-category', element: <ListMenuCategoryPage /> },
  { path: '/master/menu-management/menu-category/create', element: <FormMenuCategoryPage /> },
  { path: '/master/menu-management/menu-category/update/:id', element: <FormMenuCategoryPage /> },

  { path: '/master/menu-management/menu-meta', element: <ListMenuMetaPage /> },
  { path: '/master/menu-management/menu-meta/create', element: <FormMenuMetaPage /> },
  { path: '/master/menu-management/menu-meta/update/:id', element: <FormMenuMetaPage /> },

  { path: '/master/menu-management/menu-meta-option', element: <ListMenuMetaOptionPage /> },
  { path: '/master/menu-management/menu-meta-option/update/:id', element: <UpdateMenuMetaOptionPage /> },

  { path: '/master/menu-management/menu', element: <ListMenuPage /> },
  { path: '/master/menu-management/menu/create', element: <FormMenuPage /> },
  { path: '/master/menu-management/menu/update/:id', element: <FormMenuPage /> },

  { path: '/master/menu-management/menu-configuration', element: <ListMenuConfigurationPage /> },
  { path: '/master/menu-management/menu-configuration/update/:menuId', element: <UpdateMenuConfigurationPage /> },
]
