import { z } from 'zod'

const MAX_FILE_SIZE_MB = 2
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png']

export const requiredImageSchema = z
  .custom<File | undefined>()
  .refine((file): file is File => file instanceof File && file.size > 0, {
    message: 'File is required',
  })
  .refine(
    (file) => !(file instanceof File) || file.size <= MAX_FILE_SIZE_BYTES,
    `Max file size is ${MAX_FILE_SIZE_MB} MB`
  )
  .refine(
    (file) => !(file instanceof File) || ACCEPTED_IMAGE_TYPES.includes(file.type),
    'Only .jpg, .jpeg and .png formats are supported'
  )

export const optionalImageSchema = z
  .custom<File | null | undefined>()
  .refine(
    (file) => !file || file instanceof File,
    'Invalid file'
  )
  .refine(
    (file) => !(file instanceof File) || file.size <= MAX_FILE_SIZE_BYTES,
    `Max file size is ${MAX_FILE_SIZE_MB} MB`
  )
  .refine(
    (file) => !(file instanceof File) || ACCEPTED_IMAGE_TYPES.includes(file.type),
    'Only .jpg, .jpeg and .png formats are supported'
  )
  .optional()
  .nullable()