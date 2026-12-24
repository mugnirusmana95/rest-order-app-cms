import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { SlArrowDown } from 'react-icons/sl'

import type { TChildMenu } from './menus'

type TProps = {
  menus: TChildMenu[]
  level?: number
  isOpen?: boolean
  onNavigate?: () => void
}

const SubMenu = ({ menus, level = 0, isOpen = true, onNavigate }: TProps) => {
  const location = useLocation()
  const [expanded, setExpanded] = useState<string[]>([])

  const hasChildren = (menu: TChildMenu) => Boolean(menu.children?.length)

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

  const formatBadge = (count: number, max = 99): string => {
    return count > max ? `${max}+` : String(count)
  }

  const isActive = (path?: string) => {
    if (!path) return false

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    )
  }

  const findActiveParents = (
    items: TChildMenu[],
    parents: string[] = []
  ): string[] => {
    for (const item of items) {
      if (isActive(item.path)) {
        return parents
      }

      if (item.children?.length) {
        const result = findActiveParents(item.children, [
          ...parents,
          item.id,
        ])

        if (result.length) return result
      }
    }

    return []
  }

  useEffect(() => {
    const activeParents = findActiveParents(menus)
    setExpanded(activeParents)
  }, [location.pathname, menus, isOpen])

  const toggleExpand = (id: string) => {
    setExpanded((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    )
  }

  return (
    <div className="w-full flex flex-col gap-1.5">
      {menus.map((menu) => {
        const hasSubmenu = hasChildren(menu)
        const isExpanded = expanded.includes(menu.id)
        const active = isActive(menu.path)
        const totalBadge = getTotalBadge(menu)

        const menuClass = `
          w-full min-h-9 flex items-center justify-between gap-2.5
          px-2.5 py-2 rounded-md transition-colors duration-300 text-sm cursor-pointer
          ${active
            ? 'bg-theme-accent-soft text-theme-accent font-semibold'
            : 'text-theme-text-secondary hover:bg-theme-hover hover:text-theme-accent'
          }
        `

        const menuContent = (
          <>
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div
                className={`min-w-2 w-2 min-h-2 h-2 rounded-full border transition-colors duration-300 ${active
                  ? 'border-theme-accent bg-theme-accent'
                  : 'border-current'
                  }`}
              />
              <span className="truncate text-left">{menu.label}</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {totalBadge > 0 && (
                <span className="rounded-full bg-theme-accent text-theme-on-accent transition-colors duration-300 px-2 py-0.5 text-[11px] leading-none font-medium">
                  {formatBadge(totalBadge)}
                </span>
              )}

              {hasSubmenu && (
                <SlArrowDown
                  size={10}
                  className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''
                    }`}
                />
              )}
            </div>
          </>
        )

        return (
          <div key={menu.id} className="w-full flex flex-col">
            {hasSubmenu ? (
              <button
                type="button"
                onClick={() => toggleExpand(menu.id)}
                className={menuClass}
              >
                {menuContent}
              </button>
            ) : menu.path ? (
              <NavLink
                to={menu.path}
                onClick={onNavigate}
                className={menuClass}
              >
                {menuContent}
              </NavLink>
            ) : (
              <div className={menuClass}>{menuContent}</div>
            )}

            {hasSubmenu && isExpanded && (
              <div className="mt-1.5 ml-3 pl-2 flex flex-col gap-1.5">
                <SubMenu
                  menus={menu.children!}
                  level={level + 1}
                  isOpen={isOpen}
                  onNavigate={onNavigate}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default SubMenu