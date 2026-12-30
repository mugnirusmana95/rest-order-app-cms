import DashboardPage from '~/pages/auth/dashboard'
import ProfilePage from '~/pages/auth/profile'

import ListPermissionPage from '~/pages/auth/master/accessManagement/permission'
import UpdatePermissionPage from '~/pages/auth/master/accessManagement/permission/update'
import ListFeaturePage from '~/pages/auth/master/accessManagement/feature'
import UpdateFeaturePage from '~/pages/auth/master/accessManagement/feature/update'

import ListRolePage from '~/pages/auth/master/accessManagement/role'
import FormRolePage from '~/pages/auth/master/accessManagement/role/form'

import ListRolePermissionPage from '~/pages/auth/master/accessManagement/rolePermission'
import UpdateRolePermissionPage from '~/pages/auth/master/accessManagement/rolePermission/update'

import ListMenuCategoryPage from '~/pages/auth/master/menuManagement/menuCategory'
import FormMenuCategoryPage from '~/pages/auth/master/menuManagement/menuCategory/form'
import ListMenuMetaPage from '~/pages/auth/master/menuManagement/menuMeta'
import FormMenuMetaPage from '~/pages/auth/master/menuManagement/menuMeta/form'
import ListMenuMetaOptionPage from '~/pages/auth/master/menuManagement/menuMetaOption'
import UpdateMenuMetaOptionPage from '~/pages/auth/master/menuManagement/menuMetaOption/update'
import ListMenuPage from '~/pages/auth/master/menuManagement/menu'
import FormMenuPage from '~/pages/auth/master/menuManagement/menu/form'
import ListMenuConfigurationPage from '~/pages/auth/master/menuManagement/menuConfiguration'
import UpdateMenuConfigurationPage from '~/pages/auth/master/menuManagement/menuConfiguration/update'

export const authRoute = [
  { path: '/dashboard', element: <DashboardPage /> },
  { path: '/profile', element: <ProfilePage /> },

  { path: '/master/access-management/permission', permissions: 'permission.index', element: <ListPermissionPage /> },
  { path: '/master/access-management/permission/update/:id', permissions: ['permission.view', 'permission.update'], element: <UpdatePermissionPage /> },

  { path: '/master/access-management/feature', permissions: 'feature.index', element: <ListFeaturePage /> },
  { path: '/master/access-management/feature/update/:id', permissions: ['feature.vuew', 'feature.update'], element: <UpdateFeaturePage /> },

  { path: '/master/access-management/role', permissions: 'role.index', element: <ListRolePage /> },
  { path: '/master/access-management/role/create', permissions: 'role.create', element: <FormRolePage /> },
  { path: '/master/access-management/role/update/:id', permissions: ['role.view', 'role.update'], element: <FormRolePage /> },

  { path: '/master/access-management/role-permission', permissions: 'rolepermission.index', element: <ListRolePermissionPage /> },
  { path: '/master/access-management/role-permission/update', permissions: ['rolepermission.view', 'rolepermission.update'], element: <UpdateRolePermissionPage /> },

  { path: '/master/menu-management/menu-category', permissions: 'menucategory.index', element: <ListMenuCategoryPage /> },
  { path: '/master/menu-management/menu-category/create', permissions: 'menucategory.create', element: <FormMenuCategoryPage /> },
  { path: '/master/menu-management/menu-category/update/:id', permissions: ['menucategory.view', 'menucategory.update'], element: <FormMenuCategoryPage /> },

  { path: '/master/menu-management/menu-meta', permissions: 'menumeta.index', element: <ListMenuMetaPage /> },
  { path: '/master/menu-management/menu-meta/create', permissions: 'menumeta.index', element: <FormMenuMetaPage /> },
  { path: '/master/menu-management/menu-meta/update/:id', permissions: ['menumeta.view', 'menumeta.update'], element: <FormMenuMetaPage /> },

  { path: '/master/menu-management/menu-meta-option', permissions: 'menumetaoption.index', element: <ListMenuMetaOptionPage /> },
  { path: '/master/menu-management/menu-meta-option/update/:id', permissions: ['menumetaoption.view', 'menumetaoption.update'], element: <UpdateMenuMetaOptionPage /> },

  { path: '/master/menu-management/menu', permissions: 'menu.index', element: <ListMenuPage /> },
  { path: '/master/menu-management/menu/create', permissions: 'menu.create', element: <FormMenuPage /> },
  { path: '/master/menu-management/menu/update/:id', permissions: ['menu.view', 'menu.update'], element: <FormMenuPage /> },

  { path: '/master/menu-management/menu-configuration', permissions: 'menuconfiguration.index', element: <ListMenuConfigurationPage /> },
  { path: '/master/menu-management/menu-configuration/update/:menuId', permissions: ['menuconfiguration.view', 'menuconfiguration.update'], element: <UpdateMenuConfigurationPage /> },
]
