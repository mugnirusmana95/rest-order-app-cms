import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'

import { useIsAuthed } from '~/stores/auth'

import Sidebar from '~/components/sidebar'
import Themebar from '~/components/themebar'
import Header from '~/components/header'

const AuthLayout = () => {
  const isAuth = useIsAuthed()
  const location = useLocation()
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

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

        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-3 py-3 md:px-5 md:py-4 lg:px-7 lg:py-5">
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
