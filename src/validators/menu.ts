import { z } from 'zod'

import {
  requiredImageSchema,
  optionalImageSchema
} from '~/lib/validator'

const requiredPriceSchema = (fieldLabel: string, allowZero = false) =>
  z.preprocess(
    (val) => {
      if (val === null || val === undefined) return ''
      return String(val).replace(/\D/g, '')
    },
    z
      .string()
      .min(1, `${fieldLabel} is required`)
      .refine((val) => (allowZero ? Number(val) >= 0 : Number(val) > 0), {
        message: allowZero
          ? `${fieldLabel} must be 0 or greater`
          : `${fieldLabel} is required`,
      })
  )

const validateRealPrice = (
  data: { basePrice: string; realPrice: string },
  ctx: z.RefinementCtx
) => {
  const base = Number(data.basePrice)
  const real = Number(data.realPrice)

  if (!Number.isNaN(base) && !Number.isNaN(real) && real > base) {
    ctx.addIssue({
      code: 'custom',
      path: ['realPrice'],
      message: 'Real Price cannot be greater than Base Price',
    })
  }
}

export const filterMenuSchema = z.object({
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
  isActive: z.preprocess(
    (val) => (typeof val === 'boolean' ? val : val === 'true' ? true : val === 'false' ? false : undefined),
    z.boolean('Status satus must be a boolean')
  ).nullable().optional(),
  orderBy: z.string().nullable().optional()
})

export const createMenuSchema = z
  .object({
    categoryId: z.object({
      id: z.string().nullable().optional(),
      name: z.string().nullable().optional()
    }).optional().nullable(),
    name: z.string().trim().min(1, 'Name is required'),
    slug: z.string().trim().min(1, 'Slug is required'),
    image: requiredImageSchema,
    basePrice: requiredPriceSchema('Base Price', false),
    realPrice: requiredPriceSchema('Real Price', true),
    isActive: z.boolean(),
    description: z.string().trim().nullable().optional()
  })
  .superRefine(validateRealPrice)

export const updateMenuSchema = z
  .object({
    categoryId: z.object({
      id: z.string().nullable().optional(),
      name: z.string().nullable().optional()
    }).optional().nullable(),
    name: z.string().trim().min(1, 'Name is required'),
    slug: z.string().trim().min(1, 'Slug is required'),
    image: optionalImageSchema,
    basePrice: requiredPriceSchema('Base Price', false),
    realPrice: requiredPriceSchema('Real Price', true),
    isActive: z.boolean(),
    description: z.string().trim().nullable().optional()
  })
  .superRefine(validateRealPrice)

export type TFilterMenuSchema = z.infer<typeof filterMenuSchema>
export type TFilterMenuPayload = Omit<TFilterMenuSchema, 'menuCategoryId'> & {
  menuCategoryId?: string
}
export type TCreateMenuSchema = z.infer<typeof createMenuSchema>
export type TCreateMenuPayload = Omit<TCreateMenuSchema, 'basePrice' | 'realPrice' | 'categoryId'> & {
  categoryId?: string
  basePrice: number
  realPrice: number
}
export type TUpdateMenuSchema = z.infer<typeof updateMenuSchema>
export type TUpdateMenuPayload = Omit<TUpdateMenuSchema, 'basePrice' | 'realPrice' | 'categoryId'> & {
  categoryId?: string
  basePrice: number
  realPrice: number
}