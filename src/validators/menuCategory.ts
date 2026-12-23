import { z } from 'zod'

import {
  requiredImageSchema,
  optionalImageSchema
} from '~/lib/validator'

export const filterMenuCategorySchema = z.object({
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

export const createMenuCategorySchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  slug: z.string().trim().min(1, 'Slug is required'),
  image: requiredImageSchema,
  isActive: z.boolean(),
  description: z.string().trim().nullable().optional(),
})

export const updateMenuCategorySchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  slug: z.string().trim().min(1, 'Slug is required'),
  image: optionalImageSchema,
  isActive: z.boolean(),
  description: z.string().trim().nullable().optional(),
})

export type TFilterMenuCategorySchema = z.infer<typeof filterMenuCategorySchema>
export type TCreateMenuCategorySchema = z.infer<typeof createMenuCategorySchema>
export type TUpdateMenuCategorySchema = z.infer<typeof updateMenuCategorySchema>
