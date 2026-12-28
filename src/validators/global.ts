import { z } from 'zod'

const filterSchema = z.object({
  page: z.preprocess(
    (val) => (typeof val === 'number' ? val : typeof val === 'string' ? Number(val) : undefined),
    z.number('Page satus must be a number')
  ).nullable().optional(),
  limit: z.preprocess(
    (val) => (typeof val === 'number' ? val : typeof val === 'string' ? Number(val) : undefined),
    z.number('Limit must be a number')
  ).nullable().optional(),
  search: z.string().nullable().optional(),
  menuCategoryId: z.object({
    id: z.string().nullable().optional(),
    name: z.string().nullable().optional()
  }).optional().nullable(),
  menuMetaId: z.object({
    id: z.string().nullable().optional(),
    name: z.string().nullable().optional()
  }).optional().nullable(),
  withoutIds: z.string().nullable().optional(),
  isActive: z.preprocess(
    (val) => (typeof val === 'boolean' ? val : val === 'true' ? true : val === 'false' ? false : undefined),
    z.boolean('Status satus must be a boolean')
  ).nullable().optional(),
  date: z.date().optional().nullable(),
  startDate: z.date().optional().nullable(),
  endDate: z.date().optional().nullable(),
  orderBy: z.string().nullable().optional()
})

export type TFilterSchema = z.infer<typeof filterSchema>
export type TFilterPayload = Omit<TFilterSchema, 'menuCategoryId' | 'menuMetaId'> & {
  menuCategoryId?: string
  menuMetaId?: string
}