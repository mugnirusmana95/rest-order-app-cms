import { useState } from 'react'
import { BsGearFill } from 'react-icons/bs'
import { HiOutlineCheck } from 'react-icons/hi'
import {
  IoCloseOutline,
  IoColorPaletteOutline,
  IoMoon,
  IoSunny,
} from 'react-icons/io5'

import FormToggle from '~/components/formToggle'
// import FormSelect from '~/components/formSelect'
import { useClickOutside } from '~/hooks/useClickOutside'
import { useTranslation } from '~/hooks/useTranslation'
import { THEMES, useThemeStore } from '~/stores/theme'
// import {
//   LOCALES,
//   useLocaleStore,
//   type TLocale
// } from '~/stores/locale'

export type TThemebarProps = {
  top?: string
}

const isHoverDevice = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches

const Themebar = ({
  top = 'top-18 md:top-24',
}: TThemebarProps) => {
  const [showBar, setShowBar] = useState(false)
  const { mode, theme, setMode, setTheme } = useThemeStore()
  // const {
  //   locale,
  //   // setLocale
  // } = useLocaleStore()
  const { t } = useTranslation()
  const scope = { type: 'components', target: 'themebar' } as const

  const barRef = useClickOutside<HTMLDivElement>(() => setShowBar(false), {
    enabled: showBar,
    escape: true,
  })

  return (
    <div
      ref={barRef}
      className={`fixed ${top} right-0 z-101 w-[min(18rem,calc(100vw-2.5rem))] sm:w-72 transition-transform duration-300 ${showBar ? 'translate-x-0' : 'translate-x-full'
        }`}
      onMouseEnter={() => {
        if (isHoverDevice()) setShowBar(true)
      }}
      onMouseLeave={() => {
        if (isHoverDevice()) setShowBar(false)
      }}
    >
      <button
        type="button"
        aria-label="Toggle theme settings"
        aria-expanded={showBar}
        onClick={() => setShowBar((prev) => !prev)}
        className="absolute top-4 -left-9 md:-left-8 flex h-9 w-9 md:h-8 md:w-8 cursor-pointer items-center justify-center rounded-l-xl border border-r-0 border-theme-accent bg-theme-accent text-theme-on-accent shadow-lg transition-colors duration-300 hover:bg-theme-accent-hover"
      >
        <BsGearFill
          size={15}
          className={`transition-transform duration-500 ${showBar ? 'rotate-90' : 'animate-spin [animation-duration:6s]'
            }`}
        />
      </button>

      <div className="flex max-h-[calc(100dvh-6rem)] flex-col gap-4 overflow-y-auto no-scrollbar rounded-l-xl border border-r-0 border-theme-border bg-theme-surface p-3.5 sm:p-4 text-theme-text shadow-2xl transition-colors duration-300">
        <div className="flex items-center justify-between border-b border-theme-border pb-3 transition-colors duration-300">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-theme-accent-soft text-theme-accent transition-colors duration-300">
              <IoColorPaletteOutline size={18} />
            </div>

            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-bold text-theme-text transition-colors duration-300">
                {t('appearance', { type: 'components', target: 'themebar' })}
              </span>
              <span className="truncate text-[11px] capitalize text-theme-text-muted transition-colors duration-300">
                {theme} · {t('modeMode', { ...scope, params: { mode: t(mode, scope) } })}
              </span>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close theme settings"
            onClick={() => setShowBar(false)}
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-theme-text-secondary transition-colors duration-300 hover:bg-theme-hover hover:text-theme-text md:hidden"
          >
            <IoCloseOutline size={18} />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-theme-text-muted transition-colors duration-300">
            Mode
          </span>

          <div className="flex items-center justify-between gap-3 rounded-lg border border-theme-border bg-theme-main/70 p-2.5 sm:p-3 transition-colors duration-300">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-theme-secondary text-theme-accent transition-colors duration-300">
                {mode === 'dark' ? <IoMoon size={14} /> : <IoSunny size={14} />}
              </span>

              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-theme-text transition-colors duration-300">
                  {t('darkMode', { type: 'components', target: 'themebar' })}
                </span>
                <span className="truncate text-[11px] capitalize text-theme-text-muted transition-colors duration-300">
                  {t('modeActive', { ...scope, params: { mode: t(mode, scope) } })}
                </span>
              </div>
            </div>

            <FormToggle
              size="md"
              aria-label="Toggle dark mode"
              checked={mode === 'dark'}
              onChange={(checked) => setMode(checked ? 'dark' : 'light')}
              iconOn={<IoMoon size={10} />}
              iconOff={<IoSunny size={10} />}
            />
          </div>
        </div>

        {/* <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-theme-text-muted transition-colors duration-300">
              {t('languages', { type: 'components', target: 'themebar' })}
            </span>
            <span className="rounded-full bg-theme-accent-soft px-2 py-0.5 text-[11px] font-medium text-theme-accent transition-colors duration-300 uppercase">
              {locale}
            </span>
          </div>

          <div className="w-full">
            <FormSelect
              value={locale}
              onChange={(item) => setLocale(item as TLocale)}
              options={LOCALES.map((l) => ({ value: l, label: l.toUpperCase() }))}
            />
          </div>
        </div> */}

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-theme-text-muted transition-colors duration-300">
              {t("colorPalette", { type: "components", target: "themebar" })}
            </span>
            <span className="rounded-full bg-theme-accent-soft px-2 py-0.5 text-[11px] font-medium capitalize text-theme-accent transition-colors duration-300">
              {theme}
            </span>
          </div>

          <div className="grid max-h-60 grid-cols-2 gap-2 overflow-y-auto no-scrollbar pr-0.5">
            {THEMES.map((item) => {
              const isActive = theme === item

              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setTheme(item)}
                  className={`flex cursor-pointer flex-col-reverse gap-2 rounded-lg border p-2 sm:p-2.5 text-left transition-all duration-300 ${isActive
                    ? 'border-theme-accent bg-theme-accent-soft/60 text-theme-accent ring-1 ring-theme-accent/30'
                    : 'border-theme-border bg-theme-main/50 text-theme-text hover:border-theme-accent/50 hover:bg-theme-hover'
                    }`}
                >
                  <div
                    data-theme={item}
                    data-mode={mode}
                    className="flex w-full items-center gap-1 rounded-md border border-theme-border bg-theme-surface p-1.5 transition-colors duration-300"
                  >
                    <span className="h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full bg-theme-rail transition-colors duration-300" />
                    <span className="h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full bg-theme-accent transition-colors duration-300" />
                    <span className="h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full bg-theme-secondary transition-colors duration-300" />
                    <span className="h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full border border-theme-border bg-theme-main transition-colors duration-300" />
                  </div>

                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="truncate text-xs font-semibold capitalize">
                      {item}
                    </span>

                    {isActive && (
                      <HiOutlineCheck size={14} className="shrink-0 text-theme-accent" />
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  )
}

export default Themebar
