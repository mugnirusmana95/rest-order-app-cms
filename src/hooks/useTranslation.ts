import { useCallback, } from 'react'
import { useLocaleStore } from '~/stores/locale'
import {
  t,
  DEFAULT_VERSION,
  type TVersion,
  type TTranslateType,
  type TDict,
  type TLeafPath,
  type TTranslateProps
} from '~/lib/translation'

export const useTranslation = () => {
  const locale = useLocaleStore((s) => s.locale)
  const setLocale = useLocaleStore((s) => s.setLocale)

  const translate = useCallback(
    <
      V extends TVersion = typeof DEFAULT_VERSION,
      T extends TTranslateType = 'pages',
      G extends keyof TDict<V, T> = keyof TDict<V, T>,
    >(
      key: TLeafPath<TDict<V, T>[G]>,
      props: TTranslateProps<V, T, G>,
    ) => t<V, T, G>(key, { locale, ...props }),
    [locale],
  )

  return { t: translate, locale, setLocale }
}