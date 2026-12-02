import { createStore } from '~/lib/create-store'

export type TMode = 'light' | 'dark'
export type TTheme = 'rose' | 'emerald' | 'ember' | 'violet' | 'cyan' | 'indigo' | 'amber' | 'slate'

export const MODES: TMode[] = ['light', 'dark']
export const THEMES: TTheme[] = ['rose', 'emerald', 'ember', 'violet', 'cyan', 'indigo', 'amber', 'slate']

export const DEFAULT_MODE: TMode = 'light'
export const DEFAULT_THEME: TTheme = 'rose'

const root = document.documentElement

const read = <V extends string>(key: string, allowed: V[], fallback: V): V => {
  try {
    const saved = localStorage.getItem(key) as V | null
    if (saved && allowed.includes(saved)) return saved
  } catch {
    // localStorage tidak tersedia, pakai default
  }
  return fallback
}

const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    // localStorage tidak tersedia
  }
}

const initialMode = read('mode', MODES, DEFAULT_MODE)
const initialTheme = read('theme', THEMES, DEFAULT_THEME)
root.setAttribute('data-mode', initialMode)
root.setAttribute('data-theme', initialTheme)

type TThemeStore = {
  mode: TMode
  theme: TTheme
  setMode: (mode: TMode) => void
  setTheme: (theme: TTheme) => void
  toggleMode: () => void
}

export const useThemeStore = createStore<TThemeStore>(
  (set, get) => ({
    mode: initialMode,
    theme: initialTheme,

    setMode: (mode) => {
      root.setAttribute('data-mode', mode)
      write('mode', mode)
      set({ mode })
    },
    setTheme: (theme) => {
      root.setAttribute('data-theme', theme)
      write('theme', theme)
      set({ theme })
    },
    toggleMode: () => get().setMode(get().mode === 'dark' ? 'light' : 'dark'),
  }),
  {
    name: 'themeStore',
  },
)