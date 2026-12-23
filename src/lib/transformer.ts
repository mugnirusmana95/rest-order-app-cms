export const slugify = (text: string): string => {
  if (!text) return ''

  return text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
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