import { z } from 'zod'

export const filterMenuMetaOptionSchema = z.object({
  page: z.preprocess(
    (val) => (typeof val === 'number' ? val : typeof val === 'string' ? Number(val) : undefined),
    z.number('Page satus must be a number')
  ).nullable().optional(),
  limit: z.preprocess(
    (val) => (typeof val === 'number' ? val : typeof val === 'string' ? Number(val) : undefined),
    z.number('Limit must be a number')
  ).nullable().optional(),
  search: z.string().nullable().optional(),
  isActive: z.preprocess(
    (val) => (typeof val === 'boolean' ? val : val === 'true' ? true : val === 'false' ? false : undefined),
    z.boolean('Status satus must be a boolean')
  ).nullable().optional(),
  orderBy: z.string().nullable().optional()
})

export const updateMenuMetaOptionSchema = z.object({
  menuMetaId: z.object({
    id: z.string(),
    name: z.string()
  }).optional().nullable(),
  name: z.string('Name must be a string').min(1, 'Name is required'),
  additionalPrice: z.string().nullable().optional(),
  isActive: z.boolean(),
})

export type TFilterMenuMetaOptionSchema = z.infer<typeof filterMenuMetaOptionSchema>
export type TUpdateMenuMetaOptionSchema = z.infer<typeof updateMenuMetaOptionSchema>
export type TUpdateMenuMetaOptionPayload = Omit<TUpdateMenuMetaOptionSchema, 'menuMetaId' | 'additionalPrice'> & {
  menuMetaId?: string
  additionalPrice: number
}