import { HiOutlineMenuAlt2 } from 'react-icons/hi'

import HeaderNotify from '~/components/header/notify'
import HeaderProfile from '~/components/header/profile'

type THeaderProps = {
  onOpenSidebar?: () => void
}

const Header = ({ onOpenSidebar }: THeaderProps) => {
  return (
    <header className="h-14 md:h-16 lg:h-20 w-full shrink-0 px-3 md:px-5 lg:px-7 transition-colors duration-300 border-b border-theme-border bg-theme-surface text-theme-text">
      <div className="w-full h-full flex flex-row items-center justify-between md:justify-end gap-3 md:gap-5">
        <div className="flex items-center gap-2.5 md:hidden">
          {onOpenSidebar && (
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={onOpenSidebar}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-theme-border bg-theme-main text-theme-text transition-colors duration-300 hover:border-theme-accent hover:text-theme-accent"
            >
              <HiOutlineMenuAlt2 size={20} />
            </button>
          )}

          <img src="/vite.png" alt="logo" className="w-6 h-6 object-contain" />
        </div>

        <div className="flex flex-row items-center justify-end gap-3 md:gap-5">
          <HeaderNotify />
          <HeaderProfile />
        </div>
      </div>
    </header>
  )
}

export default Header
