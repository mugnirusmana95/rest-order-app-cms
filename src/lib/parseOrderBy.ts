import { type TSortInput } from '~/components/table'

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