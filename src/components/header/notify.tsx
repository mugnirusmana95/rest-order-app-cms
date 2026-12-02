
import { useState, useMemo } from 'react'
import { Link } from 'react-router'
import moment from 'moment/moment'

import { IoIosNotifications } from 'react-icons/io'

import { useClickOutside } from '~/hooks/useClickOutside'

type TNotifyItem = {
  id: string
  path?: string | null
  title: string
  message: string
  createdAt: string
  hasRead: boolean
}

const HeaderNotify = () => {
  const [openNotify, setOpenNotify] = useState(false)

  const listNotify: TNotifyItem[] = [
    {
      id: '1',
      path: '/notify/1',
      title: 'Title 1',
      message: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat',
      createdAt: '2026-11-25T02:30:11+07',
      hasRead: false,
    },
    {
      id: '2',
      path: null,
      title: 'Title 2',
      message: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat',
      createdAt: '2026-11-25T02:30:11+07',
      hasRead: true,
    },
  ]

  const hasUnRead = useMemo(() => {
    return listNotify.some((item) => !item.hasRead)
  }, [listNotify])

  const notifyRef = useClickOutside<HTMLDivElement>(() => setOpenNotify(false), {
    enabled: openNotify,
    escape: true,
  })

  const renderItemNotify = (item: TNotifyItem, index: number) => {
    const targetDate = moment(item.createdAt)
    const now = moment()
    const humanizeDate = moment.duration(targetDate.diff(now)).humanize(true)

    return (
      <Link
        key={`header-notify-${index}`}
        to={item.path ?? '#'}
        role="menuitem"
        className={`
          relative w-full flex flex-col gap-1 p-2 rounded border transition-colors duration-300
          ${item.hasRead
            ? 'border-theme-border text-theme-text-muted hover:bg-theme-hover'
            : 'border-theme-accent bg-theme-accent-soft/40 text-theme-text hover:bg-theme-accent-soft/70'
          }
          ${item.path ? 'cursor-pointer' : 'cursor-default'}
        `}
        onClick={() => setOpenNotify(false)}
      >
        {!item.hasRead && (
          <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-theme-accent transition-colors duration-300 animate-pulse" />
        )}

        <span className="font-bold text-sm pr-4">
          {item.title}
        </span>

        <span className="text-sm text-left line-clamp-2 wrap-break-word">
          {item.message}
        </span>

        <span className="text-theme-text-muted transition-colors duration-300 text-right text-xs">
          {humanizeDate}
        </span>
      </Link>
    )
  }

  const renderNotify = () => {
    if (listNotify.length > 0) {
      return listNotify.map((item, index) => renderItemNotify(item, index))
    }

    return (
      <span className="italic text-xs text-center text-theme-text-muted transition-colors duration-300 py-4">
        No notify available
      </span>
    )
  }

  return (
    <div ref={notifyRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={openNotify}
        className="relative flex items-center justify-center h-full cursor-pointer outline-none text-theme-text hover:text-theme-accent transition-colors duration-300"
        onClick={() => setOpenNotify((prev) => !prev)}
      >
        <IoIosNotifications
          className={`text-2xl sm:text-3xl md:text-4xl origin-top transition-transform motion-reduce:transition-none ${openNotify
            ? 'rotate-18 duration-500 ease-swing'
            : 'rotate-0 duration-300 ease-out'
            }`}
        />

        {hasUnRead && (
          <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 w-2 md:w-3 h-2 md:h-3 rounded-full bg-theme-accent transition-colors duration-300 animate-pulse" />
        )}
      </button>

      <div
        role="menu"
        className={`
          fixed inset-x-3 top-16 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 z-20
          sm:w-80
          p-2 flex flex-col gap-3 rounded-lg
          border border-theme-border bg-theme-surface text-theme-text shadow-xl
          origin-top-right transition-all duration-300
          ${openNotify
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-95 invisible pointer-events-none'
          }
        `}
      >
        <div className="w-full h-full max-h-100 overflow-y-auto no-scrollbar flex flex-col gap-2">
          {renderNotify()}
        </div>

        {listNotify.length > 0 && (
          <div className="border-t border-theme-border transition-colors duration-300 pt-2">
            <Link
              to="/notify"
              className="block font-semibold text-sm text-center text-theme-text-secondary hover:text-theme-accent transition-colors duration-300"
              onClick={() => setOpenNotify(false)}
            >
              See All
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default HeaderNotify
