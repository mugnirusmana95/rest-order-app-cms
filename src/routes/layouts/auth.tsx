import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'

import { useIsAuthed } from '~/features/auth/hook'

import Sidebar from '~/components/sidebar'
import Themebar from '~/components/themebar'
import Header from '~/components/header'

import { usePermissionStore } from '~/stores/permission'
import { useFeatureStore } from '~/stores/feature'
import { useRoleStore } from '~/stores/role'

import { useMenuCategoryStore } from '~/stores/menuCategory'
import { useMenuMetaStore } from '~/stores/menuMeta'
import { useMenuMetaOptionStore } from '~/stores/menuMetaOption'
import { useMenuStore } from '~/stores/menu'
import { useMenuConfigurationStore } from '~/stores/menuConfiguration'

const FILTER_GUARDS = [
  {
    prefis: '/master/access-management/permission',
    reset: () => usePermissionStore.getState().clearState(),
  },
  {
    prefis: '/master/access-management/feature',
    reset: () => useFeatureStore.getState().clearState(),
  },
  {
    prefis: '/master/access-management/role',
    reset: () => useRoleStore.getState().clearState(),
  },
  {
    prefis: '/master/access-management/role-permission',
    reset: () => usePermissionStore.getState().clearState(),
  },
  {
    prefix: '/master/menu-management/menu-category',
    reset: () => useMenuCategoryStore.getState().clearState(),
  },
  {
    prefix: '/master/menu-management/menu-meta',
    reset: () => useMenuMetaStore.getState().clearState(),
  },
  {
    prefix: '/master/menu-management/menu-meta-option',
    reset: () => useMenuMetaOptionStore.getState().clearState(),
  },
  {
    prefix: '/master/menu-management/menu',
    reset: () => useMenuStore.getState().clearState(),
  },
  {
    prefix: '/master/menu-management/menu-configuration',
    reset: () => useMenuConfigurationStore.getState().clearState(),
  }
]

const AuthLayout = () => {
  const isAuth = useIsAuthed()
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  useEffect(() => {
    const { pathname } = location

    for (const guard of FILTER_GUARDS) {
      const isInsideModule =
        pathname === guard.prefix || pathname.startsWith(`${guard.prefix}/`)

      if (!isInsideModule) {
        guard.reset()
      }
    }
  }, [location.pathname])

  useLayoutEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0
  }, [location.pathname])

  if (!isAuth) {
    const isLogout = location.state?.reason === 'logout'

    return (
      <Navigate
        to="/login"
        replace
        state={isLogout ? null : { from: location }}
      />
    )
  }

  return (
    <div className="h-dvh w-full overflow-hidden flex flex-row font-inter bg-theme-main text-theme-text transition-colors duration-300">
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />
      <Themebar top="top-12 lg:top-18" />

      <div className="flex-1 min-w-0 h-full flex flex-col bg-theme-main transition-colors duration-300 z-10">
        <Header onOpenSidebar={() => setMobileSidebarOpen(true)} />

        <main
          ref={mainRef}
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden no-scrollbar px-3 py-3 md:px-5 md:py-4 lg:px-7 lg:py-5"
        >
          <div
            key={location.pathname}
            className="w-full min-h-full animate-page-in motion-reduce:animate-none"
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default AuthLayout
