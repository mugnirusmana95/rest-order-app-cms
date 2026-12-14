import { createStore } from '~/lib/create-store'

export type TLocale = 'id' | 'en'

export const LOCALES: TLocale[] = ['id', 'en']
export const DEFAULT_LOCALE: TLocale = 'id'

const STORAGE_KEY = 'locale'
const root = document.documentElement

const read = <V extends string>(key: string, allowed: V[], fallback: V): V => {
  try {
    const saved = localStorage.getItem(key) as V | null
    if (saved && allowed.includes(saved)) return saved
  } catch { }
  return fallback
}

const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value)
  } catch { }
}

const initialLocale = read(STORAGE_KEY, LOCALES, DEFAULT_LOCALE)
root.setAttribute('lang', initialLocale)

type TLocaleStore = {
  locale: TLocale
  setLocale: (locale: TLocale) => void
  toggleLocale: () => void
}

export const useLocaleStore = createStore<TLocaleStore>(
  (set, get) => ({
    locale: initialLocale,

    setLocale: (locale) => {
      if (locale === get().locale) return
      root.setAttribute('lang', locale)
      write(STORAGE_KEY, locale)
      set({ locale })
    },
    toggleLocale: () => get().setLocale(get().locale === 'id' ? 'en' : 'id'),
  }),
  {
    name: 'localeStore',
    persist: {
      name: 'locale',
      partialize: (state) => ({ locale: state.locale }),
    },
  },
)