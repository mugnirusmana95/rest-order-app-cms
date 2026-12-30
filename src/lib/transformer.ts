import { type TSortInput } from '~/components/table'

type TOptionSlugifyProp = {
  type?: 'default' | 'alphabetonly'
}

export const slugify = (
  text: string,
  { type = 'default' }: TOptionSlugifyProp = {}
): string => {
  if (!text) return ''

  const normalize = text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

  if (type === 'alphabetonly') {
    return normalize.replace(/[^a-z]/g, '')
  }

  return normalize
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const formatNumber = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined || value === '') return ''

  const digits = String(value).replace(/\D/g, '')
  if (!digits) return ''

  return new Intl.NumberFormat('id-ID', {
    style: 'decimal', // memastikan murni angka, bukan currency
    maximumFractionDigits: 0,
  }).format(Number(digits))
}

export const calculatePercent = (
  maxValue?: number | string | null,
  minValue?: number | string | null,
  round = false
): number => {
  const base = Number(maxValue ?? 0)
  const real = Number(minValue ?? 0)

  if (base <= 0 || real >= base) return 0

  const discount = ((base - real) / base) * 100
  return round ? Math.round(discount) : Number(discount.toFixed(2))
}

export const formatOrderBy = (payload: TSortInput[]): string => {
  if (!payload?.length) return ''
  return payload.map((item) => `${item.column},${item.value}`).join('|')
}

export const parseOrderBy = (payload?: string): TSortInput[] => {
  if (!payload) return []

  return payload
    .split('|')
    .filter(Boolean)
    .map((item) => {
      const [column, value] = item.split(',')
      return { column, value } as TSortInput
    })
}