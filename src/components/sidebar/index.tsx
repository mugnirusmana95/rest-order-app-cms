import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router'
import { FaPlus } from 'react-icons/fa6'
import { IoCloseOutline } from 'react-icons/io5'

import Tooltip from '~/components/tooltip'
import { useClickOutside } from '~/hooks/useClickOutside'
import { useListMenu } from '~/components/sidebar/menus'
import type { TChildMenu, TMenu } from '~/components/sidebar/menus'
import SubMenu from '~/components/sidebar/subMenu'

type TSidebarProps = {
  mobileOpen?: boolean
  onCloseMobile?: () => void
}

const isHoverDevice = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches

const Sidebar = ({ mobileOpen = false, onCloseMobile }: TSidebarProps) => {
  const [showSidebar, setShowSidebar] = useState(false)
  const [selectedMenu, setSelectedMenu] = useState<TMenu | null>(null)

  const menus = useListMenu()
  const navigate = useNavigate()
  const location = useLocation()

  const sidebarRef = useClickOutside<HTMLDivElement>(
    () => setShowSidebar(false),
    {
      enabled: showSidebar,
      escape: true,
    },
  )

  const getTotalBadge = (menu: TChildMenu): number => {
    const selfBadge = menu.badge ?? 0

    if (!menu.children?.length) {
      return selfBadge
    }

    return (
      selfBadge +
      menu.children.reduce((total, child) => total + getTotalBadge(child), 0)
    )
  }

  const isActiveMenu = (menu: TMenu) => {
    const checkPath = (items: TMenu['children']): boolean => {
      if (!items) return false

      return items.some((item) => {
        const active =
          item.path &&
          (location.pathname === item.path ||
            location.pathname.startsWith(`${item.path}/`))

        return Boolean(active) || checkPath(item.children)
      })
    }

    const isDirectActive =
      menu.path &&
      (location.pathname === menu.path ||
        location.pathname.startsWith(`${menu.path}/`))

    return Boolean(isDirectActive) || checkPath(menu.children)
  }

  useEffect(() => {
    const activeMenu = menus.find((menu) => isActiveMenu(menu))
    setSelectedMenu(activeMenu ?? menus[0] ?? null)
    setShowSidebar(false)
    onCloseMobile?.()
  }, [location.pathname])

  useEffect(() => {
    if (!mobileOpen) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile?.()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen, onCloseMobile])

  const handleSelectMenu = (menu: TMenu) => {
    setSelectedMenu(menu)

    if (!menu.children?.length) {
      if (menu.path) {
        navigate(menu.path)
        setShowSidebar(false)
        onCloseMobile?.()
      }
      return
    }

    setShowSidebar((prev) => (selectedMenu?.id === menu.id ? !prev : true))
  }

  const handleHoverMenu = (menu: TMenu) => {
    if (!isHoverDevice()) return
    setSelectedMenu(menu)
    setShowSidebar(true)
  }

  const renderRailButtons = () =>
    menus.map((menu) => {
      const Icon = menu.icon
      const active = isActiveMenu(menu)
      const focused = selectedMenu?.id === menu.id
      const hasChildren = Boolean(menu.children?.length)
      const hasBadge = getTotalBadge(menu) > 0

      return (
        <Tooltip key={menu.id} label={menu.label} wFull>
          <button
            type="button"
            aria-label={menu.label}
            onClick={() => handleSelectMenu(menu)}
            onMouseEnter={() => handleHoverMenu(menu)}
            className={`w-full h-9 md:h-8 relative flex items-center justify-center rounded-md transition-colors duration-300 cursor-pointer
              ${active
                ? 'bg-theme-accent text-theme-on-accent shadow-sm'
                : focused
                  ? 'bg-white/15 text-theme-rail-active'
                  : 'text-theme-rail-text hover:text-theme-rail-active hover:bg-white/10'
              }`}
          >
            {Icon && <Icon size={20} />}

            <div className="w-fit flex flex-row items-center absolute gap-0.5 -top-0.5 right-0">
              {hasBadge && (
                <span className="w-1.5 h-1.5 rounded-full bg-danger ring-1 ring-theme-rail transition-colors duration-300" />
              )}
              {hasChildren && (
                <span className="pointer-events-none flex h-1.5 w-1.5 items-center justify-center rounded-full bg-theme-rail text-theme-rail-active ring-1 ring-theme-border-subtle">
                  <FaPlus size={6} />
                </span>
              )}
            </div>
          </button>
        </Tooltip>
      )
    })

  const renderPanelContent = (isMobileDrawer = false) =>
    selectedMenu && (
      <>
        <div className="w-full flex items-center gap-3 pb-4 border-b border-theme-border transition-colors duration-300">
          {selectedMenu.icon && (
            <selectedMenu.icon
              size={18}
              className="text-theme-accent shrink-0 transition-colors duration-300"
            />
          )}

          <span className="font-bold text-sm flex-1 truncate text-theme-text transition-colors duration-300">
            {selectedMenu.label}
          </span>

          {isMobileDrawer && (
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={onCloseMobile}
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-theme-text-secondary transition-colors duration-300 hover:bg-theme-hover hover:text-theme-text"
            >
              <IoCloseOutline size={18} />
            </button>
          )}
        </div>

        {/* Daftar Submenu Hanya Muncul Jika Punya Children */}
        {Boolean(selectedMenu.children?.length) ? (
          <div className="w-full flex-1 overflow-y-auto overflow-x-hidden pt-4 pr-1 no-scrollbar">
            <SubMenu
              menus={selectedMenu.children!}
              onNavigate={() => {
                setShowSidebar(false)
                onCloseMobile?.()
              }}
            />
          </div>
        ) : (
          isMobileDrawer &&
          selectedMenu.path && (
            <div className="pt-4">
              <button
                type="button"
                onClick={() => {
                  navigate(selectedMenu.path!)
                  onCloseMobile?.()
                }}
                className="w-full rounded-md bg-theme-accent-soft px-3 py-2 text-left text-sm font-semibold text-theme-accent transition-colors duration-300"
              >
                Open {selectedMenu.label}
              </button>
            </div>
          )
        )}
      </>
    )

  return (
    <>
      {/* Tablet & Desktop Rail + Flyout */}
      <div
        ref={sidebarRef}
        className="hidden md:flex w-fit h-full shrink-0 relative z-100"
        onMouseEnter={() => {
          if (isHoverDevice()) setShowSidebar(true)
        }}
        onMouseLeave={() => {
          if (isHoverDevice()) setShowSidebar(false)
        }}
      >
        <div className="w-12 h-full bg-theme-rail flex flex-col gap-5 p-2 z-101 text-theme-rail-active border-r border-theme-border-subtle transition-colors duration-300">
          <div className="w-full min-h-10 flex items-center justify-center font-bold">
            <img src="/vite.png" alt="logo" className="w-6 h-6 object-contain" />
          </div>

          <div className="w-full flex flex-col gap-4 items-center">
            {renderRailButtons()}
          </div>
        </div>

        <div
          className={`
            w-64 lg:w-72 h-full absolute top-0
            bg-theme-surface text-theme-text
            z-100 p-4
            flex flex-col
            transition-all duration-300
            border-r border-theme-border shadow-lg
            ${showSidebar && selectedMenu
              ? 'left-12 opacity-100'
              : '-left-72 opacity-0 pointer-events-none'
            }
          `}
        >
          {renderPanelContent(false)}
        </div>
      </div>

      {/* Mobile Drawer (< md) */}
      <div
        className={`fixed inset-0 z-100 md:hidden transition-opacity duration-300 ${mobileOpen
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none'
          }`}
      >
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        />

        <div
          className={`relative z-10 flex h-full w-fit max-w-[90vw] transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
        >
          <div className="w-13 h-full bg-theme-rail flex flex-col gap-5 p-2 text-theme-rail-active border-r border-theme-border-subtle transition-colors duration-300">
            <div className="w-full min-h-10 flex items-center justify-center font-bold">
              <img src="/vite.png" alt="logo" className="w-6 h-6 object-contain" />
            </div>

            <div className="w-full flex flex-col gap-4 items-center overflow-y-auto no-scrollbar">
              {renderRailButtons()}
            </div>
          </div>

          <div className="w-[min(17rem,calc(90vw-3.25rem))] h-full bg-theme-surface text-theme-text p-4 flex flex-col border-r border-theme-border shadow-2xl transition-colors duration-300">
            {renderPanelContent(true)}
          </div>
        </div>
      </div>
    </>
  )
}

export default Sidebar
