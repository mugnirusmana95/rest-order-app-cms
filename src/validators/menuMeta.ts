import { z } from 'zod'

export const filterMenuMetaSchema = z.object({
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

export const createMenuMetaSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  isActive: z.boolean(),
})

export const updateMenuMetaSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  isActive: z.boolean(),
})

export type TFilterMenuMetaSchema = z.infer<typeof filterMenuMetaSchema>
export type TCreateMenuMetaSchema = z.infer<typeof createMenuMetaSchema>
export type TUpdateMenuMetaSchema = z.infer<typeof updateMenuMetaSchema>
