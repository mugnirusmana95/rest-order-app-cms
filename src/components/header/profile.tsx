
import { useState } from 'react'
import { Link } from 'react-router'

import { CgProfile } from 'react-icons/cg'
import { FaChevronRight } from 'react-icons/fa'
import { RiLogoutCircleLine } from 'react-icons/ri'
import { IoSettingsOutline } from 'react-icons/io5'

import { useLogout } from '~/features/auth/hook'
import { useClickOutside } from '~/hooks/useClickOutside'

import Confirmation from '~/components/confirmation'

const HeaderProfile = () => {
  const [openProfile, setOpenProfile] = useState(false)
  const [showConfirmLogout, setShowConfirmLogout] = useState(false)
  const onLogout = useLogout()

  const profileRef = useClickOutside<HTMLDivElement>(() => setOpenProfile(false), {
    enabled: openProfile,
    escape: true,
  })

  const menuItemClass = `
    w-full p-2 flex flex-row gap-2 items-center rounded
    text-theme-text-secondary hover:bg-theme-hover hover:text-theme-text
    cursor-pointer transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed
  `

  return (
    <div ref={profileRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={openProfile}
        className="flex flex-row h-full gap-2 md:gap-3 items-center font-bold text-theme-text hover:text-theme-accent cursor-pointer outline-none transition-colors duration-300"
        onClick={() => setOpenProfile((prev) => !prev)}
      >
        <div className="w-7 h-7 md:w-8 md:h-8 shrink-0 flex items-center justify-center rounded-full bg-theme-accent-soft text-theme-accent transition-colors duration-300">
          <CgProfile className="w-full h-full p-1" />
        </div>

        <span className="max-w-20 sm:max-w-36 truncate text-sm md:text-base">John</span>

        <FaChevronRight
          className={`text-xs transition-transform duration-200 ${openProfile ? 'rotate-90' : ''
            }`}
        />
      </button>

      <div
        role="menu"
        className={`
          absolute right-0 top-full mt-2 z-20 min-w-44 max-w-[calc(100vw-1.5rem)]
          p-2 flex flex-col gap-1 rounded-lg
          border border-theme-border bg-theme-surface text-theme-text
          shadow-xl origin-top-right transition-all duration-300
          ${openProfile
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-95 invisible pointer-events-none'
          }
        `}
      >
        <Link
          to="/profile"
          role="menuitem"
          className={menuItemClass}
          onClick={() => setOpenProfile(false)}
        >
          <CgProfile className="text-lg shrink-0" />
          <span>Profile</span>
        </Link>

        <button
          type="button"
          role="menuitem"
          disabled={onLogout?.isPending}
          className={menuItemClass}
          onClick={() => {
            setOpenProfile(false)
          }}
        >
          <IoSettingsOutline className="text-lg shrink-0" />
          <span>Setting</span>
        </button>

        <div className="my-1 border-t border-theme-border transition-colors duration-300" />

        <button
          type="button"
          role="menuitem"
          disabled={onLogout?.isPending}
          className={`${menuItemClass} hover:bg-danger-bg hover:text-danger!`}
          onClick={() => {
            setOpenProfile(false)
            setShowConfirmLogout(true)
          }}
        >
          <RiLogoutCircleLine className="text-lg shrink-0" />
          <span>
            {onLogout?.isPending ? 'Logging out...' : 'Logout'}
          </span>
        </button>
      </div>

      <Confirmation
        open={showConfirmLogout}
        title="Logout"
        message="Apakah anda yakin ingin keluar dari aplikasi?"
        onConfirm={() => onLogout?.mutate()}
        onClose={() => setShowConfirmLogout(false)}
      />
    </div>
  )
}

export default HeaderProfile
