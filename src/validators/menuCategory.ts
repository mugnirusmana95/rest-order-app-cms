import { z } from 'zod'

const MAX_FILE_SIZE_MB = 2
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png']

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
  image: z
    .instanceof(File, { message: 'File is required' })
    .or(z.undefined())
    .refine((file): file is File => file instanceof File, {
      message: 'File is required',
    })
    .refine((file) => file.size > 0, 'File is required')
    .refine(
      (file) => file.size <= MAX_FILE_SIZE_BYTES,
      `Max file size is ${MAX_FILE_SIZE_MB} MB`
    )
    .refine(
      (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
      'Only .jpg, .jpeg and .png formats are supported'
    ),
  isActive: z.boolean(),
  description: z.string().trim().nullable().optional(),
})

export const updateMenuCategorySchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  slug: z.string().trim().min(1, 'Slug is required'),
  image: z
    .instanceof(File, { message: 'File is required' })
    .or(z.undefined())
    .refine((file): file is File => file instanceof File, {
      message: 'File is required',
    })
    .refine((file) => file.size > 0, 'File is required')
    .refine(
      (file) => file.size <= MAX_FILE_SIZE_BYTES,
      `Max file size is ${MAX_FILE_SIZE_MB} MB`
    )
    .refine(
      (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
      'Only .jpg, .jpeg and .png formats are supported'
    ).optional().nullable(),
  isActive: z.boolean(),
  description: z.string().trim().nullable().optional(),
})

export type TFilterMenuCategorySchema = z.infer<typeof filterMenuCategorySchema>
export type TCreateMenuCategorySchema = z.infer<typeof createMenuCategorySchema>
export type TUpdateMenuCategorySchema = z.infer<typeof updateMenuCategorySchema>
