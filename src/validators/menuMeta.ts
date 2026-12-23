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
  options: z.array(
    z.object({
      name: z.string().trim().min(1, 'Option name is required'),
      additionalPrice: z
        .number('Option additional price must be a number')
        .refine((value) => !Number.isNaN(value), 'Option additional price is required'),
      sequence: z
        .number('Option sequence must be a number')
        .int('Option sequence must be an integer')
        .min(1, 'Option sequence must be at least 1'),
      isActive: z.preprocess(
        (val) => (typeof val === 'boolean' ? val : val === 'true' ? true : val === 'false' ? false : undefined),
        z.boolean('Status satus must be a boolean')
      ).nullable().optional(),
    })
  )
})

export const updateMenuMetaSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  isActive: z.boolean(),
  options: z.array(
    z.object({
      id: z.string().nullable().optional(),
      name: z.string().trim().min(1, 'Option name is required'),
      additionalPrice: z
        .number('Option additional price must be a number')
        .refine((value) => !Number.isNaN(value), 'Option additional price is required'),
      sequence: z
        .number('Option sequence must be a number')
        .int('Option sequence must be an integer')
        .min(1, 'Option sequence must be at least 1'),
      isActive: z.preprocess(
        (val) => (typeof val === 'boolean' ? val : val === 'true' ? true : val === 'false' ? false : undefined),
        z.boolean('Status satus must be a boolean')
      ).nullable().optional(),
    })
  )
})

export type TFilterMenuMetaSchema = z.infer<typeof filterMenuMetaSchema>
export type TCreateMenuMetaSchema = z.infer<typeof createMenuMetaSchema>
export type TUpdateMenuMetaSchema = z.infer<typeof updateMenuMetaSchema>
