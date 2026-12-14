import v1ComponentsId from '~/translations/v1/components/id.json'
import v1ComponentsEn from '~/translations/v1/components/en.json'
import v1PagesId from '~/translations/v1/pages/id.json'
import v1PagesEn from '~/translations/v1/pages/en.json'
import v1ValidatorsId from '~/translations/v1/validators/id.json'
import v1ValidatorsEn from '~/translations/v1/validators/en.json'

export type TLocale = 'id' | 'en'
export type TTranslateType = 'pages' | 'components' | 'validators'
type TParams = Record<string, string | number>

export const LOCALES: TLocale[] = ['id', 'en']
export const DEFAULT_LOCALE: TLocale = 'id'
export const DEFAULT_VERSION = 'v1' as const
const STORAGE_KEY = 'locale'

const defineVersion = <T extends Record<TTranslateType, object>>(
  id: T,
  en: NoInfer<T>,
) => ({ id, en })

const resources = {
  v1: defineVersion(
    {
      pages: v1PagesId,
      components: v1ComponentsId,
      validators: v1ValidatorsId,
    },
    {
      pages: v1PagesEn,
      components: v1ComponentsEn,
      validators: v1ValidatorsEn,
    },
  ),
}

type TResources = typeof resources
export type TVersion = keyof TResources

export type TDict<V extends TVersion, T extends TTranslateType> =
  TResources[V]['id'][T]

export type TLeafPath<T> = T extends string
  ? never
  : {
    [K in keyof T & string]: T[K] extends string
    ? K
    : `${K}.${TLeafPath<T[K]>}`
  }[keyof T & string]

export type TTranslateProps<
  V extends TVersion = typeof DEFAULT_VERSION,
  T extends TTranslateType = 'pages',
  G extends keyof TDict<V, T> = keyof TDict<V, T>,
> = {
  version?: V
  type?: T
  target: G
  params?: TParams
  locale?: TLocale
}

const getInitialLocale = (): TLocale => {
  if (typeof window === 'undefined') return DEFAULT_LOCALE
  const saved = localStorage.getItem(STORAGE_KEY) as TLocale | null
  return saved && LOCALES.includes(saved) ? saved : DEFAULT_LOCALE
}

let currentLocale: TLocale = getInitialLocale()
const listeners = new Set<() => void>()

export const getLocale = () => currentLocale

export const setLocale = (locale: TLocale) => {
  if (locale === currentLocale) return
  currentLocale = locale
  localStorage.setItem(STORAGE_KEY, locale)
  document.documentElement.lang = locale
  listeners.forEach((fn) => fn())
}

export const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

const lookup = (
  version: TVersion,
  locale: TLocale,
  type: TTranslateType,
  target: string,
  key: string,
): string | undefined => {
  const dict = resources[version]?.[locale]?.[type] as
    | Record<string, unknown>
    | undefined

  let node: unknown = dict?.[target]

  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined
    node = (node as Record<string, unknown>)[part]
  }

  return typeof node === 'string' ? node : undefined
}

const interpolate = (text: string, params?: TParams) =>
  params
    ? text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, name: string) =>
      name in params ? String(params[name]) : `{{${name}}}`,
    )
    : text

export const t = <
  V extends TVersion = typeof DEFAULT_VERSION,
  T extends TTranslateType = 'pages',
  G extends keyof TDict<V, T> = keyof TDict<V, T>,
>(
  key: TLeafPath<TDict<V, T>[G]>,
  { version, type, target, params, locale = currentLocale }: TTranslateProps<V, T, G>,
): string => {
  const resolvedVersion: TVersion = version ?? DEFAULT_VERSION
  const resolvedType: TTranslateType = type ?? 'pages'
  const targetName = String(target)
  const path = key as string

  const value =
    lookup(resolvedVersion, locale, resolvedType, targetName, path) ??
    lookup(resolvedVersion, DEFAULT_LOCALE, resolvedType, targetName, path)

  if (value === undefined) {
    const fullKey = `${resolvedType}.${targetName}.${path}`
    if (import.meta.env.DEV) {
      console.warn(`[i18n] missing key: ${resolvedVersion}/${fullKey}`)
    }
    return fullKey
  }

  return interpolate(value, params)
}